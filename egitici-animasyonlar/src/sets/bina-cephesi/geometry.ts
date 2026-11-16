// Bina cephesi / sokak seti — geometri (set koordinatı 2400×2400).
// Tek noktalı perspektif: ufuk HORIZON_Y, kaçış noktası (VP_X, HORIZON_Y). Kamera ≈ 1,5 m yükseklikte.
// Bina düzlemi ≈ 46 px/m; ön kaldırım (karakterler) ≈ 229 px/m. Ölçek yardımcı: scaleAt(y).

export const W = 2400;
export const H = 2400;
/** Taşkın çizim sınırları (kamera pan/zoom'da boşluk görünmesin) */
export const EX = {x0: -420, x1: 2820, y0: -420, y1: 2820};

export const HORIZON_Y = 1490;
export const VP_X = 1200;

/** Karakter ölçeği: ön kaldırımda (FLOOR_Y) 0.46; zemin y'sine göre doğrusal (perspektif). */
export const FLOOR_Y = 1840;
export const CHAR_SCALE = 0.46;
export const scaleAt = (y: number) => (CHAR_SCALE * (y - HORIZON_Y)) / (FLOOR_Y - HORIZON_Y);
/** Zemin y'sinde 1 metre kaç px (insan boyu 1,65 m = 820·scale px) */
export const pxPerMeterAt = (y: number) => (scaleAt(y) * 820) / 1.65;
/** Bina düzlemindeki bir noktanın derinlik (factor<1 = daha uzak) yönündeki izdüşümü */
export const persp = (x: number, y: number, f: number) => ({x: VP_X + (x - VP_X) * f, y: HORIZON_Y + (y - HORIZON_Y) * f});

// ---------------------------------------------------------------- ana bina
export const COL_X = [840, 1020, 1200, 1380, 1560] as const; // aks çizgileri (kolon merkezleri)
export const BAY_W = 180; // ≈ 3,9 m açıklık
export const BX0 = 820; // cephe dış kenarları (sıva dahil)
export const BX1 = 1580;
/** Döşeme üst kotları: [zemin kat döşemesi, 1. kat, 2, 3, 4, 5], ROOF = çatı döşemesi */
export const SLAB = [1490, 1334, 1205, 1076, 947, 818] as const;
export const ROOF = 689;
export const PARAPET_TOP = 668;
export const BEAM_D = 22; // kiriş yüksekliği (döşeme üstünden aşağı)
export const SLAB_T = 8; // döşeme kalınlığı
export const PAVE_Y = 1560; // bina önü kaldırım kotu (bina tabanı)
export const BASEMENT_FLOOR = 1646; // bodrum döşemesi (zeminin altında, yalnız kesitte)
export const FOUND_BOTTOM = 1680; // radye temel altı

/** Bodrum bant pencereleri — kaldırımın hemen üstünde, kirişin hemen altında (kısa kolon bölümü) */
export const BAND_SILL = 1549; // denizlik = bodrum perde duvarının üstü
export const BAND_HEAD = 1515; // pencere üstü (kiriş altı 1512)
export const BAND_WINDOWS = [0, 1, 2].map((i) => ({
  id: `bant${i + 1}`,
  x: COL_X[i] + 16,
  y: BAND_HEAD,
  w: BAY_W - 32,
  h: BAND_SILL - BAND_HEAD,
}));

/** Taşıyıcı kolonlar — highlightColumn için kimlikler */
export type ColumnInfo = {id: string; x: number; w: number; top: number; bottom: number; free?: {top: number; bottom: number}; kind: 'bodrum' | 'zemin' | 'normal'};
const colW = (kind: ColumnInfo['kind']) => (kind === 'normal' ? 22 : 26);
export const COLUMNS: ColumnInfo[] = [
  // B1..B5: bodrum kolonları. "free" = bant pencere hizasındaki serbest boy → KISA KOLON (B2, B3 iki yanında da bant pencere var)
  ...COL_X.map((x, i) => ({
    id: `B${i + 1}`,
    x,
    w: colW('bodrum'),
    top: SLAB[0] + BEAM_D,
    bottom: BASEMENT_FLOOR,
    free: i <= 3 ? {top: SLAB[0] + BEAM_D, bottom: BAND_SILL} : undefined,
    kind: 'bodrum' as const,
  })),
  // Z1..Z5: zemin kat (dükkân) kolonları — dolgu duvarı yok → YUMUŞAK KAT
  ...COL_X.map((x, i) => ({id: `Z${i + 1}`, x, w: colW('zemin'), top: SLAB[1] + BEAM_D, bottom: SLAB[0], kind: 'zemin' as const})),
  // K1..K5: normal katlar (1-5) boyunca sürekli
  ...COL_X.map((x, i) => ({id: `K${i + 1}`, x, w: colW('normal'), top: ROOF + BEAM_D, bottom: SLAB[1], kind: 'normal' as const})),
];
export const COLUMN_IDS = COLUMNS.map((c) => c.id);

/** Normal kat açıklık düzeni (bay 0..3): pencere / balkon */
export type BayKind = 'window' | 'balcony';
export const BAY_KIND: BayKind[] = ['window', 'balcony', 'balcony', 'window'];
/** Balkon çeşitlemesi: [kat][bay] → */
export type BalconyDress = 'plants' | 'laundry' | 'glazed' | 'dish' | 'plain' | 'stari' | 'chairs';
export const BALCONY_DRESS: Record<number, Partial<Record<number, BalconyDress>>> = {
  1: {1: 'plants', 2: 'stari'},
  2: {1: 'chairs', 2: 'glazed'},
  3: {1: 'laundry', 2: 'plain'},
  4: {1: 'plain', 2: 'dish'},
  5: {1: 'plants', 2: 'plain'},
};
/** Stari'nin çıktığı balkon (1. kat, 3. bay) — korkuluk ön katmanda */
export const STARI_BALCONY = {floor: 1, bay: 2, x0: COL_X[2] + 6, x1: COL_X[3] - 6, floorY: SLAB[1], railTop: SLAB[1] - 46};

/** Zemin kat: dükkân (bay 0-2) + apartman girişi (bay 3) */
export const SHOP = {x0: COL_X[0] + 14, x1: COL_X[3] - 14, fasciaTop: SLAB[1] + BEAM_D + 2, fasciaBottom: 1384, glassTop: 1394, glassBottom: 1478, floor: SLAB[0]};
export const ENTRANCE = {x: 1470, doorW: 70, doorTop: 1398, doorBottom: SLAB[0], stairX0: 1396, stairX1: 1556};

/** Klimalar (dış ünite) — [kat, x, y(üst)] */
export const AC_UNITS: [number, number, number][] = [
  [1, 980, 1296],
  [3, 980, 1038],
  [4, 980, 909],
  [2, 1468, 1168],
];

/** Çatı */
export const ROOF_ITEMS = {tanks: [{x: 900, w: 74}, {x: 990, w: 74}], solar: {x: 1110, w: 120}, dish: {x: 1290, y: PARAPET_TOP - 34}, penthouse: {x0: 1400, x1: 1540, top: 616}};

// ---------------------------------------------------------------- zemin
export const FAR_KERB_Y = 1592; // bina tarafı bordür üstü
export const ROAD_TOP = 1600;
export const ROAD_BOTTOM = 1742;
export const NEAR_KERB_Y = 1742; // ön bordür (üst yüzü görünür)
export const NEAR_PAVE_Y = 1758;
export const TACTILE_Y = 1764; // sarı hissedilebilir yüzey şeridi (bordüre yakın: karakterlerin ayaklarının arkasında kalır)

// ---------------------------------------------------------------- orta plan objeleri
export const TREE = {x: 300, baseY: 1905}; // çınar (ön kaldırım) — gövde ön katmanda (karakter düzleminden yakın)
/** Çınar gövdesi genişliği (ön katmanda çizilir; arkasından geçen karakteri örter) */
export const TREE_TRUNK_W = 0.4 * pxPerMeterAt(1905);
export const NEAR_LAMP = {x: 2090, baseY: 1800, headX: 1928, headY: 742}; // ön kaldırım sokak lambası
export const FAR_LAMP = {x: 1690, baseY: 1588, headX: 1656, headY: 1286};
export const POLE = {x: 752, baseY: 1588, topY: 1110}; // elektrik direği (sol aralık)
export const CAT = {x: 1494, y: 1504}; // giriş merdiveninde kedi
/** Sol komşu: eski 4 katlı, kırma kiremit çatılı. Sağ komşu: yeni 7 katlı, düz çatı. Aralıklarda yan cepheler perspektifte görünür. */
export const NEIGHBOR_L = {x0: -300, x1: 700, eave: 1090, ridge: 985};
export const NEIGHBOR_R = {x0: 1700, x1: 2700, top: 560};
/** Yan cephe derinliği (12 m) perspektif oranı */
export const SIDE_DEPTH_F = 0.714;

// ---------------------------------------------------------------- kesit (xray) silme geçişi
/** Kesit alttan yukarı açılır: silme çizgisinin set y'si (xray 0 → temel altı, 1 → parapet üstü) */
export const XRAY_WIPE = {from: FOUND_BOTTOM + 60, to: PARAPET_TOP - 30, edge: 40};
export const xrayWipeY = (xr: number) => XRAY_WIPE.from - Math.max(0, Math.min(1, xr)) * (XRAY_WIPE.from - XRAY_WIPE.to);
/** y'deki bir obje kesitin altında mı kalıyor (0 görünür … 1 tamamen kesitin altında) */
export const xrayCover = (y: number, xr: number) => {
  if (xr <= 0) return 0;
  const t = (y - xrayWipeY(xr)) / XRAY_WIPE.edge + 0.5;
  return Math.max(0, Math.min(1, t));
};
