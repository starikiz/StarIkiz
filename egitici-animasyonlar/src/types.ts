import type {Arms, Expr, Pose} from './characters/contracts';
import type {CameraFrame, TimeOfDay} from './sets/contracts';

export type Illustration = 'building' | 'building-cut-column' | 'core' | 'core-hero' | 'compare' | 'process' | 'none';

export type Scene =
  | {type: 'hook'; seconds: number; kicker?: string; title: string; highlight?: string; illo?: Illustration; voice: string}
  | {
      type: 'steps';
      seconds: number;
      title: string;
      steps: {title: string; text: string}[];
      voice: string;
      // İsteğe bağlı: alt yazının adımlarla eş zamanlı parçaları (adım başına bir parça).
      // Boşlukla birleştirildiğinde `voice` ile birebir aynı olmalıdır (npm run texts kontrol eder).
      voiceParts?: string[];
    }
  | {
      type: 'bullets';
      seconds: number;
      title: string;
      items: string[];
      tone?: 'neutral' | 'warning';
      illo?: Illustration;
      voice: string;
      stagger?: number; // maddeler arası gecikme (saniye); verilmezse otomatik
    }
  | {type: 'compare'; seconds: number; title: string; left: {title: string; items: string[]}; right: {title: string; items: string[]}; footer?: string; voice: string}
  | {type: 'cta'; seconds: number; title: string; voice: string};

export type Episode = {
  id: string; // Remotion composition id (harf, rakam, tire)
  number: number;
  series: string;
  topic: string;
  scenes: Scene[];
  caption: string; // paylaşım açıklaması
  hashtags: string[];
};

// ════════════════════════════════════════════════════════════════════════════
// SEZON 1 — karakterli, setli, kameralı bölümler (Pilot tipleri yukarıda, değişmedi).
// Yazım rehberi: src/episodes/sezon1/README-SCHEMA.md
// ════════════════════════════════════════════════════════════════════════════

/** Dikey (9:16) ve yatay (16:9) için ayrı değer verilebilen alan: `'twoShot'` ya da `{v: 'twoShot', h: 'orta'}` */
export type Orient<T> = T | {v: T; h: T};

/**
 * Sahne içi zaman. Sayı = sahne başından saniye. Metin biçimleri (satırlar 1'den sayılır):
 * 'L2' (2. satırın başı) · 'L2+0.5' · 'L2-0.3' · 'L2.end' (2. satırın sonu) · 'L2.end+0.2' · 'end' (sahne sonu) · 'end-1.5'
 */
export type T2 = number | string;

export type CharacterId = 'elif' | 'nermin' | 'hasan';
export type SetId = 'entrance' | 'street' | 'office' | 'basement' | 'livingRoom';
export type ArmsS2 = Arms | 'hip' | 'clasp'; // 'hip' yalnız Elif, 'clasp' yalnız Nermin

/** Bakış hedefi: karakter adı, 'camera', 'board' (ofis tahtası), 'down' / 'up', set noktası {x,y} ya da doğrudan [lookX, lookY] (EKRAN yönünde, -1..1) */
export type Look = CharacterId | 'camera' | 'board' | 'down' | 'up' | {x: number; y: number} | [number, number];

/** Bir set noktası: set sabitlerindeki spot adı (ör. 'elifWall') ya da serbest konum */
export type SpotRef = string | {x: number; y: number; scale?: number; facing?: 'left' | 'right'};

/** Karakter anahtar karesi. `at` anında başlar; sayısal alanlar `dur` saniyede yumuşakça geçer (varsayılan 0.5). */
export type CastKey = {
  at: T2;
  dur?: number;
  expr?: Expr; // 8–16 karelik çapraz geçiş (exprDur ile değiştirilebilir, kare)
  exprDur?: number;
  arms?: ArmsS2; // ön hazırlık (küçük ters hareket) + taşma/yerleşme ile değişir
  pose?: Pose;
  look?: Look | 'auto'; // 'auto' = konuşana bak (varsayılan)
  headTilt?: number;
  headTurn?: number;
  lean?: number; // yalnız Nermin
  spot?: Orient<SpotRef>; // yürüyerek/kayarak yeni noktaya (dur = yürüme süresi, varsayılan 1.2)
  flip?: boolean;
  visible?: boolean; // false = karakteri soldur (0.3 sn)
  ext?: Record<string, unknown>; // karaktere özel ek prop'lar (ör. Hasan {folder:false}, Nermin {armsExt:'clasp'})
};

export type CastMember = {
  spot: Orient<SpotRef>;
  pose?: Pose; // varsayılan 'stand'
  expr?: Expr;
  arms?: ArmsS2;
  flip?: boolean; // verilmezse spot.facing === 'left'
  seed?: number;
  headTurn?: number;
  headTilt?: number;
  look?: Look | 'auto';
  /** Kadraj dışından yürüyerek giriş */
  enter?: {from: 'left' | 'right'; at?: T2; dur?: number};
  /** Kadraj dışına yürüyerek çıkış */
  exit?: {to: 'left' | 'right'; at: T2; dur?: number};
  /** Yalnız Nermin + oturma odası: kanepede oturur (pose 'sit' kendiliğinden) */
  sofa?: boolean;
  keys?: CastKey[];
  ext?: Record<string, unknown>;
};

/** Konuşma satırı. Süre verilmezse okuma hızından (≈15 karakter/sn) hesaplanır. */
export type Line2 = {
  by: CharacterId; // konuşan (kadrajda olmasa da olur: dış ses)
  text: string; // alt yazı + dudak senkronu + seslendirme metni
  dur?: number; // saniye
  pause?: number; // satırdan önce ek bekleme (saniye)
  to?: CharacterId | 'camera'; // konuşanın bakacağı yer (varsayılan: ilk dinleyen)
  expr?: Expr; // satır başında konuşanın ifadesi
  arms?: ArmsS2; // satır başında konuşanın kolu
  cam?: Orient<string | CameraFrame> | CamCue; // satır başında kamera (ad → yumuşak geçiş; {move:'cut'} vb. için CamCue)
  bubble?: string; // kısa konuşma balonu (alt yazı yine görünür)
};

/** Kamera anahtarı: set frames adlarından biri (dikey/yatay ayrı adlar Orient ile) ya da serbest {x,y,zoom} */
export type CamCue = {
  at: T2;
  frame?: Orient<string | CameraFrame>;
  move?: 'cut' | 'ease' | 'slow'; // cut = sert kesme; ease = yumuşak push/pan (varsayılan, dur 1.0); slow = yavaş süzülme (dur 3.0)
  dur?: number;
  shake?: number; // 0..1 hafif sarsıntı (dur boyunca söner)
};

/** Set prop anahtarı: sayılar `dur` saniyede yumuşak geçer, diğerleri `at` anında değişir. Bkz. README-SCHEMA set tablosu. */
export type SetKey = {at: T2; dur?: number} & Record<string, number | string | boolean | undefined>;

/** Ekrana sabit boyutta etiket (set noktasına çizgiyle bağlı). Yalnız çizimde görünen şeyi adlandırır. */
export type Callout = {at: T2; until?: T2; anchor: string | {x: number; y: number}; text: string; side?: 'left' | 'right'; pos?: 'above' | 'below'};

export type SceneSet = {id: SetId; time?: TimeOfDay; props?: Record<string, number | string | boolean>};

type SceneBase2 = {
  seconds?: number; // verilmezse satırlardan hesaplanır
  lines?: Line2[];
  lead?: number; // ilk satırdan önce bekleme (varsayılan 0.5 sn)
  tail?: number; // son satırdan sonra bekleme (varsayılan 0.7 sn)
  transition?: 'fade' | 'cut' | 'dip'; // bu sahneye GİRİŞ geçişi (varsayılan 'fade' = 8 karelik çapraz geçiş)
  note?: string; // yazar notu (SENARYOLAR-SEZON1.md'ye yazılır, ekranda görünmez)
};

export type BoardItem = {text: string; at?: T2; sub?: string};
export type BoardDiagram = {name: 'frame' | 'corrosion' | 'short-column' | 'crack-types' | 'two-questions'; at?: T2; until?: T2; labels?: string[]};
export type BoardContent = {
  title: string;
  layout?: 'bullets' | 'steps' | 'checklist' | 'compare';
  items?: BoardItem[];
  /** compare düzeni için iki sütun */
  left?: {title: string; items: string[]};
  right?: {title: string; items: string[]};
  diagram?: BoardDiagram;
  tone?: 'light' | 'dark';
  /** O an konuşulan maddeyi vurgula (varsayılan true) */
  highlight?: boolean;
};

export type InsertContent =
  | {
      kind: 'screen';
      device?: 'tablet' | 'phone';
      appTitle: string; // generic başlık (gerçek kurum/marka adı ya da arayüzü YOK)
      query?: string; // arama kutusuna yazılan metin
      typeAt?: T2;
      result?: {title: string; lines?: string[]; tone?: 'neutral' | 'info'};
      resultAt?: T2;
      callout?: {text: string; at?: T2};
    }
  | {kind: 'card'; title: string; items: {text: string; at?: T2}[]; check?: boolean}
  | {kind: 'photo'; set: SceneSet; frame: Orient<string | CameraFrame>; caption?: string; stampAt?: T2};

export type Scene2 =
  | (SceneBase2 & {
      type: 'set-dialog';
      set: SceneSet;
      cast: Partial<Record<CharacterId, CastMember>>;
      camera?: CamCue[];
      setKeys?: SetKey[];
      callouts?: Callout[];
      board?: BoardContent; // yalnız ofis seti: tahtada içerik
      display?: 'lower-third' | 'subtitle'; // alt bantta konuşan adı (varsayılan lower-third)
    })
  | (SceneBase2 & {
      type: 'board';
      board: BoardContent;
      time?: TimeOfDay;
      elif?: Partial<CastMember>; // varsayılan: elifBoard noktasında tahtayı gösterir
      visitor?: {who: 'nermin' | 'hasan'} & Partial<CastMember>; // isteğe bağlı oturan/ayakta ziyaretçi
      camera?: CamCue[]; // varsayılan: medium → maddelerde tahtaya yavaş push-in
      callouts?: Callout[];
    })
  | (SceneBase2 & {type: 'insert'; insert: InsertContent; label?: string /* varsayılan 'temsilî' */})
  | (SceneBase2 & {type: 'cta'; title: string; elif?: boolean});

/** Her olgusal iddia için kaynak (marka kuralı: kaynaksız iddia ekrana çıkmaz). */
export type Source2 = {claim: string; source: string; status: 'doğrulanmalı' | 'doğrulandı'};

export type Episode2 = {
  id: string; // composition id kökü: <id>-dikey, <id>-yatay
  number: number;
  season?: number; // ekrandaki rozet: S<season>·<number> (varsayılan 1)
  series: string;
  topic: string;
  status: 'taslak' | 'onay-bekliyor' | 'onaylandı'; // 'onaylandı' değilse ekranda TASLAK filigranı
  scenes: Scene2[];
  caption: string;
  hashtags: string[];
  sources: Source2[];
};
