// Mekân (set) sözleşmesi — rehber bölüm 8-9. Yeni OPSİYONEL prop eklenebilir; mevcutlar değiştirilmez.
export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

export type SetProps = {
  layer: 'back' | 'front'; // karakterler back ile front arasına çizilir
  time?: TimeOfDay; // varsayılan 'day'
  width?: number; // sahne koordinatı genişliği (varsayılan 2400, 16:9 ve 9:16 kırpmalarına taşkın)
  height?: number; // varsayılan 2400
  glow?: number; // 0..1 ışık kaynaklarının yoğunluğu (lamba, pencere)
  focus?: number; // 0..1 arka plan bulanıklığı (alan derinliği)
  seed?: number; // toz zerreleri / titreşim fazı
};

// Her set şu sabitleri export eder (ör. ENTRANCE): floorY, characterScale, kritik objelerin konumları,
// karakter durma noktaları (spots), 9:16 ve 16:9 için önerilen kamera çerçeveleri (frames).
export type Spot = {x: number; y: number; scale?: number; facing?: 'left' | 'right'};
export type CameraFrame = {x: number; y: number; zoom: number}; // set koordinatında kadraj merkezi + zoom

export type SetConstants = {
  size: {w: number; h: number};
  floorY: number;
  characterScale: number;
  spots: Record<string, Spot>;
  frames: {vertical: Record<string, CameraFrame>; horizontal: Record<string, CameraFrame>};
  [k: string]: unknown;
};
