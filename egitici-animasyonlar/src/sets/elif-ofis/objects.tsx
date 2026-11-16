// Elif'in ofisi — tekrar kullanılabilir objeler. Hepsi SVG <g> döndürür.
// Çapa (x, y): objenin TABAN ortası (rafa / masaya / zemine değdiği nokta). Işık sağ üstten: sağ kenar açık (ti), sol kenar koyu (sh).
import React from 'react';
import type {Grade} from './look';
import {hash01} from './look';
import {seeded} from '../../characters/shared';

type ObjProps = {x: number; y: number; s?: number; g: Grade; frame?: number; seed?: number};

const T = (x: number, y: number, s = 1) => `translate(${x} ${y}) scale(${s})`;

// ------------------------------------------------------------------ Baret (beyaz mühendis bareti, siperi sağa bakar)
export const HardHat: React.FC<ObjProps> = ({x, y, s = 1, g}) => {
  const base = '#F3F1EC';
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={4} cy={1} rx={80} ry={6} fill="#000" opacity={0.18} />
      {/* kubbe */}
      <path d="M-58 -10 C-62 -52 -30 -84 4 -84 C42 -84 64 -52 60 -10 Z" fill={g.c(base)} />
      <path d="M-58 -10 C-62 -52 -30 -84 4 -84 C-20 -72 -32 -46 -30 -10 Z" fill={g.sh(base, 0.16)} />
      <path d="M30 -78 C50 -66 60 -44 60 -10 L48 -10 C50 -40 44 -62 30 -78 Z" fill={g.ti(base, 0.5)} opacity={0.8} />
      {/* orta sırt */}
      <path d="M-44 -64 C-24 -88 26 -90 50 -62" fill="none" stroke={g.sh(base, 0.1)} strokeWidth={10} strokeLinecap="round" />
      <path d="M-40 -68 C-20 -89 24 -91 47 -66" fill="none" stroke={g.ti(base, 0.6)} strokeWidth={3} strokeLinecap="round" />
      {/* reflektör bant */}
      <path d="M-60 -26 C-20 -31 30 -31 61 -26 L61 -17 C30 -22 -20 -22 -60 -17 Z" fill={g.c('#F2A93B')} />
      <path d="M-60 -26 C-40 -28 -30 -29 -22 -29 L-22 -20 C-32 -20 -44 -19 -60 -17 Z" fill={g.sh('#F2A93B')} />
      {/* siper + kenar */}
      <path d="M-68 -2 C-68 -13 58 -15 90 -5 C93 1 84 4 74 4 L-62 4 C-68 4 -70 1 -68 -2 Z" fill={g.c(base)} />
      <path d="M-68 -2 C-66 -6 -40 -9 0 -9 L0 4 L-62 4 C-68 4 -70 1 -68 -2 Z" fill={g.sh(base, 0.2)} />
      <path d="M52 -10 C70 -9 84 -7 90 -5" fill="none" stroke={g.ti(base, 0.6)} strokeWidth={2.5} strokeLinecap="round" />
      {/* parlama */}
      <ellipse cx={26} cy={-58} rx={12} ry={6} transform="rotate(35 26 -58)" fill="#FFFFFF" opacity={g.time === 'night' ? 0.25 : 0.75} />
    </g>
  );
};

// ------------------------------------------------------------------ Karot numunesi (beton silindir, ahşap ayak üstünde)
const AGG: [number, number, number, number, number][] = [
  // x, y, rx, ry, renk indeksi
  [-18, -150, 7, 5, 0], [6, -138, 9, 6, 1], [-8, -122, 6, 4, 2], [16, -112, 7, 5, 3], [-20, -100, 8, 6, 1],
  [2, -92, 5, 4, 0], [-12, -74, 9, 6, 3], [14, -66, 6, 5, 2], [-2, -52, 8, 5, 0], [-22, -44, 5, 4, 2],
  [18, -40, 7, 5, 1], [-6, -30, 6, 4, 3], [8, -128, 4, 3, 2], [22, -88, 4, 3, 0],
];
export const CoreSample: React.FC<ObjProps> = ({x, y, s = 1, g}) => {
  const con = '#ABA79F';
  const aggC = ['#8C877E', '#C9C1B2', '#7A766F', '#B79E82'];
  const wood = '#A9774A';
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-4} cy={1} rx={56} ry={5} fill="#000" opacity={0.2} />
      {/* ayak */}
      <rect x={-46} y={-16} width={92} height={16} rx={4} fill={g.c(wood)} />
      <rect x={-46} y={-16} width={92} height={4} rx={2} fill={g.ti(wood, 0.3)} />
      <rect x={-46} y={-16} width={18} height={16} rx={4} fill={g.sh(wood)} />
      {/* silindir */}
      <path d="M-32 -164 L32 -164 L32 -22 C32 -14 -32 -14 -32 -22 Z" fill={g.c(con)} />
      <path d="M-32 -164 L-14 -164 L-14 -16 C-24 -17 -32 -19 -32 -22 Z" fill={g.sh(con, 0.16)} />
      <path d="M14 -164 L26 -164 L26 -17 C22 -16 18 -16 14 -16 Z" fill={g.ti(con, 0.35)} />
      <path d="M26 -164 L32 -164 L32 -22 C31 -19 29 -18 26 -17 Z" fill={g.c(con)} />
      {AGG.map(([ax, ay, rx, ry, ci], i) => (
        <ellipse key={i} cx={ax} cy={ay} rx={rx} ry={ry} transform={`rotate(${(i * 37) % 90 - 45} ${ax} ${ay})`} fill={g.c(aggC[ci])} opacity={ax < -14 ? 0.75 : 1} />
      ))}
      {/* kırık / kesim çizgisi */}
      <path d="M-32 -96 C-16 -90 -4 -100 8 -94 C18 -89 26 -96 32 -92" fill="none" stroke={g.sh(con, 0.3)} strokeWidth={2.2} />
      {/* üst kesit */}
      <ellipse cx={0} cy={-164} rx={32} ry={9} fill={g.ti(con, 0.3)} />
      <ellipse cx={-8} cy={-165} rx={6} ry={2.4} fill={g.c(aggC[0])} />
      <ellipse cx={10} cy={-163} rx={5} ry={2} fill={g.c(aggC[3])} />
    </g>
  );
};

// ------------------------------------------------------------------ Donatı tarayıcı (profesyonel el tipi cihaz: sarı gövde, kauçuk tampon, tabanca kabzası, küçük makaralar)
export const RebarScanner: React.FC<ObjProps> = ({x, y, s = 1, g, frame = 0}) => {
  const shell = '#F2B233';
  const rubber = '#2E3540';
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.12);
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-6} cy={1} rx={70} ry={5} fill="#000" opacity={0.24} />
      {/* açılı tabanca kabzası (gövdenin arkasında, sağa-yukarı) */}
      <path d="M22 -50 L44 -104 C47 -111 56 -113 62 -108 L68 -102 C72 -98 72 -92 69 -87 L48 -46 Z" fill={g.c(rubber)} />
      <path d="M22 -50 L44 -104 C46 -108 50 -110 54 -110 L34 -48 Z" fill={g.sh(rubber, 0.2)} />
      <path d="M60 -106 L67 -99 C70 -96 70 -92 68 -89" fill="none" stroke={g.ti(rubber, 0.35)} strokeWidth={2.5} strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${41 + i * 6} ${-86 + i * 12} L${55 + i * 6} ${-80 + i * 12}`} stroke={g.sh(rubber, 0.35)} strokeWidth={2} />
      ))}
      <rect x={48} y={-82} width={9} height={6} rx={2} fill={g.c('#E5534B')} transform="rotate(25 52 -79)" />
      {/* düz sensör tabanı + gizli makaralar */}
      <rect x={-66} y={-12} width={132} height={9} rx={3} fill={g.c(rubber)} />
      {[-48, 48].map((wx) => (
        <g key={wx}>
          <rect x={wx - 7} y={-4} width={14} height={5} rx={2.5} fill={g.sh(rubber, 0.3)} />
          <circle cx={wx} cy={-2} r={2} fill={g.c('#8A94A2')} />
        </g>
      ))}
      {/* gövde kabuğu (sarı) */}
      <path d="M-62 -14 L-58 -52 C-57 -58 -52 -62 -46 -62 L40 -62 C48 -62 54 -58 56 -52 L64 -14 Z" fill={g.c(shell)} />
      <path d="M-62 -14 L-58 -52 C-57 -58 -52 -62 -46 -62 L-30 -62 L-36 -14 Z" fill={g.sh(shell, 0.16)} />
      <path d="M40 -62 C48 -62 54 -58 56 -52 L64 -14 L52 -14 L46 -56 C45 -60 43 -62 40 -62 Z" fill={g.ti(shell, 0.35)} />
      <path d="M-44 -61 L38 -61" stroke={g.ti(shell, 0.55)} strokeWidth={2.5} strokeLinecap="round" />
      {/* kauçuk tampon (köşeler) */}
      <path d="M-64 -14 L-60 -40 L-52 -40 L-54 -14 Z" fill={g.c(rubber)} />
      <path d="M66 -14 L60 -40 L52 -40 L56 -14 Z" fill={g.c(rubber)} />
      <rect x={-66} y={-20} width={132} height={8} rx={3} fill={g.sh(rubber, 0.05)} />
      {/* ekran: koyu çerçeve + ışık kenarı + yeşil hiperbol izleri (yayılan) */}
      <rect x={-40} y={-56} width={64} height={32} rx={4} fill={g.c('#20262E')} />
      <path d="M-40 -52 C-40 -54 -38 -56 -36 -56 L20 -56 C22 -56 24 -54 24 -52" fill="none" stroke={g.ti('#20262E', 0.5)} strokeWidth={1.6} />
      <rect x={-35} y={-51} width={54} height={22} rx={2} fill="#0F2A2E" />
      <path d="M-33 -32 C-28 -46 -23 -46 -18 -32 M-17 -32 C-12 -46 -7 -46 -2 -32 M-1 -32 C4 -46 9 -46 14 -32" fill="none" stroke="#7DF0B0" strokeWidth={1.8} opacity={0.9} />
      <circle cx={-25} cy={-43} r={2.4} fill="#CAF776" opacity={pulse} />
      <circle cx={-9} cy={-43} r={2.4} fill="#CAF776" opacity={pulse} />
      <circle cx={7} cy={-43} r={2.4} fill="#CAF776" opacity={pulse} />
      {/* düğme takımı */}
      <rect x={30} y={-54} width={18} height={26} rx={4} fill={g.sh(shell, 0.28)} />
      <circle cx={39} cy={-47} r={3.4} fill={g.c('#3A404A')} />
      <circle cx={39} cy={-36} r={3.4} fill={g.c('#3A404A')} />
      {/* hizalama çentiği (merkez işareti) */}
      <path d="M-4 -14 L4 -14 L0 -20 Z" fill={g.c(rubber)} />
    </g>
  );
};

// ------------------------------------------------------------------ Laptop (önden; ekranında genel bir kesit çizimi, marka yok)
export const Laptop: React.FC<ObjProps & {rear?: boolean}> = ({x, y, s = 1, g, frame = 0, rear = false}) => {
  const al = '#B4BCC6';
  const cur = Math.floor(frame / 15) % 2; // imleç yanıp söner
  if (rear) {
    // arkadan: düz alüminyum kapak (logo yok), kenarda ekran ışığı sızıntısı
    return (
      <g transform={T(x, y, s)}>
        <ellipse cx={-8} cy={3} rx={98} ry={7} fill="#000" opacity={0.2} />
        <path d="M-80 -2 L80 -2 L76 -14 L-76 -14 Z" fill={g.sh(al, 0.2)} />
        <path d="M-76 -126 L76 -126 C79 -126 80 -124 80 -121 L80 -14 L-80 -14 L-80 -121 C-80 -124 -79 -126 -76 -126 Z" fill={g.c(al)} />
        <path d="M-80 -14 L-80 -121 C-80 -124 -79 -126 -76 -126 L-58 -126 L-62 -14 Z" fill={g.sh(al, 0.14)} />
        <path d="M58 -126 L76 -126 C79 -126 80 -124 80 -121 L80 -14 L62 -14 Z" fill={g.ti(al, 0.3)} />
        <path d="M-76 -125 L76 -125" stroke="#CFE6FF" strokeWidth={2} opacity={g.time === 'night' ? 0.8 : 0.4} />
        <rect x={-80} y={-18} width={160} height={4} fill={g.sh(al, 0.3)} />
      </g>
    );
  }
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-8} cy={3} rx={98} ry={7} fill="#000" opacity={0.2} />
      {/* ekran ışığı masaya */}
      <ellipse cx={0} cy={-6} rx={90} ry={10} fill="#CFE6FF" opacity={g.time === 'night' ? 0.35 : 0.12} />
      {/* kapak */}
      <path d="M-74 -128 L74 -128 C78 -128 80 -126 80 -122 L80 -18 L-80 -18 L-80 -122 C-80 -126 -78 -128 -74 -128 Z" fill={g.c('#2A2F37')} />
      <path d="M-80 -18 L-80 -122 C-80 -126 -78 -128 -74 -128 L-66 -128 L-70 -18 Z" fill={g.sh('#2A2F37')} />
      <rect x={-72} y={-121} width={144} height={96} rx={2} fill="#E3EEF6" />
      {/* ekran içeriği: kesit + çubuklar (yayılan) */}
      <rect x={-72} y={-121} width={144} height={12} fill="#23858B" />
      <circle cx={-64} cy={-115} r={2.4} fill="#F4F1EA" />
      <g stroke="#5A7BA0" strokeWidth={2} fill="none">
        <path d="M-62 -34 L-62 -96 L-6 -96 L-6 -34 M-62 -76 L-6 -76 M-62 -56 L-6 -56 M-34 -96 L-34 -34" />
      </g>
      <rect x={-37} y={-56} width={6} height={22} fill="#F2A93B" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={8 + i * 15} y={-34 - [30, 46, 38, 56][i]} width={10} height={[30, 46, 38, 56][i]} rx={2} fill={i === 3 ? '#4CC38A' : '#9DB3C8'} />
      ))}
      <rect x={10} y={-102} width={50} height={4} rx={2} fill="#9DB3C8" />
      {cur === 0 && <rect x={62} y={-104} width={2} height={8} fill="#1E3247" />}
      <path d="M-72 -121 L-20 -121 L-72 -60 Z" fill="#FFFFFF" opacity={0.12} />
      {/* menteşe + klavye gövdesi (perspektif) */}
      <rect x={-82} y={-20} width={164} height={5} rx={2} fill={g.sh(al, 0.25)} />
      <path d="M-82 -15 L82 -15 L94 -2 L-94 -2 Z" fill={g.c(al)} />
      <path d="M-82 -15 L-60 -15 L-70 -2 L-94 -2 Z" fill={g.sh(al, 0.14)} />
      <path d="M-70 -13 L70 -13 L76 -8 L-76 -8 Z" fill={g.sh(al, 0.3)} />
      <path d="M-20 -7 L20 -7 L21 -3.5 L-21 -3.5 Z" fill={g.sh(al, 0.1)} />
      <path d="M-94 -2 L94 -2 L94 3 C94 4 93 5 91 5 L-91 5 C-93 5 -94 4 -94 3 Z" fill={g.sh(al, 0.2)} />
      <path d="M60 -2 L94 -2 L94 3 L60 3 Z" fill={g.ti(al, 0.2)} />
    </g>
  );
};

// ------------------------------------------------------------------ Masa lambası (mimar lambası; başı sola-aşağı bakar)
export const LAMP_HEAD = {dx: -84, dy: -161}; // taban çapasına göre lamba ağzının (ampulün) merkezi
export const DeskLamp: React.FC<ObjProps & {on?: number}> = ({x, y, s = 1, g, on = 1}) => {
  const m = '#2C5F66';
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-8} cy={2} rx={46} ry={6} fill="#000" opacity={0.22} />
      <path d="M-36 0 C-36 -10 -24 -14 0 -14 C24 -14 36 -10 36 0 Z" fill={g.c(m)} />
      <path d="M-36 0 C-36 -10 -24 -14 -10 -14 L-12 0 Z" fill={g.sh(m)} />
      <path d="M14 -13 C28 -12 35 -8 36 -2" stroke={g.ti(m, 0.35)} strokeWidth={3} fill="none" />
      {/* kollar */}
      <path d="M0 -14 L-6 -132" stroke={g.c(m)} strokeWidth={9} strokeLinecap="round" />
      <path d="M2 -14 L-4 -132" stroke={g.ti(m, 0.3)} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M-6 -132 L-84 -186" stroke={g.c(m)} strokeWidth={8} strokeLinecap="round" />
      <path d="M-6 -136 L-84 -190" stroke={g.ti(m, 0.3)} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M4 -28 C10 -60 8 -100 0 -128" stroke={g.c('#9AA6B4')} strokeWidth={2} fill="none" />
      <circle cx={-6} cy={-132} r={8} fill={g.sh(m)} />
      <circle cx={-84} cy={-186} r={7} fill={g.sh(m)} />
      {/* baş (koni) */}
      <g transform="rotate(-28 -96 -186)">
        <path d="M-118 -200 L-76 -200 L-62 -160 C-70 -152 -122 -152 -132 -160 Z" fill={g.c(m)} />
        <path d="M-118 -200 L-104 -200 L-112 -156 C-122 -156 -128 -158 -132 -160 Z" fill={g.sh(m)} />
        <path d="M-84 -200 L-76 -200 L-62 -160 C-64 -158 -66 -157 -70 -156 Z" fill={g.ti(m, 0.35)} />
        <ellipse cx={-97} cy={-158} rx={35} ry={7} fill="#FFE7B0" opacity={0.35 + 0.65 * on} />
        <ellipse cx={-97} cy={-158} rx={22} ry={4} fill="#FFFFFF" opacity={0.2 + 0.8 * on} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ Rulo pafta (yatık; çapa: rulonun alt-orta noktası)
export const BlueprintRoll: React.FC<ObjProps & {len?: number; r?: number; color?: string}> = ({x, y, s = 1, g, len = 160, r = 14, color = '#CFDDEB'}) => {
  const h = len / 2;
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-6} cy={1} rx={h + 4} ry={4} fill="#000" opacity={0.2} />
      <rect x={-h} y={-2 * r} width={len} height={2 * r} rx={r * 0.35} fill={g.c(color)} />
      <rect x={-h} y={-r * 0.7} width={len} height={r * 0.7} fill={g.sh(color, 0.12)} />
      <rect x={-h} y={-2 * r} width={len} height={r * 0.45} rx={r * 0.2} fill={g.ti(color, 0.4)} />
      {/* bağ lastiği */}
      <rect x={-h * 0.35} y={-2 * r} width={5} height={2 * r} fill={g.c('#E5534B')} opacity={0.85} />
      {/* uç (sarmal) */}
      <ellipse cx={h} cy={-r} rx={r * 0.5} ry={r} fill={g.ti(color, 0.6)} />
      <ellipse cx={h} cy={-r} rx={r * 0.5} ry={r} fill="none" stroke={g.sh(color, 0.18)} strokeWidth={1.5} />
      <path d={`M${h} ${-r} m0 ${-r * 0.62} a${r * 0.31} ${r * 0.62} 0 1 1 0 ${r * 1.24} a${r * 0.22} ${r * 0.44} 0 1 1 0 ${-r * 0.88} a${r * 0.12} ${r * 0.26} 0 1 1 0 ${r * 0.52}`} fill="none" stroke={g.sh(color, 0.28)} strokeWidth={1.5} />
    </g>
  );
};

/** Dik duran rulo (sepette): çapa altta-ortada. */
export const StandingRoll: React.FC<ObjProps & {h?: number; r?: number; color?: string}> = ({x, y, s = 1, g, h = 200, r = 14, color = '#CFDDEB'}) => (
  <g transform={T(x, y, s)}>
    <rect x={-r} y={-h} width={2 * r} height={h} fill={g.c(color)} />
    <rect x={-r} y={-h} width={r * 0.7} height={h} fill={g.sh(color, 0.14)} />
    <rect x={r * 0.35} y={-h} width={r * 0.45} height={h} fill={g.ti(color, 0.4)} />
    <ellipse cx={0} cy={-h} rx={r} ry={r * 0.32} fill={g.ti(color, 0.55)} />
    <ellipse cx={0} cy={-h} rx={r * 0.45} ry={r * 0.14} fill={g.sh(color, 0.2)} />
  </g>
);

// ------------------------------------------------------------------ Kupa (buharı tohumlu sinüsle kıvrılır)
export const Mug: React.FC<ObjProps & {color?: string; steam?: boolean}> = ({x, y, s = 1, g, frame = 0, seed = 0, color = '#CAF776', steam = true}) => {
  const ph = frame * 0.06 + seed;
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-4} cy={1} rx={26} ry={4} fill="#000" opacity={0.2} />
      <path d="M18 -36 C34 -36 34 -12 18 -14" fill="none" stroke={g.c(color)} strokeWidth={6} />
      <path d="M-20 -46 L20 -46 L18 -4 C18 -1 15 0 12 0 L-12 0 C-15 0 -18 -1 -18 -4 Z" fill={g.c(color)} />
      <path d="M-20 -46 L-8 -46 L-8 0 L-12 0 C-15 0 -18 -1 -18 -4 Z" fill={g.sh(color)} />
      <path d="M10 -46 L16 -46 L15 -2 L10 -1 Z" fill={g.ti(color, 0.4)} />
      <ellipse cx={0} cy={-46} rx={20} ry={5} fill={g.sh(color, 0.3)} />
      <ellipse cx={0} cy={-45} rx={16} ry={3.4} fill={g.c('#5A3A24')} />
      {steam && g.time !== 'night' && (
        <g fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.3}>
          <path d={`M-5 -54 C${-12 + Math.sin(ph) * 5} -70 ${4 + Math.sin(ph + 1) * 5} -82 ${-4 + Math.sin(ph + 2) * 6} -100`} />
          <path d={`M7 -56 C${2 + Math.sin(ph + 2) * 5} -72 ${14 + Math.sin(ph + 3) * 5} -84 ${6 + Math.sin(ph + 4) * 6} -96`} opacity={0.7} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ Duvar saati (gerçek bir saat: 10:10; saniye ibresi her 30 karede bir tık)
export const WallClock: React.FC<ObjProps & {hour?: number; minute?: number}> = ({x, y, s = 1, g, frame = 0, seed = 0, hour = 10, minute = 10}) => {
  const sec = (Math.floor(frame / 30) + Math.floor(seed * 7) + 23) % 60;
  const mA = (minute + sec / 60) * 6;
  const hA = ((hour % 12) + minute / 60) * 30;
  return (
    <g transform={T(x, y, s)}>
      <circle cx={-10} cy={8} r={60} fill="#000" opacity={0.12} />
      <circle r={60} fill={g.c('#3A404A')} />
      <path d="M0 -60 A60 60 0 0 0 0 60 A52 60 0 0 1 0 -60 Z" fill={g.sh('#3A404A')} />
      <circle r={52} fill={g.c('#F6F2EA')} />
      <path d="M-52 0 A52 52 0 0 1 52 0 A52 46 0 0 0 -52 0 Z" fill={g.sh('#F6F2EA', 0.08)} />
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={-1.6} y={-48} width={3.2} height={i % 3 === 0 ? 11 : 6} fill={g.c('#3A404A')} transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-3} y={-28} width={6} height={32} rx={3} fill={g.c('#2A2F37')} transform={`rotate(${hA})`} />
      <rect x={-2.2} y={-42} width={4.4} height={46} rx={2.2} fill={g.c('#2A2F37')} transform={`rotate(${mA})`} />
      <g transform={`rotate(${sec * 6})`}>
        <rect x={-0.9} y={-46} width={1.8} height={56} fill={g.c('#E5534B')} />
      </g>
      <circle r={4} fill={g.c('#E5534B')} />
      <path d="M18 -40 C32 -32 40 -18 42 -6" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
    </g>
  );
};

// ------------------------------------------------------------------ Klasör sırtı (raf)
export const Binder: React.FC<ObjProps & {w?: number; h?: number; color: string; tilt?: number}> = ({x, y, g, w = 36, h = 160, color, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={3} fill={g.c(color)} />
    <rect x={-w / 2} y={-h} width={w * 0.28} height={h} rx={3} fill={g.sh(color)} />
    <rect x={w / 2 - w * 0.18} y={-h} width={w * 0.18} height={h} fill={g.ti(color, 0.3)} />
    <rect x={-w / 2 + 6} y={-h + 20} width={w - 12} height={h * 0.28} rx={2} fill={g.c('#F4F1EA')} />
    <rect x={-w / 2 + 6} y={-h + 20} width={(w - 12) * 0.3} height={h * 0.28} fill={g.sh('#F4F1EA', 0.1)} />
    <circle cx={0} cy={-h * 0.22} r={w * 0.17} fill={g.sh(color, 0.35)} />
  </g>
);

// ------------------------------------------------------------------ Keman yapraklı incir (zemin bitkisi; yapraklar seeded sinüsle salınır)
const FIG_LEAVES: [number, number, number, number][] = [
  // gövde üstündeki bağlanma (x, y), açı (derece), boy
  [-6, -560, -10, 120], [8, -600, 18, 115], [-2, -640, -2, 112], [-14, -500, -38, 118], [12, -520, 40, 112],
  [-10, -430, -52, 120], [10, -450, 56, 108], [-6, -360, -64, 112], [6, -380, 70, 104], [-4, -300, -78, 100],
  [2, -680, 8, 96], [-8, -470, -18, 104], [12, -400, 28, 100],
];
const LEAF = 'M0 0 C-0.18 -0.1 -0.26 -0.34 -0.3 -0.55 C-0.38 -0.8 -0.2 -1.02 0 -1 C0.2 -1.02 0.38 -0.8 0.3 -0.55 C0.26 -0.34 0.18 -0.1 0 0 Z';
const LEAF_LIT = 'M0 0 C0.02 -0.3 0.04 -0.7 0 -1 C0.2 -1.02 0.38 -0.8 0.3 -0.55 C0.26 -0.34 0.18 -0.1 0 0 Z';
export const FigPlant: React.FC<ObjProps> = ({x, y, s = 1, g, frame = 0, seed = 0}) => {
  const leaf = '#4F8B4F';
  const pot = '#E6DED2';
  const order = FIG_LEAVES.map((l, i) => ({l, i})).sort((a, b) => Math.abs(a.l[2]) < Math.abs(b.l[2]) ? 1 : -1);
  return (
    <g transform={T(x, y, s)}>
      <ellipse cx={-30} cy={2} rx={90} ry={12} fill="#000" opacity={0.2} />
      {/* gövde */}
      <path d="M-4 -150 C-8 -300 6 -420 -2 -560 C-4 -620 4 -660 2 -690" fill="none" stroke={g.c('#6E5A44')} strokeWidth={10} strokeLinecap="round" />
      <path d="M0 -150 C-4 -300 10 -420 2 -560" fill="none" stroke={g.ti('#6E5A44', 0.3)} strokeWidth={3} />
      {order.map(({l: [lx, ly, a, len], i}) => {
        const sway = seeded(frame, seed + i * 0.37, 0.55 + (i % 4) * 0.12) * (1.6 + (i % 3) * 0.6);
        const shadeOn = a < -30;
        return (
          <g key={i} transform={`translate(${lx} ${ly}) rotate(${a + sway}) scale(${len * 0.62} ${len})`}>
            <path d={LEAF} fill={shadeOn ? g.sh(leaf, 0.12) : g.c(leaf)} />
            <path d={LEAF_LIT} fill={g.ti(leaf, 0.22)} opacity={a > 20 ? 0.95 : 0.6} />
            <path d="M0 0 L0 -0.92" stroke={g.sh(leaf, 0.25)} strokeWidth={0.02} />
          </g>
        );
      })}
      {/* saksı */}
      <path d="M-62 -150 L62 -150 L50 -6 C49 -2 46 0 42 0 L-42 0 C-46 0 -49 -2 -50 -6 Z" fill={g.c(pot)} />
      <path d="M-62 -150 L-28 -150 L-24 0 L-42 0 C-46 0 -49 -2 -50 -6 Z" fill={g.sh(pot, 0.14)} />
      <path d="M40 -150 L62 -150 L50 -6 C49 -3 47 -1 44 0 Z" fill={g.ti(pot, 0.4)} />
      <rect x={-66} y={-156} width={132} height={14} rx={5} fill={g.ti(pot, 0.2)} />
      <rect x={-66} y={-156} width={40} height={14} rx={5} fill={g.sh(pot, 0.1)} />
      <ellipse cx={0} cy={-152} rx={58} ry={7} fill={g.c('#4A3A2E')} />
      <path d="M-56 -100 L56 -100" stroke={g.c('#C98A5A')} strokeWidth={6} opacity={0.75} />
    </g>
  );
};


// ------------------------------------------------------------------ Klima iç ünitesi (marka/logo yok)
export const WallAC: React.FC<ObjProps & {w?: number}> = ({x, y, g, w = 300}) => {
  const b = '#F1EEE8';
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 - 12} y={8} width={w} height={96} rx={20} fill="#000" opacity={0.1} />
      <rect x={-w / 2} y={0} width={w} height={92} rx={20} fill={g.c(b)} />
      <rect x={-w / 2} y={0} width={w * 0.14} height={92} rx={20} fill={g.sh(b, 0.1)} />
      <rect x={-w / 2 + 10} y={4} width={w - 30} height={6} rx={3} fill={g.ti(b, 0.6)} />
      <path d={`M${-w / 2 + 14} 70 L${w / 2 - 14} 70`} stroke={g.sh(b, 0.22)} strokeWidth={3} />
      <path d={`M${-w / 2 + 18} 80 C${-w / 4} 88 ${w / 4} 88 ${w / 2 - 18} 80`} stroke={g.sh(b, 0.3)} strokeWidth={5} fill="none" />
      <circle cx={w / 2 - 28} cy={40} r={3} fill="#4CC38A" />
    </g>
  );
};

/** Masa/raf altında deterministik ince detay için. */
export const jitter = (i: number, amp: number, s = 0) => (hash01(i, s) - 0.5) * 2 * amp;
