// Sezon 2 — ofis tahtasına çizilen içerik (OFFICE board prop'u; yerel 820×500).
// Başlık + sırayla açılan madde/adım/kontrol listesi/karşılaştırma + isteğe bağlı sade animasyonlu diyagram.
// Elif elifBoard noktasında işaret ederken eli yerel x>640, y>430 köşesini örter: o köşeye içerik konmaz.
import React from 'react';
import {OFFICE} from '../../sets/Office';
import type {BoardContent, BoardDiagram} from '../../types';
import {theme} from '../../theme';
import {clamp, easeOut, easeOutBack, smooth} from './time';

const BW = OFFICE.board.w; // 820
const ACC = '#F2A93B';
const TEAL = '#23858B';
const nb = (t: string) => t.replace(/(\d) (?=\S)/g, '$1 ');

export type BoardTimes = {items: number[]; diagram?: number; diagramUntil?: number; current: number};

const Html: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, children, style}) => (
  <foreignObject x={x} y={y} width={w} height={h}>
    <div style={{width: w, height: h, fontFamily: theme.font, display: 'flex', flexDirection: 'column', ...style}}>{children}</div>
  </foreignObject>
);

// ─────────────────────────── diyagramlar (kutu: 270×330, yerel) ───────────────────────────
const Frame3: React.FC<{p: number; ink: string}> = ({p, ink}) => {
  const cols = [20, 130, 240];
  const stories = 3;
  return (
    <g>
      <rect x={0} y={318} width={270} height={10} rx={3} fill={ink} opacity={0.35 * clamp(p * 5)} />
      {Array.from({length: stories}).map((_, s) => {
        const ps = clamp(p * 3.2 - s * 0.8);
        const y0 = 318 - (s + 1) * 100;
        return (
          <g key={s}>
            {cols.map((x) => (
              <rect key={x} x={x - 8} y={y0 + 100 - 100 * ps} width={16} height={100 * ps} fill={ink} opacity={0.75} />
            ))}
            <rect x={6} y={y0} width={258 * clamp(ps * 1.6 - 0.6)} height={14} rx={3} fill={ACC} />
          </g>
        );
      })}
    </g>
  );
};

const Corrosion: React.FC<{p: number; f: number; ink: string; labels?: string[]}> = ({p, f, ink, labels}) => {
  // kolon kesiti: beton, 4 köşe donatısı, etriye; nem → pas halkası → çatlak → kabuk atma (sakin tempo)
  const s = 230;
  const x0 = 20;
  const y0 = 50;
  const bars = [
    [x0 + 46, y0 + 46],
    [x0 + s - 46, y0 + 46],
    [x0 + 46, y0 + s - 46],
    [x0 + s - 46, y0 + s - 46],
  ];
  const moist = clamp(p / 0.3);
  const rust = smooth(clamp((p - 0.25) / 0.3));
  const crack = smooth(clamp((p - 0.5) / 0.25));
  const spall = smooth(clamp((p - 0.75) / 0.25));
  const [bx, by] = bars[1];
  const lab = (i: number, x: number, y: number, on: number, anchor: 'start' | 'end' = 'start') =>
    labels?.[i] ? (
      <text x={x} y={y} fontSize={22} fontWeight={700} fill={ink} textAnchor={anchor} opacity={on} fontFamily={theme.font}>
        {labels[i]}
      </text>
    ) : null;
  return (
    <g>
      {/* beton kesit */}
      <path d={`M${x0} ${y0} H${x0 + s - 60 * spall * 0} V${y0 + s} H${x0} Z`} fill="#B9B4AA" />
      <rect x={x0} y={y0} width={s} height={s} fill="#B9B4AA" />
      <rect x={x0} y={y0} width={14} height={s} fill="#A39E94" />
      {[...Array(14)].map((_, i) => (
        <ellipse key={i} cx={x0 + 24 + ((i * 53) % 190)} cy={y0 + 24 + ((i * 89) % 190)} rx={5 + (i % 3)} ry={4} fill="#8F8A80" opacity={0.6} />
      ))}
      {/* etriye */}
      <rect x={x0 + 34} y={y0 + 34} width={s - 68} height={s - 68} rx={10} fill="none" stroke="#5E6670" strokeWidth={5} />
      {/* nem okları (dışarıdan sağ üst köşeye) */}
      {[0, 1, 2].map((i) => {
        const t = ((f * 0.02 + i / 3) % 1) * moist;
        return (
          <path
            key={i}
            d={`M${x0 + s + 46 - t * 30} ${y0 - 34 + i * 26 + t * 18} l-16 6 m16 -6 l-10 -12`}
            stroke="#5AA9E6"
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            opacity={moist * (1 - rust * 0.7) * Math.sin(Math.PI * ((f * 0.02 + i / 3) % 1))}
          />
        );
      })}
      {/* pas halkası */}
      <circle cx={bx} cy={by} r={13 + 10 * rust} fill="#A0522D" opacity={0.75 * rust} />
      <circle cx={bx} cy={by} r={13 + 16 * rust} fill="#C9803F" opacity={0.25 * rust} />
      {/* çatlaklar donatıdan yüzeye */}
      <path d={`M${bx + 8} ${by - 10} L${bx + 18} ${by - 26} L${bx + 22} ${y0}`} stroke="#4A4540" strokeWidth={3} fill="none" strokeDasharray={60} strokeDashoffset={60 * (1 - crack)} strokeLinecap="round" />
      <path d={`M${bx + 12} ${by + 4} L${bx + 28} ${by + 8} L${x0 + s} ${by + 14}`} stroke="#4A4540" strokeWidth={3} fill="none" strokeDasharray={60} strokeDashoffset={60 * (1 - crack)} strokeLinecap="round" />
      {/* kabuk atma: köşe parçası dışarı ayrılır */}
      <g transform={`translate(${16 * spall} ${-12 * spall}) rotate(${8 * spall} ${x0 + s} ${y0})`} opacity={1 - 0.15 * spall}>
        <path d={`M${bx + 22} ${y0} L${x0 + s} ${y0} L${x0 + s} ${by + 14} L${bx + 28} ${by + 8} L${bx + 18} ${by - 26} Z`} fill="#B9B4AA" opacity={spall > 0 ? 1 : 0} />
      </g>
      {/* donatılar */}
      {bars.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={13} fill={i === 1 ? `rgb(${90 + 70 * rust},${100 - 20 * rust},${110 - 60 * rust})` : '#5E6670'} />
          <circle cx={x - 4} cy={y - 4} r={4} fill="#fff" opacity={0.25} />
        </g>
      ))}
      {lab(0, x0 + s + 8, y0 - 46, moist, 'end')}
      {lab(1, bx - 40, by + 58, rust, 'end')}
      {lab(2, x0 + s + 4, by + 52, crack, 'end')}
      {lab(3, x0 + s - 6, y0 + s + 40, spall, 'end')}
    </g>
  );
};

const ShortColumn: React.FC<{p: number; ink: string; labels?: string[]}> = ({p, ink, labels}) => {
  // kolon (ortada) iki kiriş arasında; solda yarım duvar + üstünde bant pencere → serbest boy kısalır
  const top = 30;
  const bot = 320;
  const cx = 150;
  const wallTop = top + 22 + (bot - top - 22) * 0.38;
  const wall = smooth(clamp(p / 0.4));
  const dimShort = smooth(clamp((p - 0.45) / 0.3));
  const xcr = smooth(clamp((p - 0.85) / 0.15));
  const wy = bot - (bot - wallTop) * wall;
  const dimTop = top + 22;
  const dimBot = bot - (bot - wallTop) * dimShort;
  return (
    <g>
      <rect x={0} y={top} width={270} height={22} rx={4} fill={ACC} />
      <rect x={0} y={bot} width={270} height={12} rx={4} fill={ink} opacity={0.4} />
      {/* yarım duvar (tuğla) */}
      <g opacity={wall}>
        <rect x={20} y={wy} width={cx - 20 - 16} height={bot - wy} fill="#C8775A" />
        <rect x={cx + 16} y={wy} width={250 - cx - 16} height={bot - wy} fill="#C8775A" />
        {Array.from({length: 7}).map((_, r) => (
          <line key={r} x1={20} x2={250} y1={bot - 18 * (r + 1)} y2={bot - 18 * (r + 1)} stroke="#A85F45" strokeWidth={2} opacity={bot - 18 * (r + 1) > wy ? 1 : 0} />
        ))}
        {/* bant pencere */}
        <rect x={24} y={dimTop + 8} width={cx - 46} height={wallTop - dimTop - 16} rx={3} fill="#CFE3F0" opacity={0.85} />
        <rect x={cx + 22} y={dimTop + 8} width={250 - cx - 30} height={wallTop - dimTop - 16} rx={3} fill="#CFE3F0" opacity={0.85} />
      </g>
      {/* kolon */}
      <rect x={cx - 16} y={top + 22} width={32} height={bot - top - 22} fill="#E9E4DA" />
      <rect x={cx - 16} y={top + 22} width={8} height={bot - top - 22} fill="#CFC8BB" />
      <rect x={cx - 16} y={dimTop} width={32} height={(dimBot - dimTop) * dimShort} fill={ACC} opacity={0.3 * dimShort} />
      {/* ince X çatlak (yalnız kısa bölümde, sakin) */}
      <g stroke={ACC} strokeWidth={2.5} opacity={0.9 * xcr} strokeLinecap="round">
        <line x1={cx - 10} y1={dimTop + 10} x2={cx + 10} y2={wallTop - 10} />
        <line x1={cx + 10} y1={dimTop + 10} x2={cx - 10} y2={wallTop - 10} />
      </g>
      {/* serbest boy ölçü çizgisi */}
      <g stroke={ink} strokeWidth={3} strokeLinecap="round">
        <line x1={cx + 52} y1={dimTop} x2={cx + 52} y2={dimBot} />
        <line x1={cx + 44} y1={dimTop} x2={cx + 60} y2={dimTop} />
        <line x1={cx + 44} y1={dimBot} x2={cx + 60} y2={dimBot} />
      </g>
      {labels?.[0] && (
        <text x={cx + 66} y={(dimTop + dimBot) / 2 + 8} fontSize={22} fontWeight={800} fill={ink} fontFamily={theme.font}>
          {labels[0]}
        </text>
      )}
    </g>
  );
};

const CrackTypes: React.FC<{p: number; f: number; ink: string; labels?: string[]}> = ({p, f, ink, labels}) => {
  const a = smooth(clamp(p / 0.4));
  const b = smooth(clamp((p - 0.45) / 0.4));
  const pulse = 0.7 + 0.3 * Math.sin(f * 0.15);
  return (
    <g>
      {/* sol: dolgu duvar + kolon birleşimi, ince çizgi */}
      <rect x={0} y={20} width={124} height={250} rx={6} fill="#E3D2B3" />
      <rect x={96} y={20} width={28} height={250} fill="#CFC0A3" />
      <path d="M96 40 L95 90 L97 140 L95 200 L96 250" stroke="#7C6A50" strokeWidth={2.5} fill="none" strokeDasharray={240} strokeDashoffset={240 * (1 - a)} />
      <circle cx={96} cy={140} r={14} fill="none" stroke={theme.safe} strokeWidth={4} opacity={a} />
      {/* sağ: kolon üzerinde çatlak + büyüteç */}
      <rect x={150} y={20} width={120} height={250} rx={6} fill="#D9D3C7" />
      <rect x={186} y={20} width={48} height={250} fill="#C4BDB0" />
      <path d="M198 110 L210 130 L204 150 L218 172" stroke="#5A5248" strokeWidth={3} fill="none" strokeDasharray={90} strokeDashoffset={90 * (1 - b)} />
      <circle cx={208} cy={142} r={34} fill="none" stroke={ACC} strokeWidth={5} opacity={b * pulse} />
      <line x1={232} y1={166} x2={258} y2={194} stroke={ACC} strokeWidth={8} strokeLinecap="round" opacity={b} />
      {labels?.[0] && (
        <text x={62} y={302} fontSize={21} fontWeight={700} fill={ink} textAnchor="middle" opacity={a} fontFamily={theme.font}>
          {labels[0]}
        </text>
      )}
      {labels?.[1] && (
        <text x={210} y={302} fontSize={21} fontWeight={700} fill={ink} textAnchor="middle" opacity={b} fontFamily={theme.font}>
          {labels[1]}
        </text>
      )}
    </g>
  );
};

const TwoQuestions: React.FC<{p: number; f: number; ink: string; labels?: string[]}> = ({p, f, ink, labels}) => {
  const a = easeOutBack(clamp(p / 0.35));
  const b = easeOutBack(clamp((p - 0.4) / 0.35));
  const bld = (x: number) => (
    <g transform={`translate(${x} 70)`}>
      <rect x={0} y={0} width={90} height={170} rx={6} fill="#8FA3B8" />
      {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={14 + c * 38} y={16 + r * 38} width={24} height={22} rx={3} fill="#E8EEF4" />))}
    </g>
  );
  return (
    <g>
      <g opacity={clamp(a)} transform={`translate(0 ${(1 - clamp(a)) * 16})`}>
        {bld(10)}
        <path d="M44 120 L52 140 L46 160" stroke="#4A4540" strokeWidth={3} fill="none" />
        {/* geriye dönük ok: yaşanan */}
        <path d="M100 52 A44 44 0 1 0 28 44" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M28 44 l2 -16 m-2 16 l15 -4" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      <g opacity={clamp(b)} transform={`translate(0 ${(1 - clamp(b)) * 16})`}>
        {bld(160)}
        <circle cx={232} cy={190} r={26} fill="none" stroke={ACC} strokeWidth={6} />
        <line x1={250} y1={208} x2={266} y2={226} stroke={ACC} strokeWidth={8} strokeLinecap="round" />
        {/* ileriye ok: olası */}
        <path d={`M160 40 H ${236 + 4 * Math.sin(f * 0.12)}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${226 + 4 * Math.sin(f * 0.12)} 30 l12 10 l-12 10`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {labels?.[0] && (
        <text x={55} y={278} fontSize={21} fontWeight={700} fill={ink} textAnchor="middle" opacity={clamp(a)} fontFamily={theme.font}>
          {labels[0]}
        </text>
      )}
      {labels?.[1] && (
        <text x={205} y={278} fontSize={21} fontWeight={700} fill={ink} textAnchor="middle" opacity={clamp(b)} fontFamily={theme.font}>
          {labels[1]}
        </text>
      )}
    </g>
  );
};

const Diagram: React.FC<{d: BoardDiagram; p: number; f: number; ink: string}> = ({d, p, f, ink}) => {
  switch (d.name) {
    case 'frame':
      return <Frame3 p={p} ink={ink} />;
    case 'corrosion':
      return <Corrosion p={p} f={f} ink={ink} labels={d.labels} />;
    case 'short-column':
      return <ShortColumn p={p} ink={ink} labels={d.labels} />;
    case 'crack-types':
      return <CrackTypes p={p} f={f} ink={ink} labels={d.labels} />;
    case 'two-questions':
      return <TwoQuestions p={p} f={f} ink={ink} labels={d.labels} />;
  }
};

/** Tahta içeriği. f = sahne karesi; times = maddelerin/diyagramın açılış kareleri (sahne motoru hesaplar). */
/** big: dikey çıktıda tahta ekranda küçük kalır → yazılar büyür */
export const BoardView: React.FC<{c: BoardContent; f: number; times: BoardTimes; pointing?: boolean; big?: boolean}> = ({c, f, times, pointing = true, big = false}) => {
  const tone = c.tone ?? 'light';
  const ink = OFFICE.board.ink[tone];
  const soft = tone === 'light' ? 'rgba(30,50,71,0.62)' : 'rgba(244,241,234,0.7)';
  const layout = c.layout ?? 'bullets';
  const hasD = !!c.diagram;
  const dStart = times.diagram ?? 0;
  const dP = clamp((f - dStart) / 75);
  const dOn = smooth(clamp((f - dStart) / 10)) * (times.diagramUntil !== undefined ? 1 - smooth(clamp((f - times.diagramUntil) / 10)) : 1);
  const titleIn = easeOut(clamp((f + 6) / 14));
  const items = c.items ?? [];
  const x0 = hasD ? 330 : 40;
  const w = (hasD ? 790 : 780) - x0;
  const fs = (hasD ? 31 : items.length > 3 ? 33 : 37) + (big ? 5 : 0);
  const bottom = pointing ? 425 : 470;
  return (
    <g>
      <g opacity={titleIn} transform={`translate(${(1 - titleIn) * -20} 0)`}>
        <Html x={40} y={26} w={BW - 80} h={70}>
          <div style={{fontSize: big ? 52 : 46, fontWeight: 800, color: ink, letterSpacing: -0.5, lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{nb(c.title)}</div>
        </Html>
        <rect x={40} y={98} width={110 * titleIn} height={7} rx={3.5} fill={ACC} />
      </g>
      {hasD && (
        <g transform="translate(40 128) scale(0.98)" opacity={dOn}>
          <Diagram d={c.diagram!} p={dP} f={f} ink={ink} />
        </g>
      )}
      {layout === 'compare' ? (
        <g>
          {[c.left, c.right].map((col, k) => {
            if (!col) return null;
            const at = times.items[k] ?? 0;
            const a = easeOutBack(clamp((f - at) / 12));
            const color = k === 0 ? theme.safe : ACC;
            const cx = 40 + k * 380;
            return (
              <g key={k} opacity={clamp(a * 1.5)} transform={`translate(0 ${(1 - clamp(a)) * 20})`}>
                <rect x={cx} y={128} width={360} height={bottom - 128} rx={18} fill={tone === 'light' ? '#FFFFFF' : 'rgba(255,255,255,0.06)'} stroke={color} strokeWidth={3} />
                <rect x={cx} y={128} width={360} height={10} rx={5} fill={color} />
                <Html x={cx + 22} y={150} w={316} h={bottom - 166}>
                  <div style={{fontSize: 30, fontWeight: 800, color, marginBottom: 12, lineHeight: 1.1}}>{nb(col.title)}</div>
                  {col.items.map((it, i) => (
                    <div key={i} style={{fontSize: 25, color: ink, lineHeight: 1.25, marginBottom: 10, opacity: clamp((f - at - 10 - i * 14) / 10), textWrap: 'balance'} as React.CSSProperties}>
                      {nb(it)}
                    </div>
                  ))}
                </Html>
              </g>
            );
          })}
        </g>
      ) : (
        <Html x={x0} y={128} w={w} h={bottom - 128} style={{justifyContent: 'flex-start', gap: items.length > 3 ? 10 : 18}}>
          {items.map((it, i) => {
            const at = times.items[i] ?? 0;
            const a = clamp((f - at) / 12);
            const e = easeOutBack(a);
            const cur = (c.highlight ?? true) && times.current === i;
            const past = times.current > i;
            const mark =
              layout === 'steps' ? (
                <div style={{width: fs * 1.2, height: fs * 1.2, borderRadius: 999, background: cur ? ACC : TEAL, color: '#fff', fontWeight: 800, fontSize: fs * 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
              ) : layout === 'checklist' ? (
                <div style={{width: fs * 1.05, height: fs * 1.05, borderRadius: 8, border: `3px solid ${cur ? ACC : TEAL}`, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2}}>
                  <svg width={fs * 0.8} height={fs * 0.8} viewBox="0 0 24 24">
                    <path d="M4 12.5 L10 18 L20 6" stroke={cur ? ACC : TEAL} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - clamp((f - at - 8) / 10))} />
                  </svg>
                </div>
              ) : (
                <div style={{width: fs * 0.42, height: fs * 0.42, borderRadius: 5, background: cur ? ACC : TEAL, flexShrink: 0, marginTop: fs * 0.42}} />
              );
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 16,
                  alignItems: layout === 'bullets' ? 'flex-start' : 'center',
                  padding: '8px 14px',
                  margin: '0 -14px',
                  borderRadius: 22,
                  background: cur ? 'rgba(242,169,59,0.17)' : 'transparent',
                  boxShadow: cur ? 'inset 0 0 0 2px rgba(242,169,59,0.5)' : undefined,
                  opacity: clamp(a * 1.6) * (past ? 0.72 : 1),
                  transform: `translateX(${(1 - e) * -26}px)`,
                }}
              >
                {mark}
                <div>
                  <div style={{fontSize: fs, fontWeight: cur ? 800 : 650, color: ink, lineHeight: 1.2, textWrap: 'balance'} as React.CSSProperties}>{nb(it.text)}</div>
                  {it.sub && <div style={{fontSize: fs * 0.7, color: soft, lineHeight: 1.25, marginTop: 4}}>{nb(it.sub)}</div>}
                </div>
              </div>
            );
          })}
        </Html>
      )}
    </g>
  );
};
