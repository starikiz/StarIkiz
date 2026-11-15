// Karakter bileşen sözleşmesi — STYLE.md'ye bakın.
// KURAL: Yeni OPSİYONEL prop eklemek serbest; mevcut prop'ları değiştirmek/silmek yasak.

export type MouthShape = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X'; // Preston Blair / Rhubarb
// A: m/b/p kapalı · B: hafif açık dişler · C: e/i açık · D: a çok açık · E: o yuvarlak
// F: u büzük · G: f/v dişler dudakta · H: l dil · X: dinlenme

export type Pose = 'stand' | 'stand-back' | 'sit' | 'bust';
export type Expr = 'neutral' | 'happy' | 'sad' | 'surprised' | 'tired' | 'teary' | 'laugh' | 'worried' | 'thinking';
// 'prop': karakterin imza objesini tutması (Elif: tablet, Nermin: gözlüğünü düzeltir/tutar, Hasan: klasör)
// 'hands-mouth': elleri ağzında (şaşkınlık/endişe)
export type Arms = 'rest' | 'point' | 'wave' | 'explain' | 'hands-mouth' | 'prop';

export type CharacterProps = {
  x: number; // ayak/oturma tabanının ortası (sahne koordinatı, px)
  y: number;
  scale?: number; // scale=1 -> ayakta boy ≈ 820 px
  pose: Pose;
  expr?: Expr; // varsayılan 'neutral'
  arms?: Arms; // varsayılan 'rest'
  mouth?: MouthShape; // dudak senkronu; verilmezse ifadeye uygun kapalı ağız
  lookX?: number; // göz bebeği yönü -1..1
  lookY?: number;
  headTilt?: number; // derece
  headTurn?: number; // -1..1 (hafif yan dönüş)
  flip?: boolean; // yatay ayna
  seed?: number; // göz kırpma / nefes faz kaydırma
  rim?: {color?: string; side?: 'left' | 'right'}; // kenar ışığı
};

export type Point = {x: number; y: number};
export type Anchors = {
  head: (p: CharacterProps) => Point; // baş merkezi (kamera kadrajı için)
  hands: (p: CharacterProps) => {left: Point; right: Point}; // obje yerleştirme için
};

// Karakter boyu (scale=1, ayakta)
export const STAND_HEIGHT = 820;
