// Elif'in ofisi — mekân (set). Rehber bölüm 8-12, STYLE.md, sözleşme: ./contracts.ts
// Kullanım (tek bir <svg viewBox> içinde, set koordinatı 2400×2400):
//   <Office layer="back" time="day" board={<MyDiagram/>} />
//   <Elif {...OFFICE.spots.elifBoard} pose="stand" arms="point" flip scale={OFFICE.characterScale} />
//   <Office layer="front" time="day" />
// Kadraj: <svg viewBox={officeViewBox(OFFICE.frames.horizontal.wide, 'horizontal')}> (bkz. officeViewBox).
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {CameraFrame, SetConstants, SetProps, TimeOfDay} from './contracts';
import {seeded} from '../characters/shared';
import {hash01, makeGrade, mix, LOOKS} from './elif-ofis/look';
import type {Grade} from './elif-ofis/look';
import {CityView} from './elif-ofis/City';
import {BlueprintRoll, Binder, CoreSample, DeskLamp, FigPlant, HardHat, LAMP_HEAD, Laptop, Mug, RebarScanner, StandingRoll, WallAC, WallClock} from './elif-ofis/objects';

// ============================================================================ geometri (set koordinatı, taban 2400×2400)
const W = 2400;
const H = 2400;
const BLEED = 220; // kırpma/zoom/pan için taşkın çizim
const CEIL = 172; // tavan kornişinin üstü
const DADO = 1222; // lambri çıtası
const SKIRT = 1462; // süpürgelik üstü
const WALL_Y = 1500; // duvar-zemin çizgisi
const VP = {x: 1200, y: 1040}; // tek kaçış noktası (kamera göz hizası)
/** Arka duvar düzlemindeki bir noktayı k derinlik çarpanıyla öne taşı (k=1 duvar, k>1 kameraya yakın). */
const P = (x: number, y: number, k: number): [number, number] => [VP.x + (x - VP.x) * k, VP.y + (y - VP.y) * k];
const pt = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/** Zeminde y satırındaki k çarpanı */
const kAt = (y: number) => (y - VP.y) / (WALL_Y - VP.y);

const BOARD = {x: 790, y: 610, w: 820, h: 500};
const BEZEL = 22;
const WIN = {x: 1940, y: 520, w: 360, h: 680}; // duvardaki pencere boşluğu
const WIN_K = 0.96; // camın duvar içindeki derinliği
const SHELF_A = {x1: 290, x2: 730, y: 640};
const SHELF_B = {x1: 210, x2: 740, y: 880};
const SHELF_K = 1.1;
const DESK = {x1: 1760, x2: 2330, top: 1305, kb: 1.02, kf: 1.2};

const SHELF_B_FRONT_Y = P(0, SHELF_B.y, SHELF_K)[1];

/** Pafta tahtası (duvar ekranı / akıllı tahta) iç dikdörtgeni — `board` içeriği bu alana, YEREL koordinatla (0..w, 0..h) çizilir. */
export const OFFICE_BOARD = {
  ...BOARD,
  /** Yerel güvenli alan: sağdaki ~130 px'e Elif'in işaret eden eli girer (elifBoard noktasında). */
  safe: {x: 36, y: 32, w: 650, h: 436},
  surface: {light: '#F6F4EE', dark: '#132C42'},
  ink: {light: '#1E3247', dark: '#F4F1EA'},
} as const;

export type OfficeProps = SetProps & {
  /** Tahtanın içine (kırpılarak) çizilen içerik; koordinatlar tahtaya göre yerel: (0,0) sol üst, OFFICE.board.w × h. */
  board?: React.ReactNode;
  /** Tahta yüzeyi: 'light' (varsayılan, beyaz tahta) ya da 'dark' (lacivert ekran, seri zemini). */
  boardTone?: 'light' | 'dark';
  /** Ortam derecelendirme katmanı (ön katmanda karakterleri de akşam/gece tonuna çeker). Varsayılan: true. */
  ambient?: boolean;
};

// ============================================================================ sabitler (sahne kodu bunlarla yerleştirir)
export const OFFICE = {
  size: {w: W, h: H},
  bleed: BLEED,
  /** Ayakta duran karakterlerin ana zemin çizgisi */
  floorY: 1650,
  wallBaseY: WALL_Y,
  vanishingPoint: VP,
  /** Bu mekânda karakter ölçeği (scale=1 ≈ 820 px → 0.85 ≈ 697 px) */
  characterScale: 0.85,
  /** Zamana göre karakterlere verilecek kenar ışığı (anahtar ışık pencereden/sağdan) */
  rim: {
    morning: LOOKS.morning.rim,
    day: LOOKS.day.rim,
    evening: LOOKS.evening.rim,
    night: LOOKS.night.rim,
  } as Record<TimeOfDay, {color: string; side: 'left' | 'right'}>,
  spots: {
    /** Elif tahtanın sağında, tahtaya dönük işaret ediyor: <Elif pose="stand" arms="point" flip /> */
    elifBoard: {x: 1770, y: 1650, scale: 0.85, facing: 'left'},
    /** Tahtanın önü (tahta boşken / anlatıcı kameraya konuşurken; tahtayı kapatır) */
    center: {x: 1230, y: 1700, scale: 0.85, facing: 'right'},
    /** Pencere/masa yanı (dışarı bakma, masadan obje alma) */
    elifDesk: {x: 2080, y: 1660, scale: 0.85, facing: 'left'},
    /** Ziyaretçi sandalyesi — karakterin kendi `sit` pozu (sandalye karaktere ait); x,y sandalyenin zemin ortası */
    visitorChair: {x: 530, y: 1690, scale: 0.85, facing: 'right'},
    /** Ayakta ziyaretçi (Hasan Bey klasörüyle) — bitkinin önü, rafın altı */
    visitorStand: {x: 290, y: 1640, scale: 0.85, facing: 'right'},
    /** Stari rafta oturur (pose="sit", scale 0.35). Rafın ön dudağı ön katmandadır → Stari rafın "içine" oturur. */
    stariShelf: {x: 668, y: SHELF_B_FRONT_Y + 3, scale: 0.3, facing: 'left'},
    /** Stari pencere denizliğinde (şehir arkada) */
    stariSill: {x: 2190, y: 1206, scale: 0.3, facing: 'left'},
  },
  /** Kritik objeler (taban çapası x,y; dikdörtgenler sol-üst + w/h) */
  board: OFFICE_BOARD,
  window: {...WIN},
  shelf: {upper: SHELF_A, lower: {...SHELF_B, frontY: SHELF_B_FRONT_Y}},
  hardHat: {x: 312, y: SHELF_B_FRONT_Y + 3},
  coreSample: {x: 445, y: SHELF_B_FRONT_Y + 3},
  rebarScanner: {x: 560, y: SHELF_B_FRONT_Y + 3},
  desk: {topBack: P(DESK.x1, DESK.top, DESK.kb), topFront: P(DESK.x1, DESK.top, DESK.kf)},
  laptop: {x: P(1905, DESK.top, 1.1)[0], y: P(1905, DESK.top, 1.1)[1]},
  lamp: {x: P(2175, DESK.top, 1.08)[0], y: P(2175, DESK.top, 1.08)[1]},
  blueprintsDesk: {x: P(2015, DESK.top, 1.18)[0], y: P(2015, DESK.top, 1.18)[1]},
  blueprintBasket: {x: 810, y: 1520},
  plant: {x: 140, y: 1530},
  clock: {x: 1782, y: 420, r: 60},
  pinboard: {x: 1672, y: 596, w: 220, h: 196},
  frames: {
    // CameraFrame: (x,y) kadraj merkezi; görünen alan = (1080/zoom × 1920/zoom) dikeyde, (1920/zoom × 1080/zoom) yatayda.
    vertical: {
      wide: {x: 1250, y: 1150, zoom: 0.82}, // tahta + Elif + ziyaretçinin sağ yarısı (kuruluş)
      medium: {x: 1300, y: 1180, zoom: 0.86}, // Elif + tahta (anlatım; üstte/altta altyazı payı)
      board: {x: 1200, y: 880, zoom: 1.2}, // tahta yakın (diyagram okunur)
      elif: {x: 1700, y: 1200, zoom: 1.5}, // Elif yakın (tahtanın sağ kenarı + pano + pencere)
      visitor: {x: 520, y: 1250, zoom: 1.2}, // Nermin/Hasan + raf (Stari) tepki planı
      shelf: {x: 480, y: 790, zoom: 2.1}, // karot, tarayıcı, baret
      desk: {x: 2120, y: 1200, zoom: 1.5}, // masa, lamba, pencere
    },
    horizontal: {
      wide: {x: 1190, y: 1100, zoom: 0.86}, // bütün oda (kahraman kare)
      medium: {x: 1200, y: 1030, zoom: 1.0}, // iki kişi + tahta (ziyaretçi solda, Elif sağda)
      board: {x: 1290, y: 900, zoom: 1.45}, // tahta yakın + Elif'in başı/eli
      visitor: {x: 640, y: 1240, zoom: 1.6}, // ziyaretçi tepki planı
      shelf: {x: 480, y: 800, zoom: 2.4}, // raf objeleri yakın
      desk: {x: 2110, y: 1230, zoom: 1.9}, // masa / laptop / lamba / pencere
    },
  },
} satisfies SetConstants;

/** Kamera çerçevesini viewBox'a çevirir. 'vertical' = 1080×1920 çıktı, 'horizontal' = 1920×1080 çıktı (zoom=1 → 1 set px = 1 ekran px). */
export const officeViewBox = (f: CameraFrame, orientation: 'vertical' | 'horizontal') => {
  const ow = orientation === 'vertical' ? 1080 : 1920;
  const oh = orientation === 'vertical' ? 1920 : 1080;
  const w = ow / f.zoom;
  const h = oh / f.zoom;
  return `${f.x - w / 2} ${f.y - h / 2} ${w} ${h}`;
};

// ============================================================================ renk tabanları
const COL = {
  wall: '#E8DCC9',
  lower: '#8FA3B1',
  ceiling: '#DCD2C2',
  trim: '#F1ECE3',
  floor: '#B98A5E',
  rug: '#5E8A8C',
  rugBorder: '#E9DCC4',
  bezel: '#2E343D',
  frame: '#F2F0EC', // pencere doğraması
  oak: '#D2AB7E',
  steel: '#4A5260',
  laminate: '#EAE6DF',
  shelf: '#C99A68',
};

const useSid = () => 'of' + useId().replace(/[^a-zA-Z0-9]/g, '');

// ============================================================================ bileşen
export const Office: React.FC<OfficeProps> = (props) => {
  const {layer, time = 'day', width = W, height = H, glow = 1, focus = 0, seed = 0} = props;
  const frame = useCurrentFrame();
  const id = useSid();
  const g = makeGrade(time);
  const sx = width / W;
  const sy = height / H;
  const inner = layer === 'back' ? <Back {...props} g={g} id={id} frame={frame} glow={glow} seed={seed} /> : <Front {...props} g={g} id={id} frame={frame} glow={glow} seed={seed} />;
  const blur = layer === 'back' && focus > 0 ? focus * 9 : 0;
  return (
    <g transform={sx !== 1 || sy !== 1 ? `scale(${sx} ${sy})` : undefined}>
      {blur > 0 && (
        <defs>
          <filter id={id + 'focus'} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
      )}
      <g filter={blur > 0 ? `url(#${id}focus)` : undefined}>{inner}</g>
    </g>
  );
};

type LayerProps = OfficeProps & {g: Grade; id: string; frame: number; glow: number; seed: number};

// ---------------------------------------------------------------------------- ARKA KATMAN
const Back: React.FC<LayerProps> = (p) => {
  const {g, id, frame, glow, seed, time = 'day'} = p;
  const L = g.look;
  const X0 = -BLEED;
  const X1 = W + BLEED;
  const Y1 = H + BLEED;

  // --- zemin parke çizgileri (tek path)
  let planks = '';
  for (let xw = -560; xw <= 2960; xw += 64) {
    const a = P(xw, WALL_Y, 1);
    const b = P(xw, WALL_Y, kAt(Y1));
    planks += `M${pt(a)} L${pt(b)} `;
  }
  let joints = '';
  for (let i = 0, xw = -560; xw < 2960; xw += 64, i++) {
    for (let r = 0; r < 4; r++) {
      const k = 1.05 + (r * 0.55 + hash01(i, r) * 0.45) * (0.6 + r * 0.25);
      const a = P(xw, WALL_Y, k);
      const b = P(xw + 64, WALL_Y, k);
      joints += `M${pt(a)} L${pt(b)} `;
    }
  }

  // --- halı (perspektif yamuk)
  const rugK1 = kAt(1600);
  const rugK2 = kAt(1930);
  const rug = [P(560, WALL_Y, rugK1), P(1330, WALL_Y, rugK1), P(1330, WALL_Y, rugK2), P(560, WALL_Y, rugK2)];
  const rugIn = [P(600, WALL_Y, rugK1 + 0.06), P(1290, WALL_Y, rugK1 + 0.06), P(1290, WALL_Y, rugK2 - 0.08), P(600, WALL_Y, rugK2 - 0.08)];
  const poly = (ps: [number, number][]) => ps.map(pt).join(' ');

  // --- pencere geometrisi (girintili)
  const gl = {x1: WIN.x, y1: P(0, WIN.y, WIN_K)[1], x2: P(WIN.x + WIN.w, 0, WIN_K)[0], y2: P(0, WIN.y + WIN.h, WIN_K)[1]};
  const glass = {x: gl.x1 + 16, y: gl.y1 + 16, w: gl.x2 - gl.x1 - 32, h: gl.y2 - gl.y1 - 32};
  const midX = (gl.x1 + gl.x2) / 2;
  const transY = gl.y1 + 180;

  // --- masa
  const dTopB1 = P(DESK.x1, DESK.top, DESK.kb);
  const dTopB2 = P(DESK.x2, DESK.top, DESK.kb);
  const dTopF1 = P(DESK.x1, DESK.top, DESK.kf);
  const dTopF2 = P(DESK.x2, DESK.top, DESK.kf);
  const TH = 20; // tabla kalınlığı (duvar düzleminde)
  const dTopF1b = P(DESK.x1, DESK.top + TH, DESK.kf);
  const dTopF2b = P(DESK.x2, DESK.top + TH, DESK.kf);
  const dTopB1b = P(DESK.x1, DESK.top + TH, DESK.kb);
  const legF = [P(DESK.x1 + 10, DESK.top + TH, DESK.kf - 0.01), P(DESK.x1 + 26, DESK.top + TH, DESK.kf - 0.01), P(DESK.x1 + 26, WALL_Y, DESK.kf - 0.01), P(DESK.x1 + 10, WALL_Y, DESK.kf - 0.01)];
  const legB = [P(DESK.x1 + 10, DESK.top + TH, DESK.kb + 0.01), P(DESK.x1 + 24, DESK.top + TH, DESK.kb + 0.01), P(DESK.x1 + 24, WALL_Y, DESK.kb + 0.01), P(DESK.x1 + 10, WALL_Y, DESK.kb + 0.01)];
  const pedX = DESK.x2 - 170;
  const pedF = [P(pedX, DESK.top + TH, DESK.kf - 0.02), P(DESK.x2 - 6, DESK.top + TH, DESK.kf - 0.02), P(DESK.x2 - 6, WALL_Y, DESK.kf - 0.02), P(pedX, WALL_Y, DESK.kf - 0.02)];
  const pedS = [P(pedX, DESK.top + TH, DESK.kb + 0.01), P(pedX, DESK.top + TH, DESK.kf - 0.02), P(pedX, WALL_Y, DESK.kf - 0.02), P(pedX, WALL_Y, DESK.kb + 0.01)];
  const modesty = [P(DESK.x1 + 24, DESK.top + TH, DESK.kb + 0.02), P(pedX, DESK.top + TH, DESK.kb + 0.02), P(pedX, DESK.top + 150, DESK.kb + 0.02), P(DESK.x1 + 24, DESK.top + 150, DESK.kb + 0.02)];
  const deskShadow = [P(DESK.x1 - 30, WALL_Y, DESK.kb), P(DESK.x2, WALL_Y, DESK.kb), P(DESK.x2 - 40, WALL_Y, DESK.kf + 0.04), P(DESK.x1 - 90, WALL_Y, DESK.kf + 0.04)];

  const lampPos = OFFICE.lamp;
  const lampS = 1.08;
  const lampHead = {x: lampPos.x + LAMP_HEAD.dx * lampS, y: lampPos.y + LAMP_HEAD.dy * lampS};
  const lampOn = Math.min(1, L.lamp * glow) * (0.97 + 0.03 * seeded(frame, seed + 3, 0.7));
  const pool = {x: lampHead.x - 40, y: P(0, DESK.top, 1.12)[1] + 4};

  // --- güneş lekeleri (pencere camlarından zemine, sağ arkadan gelen ışık sola-öne düşer)
  const sun = L.sun * glow;
  const patchK1 = kAt(1530);
  const patchK2 = kAt(1820);
  const patch = (x1: number, x2: number, shift: number): [number, number][] => [
    P(x1, WALL_Y, patchK1),
    P(x2, WALL_Y, patchK1),
    P(x2 - shift, WALL_Y, patchK2),
    P(x1 - shift, WALL_Y, patchK2),
  ];
  const patchL = patch(1700, 1830, 260);
  const patchR = patch(1846, 1972, 260);

  const tone = p.boardTone ?? 'light';
  const surf = OFFICE_BOARD.surface[tone];
  const night = time === 'night' || time === 'evening';

  return (
    <g>
      <defs>
        <linearGradient id={id + 'wall'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={g.sh(COL.wall, 0.06)} />
          <stop offset="0.6" stopColor={g.c(COL.wall)} />
          <stop offset="1" stopColor={g.ti(COL.wall, 0.25)} />
        </linearGradient>
        <linearGradient id={id + 'lower'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={g.sh(COL.lower, 0.08)} />
          <stop offset="0.65" stopColor={g.c(COL.lower)} />
          <stop offset="1" stopColor={g.ti(COL.lower, 0.15)} />
        </linearGradient>
        <linearGradient id={id + 'floor'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={g.sh(COL.floor, 0.14)} />
          <stop offset="0.25" stopColor={g.c(COL.floor)} />
          <stop offset="1" stopColor={g.ti(COL.floor, 0.12)} />
        </linearGradient>
        <linearGradient id={id + 'aoTop'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2E40" stopOpacity={0.22} />
          <stop offset="1" stopColor="#3A2E40" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id + 'aoBot'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C2638" stopOpacity={0} />
          <stop offset="1" stopColor="#2C2638" stopOpacity={0.2} />
        </linearGradient>
        <radialGradient id={id + 'spot'}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'dark'}>
          <stop offset="0" stopColor="#4A3A3A" stopOpacity={1} />
          <stop offset="1" stopColor="#4A3A3A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'warm'}>
          <stop offset="0" stopColor={L.sunColor} stopOpacity={1} />
          <stop offset="1" stopColor={L.sunColor} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'lampG'}>
          <stop offset="0" stopColor="#FFD08A" stopOpacity={1} />
          <stop offset="0.5" stopColor="#FFC070" stopOpacity={0.45} />
          <stop offset="1" stopColor="#FFC070" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id + 'patch'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.sunColor} stopOpacity={0.8} />
          <stop offset="1" stopColor={L.sunColor} stopOpacity={0.22} />
        </linearGradient>
        <linearGradient id={id + 'cone'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.5} />
          <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id + 'shelfSh'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2E40" stopOpacity={0.3} />
          <stop offset="1" stopColor="#3A2E40" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id + 'surf'} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={mix(surf, '#FFFFFF', tone === 'light' ? 0.5 : 0.08)} />
          <stop offset="1" stopColor={mix(surf, '#9AA4B0', tone === 'light' ? 0.12 : 0)} />
        </linearGradient>
        <pattern id={id + 'grid'} width={40} height={40} patternUnits="userSpaceOnUse" x={BOARD.x} y={BOARD.y}>
          <path d="M40 0 L0 0 L0 40" fill="none" stroke={tone === 'light' ? '#8FA3B5' : '#5B7A96'} strokeWidth={1} opacity={tone === 'light' ? 0.22 : 0.3} />
        </pattern>
        <clipPath id={id + 'boardClip'}>
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={4} />
        </clipPath>
        <clipPath id={id + 'glass'}>
          <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} />
        </clipPath>
        <filter id={id + 'soft'} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
      </defs>

      {/* ---------------- tavan + korniş */}
      <rect x={X0} y={-BLEED} width={X1 - X0} height={CEIL + BLEED} fill={g.c(COL.ceiling)} />
      <rect x={X0} y={CEIL - 60} width={X1 - X0} height={60} fill={g.sh(COL.ceiling, 0.08)} opacity={0.6} />
      <rect x={X0} y={CEIL} width={X1 - X0} height={26} fill={g.c(COL.trim)} />
      <rect x={X0} y={CEIL} width={X1 - X0} height={6} fill={g.ti(COL.trim, 0.4)} />
      <rect x={X0} y={CEIL + 20} width={X1 - X0} height={6} fill={g.sh(COL.trim, 0.12)} />

      {/* ---------------- duvar (üst) */}
      <rect x={X0} y={CEIL + 26} width={X1 - X0} height={DADO - CEIL - 26} fill={`url(#${id}wall)`} />
      {/* sıva dokusu: büyük yumuşak lekeler */}
      {[
        [300, 420, 380, 160, 0.05, 'dark'],
        [1500, 300, 420, 130, 0.04, 'dark'],
        [900, 1180, 520, 90, 0.035, 'dark'],
        [1880, 760, 300, 260, 0.06, 'spot'],
        [620, 780, 260, 200, 0.05, 'spot'],
        [2350, 360, 300, 160, 0.04, 'dark'],
      ].map(([cx, cy, rx, ry, o, t], i) => (
        <ellipse key={i} cx={cx as number} cy={cy as number} rx={rx as number} ry={ry as number} fill={`url(#${id}${t})`} opacity={o as number} />
      ))}
      {/* çok ince sıva benekleri */}
      <g fill={g.sh(COL.wall, 0.12)} opacity={0.35}>
        {Array.from({length: 40}, (_, i) => (
          <ellipse key={i} cx={-100 + hash01(i, 1) * 2600} cy={230 + hash01(i, 2) * 960} rx={2 + hash01(i, 3) * 4} ry={1 + hash01(i, 4) * 2} />
        ))}
      </g>
      {/* pencereden duvara yayılan sıcak ışık */}
      <ellipse cx={WIN.x + 40} cy={WIN.y + 380} rx={520} ry={520} fill={`url(#${id}warm)`} opacity={0.22 * sun} />
      <rect x={X0} y={CEIL + 26} width={X1 - X0} height={110} fill={`url(#${id}aoTop)`} />

      {/* ---------------- lambri (alt duvar) + çıta + süpürgelik */}
      <rect x={X0} y={DADO} width={X1 - X0} height={SKIRT - DADO} fill={`url(#${id}lower)`} />
      {/* lambri panelleri */}
      <g fill="none" stroke={g.sh(COL.lower, 0.12)} strokeWidth={3} opacity={0.7}>
        {Array.from({length: 15}, (_, i) => -160 + i * 190).map((px) => (
          <rect key={px} x={px} y={DADO + 44} width={150} height={SKIRT - DADO - 80} rx={4} />
        ))}
      </g>
      <g fill="none" stroke={g.ti(COL.lower, 0.25)} strokeWidth={2} opacity={0.6}>
        {Array.from({length: 15}, (_, i) => -160 + i * 190).map((px) => (
          <path key={px} d={`M${px + 150} ${DADO + 46} L${px + 150} ${SKIRT - 38} L${px + 2} ${SKIRT - 38}`} />
        ))}
      </g>
      <rect x={X0} y={DADO - 6} width={X1 - X0} height={22} fill={g.c(COL.trim)} />
      <rect x={X0} y={DADO - 6} width={X1 - X0} height={5} fill={g.ti(COL.trim, 0.5)} />
      <rect x={X0} y={DADO + 12} width={X1 - X0} height={4} fill={g.sh(COL.trim, 0.2)} />
      <rect x={X0} y={DADO + 16} width={X1 - X0} height={14} fill="#2C2638" opacity={0.12} />
      <rect x={X0} y={SKIRT - 60} width={X1 - X0} height={60} fill={`url(#${id}aoBot)`} />
      <rect x={X0} y={SKIRT} width={X1 - X0} height={WALL_Y - SKIRT} fill={g.c(COL.trim)} />
      <rect x={X0} y={SKIRT} width={X1 - X0} height={5} fill={g.ti(COL.trim, 0.5)} />
      <rect x={X0} y={WALL_Y - 8} width={X1 - X0} height={8} fill={g.sh(COL.trim, 0.18)} />

      {/* ---------------- zemin (meşe parke) */}
      <rect x={X0} y={WALL_Y} width={X1 - X0} height={Y1 - WALL_Y} fill={`url(#${id}floor)`} />
      <path d={planks} stroke={g.sh(COL.floor, 0.3)} strokeWidth={2} opacity={0.5} fill="none" />
      <path d={joints} stroke={g.sh(COL.floor, 0.3)} strokeWidth={2} opacity={0.45} fill="none" />
      {/* parke tonu çeşitlemesi */}
      <g opacity={0.18}>
        {Array.from({length: 18}, (_, i) => {
          const xw = -560 + Math.floor(hash01(i, 7) * 55) * 64;
          const k1 = 1.04 + hash01(i, 8) * 1.4;
          const k2 = k1 + 0.25 + hash01(i, 9) * 0.5;
          return <polygon key={i} points={poly([P(xw, WALL_Y, k1), P(xw + 64, WALL_Y, k1), P(xw + 64, WALL_Y, k2), P(xw, WALL_Y, k2)])} fill={i % 2 ? g.ti(COL.floor, 0.3) : g.sh(COL.floor, 0.2)} />;
        })}
      </g>
      {/* duvar dibi temas gölgesi */}
      <rect x={X0} y={WALL_Y} width={X1 - X0} height={26} fill="#2C2638" opacity={0.12} />

      {/* halı */}
      <polygon points={poly(rug.map(([x, y]) => [x - 26, y + 10] as [number, number]))} fill="#2C2638" opacity={0.18} filter={`url(#${id}soft)`} />
      <polygon points={poly(rug)} fill={g.c(COL.rugBorder)} />
      <polygon points={poly(rugIn)} fill={g.c(COL.rug)} />
      <polygon points={poly([P(640, WALL_Y, rugK1 + 0.12), P(1250, WALL_Y, rugK1 + 0.12), P(1250, WALL_Y, rugK2 - 0.16), P(640, WALL_Y, rugK2 - 0.16)])} fill="none" stroke={g.ti(COL.rug, 0.25)} strokeWidth={5} />
      <polygon points={poly([P(560, WALL_Y, rugK1), P(760, WALL_Y, rugK1), P(760, WALL_Y, rugK2), P(560, WALL_Y, rugK2)])} fill={g.sh(COL.rug, 0.2)} opacity={0.18} />
      {/* güneş lekeleri */}
      {sun > 0.01 && (
        <g style={{mixBlendMode: 'screen'}} opacity={Math.min(1, 0.85 * sun)} filter={`url(#${id}soft)`}>
          <polygon points={poly(patchL)} fill={`url(#${id}patch)`} />
          <polygon points={poly(patchR)} fill={`url(#${id}patch)`} />
        </g>
      )}

      {/* ---------------- pencere */}
      {/* girinti: üst (lento altı) + sağ söve + alt */}
      <rect x={WIN.x - 14} y={WIN.y - 14} width={WIN.w + 28} height={WIN.h + 28} rx={4} fill={g.ti(COL.trim, 0.2)} />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={g.sh(COL.wall, 0.12)} />
      <polygon points={`${WIN.x},${WIN.y} ${WIN.x + WIN.w},${WIN.y} ${gl.x2},${gl.y1} ${gl.x1},${gl.y1}`} fill={g.sh(COL.wall, 0.22)} />
      <polygon points={`${WIN.x + WIN.w},${WIN.y} ${WIN.x + WIN.w},${WIN.y + WIN.h} ${gl.x2},${gl.y2} ${gl.x2},${gl.y1}`} fill={g.ti(COL.wall, 0.3)} />
      <g clipPath={`url(#${id}glass)`}>
        <CityView x={glass.x} y={glass.y} w={glass.w} h={glass.h} g={g} frame={frame} id={id + 'c'} glow={glow} />
        {/* cam yansımaları */}
        <polygon points={`${glass.x + 40},${glass.y + glass.h} ${glass.x + 120},${glass.y + glass.h} ${glass.x + 260},${glass.y} ${glass.x + 180},${glass.y}`} fill="#FFFFFF" opacity={0.1} />
        <polygon points={`${glass.x + 150},${glass.y + glass.h} ${glass.x + 175},${glass.y + glass.h} ${glass.x + 315},${glass.y} ${glass.x + 290},${glass.y}`} fill="#FFFFFF" opacity={0.08} />
      </g>
      {/* doğrama */}
      <g>
        <path
          fillRule="evenodd"
          d={`M${gl.x1} ${gl.y1} H${gl.x2} V${gl.y2} H${gl.x1} Z M${glass.x} ${glass.y} H${midX - 7} V${glass.y + glass.h} H${glass.x} Z M${midX + 7} ${glass.y} H${glass.x + glass.w} V${glass.y + glass.h} H${midX + 7} Z`}
          fill={g.c(COL.frame)}
        />
        <rect x={gl.x1} y={gl.y1} width={10} height={gl.y2 - gl.y1} fill={g.sh(COL.frame, 0.14)} />
        <rect x={midX - 7} y={glass.y} width={4} height={glass.h} fill={g.sh(COL.frame, 0.14)} />
        <rect x={glass.x} y={transY} width={glass.w} height={12} fill={g.c(COL.frame)} />
        <rect x={glass.x} y={transY + 9} width={glass.w} height={3} fill={g.sh(COL.frame, 0.16)} />
        <rect x={gl.x2 - 5} y={gl.y1} width={5} height={gl.y2 - gl.y1} fill={g.ti(COL.frame, 0.6)} />
        {/* kol */}
        <rect x={midX + 12} y={transY + 200} width={8} height={44} rx={4} fill={g.c('#C9CDD2')} />
      </g>
      {/* stor perde (yarı inik) */}
      <g>
        <rect x={gl.x1 - 6} y={gl.y1 - 4} width={gl.x2 - gl.x1 + 12} height={22} rx={8} fill={g.c(COL.frame)} />
        <rect x={gl.x1 - 6} y={gl.y1 + 12} width={gl.x2 - gl.x1 + 12} height={6} fill={g.sh(COL.frame, 0.16)} />
        <rect x={gl.x1 + 6} y={gl.y1 + 18} width={gl.x2 - gl.x1 - 12} height={118} fill={g.c('#EDE3D1')} opacity={0.94} />
        <rect x={gl.x1 + 6} y={gl.y1 + 18} width={60} height={118} fill={g.sh('#EDE3D1', 0.1)} opacity={0.6} />
        <rect x={gl.x1 + 2} y={gl.y1 + 134} width={gl.x2 - gl.x1 - 4} height={9} rx={4} fill={g.c('#D8CDB9')} />
        <path d={`M${gl.x2 - 26} ${gl.y1 + 140} L${gl.x2 - 26} ${gl.y1 + 360}`} stroke={g.c('#CFC4AF')} strokeWidth={2} />
        <circle cx={gl.x2 - 26} cy={gl.y1 + 366} r={6} fill={g.c('#BDB09A')} />
      </g>
      {/* denizlik (mermer) */}
      {(() => {
        const s1 = [WIN.x - 22, WIN.y + WIN.h];
        const s2 = [WIN.x + WIN.w + 22, WIN.y + WIN.h];
        const f1 = P(s1[0], s1[1], 1.05);
        const f2 = P(s2[0], s2[1], 1.05);
        const stone = '#EEEAE3';
        return (
          <g>
            <polygon points={`${s1[0] - 30},${f1[1] + 18} ${f2[0]},${f2[1] + 18} ${f2[0] - 30},${f2[1] + 60} ${s1[0] - 60},${f1[1] + 60}`} fill="#2C2638" opacity={0.14} filter={`url(#${id}soft)`} />
            <polygon points={`${s1[0]},${s1[1]} ${s2[0]},${s2[1]} ${f2[0]},${f2[1]} ${f1[0]},${f1[1]}`} fill={g.ti(stone, 0.3)} />
            <polygon points={`${f1[0]},${f1[1]} ${f2[0]},${f2[1]} ${f2[0]},${f2[1] + 16} ${f1[0]},${f1[1] + 16}`} fill={g.c(stone)} />
            <polygon points={`${s1[0]},${s1[1]} ${f1[0]},${f1[1]} ${f1[0]},${f1[1] + 16} ${s1[0]},${s1[1] + 14}`} fill={g.sh(stone, 0.12)} />
            {/* küçük sukulent */}
            <g transform={`translate(${WIN.x + 50} ${WIN.y + WIN.h + 4})`}>
              <path d="M-18 -26 L18 -26 L14 0 L-14 0 Z" fill={g.c('#C98A5A')} />
              <path d="M-18 -26 L-6 -26 L-4 0 L-14 0 Z" fill={g.sh('#C98A5A')} />
              {[-30, -10, 10, 30].map((a, i) => (
                <ellipse key={i} cx={0} cy={-40} rx={7} ry={17} transform={`rotate(${a} 0 -26)`} fill={i > 1 ? g.ti('#6FA06A', 0.2) : g.c('#5E8F5A')} />
              ))}
            </g>
          </g>
        );
      })()}

      {/* ---------------- klima, saat, tablo, tavan armatürü */}
      <WallAC x={WIN.x + WIN.w / 2} y={248} g={g} w={300} />
      <WallClock x={OFFICE.clock.x} y={OFFICE.clock.y} g={g} frame={frame} seed={seed} />
      {/* mantar pano: iğneli paftalar, fotoğraf, yapışkan notlar (yazısız) */}
      {(() => {
        const b = OFFICE.pinboard;
        const cork = '#C49A6C';
        const pins = [
          [b.x + 52, b.y + 30, '#E5534B'],
          [b.x + 162, b.y + 26, '#23858B'],
          [b.x + 60, b.y + 124, '#F2A93B'],
          [b.x + 176, b.y + 118, '#E5534B'],
        ] as const;
        return (
          <g>
            <rect x={b.x - 10} y={b.y + 10} width={b.w} height={b.h} rx={6} fill="#2C2638" opacity={0.16} />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill={g.c('#8C6440')} />
            <rect x={b.x + 9} y={b.y + 9} width={b.w - 18} height={b.h - 18} rx={3} fill={g.c(cork)} />
            <rect x={b.x + 9} y={b.y + 9} width={22} height={b.h - 18} fill={g.sh(cork, 0.1)} />
            {Array.from({length: 26}, (_, i) => (
              <circle key={i} cx={b.x + 14 + hash01(i, 21) * (b.w - 28)} cy={b.y + 14 + hash01(i, 22) * (b.h - 28)} r={1.6} fill={g.sh(cork, 0.25)} opacity={0.6} />
            ))}
            {/* kesit paftası */}
            <g transform={`rotate(-3 ${b.x + 60} ${b.y + 70})`}>
              <rect x={b.x + 20} y={b.y + 26} width={86} height={70} fill={g.c('#F4F1EA')} />
              <path d={`M${b.x + 30} ${b.y + 86} L${b.x + 30} ${b.y + 44} L${b.x + 96} ${b.y + 44} L${b.x + 96} ${b.y + 86} M${b.x + 30} ${b.y + 58} L${b.x + 96} ${b.y + 58} M${b.x + 30} ${b.y + 72} L${b.x + 96} ${b.y + 72} M${b.x + 63} ${b.y + 44} L${b.x + 63} ${b.y + 86}`} stroke={g.c('#5A7BA0')} strokeWidth={2} fill="none" />
            </g>
            {/* bina fotoğrafı */}
            <g transform={`rotate(4 ${b.x + 160} ${b.y + 64})`}>
              <rect x={b.x + 124} y={b.y + 22} width={76} height={86} fill={g.c('#FAFAF7')} />
              <rect x={b.x + 130} y={b.y + 28} width={64} height={62} fill={g.c('#9CC6E4')} />
              <rect x={b.x + 144} y={b.y + 44} width={36} height={46} fill={g.c('#E7D3B8')} />
              <rect x={b.x + 144} y={b.y + 44} width={10} height={46} fill={g.sh('#E7D3B8')} />
              {[50, 62, 74].map((yy) => (
                <rect key={yy} x={b.x + 158} y={b.y + yy} width={16} height={6} fill={g.c('#6E8296')} />
              ))}
            </g>
            {/* yapışkan notlar */}
            <rect x={b.x + 30} y={b.y + 116} width={58} height={54} fill={g.c('#F7E27A')} transform={`rotate(-5 ${b.x + 59} ${b.y + 143})`} />
            <path d={`M${b.x + 38} ${b.y + 136} L${b.x + 78} ${b.y + 134} M${b.x + 38} ${b.y + 148} L${b.x + 70} ${b.y + 147}`} stroke={g.sh('#F7E27A', 0.35)} strokeWidth={3} />
            <rect x={b.x + 100} y={b.y + 122} width={52} height={50} fill={g.c('#CAF776')} transform={`rotate(3 ${b.x + 126} ${b.y + 147})`} />
            <rect x={b.x + 156} y={b.y + 114} width={50} height={50} fill={g.c('#DCB7FA')} transform={`rotate(-2 ${b.x + 181} ${b.y + 139})`} />
            <path d={`M${b.x + 108} ${b.y + 142} L${b.x + 142} ${b.y + 144} M${b.x + 164} ${b.y + 134} L${b.x + 196} ${b.y + 133}`} stroke="#2C2638" strokeWidth={3} opacity={0.25} />
            {pins.map(([px, py, c], i) => (
              <g key={i}>
                <circle cx={px - 2} cy={py + 3} r={6} fill="#2C2638" opacity={0.25} />
                <circle cx={px} cy={py} r={6} fill={g.c(c)} />
                <circle cx={px + 2} cy={py - 2} r={2} fill="#FFFFFF" opacity={0.7} />
              </g>
            ))}
          </g>
        );
      })()}
      {/* çerçeveli bina görünüş çizimi */}
      <g>
        <rect x={350} y={268} width={250} height={178} rx={4} fill="#2C2638" opacity={0.14} transform="translate(-10 10)" />
        <rect x={350} y={268} width={250} height={178} rx={4} fill={g.c('#7A5636')} />
        <rect x={350} y={268} width={8} height={178} fill={g.sh('#7A5636')} />
        <rect x={364} y={282} width={222} height={150} fill={g.c('#F7F3EA')} />
        <rect x={384} y={300} width={182} height={114} fill={g.c('#DCE7EE')} opacity={0.6} />
        <g fill="none" stroke={g.c('#5A6B7A')} strokeWidth={2}>
          <path d="M404 414 L404 318 L546 318 L546 414 M396 318 L554 318 M396 414 L554 414" />
          {[338, 358, 378, 398].map((yy) => (
            <path key={yy} d={`M404 ${yy} L546 ${yy}`} opacity={0.6} />
          ))}
          {[428, 452, 476, 500, 524].map((xx) => (
            <path key={xx} d={`M${xx} 322 L${xx} 410`} opacity={0.35} />
          ))}
        </g>
      </g>
      {/* tavan armatürü (lineer) */}
      {(() => {
        const pl = L.pendant * glow;
        return (
          <g>
            <path d="M1000 198 L1000 318 M1400 198 L1400 318" stroke={g.c('#5A606A')} strokeWidth={2} />
            <rect x={940} y={316} width={520} height={22} rx={10} fill={g.c('#3A404A')} />
            <rect x={940} y={316} width={520} height={5} rx={2} fill={g.ti('#3A404A', 0.3)} />
            <rect x={950} y={334} width={500} height={8} rx={4} fill={mix('#D9D3C8', '#FFF6E2', Math.min(1, pl * 1.2))} />
            <ellipse cx={1200} cy={440} rx={560} ry={200} fill={`url(#${id}spot)`} opacity={0.22 * pl} style={{mixBlendMode: 'screen'}} />
          </g>
        );
      })()}

      {/* ---------------- raflar */}
      <Shelf {...SHELF_A} g={g} id={id} lip />
      {/* üst raf: klasörler + kitap yığını */}
      {(() => {
        const yb = P(0, SHELF_A.y, SHELF_K)[1] + 10;
        const cols = ['#23858B', '#F2A93B', '#5C6878', '#DCB7FA', '#2F5D8A', '#CAF776', '#B8645A'];
        return (
          <g>
            {cols.map((c, i) => (
              <Binder key={i} x={318 + i * 40} y={yb} w={36} h={150 + ((i * 7) % 3) * 10} color={c} g={g} tilt={i === cols.length - 1 ? 9 : 0} />
            ))}
            {[
              [660, 0, 120, 26, '#8E4A7A'],
              [654, -26, 104, 22, '#E9DCC4'],
              [662, -48, 112, 24, '#4F7C88'],
            ].map(([bx, by, bw, bh, c], i) => (
              <g key={i}>
                <rect x={(bx as number) - (bw as number) / 2} y={yb + (by as number) - (bh as number)} width={bw as number} height={bh as number} rx={3} fill={g.c(c as string)} />
                <rect x={(bx as number) - (bw as number) / 2} y={yb + (by as number) - (bh as number)} width={20} height={bh as number} rx={3} fill={g.sh(c as string)} />
                <rect x={(bx as number) - (bw as number) / 2} y={yb + (by as number) - (bh as number)} width={bw as number} height={4} fill={g.ti(c as string, 0.3)} />
              </g>
            ))}
          </g>
        );
      })()}
      <Shelf {...SHELF_B} g={g} id={id} lip={false} />
      <HardHat x={OFFICE.hardHat.x} y={OFFICE.hardHat.y} g={g} />
      <CoreSample x={OFFICE.coreSample.x} y={OFFICE.coreSample.y} g={g} />
      <RebarScanner x={OFFICE.rebarScanner.x} y={OFFICE.rebarScanner.y} g={g} frame={frame} />

      {/* ---------------- tahta / duvar ekranı */}
      <g>
        <rect x={BOARD.x - BEZEL - 18} y={BOARD.y - BEZEL + 20} width={BOARD.w + 2 * BEZEL} height={BOARD.h + 2 * BEZEL} rx={16} fill="#2C2638" opacity={0.3} filter={`url(#${id}soft)`} />
        <rect x={BOARD.x - BEZEL} y={BOARD.y - BEZEL} width={BOARD.w + 2 * BEZEL} height={BOARD.h + 2 * BEZEL} rx={14} fill={g.c(COL.bezel)} />
        <rect x={BOARD.x - BEZEL} y={BOARD.y - BEZEL} width={14} height={BOARD.h + 2 * BEZEL} rx={7} fill={g.sh(COL.bezel)} />
        <rect x={BOARD.x + BOARD.w + BEZEL - 6} y={BOARD.y - BEZEL + 6} width={4} height={BOARD.h + 2 * BEZEL - 12} rx={2} fill={g.ti(COL.bezel, 0.4)} />
        <rect x={BOARD.x - BEZEL + 8} y={BOARD.y - BEZEL + 2} width={BOARD.w + 2 * BEZEL - 16} height={3} rx={1.5} fill={g.ti(COL.bezel, 0.4)} />
        {/* yüzey (ışık yayan; ortam derecelendirmesinden geçmez) */}
        <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={4} fill={`url(#${id}surf)`} />
        <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} fill={`url(#${id}grid)`} />
        <g clipPath={`url(#${id}boardClip)`}>
          <g transform={`translate(${BOARD.x} ${BOARD.y})`}>{p.board ?? <BoardIdle tone={tone} frame={frame} />}</g>
          {/* hafif parlama (içeriğin üstünde, okunurluğu bozmayacak kadar) */}
          <polygon points={`${BOARD.x + 560},${BOARD.y} ${BOARD.x + 700},${BOARD.y} ${BOARD.x + 420},${BOARD.y + BOARD.h} ${BOARD.x + 280},${BOARD.y + BOARD.h}`} fill="#FFFFFF" opacity={tone === 'light' ? 0.07 : 0.04} />
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={8} fill="#000" opacity={0.08} />
        </g>
        {/* kalem rafı + kalemler */}
        <rect x={BOARD.x + 380} y={BOARD.y + BOARD.h + BEZEL} width={300} height={14} rx={5} fill={g.c('#5A606A')} />
        <rect x={BOARD.x + 380} y={BOARD.y + BOARD.h + BEZEL} width={300} height={4} rx={2} fill={g.ti('#5A606A', 0.3)} />
        <rect x={BOARD.x + 420} y={BOARD.y + BOARD.h + BEZEL - 10} width={74} height={12} rx={6} fill={g.c('#F4F1EA')} />
        <rect x={BOARD.x + 420} y={BOARD.y + BOARD.h + BEZEL - 10} width={22} height={12} rx={6} fill={g.c('#EC6A25')} />
        <rect x={BOARD.x + 510} y={BOARD.y + BOARD.h + BEZEL - 10} width={74} height={12} rx={6} fill={g.c('#F4F1EA')} />
        <rect x={BOARD.x + 510} y={BOARD.y + BOARD.h + BEZEL - 10} width={22} height={12} rx={6} fill={g.c('#23858B')} />
        <rect x={BOARD.x + 600} y={BOARD.y + BOARD.h + BEZEL - 8} width={56} height={10} rx={3} fill={g.c('#3A404A')} />
        <circle cx={BOARD.x + BOARD.w + 8} cy={BOARD.y + BOARD.h + 11} r={3} fill="#4CC38A" opacity={0.85} />
        {/* kablo kanalı */}
        <rect x={BOARD.x + BOARD.w - 30} y={BOARD.y + BOARD.h + BEZEL} width={18} height={SKIRT - (BOARD.y + BOARD.h + BEZEL)} fill={g.c(COL.trim)} />
        <rect x={BOARD.x + BOARD.w - 30} y={BOARD.y + BOARD.h + BEZEL} width={5} height={SKIRT - (BOARD.y + BOARD.h + BEZEL)} fill={g.sh(COL.trim, 0.18)} />
        <rect x={BOARD.x + BOARD.w - 36} y={BOARD.y + BOARD.h + BEZEL} width={4} height={SKIRT - (BOARD.y + BOARD.h + BEZEL)} fill="#2C2638" opacity={0.12} />
      </g>

      {/* ---------------- priz + masa kablosu */}
      <g>
        <rect x={1700} y={1392} width={52} height={40} rx={6} fill={g.c(COL.trim)} />
        <rect x={1700} y={1392} width={10} height={40} rx={4} fill={g.sh(COL.trim, 0.15)} />
        <circle cx={1716} cy={1412} r={6} fill={g.sh(COL.trim, 0.3)} />
        <circle cx={1736} cy={1412} r={6} fill={g.sh(COL.trim, 0.3)} />
        <path d={`M1736 1414 C1740 1440 1752 1460 ${P(DESK.x1 + 40, DESK.top + 150, DESK.kb + 0.02)[0]} ${P(DESK.x1 + 40, DESK.top + 150, DESK.kb + 0.02)[1]}`} stroke={g.c('#2E343D')} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>

      {/* ---------------- pafta sepeti */}
      {(() => {
        const b = OFFICE.blueprintBasket;
        const felt = '#7D8792';
        return (
          <g>
            <ellipse cx={b.x - 26} cy={b.y + 4} rx={66} ry={10} fill="#2C2638" opacity={0.22} />
            <StandingRoll x={b.x - 22} y={b.y - 40} h={210} r={15} g={g} color="#CFDDEB" />
            <StandingRoll x={b.x + 18} y={b.y - 40} h={250} r={13} g={g} color="#F2EEE4" />
            <StandingRoll x={b.x - 2} y={b.y - 40} h={180} r={16} g={g} color="#D9C29E" />
            <StandingRoll x={b.x + 34} y={b.y - 40} h={200} r={12} g={g} color="#BFD4E8" />
            <path d={`M${b.x - 48} ${b.y - 120} L${b.x + 52} ${b.y - 120} L${b.x + 46} ${b.y} L${b.x - 42} ${b.y} Z`} fill={g.c(felt)} />
            <path d={`M${b.x - 48} ${b.y - 120} L${b.x - 18} ${b.y - 120} L${b.x - 16} ${b.y} L${b.x - 42} ${b.y} Z`} fill={g.sh(felt)} />
            <path d={`M${b.x + 32} ${b.y - 120} L${b.x + 52} ${b.y - 120} L${b.x + 46} ${b.y} L${b.x + 30} ${b.y} Z`} fill={g.ti(felt, 0.25)} />
            <ellipse cx={b.x + 2} cy={b.y - 120} rx={50} ry={8} fill={g.sh(felt, 0.3)} />
            <rect x={b.x - 14} y={b.y - 98} width={30} height={10} rx={5} fill={g.sh(felt, 0.35)} />
          </g>
        );
      })()}

      {/* ---------------- bitki */}
      <FigPlant x={OFFICE.plant.x} y={OFFICE.plant.y} g={g} frame={frame} seed={seed} />

      {/* ---------------- çalışma masası */}
      <g>
        <polygon points={poly(deskShadow)} fill="#2C2638" opacity={0.26} filter={`url(#${id}soft)`} />
        <polygon points={poly(legB)} fill={g.sh(COL.steel)} />
        <polygon points={poly(modesty)} fill={g.sh(COL.laminate, 0.3)} />
        <polygon points={poly(pedS)} fill={g.sh(COL.laminate, 0.16)} />
        <polygon points={poly(pedF)} fill={g.c(COL.laminate)} />
        {[0.28, 0.56].map((t) => {
          const y = DESK.top + TH + (WALL_Y - DESK.top - TH) * t;
          const a = P(pedX + 8, y, DESK.kf - 0.02);
          const b = P(DESK.x2 - 14, y, DESK.kf - 0.02);
          return <path key={t} d={`M${pt(a)} L${pt(b)}`} stroke={g.sh(COL.laminate, 0.2)} strokeWidth={3} />;
        })}
        {[0.14, 0.42, 0.72].map((t) => {
          const y = DESK.top + TH + (WALL_Y - DESK.top - TH) * t;
          const c = P(pedX + 85, y, DESK.kf - 0.02);
          return <rect key={t} x={c[0] - 26} y={c[1] - 4} width={52} height={8} rx={4} fill={g.c('#8A94A2')} />;
        })}
        <polygon points={poly([dTopB1, dTopF1, dTopF1b, dTopB1b])} fill={g.sh(COL.oak, 0.12)} />
        <polygon points={poly([dTopB1, dTopB2, dTopF2, dTopF1])} fill={g.c(COL.oak)} />
        <polygon points={poly([dTopB1, dTopB2, P(DESK.x2, DESK.top, DESK.kb + 0.05), P(DESK.x1, DESK.top, DESK.kb + 0.05)])} fill={g.sh(COL.oak, 0.06)} />
        <polygon points={poly([dTopF1, dTopF2, dTopF2b, dTopF1b])} fill={g.ti(COL.oak, 0.2)} />
        <path d={`M${pt(dTopF1)} L${pt(dTopF2)}`} stroke={g.ti(COL.oak, 0.6)} strokeWidth={3} />
        <polygon points={poly(legF)} fill={g.c(COL.steel)} />
        <polygon points={poly([legF[1], [legF[1][0] - 5, legF[1][1]], [legF[2][0] - 5, legF[2][1]], legF[2]])} fill={g.ti(COL.steel, 0.3)} />
        <ellipse cx={(legF[2][0] + legF[3][0]) / 2 - 8} cy={legF[2][1] + 3} rx={22} ry={4} fill="#2C2638" opacity={0.3} />
      </g>
      {/* masa üstü: lamba havuzu, laptop, paftalar, kupa, lamba */}
      <ellipse cx={pool.x} cy={pool.y} rx={150} ry={22} fill={`url(#${id}lampG)`} opacity={0.75 * lampOn} style={{mixBlendMode: 'screen'}} />
      <Laptop x={OFFICE.laptop.x} y={OFFICE.laptop.y} s={1.1} g={g} frame={frame} />
      <BlueprintRoll x={OFFICE.blueprintsDesk.x} y={OFFICE.blueprintsDesk.y} s={1.17} len={170} r={17} g={g} />
      <BlueprintRoll x={OFFICE.blueprintsDesk.x + 14} y={OFFICE.blueprintsDesk.y - 36} s={1.12} len={150} r={15} color="#F2EEE4" g={g} />
      <Mug x={P(1820, DESK.top, 1.16)[0]} y={P(1820, DESK.top, 1.16)[1]} s={1.16} g={g} frame={frame} seed={seed} />
      <DeskLamp x={lampPos.x} y={lampPos.y} s={lampS} g={g} on={lampOn} />
      <polygon
        points={`${lampHead.x - 30},${lampHead.y + 8} ${lampHead.x + 26},${lampHead.y - 12} ${pool.x + 150},${pool.y} ${pool.x - 150},${pool.y}`}
        fill={`url(#${id}cone)`}
        opacity={0.55 * lampOn * (night ? 1 : 0.6)}
        style={{mixBlendMode: 'screen'}}
      />
    </g>
  );
};

// ---------------------------------------------------------------------------- raf (duvara monte; göz hizasının üstünde → alt yüzü görünür)
const Shelf: React.FC<{x1: number; x2: number; y: number; g: Grade; id: string; lip: boolean}> = ({x1, x2, y, g, id, lip}) => {
  const b1 = [x1, y + 20] as [number, number];
  const b2 = [x2, y + 20] as [number, number];
  const f1 = P(x1, y + 20, SHELF_K);
  const f2 = P(x2, y + 20, SHELF_K);
  return (
    <g>
      {/* duvara düşen gölge (ışık sağdan → sola-aşağı) */}
      <polygon points={`${x1 - 26},${y + 20} ${x2 - 10},${y + 20} ${x2 - 34},${y + 70} ${x1 - 50},${y + 70}`} fill={`url(#${id}shelfSh)`} />
      {/* konsollar */}
      {[x1 + 50, x2 - 50].map((bx) => (
        <g key={bx}>
          <path d={`M${bx - 6} ${y + 20} L${bx + 6} ${y + 20} L${bx + 6} ${y + 76} C${bx + 6} ${y + 80} ${bx - 6} ${y + 80} ${bx - 6} ${y + 76} Z`} fill={g.c('#3A404A')} />
          <path d={`M${bx - 6} ${y + 20} L${bx - 1} ${y + 20} L${bx - 1} ${y + 78} L${bx - 6} ${y + 76} Z`} fill={g.sh('#3A404A')} />
        </g>
      ))}
      {/* alt yüz */}
      <polygon points={`${b1[0]},${b1[1]} ${b2[0]},${b2[1]} ${f2[0]},${f2[1]} ${f1[0]},${f1[1]}`} fill={g.sh(COL.shelf, 0.26)} />
      {lip && <ShelfLip x1={x1} x2={x2} y={y} g={g} />}
    </g>
  );
};

const ShelfLip: React.FC<{x1: number; x2: number; y: number; g: Grade}> = ({x1, x2, y, g}) => {
  const t1 = P(x1, y, SHELF_K);
  const t2 = P(x2, y, SHELF_K);
  const f1 = P(x1, y + 20, SHELF_K);
  const f2 = P(x2, y + 20, SHELF_K);
  return (
    <g>
      <polygon points={`${t1[0]},${t1[1]} ${t2[0]},${t2[1]} ${f2[0]},${f2[1]} ${f1[0]},${f1[1]}`} fill={g.c(COL.shelf)} />
      <polygon points={`${t1[0]},${t1[1]} ${t1[0] + 40},${t1[1]} ${f1[0] + 40},${f1[1]} ${f1[0]},${f1[1]}`} fill={g.sh(COL.shelf)} />
      <path d={`M${t1[0]} ${t1[1] + 1.5} L${t2[0]} ${t2[1] + 1.5}`} stroke={g.ti(COL.shelf, 0.5)} strokeWidth={3} />
      {/* raf ucunun yan yüzü (sol tarafta → sağa bakan yüz görünür) */}
      <polygon points={`${t2[0]},${t2[1]} ${x2},${y} ${x2},${y + 20} ${f2[0]},${f2[1]}`} fill={g.ti(COL.shelf, 0.25)} />
    </g>
  );
};

// ---------------------------------------------------------------------------- boş tahta (içerik verilmediğinde): silinmiş kalem izleri
const BoardIdle: React.FC<{tone: 'light' | 'dark'; frame: number}> = ({tone}) => {
  const ink = tone === 'light' ? '#8FA3B5' : '#5B7A96';
  return (
    <g fill="none" stroke={ink} strokeLinecap="round" opacity={0.28}>
      <path d="M90 380 C180 300 260 330 340 260 C400 210 470 230 520 180" strokeWidth={10} opacity={0.35} />
      <path d="M560 120 L760 120 M560 160 L700 160 M560 200 L730 200" strokeWidth={8} opacity={0.4} />
      <ellipse cx={680} cy={360} rx={110} ry={60} strokeWidth={9} opacity={0.25} />
    </g>
  );
};

// ---------------------------------------------------------------------------- ÖN KATMAN
const Front: React.FC<LayerProps> = (p) => {
  const {g, id, frame, glow, seed} = p;
  const L = g.look;
  const sun = L.sun * glow;
  const ambient = p.ambient ?? true;
  const X0 = -BLEED;
  const X1 = W + BLEED;
  const Y1 = H + BLEED;
  // ışık hüzmeleri: pencere camından zemindeki lekelere
  const glTop = P(0, WIN.y, WIN_K)[1] + 150;
  const glBot = P(0, WIN.y + WIN.h, WIN_K)[1] - 20;
  const fl = (xw: number, k: number) => P(xw, WALL_Y, k);
  const k2 = kAt(1820);
  const beams = [
    [
      [WIN.x + 20, glTop],
      [WIN.x + 160, glTop],
      fl(1830 - 260, k2),
      fl(1700 - 260, k2),
    ],
    [
      [WIN.x + 180, glTop],
      [WIN.x + 310, glTop],
      fl(1972 - 260, k2),
      fl(1846 - 260, k2),
    ],
  ] as [number, number][][];
  // toz zerreleri (hüzme içinde süzülür)
  const motes = Array.from({length: 30}, (_, i) => {
    const t = hash01(i, 11 + seed);
    const lane = i % 2;
    const bm = beams[lane];
    const topX = bm[0][0] + (bm[1][0] - bm[0][0]) * hash01(i, 12);
    const botX = bm[3][0] + (bm[2][0] - bm[3][0]) * hash01(i, 12);
    const x = topX + (botX - topX) * t + seeded(frame, seed + i * 0.71, 0.35 + (i % 5) * 0.08) * 26;
    const y = glTop + (bm[2][1] - glTop) * t + seeded(frame, seed + i * 1.37 + 4, 0.28 + (i % 3) * 0.07) * 22;
    const o = (0.35 + 0.4 * (0.5 + 0.5 * seeded(frame, seed + i * 2.3, 0.9))) * (1 - t * 0.6);
    return {x, y, r: 1.8 + hash01(i, 13) * 2.6, o};
  });

  // ön plan (bulanık) — sol: yan sehpa üstünde klasör + kupa; sağ: deve tabanı yaprakları; alt: toplantı masası kenarı
  const leaf = '#3F7448';
  const tiltR = seeded(frame, seed + 9, 0.4) * 1.2;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'beam'} x1="0.8" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor={L.sunColor} stopOpacity={0.5} />
          <stop offset="0.6" stopColor={L.sunColor} stopOpacity={0.15} />
          <stop offset="1" stopColor={L.sunColor} stopOpacity={0} />
        </linearGradient>
        <filter id={id + 'fg'} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={11} />
        </filter>
        <filter id={id + 'beamBlur'} x="-20%" y="-10%" width="140%" height="120%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <filter id={id + 'mote'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
        <radialGradient id={id + 'bloom'}>
          <stop offset="0" stopColor="#FFD08A" stopOpacity={0.9} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'boardGlow'}>
          <stop offset="0" stopColor="#CFE4FF" stopOpacity={0.5} />
          <stop offset="1" stopColor="#CFE4FF" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* rafın ön dudağı (Stari rafa "oturur") */}
      <ShelfLip x1={SHELF_B.x1} x2={SHELF_B.x2} y={SHELF_B.y} g={g} />

      {/* güneş hüzmeleri + toz */}
      {sun > 0.01 && (
        <g style={{mixBlendMode: 'screen'}}>
          <g filter={`url(#${id}beamBlur)`}>
          {beams.map((b, i) => (
            <polygon key={i} points={b.map(pt).join(' ')} fill={`url(#${id}beam)`} opacity={0.55 * Math.min(1.2, sun)} />
          ))}
          </g>
          <g filter={`url(#${id}mote)`}>
            {motes.map((m, i) => (
              <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="#FFF6E0" opacity={m.o * Math.min(1, sun)} />
            ))}
          </g>
        </g>
      )}

      {/* ön plan: sol alt — kameraya çok yakın ikinci bitkinin bulanık yaprakları */}
      <g filter={`url(#${id}fg)`} transform={`rotate(${-tiltR * 0.8} -100 2500)`}>
        <path d="M-260 2600 C-120 2240 40 1860 240 1560 C230 1800 130 2120 -40 2400 Z" fill={g.sh(leaf, 0.12)} />
        <path d="M-260 2500 C-170 2100 -60 1720 60 1420 C150 1640 130 1980 -40 2300 Z" fill={g.c(leaf)} />
        <path d="M-240 2600 C0 2360 200 2200 450 2080 C350 2280 140 2460 -80 2580 Z" fill={g.ti(leaf, 0.1)} />
        <path d="M60 1430 C40 1700 0 1960 -100 2240" stroke={g.sh(leaf, 0.3)} strokeWidth={8} fill="none" />
      </g>
      {/* ön plan: sağ alt deve tabanı yaprakları */}
      <g filter={`url(#${id}fg)`} transform={`rotate(${tiltR} 2600 2600)`}>
        <path d="M2640 2600 C2380 2200 2240 1800 2190 1430 C2340 1540 2450 1820 2540 2160 Z" fill={g.c(leaf)} />
        <path d="M2640 2600 C2360 2380 2140 2100 2050 1660 C2220 1720 2390 1980 2520 2300 Z" fill={g.sh(leaf, 0.2)} />
        <path d="M2660 2400 C2500 2040 2420 1700 2340 1370 C2500 1480 2610 1800 2660 2140 Z" fill={g.ti(leaf, 0.12)} />
        <path d="M2195 1440 C2300 1700 2380 1960 2460 2200" stroke={g.sh(leaf, 0.3)} strokeWidth={8} fill="none" />
      </g>
      {/* ön plan: alt toplantı masası kenarı + kupa (dikey kadrajların altını doldurur) */}
      <g filter={`url(#${id}fg)`}>
        <path d="M470 1990 L2190 1990 L2240 2096 L420 2096 Z" fill={g.c('#9A7250')} />
        <path d="M470 1990 L900 1990 L860 2096 L420 2096 Z" fill={g.sh('#9A7250', 0.1)} />
        <rect x={420} y={2096} width={1820} height={22} rx={8} fill={g.ti('#9A7250', 0.35)} />
        <rect x={420} y={2118} width={1820} height={Y1 - 2118} fill={g.sh('#7A5638', 0.2)} />
        <rect x={1500} y={1948} width={86} height={110} rx={14} fill={g.c('#23858B')} />
        <ellipse cx={1530} cy={2062} rx={60} ry={10} fill="#2C2638" opacity={0.3} />
        <rect x={840} y={2034} width={300} height={26} rx={4} fill={g.c('#F4F1EA')} />
        <rect x={880} y={2020} width={230} height={16} rx={4} fill={g.c('#CFDDEB')} />
      </g>

      {/* ortam derecelendirme (akşam/gece: karakterleri de sahne ışığına çeker) */}
      {ambient && L.ambient && <rect x={X0} y={-BLEED} width={X1 - X0} height={Y1 + BLEED} fill={L.ambient} style={{mixBlendMode: 'multiply'}} />}

      {/* ışık parlamaları (ekle) */}
      <g style={{mixBlendMode: 'screen'}}>
        {/* pencereden odaya yayılan sıcak ışık (karakterleri de sarar) */}
        <ellipse cx={WIN.x + 120} cy={WIN.y + 420} rx={1100} ry={900} fill={`url(#${id}bloom)`} opacity={0.14 * sun} />
        <circle cx={OFFICE.lamp.x + LAMP_HEAD.dx * 1.08} cy={OFFICE.lamp.y + LAMP_HEAD.dy * 1.08 + 20} r={130} fill={`url(#${id}bloom)`} opacity={0.5 * Math.min(1, L.lamp * glow)} />
        {L.pendant > 0.5 && <ellipse cx={1200} cy={360} rx={420} ry={90} fill={`url(#${id}bloom)`} opacity={0.4 * L.pendant * glow} />}
        {(g.time === 'night' || g.time === 'evening') && (
          <ellipse cx={BOARD.x + BOARD.w / 2} cy={BOARD.y + BOARD.h / 2} rx={BOARD.w * 0.75} ry={BOARD.h * 0.85} fill={`url(#${id}boardGlow)`} opacity={(g.time === 'night' ? 0.55 : 0.3) * glow} />
        )}
      </g>
    </g>
  );
};

export default Office;
