// Nermin Teyze — geliştirme sayfası (contact sheet), kahraman görseli ve idle testi.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Expr, MouthShape} from '../characters/contracts';
import {Nermin, nerminAnchors, NERMIN_PALETTE} from '../characters/Nermin';
import type {NerminArms, NerminProps} from '../characters/Nermin';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.62)';
const ACCENT = '#F2A93B';
const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

type VB = [number, number, number, number];
const Cell: React.FC<{x: number; y: number; w: number; h: number; label: string; sub?: string; vb: VB; children: React.ReactNode}> = ({x, y, w, h, label, sub, vb, children}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={BG} opacity={0.55} />
    <svg x={x} y={y + 8} width={w} height={h - 70} viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet" overflow="hidden">
      {children}
    </svg>
    <text x={x + w / 2} y={y + h - 30} textAnchor="middle" fill={INK} fontFamily={FONT} fontSize={30} fontWeight={600}>
      {label}
    </text>
    {sub && (
      <text x={x + w / 2} y={y + h - 4} textAnchor="middle" fill={INK_SOFT} fontFamily={FONT} fontSize={20}>
        {sub}
      </text>
    )}
  </g>
);

const Row: React.FC<{y: number; h: number; title: string}> = ({y, h, title}) => (
  <g>
    <rect x={40} y={y} width={3520} height={h} rx={28} fill={PANEL} />
    <text x={80} y={y + 52} fill={ACCENT} fontFamily={FONT} fontSize={36} fontWeight={700}>
      {title}
    </text>
  </g>
);

const headVB = (p: NerminProps, w: number, h: number, dy: number): VB => {
  const a = nerminAnchors.head(p);
  return [a.x - w / 2, a.y - h / 2 + dy, w, h];
};

const EXPRS: [Expr, string][] = [
  ['neutral', 'Nötr'],
  ['happy', 'Mutlu'],
  ['sad', 'Üzgün'],
  ['surprised', 'Şaşkın'],
  ['tired', 'Yorgun'],
  ['teary', 'Gözü dolu'],
  ['laugh', 'Gülme'],
  ['worried', 'Endişeli'],
  ['thinking', 'Düşünceli'],
];
const MOUTHS: [MouthShape, string][] = [
  ['A', 'm · b · p'],
  ['B', 'hafif açık, dişler'],
  ['C', 'e · i'],
  ['D', 'a (çok açık)'],
  ['E', 'o'],
  ['F', 'u (büzük)'],
  ['G', 'f · v'],
  ['H', 'l (dil)'],
  ['X', 'dinlenme'],
];
const ARMS: [NerminArms, string, string][] = [
  ['rest', 'Dinlenme', 'rest'],
  ['point', 'İşaret etme', 'point'],
  ['wave', 'El sallama', 'wave'],
  ['explain', 'Anlatma', 'explain'],
  ['hands-mouth', 'Eller ağzında', 'hands-mouth · endişe/şaşkınlık'],
  ['prop', 'Gözlüğünü düzeltir', 'prop · imza objesi'],
  ['clasp', 'Eller kavuşmuş', "armsExt='clasp' · Nermin ek durumu"],
];

export const NerminSheet: React.FC = () => {
  const W = 3600;
  const r1 = 170;
  const r2 = r1 + 720;
  const r3 = r2 + 560;
  const r4 = r3 + 470;
  const r5 = r4 + 720;
  const cellsIn = (n: number, gap = 24) => {
    const w = (3520 - 60 - gap * (n - 1)) / n;
    return Array.from({length: n}, (_, i) => ({x: 70 + i * (w + gap), w}));
  };
  const pal = [
    ['Hırka (erik)', NERMIN_PALETTE.plum],
    ['Bluz', NERMIN_PALETTE.cream],
    ['Etek', NERMIN_PALETTE.skirt],
    ['Saç', NERMIN_PALETTE.hair],
    ['Ten', NERMIN_PALETTE.skin],
    ['Gözlük/zincir', NERMIN_PALETTE.gold],
    ['Ayakkabı', NERMIN_PALETTE.shoe],
  ];
  const c1 = cellsIn(4);
  const c2 = cellsIn(9, 16);
  const c4 = cellsIn(7, 20);
  const bustP = (expr: Expr, seed: number, mouth?: MouthShape): NerminProps => ({x: 0, y: 0, pose: 'bust', expr, seed, mouth});
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={W} height={3300} viewBox={`0 0 ${W} 3300`}>
        <rect width={W} height={3300} fill={BG} />
        <text x={70} y={92} fill={INK} fontFamily={FONT} fontSize={64} fontWeight={800}>
          Nermin Teyze
        </text>
        <text x={70} y={140} fill={INK_SOFT} fontFamily={FONT} fontSize={30}>
          Kat maliki · 64 · meraklı, sıcakkanlı, biraz endişeli — imza: gümüş topuz, zincirli yuvarlak gözlük, erik moru hırka
        </text>
        {pal.map(([n, c], i) => (
          <g key={n} transform={`translate(${2040 + i * 214} 50)`}>
            <rect width={60} height={60} rx={12} fill={c} />
            <text x={72} y={26} fill={INK} fontFamily={FONT} fontSize={20} fontWeight={600}>
              {n}
            </text>
            <text x={72} y={52} fill={INK_SOFT} fontFamily={FONT} fontSize={20}>
              {c.toLocaleUpperCase('tr-TR')}
            </text>
          </g>
        ))}

        {/* 1) Pozlar */}
        <Row y={r1} h={700} title="1 · Pozlar" />
        <Cell x={c1[0].x} y={r1 + 70} w={c1[0].w} h={610} label="Ayakta (3/4 ön)" sub="stand" vb={[-330, -850, 660, 880]}>
          <Nermin x={0} y={0} pose="stand" expr="happy" seed={3} />
        </Cell>
        <Cell x={c1[1].x} y={r1 + 70} w={c1[1].w} h={610} label="Arkadan" sub="stand-back · topuz, gözlük sapları, zincir" vb={[-330, -850, 660, 880]}>
          <Nermin x={0} y={0} pose="stand-back" seed={7} />
        </Cell>
        <Cell x={c1[2].x} y={r1 + 70} w={c1[2].w} h={610} label="Oturuyor" sub="sit · sandalye karakterin parçası" vb={[-330, -850, 660, 880]}>
          <Nermin x={0} y={0} pose="sit" expr="neutral" seed={11} />
        </Cell>
        <Cell x={c1[3].x} y={r1 + 70} w={c1[3].w} h={610} label="Yakın plan" sub="bust" vb={[-215, -415, 430, 440]}>
          <Nermin x={0} y={0} pose="bust" expr="neutral" seed={14} />
        </Cell>

        {/* 2) İfadeler */}
        <Row y={r2} h={540} title="2 · İfadeler (yakın plan)" />
        {EXPRS.map(([e, label], i) => (
          <Cell key={e} x={c2[i].x} y={r2 + 70} w={c2[i].w} h={450} label={label} sub={e} vb={headVB(bustP(e, 0), 262, 268, -22)}>
            <Nermin {...bustP(e, i + 1)} />
          </Cell>
        ))}

        {/* 3) Ağız şekilleri */}
        <Row y={r3} h={450} title="3 · Ağız şekilleri (dudak senkronu)" />
        {MOUTHS.map(([m, label], i) => (
          <Cell key={m} x={c2[i].x} y={r3 + 70} w={c2[i].w} h={360} label={m} sub={label} vb={headVB(bustP('neutral', 0), 150, 118, 24)}>
            <Nermin {...bustP('neutral', i + 20, m)} />
          </Cell>
        ))}

        {/* 4) Kollar */}
        <Row y={r4} h={700} title="4 · Kol durumları" />
        {ARMS.map(([a, label, sub], i) => (
          <Cell key={a} x={c4[i].x} y={r4 + 70} w={c4[i].w} h={610} label={label} sub={sub} vb={[-300, -870, 600, 900]}>
            <Nermin x={0} y={0} pose="stand" arms={a === 'clasp' ? undefined : a} armsExt={a === 'clasp' ? 'clasp' : undefined} expr={a === 'hands-mouth' ? 'worried' : a === 'wave' ? 'happy' : a === 'prop' ? 'thinking' : a === 'clasp' ? 'happy' : 'neutral'} seed={30 + i} />
          </Cell>
        ))}

        {/* 5) Ölçek */}
        <Row y={r5} h={610} title="5 · Ölçek kontrolü (scale = 1)" />
        <Cell x={70} y={r5 + 60} w={700} h={540} label="820 px cetvel" sub="ayakta boy ≈ 820 px" vb={[-480, -880, 860, 940]}>
          <Nermin x={0} y={0} pose="stand" seed={41} />
          <g>
            <path d="M -300 0 L -300 -820" stroke={ACCENT} strokeWidth={4} />
            {Array.from({length: 9}, (_, i) => (
              <g key={i}>
                <path d={`M -318 ${-i * 100} L -282 ${-i * 100}`} stroke={ACCENT} strokeWidth={3} />
                <text x={-330} y={-i * 100 + 9} textAnchor="end" fill={INK_SOFT} fontFamily={FONT} fontSize={26}>
                  {i * 100}
                </text>
              </g>
            ))}
            <path d="M -330 -820 L -150 -820" stroke={ACCENT} strokeWidth={3} strokeDasharray="10 8" />
            <text x={-290} y={-836} fill={ACCENT} fontFamily={FONT} fontSize={30} fontWeight={700}>
              820
            </text>
          </g>
        </Cell>
        <Cell x={800} y={r5 + 60} w={520} h={540} label="Dikey 1080×1920" sub="9:16 kadraj" vb={[-40, -40, 1160, 2000]}>
          <rect x={0} y={0} width={1080} height={1920} fill="#0B1624" stroke={INK_SOFT} strokeWidth={8} />
          <Nermin x={540} y={1720} pose="stand" seed={42} />
        </Cell>
        <Cell x={1350} y={r5 + 60} w={1240} h={540} label="Yatay 1920×1080" sub="16:9 kadraj · kesikli: dikey kırpma şeridi (x 656–1264)" vb={[-40, -40, 2000, 1160]}>
          <rect x={0} y={0} width={1920} height={1080} fill="#0B1624" stroke={INK_SOFT} strokeWidth={8} />
          <rect x={656} y={0} width={608} height={1080} fill="none" stroke={ACCENT} strokeWidth={4} strokeDasharray="18 14" opacity={0.7} />
          <Nermin x={960} y={1010} pose="stand" seed={43} />
        </Cell>
        <Cell x={2620} y={r5 + 60} w={910} h={540} label="Ters + soğuk ışık" sub="flip · rim {color:'#9CC8FF', side:'left'} · otururken eller ağzında" vb={[-760, -850, 1520, 880]}>
          <Nermin x={-330} y={0} pose="stand" flip arms="point" expr="surprised" rim={{color: '#9CC8FF', side: 'left'}} seed={44} />
          <Nermin x={330} y={0} pose="sit" arms="hands-mouth" expr="worried" seed={45} />
        </Cell>
      </svg>
    </AbsoluteFill>
  );
};

const Stage: React.FC<{children: React.ReactNode; caption?: boolean}> = ({children, caption = true}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width={1080} height={1350} viewBox="0 0 1080 1350">
      <defs>
        <radialGradient id="nmHeroGlow" cx="0.62" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#24406A" />
          <stop offset="0.55" stopColor="#15263D" />
          <stop offset="1" stopColor={BG} />
        </radialGradient>
        <radialGradient id="nmHeroWarm" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD08A" stopOpacity={0.22} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="nmFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13243A" stopOpacity={0} />
          <stop offset="1" stopColor="#0A1422" stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1350} fill="url(#nmHeroGlow)" />
      <circle cx={860} cy={260} r={420} fill="url(#nmHeroWarm)" />
      <rect y={1120} width={1080} height={230} fill="url(#nmFloor)" />
      {children}
      {caption && (
        <g>
          <text x={64} y={96} fill={INK} fontFamily={FONT} fontSize={52} fontWeight={800}>
            Nermin Teyze
          </text>
          <text x={64} y={140} fill={INK_SOFT} fontFamily={FONT} fontSize={28}>
            Kat maliki · Star İkiz eğitici animasyonlar
          </text>
        </g>
      )}
    </svg>
  </AbsoluteFill>
);

export const NerminHero: React.FC = () => (
  <Stage>
    <Nermin x={540} y={1270} scale={1.3} pose="stand" expr="happy" armsExt="clasp" headTilt={7} lean={2} lookX={-0.15} seed={3} />
  </Stage>
);

export const NerminIdle: React.FC = () => (
  <Stage caption={false}>
    <Nermin x={540} y={1270} scale={1.3} pose="stand" expr="neutral" seed={1.76} />
  </Stage>
);
