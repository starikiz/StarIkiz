// Sezon 1 — oyunculuk katmanı: karakter anahtar kareleri (poz, ifade, kol, bakış, baş eğimi, konum, ayna),
// ön hazırlık + taşma/yerleşme, yürüme, konuşana bakma, dinlerken başla onay ve Türkçe metinden dudak senkronu.
// Karakter bileşenleri değişmez; aradaki farklar (lookX yönü, ifade geçişi prop adları) burada kapanır.
import React from 'react';
import type {Expr, MouthShape, Pose} from '../../characters/contracts';
import {Elif, elifAnchors} from '../../characters/Elif';
import type {ElifArms, ElifProps} from '../../characters/Elif';
import {Hasan, hasanAnchors} from '../../characters/Hasan';
import type {HasanProps} from '../../characters/Hasan';
import {Nermin, nerminAnchors} from '../../characters/Nermin';
import type {NerminProps} from '../../characters/Nermin';
import {NerminOnSofa} from '../../sets/LivingRoom';
import type {Spot, TimeOfDay} from '../../sets/contracts';
import type {ArmsS2, CastMember, CharacterId, Look, Orient, SpotRef} from '../../types';
import {pick} from './plan';
import type {Orientation, PlannedLine, ScenePlan} from './plan';
import type {Pt, Rim, SetAdapter} from './sets';
import {visemeTrack} from './visemes';
import {clamp, numTrack, smooth, stepTrack} from './time';
import type {NumKey, StepKey} from './time';

export const NAMES: Record<CharacterId, string> = {elif: 'Elif', nermin: 'Nermin Teyze', hasan: 'Hasan Bey'};
export const COLORS: Record<CharacterId, string> = {elif: '#F2A93B', nermin: '#C77FB0', hasan: '#9DB35A'};
const SEEDS: Record<CharacterId, number> = {elif: 10, nermin: 7, hasan: 12};

type PosKey = {f: number; dur: number; x: number; y: number; scale: number; spot?: string; faceAfter?: boolean};
export type ResolvedActor = {
  id: CharacterId;
  seed: number;
  sofa: boolean;
  initial: {x: number; y: number; scale: number; spot?: string};
  pos: PosKey[];
  flipKeys: StepKey<boolean>[];
  flip0: boolean;
  expr: StepKey<Expr>[];
  expr0: Expr;
  exprDur: Map<number, number>;
  arms: StepKey<ArmsS2>[];
  arms0: ArmsS2;
  pose: StepKey<Pose>[];
  pose0: Pose;
  look: StepKey<Look | 'auto'>[];
  look0: Look | 'auto';
  tilt: NumKey[];
  tilt0: number;
  turn: NumKey[];
  turn0: number;
  lean: NumKey[];
  vis: NumKey[];
  ext: StepKey<Record<string, unknown>>[];
  ext0: Record<string, unknown>;
  lines: (PlannedLine & {mouth: MouthShape[]})[];
};

const resolveSpot = (set: SetAdapter, ref: SpotRef): Spot & {name?: string; scale: number} => {
  if (typeof ref === 'string') {
    const s = set.C.spots[ref];
    if (!s) {
      console.warn(`${set.name}: '${ref}' adlı durma noktası yok`);
      const first = Object.values(set.C.spots)[0];
      return {...first, scale: first.scale ?? set.C.characterScale};
    }
    return {...s, name: ref, scale: s.scale ?? set.C.characterScale};
  }
  return {...ref, scale: ref.scale ?? set.C.characterScale};
};

/** Sahne verisini (cast) kare cinsinden çözümler. camHalfW(f): o karede görünen alanın yarı genişliği (giriş/çıkış için) */
export const prepareCast = (
  cast: Partial<Record<CharacterId, CastMember>>,
  plan: ScenePlan,
  set: SetAdapter,
  o: Orientation,
  camAt: (f: number) => {x: number; halfW: number},
): ResolvedActor[] => {
  return (Object.keys(cast) as CharacterId[]).map((id) => {
    const m = cast[id]!;
    const sp = resolveSpot(set, pick(m.spot as Orient<SpotRef>, o));
    const flip0 = m.flip ?? sp.facing === 'left';
    const pose0: Pose = m.sofa ? 'sit' : m.pose ?? 'stand';
    const keys = [...(m.keys ?? [])].map((k) => ({...k, f: plan.t(k.at), d: Math.round((k.dur ?? 0.5) * plan.fps)})).sort((a, b) => a.f - b.f);
    const pos: PosKey[] = [];
    let initial = {x: sp.x, y: sp.y, scale: sp.scale, spot: sp.name};
    // kadraj dışı nokta: yürüyüş boyunca kameranın gördüğü EN GENİŞ alanın dışında (kamera geri çekilse de görünmesin)
    const off = (f: number, side: 'left' | 'right', dur = 45) => {
      let edge = side === 'left' ? Infinity : -Infinity;
      for (let t = f; t <= f + dur; t += 3) {
        const c = camAt(t);
        edge = side === 'left' ? Math.min(edge, c.x - c.halfW) : Math.max(edge, c.x + c.halfW);
      }
      return edge + (side === 'left' ? -1 : 1) * (260 * sp.scale + 120);
    };
    if (m.enter) {
      const f = plan.t(m.enter.at ?? 0);
      initial = {...initial, x: off(f, m.enter.from, Math.round((m.enter.dur ?? 1.4) * plan.fps))};
      pos.push({f, dur: Math.round((m.enter.dur ?? 1.4) * plan.fps), x: sp.x, y: sp.y, scale: sp.scale, spot: sp.name, faceAfter: flip0});
    }
    let last = {x: sp.x, y: sp.y, scale: sp.scale};
    for (const k of keys) {
      if (!k.spot) continue;
      const s2 = resolveSpot(set, pick(k.spot, o));
      pos.push({f: k.f, dur: Math.round((k.dur ?? 1.2) * plan.fps), x: s2.x, y: s2.y, scale: s2.scale, spot: s2.name, faceAfter: k.flip ?? (s2.facing ? s2.facing === 'left' : undefined)});
      last = s2;
    }
    if (m.exit) {
      const f = plan.t(m.exit.at);
      pos.push({f, dur: Math.round((m.exit.dur ?? 1.4) * plan.fps), x: off(f, m.exit.to, Math.round((m.exit.dur ?? 1.4) * plan.fps)), y: last.y, scale: last.scale});
    }
    pos.sort((a, b) => a.f - b.f);
    const flipKeys: StepKey<boolean>[] = [];
    for (const k of keys) if (k.flip !== undefined && !k.spot) flipKeys.push({f: k.f, v: k.flip});
    for (const p of pos) if (p.faceAfter !== undefined) flipKeys.push({f: p.f + p.dur, v: p.faceAfter});
    flipKeys.sort((a, b) => a.f - b.f);
    const exprDur = new Map<number, number>();
    const line = (pl: PlannedLine) => ({...pl, mouth: visemeTrack(pl.text, pl.speakEnd - pl.start)});
    // satır kısayolları (expr/arms) konuşanın anahtarlarına eklenir
    const lineKeys = plan.lines.filter((l) => l.by === id);
    const exprK: StepKey<Expr>[] = [
      ...keys.filter((k) => k.expr).map((k) => {
        if (k.exprDur) exprDur.set(k.f, k.exprDur);
        return {f: k.f, v: k.expr!};
      }),
      ...lineKeys.filter((l) => l.expr).map((l) => ({f: l.start - 4, v: l.expr!})),
    ].sort((a, b) => a.f - b.f);
    const armsK: StepKey<ArmsS2>[] = [...keys.filter((k) => k.arms).map((k) => ({f: k.f, v: k.arms!})), ...lineKeys.filter((l) => l.arms).map((l) => ({f: l.start, v: l.arms!}))].sort((a, b) => a.f - b.f);
    const num = (sel: (k: (typeof keys)[number]) => number | undefined): NumKey[] => keys.filter((k) => sel(k) !== undefined).map((k) => ({f: k.f, dur: Math.max(1, k.d), v: sel(k)!}));
    return {
      id,
      seed: m.seed ?? SEEDS[id],
      sofa: !!m.sofa,
      initial,
      pos,
      flipKeys,
      flip0,
      expr: exprK,
      expr0: m.expr ?? 'neutral',
      exprDur,
      arms: armsK,
      arms0: m.arms ?? 'rest',
      pose: keys.filter((k) => k.pose).map((k) => ({f: k.f, v: k.pose!})),
      pose0,
      look: keys.filter((k) => k.look).map((k) => ({f: k.f, v: k.look!})),
      look0: m.look ?? 'auto',
      tilt: num((k) => k.headTilt),
      tilt0: m.headTilt ?? 0,
      turn: num((k) => k.headTurn),
      turn0: m.headTurn ?? 0,
      lean: num((k) => k.lean),
      vis: keys.filter((k) => k.visible !== undefined).map((k) => ({f: k.f, dur: 9, v: k.visible ? 1 : 0})),
      ext: keys.filter((k) => k.ext).map((k) => ({f: k.f, v: {...(m.ext ?? {}), ...k.ext}})),
      ext0: m.ext ?? {},
      lines: plan.lines.filter((l) => l.by === id).map(line),
    };
  });
};

// ─────────────────────────────── kare durumu ───────────────────────────────
export type ActorState = {
  id: CharacterId;
  x: number;
  y: number;
  scale: number;
  spot?: string;
  moving: boolean;
  flip: boolean;
  pose: Pose;
  expr: Expr;
  exprFrom?: Expr;
  exprMix: number;
  arms: ArmsS2;
  /** kol/ayna/poz değişiminde eski durum (çözülerek kaybolur) */
  ghost?: {arms: ArmsS2; flip: boolean; pose: Pose; op: number};
  lookX: number; // EKRAN yönünde
  lookY: number;
  lookAuto: boolean;
  headTilt: number;
  headTurn: number;
  lean: number;
  mouth?: MouthShape;
  speaking: boolean;
  opacity: number;
  /** gövde dönüşümü: ön hazırlık / taşma (ayak tabanı etrafında) */
  body: {sx: number; sy: number; rot: number; dy: number};
  sofa: boolean;
  seed: number;
  ext: Record<string, unknown>;
};

const headH = (pose: Pose, scale: number) => (pose === 'sit' ? 560 : pose === 'bust' ? 280 : 735) * scale;
const posAt = (a: ResolvedActor, f: number) => {
  const k = (sel: (p: PosKey) => number, init: number) => numTrack(a.pos.map((p) => ({f: p.f, dur: p.dur, v: sel(p)})), init, f, smooth);
  return {x: k((p) => p.x, a.initial.x), y: k((p) => p.y, a.initial.y), scale: k((p) => p.scale, a.initial.scale)};
};
export const headOf = (a: ResolvedActor, f: number): Pt => {
  const p = posAt(a, f);
  const pose = stepTrack(a.pose, a.pose0, f).v;
  return {x: p.x, y: p.y - headH(pose, p.scale)};
};

/** O karede konuşan satır (yoksa en son biten satır) */
const lineAt = (plan: ScenePlan, f: number) => {
  let last: PlannedLine | undefined;
  for (const l of plan.lines) {
    if (l.start - 3 <= f) last = l;
  }
  return last ?? plan.lines[0];
};

export type LookCtx = {actors: ResolvedActor[]; plan: ScenePlan; anchors: Record<string, Pt>};
const lookTarget = (a: ResolvedActor, f: number, ctx: LookCtx): Look => {
  const st = stepTrack(a.look, a.look0, f).v;
  if (st !== 'auto') return st;
  const l = lineAt(ctx.plan, f);
  if (!l) return 'camera';
  const present = (id: CharacterId) => ctx.actors.some((x) => x.id === id);
  if (l.by === a.id) {
    if (l.to) return l.to;
    const other = ctx.actors.find((x) => x.id !== a.id);
    return other ? other.id : 'camera';
  }
  return present(l.by) ? l.by : 'camera';
};
const lookVec = (a: ResolvedActor, f: number, ctx: LookCtx, facingLeft: boolean): [number, number] => {
  const t = lookTarget(a, f, ctx);
  const face = facingLeft ? -1 : 1;
  if (Array.isArray(t)) return t;
  if (t === 'camera') return [-0.2 * face, 0];
  if (t === 'down') return [0.3 * face, 0.75];
  if (t === 'up') return [0.3 * face, -0.7];
  const h = headOf(a, f);
  let p: Pt | undefined;
  if (t === 'board') p = ctx.anchors.board;
  else if (typeof t === 'string') {
    const o = ctx.actors.find((x) => x.id === t);
    p = o ? headOf(o, f) : undefined;
  } else p = t;
  if (!p) return [0, 0];
  const dx = p.x - h.x;
  const dy = p.y - h.y;
  return [clamp(dx / 320, -1, 1) * 0.85, clamp(dy / 520, -1, 1) * 0.7];
};

/** Dönüş eğrisi (gövde ekseninde yatay ölçek): eski yön daralır (3 kare), yeni yön taşarak açılır (5 kare) ≈ 0,27 sn */
const TURN_OUT = [0.84, 0.6, 0.4];
const TURN_IN = [0.5, 0.79, 0.97, 1.035, 1.01];

/** Ön hazırlık (−) ve taşma/yerleşme (+): değişim karesine göre −5..+18 kare */
const gesture = (f: number, since: number, upcoming: number | undefined) => {
  let s = 0;
  if (upcoming !== undefined && upcoming - f <= 5 && upcoming - f > 0) s = -smooth(1 - (upcoming - f) / 5) * 0.8;
  const t = f - since;
  if (t >= 0 && t < 24) s += Math.exp(-t * 0.17) * Math.sin(t * 0.42) * 1.6;
  return s;
};

export const actorAt = (a: ResolvedActor, f: number, ctx: LookCtx): ActorState => {
  const p = posAt(a, f);
  let moving = false;
  let moveLeft = false;
  let movePhase = 0;
  let moveSpot = a.initial.spot;
  for (const k of a.pos) {
    if (f >= k.f + k.dur) moveSpot = k.spot;
    if (f >= k.f && f < k.f + k.dur) {
      const from = posAt(a, k.f);
      if (Math.abs(k.x - from.x) > 4) {
        moving = true;
        moveLeft = k.x < from.x;
        movePhase = f - k.f;
        moveSpot = undefined;
      }
    }
  }
  // ayna: anahtarlar + yürürken yürüme yönü
  const fl = stepTrack(a.flipKeys, a.flip0, f);
  let flip = moving ? moveLeft : fl.v;
  // ayna geçişini (dönüş) bul: yürüyüş başı/sonu dahil
  let flipSince = fl.since;
  let flipPrev = fl.prev;
  for (const k of a.pos) {
    const from = posAt(a, k.f);
    if (Math.abs(k.x - from.x) <= 4) continue;
    const ml = k.x < from.x;
    const before = stepTrack(a.flipKeys, a.flip0, k.f - 1).v;
    if (ml !== before && f >= k.f && k.f > flipSince) {
      flipSince = k.f;
      flipPrev = before;
    }
    const after = stepTrack(a.flipKeys, a.flip0, k.f + k.dur).v;
    if (after !== ml && f >= k.f + k.dur && k.f + k.dur >= flipSince) {
      flipSince = k.f + k.dur;
      flipPrev = ml;
    }
  }
  const pose = stepTrack(a.pose, a.pose0, f);
  const ex = stepTrack(a.expr, a.expr0, f);
  const exDur = a.exprDur.get(ex.since) ?? 12;
  const exprMix = ex.since > -1e8 ? clamp((f - ex.since) / exDur) : 1;
  const ar = stepTrack(a.arms, a.arms0, f);
  const nextArms = a.arms.find((k) => k.f > f && k.f - f <= 5)?.f;
  const nextFlip = a.flipKeys.find((k) => k.f > f && k.f - f <= 5)?.f;
  const g = gesture(f, Math.max(ar.since, flipSince), nextArms ?? nextFlip);

  // bakış: hedefler son 8 karenin ortalaması → yumuşak dönüş
  let lx = 0;
  let ly = 0;
  for (let i = 0; i < 8; i++) {
    const [x, y] = lookVec(a, Math.max(0, f - i), ctx, flip);
    lx += x / 8;
    ly += y / 8;
  }
  const lookAuto = stepTrack(a.look, a.look0, f).v === 'auto';

  // konuşma: dudak + baş hareketi
  let mouth: MouthShape | undefined;
  let speaking = false;
  let talkTilt = 0;
  for (const l of a.lines) {
    if (f >= l.start && f < l.speakEnd) {
      mouth = l.mouth[f - l.start] ?? 'X';
      if (mouth === 'X') mouth = undefined;
      speaking = true;
      const env = smooth(clamp((f - l.start) / 8)) * smooth(clamp((l.speakEnd - f) / 8));
      talkTilt = Math.sin((f + a.seed * 9) * 0.19) * 1.7 * env + Math.sin((f + a.seed * 5) * 0.071) * 1.1 * env;
    }
  }
  // dinleyen: konuşma bitince küçük baş onayı
  let nod = 0;
  for (const l of ctx.plan.lines) {
    if (l.by === a.id) continue;
    const t = f - (l.end - 6);
    if (t >= 0 && t < 18) nod += Math.sin((t / 18) * Math.PI) * 2.6;
  }
  // yürüme: hafif zıplama + öne eğilme
  const bob = moving ? Math.abs(Math.sin(movePhase * 0.36)) * 10 * p.scale : 0;
  // dönüş (ayna değişimi): iki aynalı pozun saydam üst üste binmesi YOK. Eski yön gövde ekseninde daralır (ön hazırlık),
  // en dar karede yeni yöne geçilir, yeni yön hafif taşarak açılır. Aynı anda değişen kol / poz bu geçişin içinde yer değiştirir.
  const tt = f - flipSince;
  const turning = flipPrev !== flip && tt >= 0 && tt < TURN_OUT.length + TURN_IN.length;
  let turnSx = 1;
  let turnSy = 1;
  let drawFlip = flip;
  let drawArms = ar.v;
  let drawPose = pose.v;
  if (turning) {
    if (tt < TURN_OUT.length) {
      turnSx = TURN_OUT[tt];
      turnSy = 1 + (1 - turnSx) * 0.035;
      drawFlip = flipPrev;
      // dönüşle birlikte (±3 kare) değişen kol/poz: daralma boyunca eskisi, açılmada yenisi
      if (ar.since >= flipSince - 3) drawArms = ar.prev;
      if (pose.since >= flipSince - 3) drawPose = pose.prev;
    } else {
      turnSx = TURN_IN[tt - TURN_OUT.length];
      turnSy = 1 + Math.max(0, 1 - turnSx) * 0.035;
    }
  }
  const ghostOp = (since: number, len: number) => (!turning && f >= since && f < since + len ? 1 - (f - since) / len : 0);
  // dönüşün hemen ardından (açılma bitti) eski kolun hayaleti gösterilmez: değişim dönüşün içinde gerçekleşti
  const armsInTurn = flipPrev !== flip && Math.abs(ar.since - flipSince) <= 3;
  const poseInTurn = flipPrev !== flip && Math.abs(pose.since - flipSince) <= 3;
  // Kol değişiminde eski kolun hayaleti ÇİZİLMEZ: tüm karakter saydam üst üste bindiği için geçiş karelerinde üç kol görünüyordu
  // (Sezon 3 video kontrolü, 06.12.2026). Kol, gesture()'ın ön sıkışmasının en dar anında tek karede değişir; ardından gelen
  // yaylanma geçişi taşır. (armsInTurn yalnız dönüş sırasında kolun ne zaman değiştiğini belirler.)
  void armsInTurn;
  const gA = 0;
  const gP = poseInTurn ? 0 : ghostOp(pose.since, 6);
  const ghostMax = Math.max(gA, gP);
  const ext = stepTrack(a.ext, a.ext0, f).v;
  return {
    id: a.id,
    x: p.x,
    y: p.y - bob,
    scale: p.scale,
    spot: moveSpot,
    moving,
    flip: drawFlip,
    pose: drawPose,
    expr: ex.v,
    exprFrom: exprMix < 1 ? ex.prev : undefined,
    exprMix,
    arms: drawArms,
    ghost: ghostMax > 0 ? {arms: gA > 0 ? ar.prev : ar.v, flip: drawFlip, pose: gP > 0 ? pose.prev : pose.v, op: ghostMax} : undefined,
    lookX: lx,
    lookY: ly,
    lookAuto,
    headTilt: numTrack(a.tilt, a.tilt0, f) + talkTilt + nod + (moving ? 2 : 0),
    headTurn: numTrack(a.turn, a.turn0, f),
    lean: numTrack(a.lean, 0, f),
    mouth,
    speaking,
    opacity: numTrack(a.vis, 1, f, smooth),
    body: {sx: (1 - g * 0.006) * turnSx, sy: (1 + g * 0.012) * turnSy, rot: g * 0.9 * (drawFlip ? -1 : 1), dy: 0},
    sofa: a.sofa,
    seed: a.seed,
    ext,
  };
};

// ─────────────────────────────── çizim ───────────────────────────────
type DrawOpts = {rim: Rim; zoom: number; time: TimeOfDay};
const charProps = (s: ActorState, o: DrawOpts, over?: {arms: ArmsS2; flip: boolean; pose: Pose}) => {
  const flip = over ? over.flip : s.flip;
  const arms = over ? over.arms : s.arms;
  const pose = over ? over.pose : s.pose;
  // Elif ve Hasan'da lookX karakter yönündedir (aynayla döner); Nermin'de ekran yönündedir.
  const charLookX = s.id === 'nermin' ? s.lookX : flip ? -s.lookX : s.lookX;
  const propLook = arms === 'prop' && s.lookAuto; // imza objesine bakarken bakışı karakter belirler
  return {
    x: s.x,
    y: s.y,
    scale: s.scale,
    pose,
    flip,
    seed: s.seed,
    rim: o.rim,
    headTilt: s.headTilt,
    headTurn: s.headTurn,
    lookX: propLook ? undefined : charLookX,
    lookY: propLook ? undefined : s.lookY,
    mouth: s.mouth,
    arms,
  };
};

const One: React.FC<{s: ActorState; o: DrawOpts; over?: {arms: ArmsS2; flip: boolean; pose: Pose}}> = ({s, o, over}) => {
  const c = charProps(s, o, over);
  const ext = s.ext;
  if (s.id === 'elif') {
    const p: ElifProps = {...c, arms: c.arms as ElifArms, expr: s.expr, exprFrom: s.exprFrom, exprMix: s.exprFrom ? s.exprMix : undefined, pxScale: o.zoom, ...(ext as Partial<ElifProps>)};
    return <Elif {...p} />;
  }
  if (s.id === 'hasan') {
    const arms = (c.arms === 'hip' || c.arms === 'clasp' ? 'rest' : c.arms) as HasanProps['arms'];
    // Hasan'da geçiş: expr = önceki, exprTo = yeni
    const p: HasanProps = {...c, arms, ...(s.exprFrom ? {expr: s.exprFrom, exprTo: s.expr, exprMix: s.exprMix} : {expr: s.expr}), ...(ext as Partial<HasanProps>)};
    return <Hasan {...p} />;
  }
  const clasp = c.arms === 'clasp';
  const arms = (clasp || c.arms === 'hip' ? 'rest' : c.arms) as NerminProps['arms'];
  const p: NerminProps = {...c, arms, armsExt: clasp ? 'clasp' : undefined, expr: s.expr, exprFrom: s.exprFrom, exprMix: s.exprFrom ? s.exprMix : undefined, lean: s.lean || undefined, ...(ext as Partial<NerminProps>)};
  if (s.sofa) {
    const {pose: _pose, ...rest} = p;
    return <NerminOnSofa {...rest} chair={false} time={o.time} />;
  }
  return <Nermin {...p} />;
};

export const ActorView: React.FC<{s: ActorState; o: DrawOpts}> = ({s, o}) => {
  if (s.opacity <= 0.01) return null;
  const b = s.body;
  const tf = b.sx !== 1 || b.sy !== 1 || b.rot !== 0 ? `translate(${s.x} ${s.y}) rotate(${b.rot.toFixed(3)}) scale(${b.sx.toFixed(4)} ${b.sy.toFixed(4)}) translate(${-s.x} ${-s.y})` : undefined;
  return (
    <g opacity={s.opacity < 1 ? s.opacity : undefined} transform={tf}>
      <One s={s} o={o} />
      {s.ghost && (
        <g opacity={s.ghost.op}>
          <One s={s} o={o} over={s.ghost} />
        </g>
      )}
    </g>
  );
};

/** Baş merkezi (karakterlerin kendi çapalarıyla; balon yerleştirme için) */
export const headAnchor = (s: ActorState, f: number, o: DrawOpts): Pt => {
  const c = charProps(s, o);
  if (s.id === 'elif') return elifAnchors.head({...c, arms: c.arms as ElifArms, expr: s.expr} as ElifProps, f);
  if (s.id === 'hasan') return hasanAnchors.head({...c, arms: (c.arms === 'hip' || c.arms === 'clasp' ? 'rest' : c.arms) as HasanProps['arms'], expr: s.expr}, f);
  return nerminAnchors.head({...c, arms: (c.arms === 'hip' || c.arms === 'clasp' ? 'rest' : c.arms) as NerminProps['arms'], expr: s.expr});
};
/** Elif'in ekranda kolona yakın eli (bodrumda fener) */
export const elifTorchHand = (s: ActorState, f: number, o: DrawOpts): Pt => {
  const c = charProps(s, o);
  const h = elifAnchors.hands({...c, arms: c.arms as ElifArms, expr: s.expr} as ElifProps, f);
  return h.left.x < h.right.x ? h.left : h.right;
};

// ─────────────────────────────── yerleşim kutuları ───────────────────────────────
export type Box = {x0: number; y0: number; x1: number; y1: number};
const BODY_H: Record<Pose, number> = {stand: 830, 'stand-back': 830, sit: 650, bust: 380};
/** Oyuncunun set koordinatındaki kaba kutusu. reach=false: gövde (omuz/kalça genişliği, kollar hariç);
 *  reach=true: kollar ve imza objesi (tablet / klasör / işaret eden el) dahil. Kırpma ve etiket yerleşimi için. */
export const bodyBox = (s: ActorState, reach = false): Box => {
  const h = BODY_H[s.pose] * s.scale;
  const w = (reach ? 230 : 120) * s.scale;
  return {x0: s.x - w, x1: s.x + w, y0: s.y - h, y1: s.y + (reach ? 10 * s.scale : 0)};
};
/** Yüz kutusu (set koordinatı): baş merkezi çevresi, saç/başlık ve çene dahil */
export const faceBox = (head: Pt, scale: number): Box => ({x0: head.x - 110 * scale, x1: head.x + 110 * scale, y0: head.y - 130 * scale, y1: head.y + 115 * scale});
export const boxHit = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
export const boxArea = (a: Box, b: Box) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
