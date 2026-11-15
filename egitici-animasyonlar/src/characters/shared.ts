// Ortak karakter yardımcıları (deterministik)
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const hexToRgb = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

/** Gölge tonu: ~%18 koyu, hafif soğuk/morumsu */
export const shade = (hex: string, amt = 0.18) => {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * (1 - amt) - 4, g * (1 - amt) - 6, b * (1 - amt) + 6);
};
/** Işık tonu: ~%12 açık, sıcak */
export const tint = (hex: string, amt = 0.12) => {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * amt + 6, g + (255 - g) * amt + 3, b + (255 - b) * amt - 4);
};

/** Tohumlu sinüs (rastgelelik yerine) */
export const seeded = (frame: number, seed = 0, speed = 1) => Math.sin(frame * 0.05 * speed + seed * 12.9898);

/** Göz kırpma: 0 açık … 1 kapalı. Periyodik, tohumla kaydırılmış; 3 kare kapanma, 3 kare açılma. */
export const blink = (frame: number, seed = 0, period = 110) => {
  const t = (frame + Math.floor(Math.abs(seed) * 37)) % period;
  if (t < 3) return clamp01((t + 1) / 3);
  if (t < 6) return clamp01((6 - t) / 3);
  return 0;
};

/** Nefes: -1..1 (1–2 px'lik göğüs/omuz hareketi için çarpın) */
export const breathe = (frame: number, seed = 0) => Math.sin((frame + seed * 13) / 22);

/** İki durum arası çapraz geçiş oranı (8–16 kare) */
export const crossfade = (frame: number, start: number, len = 12) => clamp01((frame - start) / len);

export const DEFAULT_RIM = {color: '#FFD08A', side: 'right' as const};
