// Bodrum / otopark seti — geliştirme sayfası (contact sheet) + kahraman kareleri.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {CameraFrame, TimeOfDay} from '../../sets/contracts';
import {Basement, BASEMENT, basementViewBox, type BasementProps} from '../../sets/Basement';
import {Elif, elifAnchors} from '../../characters/Elif';
import {Hasan} from '../../characters/Hasan';
import {Nermin} from '../../characters/Nermin';
// Stari maskotu kadrodan çıkarıldı; eski çağrılar boş bileşene bağlandı.
const Stari = (_props: Record<string, unknown>) => null;

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const MUTED = '#9FB0C4';
const ACCENT = '#F2A93B';
const FONT = 'Inter, "Inter Display", "DejaVu Sans", sans-serif';
const up = (t: string) => t.toLocaleUpperCase('tr-TR');
const S = BASEMENT.spots;

export const SHEET_W = 3600;
export const SHEET_H = 2800;

type Cast = 'none' | 'inspect' | 'layer' | 'all';

/** Elif'in fener tuttuğu el (ekranda kolona yakın olan) */
const elifProps = {x: S.elifInspect.x, y: S.elifInspect.y, scale: S.elifInspect.scale, pose: 'stand' as const, arms: 'point' as const, expr: 'thinking' as const, flip: true, lookX: 0.7, lookY: 0.05, seed: 0.31};
const torchFrom = (frame: number) => {
  const h = elifAnchors.hands(elifProps, frame);
  return h.left.x < h.right.x ? h.left : h.right;
};

/** Karakterleri sahne noktalarına yerleştirir (back ile front arası). */
const Actors: React.FC<{cast: Cast; frame: number; pxScale?: number}> = ({cast, frame, pxScale = 1}) => {
  if (cast === 'none') return null;
  const shadow = (x: number, y: number, s: number) => (
    <g>
      <ellipse cx={x - 150 * s} cy={y + 4} rx={260 * s} ry={22 * s} fill="#05080F" opacity={0.28} />
      <ellipse cx={x} cy={y + 2} rx={120 * s} ry={14 * s} fill="#05080F" opacity={0.42} />
    </g>
  );
  return (
    <g>
      {cast === 'all' || cast === 'layer' ? (
        <>
          {shadow(S.nermin.x, S.nermin.y, S.nermin.scale)}
          <Nermin x={S.nermin.x} y={S.nermin.y} scale={S.nermin.scale} pose="stand" flip expr="worried" arms="hands-mouth" lookX={0.6} seed={5} />
        </>
      ) : null}
      {shadow(S.hasan.x, S.hasan.y, S.hasan.scale)}
      <Hasan x={S.hasan.x} y={S.hasan.y} scale={S.hasan.scale} pose="stand" flip expr="worried" arms="rest" lookX={0.8} lookY={0.1} seed={9} groundShadow={false} />
      {shadow(S.elifInspect.x, S.elifInspect.y, S.elifInspect.scale)}
      <Elif {...elifProps} pxScale={pxScale * S.elifInspect.scale} />
      {cast === 'all' ? (
        <>
          {shadow(S.stari.x, S.stari.y, S.stari.scale * 0.5)}
          <Stari x={S.stari.x} y={S.stari.y} scale={S.stari.scale} pose="stand" flip expr="worried" seed={2} />
        </>
      ) : null}
    </g>
  );
};

/** Set + karakterler, set koordinatında (viewBox ile kırpılır). */
const Scene: React.FC<{p: Partial<BasementProps>; cast: Cast; frontOn?: boolean; pxScale?: number}> = ({p, cast, frontOn = true, pxScale}) => {
  const frame = useCurrentFrame();
  const from = cast !== 'none' ? torchFrom(frame) : undefined;
  return (
    <g>
      <Basement layer="back" {...p} inspectFrom={p.inspectFrom ?? from} />
      <Actors cast={cast} frame={frame} pxScale={pxScale} />
      {frontOn ? <Basement layer="front" {...p} inspectFrom={p.inspectFrom ?? from} /> : null}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; t: string; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; weight?: number}> = ({x, y, t, size = 30, color = INK, anchor = 'start', weight = 600}) => (
  <text x={x} y={y} fill={color} fontFamily={FONT} fontSize={size} fontWeight={weight} textAnchor={anchor}>
    {t}
  </text>
);

/** Set'in bir bölgesini bir panele çizer. */
const View: React.FC<{x: number; y: number; w: number; h: number; vb: string; title: string; note?: string; children: React.ReactNode}> = ({x, y, w, h, vb, title, note, children}) => (
  <g>
    <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={14} fill={PANEL} />
    <svg x={x} y={y} width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
    <Label x={x} y={y + h + 40} t={title} size={30} weight={700} />
    {note ? <Label x={x + w} y={y + h + 40} t={note} size={22} color={MUTED} anchor="end" weight={500} /> : null}
  </g>
);

const FrameOutlines: React.FC = () => {
  const draw = (fr: CameraFrame, ow: number, oh: number, col: string, name: string, dash?: string) => {
    const w = ow / fr.zoom;
    const h = oh / fr.zoom;
    return (
      <g key={name + ow}>
        <rect x={fr.x - w / 2} y={fr.y - h / 2} width={w} height={h} fill="none" stroke={col} strokeWidth={8} strokeDasharray={dash} />
        <text x={fr.x - w / 2 + 14} y={fr.y - h / 2 + 50} fill={col} fontFamily={FONT} fontSize={42} fontWeight={800}>
          {name}
        </text>
      </g>
    );
  };
  const H = BASEMENT.frames.horizontal;
  const V = BASEMENT.frames.vertical;
  return (
    <g>
      {draw(H.wide, 1920, 1080, ACCENT, '16:9 geniş')}
      {draw(H.twoShot, 1920, 1080, '#F7D58A', '16:9 ikili')}
      {draw(H.closeUp, 1920, 1080, '#E5534B', '16:9 yakın')}
      {draw(V.wide, 1080, 1920, '#CAF776', '9:16 geniş', '30 16')}
      {draw(V.twoShot, 1080, 1920, '#DCB7FA', '9:16 ikili', '30 16')}
      {draw(V.group, 1080, 1920, '#7FD3F7', '9:16 grup', '12 12')}
      {/* dikey güvenli şerit (16:9 genişte orta şerit) */}
    </g>
  );
};

const TIMES: {t: TimeOfDay; label: string}[] = [
  {t: 'night', label: 'Gece (ana) — floresan + sıcak lamba'},
  {t: 'evening', label: 'Akşam — bant pencereden kızıl ışık'},
  {t: 'morning', label: 'Sabah — pencereden altın hüzme'},
  {t: 'day', label: 'Gündüz — serin gün ışığı'},
];
const FULL_VB = '-100 -100 2600 2600';

export const BasementSheet: React.FC = () => {
  const H = BASEMENT.frames.horizontal;
  const V = BASEMENT.frames.vertical;
  const hero: Partial<BasementProps> = {time: 'night', damage: 0.9, inspect: 0.8};
  const crops: {fr: CameraFrame; t: string; p?: Partial<BasementProps>; cast?: Cast}[] = [
    {fr: H.wide, t: '16:9 geniş'},
    {fr: H.twoShot, t: '16:9 ikili'},
    {fr: H.closeUp, t: '16:9 yakın: kabuk atma', cast: 'none', p: {time: 'night', damage: 1, inspect: 1, inspectFrom: {x: 1150, y: 1560}, inspectTorch: false}},
    {fr: H.beamCloseUp, t: '16:9 yakın: kiriş', cast: 'none', p: {time: 'night', damage: 1}},
  ];
  const vcrops: {fr: CameraFrame; t: string; p?: Partial<BasementProps>; cast?: Cast}[] = [
    {fr: V.wide, t: '9:16 geniş', cast: 'all'},
    {fr: V.twoShot, t: '9:16 ikili'},
    {fr: V.group, t: '9:16 grup', cast: 'all'},
    {fr: V.inspect, t: '9:16 inceleme'},
    {fr: V.closeUp, t: '9:16 yakın', cast: 'none', p: {time: 'night', damage: 1, inspect: 1, inspectFrom: {x: 1150, y: 1560}, inspectTorch: false}},
  ];
  const dmgSteps = [0, 0.3, 0.55, 0.8, 1];
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={SHEET_W} height={SHEET_H} viewBox={`0 0 ${SHEET_W} ${SHEET_H}`}>
        <Label x={40} y={62} t={up('Bodrum / otopark')} size={48} color={ACCENT} weight={800} />
        <Label x={640} y={62} t="Set 4 · donatı korozyonu bölümü · 2400×2400 sahne, tek nokta perspektif · karakter ölçeği 0.66 (Z=5 m)" size={28} color={MUTED} weight={500} />

        {/* 1. satır: zamanlar */}
        {TIMES.map((tm, i) => (
          <View key={tm.t} x={40 + i * 890} y={100} w={850} h={850} vb={FULL_VB} title={tm.label}>
            <Scene p={{time: tm.t, damage: 0.35}} cast="none" />
          </View>
        ))}

        {/* 2. satır */}
        <View x={40} y={1030} w={850} h={850} vb={FULL_VB} title="Karakterler noktalarında + kadrajlar" note={`fener eli ${Math.round(torchFrom(20).x)},${Math.round(torchFrom(20).y)}`}>
          <Scene p={hero} cast="all" pxScale={0.33} />
          <FrameOutlines />
        </View>
        <View x={930} y={1030} w={850} h={850} vb={FULL_VB} title="Yalnız arka katman (back)" note="kahraman kolon ön katmanda">
          <Scene p={{time: 'night', damage: 0.9}} cast="none" frontOn={false} />
        </View>
        <View x={1820} y={1030} w={850} h={850} vb={FULL_VB} title="Arka + karakter + ön katman (front)" note="kolon önde">
          <Scene p={{time: 'night', damage: 0.9}} cast="layer" />
        </View>
        {/* hasar ilerleyişi */}
        <rect x={2704} y={1024} width={862} height={862} rx={14} fill={PANEL} />
        <Label x={2720} y={1066} t="Hasar ilerleyişi (damage)" size={30} weight={700} />
        {dmgSteps.map((dv, i) => {
          const w = 160;
          const vb = basementViewBox({x: 600, y: 1440, zoom: 1}, 300, 640);
          return (
            <g key={dv}>
              <svg x={2720 + i * 168} y={1090} width={w} height={340} viewBox={vb} preserveAspectRatio="xMidYMid slice">
                <Basement layer="back" time="night" damage={dv} heroColumnLayer="back" />
              </svg>
              <Label x={2720 + i * 168 + w / 2} y={1462} t={dv.toFixed(2)} size={24} anchor="middle" color={MUTED} />
            </g>
          );
        })}
        {[0, 0.5, 0.8, 1].map((dv, i) => {
          const vb = basementViewBox(H.beamCloseUp, 1920, 1080);
          return (
            <g key={'b' + dv}>
              <svg x={2720 + i * 210} y={1490} width={200} height={112} viewBox={vb} preserveAspectRatio="xMidYMid slice">
                <Basement layer="back" time="night" damage={dv} heroColumnLayer="back" />
              </svg>
              <Label x={2720 + i * 210 + 100} y={1630} t={'kiriş ' + dv.toFixed(1)} size={22} anchor="middle" color={MUTED} />
            </g>
          );
        })}
        {[0, 0.5, 1].map((iv, i) => {
          const vb = basementViewBox(H.inspect, 1920, 1080);
          return (
            <g key={'i' + iv}>
              <svg x={2720 + i * 280} y={1660} width={268} height={151} viewBox={vb} preserveAspectRatio="xMidYMid slice">
                <Scene p={{time: 'night', damage: 0.85, inspect: iv}} cast="inspect" />
              </svg>
              <Label x={2720 + i * 280 + 134} y={1840} t={'fener (inspect) ' + iv.toFixed(1)} size={22} anchor="middle" color={MUTED} />
            </g>
          );
        })}

        {/* 3. satır: kırpmalar */}
        {crops.map((c, i) => {
          const w = 720;
          const h = 405;
          const x = 40 + (i % 2) * 760;
          const y = 1950 + Math.floor(i / 2) * 425;
          return (
            <g key={c.t}>
              <View x={x} y={y} w={w} h={h} vb={basementViewBox(c.fr, 1920, 1080)} title="">
                <Scene p={c.p ?? hero} cast={c.cast ?? 'inspect'} pxScale={c.fr.zoom * 0.375} />
              </View>
              <rect x={x} y={y + h - 46} width={380} height={46} fill={BG} opacity={0.78} />
              <Label x={x + 14} y={y + h - 13} t={c.t} size={26} weight={700} />
            </g>
          );
        })}
        {vcrops.map((c, i) => {
          const w = 380;
          const h = 676;
          const x = 1580 + i * 402;
          const y = 1960;
          return (
            <View key={c.t} x={x} y={y} w={w} h={h} vb={basementViewBox(c.fr, 1080, 1920)} title={c.t}>
              <Scene p={c.p ?? hero} cast={c.cast ?? 'inspect'} pxScale={c.fr.zoom * 0.4} />
            </View>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Film katmanı: vinyet + çok hafif grain (yalnız teslim karelerinde, en üstte bir kez). */
const Film: React.FC<{w: number; h: number}> = ({w, h}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id="bsVig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.6" stopColor="#05080F" stopOpacity={0} />
        <stop offset="1" stopColor="#05080F" stopOpacity={0.45} />
      </radialGradient>
      <filter id="bsGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={8} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1 0" />
      </filter>
    </defs>
    <rect width={w} height={h} fill="url(#bsVig)" />
    <rect width={w} height={h} filter="url(#bsGrain)" opacity={0.045} />
  </svg>
);

const HERO_P: Partial<BasementProps> = {time: 'night', damage: 0.88, inspect: 0.75};

export const BasementHero: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width={1920} height={1080} viewBox={basementViewBox(BASEMENT.frames.horizontal.twoShot, 1920, 1080)}>
      <Scene p={HERO_P} cast="inspect" pxScale={BASEMENT.frames.horizontal.twoShot.zoom} />
    </svg>
    <Film w={1920} h={1080} />
  </AbsoluteFill>
);

export const BasementHero9x16: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width={1080} height={1920} viewBox={basementViewBox(BASEMENT.frames.vertical.inspect, 1080, 1920)}>
      <Scene p={HERO_P} cast="inspect" pxScale={BASEMENT.frames.vertical.inspect.zoom} />
    </svg>
    <Film w={1080} h={1920} />
  </AbsoluteFill>
);
