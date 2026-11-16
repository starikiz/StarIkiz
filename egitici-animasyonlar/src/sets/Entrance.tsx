// Apartman girişi / merdiven boşluğu — 1990-2000'ler Balıkesir apartmanı.
// Nermin Teyze ile Hasan Bey'in karşılaştığı, Elif'in kapıdan girdiği mekân. Not: tasarim/sahneler/apartman-girisi.md
//
// Kullanım (karakterler back ile front arasına):
//   <svg viewBox={entranceViewBox(ENTRANCE.frames.horizontal.twoShot, 1920, 1080)}>
//     <Entrance layer="back" time="morning" shadows={['nermin', 'hasan']} />
//     <Nermin {...spot(ENTRANCE.spots.nermin)} pose="stand" ... />
//     <Hasan  {...spot(ENTRANCE.spots.hasan)} flip pose="stand" ... />
//     <Entrance layer="front" time="morning" />
//   </svg>
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {CameraFrame, SetConstants, SetProps, Spot, TimeOfDay} from './contracts';
import {
  BackDefs,
  BackGrade,
  BoardWash,
  CastShadows,
  Ceiling,
  Crack,
  Door,
  Doormat,
  Fixtures,
  Floor,
  FloorReflections,
  Lamp,
  LampPool,
  LandingWindow,
  Mailboxes,
  MeterBox,
  NoticeBoard,
  PottedPlant,
  Railing,
  Stairs,
  SunPatch,
  Wall,
  WallWear,
  type CastShadow,
  type PartProps,
} from './apartman-girisi/back';
import {ForegroundPlant, ForegroundRail, FrontDefs, FrontGrade, LampCone, Motes, Shaft, type FgOffset} from './apartman-girisi/front';
import {
  BOARD,
  BOARD_HEADER,
  CEIL_Y,
  CHAR_SCALE,
  CRACK,
  DOOR,
  DOOR_OPEN,
  FLOOR_Y,
  HORIZON,
  INTERCOM,
  LAMP,
  LAMP_POOL,
  MAILBOX,
  METER,
  M_WALL,
  NOTICE_SLOT,
  PLANT,
  PX_PER_M,
  SIZE,
  STAIR,
  STAIR_K,
  SUN_PATCH,
  SWITCH,
  VPX,
  WALL_BASE,
  WINDOW,
  kToY,
} from './apartman-girisi/geom';
import {palette} from './apartman-girisi/palette';

/** Bu sete özel opsiyonel prop'lar (SetProps'u genişletir, sözleşmeyi değiştirmez) */
export type EntranceProps = SetProps & {
  doorOpen?: number; // 0 kapalı … 1 içeri doğru ~72° açık (Elif girerken)
  noticeHighlight?: number; // 0..1 boş ilan yuvasında turuncu nabız çerçevesi
  railFront?: boolean; // korkuluğu ön katmana al (karakter merdivende, korkuluğun arkasında durunca)
  foreground?: boolean; // bulanık ön plan objeleri (varsayılan açık)
  crack?: number; // 0..1 tavandan panonun sağ üstüne inen kıl çatlak; 0→1 animasyonla ilerleyerek çizilir (ENTRANCE.crack)
  /** Arka katmanda, ışıktan uzağa düşen yumuşak yön gölgeleri: spot adı (ENTRANCE.spots) ya da Spot. Bkz. ENTRANCE.shadowFor */
  shadows?: (string | Spot)[];
  /** Ön plan bitki/korkuluk yerleşimi: hazır ad (ENTRANCE.fgPresets) ya da serbest öteleme. Varsayılan 'wide'. */
  fgPreset?: keyof typeof FG_PRESETS;
  fgOffset?: FgOffset;
};

/** Kadraja göre ön plan yerleşimleri (kameraya çok yakın objeler kırpmalar arasında kaydırılır) */
const FG_PRESETS = {
  wide: {plant: {x: 0, y: 0}, rail: {x: 0, y: 0}},
  twoShot16: {plant: {x: 270, y: -120, rot: 4}, rail: {x: -130, y: 40}},
  twoShot9: {plant: {x: 560, y: 50, rot: -4}, rail: null},
} satisfies Record<string, FgOffset>;

/** Perspektif ölçeği: y zemin çizgisinde duran karakterin ölçeği (FLOOR_Y'de = characterScale) */
export const entranceScaleAt = (y: number) => (CHAR_SCALE * (y - HORIZON)) / (FLOOR_Y - HORIZON);

/** Kamera çerçevesini viewBox'a çevirir: kadraj = çıktı boyutu / zoom (set koordinatında) */
export const entranceViewBox = (f: CameraFrame, outW: number, outH: number) => {
  const w = outW / f.zoom;
  const h = outH / f.zoom;
  return `${f.x - w / 2} ${f.y - h / 2} ${w} ${h}`;
};
export const frameRect = (f: CameraFrame, outW: number, outH: number) => {
  const w = outW / f.zoom;
  const h = outH / f.zoom;
  return {x: f.x - w / 2, y: f.y - h / 2, w, h};
};

const spot = (x: number, y: number, facing: 'left' | 'right'): Spot => ({x, y, scale: +entranceScaleAt(y).toFixed(3), facing});
const stairSpot = (step: number, facing: 'left' | 'right'): Spot => {
  // basamağın orta derinliğinde (k ≈ 0.88) duran karakter
  // k = 0.91: ayaklar basamak burnu çizgisinin ~8 px üstünde → "basmış" okunur (0.88'de havada duruyordu)
  const k = 0.91;
  const xNear = STAIR.x0 + (step + 0.5) * STAIR.run;
  const planeX = VPX + (xNear - VPX) / STAIR_K;
  const h = (step + 1) * 0.17;
  return {x: Math.round(VPX + (planeX - VPX) * k), y: Math.round(HORIZON + (FLOOR_Y - HORIZON - h * PX_PER_M) * k), scale: +(CHAR_SCALE * k).toFixed(3), facing};
};

/** Spot + zaman → karakterin zemine düşen yön gölgesi (sabah: pencereden sağ-üstten → sola uzar; akşam: lambadan uzağa). */
export const entranceShadowFor = (s: Spot, time: TimeOfDay = 'day'): CastShadow => {
  const k = s.scale ?? CHAR_SCALE;
  if (time === 'morning' || time === 'day') {
    return {x: s.x, y: s.y + 2, dx: -40 * k * (time === 'morning' ? 1 : 0.6), rx: 165 * k, ry: 15 * k, opacity: time === 'morning' ? 0.3 : 0.22};
  }
  const d = s.x - LAMP_POOL.x;
  const a = Math.min(1, Math.abs(d) / 700);
  const dir = d === 0 ? 0 : Math.sign(d);
  return {x: s.x, y: s.y + 2, dx: dir * (14 + 56 * a) * k, rx: (120 + 80 * a) * k, ry: 14 * k, opacity: (time === 'night' ? 0.4 : 0.34) - 0.08 * a};
};

export const ENTRANCE = {
  size: {w: SIZE, h: SIZE},
  floorY: FLOOR_Y,
  characterScale: CHAR_SCALE,
  /** perspektif: ufuk ve kaçış noktası; karakterin boyu y'ye göre entranceScaleAt(y) */
  horizon: HORIZON,
  vanishX: VPX,
  wallBase: WALL_BASE,
  ceilingY: Math.round(CEIL_Y),
  pxPerMetre: {characters: PX_PER_M, backWall: Math.round(M_WALL)},
  spots: {
    nermin: spot(980, FLOOR_Y, 'right'), // karşılıklı konuşma: solda
    hasan: spot(1700, FLOOR_Y, 'left'), // karşılıklı konuşma: sağda (flip)
    nerminV: spot(1080, FLOOR_Y, 'right'), // 9:16 konuşma: sol kenardan ~210 px nefes payı (gölge dahil kadrajda)
    hasanV: spot(1605, FLOOR_Y, 'left'), // 9:16 konuşma; gövde sol kenarı ≈ 1508 (yuvanın sağ kenarı 1494'ün dışında), dosya kenarı ≈ 1710 (UI bandı 1728)
    elifDoor: spot(330, 1815, 'right'), // kapı eşiğinde, paspasın üstünde (doorOpen ile)
    nerminDoorV: spot(720, 1905, 'left'), // 9:16 kapıda karşılama: saksı ile posta kutuları arasında, güvenli alanda, Elif'e dönük
    elifHall: spot(620, 1950, 'right'), // içeri girdikten sonra, öne-sola: üçlü çekim
    nerminMailbox: spot(760, 1860, 'left'), // posta kutusuna bakarken (stand-back de olur)
    nerminBoard: spot(1110, 1870, 'right'), // panoya yaklaşmış (panoyu kapatmamak için solunda)
    hasanBoard: spot(1600, 1870, 'left'),
    hasanStairs: stairSpot(1, 'left'), // 2. basamakta, iniyor (railFront önerilir)
    stariBoard: {x: BOARD.x + BOARD.w - 85, y: BOARD.y + 2, scale: 0.42, facing: 'left'} as Spot, // maskot panonun üst çerçevesine tünemiş (taban çıtanın üstünde)
    stariFloor: spot(1340, 1935, 'right'), // maskot iki karakterin arasında, önde (panoyu kapatmaz)
  } as Record<string, Spot>,
  /** Kritik objeler (set koordinatı) */
  door: {...DOOR, opening: DOOR_OPEN},
  mailboxes: MAILBOX,
  noticeBoard: {...BOARD, header: BOARD_HEADER},
  /** Boş ilan yuvası: "riskli yapı ilanı" kâğıdı buraya iğnelenir (sol üst + boyut, üst-orta iğne noktası) */
  noticeSlot: {...NOTICE_SLOT, pin: {x: NOTICE_SLOT.x + NOTICE_SLOT.w / 2, y: NOTICE_SLOT.y - 2}},
  window: WINDOW,
  lamp: {x: LAMP.x, y: LAMP.y, mountY: Math.round(LAMP.mountY)},
  lampPool: {x: LAMP_POOL.x, y: Math.round(LAMP_POOL.y), rx: LAMP_POOL.rx, ry: LAMP_POOL.ry},
  sunPatch: {tl: SUN_PATCH.tl, tr: SUN_PATCH.tr, br: SUN_PATCH.br, bl: SUN_PATCH.bl},
  stairs: {firstRiserX: STAIR.x0, baseY: Math.round(STAIR.baseY), run: STAIR.run, rise: STAIR.rise, newelX: STAIR.x0 - 24},
  plant: PLANT,
  lightSwitch: SWITCH,
  intercom: INTERCOM,
  meterBox: METER,
  /** Kıl çatlak (crack prop'u): ana hat + dallar; tip = alt uç (zoom hedefi) */
  crack: {...CRACK, top: {x: CRACK.main[0][0], y: CRACK.main[0][1]}, tip: {x: CRACK.main[CRACK.main.length - 1][0], y: CRACK.main[CRACK.main.length - 1][1]}},
  shadowFor: entranceShadowFor,
  /** Karakter kenar ışığı önerisi (zaman → spot → rim). lightColor: karakterin 3 tonlu `light` yolu için önerilen renk
   *  (karakter bunu desteklediğinde; desteklemiyorsa ön katmandaki FrontGrade akşam tonlamasını zaten uygular). */
  rim: {
    morning: {default: {color: '#FFD08A', side: 'right', lightColor: '#FFEFD6'}},
    day: {default: {color: '#FFE7BE', side: 'right', lightColor: '#FFF4E0'}},
    evening: {
      default: {color: '#FFD08A', side: 'right', lightColor: '#F6CF9C'},
      hasan: {color: '#FFD08A', side: 'left', lightColor: '#F6CF9C'},
      hasanV: {color: '#FFD08A', side: 'left', lightColor: '#F6CF9C'},
      hasanBoard: {color: '#FFD08A', side: 'left', lightColor: '#F6CF9C'},
      hasanStairs: {color: '#FFD08A', side: 'left', lightColor: '#F6CF9C'},
    },
    night: {default: {color: '#FFC97C', side: 'right', lightColor: '#E9C79A'}, hasan: {color: '#FFC97C', side: 'left', lightColor: '#E9C79A'}, hasanV: {color: '#FFC97C', side: 'left', lightColor: '#E9C79A'}},
  },
  frames: {
    horizontal: {
      wide: {x: 1200, y: 1330, zoom: 0.8}, // tüm mekân (kapı → merdiven)
      twoShot: {x: 1340, y: 1480, zoom: 1.0}, // Nermin + pano + Hasan
      boardClose: {x: 1340, y: 1250, zoom: 2.6}, // ilan panosu yakın (yuva okunur)
      slotInsert: {x: NOTICE_SLOT.x + NOTICE_SLOT.w / 2, y: NOTICE_SLOT.y + NOTICE_SLOT.h / 2, zoom: 5.2}, // tek ilan, çok yakın
      doorArrival: {x: 800, y: 1460, zoom: 1.2}, // Elif kapıda, Nermin karşılar
      nerminMedium: {x: 1080, y: 1420, zoom: 1.8},
      hasanMedium: {x: 1620, y: 1420, zoom: 1.8},
      stairs: {x: 2000, y: 1330, zoom: 1.25},
    },
    vertical: {
      wide: {x: 1280, y: 1440, zoom: 0.8}, // y 240–2640, x 605–1955: posta kutuları ~30 px payla içeride; ölü tavan yerine zemin (alt %20 arayüz bandı)
      twoShot: {x: 1355, y: 1450, zoom: 1.1}, // nerminV + hasanV: x 864–1846 (posta kutuları dışarıda, sayaç panosu ~47 px payla içeride, merdiven babası dışarıda), UI bandı x ≥ 1728; alt boşluğu güneş lekesi + ön plan bitkisi doldurur
      boardClose: {x: 1340, y: 1250, zoom: 2.6}, // x 1132–1548: panonun çevresinde ~28 px pay; konuşma spotlarındaki karakterler kadraja girmez
      slotInsert: {x: NOTICE_SLOT.x + NOTICE_SLOT.w / 2, y: NOTICE_SLOT.y + NOTICE_SLOT.h / 2, zoom: 4.6},
      doorArrival: {x: 480, y: 1400, zoom: 1.0}, // elifDoor + nerminDoorV; fgPreset 'wide': bulanık yapraklar alt arayüz bandında kalır
      nerminMedium: {x: 1010, y: 1450, zoom: 1.6},
      hasanMedium: {x: 1680, y: 1450, zoom: 1.6},
      stairs: {x: 1980, y: 1360, zoom: 1.1},
    },
  },
  floorYAtDepth: kToY,
  /** Ön plan yerleşimleri: <Entrance layer="front" fgPreset="twoShot16" /> (ya da fgOffset ile serbest) */
  fgPresets: FG_PRESETS,
} satisfies SetConstants;

export const Entrance: React.FC<EntranceProps> = ({
  layer,
  time = 'day',
  width = SIZE,
  height = SIZE,
  glow = 1,
  focus = 0,
  seed = 0,
  doorOpen = 0,
  noticeHighlight = 0,
  railFront = false,
  foreground = true,
  crack = 0,
  shadows = [],
  fgPreset = 'wide',
  fgOffset,
}) => {
  const frame = useCurrentFrame();
  const id = 'ent' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const p = palette(time);
  const pp: PartProps = {p, id, frame, seed, glow};
  const sx = width / SIZE;
  const sy = height / SIZE;
  const tr = sx !== 1 || sy !== 1 ? `scale(${sx} ${sy})` : undefined;

  if (layer === 'front') {
    return (
      <g transform={tr}>
        <FrontDefs {...pp} />
        {railFront && <Railing {...pp} />}
        <LampCone {...pp} />
        <Shaft {...pp} />
        <Motes {...pp} kind="sun" />
        <Motes {...pp} kind="lamp" />
        {foreground && <ForegroundPlant {...pp} off={(fgOffset ?? FG_PRESETS[fgPreset]).plant} />}
        {foreground && <ForegroundRail {...pp} off={(fgOffset ?? FG_PRESETS[fgPreset]).rail} />}
        <FrontGrade {...pp} />
      </g>
    );
  }

  const blur = Math.max(0, Math.min(1, focus)) * 9;
  const castItems = shadows
    .map((s) => (typeof s === 'string' ? ENTRANCE.spots[s] : s))
    .filter((s): s is Spot => !!s)
    .map((s) => entranceShadowFor(s, time));
  return (
    <g transform={tr}>
      <BackDefs {...pp} />
      {blur > 0 && (
        <defs>
          <filter id={`${id}-dof`} x="0" y="0" width="1" height="1">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
      )}
      <g filter={blur > 0 ? `url(#${id}-dof)` : undefined}>
        <Ceiling {...pp} />
        <Floor {...pp} />
        <Wall {...pp} />
        <LandingWindow {...pp} />
        <Door {...pp} open={doorOpen} />
        <Fixtures {...pp} />
        <Mailboxes {...pp} />
        <WallWear {...pp} />
        <MeterBox {...pp} />
        <Crack {...pp} amount={crack} />
        <BoardWash {...pp} />
        <NoticeBoard {...pp} highlight={noticeHighlight} />
        <Stairs {...pp} />
        {!railFront && <Railing {...pp} />}
        <FloorReflections {...pp} />
        <PottedPlant {...pp} />
        <Doormat {...pp} />
        <BackGrade {...pp} />
        <SunPatch {...pp} />
        <LampPool {...pp} />
        <CastShadows {...pp} items={castItems} />
        <Lamp {...pp} />
      </g>
    </g>
  );
};

export default Entrance;
