// Ortak çizim bağlamı (bina cephesi seti)
import type {TimeOfDay} from '../contracts';
import {BASE, makeGrade, tri, type Grade, type Tri} from './palette';

export type Ctx = {
  time: TimeOfDay;
  frame: number;
  seed: number;
  glow: number; // 0..1 ışık kaynakları
  g: Grade;
  lit: boolean; // akşam/gece: pencereler ve lambalar yanar
  sunny: boolean; // gündüz/sabah: güneş gölgeleri
  id: (name: string) => string; // örnek başına benzersiz SVG id
  t: (base: string, s?: number, l?: number) => Tri;
  /** Gölge rengi (güneş/ambiyans) */
  shadow: string;
  shadowOp: number;
  /** Güneş gölge ofseti (cephe düzleminde, metre başına) */
  sdx: number;
  sdy: number;
};

export const makeCtx = (time: TimeOfDay, frame: number, seed: number, glow: number, uid: string): Ctx => {
  const g = makeGrade(time);
  const lit = time === 'evening' || time === 'night';
  const sunny = time === 'day' || time === 'morning';
  return {
    time,
    frame,
    seed,
    glow,
    g,
    lit,
    sunny,
    id: (name) => `st${uid}-${name}`,
    t: (base, s, l) => tri(g, base, s, l),
    shadow: lit ? '#1C1530' : '#3B2F5C',
    shadowOp: lit ? 0.2 : 0.26,
    sdx: sunny ? -0.42 : 0,
    sdy: sunny ? 0.58 : 0.25,
  };
};

/** Deterministik 0..1 karma (index → değer) */
export const hash01 = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Tohumlu yumuşak salınım */
export const wob = (frame: number, phase: number, speed = 1) => Math.sin(frame * 0.05 * speed + phase * 12.9898);

export const fmt = (n: number) => Math.round(n * 10) / 10;

export {BASE};
