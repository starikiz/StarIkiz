import {interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import type {Illustration as IlloName} from '../types';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Betonarme çerçeve: kolonlar + kirişler çizilerek belirir.
// cut: zemin kattaki bir kolon kaldırılır. Komşu kolonlar yerinde kalır (yeni mesnetler);
// iki açıklık tek uzun kiriş gibi çalışır ve en büyük sehim kaldırılan kolonun üstünde oluşur.
const Frame: React.FC<{cut?: boolean}> = ({cut}) => {
  const f = useCurrentFrame();
  const cols = [120, 320, 520, 720];
  const floors = [560, 430, 300, 170, 40]; // zemin -> çatı
  const draw = (start: number, len: number) => interpolate(f, [start, start + 25], [len, 0], clamp);

  const cutT = cut ? interpolate(f, [72, 90], [0, 1], clamp) : 0; // kolon kaldırılıyor (çizim bittikten sonra)
  const sag = cut ? interpolate(f, [92, 112], [0, 1], clamp) : 0; // sehim + çatlak
  const blink = cut && f > 72 && f < 96 ? 0.5 + 0.5 * Math.sin(f / 3) : 0; // yalnızca kesim anında
  const d = 22 * sag; // kaldırılan kolon üstündeki düğüm noktalarının sehimi

  return (
    <svg viewBox="0 0 840 640" style={{width: '100%', height: '100%', overflow: 'visible'}}>
      {/* kolonlar */}
      {cols.map((x, i) =>
        [0, 1, 2, 3].map((j) => {
          const yBottom = j === 0 ? 590 : floors[j];
          const yTop = floors[j + 1];
          const len = yBottom - yTop;
          const isCut = cut && i === 2 && j === 0;
          const drop = i === 2 ? d : 0; // komşu kolonlar aşağı inmez
          const ghost = isCut && cutT >= 1;
          return (
            <line
              key={`col${i}${j}`}
              x1={x}
              x2={x}
              y1={yBottom + (j === 0 ? 0 : drop)}
              y2={yTop + drop}
              stroke={isCut && cutT > 0 ? theme.danger : theme.ink}
              strokeWidth={18}
              strokeLinecap="butt"
              strokeDasharray={ghost ? '14 12' : len}
              strokeDashoffset={ghost ? 0 : draw(5 + j * 6 + i * 2, len)}
              opacity={isCut ? (ghost ? 0.35 : 1 - cutT * (0.35 + 0.3 * blink)) : 1}
            />
          );
        }),
      )}
      {/* kirişler / döşemeler */}
      {floors.slice(1).map((y, j) => (
        <path
          key={`beam${j}`}
          d={`M ${cols[0] - 20} ${y} L ${cols[1]} ${y} Q ${cols[2]} ${y + 2 * d} ${cols[3]} ${y} L ${cols[3] + 20} ${y}`}
          fill="none"
          stroke={theme.accent}
          strokeWidth={14}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={draw(25 + j * 6, 1)}
        />
      ))}
      {/* zemin (kolonların üstünde çizilir, kolon uçları zemin çizgisinde biter) */}
      <line x1={40} x2={800} y1={590} y2={590} stroke={theme.inkSoft} strokeWidth={6} />
      {[...Array(14)].map((_, i) => (
        <line key={i} x1={60 + i * 55} y1={593} x2={40 + i * 55} y2={618} stroke={theme.inkSoft} strokeWidth={3} opacity={0.5} />
      ))}
      {/* çatlaklar: kiriş açıklık ortasında alt yüzde, komşu kolon yüzlerinde üst yüzde (eğilme çatlakları) */}
      {cut &&
        [
          `M 494 ${430 + 33} l 3 -10 l -4 -9 l 3 -8`,
          `M 548 ${430 + 33} l -3 -10 l 4 -9 l -3 -8`,
          `M 498 ${300 + 33} l 3 -10 l -4 -9 l 3 -8`,
          `M 340 ${430 - 9} l -3 9 l 4 8`,
          `M 700 ${430 - 9} l 3 9 l -4 8`,
        ].map((p, i) => (
          <path
            key={i}
            d={p}
            fill="none"
            stroke={theme.danger}
            strokeWidth={6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={interpolate(f, [106 + i * 5, 122 + i * 5], [1, 0], clamp)}
          />
        ))}
      {cut && (
        <g opacity={interpolate(f, [72, 82], [0, 1], clamp)} transform="translate(520 532)">
          <circle r={38} fill={theme.danger} />
          <text y={16} textAnchor="middle" fontSize={46} fontWeight={900} fill={theme.ink} fontFamily={theme.font}>!</text>
        </g>
      )}
    </svg>
  );
};

// Kolon kesiti: karotun alındığı düzlemde etriyeler görünür; numune iki etriye arasından, donatısız bölgeden alınır.
const STIRRUPS = [95, 245, 395, 545];
const AGG = [...Array(26)].map((_, i) => ({cx: 90 + ((i * 53) % 195), cy: 50 + ((i * 97) % 540), r: 4 + (i % 3) * 2}));

const ColumnSection: React.FC<{lit?: (y: number) => number; hole: number}> = ({lit, hole}) => (
  <g>
    {/* üst ve alt döşeme */}
    <rect x={0} y={0} width={400} height={26} fill={theme.inkSoft} opacity={0.25} />
    <rect x={0} y={614} width={400} height={26} fill={theme.inkSoft} opacity={0.25} />
    <rect x={70} y={26} width={230} height={588} fill={theme.bgSoft} stroke={theme.ink} strokeWidth={6} />
    {AGG.filter((a) => !(a.cx > 170 && a.cy > 265 && a.cy < 375)).map((a, i) => (
      <circle key={i} cx={a.cx} cy={a.cy} r={a.r} fill={theme.inkSoft} opacity={0.3} />
    ))}
    {STIRRUPS.map((y) => {
      const l = lit ? lit(y) : 0;
      return <line key={y} x1={96} x2={274} y1={y} y2={y} stroke={l > 0 ? theme.accent : theme.inkSoft} strokeWidth={6} strokeDasharray="12 8" opacity={0.25 + 0.65 * l} />;
    })}
    {/* karot boşluğu */}
    {hole > 0 && <rect x={300 - hole} y={276} width={hole} height={88} fill={theme.bg} />}
  </g>
);

// Silindir numune; yerel x ekseni numune ekseni (uzunluk 120, çap 80)
const Sample: React.FC<{squish?: number; crack?: number}> = ({squish = 0, crack = 0}) => {
  const len = 120 * (1 - squish);
  return (
    <g>
      <rect x={-60} y={-40} width={len} height={80} rx={6} fill="#B9B4A8" stroke={theme.ink} strokeWidth={4} />
      <ellipse cx={-60 + len} cy={0} rx={10} ry={40} fill="#CFCAC0" stroke={theme.ink} strokeWidth={4} />
      {[[-35, -18], [-10, 14], [18, -10], [-40, 20], [30, 22]].map(([x, y], i) => (
        <circle key={i} cx={x * (1 - squish)} cy={y} r={4} fill="#8E897E" />
      ))}
      {crack > 0 && (
        <path d="M 40 -32 L 12 -6 L 20 6 L -24 32" stroke={theme.danger} strokeWidth={5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />
      )}
    </g>
  );
};

// Karot: donatı taranır, iki etriye arasından numune alınır, preste basınç dayanımı ölçülür.
// Anahtar kareler sahne süresine oranlıdır (frames), böylece animasyon tüm sahneye yayılır.
const Core: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const k = (a: number, b: number) => interpolate(f, [a * frames, b * frames], [0, 1], clamp);

  const scan = k(0.03, 0.16);
  const scanO = k(0.02, 0.04) * (1 - k(0.17, 0.2));
  const sy = 60 + scan * 520;
  const lit = (y: number) => (scan > 0 ? interpolate(sy - y, [0, 25], [0, 1], clamp) : 0) * (1 - k(0.46, 0.52) * 0.6);
  const target = k(0.15, 0.17) * (1 - k(0.22, 0.24));

  const approach = k(0.17, 0.21);
  const drill = k(0.22, 0.33);
  const pull = k(0.35, 0.44);
  const machineO = approach * (1 - k(0.44, 0.47));
  const tx = 520 - approach * 190 - drill * 150 + pull * 240; // namlu sol ucu: 520 -> 330 (yüzey) -> 180 -> 420
  const hole = drill * 120;

  const rot = k(0.47, 0.51);
  const move = k(0.5, 0.58);
  const platen = k(0.47, 0.52);
  const pressO = k(0.57, 0.62);
  const descend = k(0.63, 0.71);
  const load = k(0.72, 0.92);
  const squish = 0.05 * load;
  const sampleTop = 320 + 120 * squish; // dik numunenin üst yüzü
  const ramH = interpolate(descend, [0, 1], [50, sampleTop - 110]); // iniş bitince plaka numuneye değer, yük sırasında numuneyle birlikte iner
  const spin = f * 25;

  return (
    <svg viewBox="0 0 840 640" style={{width: '100%', height: '100%'}}>
      <ColumnSection lit={lit} hole={hole} />
      {/* donatı tarama cihazı */}
      <g opacity={scanO} transform={`translate(304 ${sy - 34})`}>
        <rect width={40} height={68} rx={10} fill={theme.accent} />
        <rect x={9} y={12} width={22} height={18} rx={3} fill={theme.bg} />
      </g>
      {/* karot yeri işareti */}
      <g opacity={target} stroke={theme.accent} strokeWidth={6} fill="none">
        <path d="M 320 270 L 306 270 L 306 286" />
        <path d="M 320 370 L 306 370 L 306 354" />
      </g>
      {/* numune: makinenin namlusunun içinde, makine çekilince görünür */}
      {pull > 0 && (
        <g transform={`translate(${interpolate(move, [0, 1], [tx + 60, 680])} ${interpolate(move, [0, 1], [320, 380])}) rotate(${-90 * rot})`}>
          <Sample squish={squish} crack={interpolate(load, [0.85, 1], [0, 1], clamp)} />
        </g>
      )}
      {/* karot makinesi */}
      {machineO > 0 && (
        <g transform={`translate(${tx} 0)`} opacity={machineO}>
          <rect x={0} y={276} width={170} height={88} rx={4} fill={theme.accent} />
          <line x1={14} x2={156} y1={320} y2={320} stroke={theme.bg} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-spin} />
          <rect x={170} y={250} width={130} height={140} rx={14} fill={theme.inkSoft} />
          <rect x={210} y={390} width={22} height={70} rx={6} fill={theme.inkSoft} />
        </g>
      )}
      {/* pres: alt tabla önce gelir, gövde numune yerine oturunca belirir */}
      <rect x={560} y={440} width={240} height={40} fill={theme.ink} opacity={platen} />
      <g opacity={pressO}>
        <rect x={560} y={70} width={240} height={40} fill={theme.ink} />
        <line x1={575} x2={575} y1={110} y2={440} stroke={theme.ink} strokeWidth={10} />
        <line x1={785} x2={785} y1={110} y2={440} stroke={theme.ink} strokeWidth={10} />
        <rect x={650} y={110} width={60} height={ramH} fill={theme.inkSoft} />
        <rect x={636} y={110 + ramH - 10} width={88} height={10} rx={2} fill={theme.ink} />
        <g transform="translate(680 568)">
          <circle r={58} fill={theme.bgSoft} stroke={theme.accent} strokeWidth={6} />
          <line x1={0} y1={0} x2={0} y2={-44} stroke={theme.accent} strokeWidth={6} strokeLinecap="round" transform={`rotate(${-120 + load * 200})`} />
          <text y={40} textAnchor="middle" fontSize={28} fontWeight={600} fill={theme.inkSoft} fontFamily={theme.font}>MPa</text>
        </g>
      </g>
    </svg>
  );
};

// Karot açılış görseli: kolondaki karot boşluğu ve yanında alınmış silindir numune
const CoreHero: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 12) * 5;
  const flow = -f * 1.5;
  const ring = 0.55 + 0.45 * Math.sin(f / 8);
  return (
    <svg viewBox="0 0 840 640" style={{width: '100%', height: '100%'}}>
      <ColumnSection hole={120} />
      <rect x={168} y={264} width={144} height={112} rx={10} fill="none" stroke={theme.accent} strokeWidth={5} opacity={ring} />
      <path d={`M 330 320 C 420 320, 470 ${330 + bob}, 520 ${330 + bob}`} fill="none" stroke={theme.accent} strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={flow} />
      <path d={`M 506 ${318 + bob} l 18 12 l -18 12`} fill="none" stroke={theme.accent} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(640 ${330 + bob}) rotate(-90)`}>
        <Sample />
      </g>
      <ellipse cx={640} cy={410} rx={70} ry={10} fill={theme.bg} opacity={0.6} />
    </svg>
  );
};

export const Illustration: React.FC<{name?: IlloName; frames?: number}> = ({name, frames = 300}) => {
  if (!name || name === 'none') return null;
  if (name === 'building') return <Frame />;
  if (name === 'building-cut-column') return <Frame cut />;
  if (name === 'core') return <Core frames={frames} />;
  if (name === 'core-hero') return <CoreHero />;
  return null;
};
