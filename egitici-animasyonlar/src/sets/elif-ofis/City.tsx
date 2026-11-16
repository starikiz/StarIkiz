// Pencereden görünen şehir: genel bir Balıkesir manzarası — tepeler, 5-6 katlı apartmanlar, kentsel dönüşüm vinci.
// Set koordinatında çizilir; çağıran pencere camına kırpar. Gerçek bina/adres/marka yok.
import React from 'react';
import type {Grade} from './look';
import {hash01, mix} from './look';
import {shade} from '../../characters/shared';

type Props = {x: number; y: number; w: number; h: number; g: Grade; frame: number; id: string; glow: number};

type Block = {x: number; w: number; top: number; far: boolean};
const BLOCKS: Block[] = [
  {x: -10, w: 70, top: 300, far: true},
  {x: 70, w: 54, top: 340, far: true},
  {x: 132, w: 80, top: 280, far: true},
  {x: 226, w: 60, top: 320, far: true},
  {x: 296, w: 70, top: 300, far: true},
  {x: -20, w: 96, top: 210, far: false},
  {x: 238, w: 110, top: 250, far: false},
];

export const CityView: React.FC<Props> = ({x, y, w, h, g, frame, id, glow}) => {
  const L = g.look;
  const horizon = y + h * 0.62;
  const base = y + h + 4;
  const cloudDx = (frame * 0.08) % 60;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.sky[0]} />
          <stop offset="0.55" stopColor={L.sky[1]} />
          <stop offset="1" stopColor={L.sky[2]} />
        </linearGradient>
        <radialGradient id={id + 'sun'} cx="0.85" cy="0.1" r="0.6">
          <stop offset="0" stopColor="#FFFBEA" stopOpacity={g.time === 'night' ? 0 : 0.45} />
          <stop offset="1" stopColor="#FFFBEA" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill={`url(#${id}sky)`} />
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill={`url(#${id}sun)`} />
      {/* bulutlar (yavaşça kayar) */}
      {g.time !== 'night' && (
        <g fill="#FFFFFF" opacity={g.time === 'evening' ? 0.25 : 0.7}>
          <g transform={`translate(${x + 40 + cloudDx} ${y + 80})`}>
            <ellipse cx={0} cy={0} rx={46} ry={14} />
            <ellipse cx={26} cy={-8} rx={28} ry={14} />
            <ellipse cx={-22} cy={-4} rx={22} ry={10} />
          </g>
          <g transform={`translate(${x + 230 - cloudDx * 0.6} ${y + 150})`} opacity={0.7}>
            <ellipse cx={0} cy={0} rx={38} ry={10} />
            <ellipse cx={18} cy={-6} rx={20} ry={10} />
          </g>
        </g>
      )}
      {g.time === 'night' && (
        <g fill="#FFFFFF">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={i} cx={x + 20 + hash01(i, 3) * (w - 40)} cy={y + 30 + hash01(i, 9) * 160} r={1.4} opacity={0.4 + 0.4 * Math.sin(frame * 0.07 + i)} />
          ))}
        </g>
      )}
      {/* tepeler (Kaz Dağları yönü, genel) */}
      <path
        d={`M${x - 10} ${horizon} C${x + 50} ${horizon - 40} ${x + 110} ${horizon - 60} ${x + 170} ${horizon - 36} C${x + 220} ${horizon - 18} ${x + 260} ${horizon - 52} ${x + w + 10} ${horizon - 30} L${x + w + 10} ${base} L${x - 10} ${base} Z`}
        fill={L.hills}
      />
      <path
        d={`M${x - 10} ${horizon + 10} C${x + 70} ${horizon - 10} ${x + 160} ${horizon + 4} ${x + 230} ${horizon - 8} C${x + 280} ${horizon - 14} ${x + 310} ${horizon} ${x + w + 10} ${horizon} L${x + w + 10} ${base} L${x - 10} ${base} Z`}
        fill={mix(L.hills, L.far, 0.5)}
      />
      {/* vinç (kentsel dönüşüm) */}
      <g stroke={g.c('#D98A1E')} fill="none" strokeWidth={4} opacity={g.time === 'night' ? 0.5 : 1}>
        <path d={`M${x + 200} ${base} L${x + 200} ${y + 150} M${x + 212} ${base} L${x + 212} ${y + 150}`} />
        <path d={Array.from({length: 14}, (_, i) => `M${x + 200} ${y + 160 + i * 34} L${x + 212} ${y + 177 + i * 34} L${x + 200} ${y + 194 + i * 34}`).join(' ')} strokeWidth={2} />
        <path d={`M${x + 90} ${y + 150} L${x + w + 20} ${y + 150} M${x + 150} ${y + 160} L${x + w + 20} ${y + 160}`} />
        <path d={`M${x + 206} ${y + 112} L${x + 110} ${y + 150} M${x + 206} ${y + 112} L${x + 300} ${y + 150} M${x + 206} ${y + 112} L${x + 206} ${y + 150}`} strokeWidth={2} />
        <path d={`M${x + 140} ${y + 160} L${x + 140} ${y + 230}`} strokeWidth={1.2} />
      </g>
      <rect x={x + 220} y={y + 150} width={26} height={22} fill={g.c('#4A5563')} opacity={g.time === 'night' ? 0.6 : 1} />
      <rect x={x + 132} y={y + 230} width={16} height={10} fill={g.c('#4A5563')} />
      {/* binalar */}
      {BLOCKS.map((b, i) => {
        const bx = x + b.x;
        const by = y + b.top + (b.far ? 40 : 0);
        const body = b.far ? L.far : L.near;
        const day = g.time === 'day' || g.time === 'morning';
        const side = day ? shade(body, b.far ? 0.12 : 0.18) : mix(body, '#5A6478', g.time === 'night' ? 0.2 : 0.32);
        const rows = Math.floor((base - by - 20) / 30);
        const cols = Math.max(2, Math.floor(b.w / 22));
        const win = g.time === 'night' || g.time === 'evening' ? mix(body, '#0E1430', 0.4) : mix(body, '#3E5068', 0.7);
        const winRects: React.ReactNode[] = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const lit = hash01(i * 97 + r * 13 + c, 5) < L.cityLit;
            winRects.push(
              <rect key={`${r}-${c}`} x={bx + 8 + c * ((b.w - 16) / cols)} y={by + 16 + r * 30} width={(b.w - 16) / cols - 6} height={14} fill={lit ? '#FFD58A' : win} opacity={lit ? 0.6 + 0.4 * glow : day ? (b.far ? 0.3 : 0.38) : b.far ? 0.55 : 0.8} />,
            );
          }
        }
        return (
          <g key={i}>
            <rect x={bx} y={by} width={b.w} height={base - by} fill={body} />
            <rect x={bx} y={by} width={b.w * 0.28} height={base - by} fill={side} />
            <rect x={bx - 3} y={by - 6} width={b.w + 6} height={8} fill={mix(body, '#FFFFFF', 0.25)} />
            {winRects}
            {/* sağ kenarda sıcak güneş rim'i (anahtar ışık sağdan) */}
            {g.time !== 'night' && <rect x={bx + b.w - 4} y={by - 6} width={4} height={base - by + 6} fill={L.sunColor} opacity={g.time === 'evening' ? 0.4 : 0.6} />}
          </g>
        );
      })}
      {/* ağaç tepeleri */}
      {[20, 80, 150, 270, 320].map((tx, i) => (
        <g key={i}>
          <ellipse cx={x + tx} cy={base - 18} rx={34} ry={26} fill={g.c(i % 2 ? '#5E8F57' : '#6C9A5C')} />
          <ellipse cx={x + tx + 10} cy={base - 26} rx={18} ry={12} fill={g.ti('#6C9A5C', 0.3)} />
        </g>
      ))}
    </g>
  );
};
