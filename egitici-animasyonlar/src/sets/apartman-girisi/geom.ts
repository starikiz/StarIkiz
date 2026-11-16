// Apartman girişi — sahne geometrisi (tek noktalı perspektif) ve yardımcılar.
// Tüm sayılar varsayılan 2400×2400 sahne koordinatındadır.
//
// Perspektif modeli: ufuk HORIZON, kaçış noktası VPX. "k" bir düzlemin derinlik ölçeğidir:
// k = 1 karakterlerin durduğu düzlem (FLOOR_Y), k = K_WALL arka duvar, k > 1 kameraya yakın ön plan.
// Bir düzlemdeki nokta başka bir derinliğe atK ile taşınır (ekran → ekran).

export const SIZE = 2400;
export const OVER = 420; // kırpma/pan için kenarlardan taşkın çizim payı
export const L = -OVER;
export const R = SIZE + OVER;

export const HORIZON = 1230; // göz hizası (kamera ≈ 1,64 m)
export const VPX = 1300;
export const FLOOR_Y = 1900; // karakter düzlemi zemini (k = 1)
export const WALL_BASE = 1790; // arka duvar zemin çizgisi
export const K_WALL = (WALL_BASE - HORIZON) / (FLOOR_Y - HORIZON); // ≈ 0.836
export const CHAR_SCALE = 0.85;
export const PX_PER_M = 480 * CHAR_SCALE; // k = 1 düzleminde 1 m ≈ 408 px (scale=1 ayakta 820 px ≈ 1,71 m)
export const M_WALL = PX_PER_M * K_WALL; // arka duvarda 1 m ≈ 341 px
export const CEIL_Y = WALL_BASE - 2.8 * M_WALL; // tavan–duvar birleşimi ≈ 835
export const DADO_Y = WALL_BASE - 1.15 * M_WALL; // iki renkli boyanın alt bandı üst çizgisi ≈ 1398

export const kToY = (k: number) => HORIZON + (FLOOR_Y - HORIZON) * k;
export const yToK = (y: number) => (y - HORIZON) / (FLOOR_Y - HORIZON);
export const atK = (x: number, y: number, kFrom: number, kTo: number) => ({
  x: VPX + ((x - VPX) * kTo) / kFrom,
  y: HORIZON + ((y - HORIZON) * kTo) / kFrom,
});
/** Tavanda k derinliğindeki çizginin ekran y'si */
export const ceilYAt = (k: number) => HORIZON + ((CEIL_Y - HORIZON) / K_WALL) * k;

// ---- Kapı (arka duvar, solda) ----
export const DOOR = {x: 90, y: 903, w: 470, h: WALL_BASE - 903}; // dış kasa
export const DOOR_OPEN = {x: 112, y: 1062, w: 426, h: WALL_BASE - 4 - 1062}; // kanat boşluğu
export const DOOR_TRANSOM = {x: 112, y: 925, w: 426, h: 115};
export const DOOR_LEAF = {hinge: 114, w: 284, top: 1062, bottom: WALL_BASE - 4}; // açılır kanat (menteşe solda)
export const DOOR_FIXED = {x: 402, w: 134};

// ---- Posta kutuları ----
// w 204: sağ kenar (kasa dahil) 850 → 9:16 ikili kadrajın sol kenarının (864) dışında kalır, kenara teğet dilim oluşmaz
export const MAILBOX = {x: 640, y: 1190, w: 204, h: 232, cols: 3, rows: 4};

// ---- İlan panosu ----
export const BOARD = {x: 1160, y: 1100, w: 360, h: 300};
export const BOARD_HEADER = {x: 1178, y: 1116, w: 324, h: 42};
export const BOARD_CORK = {x: 1176, y: 1166, w: 328, h: 218};
/** Boş ilan yuvası: "riskli yapı ilanı" sonradan buraya iğnelenir (A3'e yakın, duvar ölçeğinde). */
export const NOTICE_SLOT = {x: 1394, y: 1188, w: 100, h: 140};

// ---- Merdiven (sağda, arka duvar boyunca yükselir) ----
export const STAIR_K = 0.925; // merdivenin ön (korkuluk) yüzü derinliği
export const STAIR = {
  x0: 1890, // ilk rıhtın ön yüzdeki x'i
  baseY: kToY(STAIR_K), // ön yüz zemin çizgisi ≈ 1850
  run: 0.28 * PX_PER_M * STAIR_K, // ≈ 105.7
  rise: 0.17 * PX_PER_M * STAIR_K, // ≈ 64.2
  n: 9,
};
export const RAIL_H = 0.9 * PX_PER_M * STAIR_K; // korkuluk yüksekliği (basamak burnundan)
export const stairToWall = (x: number, y: number) => atK(x, y, STAIR_K, K_WALL);
/** Duvar tarafındaki ilk rıht x'i ve basamak ölçüleri */
export const STAIR_WALL = (() => {
  const a = stairToWall(STAIR.x0, STAIR.baseY);
  return {x0: a.x, run: STAIR.run * (K_WALL / STAIR_K), rise: STAIR.rise * (K_WALL / STAIR_K)};
})();
/** Duvarda x konumundaki merdiven üst yüzü (basamak burunlarından geçen eğik çizgi) */
export const stairWallLineY = (x: number) => WALL_BASE - Math.max(0, x - STAIR_WALL.x0) * (STAIR_WALL.rise / STAIR_WALL.run);
/** Dado (alt boya bandı) çizgisi: düz, merdivende eğime paralel yükselir */
export const dadoAt = (x: number) => {
  const knee = STAIR_WALL.x0 - 30;
  return x <= knee ? DADO_Y : DADO_Y - (x - knee) * (STAIR_WALL.rise / STAIR_WALL.run);
};

// ---- Sahanlık penceresi (merdiven üstünde, arka duvarda) ----
export const WINDOW = {x: 2010, y: 890, w: 290, h: 260};

// ---- Tavan lambası ----
export const LAMP = {x: 1360, k: 0.9, mountY: ceilYAt(0.9), y: ceilYAt(0.9) + 34};
export const LAMP_POOL = {x: 1360, y: kToY(0.9) + 40, rx: 640, ry: 125};

// ---- Saksı (kapı yanında) ve paspas ----
export const PLANT = {x: 612, y: WALL_BASE + 10};
export const SWITCH = {x: 598, y: 1376};
export const INTERCOM = {x: 598, y: 1248};

// ---- Sabah güneş hüzmesi: pencereden zemine düşen ışık lekesi ----
// Güneş arkadan-sağdan, alçak sabah güneşi: 1 m düşüşte SUN_FWD m öne, SUN_SIDE m sola ilerler
// (leke zemine uzun düşer → 9:16 kadrajın alt boş zeminini de ışık taşır).
export const SUN_FWD = 1.15;
export const SUN_SIDE = 0.8;
const sunPatch = () => {
  const toPlaneM = (x: number) => (VPX + (x - VPX) / K_WALL - VPX) / PX_PER_M; // duvardaki x → metre (VP'den)
  const hOf = (y: number) => (WALL_BASE - y) / M_WALL;
  const z1 = 7.6;
  const zw = z1 / K_WALL;
  const hit = (wx: number, wy: number) => {
    const h = hOf(wy);
    const fwd = h * SUN_FWD;
    const xm = toPlaneM(wx) - h * SUN_SIDE;
    const k = z1 / (zw - fwd);
    return {x: VPX + xm * PX_PER_M * k, y: kToY(k)};
  };
  const {x, y, w, h} = WINDOW;
  return {
    tl: hit(x, y),
    tr: hit(x + w, y),
    br: hit(x + w, y + h),
    bl: hit(x, y + h),
    map: (u: number, v: number) => hit(x + w * u, y + h * v),
  };
};
export const SUN_PATCH = sunPatch();

// ---- Tavanda sarkık kiriş (kameraya yakın): ön yüz k=1.5, arka alt kenar k=1.35, alt yüz 2,5 m'de ----
export const BEAM = {
  topY: ceilYAt(1.5),
  frontBot: HORIZON + (FLOOR_Y - HORIZON - 2.5 * PX_PER_M) * 1.5,
  backBot: HORIZON + (FLOOR_Y - HORIZON - 2.5 * PX_PER_M) * 1.35,
};

// ---- Elektrik sayaç panosu (sac dolap, posta kutularının sağ üstü; boş krem duvarı doldurur) ----
export const METER = {x: 925, y: 948, w: 176, h: 164}; // sol yan yüz 911: 9:16 ikili kadrajda ~47 px payla tam içeride

// ---- Kıl çatlak (opsiyonel `crack` prop'u): tavan–duvar birleşiminden panonun sağ üstüne iner ----
// Ana hat + iki dal; sahne kodu ENTRANCE.crack.tip ile "çatlağa zoom" yapabilir.
export const CRACK = {
  main: [
    [1614, 838],
    [1607, 870],
    [1592, 902],
    [1596, 934],
    [1577, 968],
    [1569, 1006],
    [1551, 1042],
    [1555, 1072],
  ] as [number, number][],
  branches: [
    [
      [1592, 902],
      [1617, 924],
      [1628, 957],
    ],
    [
      [1569, 1006],
      [1542, 1020],
      [1524, 1046],
    ],
  ] as [number, number][][],
};
