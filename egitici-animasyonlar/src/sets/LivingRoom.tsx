// Oturma odası (Nermin Teyze'nin evi) — mekân bileşeni ve sabitleri.
// Kullanım:
//   <LivingRoom layer="back" time="day" crack={{kind: 'diagonal-structural', progress: 1}} />
//   ...karakterler (LIVING_ROOM.spots ile)...
//   <LivingRoom layer="front" time="day" />
// Ayrıntılar: tasarim/sahneler/oturma-odasi.md
import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {CameraFrame, SetConstants, SetProps, TimeOfDay} from './contracts';
import {Nermin} from '../characters/Nermin';
import type {NerminProps} from '../characters/Nermin';
import {BASE, CEIL, CHAR_SCALE, FLOOR_Y, H, HZ, L, NERMIN_HEIGHT, P, PXM, W, floorYAt, hY, paletteFor, px, py, scaleAt, tones} from './oturma-odasi/geo';
import {shade} from '../characters/shared';
import {
  Cabinet,
  CeilingLamp,
  CEILING_LAMP,
  FloorPlant,
  LAMP,
  Photo,
  Radiator,
  Rug,
  RUG_CORNERS,
  Shell,
  SideTable,
  Socket,
  SOCKET,
  Sofa,
  SOFA_GEO,
  TABLE_GEO,
  TABLET,
  TEA,
  WindowWall,
} from './oturma-odasi/back';
import {CRACK_ANCHORS, CrackDebris, CrackKind, WallCracks, WallCutaway, cutawayObjectFade} from './oturma-odasi/crack';
import {Atmosphere, FG_EXTENT, Foreground, LampPools, SunPatch, SUN_PATCH, WallLight} from './oturma-odasi/front';

export type LivingRoomProps = SetProps & {
  /** duvar çatlağı: kılcal sıva (dolgu duvar–kolon/kiriş birleşiminde) ya da kolon-kiriş köşesinden inen diyagonal (X) çatlak */
  crack?: {kind: CrackKind; progress: number};
  /** 0..1: kolon-kiriş birleşiminin çevresinde sıva açılır, arkadaki kolon/kiriş ve tuğla dolgu görünür */
  wallCutaway?: number;
  /** ön planı (bulanık bitki, berjer, orta sehpa) çizme — yakın planlarda kapatılabilir */
  hideForeground?: boolean;
};

export const LivingRoom: React.FC<LivingRoomProps> = (p) => {
  const frame = useCurrentFrame();
  const uid = 'lr' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const time: TimeOfDay = p.time ?? 'day';
  const pal = paletteFor(time);
  const seed = p.seed ?? 0;
  const glow = p.glow ?? 1;
  const focus = Math.max(0, Math.min(1, p.focus ?? 0));
  const w = p.width ?? W;
  const h = p.height ?? H;
  const sx = w / W;
  const sy = h / H;
  const eve = time === 'evening' || time === 'night';
  const crack = p.crack ?? {kind: 'none' as CrackKind, progress: 0};
  const cut = p.wallCutaway ?? 0;

  const defs = (
    <defs>
      <filter id={`${uid}soft`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={10} />
      </filter>
      <filter id={`${uid}fgblur`} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation={9} />
      </filter>
      <filter id={`${uid}beamblur`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={18} />
      </filter>
      {focus > 0 && (
        <filter id={`${uid}dof`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={focus * 7} />
        </filter>
      )}
      <clipPath id={`${uid}wallclip`}>
        <rect x={-50} y={CEIL} width={W + 100} height={BASE - 46 - CEIL} />
      </clipPath>
    </defs>
  );

  if (p.layer === 'front') {
    return (
      <g transform={sx !== 1 || sy !== 1 ? `scale(${sx} ${sy})` : undefined}>
        {defs}
        <Atmosphere u={uid} time={time} frame={frame} seed={seed} glow={glow} />
        {!p.hideForeground && <Foreground u={uid} pal={pal} frame={frame} seed={seed} />}
      </g>
    );
  }

  return (
    <g transform={sx !== 1 || sy !== 1 ? `scale(${sx} ${sy})` : undefined}>
      {defs}
      <g filter={focus > 0 ? `url(#${uid}dof)` : undefined}>
        <Shell u={uid} pal={pal} time={time} />
        {/* çatlak ve sıva kesiti duvar düzleminde */}
        <g clipPath={`url(#${uid}wallclip)`}>
          <WallCracks u={uid} kind={crack.kind} progress={crack.progress} pal={pal} />
          <WallCutaway u={uid} amount={cut} pal={pal} crack={crack.kind} crackProgress={crack.progress} />
        </g>
        <WallLight u={uid} time={time} glow={glow} frame={frame} seed={seed} />
        <CeilingLamp pal={pal} on={eve} frame={frame} seed={seed} glow={glow} />
        {cutawayObjectFade(cut) > 0 && (
          <g opacity={cutawayObjectFade(cut)}>
            <Photo u={uid} pal={pal} />
          </g>
        )}
        <WindowWall u={uid} pal={pal} time={time} frame={frame} seed={seed} glow={glow} />
        <Radiator u={uid} pal={pal} time={time} />
        <Socket pal={pal} />
        <Cabinet u={uid} pal={pal} />
        <FloorPlant u={uid} pal={pal} frame={frame} seed={seed} />
        <Rug u={uid} pal={pal} />
        <CrackDebris kind={crack.kind} progress={crack.progress} pal={pal} />
        <SunPatch u={uid} time={time} glow={glow} />
        <Sofa u={uid} pal={pal} frame={frame} />
        <SideTable u={uid} pal={pal} frame={frame} time={time} glow={glow} seed={seed} />
        <LampPools u={uid} time={time} glow={glow} frame={frame} seed={seed} />
      </g>
    </g>
  );
};

/** Nermin'in `sit` pozundaki sandalyenin ahşap rengi (Nermin.tsx C.wood ve onun shade() tonu) */
const NERMIN_CHAIR_WOOD = ['#8C5B3B', shade('#8C5B3B')];
/**
 * Sandalye gruplarını seçen CSS seçicisi (yalnız `[data-lr-sit]` sarmalayıcısının içinde).
 * Doğrulandığı yapı (Nermin.tsx, 2026-11): rim filtresi grubu `g[filter="url(#…rim)"]` → ilk üç çocuk
 * <Chair part="back"/"seat"/"front"> grupları. Yapıya bağımlılığı azaltmak için sıra (nth-child) KULLANILMAZ:
 * bir grup ancak (1) rim filtresi grubunun doğrudan çocuğuysa, (2) içinde sandalye ahşabı dolgusu varsa ve
 * (3) içinde ten/etek gradyanı (`…gs)` / `…gk)`) YOKSA gizlenir. Böylece Nermin'e sarmalayıcı grup eklenirse
 * bacak/etek/gövde asla gizlenmez; en kötü durumda sandalye yeniden görünür. Geliştirme sayfası
 * (LivingRoomSheet → SitCheck) eşleşen grup sayısını denetler ve 3 değilse kırmızı uyarı çizer.
 */
export const NERMIN_CHAIR_SELECTOR =
  '[data-lr-sit] g[filter$="rim)"] > g:has(' +
  NERMIN_CHAIR_WOOD.map((c) => `path[fill="${c}" i]`).join(', ') +
  '):not(:has([fill$="gs)"], [fill$="gk)"]))';
/** beklenen gizli grup sayısı (sandalye arkalığı, oturak, ön ayaklar) */
export const NERMIN_CHAIR_GROUPS = 3;

/**
 * Nermin'i kanepeye oturtur. Nermin'in `sit` pozundaki tahta sandalye karakterin parçasıdır; kanepede
 * görünmemesi için o sandalye grupları CSS ile gizlenir (karakter dosyası değişmez) — bkz. NERMIN_CHAIR_SELECTOR.
 * Yalnızca Nermin + pose='sit' için.
 * TODO (karakter sahibi): NerminProps'a `chair?: boolean` gelince CSS seçicisi kaldırılmalı.
 * Oturma hissi: minderde çöküntü (kalçanın arkasında koyu yay + ön yüzde kıvrımlar), sağ kol dış uyluğun önüne biner,
 * karakterin kendi zemin gölgesi kapatılır (çift gölge olmasın).
 */
export const NerminOnSofa: React.FC<Omit<NerminProps, 'pose'> & {time?: TimeOfDay}> = ({time = 'day', ...props}) => {
  const pal = paletteFor(time);
  const so = tones(pal.sofa);
  const k = props.scale ?? 1;
  const x = props.x;
  const g = SOFA_GEO;
  const s = L.sofa;
  const ah = hY(s.armH);
  const d1 = s.d;
  const ax0 = px(g.armX1, d1);
  const ax1 = px(s.x1, d1);
  const ay = py(ah, d1);
  const by = py(hY(0.13), d1);
  return (
    <g className="lr-sofa-sit" data-lr-sit="">
      {/* minder çöküntüsü: kalçanın arkasında koyu oturak boşluğu + basınç gölgesi */}
      <ellipse cx={x + 6} cy={g.seatBackY + 14} rx={120 * k} ry={16} fill={so.d} opacity={0.85} />
      <ellipse cx={x - 4} cy={(g.seatBackY + g.seatFrontY) / 2 + 6} rx={135 * k} ry={22} fill="#000" opacity={0.2} />
      {/* ön yüzde basınç kıvrımları (dizlerin iki yanında) */}
      {[-1, 1].map((sd) => (
        <path
          key={sd}
          d={`M ${x + sd * 118 * k} ${g.seatFrontY - 2} q ${sd * 14} 18 ${sd * 6} 42`}
          stroke={so.d}
          strokeWidth={3}
          fill="none"
          opacity={0.55}
          strokeLinecap="round"
        />
      ))}
      <style>{`${NERMIN_CHAIR_SELECTOR}{display:none}`}</style>
      <Nermin {...props} pose="sit" shadow={false} />
      {/* kanepenin sağ kolu dış uyluğun önüne biner (oturduğunu okutur) */}
      <path d={`M ${ax0} ${ay + 14} Q ${ax0} ${ay - 10} ${ax0 + 18} ${ay - 12} L ${ax1 - 18} ${ay - 12} Q ${ax1} ${ay - 10} ${ax1} ${ay + 14} L ${ax1} ${by} L ${ax0} ${by} Z`} fill={so.b} />
      <path d={`M ${ax1 - 18} ${ay - 10} Q ${ax1} ${ay - 10} ${ax1} ${ay + 14} L ${ax1} ${by} L ${ax1 - 10} ${by} L ${ax1 - 10} ${ay + 6} Z`} fill={so.t} />
      <path d={`M ${ax0} ${ay + 14} L ${ax0 + 14} ${ay + 4} L ${ax0 + 14} ${by} L ${ax0} ${by} Z`} fill={so.s} />
      <circle cx={(ax0 + ax1) / 2} cy={ay + 20} r={18} fill={so.s} opacity={0.6} />
      <circle cx={(ax0 + ax1) / 2 + 3} cy={ay + 17} r={12} fill={so.b} />
      <path d={`M ${ax0 - 4} ${ay + 18} L ${ax0} ${ay + 18} L ${ax0} ${by} L ${ax0 - 4} ${by} Z`} fill={shade(pal.sofa, 0.45)} opacity={0.6} />
    </g>
  );
};

/**
 * Karakterin zemine temas gölgesi — ışık sağdan, gölge 15·scale px sola kayık. İki elips, ikisi de `multiply`:
 * geniş yumuşak + sıkı koyu temas (#000). Multiply sayesinde açık parkede de koyu lacivert halı bordüründe de okunur.
 * Karakterden ÖNCE çizin (arka katmandan sonra).
 */
export const LivingRoomGroundShadow: React.FC<{x: number; y: number; scale?: number; time?: TimeOfDay}> = ({x, y, scale = 1, time = 'day'}) => {
  const id = 'lrgs' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const eve = time === 'evening' || time === 'night';
  return (
    <g style={{mixBlendMode: 'multiply'}}>
      <defs>
        <filter id={id} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation={8 * scale} />
        </filter>
      </defs>
      <ellipse cx={x - 15 * scale} cy={y + 2} rx={110 * scale} ry={22 * scale} fill="#2A1A10" opacity={eve ? 0.42 : 0.34} filter={`url(#${id})`} />
      <ellipse cx={x - 9 * scale} cy={y + 1} rx={70 * scale} ry={12 * scale} fill="#000" opacity={0.5} />
    </g>
  );
};

/** Akşam karakter derecelendirmesi: RGB çarpanı (abajur ışığında oda tonuna uyar). Gündüz etkisiz. */
export const CHARACTER_GRADE: Record<TimeOfDay, [number, number, number] | null> = {
  morning: null,
  day: null,
  evening: [0.84, 0.75, 0.66],
  night: [0.62, 0.62, 0.74],
};
export const LivingRoomCharacterGrade: React.FC<{time?: TimeOfDay; children: React.ReactNode}> = ({time = 'day', children}) => {
  const id = 'lrcg' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = CHARACTER_GRADE[time];
  if (!m) return <>{children}</>;
  return (
    <g>
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${m[0]} 0 0 0 0.01  0 ${m[1]} 0 0 0  0 0 ${m[2]} 0 0  0 0 0 1 0`} />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

// ---------------------------------------------------------------- kamera yardımcıları
/** CameraFrame → set koordinatında görünen dikdörtgen. Kural: görünen alan = çıktı boyutu / zoom, merkez (x,y). */
export const frameRect = (f: CameraFrame, outW: number, outH: number) => {
  const vw = outW / f.zoom;
  const vh = outH / f.zoom;
  return {x: f.x - vw / 2, y: f.y - vh / 2, w: vw, h: vh};
};
/** <svg viewBox> için dize */
export const frameViewBox = (f: CameraFrame, outW: number, outH: number) => {
  const r = frameRect(f, outW, outH);
  return `${r.x} ${r.y} ${r.w} ${r.h}`;
};

const sofaSitY = 1800;
/** h: boy katsayısı (Nermin = NERMIN_HEIGHT ≈ 0.95 → Elif'ten %5 kısa) */
const S = (x: number, y: number, facing: 'left' | 'right', h = 1) => ({x, y, scale: +(scaleAt(y) * h).toFixed(3), facing});

export const LIVING_ROOM = {
  size: {w: W, h: H},
  floorY: FLOOR_Y,
  characterScale: CHAR_SCALE,
  /** perspektif: ufuk (göz hizası) ve kaçış noktası */
  horizonY: HZ,
  vanishingX: 1200,
  ceilingY: CEIL,
  wallBaseY: BASE,
  /** zeminde y'de duran karakterin ölçeği: scaleAt(y) */
  scaleAt,
  floorYAtDepth: floorYAt,
  spots: {
    /** Elif çatlağın solunda, kanepenin sol kolu önünde; sağa (çatlağa) işaret eder — arms="point" */
    elifWall: S(560, 1820, 'right'),
    /** Nermin kanepenin sağ kolu önünde, çatlağın alt yarısının altında ayakta; sola (duvara) bakar — flip.
     *  Kolon yüzü (1330–1500) ve tablet açıkta kalır. */
    nerminWall: S(1262, 1806, 'left', NERMIN_HEIGHT),
    /** Nermin kanepenin önünde, Elif'e yakın (dikey iki kişilik çekim için); başı çatlağın altında kalır */
    nerminWallNear: S(1190, 1812, 'left', NERMIN_HEIGHT),
    /** Nermin kanepenin sağ minderinde oturur — NerminOnSofa ile (ayaklar kanepe ayaklarının hemen önünde); çatlak başının üstünde kalır */
    nerminSofa: S(1140, sofaSitY, 'left', NERMIN_HEIGHT),
    /** Elif odanın ortasında, kanepedeki Nermin'e döner (halının arka yarısı) */
    elifCenter: S(760, 1880, 'right'),
    /** ziyaretçi / Hasan: pencerenin önü, güneş lekesinin içi */
    guestWindow: S(1880, 1830, 'left'),
    /** halının önü (kameraya yakın, ortada) — tek kişilik anlatım */
    front: S(1100, 1960, 'right'),
  },
  /** hikâye objeleri (set koordinatı) */
  objects: {
    wall: {x: L.wallA.x0, y: CEIL, w: L.column.x0 - L.wallA.x0, h: BASE - 46 - CEIL, plainArea: {x: 470, y: 640, w: 850, h: SOFA_GEO.backTopY - 640}},
    column: {x: L.column.x0, y: CEIL, w: L.column.x1 - L.column.x0, h: BASE - CEIL},
    beam: {y0: CEIL, y1: L.beamBottom},
    joint: CRACK_ANCHORS.joint,
    crack: CRACK_ANCHORS,
    sofa: {x0: SOFA_GEO.frontX0, x1: SOFA_GEO.frontX1, seatY: SOFA_GEO.seatFrontY, backTopY: SOFA_GEO.backTopY, floorY: SOFA_GEO.floorY},
    sideTable: {x0: TABLE_GEO.x0, x1: TABLE_GEO.x1, topY: TABLE_GEO.topFrontY, floorY: TABLE_GEO.floorY},
    /** tablet ekranı (dikdörtgen; -4° eğik) — insert ile eşleşme kesmesi için */
    tablet: TABLET,
    teaGlass: {x: TEA.x, y: TEA.y, top: TEA.y - 52},
    lamp: LAMP,
    ceilingLamp: CEILING_LAMP,
    photo: {x: L.photo.x0, y: L.photo.y0, w: L.photo.x1 - L.photo.x0, h: L.photo.y1 - L.photo.y0},
    window: {x: L.window.x0, y: L.window.y0, w: L.window.x1 - L.window.x0, h: L.window.y1 - L.window.y0},
    radiator: {x: px(L.radiator.x0, L.radiator.d), y: L.radiator.y0, w: px(L.radiator.x1, L.radiator.d) - px(L.radiator.x0, L.radiator.d), h: L.radiator.y1 - L.radiator.y0},
    socket: SOCKET,
    rug: RUG_CORNERS,
    sunPatch: SUN_PATCH,
    /** ön plan objelerinin kapladığı alanlar (layer='front'; bitki x < elifWall.x − 260) */
    foreground: FG_EXTENT,
  },
  /** ışık: gündüz pencere (sağ), akşam abajur (sağ) + avize → karakter rim'i sağdan sıcak (varsayılan) */
  light: {
    key: {day: {side: 'right', color: '#FFE2B0', source: 'pencere'}, evening: {side: 'right', color: '#FFD08A', source: 'abajur'}},
    rim: {day: {color: '#FFD9A0', side: 'right' as const}, evening: {color: '#FFC873', side: 'right' as const}},
  },
  /** yakın plan / insert dikdörtgenleri (set koordinatı) */
  closeups: {
    crack: CRACK_ANCHORS.box,
    joint: {x: 1130, y: 680, w: 420, h: 280},
    tablet: {x: TABLET.x - 40, y: TABLET.y - 50, w: TABLET.w + 140, h: TABLET.h + 100},
    photo: {x: L.photo.x0 - 30, y: L.photo.y0 - 60, w: L.photo.x1 - L.photo.x0 + 60, h: L.photo.y1 - L.photo.y0 + 90},
  },
  /**
   * 9:16 güvenli alan (çerçeve oranı): alt ≈%22 altyazı/açıklama, sağ ≈%12 ikon şeridi, üst ≈%8 durum çubuğu.
   * Hikâye objeleri ve yüzler bu iç dikdörtgende tutulur.
   */
  safe: {vertical: {x0: 0.06, x1: 0.88, y0: 0.08, y1: 0.78}, horizontal: {x0: 0.05, x1: 0.95, y0: 0.06, y1: 0.9}},
  frames: {
    // görünen alan = (1080/zoom) × (1920/zoom)
    vertical: {
      wide: {x: 980, y: 1200, zoom: 0.9},
      /**
       * iki kişi + birleşim: x 390–1470, y 460–2380. Kolonun 1330–1470 kısmı görünür (birleşim için yeterli);
       * tavan şeridi ≈140 px, X çatlağın başı ≈%16'da, Elif'in sol kenarı ≈85 px içeride (güvenli %6 = 65 px),
       * ayaklar ≈%71'de (altyazı çizgisi %78'in üstünde); yan sehpa tamamen dışarıda. Bulanık orta sehpa altyazı bandını doldurur.
       */
      twoShotWall: {x: 930, y: 1420, zoom: 1.0},
      sofa: {x: 1260, y: 1400, zoom: 1.6},
      /** kılcal çatlak kadraj ortasında (sağ ikon şeridinden uzak) */
      hairlineClose: {x: 1330, y: 1020, zoom: 2.2},
      crackClose: {x: 1060, y: 1030, zoom: 1.75},
      jointClose: {x: 1300, y: 900, zoom: 2.6},
      tabletClose: {x: TABLET.x + TABLET.w / 2 + 20, y: TABLET.y + 10, zoom: 4.2},
    },
    // görünen alan = (1920/zoom) × (1080/zoom)
    horizontal: {
      /** x 133–2267, y 690–1890: ayaklar altında ≈60 px, her yanda ≈130 px kaydırma payı */
      wide: {x: 1200, y: 1290, zoom: 0.9},
      /**
       * YALNIZ SABİT kuruluş (establishing) karesi — kahraman görseli: x 0–2400, y 610–1960, setin tamamı.
       * Kaydırma payı SIFIR: kamera hareketi gereken çekimlerde `wide` kullanın.
       */
      hero: {x: 1200, y: 1285, zoom: 0.8},
      /** x 40–2060, y 722–1858: birleşim ve ayaklar birlikte (x ≥ 1010 kalmalı) */
      twoShotWall: {x: 1050, y: 1290, zoom: 0.95},
      /** y 1048–1912: oturan Nermin + ortadaki Elif ayaklarıyla; kılcal çatlağın ucu (1290,1300) içeride */
      sofaTwoShot: {x: 1000, y: 1480, zoom: 1.25},
      crackClose: {x: 1050, y: 1010, zoom: 2.6},
      hairlineClose: {x: 1200, y: 1010, zoom: 2.4},
      jointClose: {x: 1300, y: 860, zoom: 4.2},
      tabletClose: {x: TABLET.x + TABLET.w / 2 + 30, y: TABLET.y + 10, zoom: 7},
    },
  },
  /** zaman dilimine göre karakter rengi çarpanı (LivingRoomCharacterGrade) */
  characterGrade: CHARACTER_GRADE,
} satisfies SetConstants;
