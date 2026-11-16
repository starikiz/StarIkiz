// Sezon 1 — zaman, yumuşatma ve anahtar kare yardımcıları (deterministik; Math.random / Date yok).
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Hafif taşan yumuşatma (taşma ≈ %6 → yerleşme) */
export const easeOutBack = (t: number, s = 1.2) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
/** Sönümlü yay: 0'dan başlar, 1'in çevresinde salınıp yerleşir (t kare cinsinden) */
export const settle = (t: number, freq = 0.32, decay = 0.16) => (t <= 0 ? 0 : 1 - Math.exp(-t * decay) * Math.cos(t * freq));

/** Tohumlu gürültü: birkaç sinüsün toplamı, -1..1 */
export const noise = (t: number, seed = 0) =>
  (Math.sin(t * 1.13 + seed * 7.1) * 0.5 + Math.sin(t * 2.37 + seed * 3.3) * 0.3 + Math.sin(t * 4.71 + seed * 1.7) * 0.2);

export type NumKey = {f: number; dur: number; v: number};
/** Sayısal iz: her anahtar `f` karesinde başlar, `dur` karede `v` değerine yumuşakça varır. */
export const numTrack = (keys: NumKey[], initial: number, frame: number, ease: (t: number) => number = easeInOut) => {
  let base = initial;
  let cur = initial;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (frame < k.f) break;
    if (i > 0) {
      const p = keys[i - 1];
      base = lerp(base, p.v, ease(clamp((k.f - p.f) / Math.max(1, p.dur))));
    }
    cur = lerp(base, k.v, ease(clamp((frame - k.f) / Math.max(1, k.dur))));
  }
  return cur;
};

export type StepKey<T> = {f: number; v: T};
/** Ayrık iz: son anahtarın değeri + geçişin başladığı kare + önceki değer (çapraz geçişler için) */
export const stepTrack = <T>(keys: StepKey<T>[], initial: T, frame: number): {v: T; prev: T; since: number} => {
  let v = initial;
  let prev = initial;
  let since = -1e9;
  for (const k of keys) {
    if (frame < k.f) break;
    if (k.v !== v) {
      prev = v;
      v = k.v;
      since = k.f;
    }
  }
  return {v, prev, since};
};
