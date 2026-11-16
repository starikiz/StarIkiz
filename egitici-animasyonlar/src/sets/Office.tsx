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
/** Güneş lekesinin ön kenarı (zemin y) ve sola kayması — halının sağ kenarına taşar */
const PATCH_Y2 = 1960;
const PATCH_SHIFT = 380;
const P = (x: number, y: number, k: number): [number, number] => [VP.x + (x - VP.x) * k, VP.y + (y - VP.y) * k];
const pt = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/** Zeminde y satırındaki k çarpanı */
const kAt = (y: number) => (y - VP.y) / (WALL_Y - VP.y);

const BOARD = {x: 790, y: 650, w: 820, h: 500};
const BEZEL = 22;
const WIN = {x: 1940, y: 520, w: 360, h: 680}; // duvardaki pencere boşluğu
const WIN_K = 0.96; // camın duvar içindeki derinliği
const SHELF_A = {x1: 290, x2: 730, y: 660};
const SHELF_B = {x1: 210, x2: 760, y: 880};
const SHELF_K = 1.1;
/** Çalışma masası duvardan biraz açıkta (kb>1): arkasında bir kişi durabilir (deskInFront + elifAtDesk). top = duvar düzleminde tabla (≈0.75 m). */
const DESK = {x1: 1740, x2: 2400, top: 1262, kb: 1.06, kf: 1.24};
const CORNER_X = 96; // sol yan duvarın arka duvarla birleştiği köşe (16:9 geniş kadrajın hemen dışında)
const PENDANT_Y = 258; // lineer armatürün üst kenarı

const SHELF_B_FRONT_Y = P(0, SHELF_B.y, SHELF_K)[1];
const LAPTOP_AT = P(2020, DESK.top, 1.17);
const LAMP_AT = P(2180, DESK.top, 1.11);
const LAMP_S = 0.94;
const ROLLS_AT = P(1770, DESK.top, 1.2);
const MUG_AT = P(1905, DESK.top, 1.21);

/** Pafta tahtası (duvar ekranı / akıllı tahta) iç dikdörtgeni — `board` içeriği bu alana, YEREL koordinatla (0..w, 0..h) çizilir. */
export const OFFICE_BOARD = {
  ...BOARD,
  /** Yerel güvenli alan. elifBoard noktasında Elif'in işaret parmağı tahtaya sağ alttan girer: parmak ucu ≈ yerel (656, 450) (ölçüldü).
   *  Vurgulanan madde (ör. 3. adım) satır merkezi yerel y ≈ 430–445, sağ ucu x ≈ 640–665 olacak şekilde konursa parmak tam onu gösterir.
   *  El ve kol x > 640, y > 430 bölgesini örter; o köşeye içerik koymayın. */
  safe: {x: 36, y: 32, w: 650, h: 436},
  /** Parmak ucunun düştüğü yerel nokta (elifBoard + arms="point" + flip). Vurgu hapını (ör. x 312..664, y 412..468) bunun üstüne koyun. */
  pointAt: {x: 656, y: 450},
  surface: {light: '#F6F4EE', dark: '#132C42'},
  ink: {light: '#1E3247', dark: '#F4F1EA'},
} as const;

export type OfficeSpotName =
  | 'elifBoard'
  | 'center'
  | 'elifDesk'
  | 'elifAtDesk'
  | 'visitorChair'
  | 'visitorChairV'
  | 'visitorStand'
  | 'visitorStandBeside'
  | 'stariShelf'
  | 'stariSill'
  | 'stariBoardTop';

export type OfficeProps = SetProps & {
  /** Tahtanın içine (kırpılarak) çizilen içerik; koordinatlar tahtaya göre yerel: (0,0) sol üst, OFFICE.board.w × h. */
  board?: React.ReactNode;
  /** Tahta yüzeyi: 'light' (varsayılan, beyaz tahta) ya da 'dark' (lacivert ekran, seri zemini). */
  boardTone?: 'light' | 'dark';
  /** Ortam derecelendirme katmanı (ön katmanda karakterleri de akşam/gece tonuna çeker). Varsayılan: true. */
  ambient?: boolean;
  /** true: masa (tabla, ayaklar, laptop, kupa, paftalar, lamba) ÖN katmanda çizilir → `elifAtDesk` noktasındaki karakter masanın arkasında kalır.
   *  Laptop bu durumda arkadan görünür. Her iki katmana da aynı değeri verin. */
  deskInFront?: boolean;
  /** Dolu durma noktaları: arka katman bu noktalara pencere ışığı yönünde (sola kayık) yumuşak bir ek gölge düşürür. */
  occupied?: OfficeSpotName[];
};

const kRel = (y: number) => kAt(y) / kAt(1650); // zemin y'sindeki ölçek / ana zemin çizgisindeki ölçek

// ============================================================================ sabitler (sahne kodu bunlarla yerleştirir)
export const OFFICE = {
  size: {w: W, h: H},
  bleed: BLEED,
  /** Ayakta duran karakterlerin ana zemin çizgisi */
  floorY: 1650,
  wallBaseY: WALL_Y,
  vanishingPoint: VP,
  /** Bu mekânda karakter ölçeği (scale=1 ≈ 820 px → 0.85 ≈ 697 px; duvar düzleminde ≈ 319 px/m) */
  characterScale: 0.85,
  /** Zamana göre karakterlere verilecek kenar ışığı (anahtar ışık pencereden/sağdan) */
  rim: {
    morning: LOOKS.morning.rim,
    day: LOOKS.day.rim,
    evening: LOOKS.evening.rim,
    night: LOOKS.night.rim,
  } as Record<TimeOfDay, {color: string; side: 'left' | 'right'}>,
  spots: {
    /** Elif tahtanın sağında, tahtaya dönük işaret ediyor: <Elif pose="stand" arms="point" flip />. Parmak ucu tahtaya ~45 px girer (OFFICE.board.pointAt). */
    elifBoard: {x: 1725, y: 1650, scale: 0.85, facing: 'left'},
    /** Tahtanın önü (tahta boşken / anlatıcı kameraya konuşurken; tahtayı kapatır) */
    center: {x: 1230, y: 1700, scale: 0.85, facing: 'right'},
    /** Masanın önü, paftalarla laptop arası; pencereye/laptopa (sağa) döner: <Elif ... /> (flip YOK). Laptop ve lamba sağında açık kalır; Stari (stariSill) yüzünün karşısında. */
    elifDesk: {x: 1905, y: 1665, scale: 0.85 * kRel(1665), facing: 'right'},
    /** Masanın ARKASI (deskInFront ile): Elif laptopta çalışıyor; masa bel hizasından aşağısını örter. */
    elifAtDesk: {x: 2095, y: 1516, scale: 0.85 * kRel(1516), facing: 'left'},
    /** Ziyaretçi sandalyesi — karakterin kendi `sit` pozu (sandalye karaktere ait); x,y sandalyenin zemin ortası */
    visitorChair: {x: 600, y: 1690, scale: 0.85 * kRel(1690), facing: 'right'},
    /** YALNIZ 9:16: tahtanın önünde, kameraya yakın oturan ziyaretçi (Nermin/Hasan `sit`, sağa-yukarı bakar). Başı tahtanın alt çerçevesine biner, içeriği kapatmaz. */
    visitorChairV: {x: 1010, y: 1880, scale: 0.85 * kRel(1880), facing: 'right'},
    /** TEK ziyaretçi ayakta (Hasan Bey klasörüyle) — alt rafın konsolları arasında. visitorChair ile BİRLİKTE KULLANILMAZ (sandalyenin arkasına sıkışır); ikili düzen için visitorStandBeside. */
    visitorStand: {x: 385, y: 1640, scale: 0.85 * kRel(1640), facing: 'right'},
    /** İKİLİ düzen: ayaktaki ziyaretçi bitkinin önünde, oturan ziyaretçinin (visitorChair) solunda ~300 px payla. */
    visitorStandBeside: {x: 290, y: 1625, scale: 0.85 * kRel(1625), facing: 'right'},
    /** Stari alt rafta oturur (pose="sit", scale 0.3). Rafın ön kenarı ön katmandadır → Stari rafın "içine" oturur. */
    stariShelf: {x: 650, y: SHELF_B_FRONT_Y + 3, scale: 0.3, facing: 'left'},
    /** Stari pencere denizliğinde, laptopun solunda (şehir arkada). Elif elifDesk'te sağa bakarken yüz yüze gelirler. */
    stariSill: {x: 2030, y: 1206, scale: 0.3, facing: 'left'},
    /** Stari tahtanın üst çerçevesinin sağ ucunda oturur (pose="sit"); 9:16 orta/geniş kadrajın boş üst duvarını doldurur, tahtaya aşağı bakar. */
    stariBoardTop: {x: 1525, y: BOARD.y - BEZEL + 2, scale: 0.3, facing: 'left'},
  },
  /** Kritik objeler (taban çapası x,y; dikdörtgenler sol-üst + w/h) */
  board: OFFICE_BOARD,
  window: {...WIN},
  shelf: {upper: SHELF_A, lower: {...SHELF_B, frontY: SHELF_B_FRONT_Y}},
  hardHat: {x: 312, y: SHELF_B_FRONT_Y + 3},
  coreSample: {x: 445, y: SHELF_B_FRONT_Y + 3},
  rebarScanner: {x: 548, y: SHELF_B_FRONT_Y + 3},
  desk: {topBack: P(DESK.x1, DESK.top, DESK.kb), topFront: P(DESK.x1, DESK.top, DESK.kf)},
  laptop: {x: LAPTOP_AT[0], y: LAPTOP_AT[1]},
  lamp: {x: LAMP_AT[0], y: LAMP_AT[1]},
  blueprintsDesk: {x: ROLLS_AT[0], y: ROLLS_AT[1]},
  blueprintBasket: {x: 810, y: 1520},
  plant: {x: 60, y: 1530},
  clock: {x: 1782, y: 580, r: 60},
  pinboard: {x: 1672, y: 700, w: 220, h: 196},
  /** Sol yan duvarın köşesi (arka duvar x ≥ cornerX) */
  cornerX: CORNER_X,
  frames: {
    // CameraFrame: (x,y) kadraj merkezi; görünen alan = (1080/zoom × 1920/zoom) dikeyde, (1920/zoom × 1080/zoom) yatayda.
    vertical: {
      wide: {x: 1330, y: 1200, zoom: 0.78}, // kuruluş: tahta + Elif + visitorChairV (9:16 düzeni)
      medium: {x: 1335, y: 1300, zoom: 0.82}, // anlatım: tahta üstte (tam, solda ~75 ekran px pay), Elif sağda (yüzü sağ buton sütununun solunda), visitorChairV solda-önde
      board: {x: 1200, y: 905, zoom: 1.12}, // tahta yakın (diyagram okunur, iki yanda ~55 px pay) + Elif'in eli
      elif: {x: 1660, y: 1200, zoom: 1.5}, // Elif yakın (tahtanın sağ kenarı + pano)
      visitor: {x: 520, y: 1250, zoom: 1.2}, // Nermin/Hasan + raf (Stari) tepki planı
      shelf: {x: 480, y: 780, zoom: 2.1}, // YALNIZ obje insert'i: karot, tarayıcı, baret (visitorStand boşken)
      desk: {x: 2120, y: 1220, zoom: 1.5}, // masa, lamba, pencere (elifDesk / elifAtDesk / stariSill)
    },
    horizontal: {
      wide: {x: 1240, y: 1100, zoom: 0.84}, // bütün oda (kahraman kare): raflar, saat, pencere tam; Nermin'in ayakları ~50 px payla
      medium: {x: 1150, y: 860, zoom: 1.0}, // iki kişi + tahta, uyluk hizasından (ziyaretçi solda, Elif sağda)
      board: {x: 1330, y: 960, zoom: 1.3}, // tahta + Elif'in başı/omuzları
      visitor: {x: 640, y: 1200, zoom: 1.6}, // ziyaretçi tepki planı
      shelf: {x: 480, y: 800, zoom: 2.4}, // YALNIZ obje insert'i (visitorStand boşken)
      desk: {x: 2110, y: 1175, zoom: 1.75}, // masa / laptop / lamba / pencere (elifDesk'te baret üstünde ~80 px pay)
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
  lower: '#9DB0B3',
  ceiling: '#DCD2C2',
  trim: '#F1ECE3',
  floor: '#B98A5E',
  rug: '#5E8A8C',
  rugBorder: '#E9DCC4',
  bezel: '#3A4350',
  frame: '#F2F0EC', // pencere doğraması
  oak: '#D2AB7E',
  steel: '#4A5260',
  laminate: '#EAE6DF',
  cabinet: '#D8D0C3',
  shelf: '#C99A68',
};

/** Tahta yüzeyine (içerik dahil) uygulanan multiply: gece ≈ %82 parlaklık + soğuk (#E4E8F4 yönü) */
const BOARD_DIM: Partial<Record<TimeOfDay, string>> = {night: '#C4CCE0', evening: '#EEE6DC'};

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

  const lampOn = Math.min(1, L.lamp * glow) * (0.97 + 0.03 * seeded(frame, seed + 3, 0.7));
  const deskFront = !!p.deskInFront;

  // --- güneş lekeleri (pencere camlarından zemine, sağ arkadan gelen ışık sola-öne düşer)
  const sun = L.sun * glow;
  const patchK1 = kAt(1530);
  const patchK2 = kAt(PATCH_Y2);
  const patch = (x1: number, x2: number, shift: number): [number, number][] => [
    P(x1, WALL_Y, patchK1),
    P(x2, WALL_Y, patchK1),
    P(x2 - shift, WALL_Y, patchK2),
    P(x1 - shift, WALL_Y, patchK2),
  ];
  const patchL = patch(1700, 1830, PATCH_SHIFT);
  const patchR = patch(1846, 1972, PATCH_SHIFT);
  /** lekenin çekirdeği: kenarlardan %12 içeride */
  const patchIn = (q: [number, number][]): [number, number][] => {
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4;
    const cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    return q.map(([x, y]) => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.86] as [number, number]);
  };
  // halı hav çizgileri (perspektif yönünde, tohumlu)
  let rugPile = '';
  let rugPileHi = '';
  for (let i = 0; i < 28; i++) {
    const xw = 610 + hash01(i, 31) * 670;
    const k1 = rugK1 + 0.08 + hash01(i, 32) * (rugK2 - rugK1 - 0.3);
    const k2 = k1 + 0.05 + hash01(i, 33) * 0.08;
    const seg = `M${pt(P(xw, WALL_Y, k1))} L${pt(P(xw, WALL_Y, k2))} `;
    if (i % 3 === 0) rugPileHi += seg;
    else rugPile += seg;
  }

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
          <stop offset="0" stopColor={mix(L.sunColor, '#FFD9A0', 0.6)} stopOpacity={0.95} />
          <stop offset="1" stopColor={mix(L.sunColor, '#FFD9A0', 0.6)} stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={id + 'rugG'} gradientUnits="userSpaceOnUse" x1={500} y1={0} x2={1500} y2={0}>
          <stop offset="0" stopColor={g.sh(COL.rug, 0.12)} />
          <stop offset="0.55" stopColor={g.c(COL.rug)} />
          <stop offset="1" stopColor={g.ti(COL.rug, 0.16)} />
        </linearGradient>
        <linearGradient id={id + 'rugB'} gradientUnits="userSpaceOnUse" x1={500} y1={0} x2={1500} y2={0}>
          <stop offset="0" stopColor={g.sh(COL.rugBorder, 0.1)} />
          <stop offset="0.6" stopColor={g.c(COL.rugBorder)} />
          <stop offset="1" stopColor={g.ti(COL.rugBorder, 0.3)} />
        </linearGradient>
        <filter id={id + 'crisp'} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={3} />
        </filter>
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
        <filter id={id + 'roller'} x="-50%" y="-5%" width="200%" height="110%">
          <feGaussianBlur stdDeviation={40} />
        </filter>
        <filter id={id + 'spotSh'} x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
        <linearGradient id={id + 'vigV'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A3A30" stopOpacity={0.09} />
          <stop offset="0.35" stopColor="#4A3A30" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id + 'vigH'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4A3A30" stopOpacity={0.1} />
          <stop offset="0.28" stopColor="#4A3A30" stopOpacity={0} />
          <stop offset="0.8" stopColor="#4A3A30" stopOpacity={0} />
          <stop offset="1" stopColor="#4A3A30" stopOpacity={0.05} />
        </linearGradient>
        <linearGradient id={id + 'sideWall'} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor={g.sh(COL.wall, 0.1)} />
          <stop offset="1" stopColor={g.sh(COL.wall, 0.2)} />
        </linearGradient>
        <linearGradient id={id + 'bezelG'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={g.ti(COL.bezel, 0.18)} />
          <stop offset="0.12" stopColor={g.c(COL.bezel)} />
          <stop offset="1" stopColor={g.sh(COL.bezel, 0.12)} />
        </linearGradient>
      </defs>

      {/* ---------------- tavan + korniş */}
      <rect x={X0} y={-BLEED} width={X1 - X0} height={CEIL + BLEED} fill={g.c(COL.ceiling)} />
      <rect x={X0} y={CEIL - 60} width={X1 - X0} height={60} fill={g.sh(COL.ceiling, 0.08)} opacity={0.6} />
      <rect x={X0} y={CEIL} width={X1 - X0} height={26} fill={g.c(COL.trim)} />
      <rect x={X0} y={CEIL} width={X1 - X0} height={6} fill={g.ti(COL.trim, 0.4)} />
      <rect x={X0} y={CEIL + 20} width={X1 - X0} height={6} fill={g.sh(COL.trim, 0.12)} />

      {/* ---------------- duvar (üst) */}
      <rect x={X0} y={CEIL + 26} width={X1 - X0} height={DADO - CEIL - 26} fill={`url(#${id}wall)`} />
      {/* sıva dokusu: büyük yumuşak lekeler + rulo izleri (dikey, çok geniş, yumuşak) */}
      {[
        [300, 420, 380, 160, 0.1, 'dark'],
        [1500, 330, 420, 130, 0.08, 'dark'],
        [980, 1160, 560, 90, 0.08, 'dark'],
        [1880, 760, 300, 260, 0.1, 'spot'],
        [620, 560, 260, 200, 0.09, 'spot'],
        [2350, 360, 300, 160, 0.09, 'dark'],
        [1180, 520, 360, 220, 0.12, 'spot'],
        [1500, 980, 260, 160, 0.08, 'dark'],
      ].map(([cx, cy, rx, ry, o, t], i) => (
        <ellipse key={i} cx={cx as number} cy={cy as number} rx={rx as number} ry={ry as number} fill={`url(#${id}${t})`} opacity={o as number} />
      ))}
      <g filter={`url(#${id}roller)`}>
        {[
          [180, 150, '#000'],
          [700, 120, '#FFF'],
          [1380, 170, '#000'],
          [2020, 140, '#FFF'],
        ].map(([x, w, c], i) => (
          <rect key={i} x={x as number} y={CEIL + 40} width={w as number} height={DADO - CEIL - 60} fill={c as string} opacity={0.04} />
        ))}
      </g>
      {/* çok ince sıva benekleri */}
      <g fill={g.sh(COL.wall, 0.14)} opacity={0.4}>
        {Array.from({length: 46}, (_, i) => (
          <ellipse key={i} cx={-100 + hash01(i, 1) * 2600} cy={230 + hash01(i, 2) * 960} rx={2 + hash01(i, 3) * 4} ry={1 + hash01(i, 4) * 2} />
        ))}
      </g>
      {/* oda vinyeti: tavana ve iki yana doğru %8 koyulaşma */}
      <rect x={X0} y={CEIL + 26} width={X1 - X0} height={DADO - CEIL - 26} fill={`url(#${id}vigV)`} />
      <rect x={X0} y={CEIL + 26} width={X1 - X0} height={DADO - CEIL - 26} fill={`url(#${id}vigH)`} />
      {/* pencereden duvara yayılan sıcak ışık */}
      <ellipse cx={WIN.x + 40} cy={WIN.y + 380} rx={520} ry={520} fill={`url(#${id}warm)`} opacity={0.22 * sun} />
      <rect x={X0} y={CEIL + 26} width={X1 - X0} height={110} fill={`url(#${id}aoTop)`} />

      {/* ---------------- lambri (alt duvar) + çıta + süpürgelik */}
      <rect x={X0} y={DADO} width={X1 - X0} height={SKIRT - DADO} fill={`url(#${id}lower)`} />
      {/* lambri panelleri: yüz %3 açık, üst/sol iç gölge, alt/sağ ışık kenarı */}
      {Array.from({length: 15}, (_, i) => -160 + i * 190).map((px) => {
        const py = DADO + 44;
        const ph = SKIRT - DADO - 80;
        return (
          <g key={px}>
            <rect x={px} y={py} width={150} height={ph} rx={3} fill={g.ti(COL.lower, 0.07)} />
            <rect x={px} y={py} width={150} height={6} fill={g.sh(COL.lower, 0.15)} />
            <rect x={px} y={py} width={6} height={ph} fill={g.sh(COL.lower, 0.12)} />
            <rect x={px} y={py + ph - 4} width={150} height={4} fill={g.ti(COL.lower, 0.3)} />
            <rect x={px + 146} y={py + 4} width={4} height={ph - 4} fill={g.ti(COL.lower, 0.24)} />
          </g>
        );
      })}
      {/* pencere altındaki lambriye sıcak güneş taşması */}
      {sun > 0.01 && <ellipse cx={WIN.x + 120} cy={DADO + 120} rx={420} ry={150} fill={`url(#${id}warm)`} opacity={0.28 * sun} style={{mixBlendMode: 'screen'}} />}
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

      {/* ---------------- sol yan duvar (perspektifte geri çekilir; köşe CORNER_X) */}
      <SideWall g={g} id={id} />

      {/* halı: kalınlık şeridi, 3 tonlu bantlar (pencereden uzak sol koyu, sağ ılık), perspektife uyan seyrek hav çizgileri */}
      <polygon points={poly(rug.map(([x, y]) => [x - 30, y + 14] as [number, number]))} fill="#2C2638" opacity={0.22} filter={`url(#${id}soft)`} />
      <polygon points={poly([rug[3], rug[2], [rug[2][0] + 2, rug[2][1] + 9], [rug[3][0] - 2, rug[3][1] + 9]])} fill={g.sh(COL.rugBorder, 0.3)} />
      <polygon points={poly([rug[1], rug[2], [rug[2][0] + 2, rug[2][1] + 9], [rug[1][0] + 1, rug[1][1] + 5]])} fill={g.sh(COL.rugBorder, 0.18)} />
      <polygon points={poly(rug)} fill={`url(#${id}rugB)`} />
      <polygon points={poly(rugIn)} fill={`url(#${id}rugG)`} />
      {/* pencereden uzak (sol-arka) koyu bant */}
      <polygon points={poly([rugIn[0], P(800, WALL_Y, rugK1 + 0.06), P(760, WALL_Y, rugK2 - 0.08), rugIn[3]])} fill={g.sh(COL.rug, 0.14)} opacity={0.7} />
      <path d={rugPile} stroke={g.sh(COL.rug, 0.2)} strokeWidth={2} opacity={0.3} fill="none" />
      <path d={rugPileHi} stroke={g.ti(COL.rug, 0.3)} strokeWidth={2} opacity={0.25} fill="none" />
      <polygon points={poly([P(640, WALL_Y, rugK1 + 0.12), P(1250, WALL_Y, rugK1 + 0.12), P(1250, WALL_Y, rugK2 - 0.16), P(640, WALL_Y, rugK2 - 0.16)])} fill="none" stroke={g.ti(COL.rug, 0.28)} strokeWidth={5} />
      <polygon points={poly([P(652, WALL_Y, rugK1 + 0.14), P(1238, WALL_Y, rugK1 + 0.14), P(1238, WALL_Y, rugK2 - 0.18), P(652, WALL_Y, rugK2 - 0.18)])} fill="none" stroke={g.sh(COL.rug, 0.2)} strokeWidth={2} opacity={0.5} />
      {/* ön kenar ışık çizgisi */}
      <path d={`M${pt(rug[3])} L${pt(rug[2])}`} stroke={g.ti(COL.rugBorder, 0.5)} strokeWidth={3} />
      {/* güneş lekeleri: yumuşak düşüş + keskin sıcak çekirdek (halının sağ kenarına taşar) */}
      {sun > 0.01 && (
        <g style={{mixBlendMode: 'screen'}}>
          <g opacity={Math.min(1, 0.9 * sun)} filter={`url(#${id}soft)`}>
            <polygon points={poly(patchL)} fill={`url(#${id}patch)`} />
            <polygon points={poly(patchR)} fill={`url(#${id}patch)`} />
          </g>
          <g opacity={Math.min(1, 0.42 * sun)} filter={`url(#${id}crisp)`}>
            <polygon points={poly(patchIn(patchL))} fill={mix(L.sunColor, '#FFE3B0', 0.5)} />
            <polygon points={poly(patchIn(patchR))} fill={mix(L.sunColor, '#FFE3B0', 0.5)} />
          </g>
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
      <WallAC x={2300} y={248} g={g} w={300} />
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
      <g transform="translate(0 -18)">
        <rect x={350} y={268} width={250} height={178} rx={4} fill="#2C2638" opacity={0.14} transform="translate(-10 10)" />
        <rect x={350} y={268} width={250} height={178} rx={4} fill={g.c('#7A5636')} />
        <rect x={350} y={268} width={8} height={178} fill={g.sh('#7A5636')} />
        <rect x={592} y={268} width={8} height={178} fill={g.ti('#7A5636', 0.25)} />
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
            <path d={`M1000 198 L1000 ${PENDANT_Y} M1400 198 L1400 ${PENDANT_Y}`} stroke={g.c('#5A606A')} strokeWidth={2} />
            <rect x={940} y={PENDANT_Y} width={520} height={22} rx={10} fill={g.c('#3A404A')} />
            <rect x={940} y={PENDANT_Y} width={520} height={5} rx={2} fill={g.ti('#3A404A', 0.3)} />
            <rect x={950} y={PENDANT_Y + 18} width={500} height={8} rx={4} fill={mix('#D9D3C8', '#FFF6E2', Math.min(1, pl * 1.2))} />
            <ellipse cx={1200} cy={PENDANT_Y + 120} rx={560} ry={200} fill={`url(#${id}spot)`} opacity={0.22 * pl} style={{mixBlendMode: 'screen'}} />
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
              <Binder key={i} x={318 + i * 40} y={yb} w={36} h={122 + ((i * 7) % 3) * 9} color={c} g={g} tilt={i === cols.length - 1 ? 9 : 0} />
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
        <rect x={BOARD.x - BEZEL} y={BOARD.y - BEZEL} width={BOARD.w + 2 * BEZEL} height={BOARD.h + 2 * BEZEL} rx={14} fill={`url(#${id}bezelG)`} />
        <rect x={BOARD.x - BEZEL} y={BOARD.y - BEZEL} width={14} height={BOARD.h + 2 * BEZEL} rx={7} fill={g.sh(COL.bezel, 0.12)} />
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
          {/* akşam/gece: yüzey + içerik hafifçe kısılır ve soğur (ekran yine okunur, "çıkartma" gibi parlamaz) */}
          {BOARD_DIM[time] && <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} fill={BOARD_DIM[time]!} style={{mixBlendMode: 'multiply'}} />}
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
        {/* kısa kablo: tahtanın sol alt köşesinden duvar prizine (lambri çıtasını geçmez) */}
        <path d={`M${BOARD.x + 52} ${BOARD.y + BOARD.h + BEZEL - 2} C${BOARD.x + 50} ${BOARD.y + BOARD.h + BEZEL + 18} ${BOARD.x + 70} ${BOARD.y + BOARD.h + BEZEL + 14} ${BOARD.x + 72} ${BOARD.y + BOARD.h + BEZEL + 26}`} stroke={g.c('#4A5260')} strokeWidth={5} fill="none" strokeLinecap="round" />
        <rect x={BOARD.x + 56} y={BOARD.y + BOARD.h + BEZEL + 20} width={34} height={22} rx={4} fill={g.c(COL.trim)} />
        <rect x={BOARD.x + 56} y={BOARD.y + BOARD.h + BEZEL + 20} width={7} height={22} rx={3} fill={g.sh(COL.trim, 0.15)} />
        <rect x={BOARD.x + 86} y={BOARD.y + BOARD.h + BEZEL + 22} width={3} height={18} fill={g.ti(COL.trim, 0.5)} />
      </g>

      {/* ---------------- priz + masa kablosu */}
      <g>
        <rect x={1890} y={1392} width={52} height={40} rx={6} fill={g.c(COL.trim)} />
        <rect x={1890} y={1392} width={10} height={40} rx={4} fill={g.sh(COL.trim, 0.15)} />
        <circle cx={1906} cy={1412} r={6} fill={g.sh(COL.trim, 0.3)} />
        <circle cx={1926} cy={1412} r={6} fill={g.sh(COL.trim, 0.3)} />
        <path d="M1926 1414 C1930 1440 1950 1452 1980 1446" stroke={g.c('#2E343D')} strokeWidth={5} fill="none" strokeLinecap="round" />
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

      {/* ---------------- çalışma masası (gölge her zaman arkada; gövde deskInFront ise ön katmanda) */}
      {/* masa lambasının duvara vurduğu sıcak yıkama (gündüz hafif, akşam/gece belirgin) */}
      <ellipse cx={LAMP_AT[0] - 60 * LAMP_S} cy={1180} rx={170} ry={115} fill={`url(#${id}lampG)`} opacity={(night ? 0.55 : 0.28) * lampOn} style={{mixBlendMode: 'screen'}} />
      <DeskShadow g={g} id={id} />
      {!deskFront && <DeskGroup g={g} id={id} frame={frame} seed={seed} lampOn={lampOn} night={night} rear={false} />}

      {/* ---------------- dolu noktalara pencere ışığı yönünde ek temas gölgesi */}
      {(p.occupied ?? []).map((n) => {
        const sp = OFFICE.spots[n];
        if (n === 'stariShelf' || n === 'stariSill' || n === 'stariBoardTop' || (n === 'elifAtDesk' && !deskFront)) return null;
        const sc = sp.scale ?? OFFICE.characterScale;
        const sit = n === 'visitorChair' || n === 'visitorChairV';
        return <ellipse key={n} cx={sp.x - 40 * sc} cy={sp.y + 4} rx={(sit ? 150 : 110) * sc} ry={16 * sc} fill="#2C2638" opacity={0.12} filter={`url(#${id}spotSh)`} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------- sol yan duvar
const SideWall: React.FC<{g: Grade; id: string}> = ({g, id}) => {
  const kE = (VP.x + BLEED + 40) / (VP.x - CORNER_X); // sol taşkın kenarına kadar
  const S = (y: number, k: number) => P(CORNER_X, y, k);
  const band = (y1: number, y2: number) => [S(y1, 1), S(y1, kE), S(y2, kE), S(y2, 1)].map(pt).join(' ');
  const line = (y: number) => `M${pt(S(y, 1))} L${pt(S(y, kE))}`;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'cornerAO'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3A2E40" stopOpacity={0.16} />
          <stop offset="1" stopColor="#3A2E40" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* arka duvarda köşe gölgesi */}
      <rect x={CORNER_X} y={CEIL} width={70} height={WALL_Y - CEIL} fill={`url(#${id}cornerAO)`} />
      {/* tavan + korniş */}
      <polygon points={[S(CEIL, 1), S(CEIL, kE), [-BLEED * 2, -BLEED], [CORNER_X, -BLEED]].map((q) => pt(q as [number, number])).join(' ')} fill={g.sh(COL.ceiling, 0.05)} />
      <polygon points={band(CEIL, CEIL + 26)} fill={g.sh(COL.trim, 0.06)} />
      <path d={line(CEIL + 24)} stroke={g.sh(COL.trim, 0.2)} strokeWidth={5} />
      {/* üst duvar */}
      <polygon points={band(CEIL + 26, DADO - 6)} fill={`url(#${id}sideWall)`} />
      {/* çıta, lambri, süpürgelik */}
      <polygon points={band(DADO - 6, DADO + 16)} fill={g.sh(COL.trim, 0.08)} />
      <path d={line(DADO - 5)} stroke={g.ti(COL.trim, 0.3)} strokeWidth={4} />
      <polygon points={band(DADO + 16, SKIRT)} fill={g.sh(COL.lower, 0.14)} />
      {[1.07, 1.16, 1.25].map((k) => (
        <polygon key={k} points={[S(DADO + 44, k), S(DADO + 44, k + 0.065), S(SKIRT - 36, k + 0.065), S(SKIRT - 36, k)].map(pt).join(' ')} fill={g.sh(COL.lower, 0.08)} stroke={g.sh(COL.lower, 0.24)} strokeWidth={2} />
      ))}
      <polygon points={band(SKIRT, WALL_Y)} fill={g.sh(COL.trim, 0.1)} />
      <path d={line(WALL_Y)} stroke="#2C2638" strokeWidth={6} opacity={0.18} />
      {/* köşe çizgisi */}
      <path d={`M${CORNER_X} ${CEIL} L${CORNER_X} ${WALL_Y}`} stroke={g.ti(COL.wall, 0.2)} strokeWidth={3} opacity={0.8} />
    </g>
  );
};

// ---------------------------------------------------------------------------- çalışma masası
const CAB = COL.cabinet;
const DeskShadow: React.FC<{g: Grade; id: string}> = ({id}) => {
  const sh = [P(DESK.x1 - 30, WALL_Y, DESK.kb), P(DESK.x2, WALL_Y, DESK.kb), P(DESK.x2 - 40, WALL_Y, DESK.kf + 0.04), P(DESK.x1 - 90, WALL_Y, DESK.kf + 0.04)];
  return <polygon points={sh.map(pt).join(' ')} fill="#2C2638" opacity={0.26} filter={`url(#${id}soft)`} />;
};

const DeskGroup: React.FC<{g: Grade; id: string; frame: number; seed: number; lampOn: number; night: boolean; rear: boolean}> = ({g, id, frame, seed, lampOn, night, rear}) => {
  const poly = (ps: [number, number][]) => ps.map(pt).join(' ');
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
  const pedX = 2130;
  const pedF = [P(pedX, DESK.top + TH, DESK.kf - 0.02), P(pedX + 164, DESK.top + TH, DESK.kf - 0.02), P(pedX + 164, WALL_Y, DESK.kf - 0.02), P(pedX, WALL_Y, DESK.kf - 0.02)];
  const pedS = [P(pedX, DESK.top + TH, DESK.kb + 0.01), P(pedX, DESK.top + TH, DESK.kf - 0.02), P(pedX, WALL_Y, DESK.kf - 0.02), P(pedX, WALL_Y, DESK.kb + 0.01)];
  const modesty = [P(DESK.x1 + 24, DESK.top + TH, DESK.kb + 0.02), P(pedX, DESK.top + TH, DESK.kb + 0.02), P(pedX, DESK.top + 170, DESK.kb + 0.02), P(DESK.x1 + 24, DESK.top + 170, DESK.kb + 0.02)];
  const lampHead = {x: LAMP_AT[0] + LAMP_HEAD.dx * LAMP_S, y: LAMP_AT[1] + LAMP_HEAD.dy * LAMP_S};
  const pool = {x: lampHead.x - 30, y: P(0, DESK.top, 1.15)[1] + 4};
  return (
    <g>
      <defs>
        <radialGradient id={id + 'dkPool'}>
          <stop offset="0" stopColor="#FFD08A" stopOpacity={1} />
          <stop offset="0.5" stopColor="#FFC070" stopOpacity={0.45} />
          <stop offset="1" stopColor="#FFC070" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id + 'dkCone'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.5} />
          <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id + 'cabF'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={g.sh(CAB, 0.06)} />
          <stop offset="0.7" stopColor={g.c(CAB)} />
          <stop offset="1" stopColor={g.ti(CAB, 0.18)} />
        </linearGradient>
        <radialGradient id={id + 'bulb'}>
          <stop offset="0" stopColor="#FFF4D6" stopOpacity={1} />
          <stop offset="0.35" stopColor="#FFD08A" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFC070" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* zemin temas gölgeleri (ışık sağdan → sola kayık) */}
      <g filter={`url(#${id}soft)`}>
        <polygon points={poly([P(pedX - 40, WALL_Y, DESK.kb + 0.01), P(pedX + 150, WALL_Y, DESK.kb + 0.01), P(pedX + 130, WALL_Y, DESK.kf + 0.02), P(pedX - 70, WALL_Y, DESK.kf + 0.02)])} fill="#2C2638" opacity={0.3} />
        <ellipse cx={(legF[2][0] + legF[3][0]) / 2 - 22} cy={legF[2][1] + 4} rx={34} ry={7} fill="#2C2638" opacity={0.4} />
        <ellipse cx={(legB[2][0] + legB[3][0]) / 2 - 18} cy={legB[2][1] + 3} rx={26} ry={5} fill="#2C2638" opacity={0.3} />
      </g>
      <polygon points={poly(legB)} fill={g.sh(COL.steel)} />
      <polygon points={poly(modesty)} fill={g.sh(CAB, 0.3)} />
      <polygon points={poly([modesty[0], modesty[1], [modesty[1][0], modesty[1][1] + 30], [modesty[0][0], modesty[0][1] + 30]])} fill="#2C2638" opacity={0.16} />
      {/* çekmeceli dolap: sol yan (pencereye ters → gölge), ön yüz (orta, sağa doğru aydınlanır), sağ kenar ışığı */}
      <polygon points={poly(pedS)} fill={g.sh(CAB, 0.2)} />
      <polygon points={poly([pedS[0], pedS[1], [pedS[1][0], pedS[1][1] + 26], [pedS[0][0], pedS[0][1] + 26]])} fill="#2C2638" opacity={0.18} />
      <polygon points={poly(pedF)} fill={`url(#${id}cabF)`} />
      <polygon points={poly([pedF[1], [pedF[1][0] - 7, pedF[1][1]], [pedF[2][0] - 7, pedF[2][1]], pedF[2]])} fill={g.ti(CAB, 0.45)} />
      {/* tabla altı karanlık girinti */}
      <polygon points={poly([pedF[0], pedF[1], [pedF[1][0], pedF[1][1] + 18], [pedF[0][0], pedF[0][1] + 18]])} fill="#2C2638" opacity={0.18} />
      {/* baza (süpürgelik) */}
      <polygon points={poly([[pedF[3][0], pedF[3][1] - 16], [pedF[2][0], pedF[2][1] - 16], pedF[2], pedF[3]])} fill={g.sh(CAB, 0.32)} />
      {[0.3, 0.6].map((t) => {
        const y = DESK.top + TH + (WALL_Y - DESK.top - TH) * t;
        const a = P(pedX + 6, y, DESK.kf - 0.02);
        const b = P(pedX + 158, y, DESK.kf - 0.02);
        return (
          <g key={t}>
            <path d={`M${pt(a)} L${pt(b)}`} stroke={g.sh(CAB, 0.34)} strokeWidth={4} />
            <path d={`M${a[0]} ${a[1] + 4} L${b[0]} ${b[1] + 4}`} stroke={g.ti(CAB, 0.5)} strokeWidth={2} />
          </g>
        );
      })}
      {[0.15, 0.45, 0.76].map((t) => {
        const y = DESK.top + TH + (WALL_Y - DESK.top - TH) * t;
        const c = P(pedX + 82, y, DESK.kf - 0.02);
        return (
          <g key={t}>
            <rect x={c[0] - 30} y={c[1] - 1} width={56} height={9} rx={4.5} fill="#2C2638" opacity={0.22} />
            <rect x={c[0] - 28} y={c[1] - 5} width={56} height={9} rx={4.5} fill={g.c('#8A94A2')} />
            <rect x={c[0] - 24} y={c[1] - 5} width={48} height={3} rx={1.5} fill={g.ti('#8A94A2', 0.5)} />
          </g>
        );
      })}
      {/* tabla alt yüzünün masa altına düşürdüğü gölge */}
      <polygon points={poly([dTopB1b, P(DESK.x2, DESK.top + TH, DESK.kb), P(DESK.x2, DESK.top + TH + 60, DESK.kb + 0.02), P(DESK.x1, DESK.top + TH + 60, DESK.kb + 0.02)])} fill="#2C2638" opacity={0.12} />
      <polygon points={poly([dTopB1, dTopF1, dTopF1b, dTopB1b])} fill={g.sh(COL.oak, 0.12)} />
      <polygon points={poly([dTopB1, dTopB2, dTopF2, dTopF1])} fill={g.c(COL.oak)} />
      <polygon points={poly([dTopB1, dTopB2, P(DESK.x2, DESK.top, DESK.kb + 0.05), P(DESK.x1, DESK.top, DESK.kb + 0.05)])} fill={g.sh(COL.oak, 0.06)} />
      <polygon points={poly([dTopF1, dTopF2, dTopF2b, dTopF1b])} fill={g.ti(COL.oak, 0.2)} />
      <path d={`M${pt(dTopF1)} L${pt(dTopF2)}`} stroke={g.ti(COL.oak, 0.6)} strokeWidth={3} />
      <polygon points={poly(legF)} fill={g.c(COL.steel)} />
      <polygon points={poly([legF[1], [legF[1][0] - 5, legF[1][1]], [legF[2][0] - 5, legF[2][1]], legF[2]])} fill={g.ti(COL.steel, 0.3)} />
      {/* masa üstü: lamba havuzu, paftalar, laptop, kupa, lamba */}
      <ellipse cx={pool.x} cy={pool.y} rx={night ? 350 : 160} ry={night ? 44 : 24} fill={`url(#${id}dkPool)`} opacity={(night ? 0.75 : 0.6) * lampOn} style={{mixBlendMode: 'screen'}} />
      <BlueprintRoll x={ROLLS_AT[0]} y={ROLLS_AT[1]} s={1.17} len={160} r={16} g={g} />
      <BlueprintRoll x={ROLLS_AT[0] + 10} y={ROLLS_AT[1] - 33} s={1.12} len={140} r={15} color="#F2EEE4" g={g} />
      <Laptop x={LAPTOP_AT[0]} y={LAPTOP_AT[1]} s={1.0} g={g} frame={frame} rear={rear} />
      <Mug x={MUG_AT[0]} y={MUG_AT[1]} s={1.1} g={g} frame={frame} seed={seed} />
      <DeskLamp x={LAMP_AT[0]} y={LAMP_AT[1]} s={LAMP_S} g={g} on={lampOn} />
      <polygon
        points={`${lampHead.x - 34},${lampHead.y + 10} ${lampHead.x + 30},${lampHead.y - 6} ${pool.x + 160},${pool.y} ${pool.x - 160},${pool.y}`}
        fill={`url(#${id}dkCone)`}
        opacity={(night ? 0.6 : 0.4) * lampOn}
        style={{mixBlendMode: 'screen'}}
      />
      {/* her zaman yanan sıcak ampul + 40 px parıltı */}
      <circle cx={lampHead.x} cy={lampHead.y + 3} r={40} fill={`url(#${id}bulb)`} opacity={0.55 + 0.45 * lampOn} style={{mixBlendMode: 'screen'}} />
      <ellipse cx={lampHead.x} cy={lampHead.y + 2} rx={9} ry={5} fill="#FFF6DE" />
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
          <path d={`M${bx - 6} ${y + 20} L${bx + 6} ${y + 20} L${bx + 6} ${y + 76} C${bx + 6} ${y + 80} ${bx - 6} ${y + 80} ${bx - 6} ${y + 76} Z`} fill={g.c(COL.steel)} />
          <path d={`M${bx - 6} ${y + 20} L${bx - 1} ${y + 20} L${bx - 1} ${y + 78} L${bx - 6} ${y + 76} Z`} fill={g.sh(COL.steel, 0.15)} />
          <path d={`M${bx + 3} ${y + 22} L${bx + 3} ${y + 74}`} stroke={g.ti(COL.steel, 0.45)} strokeWidth={2} />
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
const FG_T = 2068; // ön plan masasının üst kenarı (dikey kadrajlarda yalnızca bir şerit görünür)
const FG_WOOD = '#9A7250';
const Front: React.FC<LayerProps> = (p) => {
  const {g, id, frame, glow, seed} = p;
  const L = g.look;
  const sun = L.sun * glow;
  const ambient = p.ambient ?? true;
  const night = g.time === 'night' || g.time === 'evening';
  const lampOn = Math.min(1, L.lamp * glow) * (0.97 + 0.03 * seeded(frame, seed + 3, 0.7));
  const X0 = -BLEED;
  const X1 = W + BLEED;
  const Y1 = H + BLEED;
  // ışık hüzmeleri: pencere camından zemindeki lekelere
  const glTop = P(0, WIN.y, WIN_K)[1] + 150;
  const glBot = P(0, WIN.y + WIN.h, WIN_K)[1] - 20;
  const fl = (xw: number, k: number) => P(xw, WALL_Y, k);
  const k2 = kAt(PATCH_Y2);
  const beams = [
    [
      [WIN.x + 20, glTop],
      [WIN.x + 160, glTop],
      fl(1830 - PATCH_SHIFT, k2),
      fl(1700 - PATCH_SHIFT, k2),
    ],
    [
      [WIN.x + 180, glTop],
      [WIN.x + 310, glTop],
      fl(1972 - PATCH_SHIFT, k2),
      fl(1846 - PATCH_SHIFT, k2),
    ],
  ] as [number, number][][];
  // hüzmelerin içindeki daha parlak çekirdek şeritleri
  const cores = beams.map((b) => {
    const l = (a: [number, number], c: [number, number], t: number) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t] as [number, number];
    return [l(b[0], b[1], 0.3), l(b[0], b[1], 0.62), l(b[3], b[2], 0.6), l(b[3], b[2], 0.32)];
  });
  // toz zerreleri (hüzme içinde süzülür)
  const motes = Array.from({length: 40}, (_, i) => {
    const t = hash01(i, 11 + seed);
    const lane = i % 2;
    const bm = beams[lane];
    const topX = bm[0][0] + (bm[1][0] - bm[0][0]) * hash01(i, 12);
    const botX = bm[3][0] + (bm[2][0] - bm[3][0]) * hash01(i, 12);
    const fast = i % 4 === 0; // her dört zerreden biri fark edilir hızda süzülür
    const sp = fast ? 1.6 : 1;
    const x = topX + (botX - topX) * t + seeded(frame, seed + i * 0.71, (0.35 + (i % 5) * 0.08) * sp) * (fast ? 44 : 26);
    const y = glTop + (bm[2][1] - glTop) * t + seeded(frame, seed + i * 1.37 + 4, (0.28 + (i % 3) * 0.07) * sp) * (fast ? 40 : 22);
    const o = (0.6 + 0.3 * (0.5 + 0.5 * seeded(frame, seed + i * 2.3, 0.9))) * (1 - t * 0.45);
    return {x, y, r: 3 + hash01(i, 13) * 3, o};
  });

  // ön plan (bulanık) — sol: yan sehpa üstünde klasör + kupa; sağ: deve tabanı yaprakları; alt: toplantı masası kenarı
  const leaf = '#3F7448';
  const tiltR = seeded(frame, seed + 9, 0.4) * 1.2;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'beam'} x1="0.8" y1="0" x2="0.2" y2="1">
          {/* camın önünde zayıf (şehir okunur), denizlik altında en yoğun, zemine doğru söner */}
          <stop offset="0" stopColor={mix(L.sunColor, '#FFCF86', 0.55)} stopOpacity={0.1} />
          <stop offset="0.36" stopColor={mix(L.sunColor, '#FFCF86', 0.55)} stopOpacity={0.3} />
          <stop offset="0.48" stopColor={mix(L.sunColor, '#FFCF86', 0.55)} stopOpacity={0.85} />
          <stop offset="0.72" stopColor={mix(L.sunColor, '#FFCF86', 0.55)} stopOpacity={0.4} />
          <stop offset="1" stopColor={L.sunColor} stopOpacity={0} />
        </linearGradient>
        <filter id={id + 'fg'} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={11} />
        </filter>
        <filter id={id + 'fgT'} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={7} />
        </filter>
        <linearGradient id={id + 'fgFront'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={g.sh(FG_WOOD, 0.14)} />
          <stop offset="0.25" stopColor={g.sh(FG_WOOD, 0.26)} />
          <stop offset="1" stopColor={g.sh(FG_WOOD, 0.34)} />
        </linearGradient>
        <linearGradient id={id + 'falloff'} gradientUnits="userSpaceOnUse" x1={1600} y1={0} x2={-200} y2={0}>
          <stop offset="0" stopColor="#E9DDF0" stopOpacity={0} />
          <stop offset="1" stopColor="#D9C9E6" stopOpacity={1} />
        </linearGradient>
        <radialGradient id={id + 'pool'}>
          <stop offset="0" stopColor="#FFE2B0" stopOpacity={1} />
          <stop offset="0.6" stopColor="#FFE2B0" stopOpacity={0.4} />
          <stop offset="1" stopColor="#FFE2B0" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'cyan'}>
          <stop offset="0" stopColor="#9FE3FF" stopOpacity={1} />
          <stop offset="1" stopColor="#9FE3FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id + 'downCone'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9C4" stopOpacity={1} />
          <stop offset="1" stopColor="#FFE9C4" stopOpacity={0} />
        </linearGradient>
        <filter id={id + 'beamBlur'} x="-20%" y="-10%" width="140%" height="120%">
          <feGaussianBlur stdDeviation={5} />
        </filter>
        <filter id={id + 'mote'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
        <radialGradient id={id + 'bloom'}>
          <stop offset="0" stopColor="#FFD08A" stopOpacity={0.9} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'boardGlow'}>
          <stop offset="0" stopColor="#CFE4FF" stopOpacity={0} />
          <stop offset="0.58" stopColor="#CFE4FF" stopOpacity={0.15} />
          <stop offset="0.72" stopColor="#CFE4FF" stopOpacity={0.6} />
          <stop offset="1" stopColor="#CFE4FF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id + 'lampWarm'}>
          <stop offset="0" stopColor="#FFC98A" stopOpacity={1} />
          <stop offset="0.55" stopColor="#FFC98A" stopOpacity={0.42} />
          <stop offset="1" stopColor="#FFC98A" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* rafın ön kenarı (Stari rafa "oturur") */}
      <ShelfLip x1={SHELF_B.x1} x2={SHELF_B.x2} y={SHELF_B.y} g={g} />
      {/* masa ön katmanda (elifAtDesk) */}
      {p.deskInFront && <DeskGroup g={g} id={id} frame={frame} seed={seed} lampOn={lampOn} night={night} rear />}

      {/* pencereden uzak (sol) tarafın yumuşak kararması — anahtar ışığın pencere olduğu okunur */}
      {ambient && <rect x={X0} y={-BLEED} width={1600 - X0} height={Y1 + BLEED} fill={`url(#${id}falloff)`} opacity={g.time === 'night' ? 0.06 : 0.16} style={{mixBlendMode: 'multiply'}} />}

      {/* güneş hüzmeleri + toz */}
      {sun > 0.01 && (
        <g style={{mixBlendMode: 'screen'}}>
          <g filter={`url(#${id}beamBlur)`}>
            {beams.map((b, i) => (
              <polygon key={i} points={b.map(pt).join(' ')} fill={`url(#${id}beam)`} opacity={Math.min(1, 0.72 * sun)} />
            ))}
            {cores.map((b, i) => (
              <polygon key={'c' + i} points={b.map(pt).join(' ')} fill={`url(#${id}beam)`} opacity={Math.min(1, 0.34 * sun) * (0.9 + 0.1 * seeded(frame, seed + 20 + i, 0.25))} />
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
      <g filter={`url(#${id}fg)`} transform={`translate(140 0) rotate(${tiltR} 2600 2600)`}>
        <path d="M2640 2600 C2380 2200 2240 1800 2190 1430 C2340 1540 2450 1820 2540 2160 Z" fill={g.c(leaf)} />
        <path d="M2640 2600 C2360 2380 2140 2100 2050 1660 C2220 1720 2390 1980 2520 2300 Z" fill={g.sh(leaf, 0.2)} />
        <path d="M2660 2400 C2500 2040 2420 1700 2340 1370 C2500 1480 2610 1800 2660 2140 Z" fill={g.ti(leaf, 0.12)} />
        <path d="M2195 1440 C2300 1700 2380 1960 2460 2200" stroke={g.sh(leaf, 0.3)} strokeWidth={8} fill="none" />
      </g>
      {/* ön plan: toplantı masasının yakın kenarı + katlı pafta + kupa (dikey kadrajların altını doldurur; hafif bulanık) */}
      <g filter={`url(#${id}fgT)`}>
        {/* üst yüzey (açık) */}
        <path d={`M480 ${FG_T} L2180 ${FG_T} L2232 ${FG_T + 104} L428 ${FG_T + 104} Z`} fill={g.ti(FG_WOOD, 0.12)} />
        <path d={`M480 ${FG_T} L880 ${FG_T} L846 ${FG_T + 104} L428 ${FG_T + 104} Z`} fill={g.c(FG_WOOD)} opacity={0.55} />
        <path d={`M1880 ${FG_T} L2180 ${FG_T} L2232 ${FG_T + 104} L1910 ${FG_T + 104} Z`} fill={g.ti(FG_WOOD, 0.3)} opacity={0.6} />
        {/* yakın kenar: sıcak rim + koyu ön yüz */}
        <rect x={428} y={FG_T + 100} width={1804} height={10} rx={4} fill={g.ti(FG_WOOD, 0.55)} />
        <rect x={428} y={FG_T + 102} width={1804} height={6} fill="#FFD9A0" opacity={0.35 * Math.min(1, sun + 0.2)} />
        <rect x={428} y={FG_T + 110} width={1804} height={Y1 - FG_T - 110} fill={`url(#${id}fgFront)`} />
        {/* katlı pafta: iki mavi çizgi + kat izi */}
        <g transform={`translate(860 ${FG_T + 40}) rotate(-4)`}>
          <path d="M0 0 L300 -6 L306 46 L4 52 Z" fill="#2C2638" opacity={0.18} transform="translate(-10 8)" />
          <path d="M0 0 L300 -6 L306 46 L4 52 Z" fill={g.c('#F4F1EA')} />
          <path d="M150 -3 L154 49" stroke={g.sh('#F4F1EA', 0.12)} strokeWidth={4} />
          <path d="M18 14 L130 12 M18 30 L110 29 M172 10 L284 8 M172 26 L250 25" stroke={g.c('#3E7BB6')} strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* kupa: kulp + ağız elipsi */}
        <g transform={`translate(1540 ${FG_T + 70})`}>
          <ellipse cx={-10} cy={4} rx={66} ry={12} fill="#2C2638" opacity={0.25} />
          <path d="M38 -86 C82 -86 82 -30 38 -32" fill="none" stroke={g.sh('#23858B', 0.08)} strokeWidth={14} />
          <path d="M-44 -104 L44 -104 L40 -8 C40 -2 34 0 28 0 L-28 0 C-34 0 -40 -2 -40 -8 Z" fill={g.c('#23858B')} />
          <path d="M-44 -104 L-16 -104 L-14 0 L-28 0 C-34 0 -40 -2 -40 -8 Z" fill={g.sh('#23858B', 0.18)} />
          <path d="M22 -104 L36 -104 L33 -4 L24 -2 Z" fill={g.ti('#23858B', 0.35)} />
          <ellipse cx={0} cy={-104} rx={44} ry={11} fill={g.ti('#23858B', 0.2)} />
          <ellipse cx={0} cy={-102} rx={36} ry={7} fill={g.c('#4A2E1E')} />
        </g>
      </g>

      {/* ortam derecelendirme (akşam/gece: karakterleri de sahne ışığına çeker) */}
      {ambient && L.ambient && <rect x={X0} y={-BLEED} width={X1 - X0} height={Y1 + BLEED} fill={L.ambient} style={{mixBlendMode: 'multiply'}} />}

      {/* ışık parlamaları (ekle) */}
      <g style={{mixBlendMode: 'screen'}}>
        {/* akşam/gece: soğuk gölgeye karşı sıcak ışık cepleri */}
        {night && (
          <g>
            <polygon points={`950,${PENDANT_Y + 26} 1450,${PENDANT_Y + 26} 1900,1750 500,1750`} fill={`url(#${id}downCone)`} opacity={0.12 * L.pendant * glow} />
            <ellipse cx={1200} cy={1750} rx={700} ry={140} fill={`url(#${id}pool)`} opacity={0.35 * L.pendant * glow} />
            <ellipse cx={BOARD.x + BOARD.w / 2} cy={1690} rx={520} ry={90} fill={`url(#${id}cyan)`} opacity={0.15 * glow} />
            {/* masa lambası: masada geniş havuz, zeminde taşma, duvarda + pencere söve/doğramasında sıcak yıkama */}
            <ellipse cx={LAMP_AT[0] + LAMP_HEAD.dx * LAMP_S - 40} cy={P(0, DESK.top, 1.15)[1]} rx={350} ry={54} fill={`url(#${id}lampWarm)`} opacity={0.75 * lampOn} />
            <ellipse cx={LAMP_AT[0] - 200} cy={1585} rx={480} ry={90} fill={`url(#${id}lampWarm)`} opacity={0.32 * lampOn} />
            <ellipse cx={LAMP_AT[0] - 90} cy={1150} rx={330} ry={230} fill={`url(#${id}lampWarm)`} opacity={0.45 * lampOn} />
            <ellipse cx={WIN.x + 40} cy={WIN.y + WIN.h - 80} rx={170} ry={300} fill={`url(#${id}lampWarm)`} opacity={0.3 * lampOn} />
          </g>
        )}
        {/* pencereden odaya yayılan sıcak ışık (karakterleri de sarar) */}
        <ellipse cx={WIN.x - 60} cy={WIN.y + 560} rx={1100} ry={900} fill={`url(#${id}bloom)`} opacity={0.15 * sun} />
        <circle cx={LAMP_AT[0] + LAMP_HEAD.dx * LAMP_S} cy={LAMP_AT[1] + LAMP_HEAD.dy * LAMP_S + 20} r={130} fill={`url(#${id}bloom)`} opacity={0.5 * lampOn} />
        {L.pendant > 0.5 && <ellipse cx={1200} cy={PENDANT_Y + 40} rx={420} ry={90} fill={`url(#${id}bloom)`} opacity={0.4 * L.pendant * glow} />}
        {(g.time === 'night' || g.time === 'evening') && (
          <ellipse cx={BOARD.x + BOARD.w / 2} cy={BOARD.y + BOARD.h / 2} rx={BOARD.w * 0.75} ry={BOARD.h * 0.85} fill={`url(#${id}boardGlow)`} opacity={(g.time === 'night' ? 0.28 : 0.16) * glow} />
        )}
      </g>
    </g>
  );
};

export default Office;
