// Elif'in ofisi — geliştirme sayfası (contact sheet) + kahraman kareler.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CameraFrame, TimeOfDay} from '../../sets/contracts';
import {OFFICE, Office, officeViewBox} from '../../sets/Office';
import {Elif} from '../../characters/Elif';
import {Nermin} from '../../characters/Nermin';
import {Hasan} from '../../characters/Hasan';
import {Stari} from '../../characters/Stari';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.62)';
const ACCENT = '#F2A93B';
const LIME = '#CAF776';
const LILAC = '#DCB7FA';
const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

export const SHEET_W = 3600;
export const SHEET_H = 2880;

// ------------------------------------------------------------------ tahtaya örnek içerik (yerel koordinat 900×520)
export const KarotBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const ink = OFFICE.board.ink.light;
  const pulse = 0.6 + 0.4 * Math.sin(frame * 0.15);
  const steps = ['Kolondan karot alınır', 'Preste kırılır', 'Beton dayanımı bulunur'];
  return (
    <g fontFamily={FONT}>
      <text x={40} y={76} fontSize={46} fontWeight={800} fill={ink}>
        Karot Testi
      </text>
      <rect x={40} y={92} width={92} height={7} rx={3.5} fill={ACCENT} />
      {/* bina kesiti */}
      <g transform="translate(44 140)">
        <rect x={0} y={300} width={250} height={10} rx={3} fill="#8A97A6" />
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x={0} y={r * 100} width={250} height={14} rx={3} fill="#5C6E82" />
            {[0, 1, 2].map((c) => (
              <rect key={c} x={8 + c * 108} y={r * 100 + 14} width={18} height={86} fill={r === 2 && c === 1 ? ACCENT : '#7F8FA2'} />
            ))}
          </g>
        ))}
        <circle cx={125} cy={256} r={32} fill="none" stroke="#E5534B" strokeWidth={5} opacity={pulse} />
        <path d="M160 246 C196 222 214 218 236 218" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <path d="M228 208 L242 218 L228 228" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* karot */}
      <g transform="translate(316 312)">
        <rect x={-18} y={0} width={36} height={90} rx={4} fill="#ABA79F" />
        <rect x={-18} y={0} width={12} height={90} fill="#8F8B84" />
        <ellipse cx={0} cy={0} rx={18} ry={5} fill="#C9C3B8" />
        <ellipse cx={-4} cy={28} rx={6} ry={4} fill="#7A766F" />
        <ellipse cx={7} cy={52} rx={6} ry={4} fill="#8C877E" />
        <ellipse cx={-2} cy={74} rx={5} ry={3} fill="#B79E82" />
      </g>
      {/* adımlar */}
      {steps.map((s, i) => (
        <g key={i} transform={`translate(380 ${190 + i * 92})`}>
          <circle cx={20} cy={-9} r={20} fill={i === 0 ? ACCENT : '#23858B'} />
          <text x={20} y={0} fontSize={24} fontWeight={800} fill="#FFFFFF" textAnchor="middle">
            {i + 1}
          </text>
          <text x={52} y={0} fontSize={25} fontWeight={600} fill={ink}>
            {s}
          </text>
        </g>
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ sahne (set + karakterler)
type Cast = 'full' | 'hero' | 'none';
const Scene: React.FC<{time?: TimeOfDay; cast?: Cast; layers?: 'both' | 'back' | 'front'; board?: React.ReactNode; px?: number}> = ({time = 'day', cast = 'full', layers = 'both', board, px = 1}) => {
  const S = OFFICE.spots;
  const cs = OFFICE.characterScale;
  const rim = OFFICE.rim[time];
  return (
    <g>
      {layers !== 'front' && <Office layer="back" time={time} board={board} />}
      {cast !== 'none' && (
        <g>
          {cast === 'full' && <Hasan x={S.visitorStand.x} y={S.visitorStand.y} scale={cs} pose="stand" expr="happy" arms="rest" seed={12} rim={rim} />}
          <Nermin x={S.visitorChair.x} y={S.visitorChair.y} scale={cs} pose="sit" expr={cast === 'hero' ? 'surprised' : 'thinking'} lookX={0.7} lookY={-0.45} headTurn={0.75} seed={7} rim={rim} />
          {cast === 'full' && <Stari x={S.stariShelf.x} y={S.stariShelf.y} scale={S.stariShelf.scale} pose="sit" feel="merak" flip seed={3} rim={rim} />}
          <Elif x={S.elifBoard.x} y={S.elifBoard.y} scale={cs} pose="stand" arms="point" expr="happy" mouth={cast === 'hero' ? 'C' : undefined} flip seed={10} rim={rim} pxScale={px} />
        </g>
      )}
      {layers !== 'back' && <Office layer="front" time={time} />}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, children, size = 34, color = INK, weight = 700, anchor = 'start'}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor}>
    {children}
  </text>
);

const Tile: React.FC<{x: number; y: number; w: number; h: number; vb: string; title: string; sub?: string; children: React.ReactNode; checker?: boolean}> = ({x, y, w, h, vb, title, sub, children, checker}) => (
  <g>
    <Label x={x} y={y - 16} size={32}>
      {title}
      {sub && (
        <tspan fill={INK_SOFT} fontWeight={500} fontSize={26}>
          {'  ' + sub}
        </tspan>
      )}
    </Label>
    <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={10} fill="#0A1422" />
    {checker && <rect x={x} y={y} width={w} height={h} fill="url(#checker)" />}
    <svg x={x} y={y} width={w} height={h} viewBox={vb}>
      {children}
    </svg>
  </g>
);

const frameRect = (f: CameraFrame, o: 'vertical' | 'horizontal') => {
  const [x, y, w, h] = officeViewBox(f, o).split(' ').map(Number);
  return {x, y, w, h};
};

const FrameOutline: React.FC<{f: CameraFrame; o: 'vertical' | 'horizontal'; color: string; label: string; dash?: string; bottom?: boolean; dx?: number}> = ({f, o, color, label, dash = '28 16', bottom, dx = 0}) => {
  const r0 = frameRect(f, o);
  const r = r0;
  const ly = bottom ? r0.y + r0.h - 70 : Math.max(r0.y, 14);
  return (
    <g>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={color} strokeWidth={9} strokeDasharray={dash} />
      <rect x={r.x + 6 + dx} y={ly + 6} width={label.length * 26 + 30} height={58} rx={8} fill={color} />
      <text x={r.x + 20 + dx} y={ly + 48} fontFamily={FONT} fontSize={40} fontWeight={800} fill={BG}>
        {label}
      </text>
    </g>
  );
};

const SpotMark: React.FC<{x: number; y: number; label: string}> = ({x, y, label}) => (
  <g>
    <circle cx={x} cy={y} r={16} fill="none" stroke={LILAC} strokeWidth={6} />
    <path d={`M${x - 26} ${y} L${x + 26} ${y} M${x} ${y - 26} L${x} ${y + 26}`} stroke={LILAC} strokeWidth={4} />
    <text x={x + 24} y={y - 20} fontFamily={FONT} fontSize={36} fontWeight={700} fill={LILAC} stroke={BG} strokeWidth={8} paintOrder="stroke">
      {label}
    </text>
  </g>
);

export const OfficeSheet: React.FC = () => {
  const F = OFFICE.frames;
  const full = `0 0 ${OFFICE.size.w} ${OFFICE.size.h}`;
  const S = OFFICE.spots;
  // satır 1
  const A = {x: 40, y: 200, s: 1400};
  const T = 660;
  const tx = A.x + A.s + 50;
  const ty1 = 200;
  const ty2 = ty1 + T + 80;
  const cx = tx + 2 * T + 30 + 50;
  // satır 2
  const r2 = 1720;
  const vw = 430;
  const vh = (vw * 16) / 9;
  const hw = 960;
  const hh = 540;
  const hx = 40 + 3 * vw + 2 * 30 + 60;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={SHEET_W} height={SHEET_H} viewBox={`0 0 ${SHEET_W} ${SHEET_H}`}>
        <defs>
          <pattern id="checker" width={40} height={40} patternUnits="userSpaceOnUse">
            <rect width={40} height={40} fill="#1B2A40" />
            <rect width={20} height={20} fill="#243650" />
            <rect x={20} y={20} width={20} height={20} fill="#243650" />
          </pattern>
        </defs>
        <Label x={40} y={84} size={60} weight={800}>
          Elif'in Ofisi
          <tspan fill={ACCENT} fontSize={36} fontWeight={700}>
            {'   mekân geliştirme sayfası · 2400×2400 set · karakter ölçeği ' + OFFICE.characterScale}
          </tspan>
        </Label>
        <Label x={40} y={134} size={28} weight={500} color={INK_SOFT}>
          Kesik çizgiler: turuncu = 16:9 kadraj, yeşil = 9:16 kadraj · mor artı = ek durma noktaları · tahtada örnek içerik (board prop)
        </Label>

        {/* A: büyük gündüz + karakterler + kadraj çizgileri */}
        <Tile x={A.x} y={A.y} w={A.s} h={A.s} vb={full} title="Gündüz · karakterler yerlerinde" sub="Hasan, Nermin (otur), Stari (raf), Elif (tahta)">
          <Scene time="day" cast="full" board={<KarotBoard />} />
          <FrameOutline f={F.horizontal.wide} o="horizontal" color={ACCENT} label="16:9 geniş" />
          <FrameOutline f={F.horizontal.medium} o="horizontal" color={ACCENT} label="16:9 orta" dash="10 12" bottom dx={60} />
          <FrameOutline f={F.vertical.wide} o="vertical" color={LIME} label="9:16 geniş" dx={330} />
          <FrameOutline f={F.vertical.medium} o="vertical" color={LIME} label="9:16 orta" dash="10 12" bottom dx={20} />
          <SpotMark x={S.center.x} y={S.center.y} label="center" />
          <SpotMark x={S.elifDesk.x} y={S.elifDesk.y} label="elifDesk" />
          <SpotMark x={S.stariSill.x} y={S.stariSill.y} label="stariSill" />
        </Tile>

        {/* B: zamanlar */}
        <Tile x={tx} y={ty1} w={T} h={T} vb={full} title="Gündüz (ana)">
          <Scene time="day" cast="none" />
        </Tile>
        <Tile x={tx + T + 30} y={ty1} w={T} h={T} vb={full} title="Sabah">
          <Scene time="morning" cast="none" />
        </Tile>
        <Tile x={tx} y={ty2} w={T} h={T} vb={full} title="Akşam">
          <Scene time="evening" cast="none" />
        </Tile>
        <Tile x={tx + T + 30} y={ty2} w={T} h={T} vb={full} title="Gece">
          <Scene time="night" cast="none" />
        </Tile>

        {/* C: katmanlar */}
        <Tile x={cx} y={ty1} w={T} h={T} vb={full} title="Yalnız arka katman">
          <Scene time="day" cast="none" layers="back" />
        </Tile>
        <Tile x={cx} y={ty2} w={T} h={T} vb={full} title="Yalnız ön katman" sub="raf dudağı, hüzme, ön plan" checker>
          <Scene time="day" cast="none" layers="front" />
        </Tile>

        {/* satır 2: kırpmalar */}
        <Label x={40} y={r2 - 80} size={40} weight={800} color={ACCENT}>
          {'Kadrajlar (OFFICE.frames) — gerçek kırpmalar'.toLocaleUpperCase('tr-TR')}
        </Label>
        <Tile x={40} y={r2} w={vw} h={vh} vb={officeViewBox(F.vertical.medium, 'vertical')} title="9:16 orta">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
        <Tile x={40 + vw + 30} y={r2} w={vw} h={vh} vb={officeViewBox(F.vertical.board, 'vertical')} title="9:16 tahta">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
        <Tile x={40 + 2 * (vw + 30)} y={r2} w={vw} h={vh} vb={officeViewBox(F.vertical.visitor, 'vertical')} title="9:16 ziyaretçi">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
        <Tile x={hx} y={r2} w={hw} h={hh} vb={officeViewBox(F.horizontal.wide, 'horizontal')} title="16:9 geniş">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
        <Tile x={hx + hw + 40} y={r2} w={hw} h={hh} vb={officeViewBox(F.horizontal.medium, 'horizontal')} title="16:9 orta (iki kişi + tahta)">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
        <Tile x={hx} y={r2 + hh + 70} w={hw} h={hh} vb={officeViewBox(F.horizontal.board, 'horizontal')} title="16:9 tahta yakın">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
        <Tile x={hx + hw + 40} y={r2 + hh + 70} w={hw} h={hh} vb={officeViewBox(F.horizontal.shelf, 'horizontal')} title="16:9 raf yakın" sub="karot · tarayıcı · baret">
          <Scene time="day" cast="full" board={<KarotBoard />} />
        </Tile>
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ kahraman kareler
export const HERO_FRAME_H: CameraFrame = OFFICE.frames.horizontal.wide;
export const HERO_FRAME_V: CameraFrame = OFFICE.frames.vertical.medium;

/** `time` yalnız QC içindir (--props='{"time":"night"}'); teslim karesi gündüzdür. */
export const OfficeHero: React.FC<{time?: TimeOfDay}> = ({time = 'day'}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width="100%" height="100%" viewBox={officeViewBox(HERO_FRAME_H, 'horizontal')}>
      <Scene time={time} cast="hero" board={<KarotBoard />} px={HERO_FRAME_H.zoom} />
    </svg>
  </AbsoluteFill>
);

export const OfficeHero9x16: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width="100%" height="100%" viewBox={officeViewBox(HERO_FRAME_V, 'vertical')}>
      <Scene time="day" cast="hero" board={<KarotBoard />} px={HERO_FRAME_V.zoom} />
    </svg>
  </AbsoluteFill>
);
