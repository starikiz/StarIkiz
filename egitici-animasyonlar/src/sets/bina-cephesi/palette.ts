// Bina cephesi — zaman paletleri (rehber §9 / STYLE.md ışık paleti).
// Dünya renkleri gündüz tonunda tanımlanır; grade(t) her rengi zamana göre eşler (akşam: #B9946E sıcak kahve-bej, koyu gölgeler).
// Yanan pencere / lamba renkleri grade'den geçmez (ışık kaynağıdır).
import type {TimeOfDay} from '../contracts';
import {shade, tint} from '../../characters/shared';

const hexToRgb = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export const mix = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
const multiply = (a: string, b: string) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return toHex((A[0] * B[0]) / 255, (A[1] * B[1]) / 255, (A[2] * B[2]) / 255);
};

export type Grade = (hex: string) => string;

export const makeGrade = (time: TimeOfDay): Grade => {
  const cache = new Map<string, string>();
  const fn = (hex: string): string => {
    switch (time) {
      case 'evening':
        // sıcak kahve-bej alacakaranlık (cephe ≈ #B9946E): çarp [0.86, 0.74, 0.62] + koyu kahveye hafif çek.
        // Mor yalnız gökyüzü üstünde ve gölge tonlarında kalır.
        return mix(multiply(hex, '#DBBD9E'), '#3A2A26', 0.12);
      case 'night':
        return mix(multiply(hex, '#5D6A94'), '#141A2E', 0.38);
      case 'morning':
        return mix(multiply(hex, '#FFF1DC'), '#F6C27A', 0.06);
      default:
        return hex;
    }
  };
  return (hex: string) => {
    let v = cache.get(hex);
    if (!v) {
      v = fn(hex);
      cache.set(hex, v);
    }
    return v;
  };
};

/** 3 ton: ana · gölge (soğuk) · ışık (sıcak) — hepsi zamana göre derecelendirilmiş */
export type Tri = {b: string; s: string; l: string; d: string};
export const tri = (g: Grade, base: string, sAmt = 0.18, lAmt = 0.12): Tri => ({
  b: g(base),
  s: g(shade(base, sAmt)),
  l: g(tint(base, lAmt)),
  d: g(shade(base, sAmt * 2)),
});

export type SkyPalette = {
  top: string;
  mid: string;
  horizon: string;
  sun: string;
  sunX: number;
  sunY: number;
  sunR: number;
  cloud: string;
  cloudShade: string;
  cloudLight: string;
  hillFar: string;
  hillNear: string;
  cityFar: string;
  haze: string;
  starOpacity: number;
};

export const SKY: Record<TimeOfDay, SkyPalette> = {
  day: {
    top: '#5E9BD6', mid: '#8DBDE3', horizon: '#D5E7EE', sun: '#FFF4D8', sunX: 2520, sunY: -120, sunR: 1300,
    cloud: '#FBFCFD', cloudShade: '#C9D6E6', cloudLight: '#FFF7E6',
    hillFar: '#9DB8C4', hillNear: '#8EA897', cityFar: '#B9C9D2', haze: '#DCEAF0', starOpacity: 0,
  },
  morning: {
    top: '#8FB3D9', mid: '#C7D4DF', horizon: '#F6C27A', sun: '#FFE2A6', sunX: 2500, sunY: 900, sunR: 1200,
    cloud: '#FFF0DE', cloudShade: '#BFB7C9', cloudLight: '#FFE0B0',
    hillFar: '#A7AFC2', hillNear: '#94A08E', cityFar: '#C9C3C8', haze: '#F2DCC0', starOpacity: 0,
  },
  evening: {
    top: '#2C3560', mid: '#9A6E76', horizon: '#EFA060', sun: '#FFC27A', sunX: 2460, sunY: 1420, sunR: 1250,
    cloud: '#D69A88', cloudShade: '#6E5266', cloudLight: '#FFC890',
    hillFar: '#7A6474', hillNear: '#5A4E50', cityFar: '#8E7480', haze: '#D29872', starOpacity: 0.5,
  },
  night: {
    top: '#141A2E', mid: '#1D2440', horizon: '#323B5E', sun: '#9CB2E8', sunX: 2200, sunY: 200, sunR: 700,
    cloud: '#3A4466', cloudShade: '#232B47', cloudLight: '#56628A',
    hillFar: '#262E4A', hillNear: '#1E253C', cityFar: '#2E3756', haze: '#3A4466', starOpacity: 0.9,
  },
};

/** Gündüz bazında dünya renkleri */
export const BASE = {
  facade: '#E9D6B6', // sıcak krem sıva
  facadeAccent: '#CF8E6E', // kiremit/somon kat bantları + balkon parapetleri
  plinth: '#8E8B86', // bodrum serpme sıva / granit
  shopClad: '#5B6270', // dükkân çerçevesi (koyu gri kompozit)
  pvc: '#F3F1EC',
  sill: '#F0EDE6',
  glassDay: '#9FC4DE',
  glassDeep: '#5F86A6',
  curtainA: '#EAD7C8',
  curtainB: '#C9D7C6',
  curtainC: '#E6C6CF',
  shutter: '#D8D6D0',
  acUnit: '#E8EAEA',
  copper: '#B9774A',
  metal: '#8A929C',
  railing: '#5E6672',
  tank: '#E8EDEF',
  solar: '#2E4A78',
  neighborL: '#BCC6A4', // adaçayı yeşili
  neighborR: '#BFC6CC', // açık gri-mavi (sıcak ana binayı öne çıkarır)
  neighborFar: '#C9C3B8',
  pavement: '#B9AEA2',
  pavementB: '#AFA497',
  kerb: '#D3CFC7',
  asphalt: '#5D6068',
  roadLine: '#ECE8DE',
  tactile: '#E2B23A',
  bark: '#9A8F78',
  barkPatch: '#C9C2A6',
  barkDark: '#6E6553',
  leaf: '#5E8A3E',
  leafDark: '#3E6630',
  leafLight: '#93B652',
  lampPole: '#47505C',
  pole: '#8A8378',
  cable: '#2C2F36',
  cat: '#D98E4A',
  awningA: '#3E7D68',
  awningB: '#EFE6D2',
  shopInterior: '#3C4350',
  doorAlu: '#9AA3AD',
};

/** Işık kaynağı renkleri (grade'siz) */
export const LIGHT = {
  window: '#FFD08A',
  windowHot: '#FFE7B8',
  tv: '#8FC6FF',
  lamp: '#FFD08A',
  lampCore: '#FFF4D6',
  shop: '#FFE2A8',
};
