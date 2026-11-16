// Oturma odası — duvar çatlakları ve sıva kesiti (wallCutaway).
// Bütün koordinatlar arka duvar düzleminde (d = 0) — perspektif büyütmesi yok.
import React from 'react';
import {BASE, L, hash, Pal} from './geo';
import {shade, tint} from '../../characters/shared';

type Pt = [number, number];
export type CrackKind = 'hairline-plaster' | 'diagonal-structural' | 'none';

/** kolon–kiriş birleşimi (kolonun sol yüzü × kirişin alt kotu) */
export const JOINT = {x: L.column.x0, y: L.beamBottom};

// ------------------------------------------------ yapısal (diyagonal, X) çatlak
// ana kol: kolon-kiriş köşesinden sol alta (kanepe sırtının hemen üstüne) iner
const MAIN: Pt[] = [
  [1326, 772], [1308, 790], [1292, 798], [1274, 824], [1248, 836], [1226, 868], [1198, 882], [1174, 918], [1142, 932],
  [1120, 966], [1090, 980], [1066, 1016], [1032, 1032], [1010, 1066], [978, 1082], [954, 1118], [922, 1132], [900, 1168],
  [868, 1184], [848, 1218], [818, 1234], [800, 1266], [778, 1280], [766, 1298],
];
// karşı köşegen (X): ana kolu köşeye yakın keser
const COUNTER: Pt[] = [
  [1132, 784], [1152, 796], [1166, 822], [1188, 832], [1204, 858], [1226, 868], [1246, 880], [1258, 906], [1280, 916],
  [1292, 944], [1310, 954], [1320, 980],
];
const BRANCHES: Pt[][] = [
  [[1090, 980], [1074, 962], [1054, 958], [1042, 942]],
  [[922, 1132], [906, 1150], [884, 1152]],
  [[1226, 868], [1218, 896], [1222, 918]],
];
// kiriş–dolgu ayrışması (kirişin alt kotu boyunca)
const BEAM_SEP: Pt[] = [[1326, 770], [1290, 771], [1250, 768], [1206, 772], [1160, 769], [1118, 772]];
// sıva kavlaması (köşede küçük dökülmeler): düzensiz, yuvarlatılmış oyuklar (merkez, yarıçap, en-boy, tohum)
const spallShape = (cx: number, cy: number, r: number, k: number, sd: number): Pt[] => {
  const n = 11;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + sd;
    const j = 0.7 + hash(i, 80 + sd * 7) * 0.5;
    out.push([cx + Math.cos(a) * r * j, cy + Math.sin(a) * r * j * k]);
  }
  return out;
};
const SPALLS: Pt[][] = [spallShape(1310, 786, 15, 0.8, 1), spallShape(1284, 818, 10, 0.75, 2), spallShape(1246, 850, 7, 0.8, 3)];

// ------------------------------------------------ kılcal sıva çatlağı (dolgu duvarın kolon/kiriş birleşim çizgisinde)
const HAIR_V: Pt[] = [
  [1318, 780], [1310, 812], [1314, 846], [1304, 884], [1309, 926], [1300, 962], [1306, 1004], [1297, 1046], [1303, 1090],
  [1295, 1132], [1300, 1176], [1292, 1220], [1297, 1262], [1290, 1300],
];
const HAIR_H: Pt[] = [[1318, 776], [1280, 779], [1244, 774], [1206, 780], [1166, 776], [1128, 781], [1092, 777]];
const HAIR_B: Pt[][] = [
  [[1306, 1004], [1290, 1016], [1282, 1040], [1270, 1048]],
  [[1300, 1176], [1312, 1192], [1314, 1214]],
  [[1206, 780], [1198, 796], [1201, 814]],
];

/** sahne sabitleri için çatlak çapaları */
export const CRACK_ANCHORS = {
  joint: {x: JOINT.x, y: JOINT.y},
  diagonal: {start: {x: 1326, y: 772}, mid: {x: 1066, y: 1016}, end: {x: 766, y: 1298}, cross: {x: 1226, y: 868}},
  hairline: {start: {x: 1318, y: 780}, mid: {x: 1306, y: 1004}, end: {x: 1290, y: 1300}, beamEnd: {x: 1092, y: 777}},
  /** çatlakları içine alan dikdörtgen (yakın plan / insert için) */
  box: {x: 740, y: 740, w: 620, h: 590},
} as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const segLen = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/**
 * Çatlağı TEK dolu çokgen olarak üretir: çizgi, kalınlık profili w(t) = wMax·sin(πt)^0.6 + 0.6 ile
 * iki yana ofsetlenir (iki uç kılcal, orta en geniş). Büyüyen uç ayrıca 40 px'te incelir.
 * peak < 0.5 → en geniş yer başa yakın.
 */
/** kaba çizgiyi ~8 px'lik tohumlu kırıklarla inceltir (düz kenar kalmasın, kırık sıva gibi) */
const roughen = (p: Pt[], sd: number): Pt[] => {
  const out: Pt[] = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i];
    const b = p[i + 1];
    const l = segLen(a, b);
    const n = Math.max(1, Math.round(l / 9));
    const nx = -(b[1] - a[1]) / (l || 1);
    const ny = (b[0] - a[0]) / (l || 1);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      const o = (hash(i * 13 + k, 90 + sd) - 0.5) * 3.2;
      out.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]);
    }
    out.push(b);
  }
  return out;
};

export const crackPolygon = (p0: Pt[], prog: number, wMax: number, opts: {peak?: number; jit?: number; seed?: number; rough?: number} = {}): string | null => {
  if (prog <= 0 || p0.length < 2) return null;
  const peak = opts.peak ?? 0.5;
  const jit = opts.jit ?? 0.25;
  const sd = opts.seed ?? 0;
  const p = roughen(p0, opts.rough ?? sd);
  const lens = p.slice(1).map((q, i) => segLen(p[i], q));
  const total = lens.reduce((a, b) => a + b, 0);
  const vis = total * clamp01(prog);
  // görünen kısmın noktaları + yay uzunlukları
  const q: Pt[] = [p[0]];
  const sArr: number[] = [0];
  let acc = 0;
  for (let i = 0; i < lens.length; i++) {
    if (acc + lens[i] >= vis) {
      const f = (vis - acc) / lens[i];
      q.push([p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]);
      sArr.push(vis);
      break;
    }
    acc += lens[i];
    q.push(p[i + 1]);
    sArr.push(acc);
  }
  if (q.length < 2) return null;
  const width = (s: number, i: number) => {
    const t = s / total;
    // tepe noktası kaydırılmış sinüs profili
    const tt = t < peak ? (t / peak) * 0.5 : 0.5 + ((t - peak) / (1 - peak)) * 0.5;
    const base = wMax * Math.pow(Math.max(0, Math.sin(Math.PI * tt)), 0.6) + 0.6;
    const tip = Math.min(1, (vis - s) / 40 + 0.15);
    return base * tip * (1 + (hash(i, 17 + sd) - 0.5) * 2 * jit);
  };
  const Lf: Pt[] = [];
  const Rt: Pt[] = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[Math.max(0, i - 1)];
    const b = q[Math.min(q.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const w = (i === 0 || i === q.length - 1 ? 0.35 : width(sArr[i], i)) / 2;
    // kırık kenarlar asimetrik: iki yan farklı kalınlıkta
    const wl = w * (0.75 + hash(i, 41 + sd) * 0.5);
    const wr = w * 2 - wl;
    Lf.push([q[i][0] + nx * wl, q[i][1] + ny * wl]);
    Rt.push([q[i][0] - nx * wr, q[i][1] - ny * wr]);
  }
  const all = [...Lf, ...Rt.reverse()];
  return 'M ' + all.map((v) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(' L ') + ' Z';
};

type CrackSpec = {p: Pt[]; prog: number; w: number; peak?: number; seed?: number};
/** Bir grup çatlağı katmanlı çizer: kirli hale (bulanık) → aydınlık alt dudak → boşluk → derin çekirdek. */
const CrackSet: React.FC<{u: string; specs: CrackSpec[]; pal: Pal; haloW?: number}> = ({u, specs, pal, haloW = 12}) => {
  const polys = specs.map((c) => ({d: crackPolygon(c.p, c.prog, c.w, {peak: c.peak, seed: c.seed}), core: c.w >= 2.5 ? crackPolygon(c.p, c.prog, c.w * 0.38, {peak: c.peak, seed: (c.seed ?? 0) + 3, rough: c.seed ?? 0, jit: 0.1}) : null, c}));
  const live = polys.filter((x) => x.d);
  if (!live.length) return null;
  const haloPath = (c: CrackSpec) => {
    const lens = c.p.slice(1).map((q, i) => segLen(c.p[i], q));
    const total = lens.reduce((a, b) => a + b, 0);
    let left = total * clamp01(c.prog);
    let d = `M ${c.p[0][0]} ${c.p[0][1]}`;
    for (let i = 0; i < lens.length && left > 0; i++) {
      const f = Math.min(1, left / lens[i]);
      d += ` L ${c.p[i][0] + (c.p[i + 1][0] - c.p[i][0]) * f} ${c.p[i][1] + (c.p[i + 1][1] - c.p[i][1]) * f}`;
      left -= lens[i];
    }
    return d;
  };
  return (
    <g>
      {/* kirli hale: çatlak boyunca toz/kir */}
      <g filter={`url(#${u}crkblur)`} opacity={0.42} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {live.map((x, i) => (
          <path key={i} d={haloPath(x.c)} stroke={shade(pal.wall, 0.25)} strokeWidth={Math.max(6, haloW * Math.min(1, x.c.w / 6))} />
        ))}
      </g>
      {/* aydınlık alt dudak (ışık sağdan → kırığın alt-sağ kenarı parlar) */}
      {live.map((x, i) => (
        <path key={'l' + i} d={x.d!} fill={tint(pal.wall, 0.4)} opacity={0.75} transform="translate(1.2 1.6)" />
      ))}
      {live.map((x, i) => (
        <path key={'c' + i} d={x.d!} fill={shade(pal.wall, 0.65)} />
      ))}
      {live.map((x, i) => (x.core ? <path key={'k' + i} d={x.core} fill={shade(pal.wall, 0.74)} /> : null))}
    </g>
  );
};

export const WallCracks: React.FC<{u: string; kind: CrackKind; progress: number; pal: Pal}> = ({u, kind, progress, pal}) => {
  if (kind === 'none' || progress <= 0) return null;
  const seg = (a: number, b: number) => clamp01((progress - a) / (b - a));
  const defs = (
    <defs>
      <filter id={`${u}crkblur`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={5} />
      </filter>
    </defs>
  );
  if (kind === 'hairline-plaster') {
    return (
      <g>
        {defs}
        <CrackSet
          u={u}
          pal={pal}
          haloW={9}
          specs={[
            {p: HAIR_V, prog: seg(0, 0.8), w: 2.6, peak: 0.35, seed: 1},
            {p: HAIR_H, prog: seg(0.25, 1), w: 2.2, peak: 0.3, seed: 2},
            ...HAIR_B.map((b, i) => ({p: b, prog: seg(0.55 + i * 0.1, 1), w: 1.4, seed: 5 + i})),
          ]}
        />
      </g>
    );
  }
  const sp = seg(0.55, 1);
  return (
    <g>
      {defs}
      <defs>
        {SPALLS.map((s, i) => (
          <clipPath key={i} id={`${u}spall${i}`}>
            <path d={spallPath(s, clamp01(sp * 1.4 - i * 0.2))} />
          </clipPath>
        ))}
      </defs>
      {/* sıva kavlaması: oyuk (çukur) — sol-üst iç kenar koyu, sağ-alt dış kenar ışık alır */}
      {sp > 0 &&
        SPALLS.map((s, i) => {
          const k = clamp01(sp * 1.4 - i * 0.2);
          if (k <= 0) return null;
          const d = spallPath(s, k);
          return (
            <g key={i}>
              <path d={d} fill={tint(pal.wall, 0.35)} opacity={0.8} transform="translate(1.5 1.5)" />
              <path d={d} fill={shade(pal.wall, 0.34)} />
              <g clipPath={`url(#${u}spall${i})`}>
                <path d={d} fill={shade(pal.wall, 0.14)} transform="translate(3 3)" />
                {/* kaba sıva tanesi */}
                {[0, 1, 2].map((j) => (
                  <circle key={j} cx={s[0][0] + 6 + hash(i * 3 + j, 61) * 14} cy={s[0][1] + 6 + hash(i * 3 + j, 62) * 14} r={1.4} fill={shade(pal.wall, 0.3)} />
                ))}
              </g>
            </g>
          );
        })}
      <CrackSet
        u={u}
        pal={pal}
        haloW={14}
        specs={[
          {p: BEAM_SEP, prog: seg(0.2, 0.7), w: 2.4, peak: 0.3, seed: 11},
          {p: MAIN, prog: seg(0, 0.75), w: 7, peak: 0.42, seed: 12},
          {p: COUNTER, prog: seg(0.4, 1), w: 3, peak: 0.5, seed: 13},
          ...BRANCHES.map((b, i) => ({p: b, prog: seg(0.6 + i * 0.08, 1), w: 1.8, peak: 0.2, seed: 14 + i})),
        ]}
      />
    </g>
  );
};

const spallPath = (s: Pt[], k: number) => {
  const cx = s.reduce((a, q) => a + q[0], 0) / s.length;
  const cy = s.reduce((a, q) => a + q[1], 0) / s.length;
  return 'M ' + s.map((q) => `${(cx + (q[0] - cx) * k).toFixed(1)} ${(cy + (q[1] - cy) * k).toFixed(1)}`).join(' L ') + ' Z';
};

/** Çatlaktan dökülen sıva kırıntıları — kolon dibinde zeminde ve süpürgelikte (yalnız diyagonal, progress > 0.8). */
export const CrackDebris: React.FC<{kind: CrackKind; progress: number; pal: Pal}> = ({kind, progress, pal}) => {
  if (kind !== 'diagonal-structural' || progress <= 0.8) return null;
  const a = clamp01((progress - 0.8) / 0.2);
  const bits: [number, number, number][] = [
    [1338, BASE + 6, 7], [1356, BASE + 12, 5], [1372, BASE + 4, 4], [1326, BASE + 16, 4], [1390, BASE + 10, 3],
  ];
  return (
    <g opacity={a}>
      {/* süpürgelik üstünde ince toz */}
      <rect x={1318} y={BASE - 48} width={70} height={3} rx={1.5} fill={tint(pal.wall, 0.3)} opacity={0.8} />
      {bits.map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x - 2} cy={y + r * 0.5} rx={r * 1.2} ry={r * 0.4} fill="#000" opacity={0.25} />
          <path d={`M ${x - r} ${y} L ${x - r * 0.2} ${y - r * 0.8} L ${x + r} ${y - r * 0.3} L ${x + r * 0.6} ${y + r * 0.4} L ${x - r * 0.5} ${y + r * 0.4} Z`} fill={tint(pal.wall, 0.15)} />
          <path d={`M ${x - r} ${y} L ${x - r * 0.2} ${y - r * 0.8} L ${x} ${y} Z`} fill={shade(pal.wall, 0.2)} />
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------ sıva kesiti: arkada kolon, kiriş ve dolgu duvar (tuğla)
const R_MAX = 600;
/** Kesitin sağ yarıçapı sınırlı: pencere kornişine / fon perdeye taşmaz (kolon + bir sıra tuğla görünür). */
const R_RIGHT = 225;
const ringPts = (r: number) => {
  const n = 44;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = 1 + 0.09 * Math.sin(a * 5 + 0.7) + 0.05 * Math.sin(a * 11 + 2.1) + (hash(i, 3) - 0.5) * 0.1;
    const c = Math.cos(a);
    const rx = c > 0 ? Math.min(r, R_RIGHT) : r;
    out.push([JOINT.x + c * rx * j, JOINT.y + 40 + Math.sin(a) * r * j * 0.92]);
  }
  return out;
};
/** sıva kesitinin görünürlük katsayısı (fotoğraf gibi duvar objelerini söndürmek için): 1 = tam görünür */
export const cutawayObjectFade = (cut: number) => 1 - clamp01((cut - 0.25) / 0.3);

/** tuğla dizisi: her tuğla tohumlu ±%6 ton ve 1–2 px kayma ile (klon görünmesin) */
const Bricks: React.FC<{x0: number; x1: number; y0: number; y1: number; top: number; brick: string; mort: string}> = ({x0, x1, y0, y1, top, brick, mort}) => {
  const bw = 124;
  const bh = 84;
  const out: React.ReactNode[] = [];
  const r0 = Math.floor((y0 - top) / bh);
  const r1 = Math.ceil((y1 - top) / bh);
  for (let r = Math.max(0, r0); r < r1; r++) {
    const off = r % 2 ? -bw / 2 : 0;
    const c0 = Math.floor((x0 - off) / bw) - 1;
    const c1 = Math.ceil((x1 - off) / bw) + 1;
    for (let c = c0; c < c1; c++) {
      const i = r * 97 + c;
      const v = (hash(i, 71) - 0.5) * 0.12;
      const col = v > 0 ? tint(brick, v) : shade(brick, -v);
      const ox = hash(i, 72) > 0.7 ? (hash(i, 73) - 0.5) * 4 : 0;
      const oy = hash(i, 74) > 0.75 ? (hash(i, 75) - 0.5) * 3 : 0;
      const x = c * bw + off + 4 + ox;
      const y = top + r * bh + 4 + oy;
      out.push(
        <g key={i}>
          <rect x={x} y={y} width={bw - 8} height={bh - 8} rx={3} fill={col} />
          <rect x={x} y={y} width={bw - 8} height={8} rx={3} fill={tint(col, 0.12)} />
          <rect x={x} y={y + bh - 20} width={bw - 8} height={12} rx={3} fill={shade(col, 0.16)} />
          {/* yatay delikli tuğlanın yivli yüzü */}
          <rect x={x + 6} y={y + 26} width={bw - 20} height={3} fill={shade(col, 0.12)} opacity={0.7} />
          <rect x={x + 6} y={y + 46} width={bw - 20} height={3} fill={shade(col, 0.12)} opacity={0.7} />
        </g>,
      );
    }
  }
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={mort} />
      {out}
    </g>
  );
};

/** kademeli çatlak (harç derzlerini izler) — tuğla kesitinde */
const stepCrackPts = (by: number): Pt[] => {
  const pts: Pt[] = [[1326, by + 4]];
  let x = 1326;
  for (let k = 0; k < 7; k++) {
    const ny = by + (k + 1) * 84;
    const nx = 1326 - (ny - by) * 1.05;
    pts.push([x - 6, ny - 2]);
    pts.push([(x + nx) / 2, ny + 1]);
    pts.push([nx, ny]);
    x = nx;
  }
  return pts;
};

export const WallCutaway: React.FC<{u: string; amount: number; pal: Pal; crack: CrackKind; crackProgress: number}> = ({u, amount, pal, crack, crackProgress}) => {
  if (amount <= 0) return null;
  const e = 1 - Math.pow(1 - clamp01(amount), 2.2);
  const r = Math.max(8, e * R_MAX);
  const ring = ringPts(r);
  const d = 'M ' + ring.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ') + ' Z';
  const con = pal.concrete;
  const brick = pal.brick;
  const mort = pal.mortar;
  const top = 560;
  const C = L.column;
  const by = JOINT.y;
  const T = 12; // sıva kalınlığı (ekranda)
  const xs = ring.map((q) => q[0]);
  const ys = ring.map((q) => q[1]);
  const bx0 = Math.min(...xs) - 20;
  const bx1 = Math.max(...xs) + 20;
  const bY1 = Math.max(...ys) + 20;
  const step = crack === 'diagonal-structural' && crackProgress > 0.3 ? crackPolygon(stepCrackPts(by), clamp01((crackProgress - 0.3) / 0.5), 9, {peak: 0.35, seed: 21, jit: 0.15}) : null;
  const aoBand = (x: number, y: number, w: number, h: number, dir: 'down' | 'left' | 'right', id: string) => (
    <g>
      <linearGradient id={`${u}${id}`} x1={dir === 'left' ? 1 : 0} y1={0} x2={dir === 'right' ? 1 : 0} y2={dir === 'down' ? 1 : 0}>
        <stop offset="0" stopColor="#1A100A" stopOpacity={0.35} />
        <stop offset="1" stopColor="#1A100A" stopOpacity={0} />
      </linearGradient>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${u}${id})`} />
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id={`${u}cut`}>
          <path d={d} />
        </clipPath>
        {/* sıva kalınlığı kadar kaydırılmış iç kesit: aradaki hilal = sıvanın kesit yüzü (sağ ve üst kenarda) */}
        <clipPath id={`${u}cut2`}>
          <path d={d} transform={`translate(${-T} ${T})`} />
        </clipPath>
        <pattern id={`${u}agg`} patternUnits="userSpaceOnUse" width={173} height={151}>
          <rect width={173} height={151} fill={con} />
          {[...Array(34)].map((_, i) => (
            <ellipse key={i} cx={hash(i, 1) * 173} cy={hash(i, 2) * 151} rx={1.2 + hash(i, 4) * 3.2} ry={1 + hash(i, 5) * 2.2} fill={i % 3 === 0 ? tint(con, 0.18) : i % 3 === 1 ? shade(con, 0.14) : shade(con, 0.06)} opacity={0.5 + hash(i, 6) * 0.5} />
          ))}
        </pattern>
        <filter id={`${u}cutblur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={8} />
        </filter>
      </defs>
      <g clipPath={`url(#${u}cut)`}>
        {/* sıvanın kesit yüzü: ışık sağdan → sağ kenarda açık, üstte biraz daha koyu */}
        <rect x={bx0} y={top - 60} width={bx1 - bx0} height={bY1 - top + 60} fill={tint(pal.wall, 0.25)} />
        <rect x={bx0} y={top - 60} width={bx1 - bx0} height={by - top + 120} fill={shade(pal.wall, 0.08)} opacity={0.5} />
        <g clipPath={`url(#${u}cut2)`}>
          {/* dolgu duvar (yatay delikli tuğla) */}
          <Bricks x0={bx0} x1={bx1} y0={by} y1={bY1} top={by + 2} brick={brick} mort={mort} />
          {/* kiriş (döşemeyle birlikte) */}
          <rect x={bx0} y={top - 60} width={bx1 - bx0} height={by - top + 60} fill={`url(#${u}agg)`} />
          <rect x={bx0} y={by - 12} width={bx1 - bx0} height={12} fill={shade(con, 0.1)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={bx0} y={top + 50 + i * 50} width={bx1 - bx0} height={2} fill={shade(con, 0.07)} />
          ))}
          {/* kolon (kiriş derinliği kadar geniş) */}
          <rect x={C.x0} y={by - 2} width={C.x1 - C.x0} height={bY1 - by} fill={`url(#${u}agg)`} />
          <rect x={C.x0} y={by - 2} width={14} height={bY1 - by} fill={shade(con, 0.12)} />
          <rect x={C.x1 - 10} y={by - 2} width={10} height={bY1 - by} fill={tint(con, 0.14)} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={C.x0} y={by + 120 + i * 140} width={C.x1 - C.x0} height={2} fill={shade(con, 0.06)} />
          ))}
          {/* ortam kapanması: kiriş altında ve kolonun iki yanında tuğlaya düşen yumuşak koyuluk (çizgi yok) */}
          {aoBand(bx0, by, C.x0 - bx0, 24, 'down', 'aoB1')}
          {aoBand(C.x1, by, bx1 - C.x1, 24, 'down', 'aoB2')}
          {aoBand(C.x0 - 24, by, 24, bY1 - by, 'left', 'aoC1')}
          {aoBand(C.x1, by, 24, bY1 - by, 'right', 'aoC2')}
          {/* kesitte çatlak: tuğlada kademeli, dolu ve incelen boşluk + aydınlık dudak */}
          {step && (
            <g>
              <path d={step} fill={tint(brick, 0.3)} transform="translate(1.5 2)" />
              <path d={step} fill={shade(brick, 0.6)} />
            </g>
          )}
          {/* sıva kenarının tuğlaya düşen gölgesi (sol ve üst iç kenar) */}
          <path d={d} transform={`translate(${-T + 14} ${T + 14})`} fill="none" stroke="#1A100A" strokeOpacity={0.4} strokeWidth={30} filter={`url(#${u}cutblur)`} />
        </g>
      </g>
      {/* kırık kenarda ince aydınlık kırıntı (çizgi değil, kesik parçalar) */}
      <path d={d} fill="none" stroke={tint(pal.wall, 0.35)} strokeWidth={2.5} strokeDasharray="22 14 8 18" opacity={0.7} transform="translate(1 1.5)" />
    </g>
  );
};
