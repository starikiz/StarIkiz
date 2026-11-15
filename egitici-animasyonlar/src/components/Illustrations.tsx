import {interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import type {Illustration as IlloName} from '../types';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Betonarme çerçeve: kolonlar + kirişler çizilerek belirir
const Frame: React.FC<{cut?: boolean}> = ({cut}) => {
  const f = useCurrentFrame();
  const cols = [120, 320, 520, 720];
  const floors = [560, 430, 300, 170, 40]; // zemin -> çatı
  const draw = (start: number, len = 900) => interpolate(f, [start, start + 25], [len, 0], clamp);

  const cutT = cut ? interpolate(f, [55, 75], [0, 1], clamp) : 0; // kolon kaldırılıyor
  const sag = cut ? interpolate(f, [75, 95], [0, 1], clamp) : 0; // sehim + çatlak
  const blink = cut && f > 55 ? 0.5 + 0.5 * Math.sin(f / 3) : 0;

  return (
    <svg viewBox="0 0 840 640" style={{width: '100%', height: '100%'}}>
      {/* zemin */}
      <line x1={40} x2={800} y1={590} y2={590} stroke={theme.inkSoft} strokeWidth={6} />
      {[...Array(14)].map((_, i) => (
        <line key={i} x1={60 + i * 55} y1={592} x2={40 + i * 55} y2={618} stroke={theme.inkSoft} strokeWidth={3} opacity={0.5} />
      ))}
      {/* kolonlar */}
      {cols.map((x, i) =>
        [0, 1, 2, 3].map((j) => {
          const yBottom = j === 0 ? 590 : floors[j];
          const yTop = floors[j + 1];
          const isCut = cut && i === 2 && j === 0;
          const drop = sag * (i === 2 ? 22 : i === 1 || i === 3 ? 8 : 0);
          return (
            <line
              key={`col${i}${j}`}
              x1={x}
              x2={x}
              y1={yBottom + (j === 0 ? 0 : drop)}
              y2={yTop + drop}
              stroke={isCut ? theme.danger : theme.ink}
              strokeWidth={18}
              strokeLinecap="square"
              strokeDasharray={900}
              strokeDashoffset={draw(5 + j * 6 + i * 2)}
              opacity={isCut ? 1 - cutT * (0.7 + 0.3 * blink) : 1}
            />
          );
        }),
      )}
      {/* kirişler / döşemeler */}
      {floors.slice(1).map((y, j) => {
        const mid = y + sag * 22;
        const side = y + sag * 8;
        return (
          <path
            key={`beam${j}`}
            d={`M ${cols[0] - 20} ${y} L ${cols[1]} ${side} L ${cols[2]} ${mid} L ${cols[3]} ${side} L ${cols[3] + 20} ${y}`}
            fill="none"
            stroke={theme.accent}
            strokeWidth={14}
            strokeDasharray={900}
            strokeDashoffset={draw(25 + j * 6)}
          />
        );
      })}
      {/* çatlaklar */}
      {cut &&
        [
          'M 470 445 l 18 22 l -10 16 l 20 26',
          'M 560 300 l -14 24 l 12 14 l -16 30',
          'M 360 450 l 16 18 l -6 20',
        ].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={theme.danger} strokeWidth={6} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={interpolate(f, [80 + i * 6, 100 + i * 6], [120, 0], clamp)} />
        ))}
      {cut && (
        <g opacity={interpolate(f, [55, 65], [0, 1], clamp)} transform="translate(520 500)">
          <circle r={48} fill={theme.danger} />
          <text y={18} textAnchor="middle" fontSize={56} fontWeight={900} fill={theme.ink} fontFamily={theme.font}>!</text>
        </g>
      )}
    </svg>
  );
};

// Karot: duvardan silindir numune alınır, preste kırılır
const Core: React.FC = () => {
  const f = useCurrentFrame();
  const drillIn = interpolate(f, [10, 40], [0, 1], clamp);
  const pullOut = interpolate(f, [45, 75], [0, 1], clamp);
  const toPress = interpolate(f, [80, 105], [0, 1], clamp);
  const press = interpolate(f, [110, 150], [0, 1], clamp);
  const spin = f * 25;
  return (
    <svg viewBox="0 0 840 640" style={{width: '100%', height: '100%'}}>
      {/* kolon / duvar kesiti */}
      <rect x={60} y={60} width={260} height={520} rx={8} fill={theme.bgSoft} stroke={theme.ink} strokeWidth={6} />
      {[...Array(30)].map((_, i) => (
        <circle key={i} cx={80 + ((i * 53) % 220)} cy={90 + ((i * 97) % 470)} r={4 + (i % 3) * 2} fill={theme.inkSoft} opacity={0.35} />
      ))}
      {/* karot boşluğu */}
      <rect x={190} y={270} width={130} height={90} fill={theme.bg} opacity={pullOut} />
      {/* karot makinesi */}
      <g transform={`translate(${380 - drillIn * 190 + pullOut * 190 + toPress * 400}, 0)`} opacity={1 - toPress}>
        <rect x={0} y={280} width={170} height={70} rx={6} fill={theme.accent} />
        <rect x={170} y={260} width={120} height={110} rx={12} fill={theme.inkSoft} />
        <line x1={20} x2={150} y1={315} y2={315} stroke={theme.bg} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-spin} />
      </g>
      {/* numune (silindir) */}
      <g
        transform={`translate(${190 + pullOut * 260 + toPress * 120}, ${toPress * 40}) rotate(${toPress * -90} 65 315)`}
        opacity={pullOut > 0 ? 1 : 0}
      >
        <rect x={0} y={280} width={130} height={70 * (1 - press * 0.12)} rx={10} fill="#B9B4A8" stroke={theme.ink} strokeWidth={4} />
        {press > 0.85 && <path d="M 30 285 l 25 30 l -10 15 l 30 20" stroke={theme.danger} strokeWidth={5} fill="none" />}
      </g>
      {/* pres + gösterge */}
      <g opacity={toPress}>
        <rect x={520} y={80} width={240} height={40} fill={theme.ink} />
        <rect x={620} y={120} width={40} height={60 + press * 40} fill={theme.inkSoft} />
        <rect x={520} y={420} width={240} height={40} fill={theme.ink} />
        <line x1={540} x2={540} y1={120} y2={420} stroke={theme.ink} strokeWidth={10} />
        <line x1={740} x2={740} y1={120} y2={420} stroke={theme.ink} strokeWidth={10} />
        <g transform="translate(640 540)">
          <circle r={60} fill={theme.bgSoft} stroke={theme.accent} strokeWidth={6} />
          <line x1={0} y1={0} x2={0} y2={-46} stroke={theme.accent} strokeWidth={6} strokeLinecap="round" transform={`rotate(${-120 + press * 200})`} />
          <text y={34} textAnchor="middle" fontSize={22} fill={theme.inkSoft} fontFamily={theme.font}>MPa</text>
        </g>
      </g>
    </svg>
  );
};

export const Illustration: React.FC<{name?: IlloName}> = ({name}) => {
  if (!name || name === 'none') return null;
  if (name === 'building') return <Frame />;
  if (name === 'building-cut-column') return <Frame cut />;
  if (name === 'core') return <Core />;
  return null;
};
