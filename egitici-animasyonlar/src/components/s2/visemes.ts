// Türkçe metinden yaklaşık ağız şekli (viseme) dizisi — Preston Blair / Rhubarb şekilleri (contracts.ts → MouthShape).
// Eşleme: a→D · e/i/ı→C · o/ö→E · u/ü→F · m/b/p→A · f/v→G · l→H · diğer ünsüzler→B · duraklama→X
import type {MouthShape} from '../../characters/contracts';

type Seg = {s: MouthShape; w: number};

const VOWEL: Record<string, MouthShape> = {a: 'D', â: 'D', e: 'C', i: 'C', ı: 'C', î: 'C', o: 'E', ö: 'E', u: 'F', ü: 'F', û: 'F'};
const CONS: Record<string, MouthShape> = {m: 'A', b: 'A', p: 'A', f: 'G', v: 'G', l: 'H'};

const toSegs = (text: string): Seg[] => {
  const t = text.toLocaleLowerCase('tr-TR');
  const out: Seg[] = [];
  for (const ch of t) {
    if (VOWEL[ch]) out.push({s: VOWEL[ch], w: 1.0});
    else if (CONS[ch]) out.push({s: CONS[ch], w: CONS[ch] === 'A' ? 0.8 : 0.7});
    else if (/[a-zçğşı]/.test(ch)) out.push({s: 'B', w: 0.6});
    else if (/[0-9]/.test(ch)) out.push({s: 'C', w: 1.4}, {s: 'B', w: 0.6}); // rakam ≈ bir hece
    else if (/[,;:—–]/.test(ch)) out.push({s: 'X', w: 2.6});
    else if (/[.!?…]/.test(ch)) out.push({s: 'X', w: 3.6});
    else if (ch === ' ') {
      // kelime arası: önceki şekli hafif uzatır
      if (out.length) out[out.length - 1].w += 0.25;
    }
  }
  // sondaki duraklamalar konuşma süresine sayılmaz
  while (out.length && out[out.length - 1].s === 'X') out.pop();
  return out;
};

const MIN: Partial<Record<MouthShape, number>> = {X: 2, A: 2, G: 2, H: 2};

/**
 * Bir satırın konuşma süresine (kare) yayılmış ağız şekilleri. Hızlı titreme olmasın diye çok kısa parçalar komşusuna
 * katılır (ünlüler ≥ 3 kare, kapanışlar ≥ 2 kare) → saniyede ≈ 7–10 şekil değişimi.
 */
export const visemeTrack = (text: string, frames: number): MouthShape[] => {
  const segs = toSegs(text);
  if (frames <= 0) return [];
  if (!segs.length) return new Array(frames).fill('X');
  const total = segs.reduce((a, s) => a + s.w, 0);
  let list = segs.map((s) => ({s: s.s, len: (s.w / total) * frames}));
  // aynı şekilleri birleştir
  const merge = () => {
    const m: typeof list = [];
    for (const x of list) {
      if (m.length && m[m.length - 1].s === x.s) m[m.length - 1].len += x.len;
      else m.push({...x});
    }
    list = m;
  };
  merge();
  for (let guard = 0; guard < 400; guard++) {
    let worst = -1;
    let worstLen = Infinity;
    list.forEach((x, i) => {
      const min = MIN[x.s] ?? 3;
      if (x.len < min && x.len < worstLen) {
        worst = i;
        worstLen = x.len;
      }
    });
    if (worst < 0 || list.length < 2) break;
    const a = list[worst - 1];
    const b = list[worst + 1];
    // daha uzun komşuya katıl (kapanış A/G ise sonraki ünlüye)
    const into = !a ? b : !b ? a : a.len >= b.len ? a : b;
    into.len += list[worst].len;
    list.splice(worst, 1);
    merge();
  }
  const out: MouthShape[] = [];
  let acc = 0;
  for (const x of list) {
    const end = Math.round(acc + x.len);
    for (let i = Math.round(acc); i < end && out.length < frames; i++) out.push(x.s);
    acc += x.len;
  }
  while (out.length < frames) out.push('X');
  return out;
};
