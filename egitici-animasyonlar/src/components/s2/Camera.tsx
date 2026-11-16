// Sezon 1 — sanal kamera. İçerik set koordinatında (2400×2400) çizilir; kamera (x, y, zoom) anahtarlarıyla
// sert kesme, yumuşak push-in/pan ve yavaş süzülme yapar; isteğe bağlı hafif sarsıntı ve çok hafif "nefes" (drift).
// Çıktı 1080×1920 ise setlerin frames.vertical, 1920×1080 ise frames.horizontal kadrajları kullanılır.
import React, {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {CameraFrame} from '../../sets/contracts';
import type {CamCue, SetId} from '../../types';
import {pick} from './plan';
import type {Orientation, ScenePlan} from './plan';
import {SETS, frameByName} from './sets';
import type {CamState, Pt, SetAdapter} from './sets';
import {clamp, easeInOut, noise, smooth} from './time';

export type ResolvedCue = {f: number; frame?: CameraFrame; name?: string; move: 'cut' | 'ease' | 'slow'; dur: number; shake?: number};

export const orientationOf = (w: number, h: number): Orientation => (h > w ? 'vertical' : 'horizontal');

/** CamCue[] → kare cinsinden çözülmüş anahtarlar (ilk anahtar her zaman kare 0'da kesmedir) */
export const resolveCues = (set: SetAdapter, cues: CamCue[], plan: ScenePlan, o: Orientation): ResolvedCue[] => {
  const out: ResolvedCue[] = cues.map((c) => {
    const fr = c.frame !== undefined ? pick(c.frame, o) : undefined;
    const move = c.move ?? 'ease';
    const durS = c.dur ?? (c.shake !== undefined && fr === undefined ? 0.5 : move === 'slow' ? 3 : 1.0);
    // satır başına bağlı sert kesme bir kare ÖNCE düşer: yeni çekim, konuşanın alt yazısı görünmeden önce ekranda olur
    const atLineStart = typeof c.at === 'string' && /^L\d+$/.test(c.at.replace(/\s+/g, ''));
    const f0 = plan.t(c.at);
    return {
      f: move === 'cut' && atLineStart && f0 > 0 ? f0 - 1 : f0,
      frame: fr === undefined ? undefined : typeof fr === 'string' ? frameByName(set, fr, o) : fr,
      name: typeof fr === 'string' ? fr : undefined,
      move,
      dur: Math.max(1, Math.round(durS * plan.fps)),
      shake: c.shake,
    };
  });
  out.sort((a, b) => a.f - b.f);
  const firstFrame = out.find((c) => c.frame);
  if (!firstFrame) {
    const name = Object.keys(set.C.frames[o])[0];
    out.unshift({f: 0, frame: frameByName(set, name, o), name, move: 'cut', dur: 1});
  } else if (firstFrame.f > 0 || firstFrame.move !== 'cut') {
    out.unshift({...firstFrame, f: 0, move: 'cut'});
  }
  return out;
};

const zlerp = (a: number, b: number, t: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);

/** Kameranın karedeki durumu (saf fonksiyon) */
export const cameraAt = (cues: ResolvedCue[], frame: number, opts: {drift?: number; seed?: number} = {}): CamState => {
  const fcs = cues.filter((c) => c.frame);
  const evalAt = (c: ResolvedCue, base: {x: number; y: number; zoom: number}, at: number) => {
    if (c.move === 'cut') return {s: {...c.frame!}, e: 1};
    const p = clamp((at - c.f) / c.dur);
    const e = c.move === 'slow' ? smooth(p) : easeInOut(p);
    // zoom logaritmik uzayda (push-in doğal hızda ilerler)
    return {s: {x: base.x + (c.frame!.x - base.x) * e, y: base.y + (c.frame!.y - base.y) * e, zoom: zlerp(base.zoom, c.frame!.zoom, e)}, e};
  };
  let base = {...fcs[0].frame!};
  let cur = base;
  let fromName = fcs[0].name;
  let toName = fcs[0].name;
  let t = 1;
  for (let i = 0; i < fcs.length; i++) {
    const c = fcs[i];
    if (frame < c.f) break;
    if (i > 0) base = evalAt(fcs[i - 1], base, c.f).s; // bir önceki geçişin bu anahtarın başındaki hâli
    const r = evalAt(c, base, frame);
    cur = r.s;
    fromName = c.move === 'cut' ? c.name : fcs[i - 1]?.name;
    toName = c.name;
    t = r.e;
  }
  // sarsıntı (ekran px'i cinsinden, sönümlü)
  let sx = 0;
  let sy = 0;
  for (const c of cues) {
    if (c.shake === undefined || frame < c.f || frame > c.f + c.dur) continue;
    const k = c.shake * Math.pow(1 - (frame - c.f) / c.dur, 2);
    sx += noise(frame * 1.9, c.f) * 16 * k;
    sy += noise(frame * 2.3, c.f + 5) * 12 * k;
  }
  // çok hafif kamera nefesi: kadraj donmasın
  const d = opts.drift ?? 1;
  const s = opts.seed ?? 0;
  const dx = Math.sin(frame / 61 + s) * 5 * d + sx;
  const dy = Math.sin(frame / 83 + 1.3 + s) * 3.5 * d + sy;
  const dz = 1 + Math.sin(frame / 97 + 0.7 + s) * 0.004 * d;
  return {x: cur.x + dx / cur.zoom, y: cur.y + dy / cur.zoom, zoom: cur.zoom * dz, fromName, toName, t};
};

export const clampCam = (c: CamState, W: number, H: number, b: SetAdapter['bounds']): CamState => {
  const w = W / c.zoom;
  const h = H / c.zoom;
  const fit = (v: number, half: number, a: number, z: number) => (z - a < half * 2 ? (a + z) / 2 : clamp(v, a + half, z - half));
  return {...c, x: fit(c.x, w / 2, b.x0, b.x1), y: fit(c.y, h / 2, b.y0, b.y1)};
};

export type CamProjection = CamState & {W: number; H: number; orientation: Orientation; toScreen: (p: Pt) => Pt; viewBox: string};
export const project = (c: CamState, W: number, H: number): CamProjection => {
  const w = W / c.zoom;
  const h = H / c.zoom;
  const x0 = c.x - w / 2;
  const y0 = c.y - h / 2;
  return {
    ...c,
    W,
    H,
    orientation: orientationOf(W, H),
    toScreen: (p) => ({x: (p.x - x0) * c.zoom, y: (p.y - y0) * c.zoom}),
    viewBox: `${x0.toFixed(2)} ${y0.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`,
  };
};

const CamCtx = createContext<CamProjection | null>(null);
/** Kamera içindeki/üstündeki bileşenler için: o anki kamera + set→ekran dönüşümü */
export const useCamera = () => useContext(CamCtx);

/**
 * <Camera set="office" cues={[{at: 0, frame: 'wide'}, {at: 2, frame: 'board', move: 'ease', dur: 1.5}]} plan={plan}>
 *   {...set katmanları ve karakterler, set koordinatında...}
 * </Camera>
 * `overlay` kamera dönüşümünün DIŞINDA (ekran koordinatında) çizilir; useCamera() ile set noktalarını ekrana çevirir.
 */
export const Camera: React.FC<{
  set: SetId;
  cues: CamCue[] | ResolvedCue[];
  plan?: ScenePlan;
  drift?: number;
  children: React.ReactNode | ((cam: CamProjection) => React.ReactNode);
  overlay?: React.ReactNode | ((cam: CamProjection) => React.ReactNode);
}> = ({set, cues, plan, drift = 1, children, overlay}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const o = orientationOf(width, height);
  const S = SETS[set];
  const resolved: ResolvedCue[] =
    cues.length && 'f' in (cues[0] as object)
      ? (cues as ResolvedCue[])
      : resolveCues(S, cues as CamCue[], plan ?? {frames: 1, lines: [], fps, t: (x, fb = 0) => (typeof x === 'number' ? Math.round(x * fps) : fb)}, o);
  const cam = project(clampCam(cameraAt(resolved, frame, {drift}), width, height, S.bounds), width, height);
  return (
    <CamCtx.Provider value={cam}>
      <svg width={width} height={height} viewBox={cam.viewBox} style={{position: 'absolute', inset: 0}}>
        {typeof children === 'function' ? children(cam) : children}
      </svg>
      {typeof overlay === 'function' ? overlay(cam) : overlay}
    </CamCtx.Provider>
  );
};
