// Apartman girişi — ön katman: bulanık ön plan objeleri, ışık hüzmesi, toz zerreleri, ortam rengi.
import React from 'react';
import {seeded, shade, tint} from '../../characters/shared';
import {hash, poly, type PartProps} from './back';
import {mix} from './palette';
import {LAMP, LAMP_POOL, L, R, SUN_PATCH, WINDOW} from './geom';

export const FrontDefs: React.FC<PartProps> = ({p, id}) => (
  <defs>
    <filter id={`${id}-fgBlur`} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={11} />
    </filter>
    <filter id={`${id}-beamBlur`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={26} />
    </filter>
    <filter id={`${id}-moteBlur`} x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation={2.2} />
    </filter>
    <linearGradient id={`${id}-shaft`} x1={WINDOW.x + WINDOW.w} y1={WINDOW.y} x2={SUN_PATCH.tl.x} y2={SUN_PATCH.tl.y} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={p.beam} stopOpacity={0.75} />
      <stop offset="0.6" stopColor={p.beam} stopOpacity={0.32} />
      <stop offset="1" stopColor={p.beam} stopOpacity={0.08} />
    </linearGradient>
    <linearGradient id={`${id}-cone`} x1="0" y1={LAMP.y} x2="0" y2={LAMP_POOL.y} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={p.lampLight} stopOpacity={0.4} />
      <stop offset="1" stopColor={p.lampLight} stopOpacity={0} />
    </linearGradient>
    <radialGradient id={`${id}-fvig`} cx={LAMP.x} cy={1400} r={1650} gradientUnits="userSpaceOnUse">
      <stop offset="0.35" stopColor={p.ambient} stopOpacity={0} />
      <stop offset="1" stopColor={p.ambient} stopOpacity={1} />
    </radialGradient>
    {/* hüzme karakter bandında (y 1250 → 1850) zayıflar: karakterlerin kontrastı korunur */}
    <linearGradient id={`${id}-shaftFadeG`} x1="0" y1={1250} x2="0" y2={1850} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#6B6B6B" />
    </linearGradient>
    <mask id={`${id}-shaftFade`} maskUnits="userSpaceOnUse" x={L} y={-420} width={R - L} height={3240}>
      <rect x={L} y={-420} width={R - L} height={3240} fill={`url(#${id}-shaftFadeG)`} />
    </mask>
    {/* akşam/gece: lamba havuzunda duran her şeyi ısıtan yumuşak ışık */}
    <radialGradient id={`${id}-poolWarm`} cx={LAMP_POOL.x} cy={LAMP_POOL.y - 380} r={700} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={p.lampLight} stopOpacity={1} />
      <stop offset="0.55" stopColor={p.lampLight} stopOpacity={0.45} />
      <stop offset="1" stopColor={p.lampLight} stopOpacity={0} />
    </radialGradient>
    <clipPath id={`${id}-shaftClip`}>
      <polygon points={shaftPoly()} />
    </clipPath>
    <clipPath id={`${id}-coneClip`}>
      <polygon points={conePoly()} />
    </clipPath>
  </defs>
);

const shaftPoly = () => {
  const {x, y, w, h} = WINDOW;
  const P = SUN_PATCH;
  return poly([{x, y}, {x: x + w, y}, {x: x + w, y: y + h}, P.br, P.tr, P.tl]);
};
const conePoly = () =>
  poly([
    {x: LAMP.x - 30, y: LAMP.mountY + 40},
    {x: LAMP.x + 30, y: LAMP.mountY + 40},
    {x: LAMP_POOL.x + LAMP_POOL.rx * 0.75, y: LAMP_POOL.y},
    {x: LAMP_POOL.x - LAMP_POOL.rx * 0.75, y: LAMP_POOL.y},
  ]);

/** Işık hüzmesi (sabah/gündüz) — orta kayıt (mullion) gölge şeridi ile */
export const Shaft: React.FC<PartProps> = ({p, id, frame, seed, glow}) => {
  if (p.sun <= 0) return null;
  const s = p.sun * glow * (0.93 + 0.07 * seeded(frame, seed + 21, 0.35));
  const {x, y, w, h} = WINDOW;
  const P = SUN_PATCH;
  const mid = {x: x + w / 2, y};
  const midB = {x: x + w / 2, y: y + h};
  return (
    <g mask={`url(#${id}-shaftFade)`}>
      <g style={{mixBlendMode: 'screen'}}>
        <polygon points={shaftPoly()} fill={`url(#${id}-shaft)`} opacity={0.5 * s} filter={`url(#${id}-beamBlur)`} />
        <polygon points={shaftPoly()} fill={`url(#${id}-shaft)`} opacity={0.18 * s} filter={`url(#${id}-moteBlur)`} />
        {/* hüzme içinde ince ışınlar (yavaşça parıldar) */}
        {[0.18, 0.4, 0.66, 0.84].map((u, i) => {
          const a = {x: x + w * u, y: y + h * (0.2 + 0.15 * i)};
          const b = P.map(u, 0.5);
          const ww = 10 + 8 * (i % 2);
          const o = 0.1 + 0.07 * seeded(frame, seed + i * 3.1, 0.6);
          return <polygon key={i} points={poly([{x: a.x - ww, y: a.y}, {x: a.x + ww, y: a.y}, {x: b.x + ww * 2.4, y: b.y}, {x: b.x - ww * 2.4, y: b.y}])} fill={p.beam} opacity={o * s} filter={`url(#${id}-moteBlur)`} />;
        })}
      </g>
      {/* orta kayıt gölgesi: hüzmede koyu şerit (çarpma) */}
      <polygon
        points={poly([
          {x: mid.x - 5, y: mid.y},
          {x: mid.x + 5, y: mid.y},
          {x: midB.x + 5, y: midB.y},
          P.map(0.52, 1),
          P.map(0.52, 0),
          P.map(0.48, 0),
        ])}
        fill={p.ambient}
        opacity={0.12 * s}
        style={{mixBlendMode: 'multiply'}}
        filter={`url(#${id}-moteBlur)`}
      />
    </g>
  );
};

/** Toz zerreleri: hüzme (ya da lamba konisi) içinde, tohumlu sinüsle süzülür; sarmal döngü kenarda solar. */
export const Motes: React.FC<PartProps & {kind: 'sun' | 'lamp'}> = ({p, id, frame, seed, glow, kind}) => {
  const on = kind === 'sun' ? p.sun : p.lamp;
  if (on <= 0) return null;
  const n = kind === 'sun' ? 54 : 26;
  const box = kind === 'sun' ? {x: SUN_PATCH.tl.x, y: WINDOW.y, w: WINDOW.x + WINDOW.w - SUN_PATCH.tl.x, h: SUN_PATCH.tl.y - WINDOW.y} : {x: LAMP_POOL.x - 480, y: LAMP.mountY + 60, w: 960, h: LAMP_POOL.y - LAMP.mountY - 60};
  const col = kind === 'sun' ? '#FFF1D2' : '#FFE4B0';
  return (
    <g clipPath={`url(#${id}-${kind === 'sun' ? 'shaftClip' : 'coneClip'})`} style={{mixBlendMode: 'screen'}}>
      {Array.from({length: n}, (_, i) => {
        const h1 = hash(i * 1.71 + seed * 3.3);
        const h2 = hash(i * 2.93 + seed * 1.7);
        const h3 = hash(i * 4.37 + 0.5);
        const h4 = hash(i * 6.11 + 0.25);
        const speed = 0.12 + 0.22 * h3;
        const t = (h2 + (frame * speed) / box.h) % 1; // 0..1 aşağı süzülme
        const fade = Math.sin(Math.PI * t);
        const cx = box.x + h1 * box.w + 16 * seeded(frame, i * 0.37 + seed, 0.5 + 0.5 * h4) + 8 * seeded(frame, i * 1.9, 1.3);
        const cy = box.y + t * box.h + 6 * seeded(frame, i * 0.83 + seed, 0.7);
        const big = h4 > 0.82;
        const r = big ? 6 + 5 * h3 : 1.8 + 2.6 * h3;
        const tw = 0.55 + 0.45 * Math.sin(frame * (0.05 + 0.08 * h1) + i);
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={col}
            opacity={(big ? 0.28 : 0.9) * fade * tw * on * glow}
            filter={big ? `url(#${id}-moteBlur)` : undefined}
          />
        );
      })}
    </g>
  );
};

export const LampCone: React.FC<PartProps> = ({p, id, frame, seed, glow}) => {
  if (p.lamp <= 0) return null;
  const on = p.lamp * glow * (1 + 0.025 * seeded(frame, seed + 5, 9));
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <polygon points={conePoly()} fill={`url(#${id}-cone)`} opacity={0.24 * on} filter={`url(#${id}-beamBlur)`} />
    </g>
  );
};

/** Ön plan yerleşimi: bitki ve korkuluk, kadraja göre kaydırılır (kameraya çok yakın objeler kırpmalar arasında "hile"lenir).
 *  plant/rail: set px ötelemesi (+ bitki için derece cinsinden dönüş); rail null → korkuluk çizilmez. */
export type FgOffset = {plant?: {x: number; y: number; rot?: number}; rail?: {x: number; y: number} | null};

/** Ön plan: kameraya çok yakın (k ≈ 1.4) bulanık kauçuk bitkisi. Koyu ama sahnenin ortam rengine kaymış;
 *  pencereye bakan kenarda ışık çizgisi. Varsayılan konum tüm sette sol alt köşe; kırpmalar için ENTRANCE.fgPresets. */
export const ForegroundPlant: React.FC<PartProps & {off?: FgOffset['plant']}> = ({p, id, frame, seed, off}) => {
  const cA = mix(p.leafDark, p.ambient, 0.32);
  const cB = mix(p.leaf, p.ambient, 0.26);
  const rimC = tint(p.beam, 0.2);
  const rimO = p.sun > 0 ? 0.5 : p.lamp > 0 ? 0.3 : 0.2;
  const sway = 1.4 * seeded(frame, seed + 31, 0.55);
  const dx = off?.x ?? 0;
  const dy = off?.y ?? 0;
  const rot = off?.rot ?? 0;
  // [kök x, kök y, açı, boy] — sap tabanı (60, 2760)
  const leaves: [number, number, number, number][] = [
    [-140, 2330, -6, 420],
    [40, 2600, 62, 520],
    [-40, 2470, 12, 520],
    [120, 2500, 50, 560],
    [170, 2420, 34, 600], // en uzun yaprak: kırpmalara giren asıl siluet
    [150, 2330, 14, 470],
  ];
  return (
    <g transform={`translate(${dx} ${dy}) rotate(${rot} 60 2760)`}>
      <g filter={`url(#${id}-fgBlur)`} opacity={0.95}>
        <g transform={`rotate(${sway} 60 2760)`}>
          {/* saplar */}
          <path d="M60 2760 C70 2600 110 2500 170 2420" stroke={shade(cA, 0.2)} strokeWidth={24} fill="none" strokeLinecap="round" />
          <path d="M80 2700 C100 2560 130 2440 150 2330" stroke={shade(cA, 0.2)} strokeWidth={18} fill="none" strokeLinecap="round" />
          {leaves.map(([x, y, a, l], i) => {
            const cc = i % 2 ? cA : cB;
            const w = 0.34 * l;
            const out = `M0 0 C${w * 0.9} ${-l * 0.12} ${w * 1.05} ${-l * 0.68} 0 ${-l} C${-w * 1.05} ${-l * 0.68} ${-w * 0.9} ${-l * 0.12} 0 0 Z`;
            const half = `M0 0 C${-w * 0.9} ${-l * 0.12} ${-w * 1.05} ${-l * 0.68} 0 ${-l} Z`;
            const edge = `M${w * 0.15} ${-l * 0.06} C${w * 0.9} ${-l * 0.16} ${w * 1.02} ${-l * 0.66} ${w * 0.05} ${-l * 0.97}`;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${a + 1.1 * seeded(frame, seed + i, 0.8)})`}>
                <path d={out} fill={cc} />
                <path d={half} fill={shade(cc, 0.25)} />
                <path d={`M0 ${-l * 0.02} L0 ${-l * 0.94}`} stroke={tint(cc, 0.25)} strokeWidth={10} opacity={0.6} />
                <path d={edge} stroke={rimC} strokeWidth={16} fill="none" opacity={rimO} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </g>
    </g>
  );
};

export const FG_RAIL_X = 2330;
/** Ön plan: sağ alt köşede bodrum merdiveninin bulanık korkuluk babası ve küpeştesi */
export const ForegroundRail: React.FC<PartProps & {off?: FgOffset['rail']}> = ({p, id, off}) => {
  if (off === null) return null;
  const ir = shade(p.iron, 0.2);
  const hr = shade(p.handrail, 0.25);
  const X = FG_RAIL_X + (off?.x ?? 0);
  const Y = off?.y ?? 0;
  return (
    <g filter={`url(#${id}-fgBlur)`} transform={Y ? `translate(0 ${Y})` : undefined}>
      <rect x={X} y={1600} width={76} height={1300} fill={ir} />
      <rect x={X + 50} y={1600} width={18} height={1300} fill={tint(ir, 0.25)} />
      <ellipse cx={X + 38} cy={1596} rx={52} ry={36} fill={hr} />
      <ellipse cx={X + 50} cy={1586} rx={22} ry={12} fill={tint(hr, 0.35)} />
      <polygon points={poly([{x: X + 30, y: 1610}, {x: X + 700, y: 2060}, {x: X + 700, y: 2116}, {x: X + 30, y: 1664}])} fill={hr} />
      <polygon points={poly([{x: X + 30, y: 1610}, {x: X + 700, y: 2060}, {x: X + 700, y: 2074}, {x: X + 30, y: 1624}])} fill={tint(hr, 0.3)} />
      {[160, 320, 480].map((dx, i) => (
        <rect key={i} x={X + dx} y={1640 + dx * 0.67} width={24} height={1200} fill={ir} />
      ))}
    </g>
  );
};

/** Ön renk katmanı: karakterleri de sahnenin ışığına bağlar.
 *  Akşam/gece: tüm kadraja sıcak (gece: morumsu) çarpma + lamba havuzunda ısıtan yumuşak screen; her zaman hafif vinyet. */
export const FrontGrade: React.FC<PartProps> = ({p, id, glow}) => {
  const lampOnly = p.lamp > 0 && p.sun === 0;
  return (
    <g pointerEvents="none">
      {lampOnly && (
        <>
          <rect x={L} y={-420} width={R - L} height={3240} fill={p.time === 'night' ? '#C9BFD6' : '#E8C49A'} opacity={p.time === 'night' ? 0.28 : 0.15} style={{mixBlendMode: 'multiply'}} />
          <rect x={L} y={-420} width={R - L} height={3240} fill={`url(#${id}-poolWarm)`} opacity={0.18 * p.lamp * glow} style={{mixBlendMode: 'screen'}} />
        </>
      )}
      <rect x={L} y={-420} width={R - L} height={3240} fill={`url(#${id}-fvig)`} opacity={p.vignette * 0.55} style={{mixBlendMode: 'multiply'}} />
    </g>
  );
};
