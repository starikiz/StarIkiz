// Türkçe metinden yaklaşık ağız şekli (viseme) dizisi — Preston Blair / Rhubarb şekilleri (contracts.ts → MouthShape).
// Eşleme: a→D · e/i/ı→C · o/ö→E · u/ü→F · m/b/p→A · f/v→G · l→H · diğer ünsüzler→B · duraklama→X
import type {MouthShape} from '../../characters/contracts';

type Seg = {s: MouthShape; w: number};

const VOWEL: Record<string, MouthShape> = {a: 'D', â: 'D', e: 'C', i: 'C', ı: 'C', î: 'C', o: 'E', ö: 'E', u: 'F', ü: 'F', û: 'F'};
const CONS: Record<string, MouthShape> = {m: 'A', b: 'A', p: 'A', f: 'G', v: 'G', l: 'H'};

const consShape = (ch: string): MouthShape => CONS[ch] ?? 'B';

/**
 * Heceye dayalı şekil dizisi: Türkçede her hecede tek ünlü vardır. Hece = [başlangıç ünsüzü] + ünlü + [kapanış ünsüzleri].
 * Başlangıç ünsüzü kısa bir geçiş şekli verir (m/b/p kapanır, f/v dişler, l dil, diğerleri yarı açık B); ünlü hecenin
 * çoğunu taşır. Böylece "a-la-ma" gibi aynı ünlülü heceler arasında da ağız kısa kapanıp açılır (donuk açık ağız olmaz).
 */
const toSegs = (text: string): Seg[] => {
  const t = text.toLocaleLowerCase('tr-TR');
  const out: Seg[] = [];
  const words = t.split(/(\s+|[,;:—–.!?…]+)/).filter((w) => w.length);
  for (const w of words) {
    if (/^\s+$/.test(w)) {
      if (out.length) out[out.length - 1].w += 0.3; // kelime arası
      continue;
    }
    if (/^[,;:—–]+$/.test(w)) {
      out.push({s: 'X', w: 2.6});
      continue;
    }
    if (/^[.!?…]+$/.test(w)) {
      out.push({s: 'X', w: 3.6});
      continue;
    }
    const chars = [...w].map((c) => (/[0-9]/.test(c) ? 'e' : c)).filter((c) => /[a-zçğıöşüâîû]/.test(c));
    const vIdx = chars.map((c, i) => (VOWEL[c] ? i : -1)).filter((i) => i >= 0);
    if (!vIdx.length) {
      chars.forEach((c) => out.push({s: consShape(c), w: 0.6}));
      continue;
    }
    vIdx.forEach((vi, k) => {
      const prevV = k === 0 ? -1 : vIdx[k - 1];
      const nextV = k === vIdx.length - 1 ? chars.length : vIdx[k + 1];
      // başlangıç: önceki ünlüden sonraki ünsüz kümesinin SON harfi (ilk hecede kümenin tamamı)
      const onset = k === 0 ? chars.slice(0, vi) : vi - prevV > 1 ? [chars[vi - 1]] : [];
      // kapanış: bir sonraki ünlüye kadar olan küme, sonuncusu hariç (son hecede kümenin tamamı)
      const coda = k === vIdx.length - 1 ? chars.slice(vi + 1) : chars.slice(vi + 1, Math.max(vi + 1, nextV - 1));
      if (onset.length) out.push({s: consShape(onset[onset.length - 1]), w: 0.45 + 0.35 * (onset.length - 1)});
      out.push({s: VOWEL[chars[vi]], w: 1.0});
      const lab = coda.find((c) => CONS[c] === 'A' || CONS[c] === 'G');
      if (lab) out.push({s: CONS[lab], w: 0.5});
      else if (coda.length) out[out.length - 1].w += 0.35 * coda.length;
    });
  }
  while (out.length && out[out.length - 1].s === 'X') out.pop();
  while (out.length && out[0].s === 'X') out.shift();
  return out;
};

/**
 * Bir satırın konuşma süresine (kare) yayılmış ağız şekilleri. Şekiller "ikişerli" (2 karelik kova) örneklenir:
 * her kovaya en çok yer kaplayan şekil düşer (m/b/p ve f/v kapanışları kovanın %30'unu kaplasa bile öncelikli).
 * İki farklı ünlü arasındaki tek kovalık B geçişi atılır (titreşim olmasın); aynı ünlüler arasındaki kalır
 * ("a-la-ma"da ağız kısa kapanıp açılır). Sonuç: saniyede ≈ 6–10 şekil değişimi.
 */
export const visemeTrack = (text: string, frames: number): MouthShape[] => {
  const segs = toSegs(text);
  if (frames <= 0) return [];
  if (!segs.length) return new Array(frames).fill('X');
  const total = segs.reduce((a, s) => a + s.w, 0);
  const spans: {s: MouthShape; a: number; b: number}[] = [];
  let acc = 0;
  for (const g of segs) {
    const len = (g.w / total) * frames;
    spans.push({s: g.s, a: acc, b: acc + len});
    acc += len;
  }
  const B = 2;
  const nb = Math.ceil(frames / B);
  const buckets: MouthShape[] = [];
  for (let k = 0; k < nb; k++) {
    const a = k * B;
    const b = Math.min(frames, a + B);
    const cover = new Map<MouthShape, number>();
    for (const sp of spans) {
      const o = Math.min(b, sp.b) - Math.max(a, sp.a);
      if (o > 0) cover.set(sp.s, (cover.get(sp.s) ?? 0) + o);
    }
    let best: MouthShape = 'X';
    let bv = -1;
    cover.forEach((v, sh) => {
      const pri = (sh === 'A' || sh === 'G') && v >= 0.3 * (b - a) ? v + 10 : v;
      if (pri > bv) {
        bv = pri;
        best = sh;
      }
    });
    buckets.push(best);
  }
  const vowel = (x: MouthShape) => x === 'C' || x === 'D' || x === 'E' || x === 'F';
  for (let k = 1; k < buckets.length - 1; k++) {
    const p = buckets[k - 1];
    const n = buckets[k + 1];
    if ((buckets[k] === 'B' || buckets[k] === 'H') && vowel(p) && vowel(n) && p !== n) buckets[k] = n;
  }
  // tek kovalık duraklamayı (X) at — virgül en az 2 kova sürsün
  for (let k = 1; k < buckets.length - 1; k++) if (buckets[k] === 'X' && buckets[k - 1] !== 'X' && buckets[k + 1] !== 'X') buckets[k] = buckets[k - 1];
  const out: MouthShape[] = [];
  for (let i = 0; i < frames; i++) out.push(buckets[Math.floor(i / B)]);
  return out;
};
