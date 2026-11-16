// Sezon 1 — sahne ve bölüm zamanlaması. Satır süreleri okuma hızından hesaplanır; 'L2+0.5' gibi zamanlar kareye çevrilir.
import type {Episode2, Line2, Orient, Scene2, T2} from '../../types';

export const FPS2 = 30;
/** Türkçe okuma hızı (karakter/sn). Rehber: 14–16. Alt yazı ve dudak senkronu buna göre zamanlanır. */
export const CPS = 15;
export const LINE_GAP = 0.25; // satırlar arası doğal nefes (sn)
export const FADE_FRAMES = 8; // sahneler arası çapraz geçiş
export const DIP_FRAMES = 6;

export type Orientation = 'vertical' | 'horizontal';
export const pick = <T>(o: Orient<T>, orientation: Orientation): T =>
  o !== null && typeof o === 'object' && 'v' in (o as object) && 'h' in (o as object) ? (orientation === 'vertical' ? (o as {v: T}).v : (o as {h: T}).h) : (o as T);

/** Satırın önerilen süresi (sn): karakter sayısı / CPS + kısa nefes, en az 1.2 sn */
export const lineSeconds = (text: string) => Math.max(1.2, Math.round((text.length / CPS + 0.3) * 10) / 10);

export type PlannedLine = Line2 & {i: number; start: number; end: number; speakEnd: number};
/** overlapOut: sahnenin son kaç karesi bir sonraki sahnenin girişiyle (çapraz geçiş / kararma) örtüşür. planEpisode doldurur. */
export type ScenePlan = {frames: number; lines: PlannedLine[]; t: (x: T2 | undefined, fallback?: number) => number; fps: number; overlapOut?: number};

const DEFAULT_SECONDS: Record<Scene2['type'], number> = {'set-dialog': 5, board: 6, insert: 5, cta: 4};

export const planScene = (scene: Scene2, fps = FPS2): ScenePlan => {
  const lead = scene.lead ?? 0.5;
  const tail = scene.tail ?? 0.7;
  let t = lead;
  const lines: PlannedLine[] = (scene.lines ?? []).map((l, i) => {
    if (i > 0) t += LINE_GAP;
    t += l.pause ?? 0;
    const d = l.dur ?? lineSeconds(l.text);
    const start = Math.round(t * fps);
    const end = Math.round((t + d) * fps);
    t += d;
    // ağız hareketi satır süresinin ~%90'ında biter (son kelimeden sonra ağız kapanır)
    return {...l, i, start, end, speakEnd: start + Math.max(4, Math.round((end - start) * 0.9))};
  });
  const auto = lines.length ? t + tail : DEFAULT_SECONDS[scene.type];
  const frames = Math.round((scene.seconds ?? auto) * fps);
  const tf = (x: T2 | undefined, fallback = 0): number => {
    if (x === undefined) return fallback;
    if (typeof x === 'number') return Math.round(x * fps);
    const s = x.replace(/\s+/g, '');
    let m = /^L(\d+)(\.end)?([+-]\d+(?:\.\d+)?)?$/.exec(s);
    if (m) {
      const ln = lines[Number(m[1]) - 1];
      if (!ln) {
        console.warn(`Zaman '${x}': satır yok`);
        return fallback;
      }
      return (m[2] ? ln.end : ln.start) + Math.round(Number(m[3] ?? 0) * fps);
    }
    m = /^end([+-]\d+(?:\.\d+)?)?$/.exec(s);
    if (m) return frames + Math.round(Number(m[1] ?? 0) * fps);
    const n = Number(s);
    if (!Number.isNaN(n)) return Math.round(n * fps);
    console.warn(`Zaman anlaşılamadı: '${x}'`);
    return fallback;
  };
  return {frames, lines, t: tf, fps};
};

export type EpisodePlanItem = {scene: Scene2; plan: ScenePlan; from: number; overlapIn: number};
/** Sahneleri zamana dizer: 'fade' girişinde sahne bir öncekinin son 8 karesiyle üst üste biner. */
export const planEpisode = (ep: Episode2, fps = FPS2) => {
  let from = 0;
  const items: EpisodePlanItem[] = ep.scenes.map((scene, i) => {
    const plan = planScene(scene, fps);
    const overlapIn = i > 0 && (scene.transition ?? 'fade') === 'fade' ? FADE_FRAMES : 0;
    from -= overlapIn;
    const it = {scene, plan, from, overlapIn};
    from += plan.frames;
    return it;
  });
  // çıkış örtüşmesi: sonraki sahne 'fade' ise son FADE_FRAMES, 'dip' ise son DIP_FRAMES kare geçişte kalır
  items.forEach((it, i) => {
    const nt = items[i + 1]?.scene.transition ?? (items[i + 1] ? 'fade' : undefined);
    it.plan.overlapOut = nt === 'fade' ? FADE_FRAMES : nt === 'dip' ? DIP_FRAMES : 0;
  });
  return {items, frames: Math.max(1, from)};
};
export const episode2Frames = (ep: Episode2) => planEpisode(ep).frames;
