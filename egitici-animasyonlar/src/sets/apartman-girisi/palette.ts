// Apartman girişi — zaman dilimine göre palet.
// Yüzey renkleri tek bir gün ışığı paletinden türetilir; akşam/gece, ışık rengiyle "çarpılarak" elde edilir
// (bütün setlerde aynı mantık: akşam #B9946E + lamba #FFD08A, sabah #8FB3D9 → #F6C27A).
import type {TimeOfDay} from '../contracts';
import {tint} from '../../characters/shared';

const hexToRgb = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
/** Renk karışımı a→b, t 0..1 */
export const mix = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
/** Çarpma (ışık rengi) + parlaklık */
const mul = (hex: string, light: string, k: number) => {
  const A = hexToRgb(hex);
  const B = hexToRgb(light);
  return toHex((A[0] * B[0] * k) / 255, (A[1] * B[1] * k) / 255, (A[2] * B[2] * k) / 255);
};

// Gün ışığı tabanı (3 ton her yüzeyde shade()/tint() ile türetilir)
const BASE = {
  wallUp: '#E9DDC4', // krem üst duvar
  wallLow: '#6E8D95', // tozlu petrol-mavi yağlı boya alt bant
  dado: '#4D6B73', // ayırıcı şerit
  skirt: '#958778', // mozaik süpürgelik
  floor: '#CFC1AA', // mozaik (terrazzo) zemin
  floorBorder: '#93604A', // zemin bordür şeridi
  chipA: '#8B7D6D',
  chipB: '#F1EADC',
  chipC: '#A5634B',
  chipD: '#5E5853',
  chipE: '#D8C49B',
  divider: '#A28C6A', // pirinç derz çıtası
  ceiling: '#E4DAC7',
  doorMetal: '#6E6156', // eloksal bronz alüminyum
  mailbox: '#A7AFB4',
  cork: '#C0925F',
  boardWood: '#7D5237',
  header: '#3E5C49',
  headerInk: '#F4F1EA',
  paper: '#F6F2E7',
  paperY: '#F3E2A2',
  paperB: '#D9E6EF',
  paperP: '#F1C5B3',
  tread: '#C9BBA5',
  riser: '#B4A691',
  iron: '#353B41',
  handrail: '#80502F',
  pot: '#B8653F',
  leaf: '#3F7C4B',
  leafDark: '#2A5A38',
  winFrame: '#ECE7DB',
  lampGlass: '#F3EFE7',
  conduit: '#DAD3C5',
  plate: '#EFE9DC',
  mat: '#7B5E46',
  intercom: '#E3DACA',
  meter: '#B3B5AE', // sac sayaç panosu
};
export type EntrancePalette = typeof BASE & {
  time: TimeOfDay;
  sun: number; // pencere hüzmesi gücü 0..1
  lamp: number; // tavan lambası 0..1
  beam: string; // hüzme rengi
  lampLight: string;
  ambient: string; // gölge/ortam rengi (çarpma katmanı)
  ambientAlpha: number;
  sky: [string, string, string]; // pencere/kapı dışı gökyüzü üst→alt
  facade: string;
  facadeWin: string;
  litWin: number; // karşı binada yanan pencere oranı
  street: string;
  tree: string;
  streetLamp: number;
  frost: number; // buzlu cam beyazlığı
  glassGlow: number; // camın kendi parlaklığı
  neon: number; // zamanlayıcı düğmesi neon ışığı
  vignette: number;
  dusk: boolean; // akşam/gece: kapı camı soğuk mavi + sokak lambası sıcak noktası
  charLight: string; // karakterlerin 3 tonlu `light` yolu için önerilen renk (ENTRANCE.rim[time].lightColor)
};

const mapAll = (f: (c: string) => string) => {
  const o: Record<string, string> = {};
  for (const [k, v] of Object.entries(BASE)) o[k] = f(v);
  return o as typeof BASE;
};

export const palette = (time: TimeOfDay = 'day'): EntrancePalette => {
  if (time === 'evening') {
    // Genel: yüzeyler ~0.8 parlaklıkta, hafif sıcak. Asıl karanlık, lambadan uzaklaştıkça artan serin-mor
    // radyal düşüşten (BackGrade 'evening') gelir → havuz içi sıcak, kenarlar serin; değer aralığı korunur.
    const base = mapAll((c) => mul(mix(c, '#B9946E', 0.08), '#F2D6B4', 0.82));
    // Mavi aile (alt bant, ayırıcı şerit, merdiven yan yüzü): maviyi koru (gölgede serin okunur), havuzda ısınır.
    const warmCool = (c: string, k = 0.9) => mul(mix(c, '#6E5544', 0.25), '#E8DCCF', k);
    // Kâğıtlar lamba havuzunun dışında kalsa da mantardan en az 3:1 ayrışsın.
    const paperLift = (c: string) => tint(c, 0.1);
    return {
      ...base,
      wallLow: warmCool(BASE.wallLow),
      dado: warmCool(BASE.dado, 0.84),
      paper: paperLift(base.paper),
      paperY: paperLift(base.paperY),
      paperB: paperLift(base.paperB),
      paperP: paperLift(base.paperP),
      headerInk: tint(base.headerInk, 0.2),
      cork: mul(base.cork, '#FFFFFF', 0.84), // mantar biraz koyu: kâğıtlarla kontrast
      time,
      sun: 0,
      lamp: 1,
      beam: '#FFD08A',
      lampLight: '#FFC97A',
      ambient: '#2E2632', // serin-mor düşüş (lamba havuzunun dışı)
      ambientAlpha: 0.55,
      sky: ['#1E2648', '#3D3F6E', '#B0706A'],
      facade: '#3B3A4F',
      facadeWin: '#262B42',
      litWin: 0.55,
      street: '#3A3B4A',
      tree: '#25343A',
      streetLamp: 1,
      frost: 0.16,
      glassGlow: 0.35,
      neon: 1,
      vignette: 0.55,
      dusk: true,
      charLight: '#F6CF9C',
    };
  }
  if (time === 'night') {
    return {
      ...mapAll((c) => mul(mix(c, '#232B47', 0.2), '#B8B4C8', 0.5)),
      time,
      sun: 0,
      lamp: 0.85,
      beam: '#FFD08A',
      lampLight: '#FFC97C',
      ambient: '#141A2E',
      ambientAlpha: 0.6,
      sky: ['#0D1226', '#18203D', '#2A2F52'],
      facade: '#22263A',
      facadeWin: '#171B2C',
      litWin: 0.3,
      street: '#252838',
      tree: '#172126',
      streetLamp: 1,
      frost: 0.12,
      glassGlow: 0.35,
      neon: 1,
      vignette: 0.65,
      dusk: true,
      charLight: '#E9C79A',
    };
  }
  if (time === 'day') {
    return {
      ...mapAll((c) => mul(c, '#FFFDF8', 1.02)),
      time,
      sun: 0.7,
      lamp: 0,
      beam: '#FFF0D2',
      lampLight: '#FFD08A',
      ambient: '#8FA6C2',
      ambientAlpha: 0.12,
      sky: ['#8DBBE6', '#BFDDF3', '#EAF3F6'],
      facade: '#E8D7B9',
      facadeWin: '#8FA0AC',
      litWin: 0,
      street: '#D9D3C7',
      tree: '#7FA765',
      streetLamp: 0,
      frost: 0.5,
      glassGlow: 0.55,
      neon: 0.25,
      vignette: 0.2,
      dusk: false,
      charLight: '#FFF4E0',
    };
  }
  // sabah (varsayılan zaman kullanıcı tarafından 'morning' verildiğinde): soğuk gölge → altın hüzme
  return {
    ...mapAll((c) => mul(mix(c, '#8FB3D9', 0.06), '#FFF6EA', 0.97)),
    time,
    sun: 1,
    lamp: 0,
    beam: '#FFD39A',
    lampLight: '#FFD08A',
    ambient: '#7F9FC6',
    ambientAlpha: 0.2,
    sky: ['#86AEDB', '#C9D9E6', '#F6C27A'],
    facade: '#E7CFA6',
    facadeWin: '#8C9BA8',
    litWin: 0,
    street: '#D8CFC0',
    tree: '#86A86A',
    streetLamp: 0,
    frost: 0.5,
    glassGlow: 0.6,
    neon: 0.3,
    vignette: 0.25,
    dusk: false,
    charLight: '#FFEFD6',
  };
};
