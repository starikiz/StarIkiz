// Sezon 2 — sahne tipleri: 'set-dialog', 'board', 'insert', 'cta'. Hepsi veriyle sürülür (bkz. README-SCHEMA.md).
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Elif} from '../../characters/Elif';
import type {BoardContent, CamCue, CastKey, CastMember, CharacterId, Episode2, Line2, Scene2, SetId} from '../../types';
import {brand, safe2, theme} from '../../theme';
import {Background} from '../Background';
import {ActorView, actorAt, bodyBox, boxArea, boxHit, elifTorchHand, faceBox, headAnchor, prepareCast} from './Actor';
import type {ActorState, Box, ResolvedActor} from './Actor';
import {BoardView} from './board';
import type {BoardTimes} from './board';
import {Camera, cameraAt, clampCam, orientationOf, project, resolveCues} from './Camera';
import type {CamProjection} from './Camera';
import type {ResolvedCue} from './Camera';
import {InsertView} from './inserts';
import {Bubble, CalloutView, RepresentativeTag, Subtitles2, calloutLayout, defaultCalloutSide, hudRects, subtitleAt, subtitleRect} from './overlays';
import type {CalloutPos, CalloutSide} from './overlays';
import {planEpisode} from './plan';
import type {Orientation, ScenePlan} from './plan';
import {SETS} from './sets';
import {visemeTrack} from './visemes';
import type {Occupant, Pt, SetAdapter, SetCtx} from './sets';
import {clamp, easeOutBack, numTrack, stepTrack} from './time';

const nb = (t: string) => t.replace(/(\d) (?=\S)/g, '$1 ');

/** Kamera verilmezse setin önerilen konuşma kadrajı */
const DEFAULT_FRAME: Record<SetId, {v: string; h: string}> = {
  entrance: {v: 'twoShot', h: 'twoShot'},
  street: {v: 'ikili', h: 'orta'},
  office: {v: 'medium', h: 'medium'},
  basement: {v: 'twoShot', h: 'twoShot'},
  livingRoom: {v: 'twoShotWall', h: 'twoShotWall'},
};

const isCue = (c: unknown): c is Partial<CamCue> => !!c && typeof c === 'object' && ('frame' in (c as object) || 'move' in (c as object) || 'shake' in (c as object));
const lineCues = (lines: Line2[]): CamCue[] =>
  lines.flatMap((l, i): CamCue[] => {
    if (!l.cam) return [];
    if (isCue(l.cam)) return [{move: 'ease', dur: 0.8, ...l.cam, at: `L${i + 1}`} as CamCue];
    return [{at: `L${i + 1}`, frame: l.cam as CamCue['frame'], move: 'ease', dur: 0.8}];
  });

/** Tahta maddelerinin açılış kareleri: 'at' verilmişse o, yoksa sırayla satır başları, satır yoksa sahneye yayılır */
export const boardTimes = (c: BoardContent, plan: ScenePlan, f: number, firstLine = 0): BoardTimes => {
  const n = c.layout === 'compare' ? 2 : (c.items ?? []).length;
  const spread = (i: number) => Math.round(plan.fps * 0.8 + (i * (plan.frames * 0.7)) / Math.max(1, n));
  const items = Array.from({length: n}, (_, i) => {
    const at = c.layout === 'compare' ? undefined : c.items?.[i]?.at;
    if (at !== undefined) return plan.t(at);
    const l = plan.lines[firstLine + i];
    return l ? l.start + 4 : spread(i);
  });
  let current = -1;
  items.forEach((t, i) => {
    if (f >= t) current = i;
  });
  return {items, diagram: c.diagram ? plan.t(c.diagram.at, 6) : undefined, diagramUntil: c.diagram?.until !== undefined ? plan.t(c.diagram.until) : undefined, current};
};

type SetDialogScene = Extract<Scene2, {type: 'set-dialog'}>;

/** Kamera / ifade / konum anahtarlarından sahne sonundaki çıkış geçişine (plan.overlapOut) kadar YERLEŞMEYENLER.
 *  Ör. L4.end-0.2'de başlayan 1 sn'lik kamera hareketi sonraki sahnenin 8 karelik çapraz geçişi başladığında sürüyorsa çekim hiç durmaz. */
export const timingIssues = (cues: ResolvedCue[], actors: ResolvedActor[], plan: ScenePlan): string[] => {
  const limit = plan.frames - (plan.overlapOut ?? 0);
  const out: string[] = [];
  const at = (fr: number) => `${(fr / plan.fps).toFixed(2)} sn (kare ${fr})`;
  cues.forEach((c) => {
    if (!c.frame) return;
    const done = c.move === 'cut' ? c.f : c.f + c.dur;
    if (done > limit) out.push(`kamera '${c.name ?? `${c.frame.x},${c.frame.y}`}' ${at(c.f)} başlıyor, ${at(done)} yerleşiyor > çıkış geçişi ${at(limit)}`);
  });
  actors.forEach((a) => {
    a.expr.forEach((k) => {
      const done = k.f + (a.exprDur.get(k.f) ?? 12);
      if (done > limit) out.push(`${a.id} ifade '${k.v}' ${at(k.f)} başlıyor, ${at(done)} yerleşiyor > çıkış geçişi ${at(limit)}`);
    });
    a.pos.forEach((k) => {
      if (k.f + k.dur > limit) out.push(`${a.id} yürüyüş ${at(k.f)} başlıyor, ${at(k.f + k.dur)} bitiyor > çıkış geçişi ${at(limit)}`);
    });
  });
  return out;
};
const warned = new Set<string>();
const warnTiming = (key: string, issues: string[]) => {
  if (!issues.length || warned.has(key)) return;
  warned.add(key);
  console.warn(`[S2 zamanlama] ${key}:\n  ` + issues.join('\n  '));
};

/** Sahnenin çözülmüş kamera anahtarları ve oyuncuları (SetDialog ile aynı hesap; denetim betikleri de kullanır) */
export const resolveSetDialog = (scene: SetDialogScene, plan: ScenePlan, o: Orientation) => {
  const S = SETS[scene.set.id];
  const raw: CamCue[] = [...(scene.camera ?? []), ...lineCues(scene.lines ?? [])];
  if (!raw.some((c) => c.frame !== undefined)) raw.unshift({at: 0, frame: DEFAULT_FRAME[scene.set.id], move: 'cut'});
  const cues = resolveCues(S, raw, plan, o);
  const camAt = (fr: number) => {
    const c = cameraAt(cues, fr, {drift: 0});
    return {x: c.x, halfW: (o === 'vertical' ? 1080 : 1920) / c.zoom / 2};
  };
  const actors = prepareCast(scene.cast, plan, S, o, camAt);
  return {cues, actors};
};

/** Bölümün tüm sahneleri için zamanlama uyarıları (her iki en-boy oranı) */
export const episodeTimingWarnings = (ep: Episode2): string[] =>
  planEpisode(ep).items.flatMap((it, i) => {
    const sc = it.scene.type === 'board' ? boardToDialog(it.scene, it.plan) : it.scene.type === 'set-dialog' ? it.scene : undefined;
    if (!sc) return [];
    return (['vertical', 'horizontal'] as const).flatMap((o) => {
      const {cues, actors} = resolveSetDialog(sc, it.plan, o);
      return timingIssues(cues, actors, it.plan).map((m) => `${ep.id} sahne ${i + 1} (${o === 'vertical' ? 'dikey' : 'yatay'}): ${m}`);
    });
  });

// ─────────────────────────────── yerleşim: kırpma, etiket yeri, yüz/alt yazı denetimi ───────────────────────────────
const DIMS: Record<Orientation, {W: number; H: number}> = {vertical: {W: 1080, H: 1920}, horizontal: {W: 1920, H: 1080}};
/** Kameranın o karedeki (sınırlara oturtulmuş) izdüşümü: <Camera> ile aynı hesap */
export const camProjection = (cues: ResolvedCue[], f: number, S: SetAdapter, o: Orientation, drift = 1): CamProjection => {
  const {W, H} = DIMS[o];
  return project(clampCam(cameraAt(cues, f, {drift}), W, H, S.bounds), W, H);
};
const viewBoxOf = (cam: CamProjection): Box => {
  const w = cam.W / cam.zoom;
  const h = cam.H / cam.zoom;
  return {x0: cam.x - w / 2, y0: cam.y - h / 2, x1: cam.x + w / 2, y1: cam.y + h / 2};
};
const toScreenBox = (b: Box, cam: CamProjection): Box => {
  const a = cam.toScreen({x: b.x0, y: b.y0});
  const z = cam.toScreen({x: b.x1, y: b.y1});
  return {x0: a.x, y0: a.y, x1: z.x, y1: z.y};
};
/** Gövdesi kadrajda olmayan oyuncu çizilmez: kadraj dışındaki noktada duranın işaret eden kolu kenardan "havada el" olarak girmesin. */
export const actorOnScreen = (s: ActorState, cam: CamProjection) => s.opacity > 0.01 && boxHit(bodyBox(s), viewBoxOf(cam));

type DrawFor = (s: ActorState) => {rim: ReturnType<SetAdapter['rim']>; zoom: number; time: NonNullable<SetDialogScene['set']['time']>};
type SceneGeom = {
  S: SetAdapter;
  o: Orientation;
  cues: ResolvedCue[];
  actors: ResolvedActor[];
  plan: ScenePlan;
  time: NonNullable<SetDialogScene['set']['time']>;
};
const geomAt = (g: SceneGeom, f: number) => {
  const lookCtx = {actors: g.actors, plan: g.plan, anchors: g.S.anchors};
  const states = g.actors.map((a) => actorAt(a, f, lookCtx));
  const cam = camProjection(g.cues, f, g.S, g.o);
  const drawFor: DrawFor = (s) => ({rim: g.S.rim(g.time, s.spot), zoom: cam.zoom, time: g.time});
  const visible = states.filter((s) => actorOnScreen(s, cam));
  return {states, visible, cam, drawFor};
};
const anchorAt = (g: SceneGeom, states: ActorState[], drawFor: DrawFor, a: string | Pt, f: number): Pt | undefined => {
  if (typeof a !== 'string') return a;
  const st = states.find((s) => s.id === a);
  if (st) return headAnchor(st, f, drawFor(st));
  return g.S.anchors[a];
};

export type CalloutPlacement = {side: CalloutSide; pos: CalloutPos; penalty: number; requestedPenalty: number; moved: boolean};
/** Etiket yeri: istenen konum/taraf (yoksa varsayılan) oyuncuların kutusuna (kollar, tablet, klasör dahil) ya da alt yazıya binerse
 *  sırayla diğer taraf → diğer konum → ikisi denenir. Etiketin ömrü boyunca örneklenir; seçim sahne boyunca sabittir (kare kare zıplamaz). */
export const placeCallouts = (g: SceneGeom, callouts: NonNullable<SetDialogScene['callouts']>, names: boolean): CalloutPlacement[] => {
  const done: (CalloutPlacement & {start: number; end: number})[] = [];
  return callouts.map((c, ci) => {
    const start = g.plan.t(c.at);
    const end = g.plan.t(c.until, g.plan.frames);
    const n = Math.max(1, Math.min(10, Math.round((end - start) / 6)));
    const samples = Array.from({length: n + 1}, (_, i) => Math.round(start + 10 + ((end - start - 10) * i) / n)).filter((t) => t >= start && t <= end);
    const geo = samples.map((t) => {
      const G = geomAt(g, t);
      const p = anchorAt(g, G.states, G.drawFor, c.anchor, t);
      const sub = subtitleAt(g.plan.lines, g.plan.frames, t, safe2[g.o].maxChunk);
      // önceki etiketler (aynı anda ekranda olanlar) de engeldir
      const labels: Box[] = [];
      done.forEach((d, di) => {
        if (t < d.start || t > d.end) return;
        const q = anchorAt(g, G.states, G.drawFor, callouts[di].anchor, t);
        if (q) labels.push(calloutLayout(G.cam.toScreen(q), callouts[di].text, g.o, d.side, d.pos).box);
      });
      return {
        p: p ? G.cam.toScreen(p) : undefined,
        bodies: G.visible.filter((s) => s.id !== c.anchor).map((s) => toScreenBox(bodyBox(s, true), G.cam)),
        labels,
        sub: sub ? subtitleRect(sub.chunks[sub.idx], g.o, names) : undefined,
      };
    });
    const p0 = geo.find((x) => x.p)?.p;
    const keep = (r: CalloutPlacement) => (done.push({...r, start, end}), r);
    if (!p0) return keep({side: c.side ?? 'right', pos: c.pos ?? 'above', penalty: 0, requestedPenalty: 0, moved: false});
    const rs = c.side ?? defaultCalloutSide(p0, g.o);
    const rp = c.pos ?? 'above';
    const os: CalloutSide = rs === 'left' ? 'right' : 'left';
    const op: CalloutPos = rp === 'above' ? 'below' : 'above';
    const cands: [CalloutPos, CalloutSide][] = [
      [rp, rs],
      [rp, os],
      [op, rs],
      [op, os],
    ];
    const cost = ([pos, side]: [CalloutPos, CalloutSide]) => {
      let pen = 0;
      for (const x of geo) {
        if (!x.p) continue;
        const L = calloutLayout(x.p, c.text, g.o, side, pos);
        for (const b of x.bodies) {
          pen += boxArea(L.box, b);
          // çizgi bir oyuncunun önünden geçmesin
          for (let k = 1; k < 12; k++) {
            const q = {x: x.p.x + ((L.ex - x.p.x) * k) / 12, y: x.p.y + ((L.ey - x.p.y) * k) / 12};
            if (q.x > b.x0 && q.x < b.x1 && q.y > b.y0 && q.y < b.y1) pen += 900;
          }
        }
        if (x.sub) pen += boxArea(L.box, x.sub);
        for (const b of x.labels) pen += boxArea(L.box, {x0: b.x0 - 28, y0: b.y0 - 28, x1: b.x1 + 28, y1: b.y1 + 28}) * 2;
      }
      return pen / geo.length;
    };
    const costs = cands.map(cost);
    let best = 0;
    // istenen yer temizse o; değilse en az çakışan (sıradaki adaylar %10 cezalı: eşitlikte istenene yakın olan)
    if (costs[0] > 0) costs.forEach((v, i) => (v * (1 + 0.1 * i) < costs[best] * (1 + 0.1 * best) ? (best = i) : 0));
    return keep({pos: cands[best][0], side: cands[best][1], penalty: costs[best], requestedPenalty: costs[0], moved: best !== 0});
  });
};

/** Yerleşim denetimi (yüz–alt yazı bandı, set objesi–üst bant, etiket yeri). Kare aralıklarını sahne karesi cinsinden döner. */
export const layoutIssues = (g: SceneGeom, scene: SetDialogScene, offset = 0): string[] => {
  const names = (scene.display ?? 'lower-third') === 'lower-third';
  const runs = new Map<string, number[]>();
  const peak = new Map<string, number>();
  const add = (k: string, f: number, v = 0) => {
    (runs.get(k) ?? runs.set(k, []).get(k)!).push(f);
    peak.set(k, Math.max(peak.get(k) ?? 0, v));
  };
  const huds = hudRects(g.o);
  for (let f = 0; f < g.plan.frames - (g.plan.overlapOut ?? 0); f += 2) {
    const G = geomAt(g, f);
    const sub = subtitleAt(g.plan.lines, g.plan.frames, f, safe2[g.o].maxChunk);
    if (sub) {
      const band = subtitleRect(sub.chunks[sub.idx], g.o, names);
      for (const s of G.visible) {
        if (s.opacity < 0.5) continue;
        const fb = toScreenBox(faceBox(headAnchor(s, f, G.drawFor(s)), s.scale), G.cam);
        const a = boxArea(fb, band) / Math.max(1, (fb.x1 - fb.x0) * (fb.y1 - fb.y0));
        if (a > 0.12) add(`${s.id} yüzü alt yazı plakasının altında kalıyor`, f, a);
        else {
          // bilgi: yüz açık ama gövdenin büyük kısmı plakanın altında (küçük karakterli geniş kadrajlar)
          const bb = toScreenBox(bodyBox(s), G.cam);
          const ba = boxArea(bb, band) / Math.max(1, (bb.x1 - bb.x0) * (bb.y1 - bb.y0));
          if (ba > 0.35) add(`(bilgi) ${s.id} gövdesi alt yazı plakasının altında, yüz açık`, f, ba);
        }
      }
    }
    for (const c of g.S.hudClutter ?? []) {
      const b = toScreenBox(c, G.cam);
      if (huds.some((h) => boxArea(b, h) > 0)) add(`set objesi '${c.name}' üst bandın (rozet · konu · marka) üstüne giriyor`, f);
    }
  }
  const out: string[] = [];
  const fmt = (fr: number) => `${fr + offset}`;
  runs.forEach((frs, msg) => {
    // ardışık örnekleri aralıklara topla
    const parts: string[] = [];
    let a = frs[0];
    let b = frs[0];
    for (const x of [...frs.slice(1), Infinity]) {
      if (x - b <= 2) b = x;
      else {
        parts.push(a === b ? fmt(a) : `${fmt(a)}–${fmt(b)}`);
        a = b = x;
      }
    }
    const pk = peak.get(msg) ?? 0;
    out.push(`${msg}${pk > 0 ? ` (en çok %${Math.round(pk * 100)})` : ''}: kare ${parts.join(', ')}`);
  });
  const pl = placeCallouts(g, scene.callouts ?? [], names);
  pl.forEach((p, i) => {
    const c = scene.callouts![i];
    if (p.moved) out.push(`etiket '${c.text}': istenen yer (${c.pos ?? 'above'}/${c.side ?? 'oto'}) oyuncuya/alt yazıya biniyordu → ${p.pos}/${p.side}${p.penalty > 0 ? ' (yine de kısmen çakışıyor)' : ''}`);
    else if (p.penalty > 0) out.push(`etiket '${c.text}': hiçbir yerleşim tam temiz değil (kısmen oyuncuya/alt yazıya biniyor)`);
  });
  return out;
};
const warnedLayout = new Set<string>();

/** Bölümün tüm sahneleri için yerleşim uyarıları (her iki en-boy oranı; kare numaraları bölüm karesi) */
export const episodeLayoutWarnings = (ep: Episode2, orientations: Orientation[] = ['vertical', 'horizontal']): string[] =>
  planEpisode(ep).items.flatMap((it, i) => {
    const sc = it.scene.type === 'board' ? boardToDialog(it.scene, it.plan) : it.scene.type === 'set-dialog' ? it.scene : undefined;
    if (!sc) return [];
    return orientations.flatMap((o) => {
      const {cues, actors} = resolveSetDialog(sc, it.plan, o);
      const S = SETS[sc.set.id];
      const g: SceneGeom = {S, o, cues, actors, plan: it.plan, time: sc.set.time ?? S.defaultTime};
      return layoutIssues(g, sc, it.from).map((m) => `${ep.id} sahne ${i + 1} (${o === 'vertical' ? 'dikey' : 'yatay'}): ${m}`);
    });
  });

export const SetDialog: React.FC<{scene: SetDialogScene; plan: ScenePlan; boardFirstLine?: number}> = ({scene, plan, boardFirstLine = 0}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const o: Orientation = orientationOf(width, height);
  const S = SETS[scene.set.id];
  const time = scene.set.time ?? S.defaultTime;
  const subNames = (scene.display ?? 'lower-third') === 'lower-third';
  const {cues, actors, setKeys, placements} = useMemo(() => {
    const {cues, actors} = resolveSetDialog(scene, plan, o);
    const key = `${scene.set.id} sahnesi, ${plan.frames} kare (${o === 'vertical' ? 'dikey' : 'yatay'})`;
    warnTiming(key, timingIssues(cues, actors, plan));
    const g: SceneGeom = {S, o, cues, actors, plan, time};
    if (!warnedLayout.has(key)) {
      warnedLayout.add(key);
      const issues = layoutIssues(g, scene);
      if (issues.length) console.warn(`[S2 yerleşim] ${key}:\n  ` + issues.join('\n  '));
    }
    const placements = placeCallouts(g, scene.callouts ?? [], subNames);
    const setKeys = (scene.setKeys ?? []).map((k) => ({...(k as Record<string, unknown>), f: plan.t(k.at), d: Math.max(1, Math.round((k.dur ?? 0.6) * plan.fps))}) as Record<string, unknown> & {f: number; d: number}).sort((a, b) => a.f - b.f);
    return {cues, actors, setKeys, placements};
  }, [scene, plan, o, S, time, subNames]);

  // set prop'ları: başlangıç + anahtarlar (sayılar yumuşak, diğerleri anında)
  const props: Record<string, number | string | boolean> = {...S.defaults, ...(scene.set.props ?? {})};
  const names = new Set(setKeys.flatMap((k) => Object.keys(k).filter((n) => !['at', 'dur', 'f', 'd'].includes(n))));
  names.forEach((n) => {
    const ks = setKeys.filter((k) => k[n] !== undefined);
    const init = props[n];
    if (typeof ks[0][n] === 'number') props[n] = numTrack(ks.map((k) => ({f: k.f, dur: k.d, v: k[n] as number})), typeof init === 'number' ? init : 0, f);
    else props[n] = stepTrack(ks.map((k) => ({f: k.f, v: k[n] as string | boolean})), init as string | boolean, f).v;
  });

  const lookCtx = {actors, plan, anchors: S.anchors};
  const states: ActorState[] = actors.map((a) => actorAt(a, f, lookCtx));
  const camState = cameraAt(cues, f);
  const drawFor = (s: ActorState) => ({rim: S.rim(time, s.spot), zoom: camState.zoom, time});
  // gövdesi kadraj dışında kalan oyuncu (ör. yakın plana kesmede kenardaki noktada duran) çizilmez
  const camNow = camProjection(cues, f, S, o);
  const shown = states.filter((s) => actorOnScreen(s, camNow));
  const occupants: Occupant[] = shown.filter((s) => s.opacity > 0.05).map((s) => ({id: s.id, x: s.x, y: s.y, scale: s.scale, spot: s.spot, moving: s.moving, sofa: s.sofa}));
  const elif = states.find((s) => s.id === 'elif');
  const elifHand = scene.set.id === 'basement' && elif && typeof props.inspect === 'number' && props.inspect > 0 ? elifTorchHand(elif, f, drawFor(elif)) : undefined;
  const board = scene.board ? <BoardView c={scene.board} f={f} times={boardTimes(scene.board, plan, f, boardFirstLine)} pointing={elif?.arms === 'point' || !!scene.cast.elif} big={o === 'vertical'} /> : undefined;
  const ctx: SetCtx = {time, props, orientation: o, cam: camState, occupants, elifHand, board, boardTone: scene.board?.tone};
  const sorted = [...shown].sort((a, b) => a.y - b.y);
  const chars = (
    <g>
      {sorted.map((s) => (
        <ActorView key={s.id} s={s} o={drawFor(s)} />
      ))}
    </g>
  );
  const anchorPt = (a: string | Pt): Pt | undefined => {
    if (typeof a !== 'string') return a;
    const st = states.find((s) => s.id === a);
    if (st) return headAnchor(st, f, drawFor(st));
    return S.anchors[a];
  };

  return (
    <AbsoluteFill style={{backgroundColor: theme.bg}}>
      <Camera
        set={scene.set.id}
        cues={cues}
        overlay={(cam) => (
          <>
            {(scene.callouts ?? []).map((c, i) => {
              const p = anchorPt(c.anchor);
              if (!p) return null;
              const pl = placements[i];
              return <CalloutView key={i} p={cam.toScreen(p)} text={c.text} start={plan.t(c.at)} end={plan.t(c.until, plan.frames)} side={pl?.side ?? c.side} pos={pl?.pos ?? c.pos} />;
            })}
            {plan.lines
              .filter((l) => l.bubble)
              .map((l) => {
                const st = states.find((s) => s.id === l.by);
                if (!st || f < l.start || f > l.end) return null;
                return <Bubble key={l.i} text={l.bubble!} head={cam.toScreen(headAnchor(st, f, drawFor(st)))} start={l.start} end={l.end} who={l.by} />;
              })}
          </>
        )}
      >
        <S.Back ctx={ctx} />
        {S.Grade ? <S.Grade time={time}>{chars}</S.Grade> : chars}
        <S.Front ctx={ctx} />
      </Camera>
      <Subtitles2 lines={plan.lines} frames={plan.frames} names={subNames} />
    </AbsoluteFill>
  );
};

// ─────────────────────────────── board ───────────────────────────────
type BoardScene = Extract<Scene2, {type: 'board'}>;
/** 'board' sahnesini ofis setinde bir set-dialog'a çevirir: Elif tahtada; maddeler açılırken işaret eder, kamera tahtaya yaklaşır. */
export const boardToDialog = (scene: BoardScene, plan: ScenePlan): SetDialogScene => {
  const bt = boardTimes(scene.board, plan, 0);
  const secs = (fr: number) => fr / plan.fps;
  const auto: CastKey[] = [];
  bt.items.forEach((t, i) => {
    auto.push({at: secs(t - 2), arms: 'point', look: 'board'});
    const next = bt.items[i + 1];
    if (next === undefined || next - t > 2.4 * plan.fps) auto.push({at: secs(t + 1.6 * plan.fps), arms: 'explain', look: scene.visitor ? 'auto' : 'camera'});
  });
  const elif: CastMember = {
    spot: {v: 'elifBoardV', h: 'elifBoard'},
    expr: 'happy',
    arms: 'explain',
    look: scene.visitor ? 'auto' : 'camera',
    ...scene.elif,
    keys: scene.elif?.keys ?? auto,
  };
  const cast: SetDialogScene['cast'] = {elif};
  if (scene.visitor) {
    const {who, ...rest} = scene.visitor;
    cast[who] = {spot: {v: 'visitorBoardV', h: 'visitorChair'}, pose: 'sit', expr: 'neutral', ...rest} as CastMember;
  }
  const first = bt.items[0] ?? Math.round(plan.fps);
  const camera: CamCue[] = scene.camera ?? [
    {at: 0, frame: 'medium', move: 'cut'},
    {at: secs(first), frame: 'board', move: 'slow', dur: 2.6},
    // son madde okunduktan sonra sahne hâlâ sürüyorsa geniş plana dön
    ...(bt.items.length && plan.frames - (bt.items[bt.items.length - 1] + 2.5 * plan.fps) > 1.5 * plan.fps
      ? [{at: secs(bt.items[bt.items.length - 1] + 2.5 * plan.fps), frame: 'medium', move: 'ease' as const, dur: 1.2}]
      : []),
  ];
  return {type: 'set-dialog', set: {id: 'office', time: scene.time ?? 'day'}, cast, camera, board: scene.board, callouts: scene.callouts, lines: scene.lines, seconds: scene.seconds};
};

export const BoardSceneView: React.FC<{scene: BoardScene; plan: ScenePlan}> = ({scene, plan}) => {
  const d = useMemo(() => boardToDialog(scene, plan), [scene, plan]);
  return <SetDialog scene={d} plan={plan} />;
};

// ─────────────────────────────── insert ───────────────────────────────
type InsertScene = Extract<Scene2, {type: 'insert'}>;
export const InsertSceneView: React.FC<{scene: InsertScene; plan: ScenePlan}> = ({scene, plan}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: theme.bg}}>
      <Background />
      <InsertView c={scene.insert} f={f} plan={plan} />
      <RepresentativeTag text={scene.label ?? 'temsilî'} />
      <Subtitles2 lines={plan.lines} frames={plan.frames} />
    </AbsoluteFill>
  );
};

// ─────────────────────────────── cta ───────────────────────────────
type CtaScene = Extract<Scene2, {type: 'cta'}>;
/** Sezon 1 kapanış kartının iki en-boy oranına uyarlanmış hâli; arkada bulanık ofis.
 *  Yatay: Elif sağda el sallar, yazılar solda. Dikey: yazılar üstte (üst bandın altından), Elif altta yarım boy el sallar
 *  (yüzü alt güvenli alanın üstünde; gövdesi platform arayüzünün altında kalabilir). Elif'in kapanış satırında dudak senkronu. */
export const CtaSceneView: React.FC<{scene: CtaScene; plan: ScenePlan}> = ({scene, plan}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const v = height > width;
  const p = easeOutBack(clamp(f / 14));
  const fade = (s: number) => clamp((f - s) / 12);
  const S = SETS.office;
  const fr = S.C.frames[v ? 'vertical' : 'horizontal'].wide;
  const ctx: SetCtx = {time: 'day', props: {...S.defaults, focus: 1}, orientation: v ? 'vertical' : 'horizontal', cam: {...fr, t: 1}, occupants: []};
  const withElif = scene.elif !== false;
  const elifLine = plan.lines.find((l) => l.by === 'elif' && f >= l.start && f < l.speakEnd);
  const mouthTrack = useMemo(() => (elifLine ? visemeTrack(elifLine.text, elifLine.speakEnd - elifLine.start) : []), [elifLine]);
  const m = elifLine ? mouthTrack[f - elifLine.start] : undefined;
  const mouth = m && m !== 'X' ? m : undefined;
  const sp = safe2[v ? 'vertical' : 'horizontal'];
  // dikey Elif: alttan yükselerek girer (kısa taşma), kameraya döner
  const rise = easeOutBack(clamp((f - 6) / 16));
  const sideText = withElif && !v;
  return (
    <AbsoluteFill style={{backgroundColor: theme.bg}}>
      <Camera set="office" cues={[{f: 0, frame: fr, move: 'cut', dur: 1}]} drift={0.6}>
        <S.Back ctx={ctx} />
        <S.Front ctx={ctx} />
      </Camera>
      <AbsoluteFill style={{background: 'rgba(14,27,44,0.8)'}} />
      {withElif && !v && (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
          <Elif x={1500} y={1010} scale={0.98} pose="stand" expr="happy" arms="wave" flip seed={10} lookX={0.25} mouth={mouth} rim={{color: '#FFD08A', side: 'right'}} />
        </svg>
      )}
      {withElif && v && (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
          <defs>
            <radialGradient id="ctaElifGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#F2A93B" stopOpacity={0.22} />
              <stop offset="1" stopColor="#F2A93B" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={560} cy={1500} rx={430} ry={330} fill="url(#ctaElifGlow)" opacity={clamp(rise)} />
          <g transform={`translate(0 ${(1 - rise) * 260})`} opacity={clamp(rise * 1.5)}>
            <Elif x={560} y={2150} scale={1.22} pose="stand" expr="happy" arms="wave" seed={10} lookX={-0.1} mouth={mouth} rim={{color: '#FFD08A', side: 'right'}} />
          </g>
        </svg>
      )}
      <AbsoluteFill
        style={{
          alignItems: sideText ? 'flex-start' : 'center',
          justifyContent: v && withElif ? 'flex-start' : 'center',
          fontFamily: theme.font,
          color: theme.ink,
          textAlign: sideText ? 'left' : 'center',
          padding: v ? `${withElif ? sp.top + 115 : sp.top}px ${sp.side}px ${sp.bottom}px` : `120px 900px 170px 140px`,
        }}
      >
        <div style={{transform: `scale(${0.85 + 0.15 * p})`, opacity: clamp(p * 1.3), transformOrigin: sideText ? 'left center' : 'center top'}}>
          <Img src={staticFile('logo/star-ikiz-logo-renkli.jpg')} style={{width: v ? (withElif ? 230 : 300) : 230, height: 'auto', display: 'block', margin: sideText ? '0 0 34px' : `0 auto ${v && withElif ? 34 : 44}px`, borderRadius: 20}} />
          <div style={{fontSize: v ? 68 : 60, fontWeight: 800, lineHeight: 1.1, textWrap: 'balance'} as React.CSSProperties}>{nb(scene.title)}</div>
          <div style={{fontSize: v ? 42 : 36, fontWeight: 700, marginTop: v ? 40 : 32}}>{brand.fullName}</div>
          <div style={{fontSize: v ? 32 : 28, color: theme.inkSoft, marginTop: 14}}>{brand.tagline}</div>
          <div style={{display: 'inline-block', marginTop: v ? 40 : 34, background: theme.accent, color: theme.bg, fontSize: v ? 40 : 34, fontWeight: 800, padding: v ? '22px 40px' : '18px 34px', borderRadius: 999, opacity: fade(15)}}>{brand.contact}</div>
          <div style={{fontSize: v ? 32 : 28, color: theme.inkSoft, marginTop: 22, opacity: fade(20)}}>{brand.city}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SceneView2: React.FC<{scene: Scene2; plan: ScenePlan}> = ({scene, plan}) => {
  switch (scene.type) {
    case 'set-dialog':
      return <SetDialog scene={scene} plan={plan} />;
    case 'board':
      return <BoardSceneView scene={scene} plan={plan} />;
    case 'insert':
      return <InsertSceneView scene={scene} plan={plan} />;
    case 'cta':
      return <CtaSceneView scene={scene} plan={plan} />;
  }
};

export type {CharacterId};
