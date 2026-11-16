// Elif'in ofisi — zaman dilimi paleti ve renk derecelendirme (deterministik).
import type {TimeOfDay} from '../contracts';
import {shade, tint} from '../../characters/shared';

const hexToRgb = (hex: string): [number, number, number] => {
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

/** Zaman dilimine göre ortam ışığı: çarpan (RGB) + sıcak/soğuk ekleme. Işık kaynakları (lamba, ekran) bu derecelendirmeden geçmez. */
type Look = {
  mul: [number, number, number];
  add: [number, number, number];
  sky: [string, string, string]; // üst, orta, ufuk
  hills: string;
  far: string; // uzak bina gövdesi
  near: string; // yakın bina aydınlık yüzü
  cityLit: number; // şehir pencerelerinin yanma oranı 0..1
  sun: number; // güneş hüzmesi / zemin lekesi gücü
  sunColor: string;
  lamp: number; // masa lambası
  pendant: number; // tavan armatürü
  ambient: string | null; // ön katmanda karakterleri de derecelendiren multiply rengi
  rim: {color: string; side: 'left' | 'right'};
};

export const LOOKS: Record<TimeOfDay, Look> = {
  morning: {
    mul: [1.0, 0.97, 0.93],
    add: [3, 1, -2],
    sky: ['#8FB3D9', '#C9C9C8', '#F6C27A'],
    hills: '#A9AFC0',
    far: '#B9B8C2',
    near: '#F2C994',
    cityLit: 0.08,
    sun: 1.15,
    sunColor: '#FFC98A',
    lamp: 0.45,
    pendant: 0.15,
    ambient: '#FFF7EE',
    rim: {color: '#FFC98A', side: 'right'},
  },
  day: {
    mul: [1, 1, 1],
    add: [0, 0, 0],
    sky: ['#7FB6E2', '#B5D6EE', '#E6EFF0'],
    hills: '#9FB8C6',
    far: '#BCCAD3',
    near: '#EADBC4',
    cityLit: 0,
    sun: 1,
    sunColor: '#FFE7B8',
    lamp: 0.55,
    pendant: 0.18,
    ambient: null,
    rim: {color: '#FFD08A', side: 'right'},
  },
  evening: {
    mul: [0.8, 0.68, 0.6],
    add: [10, 2, 0],
    sky: ['#3E4A7A', '#B0688A', '#F09A5C'],
    hills: '#6B587A',
    far: '#7A6A80',
    near: '#C98D6A',
    cityLit: 0.45,
    sun: 0.45,
    sunColor: '#FFB070',
    lamp: 1,
    pendant: 0.8,
    ambient: '#EFDCC9',
    rim: {color: '#FFB870', side: 'right'},
  },
  night: {
    mul: [0.36, 0.38, 0.55],
    add: [0, 2, 10],
    sky: ['#0E1430', '#18203E', '#2B3358'],
    hills: '#1C2340',
    far: '#262E4E',
    near: '#2F385A',
    cityLit: 0.7,
    sun: 0,
    sunColor: '#FFD08A',
    lamp: 1,
    pendant: 1,
    ambient: '#C9CEE4',
    rim: {color: '#FFC070', side: 'right'},
  },
};

/** Ortam ışığından geçen renk yardımcıları (her yüzeyde 3 ton: c / sh / ti). */
export type Grade = {
  time: TimeOfDay;
  look: Look;
  c: (hex: string) => string;
  sh: (hex: string, amt?: number) => string;
  ti: (hex: string, amt?: number) => string;
};

export const makeGrade = (time: TimeOfDay): Grade => {
  const look = LOOKS[time];
  const c = (hex: string) => {
    if (time === 'day') return hex;
    const [r, g, b] = hexToRgb(hex);
    return toHex(r * look.mul[0] + look.add[0], g * look.mul[1] + look.add[1], b * look.mul[2] + look.add[2]);
  };
  return {
    time,
    look,
    c,
    sh: (hex, amt) => c(shade(hex, amt)),
    ti: (hex, amt) => c(tint(hex, amt)),
  };
};

/** Seyrek deterministik "gürültü" (0..1) — doku yerleşimi için. */
export const hash01 = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
