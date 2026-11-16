// Sezon 1 — set kayıt defteri: her set için bileşen, sabitler, kenar ışığı, karakter tonlaması, gölge ve adlı çapalar.
// Setlerin kendisi değişmez; burada yalnızca sahne verisi set prop'larına çevrilir.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {CameraFrame, SetConstants, Spot, TimeOfDay} from '../../sets/contracts';
import {ENTRANCE, Entrance} from '../../sets/Entrance';
import {STREET, Street, StreetCharacterGrade, StreetContactShadow} from '../../sets/Street';
import {OFFICE, Office} from '../../sets/Office';
import type {OfficeSpotName} from '../../sets/Office';
import {BASEMENT, Basement} from '../../sets/Basement';
import {LIVING_ROOM, LivingRoom, LivingRoomCharacterGrade, LivingRoomGroundShadow} from '../../sets/LivingRoom';
import type {SetId} from '../../types';
import type {Orientation} from './plan';
import {clamp, lerp} from './time';

export type Pt = {x: number; y: number};
export type Rim = {color: string; side: 'left' | 'right'};
/** Kameranın o anki durumu (adlar: geçişin başladığı/bittiği kadraj adı; t: geçiş ilerlemesi) */
export type CamState = {x: number; y: number; zoom: number; fromName?: string; toName?: string; t: number};
export type Occupant = {id: string; x: number; y: number; scale: number; spot?: string; moving: boolean; sofa?: boolean};
export type SetCtx = {
  time: TimeOfDay;
  props: Record<string, number | string | boolean>;
  orientation: Orientation;
  cam: CamState;
  occupants: Occupant[];
  elifHand?: Pt; // bodrum: fener Elif'in elinden çıkar
  board?: React.ReactNode; // ofis tahtası içeriği
  boardTone?: 'light' | 'dark';
};

export type SetAdapter = {
  name: string;
  C: SetConstants;
  defaultTime: TimeOfDay;
  /** kameranın gezebileceği alan (set çizimi bu dikdörtgenin dışında boşalır) */
  bounds: {x0: number; y0: number; x1: number; y1: number};
  rim: (time: TimeOfDay, spot?: string) => Rim;
  Back: React.FC<{ctx: SetCtx}>;
  Front: React.FC<{ctx: SetCtx}>;
  Grade?: React.FC<{time: TimeOfDay; children: React.ReactNode}>;
  anchors: Record<string, Pt>;
  /** sette sayısal prop'ların başlangıç değerleri (setKeys bunlardan başlar) */
  defaults: Record<string, number | string | boolean>;
  /** Üst bant şeridine (rozet · konu · marka) girmemesi gereken belirgin set objeleri (set koordinatı); yerleşim denetimi uyarır */
  hudClutter?: {name: string; x0: number; y0: number; x1: number; y1: number}[];
};

const num = (v: unknown, d = 0) => (typeof v === 'number' ? v : d);
const str = (v: unknown, d?: string) => (typeof v === 'string' ? v : d);

// ───────────────────────────── Apartman girişi ─────────────────────────────
type FgOff = {plant: {x: number; y: number; rot?: number}; rail: {x: number; y: number} | null};
const fgName = (name: string | undefined, o: Orientation): keyof typeof ENTRANCE.fgPresets =>
  name === 'twoShot' ? (o === 'vertical' ? 'twoShot9' : 'twoShot16') : 'wide';
const fgLerp = (a: FgOff, b: FgOff, t: number): FgOff => ({
  plant: {x: lerp(a.plant.x, b.plant.x, t), y: lerp(a.plant.y, b.plant.y, t), rot: lerp(a.plant.rot ?? 0, b.plant.rot ?? 0, t)},
  rail: t < 0.5 ? a.rail : b.rail,
});

/** Panodaki genel duyuru kâğıdı (yalnız "DUYURU" başlığı + okunmayan satırlar; içerik iddiası yok) */
const NoticePaper: React.FC<{p: number; highlight: number}> = ({p}) => {
  const s = ENTRANCE.noticeSlot;
  if (p <= 0) return null;
  const drop = (1 - clamp(p * 1.4)) * -26;
  const op = clamp(p * 2.2);
  const w = s.w - 6;
  const h = s.h - 8;
  return (
    <g transform={`translate(${s.x + 3} ${s.y + 6 + drop}) rotate(${(1 - p) * -4 - 1.2} ${w / 2} 0)`} opacity={op}>
      <rect x={3} y={4} width={w} height={h} rx={2} fill="#3B2A1A" opacity={0.25} />
      <rect width={w} height={h} rx={2} fill="#FBF7EE" />
      <rect width={w} height={22} rx={2} fill="#2E6B4F" />
      <text x={w / 2} y={16} fontSize={13} fontWeight={800} fill="#F4F1EA" textAnchor="middle" fontFamily="Inter Bundled, Inter, sans-serif" letterSpacing={1}>
        DUYURU
      </text>
      {[36, 50, 64, 78, 92, 106].map((y, i) => (
        <rect key={y} x={10} y={y} width={i === 5 ? w * 0.45 : w - 20 - (i % 2) * 14} height={5} rx={2.5} fill="#9AA3AD" opacity={0.75} />
      ))}
      <rect x={w - 34} y={h - 22} width={24} height={10} rx={2} fill="#C9D3DC" />
      <circle cx={w / 2} cy={-1} r={6} fill="#D23C3C" opacity={clamp(p * 3 - 1.5)} />
      <circle cx={w / 2 - 2} cy={-3} r={2} fill="#FFB3A8" opacity={clamp(p * 3 - 1.5)} />
    </g>
  );
};

const entrance: SetAdapter = {
  name: 'Apartman girişi',
  C: ENTRANCE,
  defaultTime: 'morning',
  bounds: {x0: -150, y0: -150, x1: 2550, y1: 2550},
  rim: (time, spot) => {
    const r = (ENTRANCE.rim as Record<string, Record<string, {color: string; side: 'left' | 'right'}>>)[time] ?? ENTRANCE.rim.morning;
    const x = (spot && r[spot]) || r.default;
    return {color: x.color, side: x.side};
  },
  Back: ({ctx}) => (
    <>
      <Entrance
        layer="back"
        time={ctx.time}
        seed={1}
        doorOpen={num(ctx.props.doorOpen)}
        noticeHighlight={num(ctx.props.noticeHighlight)}
        crack={num(ctx.props.crack)}
        railFront={!!ctx.props.railFront}
        shadows={ctx.occupants.map((o): Spot => ({x: o.x, y: o.y, scale: o.scale}))}
      />
      <NoticePaper p={num(ctx.props.notice)} highlight={num(ctx.props.noticeHighlight)} />
    </>
  ),
  Front: ({ctx}) => {
    const P = ENTRANCE.fgPresets as Record<string, FgOff>;
    const a = P[fgName(ctx.cam.fromName, ctx.orientation)];
    const b = P[fgName(ctx.cam.toName, ctx.orientation)];
    return <Entrance layer="front" time={ctx.time} seed={1} railFront={!!ctx.props.railFront} fgOffset={fgLerp(a, b, ctx.cam.t)} foreground={ctx.props.foreground !== false} />;
  },
  anchors: {
    noticeSlot: {x: ENTRANCE.noticeSlot.x + ENTRANCE.noticeSlot.w / 2, y: ENTRANCE.noticeSlot.y + ENTRANCE.noticeSlot.h / 2},
    noticeBoard: {x: ENTRANCE.noticeBoard.x + ENTRANCE.noticeBoard.w / 2, y: ENTRANCE.noticeBoard.y + ENTRANCE.noticeBoard.h / 2},
    crackTip: ENTRANCE.crack.tip,
    crackTop: ENTRANCE.crack.top,
    door: {x: ENTRANCE.door.x + ENTRANCE.door.w / 2, y: ENTRANCE.door.y + ENTRANCE.door.h / 2},
    mailboxes: {x: ENTRANCE.mailboxes.x + ENTRANCE.mailboxes.w / 2, y: ENTRANCE.mailboxes.y + ENTRANCE.mailboxes.h / 2},
    meterBox: {x: ENTRANCE.meterBox.x + ENTRANCE.meterBox.w / 2, y: ENTRANCE.meterBox.y + ENTRANCE.meterBox.h / 2},
  },
  defaults: {doorOpen: 0, noticeHighlight: 0, crack: 0, notice: 0},
};

// ───────────────────────────── Bina cephesi / sokak ─────────────────────────────
const col = (id: string) => STREET.columns.find((c) => c.id === id)!;
const B2 = col('B2');
const street: SetAdapter = {
  name: 'Bina cephesi / sokak',
  C: STREET,
  defaultTime: 'day',
  bounds: {x0: -300, y0: -300, x1: 2700, y1: 2700},
  rim: (time) => STREET.rim[time] ?? STREET.rim.day,
  Back: ({ctx}) => (
    <>
      <Street layer="back" time={ctx.time} xray={num(ctx.props.xray)} highlightColumn={str(ctx.props.highlightColumn)} focus={num(ctx.props.focus)} />
      {ctx.occupants.map((o) => (
        <StreetContactShadow key={o.id} x={o.x} y={o.y} scale={o.scale} time={ctx.time} />
      ))}
    </>
  ),
  Front: ({ctx}) => <Street layer="front" time={ctx.time} xray={num(ctx.props.xray)} highlightColumn={str(ctx.props.highlightColumn)} />,
  Grade: ({time, children}) => <StreetCharacterGrade time={time}>{children}</StreetCharacterGrade>,
  anchors: {
    shortColumn: {x: B2.x, y: B2.free ? (B2.free.top + B2.free.bottom) / 2 : B2.top},
    bandWindow1: {x: STREET.bandWindows[0].x + STREET.bandWindows[0].w / 2, y: STREET.bandWindows[0].y + STREET.bandWindows[0].h / 2},
    bandWindow2: {x: STREET.bandWindows[1].x + STREET.bandWindows[1].w / 2, y: STREET.bandWindows[1].y + STREET.bandWindows[1].h / 2},
    bandWindow3: {x: STREET.bandWindows[2].x + STREET.bandWindows[2].w / 2, y: STREET.bandWindows[2].y + STREET.bandWindows[2].h / 2},
    shop: {x: STREET.shopFront.x + STREET.shopFront.w / 2, y: STREET.shopFront.y + STREET.shopFront.h / 2},
    groundColumn: {x: col('Z2').x, y: (col('Z2').top + col('Z2').bottom) / 2},
    entrance: {x: STREET.entrance.x, y: (STREET.entrance.doorTop + STREET.entrance.doorBottom) / 2},
    roof: {x: (STREET.building.x0 + STREET.building.x1) / 2, y: STREET.building.top},
  },
  defaults: {xray: 0, focus: 0},
};

// ───────────────────────────── Elif'in ofisi ─────────────────────────────
const OFFICE_SPOTS = Object.keys(OFFICE.spots) as OfficeSpotName[];
/** Sezon 1'ye özel ofis noktaları (set dosyası değişmez):
 *  elifBoardV — 9:16 tahta sahnesi: Elif tahtanın sağ kenarına 45 px yaklaşır; parmak ucu yerel ≈ (611, 450), el x > 595, y > 430'u örter
 *               (BoardView 'pointing' iken içerik y ≤ 425'te biter). Böylece 9:16 'board' kadrajı tahtayı ve Elif'in baş-gövdesini birlikte alır.
 *  visitorBoardV — 9:16 tahta sahnesi ziyaretçisi: visitorChairV'nin biraz solu, ölçek ~%8 küçük → başı tahtanın alt çerçevesinin
 *               altında kalır, yüzü alt yazı bandının üstünde durur. */
const OFFICE_S2_SPOTS: Record<string, Spot> = {
  elifBoardV: {...OFFICE.spots.elifBoard, x: OFFICE.spots.elifBoard.x - 45},
  visitorBoardV: {...OFFICE.spots.visitorChairV, x: OFFICE.spots.visitorChairV.x - 30, scale: OFFICE.spots.visitorChairV.scale * 0.92},
};
/** S2 noktası → setin gölge çizdiği karşılığı (temas gölgesi kayık noktaya ayrıca çizilir) */
const OFFICE_S2_SIT: Record<string, boolean> = {elifBoardV: false, visitorBoardV: true};
/** 9:16 'board' kadrajı (Sezon 1): tahta tam + Elif'in başı ve gövdesi (elifBoardV) + ziyaretçinin yüzü alt yazının üstünde.
 *  Görünen alan x ≈ 737–1863, y ≈ 200–2180: tahta ekranda y ≈ 415–945, duvar saati (OFFICE.clock) ekranda y ≈ 305–440 →
 *  üst bandın (y 220–294) ALTINDA kalır; 'medium'dan bu kadraja push-in boyunca da şeride girmez. (Önceki y = 1297'de saat
 *  y ≈ 205–330'a, 'STAR İKİZ' yazısının sağ ucuna biniyordu.) Tavan armatürünün alt ucu üst 220 px platform bandında görünür
 *  (üst bandın üstünde, gradyanın altında; içerik değil).
 *  Setin kendi 'board' kadrajı (1200, 905, 1.12) Elif'i dışarıda bırakıyordu: yalnız işaret eden eli sağ kenarda görünüyordu. */
const OFFICE_BOARD_V: CameraFrame = {x: 1300, y: 1190, zoom: 0.97};
const office: SetAdapter = {
  name: "Elif'in ofisi",
  C: {
    ...OFFICE,
    spots: {...OFFICE.spots, ...OFFICE_S2_SPOTS},
    frames: {...OFFICE.frames, vertical: {...OFFICE.frames.vertical, board: OFFICE_BOARD_V}},
  },
  defaultTime: 'day',
  bounds: {x0: -210, y0: -210, x1: 2610, y1: 2610},
  rim: (time) => OFFICE.rim[time] ?? OFFICE.rim.day,
  Back: ({ctx}) => (
    <>
      <Office
        layer="back"
        time={ctx.time}
        board={ctx.board}
        boardTone={ctx.boardTone}
        deskInFront={!!ctx.props.deskInFront}
        focus={num(ctx.props.focus)}
        occupied={ctx.occupants.filter((o) => !o.moving && o.spot && OFFICE_SPOTS.includes(o.spot as OfficeSpotName)).map((o) => o.spot as OfficeSpotName)}
      />
      {/* S2 noktaları için setteki "dolu nokta" temas gölgesinin karşılığı (pencere ışığı yönünde, sola kayık) */}
      {ctx.occupants
        .filter((o) => !o.moving && o.spot && o.spot in OFFICE_S2_SIT)
        .map((o) => (
          <ellipse key={o.id} cx={o.x - 40 * o.scale} cy={o.y + 4} rx={(OFFICE_S2_SIT[o.spot!] ? 150 : 110) * o.scale} ry={16 * o.scale} fill="#2C2638" opacity={0.1} style={{filter: 'blur(6px)'}} />
        ))}
    </>
  ),
  Front: ({ctx}) => <Office layer="front" time={ctx.time} deskInFront={!!ctx.props.deskInFront} />,
  anchors: {
    board: {x: OFFICE.board.x + OFFICE.board.w / 2, y: OFFICE.board.y + OFFICE.board.h / 2},
    coreSample: {x: OFFICE.coreSample.x, y: OFFICE.coreSample.y - 60},
    rebarScanner: {x: OFFICE.rebarScanner.x, y: OFFICE.rebarScanner.y - 40},
    hardHat: {x: OFFICE.hardHat.x, y: OFFICE.hardHat.y - 40},
    laptop: {x: OFFICE.laptop.x, y: OFFICE.laptop.y - 60},
    window: {x: OFFICE.window.x + OFFICE.window.w / 2, y: OFFICE.window.y + OFFICE.window.h / 2},
  },
  defaults: {focus: 0},
  hudClutter: [
    {name: 'duvar saati', x0: OFFICE.clock.x - OFFICE.clock.r - 6, y0: OFFICE.clock.y - OFFICE.clock.r - 6, x1: OFFICE.clock.x + OFFICE.clock.r + 6, y1: OFFICE.clock.y + OFFICE.clock.r + 10},
    {name: 'mantar pano', x0: OFFICE.pinboard.x, y0: OFFICE.pinboard.y, x1: OFFICE.pinboard.x + OFFICE.pinboard.w, y1: OFFICE.pinboard.y + OFFICE.pinboard.h},
  ],
};

// ───────────────────────────── Bodrum / otopark ─────────────────────────────
const basement: SetAdapter = {
  name: 'Bodrum / otopark',
  C: BASEMENT,
  defaultTime: 'night',
  bounds: {x0: -350, y0: -150, x1: 2750, y1: 2650},
  rim: () => BASEMENT.rim,
  Back: ({ctx}) => (
    <Basement
      layer="back"
      time={ctx.time}
      damage={num(ctx.props.damage)}
      inspect={num(ctx.props.inspect)}
      inspectFrom={ctx.elifHand}
      inspectTorch={ctx.props.inspectTorch !== false}
      workLamp={num(ctx.props.workLamp, 1)}
      flicker={ctx.props.flicker !== false}
      focus={num(ctx.props.focus)}
    />
  ),
  Front: ({ctx}) => (
    <Basement
      layer="front"
      time={ctx.time}
      damage={num(ctx.props.damage)}
      inspect={num(ctx.props.inspect)}
      inspectFrom={ctx.elifHand}
      inspectTorch={ctx.props.inspectTorch !== false}
      workLamp={num(ctx.props.workLamp, 1)}
      flicker={ctx.props.flicker !== false}
    />
  ),
  anchors: {
    damage: {x: BASEMENT.heroColumn.damage.x, y: BASEMENT.heroColumn.damage.y},
    column: {x: BASEMENT.heroColumn.centerX, y: BASEMENT.heroColumn.y + BASEMENT.heroColumn.h * 0.35},
    beamDamage: BASEMENT.heroBeam.damage,
    workLamp: BASEMENT.workLamp,
    exit: BASEMENT.exitSign,
  },
  defaults: {damage: 0, inspect: 0, workLamp: 1, focus: 0},
};

// ───────────────────────────── Oturma odası ─────────────────────────────
const LR = LIVING_ROOM;
const livingRoom: SetAdapter = {
  name: 'Oturma odası',
  C: LR,
  defaultTime: 'day',
  bounds: {x0: -150, y0: 300, x1: 2550, y1: 2550},
  rim: (time) => (time === 'evening' || time === 'night' ? LR.light.rim.evening : LR.light.rim.day),
  Back: ({ctx}) => {
    const kind = str(ctx.props.crackKind, 'none') as 'hairline-plaster' | 'diagonal-structural' | 'none';
    return (
      <>
        <LivingRoom layer="back" time={ctx.time} crack={{kind, progress: num(ctx.props.crack)}} wallCutaway={num(ctx.props.wallCutaway)} focus={num(ctx.props.focus)} />
        {ctx.occupants
          .filter((o) => !o.sofa)
          .map((o) => (
            <LivingRoomGroundShadow key={o.id} x={o.x} y={o.y} scale={o.scale} time={ctx.time} />
          ))}
      </>
    );
  },
  Front: ({ctx}) => <LivingRoom layer="front" time={ctx.time} hideForeground={!!ctx.props.hideForeground} />,
  Grade: ({time, children}) => <LivingRoomCharacterGrade time={time}>{children}</LivingRoomCharacterGrade>,
  anchors: {
    joint: LR.objects.joint,
    crackTip: LR.objects.crack.diagonal.end,
    crackMid: LR.objects.crack.diagonal.mid,
    hairline: LR.objects.crack.hairline.mid,
    tablet: {x: LR.objects.tablet.x + LR.objects.tablet.w / 2, y: LR.objects.tablet.y + LR.objects.tablet.h / 2},
    photo: {x: LR.objects.photo.x + LR.objects.photo.w / 2, y: LR.objects.photo.y + LR.objects.photo.h / 2},
    column: {x: LR.objects.column.x + LR.objects.column.w / 2, y: 1000},
    window: {x: LR.objects.window.x + LR.objects.window.w / 2, y: LR.objects.window.y + LR.objects.window.h / 2},
  },
  defaults: {crack: 0, crackKind: 'none', wallCutaway: 0, focus: 0},
};

export const SETS: Record<SetId, SetAdapter> = {entrance, street, office, basement, livingRoom};

/** Kadraj adı → CameraFrame (bulunamazsa uyarı + setin ilk kadrajı) */
export const frameByName = (set: SetAdapter, name: string, o: Orientation): CameraFrame => {
  const fr = set.C.frames[o] as Record<string, CameraFrame>;
  if (fr[name]) return fr[name];
  const other = set.C.frames[o === 'vertical' ? 'horizontal' : 'vertical'] as Record<string, CameraFrame>;
  if (other[name]) return other[name];
  console.warn(`${set.name}: '${name}' adlı kadraj yok`);
  return Object.values(fr)[0];
};

export const useFrameNow = () => useCurrentFrame();
