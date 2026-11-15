// Stari geliştirme sayfası (contact sheet) + kahraman kare + idle kontrolü. Yalnızca Stari ajanı düzenler.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import type {Expr, MouthShape, Pose} from '../characters/contracts';
import {STARI_COLORS, STARI_HEIGHT, STARI_METRICS, Stari, StariFeel, StariProps, stariAnchors} from '../characters/Stari';
import {LOGO_GLYPHS} from '../characters/stari/logoPaths';
import {blink, crossfade} from '../characters/shared';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.62)';
const ACCENT = '#F2A93B';
const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

export const SHEET_W = 3600;
export const SHEET_H = 2600;

const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number}> = ({
  x, y, children, size = 28, color = INK, anchor = 'middle', weight = 600,
}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight}>
    {children}
  </text>
);

const Row: React.FC<{y: number; h: number; title: string; note?: string; children: React.ReactNode}> = ({y, h, title, note, children}) => (
  <g>
    <rect x={40} y={y} width={SHEET_W - 80} height={h} rx={28} fill={PANEL} />
    <text x={70} y={y + 46} fontFamily={FONT} fontSize={28} fontWeight={700} fill={ACCENT} letterSpacing={2}>
      {title.toLocaleUpperCase('tr-TR')}
    </text>
    {note && (
      <text x={SHEET_W - 70} y={y + 46} fontFamily={FONT} fontSize={22} fill={INK_SOFT} textAnchor="end">
        {note}
      </text>
    )}
    {children}
  </g>
);

const POSES: {pose: Pose; label: string; scale: number; flip?: boolean; rig?: boolean; expr?: Expr}[] = [
  {pose: 'stand', label: 'Ayakta · kökler', scale: 0.9, rig: true},
  {pose: 'stand-back', label: 'Arkadan (ayna, göz yok)', scale: 0.9},
  {pose: 'sit', label: 'Oturuyor = yerleşik', scale: 0.9},
  {pose: 'bust', label: 'Bust · kesim çizgisi = y', scale: 0.9},
  {pose: 'stand', label: 'Ayna (flip)', scale: 0.9, flip: true},
];

const EXPRS: {expr?: Expr; feel?: StariFeel; label: string; sub: string}[] = [
  {expr: 'neutral', label: 'nötr', sub: 'neutral'},
  {expr: 'happy', label: 'mutlu', sub: 'happy · mutluluk'},
  {expr: 'laugh', label: 'gülme', sub: 'laugh'},
  {expr: 'sad', label: 'üzgün', sub: 'sad · üzüntü'},
  {expr: 'teary', label: 'gözü dolu', sub: 'teary'},
  {expr: 'tired', label: 'yorgun', sub: 'tired'},
  {expr: 'surprised', label: 'şaşkın', sub: 'surprised · ürkme'},
  {expr: 'worried', label: 'endişeli', sub: 'worried'},
  {expr: 'thinking', label: 'düşünceli', sub: 'thinking · merak'},
  {feel: 'dinleme', label: 'dinleme', sub: 'feel="dinleme"'},
  {feel: 'sefkat', label: 'şefkat', sub: 'feel="sefkat"'},
  {feel: 'utanma', label: 'utanma', sub: 'feel="utanma"'},
];

const MOUTHS: {m: MouthShape; label: string}[] = [
  {m: 'X', label: 'X · dinlenme'},
  {m: 'A', label: 'A · m / b / p'},
  {m: 'B', label: 'B · hafif açık'},
  {m: 'C', label: 'C · e / i'},
  {m: 'D', label: 'D · a'},
  {m: 'E', label: 'E · o'},
  {m: 'F', label: 'F · u'},
  {m: 'G', label: 'G · f / v'},
  {m: 'H', label: 'H · l'},
];

// 820 px insan yer tutucu silüeti (ölçek karşılaştırması)
const Human: React.FC<{x: number; y: number; k: number; label: string; color: string}> = ({x, y, k, label, color}) => {
  const h = 820 * k;
  const head = h / 5;
  return (
    <g>
      <circle cx={x} cy={y - h + head / 2} r={head * 0.42} fill={color} opacity={0.55} />
      <rect x={x - head * 0.62} y={y - h + head * 1.02} width={head * 1.24} height={h * 0.43} rx={head * 0.4} fill={color} opacity={0.55} />
      <rect x={x - head * 0.5} y={y - h * 0.4} width={head * 0.42} height={h * 0.4} rx={head * 0.2} fill={color} opacity={0.55} />
      <rect x={x + head * 0.08} y={y - h * 0.4} width={head * 0.42} height={h * 0.4} rx={head * 0.2} fill={color} opacity={0.55} />
      <Label x={x} y={y + 34} size={22} color={INK_SOFT}>
        {label}
      </Label>
    </g>
  );
};

const FrameBox: React.FC<{x: number; y: number; w: number; h: number; k: number; label: string; children?: React.ReactNode}> = ({x, y, w, h, k, label, children}) => (
  <g>
    <rect x={x} y={y} width={w * k} height={h * k} fill={BG} stroke="rgba(244,241,234,0.55)" strokeWidth={2} strokeDasharray="10 8" />
    {children}
    <Label x={x + (w * k) / 2} y={y + h * k + 30} size={21} color={INK_SOFT}>
      {label}
    </Label>
  </g>
);

export const StariSheet: React.FC<{showAnchors?: boolean}> = ({showAnchors = true}) => {
  const r1y = 140;
  const r1h = 520;
  const r2y = r1y + r1h + 20;
  const r2h = 400;
  const r3y = r2y + r2h + 20;
  const r3h = 340;
  const r4y = r3y + r3h + 20;
  const r4h = 500;
  const r5y = r4y + r4h + 20;
  const r5h = SHEET_H - r5y - 30;
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} width={SHEET_W} height={SHEET_H}>
        <Label x={60} y={78} size={52} weight={800} anchor="start">
          Stari — Star İkiz maskotu · geliştirme sayfası
        </Label>
        <Label x={60} y={118} size={25} anchor="start" color={INK_SOFT} weight={500}>
          Logodaki yeşil A = gövde/çatı · iç üçgen = pencere · lila İ noktaları = gözler · yatay = konuşma ışığı. Boy: scale=1 → {STARI_HEIGHT} px (insan 820 px). Renkler logodan ölçüldü: {STARI_COLORS.lime} · {STARI_COLORS.lavender}
        </Label>

        {/* SATIR 1 — pozlar */}
        <Row y={r1y} h={r1h} title="1 · Pozlar" note="kollar yok sayılır · sit = bacaklar açık, gövde alçak · stand-back = ayna + karanlık pencere · bust = yatayın altından kırpılır, gölge yok">
          {POSES.map((c, i) => {
            const cx = 330 + i * 590;
            const gy = r1y + r1h - 80;
            const props = {x: cx, y: gy, pose: c.pose, scale: c.scale, flip: c.flip, seed: 2 + i, expr: c.expr};
            const hd = stariAnchors.head(props);
            const hn = stariAnchors.hands(props);
            return (
              <g key={i}>
                <Stari {...props} showRig={c.rig} />
                {c.pose === 'bust' && <line x1={cx - 230} x2={cx + 230} y1={gy} y2={gy} stroke={ACCENT} strokeWidth={2} strokeDasharray="10 8" />}
                {showAnchors && (
                  <g>
                    <circle cx={hd.x} cy={hd.y} r={7} fill="none" stroke="#5BD1FF" strokeWidth={3} />
                    <circle cx={hn.left.x} cy={hn.left.y} r={6} fill="#5BD1FF" />
                    <circle cx={hn.right.x} cy={hn.right.y} r={6} fill="#5BD1FF" />
                  </g>
                )}
                <Label x={cx} y={gy + 52} size={26}>
                  {c.label}
                </Label>
              </g>
            );
          })}
          <Label x={3240} y={r1y + 110} size={22} color={INK_SOFT} anchor="middle">
            <tspan fill={ACCENT}>●</tspan> turuncu: pergel kökü (tepe) · dikiş
          </Label>
          <Label x={3240} y={r1y + 142} size={22} color={INK_SOFT} anchor="middle">
            <tspan fill="#5BD1FF">○</tspan> mavi: baş çapası (head) · <tspan fill="#5BD1FF">●</tspan> eller
          </Label>
        </Row>

        {/* SATIR 2 — ifadeler */}
        <Row y={r2y} h={r2h} title="2 · İfadeler (expr + rehber duyguları)" note="her ifade gözler kapatılsa da silüetten okunur: açılma · ezilme · eğim · zıplama · ışık">
          {EXPRS.map((c, i) => {
            const cx = 200 + i * 292;
            const gy = r2y + r2h - 92;
            return (
              <g key={i}>
                <Stari x={cx} y={gy} pose="stand" scale={0.52} expr={c.expr} feel={c.feel} seed={10 + i} />
                <Label x={cx} y={gy + 46} size={25} weight={700}>
                  {c.label}
                </Label>
                <Label x={cx} y={gy + 74} size={18} color={INK_SOFT} weight={500}>
                  {c.sub}
                </Label>
              </g>
            );
          })}
        </Row>

        {/* SATIR 3 — konuşma nabzı */}
        <Row y={r3y} h={r3h} title="3 · Konuşma nabzı (mouth → yatay ışık + ölçek)" note="ağız yok: yatayda lila-beyaz çekirdek (C/D geniş · E/F büzük) · A = kapanma: yatay söner ve incelir · boy dikeyde %3.5 nabız">
          {MOUTHS.map((c, i) => {
            const cx = 250 + i * 388;
            const gy = r3y + r3h - 70;
            return (
              <g key={c.m}>
                <Stari x={cx} y={gy} pose="stand" scale={0.5} mouth={c.m} seed={30 + i} />
                <Label x={cx} y={gy + 46} size={24}>
                  {c.label}
                </Label>
              </g>
            );
          })}
        </Row>

        {/* SATIR 4 — küçük boyutlar + kadraj */}
        <Row y={r4y} h={r4h} title="4 · Küçük boyut + kadraj" note="60 / 120 / 240 px okunurluk · 1080×1920 ve 1920×1080 içinde scale=1 (0,19 ölçekli çizim)">
          {[60, 120, 240].map((hpx, i) => {
            const cx = 170 + [0, 150, 380][i];
            const gy = r4y + 400;
            return (
              <g key={hpx}>
                <Stari x={cx} y={gy} pose="stand" scale={hpx / STARI_HEIGHT} seed={40 + i} />
                <Label x={cx} y={gy + 50} size={22} color={INK_SOFT}>
                  {hpx} px
                </Label>
              </g>
            );
          })}
          {/* açık zemin + konuşurken */}
          <rect x={860} y={r4y + 90} width={520} height={400} rx={20} fill="#F4F1EA" />
          <Stari x={980} y={r4y + 420} pose="stand" scale={120 / STARI_HEIGHT} seed={44} edge />
          <Stari x={1200} y={r4y + 420} pose="stand" scale={120 / STARI_HEIGHT} mouth="D" seed={45} edge />
          <text x={980} y={r4y + 470} fontFamily={FONT} fontSize={22} fill="#33415A" textAnchor="middle">
            açık zemin · edge
          </text>
          <text x={1200} y={r4y + 470} fontFamily={FONT} fontSize={22} fill="#33415A" textAnchor="middle">
            konuşurken (D)
          </text>
          <Stari x={1530} y={r4y + 420} pose="stand" scale={120 / STARI_HEIGHT} mouth="D" seed={46} />
          <Label x={1530} y={r4y + 470} size={22} color={INK_SOFT}>
            120 px · konuşma
          </Label>

          {/* kadrajlar */}
          <FrameBox x={1720} y={r4y + 70} w={1080} h={1920} k={0.19} label="9:16 · 1080×1920">
            <Stari x={1720 + 0.19 * 780} y={r4y + 70 + 0.19 * 1720} pose="stand" scale={0.19} seed={47} />
          </FrameBox>
          <FrameBox x={1980} y={r4y + 120} w={1920} h={1080} k={0.19} label="16:9 · 1920×1080">
            <Stari x={1980 + 0.19 * 1660} y={r4y + 120 + 0.19 * 1000} pose="stand" scale={0.19} seed={48} />
          </FrameBox>
          {/* ölçek şeridi */}
          {[0.25, 0.5, 0.75, 1].map((s, i) => {
            const cx = 2450 + [0, 150, 350, 620][i];
            const gy = r4y + 420;
            return (
              <g key={s}>
                <Stari x={cx} y={gy} pose="stand" scale={s * 0.7} seed={50 + i} groundShadow={false} />
                <Label x={cx} y={gy + 50} size={21} color={INK_SOFT}>
                  scale {s}
                </Label>
              </g>
            );
          })}
          <Label x={3330} y={r4y + 140} size={19} color={INK_SOFT}>
            (şerit ×0.7 çizildi)
          </Label>
        </Row>

        {/* SATIR 5 — insan kadrosu ölçeği + çapraz geçiş */}
        <Row y={r5y} h={r5h} title="5 · Kadro ölçeği (×0.5) + ifade geçişi" note="insan yer tutucuları 820 px · Stari 360 px (≈ %44) · geçiş: nötr → mutlu, 12 kare">
          {(() => {
            const k = 0.5;
            const gy = r5y + r5h - 60;
            return (
              <g>
                <line x1={80} y1={gy} x2={1800} y2={gy} stroke="rgba(244,241,234,0.25)" strokeWidth={2} />
                <Human x={260} y={gy} k={k} label="Elif (820 px)" color="#F2A93B" />
                <Stari x={560} y={gy} pose="stand" scale={k} seed={60} lookX={-0.6} />
                <Label x={560} y={gy + 34} size={22} color={INK_SOFT}>
                  Stari (360 px)
                </Label>
                <Human x={860} y={gy} k={k} label="Nermin (820 px)" color="#8E4A7A" />
                <Human x={1110} y={gy} k={k} label="Hasan (820 px)" color="#6E7F3A" />
                <Stari x={1390} y={gy} pose="sit" scale={k} seed={61} expr="happy" lookX={-0.8} />
                <Label x={1390} y={gy + 34} size={22} color={INK_SOFT}>
                  Stari · sit + happy
                </Label>
                <line x1={1640} y1={gy - 820 * k} x2={1760} y2={gy - 820 * k} stroke={ACCENT} strokeWidth={2} />
                <line x1={1640} y1={gy - STARI_HEIGHT * k} x2={1760} y2={gy - STARI_HEIGHT * k} stroke={ACCENT} strokeWidth={2} strokeDasharray="6 6" />
                <Label x={1700} y={gy - 820 * k - 12} size={20} color={ACCENT}>
                  820
                </Label>
                <Label x={1700} y={gy - STARI_HEIGHT * k - 12} size={20} color={ACCENT}>
                  360
                </Label>
              </g>
            );
          })()}
          {[0, 0.25, 0.5, 0.75, 1].map((m, i) => {
            const cx = 2050 + i * 330;
            const gy = r5y + r5h - 90;
            return (
              <g key={m}>
                <Stari x={cx} y={gy} pose="stand" scale={0.62} expr="happy" exprFrom="neutral" exprMix={m} seed={70} />
                <Label x={cx} y={gy + 48} size={22} color={INK_SOFT}>
                  {`kare ${Math.round(m * 12)}/12`}
                </Label>
              </g>
            );
          })}
        </Row>
        <text x={SHEET_W - 60} y={SHEET_H - 8} fontFamily={FONT} fontSize={18} fill={INK_SOFT} textAnchor="end">
          {`kare ${frame}`}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

// Kahraman kare (kullanıcıya gönderilen görsel)
export const StariHero: React.FC<{expr?: Expr; seed?: number; caption?: boolean; scale?: number}> = ({expr = 'happy', seed = 3, caption = true, scale = 1.75}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg viewBox="0 0 1080 1350" width={1080} height={1350}>
      <defs>
        <radialGradient id="stariHeroGlow" cx="0.5" cy="0.55" r="0.62">
          <stop offset="0" stopColor="#22395A" />
          <stop offset="0.55" stopColor="#15263D" />
          <stop offset="1" stopColor={BG} />
        </radialGradient>
        <radialGradient id="stariHeroLime" cx="0.5" cy="0.62" r="0.38">
          <stop offset="0" stopColor={STARI_COLORS.lime} stopOpacity={0.14} />
          <stop offset="1" stopColor={STARI_COLORS.lime} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="stariHeroLav" cx="0.18" cy="0.2" r="0.6">
          <stop offset="0" stopColor={STARI_COLORS.lavender} stopOpacity={0.12} />
          <stop offset="1" stopColor={STARI_COLORS.lavender} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="stariHeroFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1B2C" stopOpacity={0} />
          <stop offset="1" stopColor="#081220" stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1350} fill="url(#stariHeroGlow)" />
      <rect width={1080} height={1350} fill="url(#stariHeroLav)" />
      <rect width={1080} height={1350} fill="url(#stariHeroLime)" />
      <rect y={1130} width={1080} height={220} fill="url(#stariHeroFloor)" />
      {/* kahraman kare: zıplama/sallanma kapalı -> iki ayak düz tabanda, logodaki taban birebir görünür */}
      <Stari x={540} y={1110} pose="stand" scale={scale} expr={expr} seed={seed} emotion={{hop: 0, hopH: 0, sway: 0}} />
      {caption && (
        <g>
          <text x={64} y={112} fontFamily={FONT} fontSize={68} fontWeight={800} fill={INK}>
            Stari
          </text>
          <text x={66} y={162} fontFamily={FONT} fontSize={32} fontWeight={500} fill={INK_SOFT}>
            Star İkiz maskotu · logodaki A'dan doğdu
          </text>
        </g>
      )}
    </svg>
  </AbsoluteFill>
);

export const StariIdle: React.FC = () => <StariHero expr="neutral" seed={1.3} caption={false} />;

// ---------------------------------------------------------------------------
// Animasyon QC: film şeritleri (<Sequence from={-f}> ile her hücre kendi karesinde). Tek kare render edilir.
// Geç kare geçişleri (faz sıçraması), konuşma dizisi, göz kırpma, flip+duygu, en geniş açılma, baş eğme.
// ---------------------------------------------------------------------------
type MCell = {f: number; props: Partial<StariProps>; label: string};
const MCW = 240;
const MCH = 290;
export const MOTION_COLS = 14;
const MOTION_ROWS: {title: string; cells: MCell[]}[] = (() => {
  const cross = (from: StariProps['expr'], to: StariProps['expr'], start: number): MCell[] =>
    Array.from({length: MOTION_COLS}, (_, k) => {
      const f = start - 1 + k;
      const m = crossfade(f, start, 12);
      return {f, props: {expr: to, exprFrom: from, exprMix: m, seed: 3}, label: `k${f} · ${m.toFixed(2)}`};
    });
  const seq: StariProps['mouth'][] = ['X', 'X', 'B', 'C', 'D', 'D', 'B', 'A', 'C', 'E', 'F', 'B', 'X'];
  const seed = 3;
  const bStart = Array.from({length: 400}, (_, f) => f).find((f) => f > 10 && blink(f, seed) > 0 && blink(f - 1, seed) === 0) ?? 20;
  return [
    {title: 'nötr → mutlu, kare 900 (geç kare: salınım fazı sıçramamalı)', cells: cross('neutral', 'happy', 900)},
    {title: 'mutlu → gülme, kare 1500', cells: cross('happy', 'laugh', 1500)},
    {
      title: 'konuşma dizisi X X B C D D B A C E F B X (kare 300+) — gözler yerinde kalmalı',
      cells: seq.map((m, i) => ({f: 300 + i, props: {mouth: m, seed: 0}, label: `k${300 + i} · ${m}`})),
    },
    {
      title: `göz kırpma (seed ${seed}) + geçiş nötr → dinleme (feelFrom) + stand → sit (poseMix)`,
      cells: [
        ...Array.from({length: 7}, (_, k) => ({f: bStart - 1 + k, props: {seed}, label: `k${bStart - 1 + k} kırp`})),
        ...[0, 0.33, 0.66, 1].map((m) => ({f: 40, props: {feel: 'dinleme' as StariFeel, feelFrom: 'notr' as StariFeel, exprMix: m, seed: 1}, label: `→dinleme ${m}`})),
        ...[0.33, 0.66, 1].map((m) => ({f: 40, props: {pose: 'sit' as const, poseFrom: 'stand' as const, poseMix: m, seed: 1}, label: `→sit ${m}`})),
      ],
    },
    {
      title: 'flip + duygu (bakış işarete dönük kalmalı) · en geniş açılma · baş eğme',
      cells: [
        {f: 20, props: {feel: 'dinleme'}, label: 'dinleme'},
        {f: 20, props: {feel: 'dinleme', flip: true}, label: 'dinleme flip'},
        {f: 20, props: {expr: 'thinking'}, label: 'thinking'},
        {f: 20, props: {expr: 'thinking', flip: true}, label: 'thinking flip'},
        {f: 20, props: {lookX: 1, flip: true}, label: 'lookX=1 flip'},
        {f: 20, props: {pose: 'sit', expr: 'surprised'}, label: 'sit+surprised'},
        {f: 20, props: {pose: 'sit', expr: 'laugh'}, label: 'sit+laugh'},
        {f: 20, props: {emotion: {spread: 30}}, label: 'spread 30 (sınır)'},
        {f: 20, props: {emotion: {spread: -20}}, label: 'spread −20 (sınır)'},
        {f: 20, props: {headTilt: -10}, label: 'headTilt −10'},
        {f: 20, props: {headTilt: 10}, label: 'headTilt +10'},
        {f: 20, props: {expr: 'teary'}, label: 'teary'},
        {f: 20, props: {feel: 'utanma'}, label: 'utanma'},
        {f: 20, props: {feel: 'sefkat'}, label: 'şefkat'},
      ],
    },
    {
      title: 'stand → stand-back (poseMix, basılarak döner) · gözyaşı döngüsü (teary) · mutlu + konuşma (X D A E)',
      cells: [
        ...[0, 0.25, 0.45, 0.55, 0.75, 1].map((m) => ({f: 40, props: {pose: 'stand-back' as const, poseFrom: 'stand' as const, poseMix: m, seed: 1}, label: `→back ${m}`})),
        ...[3, 10, 17, 24].map((f) => ({f, props: {expr: 'teary' as const, seed: 0}, label: `teary k${f}`})),
        ...(['X', 'D', 'A', 'E'] as const).map((m) => ({f: 25, props: {expr: 'happy' as const, mouth: m, emotion: {hop: 0, hopH: 0}, seed: 0}, label: `mutlu · ${m}`})),
      ],
    },
    {
      title: 'tüm ifadeler, kare 37 (yakın)',
      cells: [
        ...(['neutral', 'happy', 'laugh', 'sad', 'teary', 'tired', 'surprised', 'worried', 'thinking'] as const).map((x): MCell => ({f: 37, props: {expr: x, seed: 0}, label: x})),
        {f: 37, props: {pose: 'stand-back', expr: 'happy', mouth: 'D'}, label: 'back + D'},
        {f: 37, props: {pose: 'bust'}, label: 'bust'},
        {f: 37, props: {expr: 'happy', edge: true}, label: 'edge (açık zemin)'},
      ],
    },
  ];
})();
export const MOTION_W = MOTION_COLS * MCW;
export const MOTION_H = MOTION_ROWS.length * (MCH + 40) + 20;

export const StariMotion: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    {MOTION_ROWS.map((row, ri) => {
      const top = 20 + ri * (MCH + 40);
      return (
        <React.Fragment key={ri}>
          <div style={{position: 'absolute', left: 16, top, fontFamily: FONT, fontSize: 22, fontWeight: 700, color: ACCENT}}>{`${ri + 1} · ${row.title}`}</div>
          {row.cells.map((c, i) => (
            <Sequence key={i} from={-c.f} layout="none">
              <svg style={{position: 'absolute', left: i * MCW, top: top + 34}} width={MCW} height={MCH} viewBox={`0 0 ${MCW} ${MCH}`}>
                <rect x={3} y={3} width={MCW - 6} height={MCH - 6} rx={10} fill={PANEL} />
                <line x1={10} x2={MCW - 10} y1={MCH - 52} y2={MCH - 52} stroke="#33415A" />
                <Stari x={MCW / 2} y={MCH - 52} pose="stand" scale={0.5} {...c.props} />
                <text x={MCW / 2} y={MCH - 18} fill={INK} fontSize={18} fontFamily={FONT} textAnchor="middle">
                  {c.label}
                </text>
              </svg>
            </Sequence>
          ))}
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);

// ---------------------------------------------------------------------------
// Sadakat QC: notr + idle=0, 1 logo birimi = 1 px (viewBox), siyah zemin. mode="logo" aynı kadrajda logodaki A.
// src/dev/stari-concepts/qc_iou.py iki render'ı karşılaştırır, IoU ≥ 0.97 bekler.
// ---------------------------------------------------------------------------
export const StariFidelity: React.FC<{mode: 'stari' | 'logo'}> = ({mode}) => (
  <AbsoluteFill style={{backgroundColor: '#000000'}}>
    <svg viewBox="380 0 400 360" width={1600} height={1440}>
      {mode === 'stari' ? (
        <Stari x={580} y={312.4} pose="stand" scale={1 / STARI_METRICS.pxPerLogoUnit} feel="notr" emotion={{idle: 0, glow: 0}} groundShadow={false} seed={0} />
      ) : (
        <path d={LOGO_GLYPHS.A.d} fill="#FFFFFF" fillRule="evenodd" />
      )}
    </svg>
  </AbsoluteFill>
);
