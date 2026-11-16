// Apartman girişi — geliştirme sayfası (contact sheet) ve kahraman kareleri.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {CameraFrame, Spot, TimeOfDay} from '../../sets/contracts';
import {Entrance, ENTRANCE, entranceScaleAt, entranceViewBox, frameRect} from '../../sets/Entrance';
import {Nermin} from '../../characters/Nermin';
import {Hasan} from '../../characters/Hasan';
import {Elif} from '../../characters/Elif';
// Stari maskotu kadrodan çıkarıldı; eski çağrılar boş bileşene bağlandı.
const Stari = (_props: Record<string, unknown>) => null;
import {BUNDLED_FAMILY, ensureFonts} from '../../components/fonts';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.66)';
const ACCENT = '#F2A93B';
const H_COL = '#F2A93B'; // 16:9 çerçeve rengi
const V_COL = '#7FD1FF'; // 9:16 çerçeve rengi
const FONT = `"${BUNDLED_FAMILY}", Inter, system-ui, sans-serif`;

export const SHEET_W = 3600;
export const SHEET_H = 2800;

const S = ENTRANCE.spots;
type FgPreset = keyof typeof ENTRANCE.fgPresets;
type Cast = 'none' | 'talk' | 'all' | 'door' | 'layers' | 'stairs' | 'nermin';
type Layout = 'h' | 'v';

type RimDef = {color: string; side: 'left' | 'right'; lightColor?: string};
const rimFor = (time: TimeOfDay, key: string) => {
  const t = (ENTRANCE.rim as Record<string, Record<string, RimDef>>)[time];
  const r = t[key] ?? t.default;
  return {color: r.color, side: r.side};
};

/** Katman testinde Elif: ön plandaki bulanık yaprağın arkasında (ayak bilekleri yaprakla örtülür) */
const ELIF_FG = {x: 430, y: 2080, scale: +entranceScaleAt(2080).toFixed(3)};

/** Bir kadroda zemine düşen gölgeleri alacak spotlar (arka katmana verilir) */
const castSpots = (cast: Cast, layout: Layout): (string | Spot)[] => {
  const talk = layout === 'v' ? ['nerminV', 'hasanV'] : ['nermin', 'hasan'];
  switch (cast) {
    case 'talk':
      return talk;
    case 'all':
      return [...talk, 'elifDoor', 'stariBoard'];
    case 'door':
      return [layout === 'v' ? 'nerminDoorV' : talk[0], 'elifDoor'];
    case 'layers':
      return ['hasanStairs', ELIF_FG];
    case 'stairs':
      return ['hasanStairs'];
    case 'nermin':
      return [talk[0]];
    default:
      return [];
  }
};

/** Karakterleri spotlarına yerleştirir (sahne koordinatında) */
const Characters: React.FC<{time: TimeOfDay; cast: Cast; acting?: boolean; layout?: Layout}> = ({time, cast, acting, layout = 'h'}) => {
  if (cast === 'none') return null;
  const nk = layout === 'v' ? (cast === 'door' ? 'nerminDoorV' : 'nerminV') : 'nermin';
  const hk = layout === 'v' ? 'hasanV' : 'hasan';
  const n = S[nk];
  const h = S[hk];
  const hs = S.hasanStairs;
  const showN = cast === 'talk' || cast === 'all' || cast === 'door' || cast === 'nermin';
  const showH = cast === 'talk' || cast === 'all';
  return (
    <g>
      {(cast === 'all' || cast === 'door') && (
        <Elif x={S.elifDoor.x} y={S.elifDoor.y} scale={S.elifDoor.scale} pose="stand" expr="happy" arms="wave" seed={4} rim={rimFor(time, 'elifDoor')} />
      )}
      {cast === 'all' && <Stari x={S.stariBoard.x} y={S.stariBoard.y} scale={S.stariBoard.scale} pose="stand" expr="thinking" seed={2} flip />}
      {(cast === 'layers' || cast === 'stairs') && (
        <Hasan x={hs.x} y={hs.y} scale={hs.scale} pose="stand" flip expr="happy" arms="wave" lookX={0.4} seed={9} rim={rimFor(time, 'hasanStairs')} />
      )}
      {cast === 'layers' && <Elif x={ELIF_FG.x} y={ELIF_FG.y} scale={ELIF_FG.scale} pose="stand" expr="happy" arms="prop" seed={4} rim={rimFor(time, 'elifHall')} />}
      {showN && (
        <Nermin
          x={n.x}
          y={n.y}
          scale={n.scale}
          pose="stand"
          expr={acting ? 'worried' : 'neutral'}
          arms={acting ? 'hands-mouth' : 'rest'}
          armsExt={acting ? undefined : 'clasp'}
          flip={n.facing === 'left'}
          lookX={n.facing === 'left' ? -0.6 : 0.6}
          lookY={acting ? -0.2 : 0}
          headTilt={acting ? 4 : 0}
          seed={3}
          rim={rimFor(time, nk)}
        />
      )}
      {showH && (
        <Hasan
          x={h.x}
          y={h.y}
          scale={h.scale}
          pose="stand"
          flip
          expr={acting ? 'neutral' : 'happy'}
          // dikeyde Hasan panoya yakın: işaret eden kol boş yuvayı kapatırdı → avuçlar yukarı anlatım
          arms={acting ? (layout === 'v' ? 'explain' : 'point') : 'rest'}
          mouth={acting ? 'C' : undefined}
          lookX={0.5}
          seed={9}
          rim={rimFor(time, hk)}
        />
      )}
    </g>
  );
};

/** Set + karakter + isteğe bağlı çerçeve çizimi, verilen viewBox'ta */
const SetView: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  vb: string;
  time: TimeOfDay;
  layers?: 'back' | 'both';
  cast?: Cast;
  layout?: Layout;
  acting?: boolean;
  frames?: boolean;
  highlight?: number;
  doorOpen?: number;
  railFront?: boolean;
  crack?: number;
  fg?: FgPreset;
  children?: React.ReactNode;
}> = ({x, y, w, h, vb, time, layers = 'both', cast = 'none', layout = 'h', acting, frames, highlight = 0, doorOpen = 0, railFront = false, crack = 0, fg = 'wide', children}) => (
  <svg x={x} y={y} width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" overflow="hidden">
    <rect x={-500} y={-500} width={3400} height={3400} fill={BG} />
    <Entrance layer="back" time={time} seed={1} noticeHighlight={highlight} doorOpen={doorOpen} railFront={railFront} crack={crack} shadows={castSpots(cast, layout)} />
    <Characters time={time} cast={cast} acting={acting} layout={layout} />
    {layers === 'both' && <Entrance layer="front" time={time} seed={1} railFront={railFront} fgPreset={fg} />}
    {frames && <FrameOutlines />}
    {children}
  </svg>
);

const FrameOutlines: React.FC = () => {
  const items: {f: CameraFrame; label: string; col: string; ow: number; oh: number}[] = [];
  const hz = ENTRANCE.frames.horizontal;
  const vt = ENTRANCE.frames.vertical;
  items.push({f: hz.wide, label: '16:9 geniş', col: H_COL, ow: 1920, oh: 1080});
  items.push({f: hz.twoShot, label: '16:9 ikili', col: H_COL, ow: 1920, oh: 1080});
  items.push({f: hz.boardClose, label: '16:9 pano yakın', col: H_COL, ow: 1920, oh: 1080});
  items.push({f: vt.wide, label: '9:16 geniş', col: V_COL, ow: 1080, oh: 1920});
  items.push({f: vt.twoShot, label: '9:16 ikili', col: V_COL, ow: 1080, oh: 1920});
  items.push({f: vt.boardClose, label: '9:16 pano yakın', col: V_COL, ow: 1080, oh: 1920});
  return (
    <g>
      {items.map((it, i) => {
        const r = frameRect(it.f, it.ow, it.oh);
        const off = it.col === V_COL ? 60 : 0;
        return (
          <g key={i}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={it.col} strokeWidth={7} strokeDasharray={it.col === V_COL ? '28 16' : undefined} opacity={0.95} />
            <rect x={r.x + 8} y={r.y + 8 + off} width={it.label.length * 26 + 30} height={52} rx={8} fill="rgba(14,27,44,0.82)" />
            <text x={r.x + 22} y={r.y + 46 + off} fill={it.col} fontFamily={FONT} fontSize={38} fontWeight={700}>
              {it.label}
            </text>
          </g>
        );
      })}
      {/* spot işaretleri */}
      {Object.entries(ENTRANCE.spots).map(([k, s], i) => (
        <g key={k}>
          <ellipse cx={s.x} cy={s.y} rx={34} ry={10} fill="none" stroke="#CAF776" strokeWidth={5} />
          <line x1={s.x} x2={s.x} y1={s.y - 24} y2={s.y + 24} stroke="#CAF776" strokeWidth={4} />
          <text x={s.x + 40} y={s.y + 44 + (i % 2) * 34} fill="#CAF776" fontFamily={FONT} fontSize={30} fontWeight={700} stroke="#0E1B2C" strokeWidth={6} paintOrder="stroke">
            {k}
          </text>
        </g>
      ))}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; t: string; sub?: string; size?: number}> = ({x, y, t, sub, size = 34}) => (
  <g>
    <text x={x} y={y} fill={INK} fontFamily={FONT} fontSize={size} fontWeight={700}>
      {t}
    </text>
    {sub && (
      <text x={x} y={y + size * 0.95} fill={INK_SOFT} fontFamily={FONT} fontSize={size * 0.66}>
        {sub}
      </text>
    )}
  </g>
);

const Card: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => <rect x={x} y={y} width={w} height={h} rx={22} fill={PANEL} />;

/** 9:16 kırpmada Reels/TikTok arayüz alanı: sağ %12 (beğeni/yorum düğmeleri) + alt %20 (altyazı/açıklama) */
const SafeZone: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g pointerEvents="none">
    <rect x={x + w * 0.88} y={y} width={w * 0.12} height={h * 0.8} fill="#FF5A6A" opacity={0.2} />
    <rect x={x} y={y + h * 0.8} width={w} height={h * 0.2} fill="#FF5A6A" opacity={0.2} />
    <line x1={x + w * 0.88} x2={x + w * 0.88} y1={y} y2={y + h * 0.8} stroke="#FF8A96" strokeWidth={2} strokeDasharray="8 6" />
    <line x1={x} x2={x + w} y1={y + h * 0.8} y2={y + h * 0.8} stroke="#FF8A96" strokeWidth={2} strokeDasharray="8 6" />
    <text x={x + 8} y={y + h - 12} fill="#FFD7DC" fontFamily={FONT} fontSize={17} fontWeight={700}>
      UI güvenli alanı dışı
    </text>
  </g>
);

export const EntranceSheet: React.FC = () => {
  ensureFonts();
  const hz = ENTRANCE.frames.horizontal;
  const vt = ENTRANCE.frames.vertical;
  // 1. sıra: 5 küçük pano (zaman + katman)
  const aW = 690;
  const aH = 600;
  const aY = 160;
  const aX = (i: number) => 40 + i * (aW + 17.5);
  const fullA = '-200 0 2800 2435'; // tüm set, panonun en-boy oranında
  // 2. sıra
  const bY = aY + aH + 110;
  const bH = 960;
  const castW = 3520 - bH - 30;
  // 3. sıra (iki satır 16:9 + üç 9:16)
  const cY = bY + bH + 100;
  const cW = 550;
  const cH = 309;
  const rowGap = cH + 86;
  const vH = 680;
  const vW = 382;
  const crackFrame: CameraFrame = {x: 1300, y: 1010, zoom: 2.2};
  const layerFrame: CameraFrame = {x: 1230, y: 1600, zoom: 0.9};
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={SHEET_W} height={SHEET_H} viewBox={`0 0 ${SHEET_W} ${SHEET_H}`}>
        <text x={40} y={84} fill={INK} fontFamily={FONT} fontSize={64} fontWeight={800}>
          Apartman girişi / merdiven boşluğu
        </text>
        <text x={1240} y={84} fill={INK_SOFT} fontFamily={FONT} fontSize={34}>
          set 2400×2400 · characterScale {ENTRANCE.characterScale} · floorY {ENTRANCE.floorY} · ufuk {ENTRANCE.horizon} · zamanlar: sabah, akşam
        </text>
        <rect x={40} y={106} width={120} height={10} rx={5} fill={ACCENT} />

        {/* 1. sıra: zamanlar ve katmanlar */}
        {[
          {t: 'Sabah — tam set', s: 'pencereden altın hüzme, toz', time: 'morning' as TimeOfDay, layers: 'both' as const},
          {t: 'Akşam — tam set', s: 'lamba ışık havuzu, mavi sokak camı, neon düğme', time: 'evening' as TimeOfDay, layers: 'both' as const},
          {t: 'Yalnız arka katman', s: "layer='back'", time: 'morning' as TimeOfDay, layers: 'back' as const},
          {t: 'Arka + ön katman', s: 'back + front (hüzme, ön plan)', time: 'morning' as TimeOfDay, layers: 'both' as const},
          {t: 'Arka + karakter + ön (akşam)', s: 'ön katman karakterleri de lamba ışığına çeker', time: 'evening' as TimeOfDay, layers: 'both' as const, cast: 'talk' as Cast},
        ].map((c, i) => (
          <g key={i}>
            <Card x={aX(i) - 8} y={aY - 8} w={aW + 16} h={aH + 96} />
            <SetView x={aX(i)} y={aY} w={aW} h={aH} vb={fullA} time={c.time} layers={c.layers} cast={c.cast ?? 'none'} />
            <Label x={aX(i) + 6} y={aY + aH + 42} t={c.t} sub={c.s} size={30} />
          </g>
        ))}

        {/* 2. sıra: kamera çerçeveleri (tüm set) + karakterler spotlarında */}
        <Card x={30} y={bY - 10} w={bH + 20} h={bH + 90} />
        <SetView x={40} y={bY} w={bH} h={bH} vb="-60 -60 2520 2520" time="morning" cast="talk" frames />
        <Label x={50} y={bY + bH + 44} t="Kamera çerçeveleri ve spotlar" sub="turuncu: 16:9 · mavi kesikli: 9:16 · yeşil: ENTRANCE.spots" size={30} />
        <Card x={bH + 70} y={bY - 10} w={castW + 20} h={bH + 90} />
        <SetView x={bH + 80} y={bY} w={castW} h={bH} vb={`-120 ${1960 - (2620 * bH) / castW} 2620 ${(2620 * bH) / castW}`} time="morning" cast="all" />
        <Label
          x={bH + 90}
          y={bY + bH + 44}
          t="Ölçek kontrolü — Elif kapıda (elifDoor), Nermin ve Hasan konuşma spotlarında, Stari panonun üstünde"
          sub={`kapı 2,15 m ≈ 733 px (duvar) · ölçek y'ye göre entranceScaleAt(y) · Elif ${S.elifDoor.scale}, Nermin/Hasan ${S.nermin.scale} · yön gölgeleri: ENTRANCE.shadowFor (sabah sola uzar)`}
          size={30}
        />

        {/* 3. sıra: kırpmalar */}
        <Card x={30} y={cY - 10} w={SHEET_W - 60} h={SHEET_H - cY - 10} />
        {[
          {f: hz.wide, t: '16:9 geniş', time: 'morning' as TimeOfDay, cast: 'talk' as Cast},
          {f: hz.twoShot, t: '16:9 ikili (akşam)', time: 'evening' as TimeOfDay, acting: true, cast: 'talk' as Cast, fg: 'twoShot16' as FgPreset},
          {f: hz.boardClose, t: '16:9 pano yakın · vurgu (akşam)', time: 'evening' as TimeOfDay, hl: 1, cast: 'none' as Cast},
          {f: hz.doorArrival, t: '16:9 kapıda karşılama (akşam)', time: 'evening' as TimeOfDay, door: 0.85, cast: 'door' as Cast},
          {f: layerFrame, t: 'Katman testi — korkuluk ve ön plan önünde', sub: 'railFront: Hasan korkuluk arkasında · Elif bulanık yaprağın arkasında', time: 'morning' as TimeOfDay, cast: 'layers' as Cast, rail: true},
          {f: crackFrame, t: 'Çatlak (crack=1) + sayaç panosu', sub: 'ENTRANCE.crack · ENTRANCE.meterBox · rutubet izi', time: 'morning' as TimeOfDay, cast: 'none' as Cast, crack: 1},
          {f: hz.stairs, t: '16:9 merdiven (akşam)', sub: 'hasanStairs (k 0.91) + railFront + basamak gölgesi', time: 'evening' as TimeOfDay, cast: 'stairs' as Cast, rail: true},
          {f: hz.nerminMedium, t: '16:9 Nermin yakın (akşam)', time: 'evening' as TimeOfDay, acting: true, cast: 'nermin' as Cast},
        ].map((c, i) => {
          const x0 = 50 + (i % 4) * (cW + 18);
          const y0 = cY + 10 + Math.floor(i / 4) * rowGap;
          return (
            <g key={i}>
              <SetView
                x={x0}
                y={y0}
                w={cW}
                h={cH}
                vb={entranceViewBox(c.f, 1920, 1080)}
                time={c.time}
                cast={c.cast}
                acting={c.acting}
                highlight={c.hl ?? 0}
                doorOpen={c.door ?? 0}
                railFront={c.rail ?? false}
                crack={c.crack ?? 0}
                fg={c.fg ?? 'wide'}
              />
              <rect x={x0} y={y0} width={cW} height={cH} fill="none" stroke={H_COL} strokeWidth={4} />
              <Label x={x0 + 4} y={y0 + cH + 34} t={c.t} sub={c.sub ?? `x ${c.f.x} · y ${c.f.y} · zoom ${c.f.zoom}`} size={25} />
            </g>
          );
        })}
        {[
          {f: vt.wide, t: '9:16 geniş', time: 'morning' as TimeOfDay, hl: 0, acting: false, cast: 'talk' as Cast},
          {f: vt.twoShot, t: '9:16 ikili (nerminV/hasanV)', time: 'morning' as TimeOfDay, hl: 0, acting: true, cast: 'talk' as Cast, fg: 'twoShot9' as FgPreset, door: 0},
          {f: vt.doorArrival, t: '9:16 kapıda karşılama (akşam)', time: 'evening' as TimeOfDay, hl: 0, acting: false, cast: 'door' as Cast, fg: 'wide' as FgPreset, door: 0.85},
        ].map((c, i) => {
          const x0 = 50 + 4 * (cW + 18) + 14 + i * (vW + 18);
          return (
            <g key={i}>
              <SetView
                x={x0}
                y={cY + 10}
                w={vW}
                h={vH}
                vb={entranceViewBox(c.f, 1080, 1920)}
                time={c.time}
                cast={c.cast}
                layout="v"
                acting={c.acting}
                highlight={c.hl}
                fg={c.fg ?? 'wide'}
                doorOpen={c.door ?? 0}
              />
              <SafeZone x={x0} y={cY + 10} w={vW} h={vH} />
              <rect x={x0} y={cY + 10} width={vW} height={vH} fill="none" stroke={V_COL} strokeWidth={4} />
              <Label x={x0 + 4} y={cY + vH + 46} t={c.t} sub={`x ${c.f.x} · y ${c.f.y} · zoom ${c.f.zoom}`} size={24} />
            </g>
          );
        })}
        <text x={50 + 4 * (cW + 18) + 14} y={cY + vH + 120} fill={INK_SOFT} fontFamily={FONT} fontSize={22}>
          Kritik obje: İLAN PANOSU ve boş yuva (ENTRANCE.noticeSlot) iki karakterin arasında, yüzlerin dışında.
        </text>
        <text x={50 + 4 * (cW + 18) + 14} y={cY + vH + 150} fill={INK_SOFT} fontFamily={FONT} fontSize={22}>
          Kırmızı bant: 9:16 arayüz alanı (sağ %12, alt %20). Dikey: nerminV / hasanV · kapıda nerminDoorV.
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** Film katmanı (rehber §9: grain + vinyet, en üstte bir kez) */
const FilmLayer: React.FC<{w: number; h: number}> = ({w, h}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    <defs>
      <filter id="heroGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <radialGradient id="heroVig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.6" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.35} />
      </radialGradient>
    </defs>
    <rect width={w} height={h} filter="url(#heroGrain)" opacity={0.05} />
    <rect width={w} height={h} fill="url(#heroVig)" />
  </svg>
);

const HeroScene: React.FC<{f: CameraFrame; w: number; h: number; time?: TimeOfDay; layout?: Layout; fg: FgPreset}> = ({f, w, h, time = 'morning', layout = 'h', fg}) => {
  ensureFonts();
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={w} height={h} viewBox={entranceViewBox(f, w, h)}>
        <Entrance layer="back" time={time} seed={1} shadows={castSpots('talk', layout)} />
        <Characters time={time} cast="talk" acting layout={layout} />
        <Entrance layer="front" time={time} seed={1} fgPreset={fg} />
      </svg>
      <FilmLayer w={w} h={h} />
    </AbsoluteFill>
  );
};

/** Kahraman kareleri; --props='{"time":"evening"}' ile akşam sürümü de alınabilir */
export const EntranceHero: React.FC<{time?: TimeOfDay}> = ({time = 'morning'}) => (
  <HeroScene f={ENTRANCE.frames.horizontal.twoShot} w={1920} h={1080} fg="twoShot16" time={time} />
);
export const EntranceHero9x16: React.FC<{time?: TimeOfDay}> = ({time = 'morning'}) => (
  <HeroScene f={ENTRANCE.frames.vertical.twoShot} w={1080} h={1920} layout="v" fg="twoShot9" time={time} />
);
