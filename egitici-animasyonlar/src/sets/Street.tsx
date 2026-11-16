// Bina cephesi / sokak seti — Balıkesir tipi 6 katlı betonarme apartman (rehber §8-12, sözleşme: ./contracts.ts)
// Kullanım (sahnenin <svg viewBox="0 0 2400 2400"> ya da kamera dönüşümü içinde):
//   <Street layer="back" time="day" xray={x} highlightColumn="B2" />
//   <Elif x={STREET.spots.elif.x} y={STREET.spots.elif.y} scale={STREET.spots.elif.scale} ... />
//   <Street layer="front" time="day" xray={x} />
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {CameraFrame, SetConstants, SetProps} from './contracts';
import {makeCtx} from './bina-cephesi/ctx';
import {
  AC_UNITS, BAND_WINDOWS, BX0, BX1, CAT, CHAR_SCALE, COLUMNS, COLUMN_IDS, COL_X, ENTRANCE, FAR_LAMP, FLOOR_Y, H, HORIZON_Y, NEAR_LAMP, PARAPET_TOP,
  PAVE_Y, POLE, ROOF, SHOP, SLAB, STARI_BALCONY, TREE, TREE_TRUNK_W, W, XRAY_WIPE, scaleAt, xrayCover, xrayWipeY,
} from './bina-cephesi/geometry';
import {Backdrop} from './bina-cephesi/Backdrop';
import {NeighborLeft, NeighborRight} from './bina-cephesi/Neighbors';
import {Building} from './bina-cephesi/Building';
import {Xray} from './bina-cephesi/Xray';
import {Ground} from './bina-cephesi/Ground';
import {Bollard, Cat, FarLamp, NearLamp, ParkedCar, PoleAndCables, TreeCanopy} from './bina-cephesi/Props';
import {SunBeams} from './bina-cephesi/Foreground';
import {Foreground} from './bina-cephesi/Foreground';

export type StreetColumnId = (typeof COLUMN_IDS)[number];

export type StreetProps = SetProps & {
  /** 0..1 — cephe, taşıyıcı sistem kesitine (kolon/kiriş/döşeme) çapraz geçer */
  xray?: number;
  /** Vurgulanacak kolon: STREET.columnIds içinden (ör. 'B2' = bant pencere yanındaki kısa kolon, 'Z2' = yumuşak kat kolonu) */
  highlightColumn?: string;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// Kamera çerçevesi kuralı: görünür pencere = çıktı boyutu / zoom (yatay 1920×1080, dikey 1080×1920), merkez (x, y).
const fr = (x: number, y: number, zoom: number): CameraFrame => ({x, y, zoom});

export const STREET = {
  size: {w: W, h: H},
  floorY: FLOOR_Y, // ön kaldırım: karakterlerin ayak çizgisi
  characterScale: CHAR_SCALE, // ön kaldırımda (scale 0.46 → boy ≈ 377 px)
  /** Perspektif: zemin y'sine göre karakter ölçeği (ufuk 1490). Ör. bina önünde scaleAt(1560) ≈ 0.09 */
  scaleAt,
  horizonY: HORIZON_Y,
  spots: {
    // diyalog ikilisi (16:9 orta): Elif bant pencere 1'in solunda (pencereyi örtmez, sağ eliyle gösterir), Hasan giriş önünde
    elif: {x: 790, y: FLOOR_Y, scale: CHAR_SCALE, facing: 'right'},
    hasan: {x: 1420, y: FLOOR_Y, scale: CHAR_SCALE, facing: 'left'},
    // 9:16 ikili kadrajı (frames.vertical.ikili): ikisi de güvenli bölgede, sağdaki düğme sütunundan uzak
    elifDikey: {x: 800, y: FLOOR_Y, scale: CHAR_SCALE, facing: 'right'},
    hasanDikey: {x: 1400, y: FLOOR_Y, scale: CHAR_SCALE, facing: 'left'},
    // kahraman kare (frames.horizontal.hero): biraz geride (çatı + ayaklar aynı kadrajda), dükkân ve bant pencereler aralarında
    elifHero: {x: 780, y: 1815, scale: scaleAt(1815), facing: 'right'},
    hasanHero: {x: 1425, y: 1815, scale: scaleAt(1815), facing: 'left'},
    nermin: {x: 1740, y: FLOOR_Y + 20, scale: scaleAt(FLOOR_Y + 20), facing: 'left'},
    // ön plana yakın (daha büyük) — tek kişilik orta plan / anlatım. Kadrajları: frames.*.onSol / frames.*.onSag
    onSol: {x: 640, y: 2010, scale: scaleAt(2010), facing: 'right'},
    onSag: {x: 1760, y: 2010, scale: scaleAt(2010), facing: 'left'},
    // bina önü kaldırımda (uzak figür, ≈ 90 px; kapı 92 px) — uzak lambadan ve cephe kenarından açıkta
    binaOnu: {x: 1630, y: 1574, scale: scaleAt(1574), facing: 'left'},
    // çınar gövdesinin arkasından geçiş (örtme testi): ön katmandaki gövde bu noktadaki karakteri örter
    agacArkasi: {x: TREE.x + 56, y: FLOOR_Y, scale: CHAR_SCALE, facing: 'right'},
    // Stari: 1. kat balkonunun küpeştesinde durur. Çıkış animasyonu: y'yi stariBalcony.hiddenY → bu y'ye taşıyın ve
    // Stari'yi stariBalcony.clip ile kırpın (parapetin arkasından yükselir; ön katman parapeti alt kısmı örter).
    // Kesitten (xray) ÖNCE balkondan çıkmalıdır: stariBalcony.visible(xray) false olunca Stari'yi çizmeyin / soldurun.
    stariBalkon: {x: (STARI_BALCONY.x0 + STARI_BALCONY.x1) / 2 + 6, y: STARI_BALCONY.railTop - 4, scale: 0.17, facing: 'left'},
  },
  /** Kenar ışığı önerisi (karakter rim prop'u): gündüz güneş, akşam sokak lambası — ikisi de sağ üstten */
  rim: {
    day: {color: '#FFD08A', side: 'right' as const},
    morning: {color: '#FFD9A0', side: 'right' as const},
    evening: {color: '#FFC27A', side: 'right' as const},
    night: {color: '#FFC27A', side: 'right' as const},
  },
  // ------------------------------------------------ kritik objeler
  building: {x0: BX0, x1: BX1, top: PARAPET_TOP, roof: ROOF, base: PAVE_Y, slabs: SLAB, columnAxes: COL_X},
  /** Bodrum bant pencereleri (kısa kolon bölümü): set koordinatında dikdörtgenler */
  bandWindows: BAND_WINDOWS,
  /** Taşıyıcı kolonlar: B1..B5 bodrum (free = bant pencere hizasındaki serbest kısa boy), Z1..Z5 zemin kat (yumuşak kat), K1..K5 normal katlar */
  columns: COLUMNS,
  columnIds: COLUMN_IDS,
  shortColumn: 'B2',
  shopFront: {x: SHOP.x0, y: SHOP.glassTop, w: SHOP.x1 - SHOP.x0, h: SLAB[0] - SHOP.glassTop, fasciaY: SHOP.fasciaTop},
  entrance: {x: ENTRANCE.x, doorTop: ENTRANCE.doorTop, doorBottom: ENTRANCE.doorBottom},
  stariBalcony: {
    x0: STARI_BALCONY.x0,
    x1: STARI_BALCONY.x1,
    floorY: STARI_BALCONY.floorY,
    railTop: STARI_BALCONY.railTop,
    /** Stari tamamen gizli (parapetin arkasında, kırpılı) iken ayak y'si */
    hiddenY: STARI_BALCONY.floorY + 70,
    /** Stari için kırpma dikdörtgeni: üst kat balkonunun döşeme ucunun altından bu balkonun döşemesine kadar (üst balkonun önüne asla çıkmaz) */
    clip: {
      x: STARI_BALCONY.x0 - 60,
      y: SLAB[STARI_BALCONY.floor + 1] + 11,
      w: STARI_BALCONY.x1 - STARI_BALCONY.x0 + 120,
      h: STARI_BALCONY.floorY - (SLAB[STARI_BALCONY.floor + 1] + 11),
    },
    /** Kesit açılırken balkon kesitin altında kalır: false iken Stari çizilmemeli (kesitten önce çıkış yapın) */
    visible: (xray: number) => xrayCover(STARI_BALCONY.railTop - 70, xray) < 0.05,
  },
  acUnits: AC_UNITS.map(([floor, x, y]) => ({floor, x, y, w: 46, h: 32})),
  roofTanks: {x0: 900, x1: 1064, y: PARAPET_TOP - 48},
  tree: TREE,
  nearLamp: NEAR_LAMP,
  farLamp: FAR_LAMP,
  pole: POLE,
  cat: CAT,
  /** Ön katmanda çizilen, karakterlerin arkasından geçebildiği objeler (baseY'den küçük ayak y'li karakterler arkada kalır) */
  occluders: [{id: 'treeTrunk', x0: TREE.x - TREE_TRUNK_W / 2 - 10, x1: TREE.x + TREE_TRUNK_W / 2 + 12, baseY: TREE.baseY}],
  /** Kesit geçişi: alttan yukarı silme. xrayWipeY(xray) silme cephesinin y'si; xrayCover(y, xray) 0..1 */
  xrayWipe: XRAY_WIPE,
  xrayWipeY,
  xrayCover,
  // ------------------------------------------------ kamera
  frames: {
    vertical: {
      genis: fr(1170, 1200, 0.8), // tüm bina + iki karakter (1350×2400)
      ikili: fr(1110, 1300, 1.0), // elifDikey + hasanDikey; pencere x 570–1650, y 340–2260 (ayaklar çıktı y≈1500, kule üstü ≈276)
      bina: fr(1200, 1170, 1.25), // bina tam boy (xray için)
      zeminKat: fr(1200, 1400, 1.6), // dükkân/yumuşak kat
      kisaKolon: fr(1040, 1500, 2.6), // bant pencere + kısa kolon B2
      stariBalkon: fr(1290, 1262, 4.2),
      elifYakin: fr(860, 1590, 2.0),
      onSol: fr(820, 1700, 1.3), // onSol spot'u (y 2010) tek kişilik
      onSag: fr(1580, 1700, 1.3),
    },
    horizontal: {
      genis: fr(1200, 1272, 0.8), // 2400×1350: çatıdan ön kaldırıma (alt kenar 1947)
      orta: fr(1160, 1480, 1.2), // diyalog: iki karakter tam boy + dükkân + bodrum (x 360–1960: çınar gövdesi dışarıda, alt kenar 1930)
      hero: fr(1150, 1240, 0.84), // kahraman kare: çatı (depolar, uydu, parapet) + gökyüzü + elifHero/hasanHero ayakları (y 597–1883)
      bina: fr(1200, 1140, 1.0), // bina tam boy (xray için)
      zeminKat: fr(1200, 1420, 1.9),
      kisaKolon: fr(1050, 1528, 3.2),
      stariBalkon: fr(1290, 1262, 4.2),
      elifYakin: fr(920, 1560, 2.2),
      onSol: fr(900, 1720, 1.35), // onSol spot'u (y 2010) tek kişilik orta plan
      onSag: fr(1500, 1720, 1.35),
    },
  },
} satisfies SetConstants;

/** Karakterleri zamanın ortam ışığına uyduran renk çarpanı (rim korunur, yalnız ton düşer). Gündüzde etkisiz. */
const CHAR_GRADE: Record<string, [number, number, number] | null> = {
  day: null,
  morning: [1, 0.97, 0.92],
  evening: [0.9, 0.8, 0.78],
  night: [0.62, 0.66, 0.82],
};
export const StreetCharacterGrade: React.FC<{time?: SetProps['time']; children: React.ReactNode}> = ({time = 'day', children}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = CHAR_GRADE[time];
  if (!m) return <>{children}</>;
  return (
    <g>
      <defs>
        <filter id={`stcg${uid}`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${m[0]} 0 0 0 0  0 ${m[1]} 0 0 0  0 0 ${m[2]} 0 0  0 0 0 1 0`} />
        </filter>
      </defs>
      <g filter={`url(#stcg${uid})`}>{children}</g>
    </g>
  );
};

/** Karakter temas gölgesi: keskin çekirdek + yumuşak dış elips, güneşten (sağ üst) uzağa, sola kaydırılmış.
 *  Karakterden ÖNCE (back katmanından sonra) çizin. */
export const StreetContactShadow: React.FC<{x: number; y: number; scale: number; time?: SetProps['time']}> = ({x, y, scale, time = 'day'}) => {
  const k = scale / CHAR_SCALE;
  const lit = time === 'evening' || time === 'night';
  const col = lit ? '#1C1530' : '#3B2F5C';
  const dx = (lit ? -10 : -26) * k;
  return (
    <g>
      <ellipse cx={x + dx * 1.4} cy={y + 3 * k} rx={120 * k} ry={22 * k} fill={col} opacity={0.14} />
      <ellipse cx={x + dx} cy={y + 2 * k} rx={78 * k} ry={13 * k} fill={col} opacity={0.2} />
      <ellipse cx={x + dx * 0.4} cy={y + 1} rx={52 * k} ry={7 * k} fill={col} opacity={0.3} />
    </g>
  );
};

/** Kamera çerçevesinin set koordinatındaki dikdörtgeni */
export const streetFrameRect = (f: CameraFrame, orientation: 'vertical' | 'horizontal') => {
  const ow = orientation === 'vertical' ? 1080 : 1920;
  const oh = orientation === 'vertical' ? 1920 : 1080;
  const w = ow / f.zoom;
  const h = oh / f.zoom;
  return {x: f.x - w / 2, y: f.y - h / 2, w, h};
};

export const Street: React.FC<StreetProps> = ({layer, time = 'day', width = W, height = H, glow = 1, focus = 0, seed = 0, xray = 0, highlightColumn}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = makeCtx(time, frame, seed, clamp01(glow), uid);
  const xr = clamp01(xray);
  const s = Math.min(width / W, height / H);
  const tr = s !== 1 ? `scale(${s})` : undefined;

  if (layer === 'front') {
    return (
      <g transform={tr}>
        <Foreground c={c} xray={xr} />
      </g>
    );
  }

  const blur = clamp01(focus) * 8;
  return (
    <g transform={tr}>
      {blur > 0 && (
        <defs>
          <filter id={c.id('focus')} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
      )}
      {/* arka plan (odak dışı bulanıklaşabilir) */}
      <g filter={blur > 0 ? `url(#${c.id('focus')})` : undefined}>
        <Backdrop c={c} />
        <NeighborLeft c={c} />
        <NeighborRight c={c} />
        <Building c={c} />
      </g>
      {/* güneş hüzmeleri (arka katmanda: karakter yüzlerini yıkamaz) */}
      <SunBeams c={c} />
      {/* zemin (bina önü kaldırım, yol, ön kaldırım) */}
      <Ground c={c} />
      {/* kesit açılımı: alttan yukarı silme (cephe silme çizgisinin altında tamamen örtülür; çift pozlama yok) */}
      <g filter={blur > 0 ? `url(#${c.id('focus')})` : undefined}>
        <Cat c={c} />
        {xr > 0 && <Xray c={c} highlight={highlightColumn} xr={xr} />}
        <FarLamp c={c} />
        <PoleAndCables c={c} />
        <ParkedCar c={c} />
      </g>
      {/* orta plan: karakter düzlemi objeleri */}
      <Bollard c={c} x={540} baseY={1772} />
      <Bollard c={c} x={1850} baseY={1772} />
      <TreeCanopy c={c} />
      <NearLamp c={c} />
    </g>
  );
};

export default Street;
