// Elif'in ofisi — geliştirme sayfası (contact sheet) + kahraman kareler.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CameraFrame, TimeOfDay} from '../../sets/contracts';
import {OFFICE, Office, officeViewBox} from '../../sets/Office';
import type {OfficeSpotName} from '../../sets/Office';
import {Elif} from '../../characters/Elif';
import {Nermin} from '../../characters/Nermin';
import {Hasan} from '../../characters/Hasan';
// Stari maskotu kadrodan çıkarıldı; eski çağrılar boş bileşene bağlandı.
const Stari = (_props: Record<string, unknown>) => null;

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
      <g transform="translate(44 128) scale(0.8)">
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
      <g transform="translate(270 290)">
        <rect x={-18} y={0} width={36} height={90} rx={4} fill="#ABA79F" />
        <rect x={-18} y={0} width={12} height={90} fill="#8F8B84" />
        <ellipse cx={0} cy={0} rx={18} ry={5} fill="#C9C3B8" />
        <ellipse cx={-4} cy={28} rx={6} ry={4} fill="#7A766F" />
        <ellipse cx={7} cy={52} rx={6} ry={4} fill="#8C877E" />
        <ellipse cx={-2} cy={74} rx={5} ry={3} fill="#B79E82" />
      </g>
      {/* adımlar: satır merkezleri y 210 / 320 / 440. 3. adım vurgulu; Elif'in parmak ucu (OFFICE.board.pointAt) hapın sağ ucuna düşer */}
      <rect x={312} y={412} width={352} height={56} rx={28} fill={ACCENT} opacity={0.16 + 0.06 * pulse} />
      <rect x={312} y={412} width={352} height={56} rx={28} fill="none" stroke={ACCENT} strokeWidth={3} opacity={0.55} />
      {steps.map((s, i) => {
        const hi = i === 2;
        return (
          <g key={i} transform={`translate(316 ${[210, 320, 440][i]})`}>
            <circle cx={22} cy={0} r={20} fill={hi ? ACCENT : '#23858B'} />
            <text x={22} y={9} fontSize={24} fontWeight={800} fill="#FFFFFF" textAnchor="middle">
              {i + 1}
            </text>
            <text x={52} y={8.5} fontSize={23} fontWeight={hi ? 800 : 600} fill={ink}>
              {s}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ sahne (set + karakterler)
/** Kadroya göre yerleşim:
 *  full   = Hasan (visitorStandBeside), Nermin (visitorChair), Stari (raf), Elif (tahta) — ikili ziyaretçi düzeni
 *  hero   = Nermin (sandalye) + Elif (tahta) — 16:9 kahraman
 *  vert   = Nermin (visitorChairV, kameraya yakın) + Elif (tahta) + Stari (tahtanın üstünde) — 9:16 düzeni
 *  desk   = Elif masa önünde (elifDesk) + Stari pencerede (stariSill)
 *  atDesk = Elif masanın arkasında (deskInFront + elifAtDesk) + Stari pencerede
 *  stari  = yalnız Stari rafta (obje insert'leri) */
export type Cast = 'full' | 'hero' | 'vert' | 'desk' | 'atDesk' | 'stari' | 'none';
const OCC: Record<Cast, OfficeSpotName[]> = {
  full: ['visitorStandBeside', 'visitorChair', 'elifBoard'],
  hero: ['visitorChair', 'elifBoard'],
  vert: ['visitorChairV', 'elifBoard'],
  desk: ['elifDesk'],
  atDesk: ['elifAtDesk'],
  stari: [],
  none: [],
};
const Scene: React.FC<{time?: TimeOfDay; cast?: Cast; layers?: 'both' | 'back' | 'front'; board?: React.ReactNode; px?: number}> = ({time = 'day', cast = 'full', layers = 'both', board, px = 1}) => {
  const S = OFFICE.spots;
  const rim = OFFICE.rim[time];
  const deskInFront = cast === 'atDesk';
  const occupied = OCC[cast];
  return (
    <g>
      {layers !== 'front' && <Office layer="back" time={time} board={board} deskInFront={deskInFront} occupied={occupied} />}
      {cast !== 'none' && (
        <g>
          {cast === 'full' && <Hasan x={S.visitorStandBeside.x} y={S.visitorStandBeside.y} scale={S.visitorStandBeside.scale} pose="stand" expr="happy" arms="rest" seed={12} rim={rim} />}
          {(cast === 'full' || cast === 'hero') && (
            <Nermin x={S.visitorChair.x} y={S.visitorChair.y} scale={S.visitorChair.scale} pose="sit" expr={cast === 'hero' ? 'surprised' : 'thinking'} lookX={0.7} lookY={-0.45} headTurn={0.75} seed={7} rim={rim} />
          )}
          {cast === 'vert' && (
            <Nermin x={S.visitorChairV.x} y={S.visitorChairV.y} scale={S.visitorChairV.scale} pose="sit" expr="surprised" lookX={0.55} lookY={-0.7} headTurn={0.8} seed={7} rim={rim} />
          )}
          {cast === 'vert' && <Stari x={S.stariBoardTop.x} y={S.stariBoardTop.y} scale={S.stariBoardTop.scale} pose="sit" feel="merak" lookX={-0.5} lookY={0.8} seed={3} rim={rim} />}
          {(cast === 'full' || cast === 'stari') && <Stari x={S.stariShelf.x} y={S.stariShelf.y} scale={S.stariShelf.scale} pose="sit" feel="merak" flip seed={3} rim={rim} />}
          {(cast === 'desk' || cast === 'atDesk') && <Stari x={S.stariSill.x} y={S.stariSill.y} scale={S.stariSill.scale} pose="sit" feel="merak" seed={3} rim={rim} />}
          {(cast === 'full' || cast === 'hero' || cast === 'vert') && (
            <Elif x={S.elifBoard.x} y={S.elifBoard.y} scale={S.elifBoard.scale} pose="stand" arms="point" expr="happy" mouth={cast === 'full' ? undefined : 'C'} flip seed={10} rim={rim} pxScale={px} />
          )}
          {cast === 'desk' && <Elif x={S.elifDesk.x} y={S.elifDesk.y} scale={S.elifDesk.scale} pose="stand" arms="rest" expr="happy" lookX={0.6} lookY={-0.2} seed={10} rim={rim} pxScale={px} />}
          {cast === 'atDesk' && <Elif x={S.elifAtDesk.x} y={S.elifAtDesk.y} scale={S.elifAtDesk.scale} pose="stand" arms="rest" expr="thinking" flip lookX={-0.3} lookY={0.6} seed={10} rim={rim} pxScale={px} />}
        </g>
      )}
      {layers !== 'back' && <Office layer="front" time={time} deskInFront={deskInFront} />}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, children, size = 34, color = INK, weight = 700, anchor = 'start'}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor}>
    {children}
  </text>
);

const Tile: React.FC<{x: number; y: number; w: number; h: number; vb: string; title: string; sub?: string; children: React.ReactNode; checker?: boolean; size?: number}> = ({x, y, w, h, vb, title, sub, children, checker, size = 32}) => (
  <g>
    <Label x={x} y={y - 14} size={size}>
      {title}
      {sub && (
        <tspan fill={INK_SOFT} fontWeight={500} fontSize={size * 0.8}>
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

const FrameOutline: React.FC<{f: CameraFrame; o: 'vertical' | 'horizontal'; color: string; label: string; dash?: string; bottom?: boolean; dx?: number; light?: boolean}> = ({f, o, color, label, dash = '28 16', bottom, dx = 0, light}) => {
  const r = frameRect(f, o);
  const ly = bottom ? r.y + r.h - 70 : Math.max(r.y, 14);
  const fs = light ? 30 : 40;
  return (
    <g opacity={light ? 0.75 : 1}>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={color} strokeWidth={light ? 5 : 9} strokeDasharray={light ? '8 14' : dash} />
      <rect x={r.x + 6 + dx} y={ly + 6} width={label.length * fs * 0.62 + 24} height={fs + 16} rx={8} fill={color} />
      <text x={r.x + 18 + dx} y={ly + fs + 8} fontFamily={FONT} fontSize={fs} fontWeight={800} fill={BG}>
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

const TR: Record<string, string> = {wide: 'geniş', medium: 'orta', board: 'tahta', elif: 'Elif', visitor: 'ziyaretçi', shelf: 'raf', desk: 'masa'};
const V_CAST: Record<string, Cast> = {wide: 'vert', medium: 'vert', board: 'vert', elif: 'vert', visitor: 'full', shelf: 'stari', desk: 'desk'};
const H_CAST: Record<string, Cast> = {wide: 'hero', medium: 'hero', board: 'hero', visitor: 'full', shelf: 'stari', desk: 'desk'};
const CAST_TR: Record<Cast, string> = {full: 'tam kadro', hero: 'Nermin + Elif', vert: '9:16 düzeni', desk: 'Elif masada + Stari pencerede', atDesk: 'masanın arkası', stari: 'yalnız obje + Stari', none: 'boş'};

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
  // satır 2: bütün kadrajlar
  const r2 = 1730;
  const vw = 236;
  const vh = (vw * 16) / 9;
  const vgap = 34;
  const hx0 = 40 + 7 * (vw + vgap) + 30;
  const hw = 480;
  const hh = 270;
  const hgap = 36;
  // satır 3: ek düzenler
  const r3 = r2 + vh + 110;
  const ew = 600;
  const eh = 338;
  const r4 = r2 + 2 * (hh + 70) + 50;
  const nw = 700;
  const nh = (nw * 9) / 16;
  const vEntries = Object.entries(F.vertical);
  const hEntries = Object.entries(F.horizontal);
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
            {'   mekân geliştirme sayfası · 2400×2400 set · karakter ölçeği ' + OFFICE.characterScale + ' (derinliğe göre spot.scale)'}
          </tspan>
        </Label>
        <Label x={40} y={134} size={28} weight={500} color={INK_SOFT}>
          Kesik çizgiler: turuncu = 16:9 kadraj, yeşil = 9:16 kadraj (kalın = geniş/orta, ince = diğerleri) · mor artı = ek durma noktaları · tahtada örnek içerik (board prop)
        </Label>

        {/* A: büyük gündüz + karakterler + bütün kadraj çizgileri */}
        <Tile x={A.x} y={A.y} w={A.s} h={A.s} vb={full} title="Gündüz · karakterler yerlerinde" sub="Hasan (yanında ayakta), Nermin (otur), Stari (raf), Elif (tahta)">
          <Scene time="day" cast="full" board={<KarotBoard />} />
          {hEntries
            .filter(([k]) => k !== 'wide' && k !== 'medium')
            .map(([k, f]) => (
              <FrameOutline key={'h' + k} f={f} o="horizontal" color={ACCENT} label={'16:9 ' + TR[k]} light />
            ))}
          {vEntries
            .filter(([k]) => k !== 'wide' && k !== 'medium')
            .map(([k, f]) => (
              <FrameOutline key={'v' + k} f={f} o="vertical" color={LIME} label={'9:16 ' + TR[k]} light bottom />
            ))}
          <FrameOutline f={F.horizontal.wide} o="horizontal" color={ACCENT} label="16:9 geniş" />
          <FrameOutline f={F.horizontal.medium} o="horizontal" color={ACCENT} label="16:9 orta" dash="10 12" dx={400} />
          <FrameOutline f={F.vertical.wide} o="vertical" color={LIME} label="9:16 geniş" dx={520} />
          <FrameOutline f={F.vertical.medium} o="vertical" color={LIME} label="9:16 orta" dash="10 12" bottom dx={20} />
          <SpotMark x={S.center.x} y={S.center.y} label="center" />
          <SpotMark x={S.visitorStand.x} y={S.visitorStand.y + 60} label="visitorStand (tek)" />
          <SpotMark x={S.elifDesk.x} y={S.elifDesk.y} label="elifDesk" />
          <SpotMark x={S.elifAtDesk.x} y={S.elifAtDesk.y} label="elifAtDesk" />
          <SpotMark x={S.visitorChairV.x} y={S.visitorChairV.y} label="visitorChairV (9:16)" />
          <SpotMark x={S.stariSill.x} y={S.stariSill.y} label="stariSill" />
          <SpotMark x={S.stariBoardTop.x} y={S.stariBoardTop.y} label="stariBoardTop (9:16)" />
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
        <Tile x={cx} y={ty2} w={T} h={T} vb={full} title="Arka + ön katman" sub="ön: raf ön kenarı, hüzme, ön plan" >
          <Scene time="day" cast="none" layers="both" />
        </Tile>

        {/* satır 2: bütün kadrajlar, gerçek kırpmalar */}
        <Label x={40} y={r2 - 76} size={40} weight={800} color={ACCENT}>
          {'Kadrajlar (OFFICE.frames) — hepsi gerçek kırpma'.toLocaleUpperCase('tr-TR')}
        </Label>
        {vEntries.map(([k, f], i) => (
          <Tile key={'tv' + k} x={40 + i * (vw + vgap)} y={r2} w={vw} h={vh} vb={officeViewBox(f, 'vertical')} title={'9:16 ' + TR[k]} size={26}>
            <Scene time="day" cast={V_CAST[k]} board={<KarotBoard />} />
          </Tile>
        ))}
        {hEntries.map(([k, f], i) => (
          <Tile key={'th' + k} x={hx0 + (i % 3) * (hw + hgap)} y={r2 + Math.floor(i / 3) * (hh + 70)} w={hw} h={hh} vb={officeViewBox(f, 'horizontal')} title={'16:9 ' + TR[k]} sub={CAST_TR[H_CAST[k]]} size={26}>
            <Scene time="day" cast={H_CAST[k]} board={<KarotBoard />} />
          </Tile>
        ))}

        {/* satır 3: ek düzenler */}
        <Tile x={40} y={r3} w={ew} h={eh} vb={officeViewBox({x: 2060, y: 1180, zoom: 1.8}, 'horizontal')} title="Masanın arkası" sub="deskInFront + elifAtDesk" size={28}>
          <Scene time="day" cast="atDesk" />
        </Tile>
        <Tile x={40 + ew + 40} y={r3} w={ew} h={eh} vb={officeViewBox({x: 1960, y: 1170, zoom: 1.5}, 'horizontal')} title="Masa yanı + Stari pencerede" sub="elifDesk, stariSill" size={28}>
          <Scene time="day" cast="desk" />
        </Tile>
        <Tile x={40 + 2 * (ew + 40)} y={r3} w={ew} h={eh} vb={officeViewBox(F.horizontal.wide, 'horizontal')} title="Akşam · karakterlerle" size={28}>
          <Scene time="evening" cast="hero" board={<KarotBoard />} />
        </Tile>
        <Tile x={hx0} y={r4} w={nw} h={nh} vb={officeViewBox(F.horizontal.wide, 'horizontal')} title="Gece · karakterlerle" size={28}>
          <Scene time="night" cast="hero" board={<KarotBoard />} />
        </Tile>
        <Tile x={hx0 + nw + 40} y={r4} w={nw} h={nh} vb={officeViewBox({x: 1920, y: 1150, zoom: 1.4}, 'horizontal')} title="Gece · masanın arkası" size={28}>
          <Scene time="night" cast="atDesk" board={<KarotBoard />} />
        </Tile>
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ kahraman kareler
export const HERO_FRAME_H: CameraFrame = OFFICE.frames.horizontal.wide;
export const HERO_FRAME_V: CameraFrame = OFFICE.frames.vertical.medium;

/** `time`, `cast`, `vb` yalnız QC içindir (--props='{"time":"night","cast":"desk","vb":"1600 900 900 506"}'); teslim karesi gündüz + hero kadrosudur. */
export const OfficeHero: React.FC<{time?: TimeOfDay; cast?: Cast; vb?: string}> = ({time = 'day', cast = 'hero', vb}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width="100%" height="100%" viewBox={vb ?? officeViewBox(HERO_FRAME_H, 'horizontal')}>
      <Scene time={time} cast={cast} board={<KarotBoard />} px={HERO_FRAME_H.zoom} />
    </svg>
  </AbsoluteFill>
);

export const OfficeHero9x16: React.FC<{time?: TimeOfDay; cast?: Cast; vb?: string}> = ({time = 'day', cast = 'vert', vb}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width="100%" height="100%" viewBox={vb ?? officeViewBox(HERO_FRAME_V, 'vertical')}>
      <Scene time={time} cast={cast} board={<KarotBoard />} px={HERO_FRAME_V.zoom} />
    </svg>
  </AbsoluteFill>
);
