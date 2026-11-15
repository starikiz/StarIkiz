// Hasan Bey geliştirme sayfası (contact sheet) + kahraman kare + idle animasyon kontrolü
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Arms, Expr, MouthShape, Pose} from '../characters/contracts';
import {HASAN_PALETTE, Hasan, hasanAnchors} from '../characters/Hasan';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.62)';
const ACCENT = '#F2A93B';
const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

export const SHEET_W = 3600;
export const SHEET_H = 3100;

const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number}> = ({x, y, children, size = 30, color = INK, anchor = 'middle', weight = 600}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight}>
    {children}
  </text>
);

const Row: React.FC<{y: number; h: number; title: string; children: React.ReactNode}> = ({y, h, title, children}) => (
  <g>
    <rect x={40} y={y} width={SHEET_W - 80} height={h} rx={28} fill={PANEL} />
    <text x={70} y={y + 46} fontFamily={FONT} fontSize={30} fontWeight={700} fill={ACCENT} letterSpacing={2}>
      {title.toLocaleUpperCase('tr-TR')}
    </text>
    {children}
  </g>
);

const POSES: {pose: Pose; label: string; scale: number; flip?: boolean; dx?: number}[] = [
  {pose: 'stand', label: 'Ayakta · 3/4 önden', scale: 0.62},
  {pose: 'stand-back', label: 'Arkadan', scale: 0.62},
  {pose: 'sit', label: 'Oturuyor (sandalye dahil)', scale: 0.7},
  {pose: 'bust', label: 'Yakın plan · baş + omuz', scale: 1.35},
  {pose: 'stand', label: 'Ayakta · ayna (flip)', scale: 0.62, flip: true},
];
const POSE_SEEDS = [1, 5, 12, 20, 27];

const AnchorDots: React.FC<{p: React.ComponentProps<typeof Hasan>; r?: number}> = ({p, r = 6}) => {
  const frame = useCurrentFrame();
  const hd = hasanAnchors.head(p, frame);
  const hn = hasanAnchors.hands(p, frame);
  return (
    <g opacity={0.9}>
      <circle cx={hd.x} cy={hd.y} r={r * 1.4} fill="none" stroke={ACCENT} strokeWidth={r * 0.6} />
      <circle cx={hn.left.x} cy={hn.left.y} r={r} fill="#4CC38A" />
      <circle cx={hn.right.x} cy={hn.right.y} r={r} fill="#E5534B" />
    </g>
  );
};

const EXPRS: {expr: Expr; label: string}[] = [
  {expr: 'neutral', label: 'nötr'},
  {expr: 'happy', label: 'mutlu'},
  {expr: 'sad', label: 'üzgün'},
  {expr: 'surprised', label: 'şaşkın'},
  {expr: 'tired', label: 'yorgun'},
  {expr: 'teary', label: 'gözü dolu'},
  {expr: 'laugh', label: 'gülme'},
  {expr: 'worried', label: 'endişeli'},
  {expr: 'thinking', label: 'düşünceli'},
];
const MOUTHS: {m: MouthShape; label: string}[] = [
  {m: 'A', label: 'A · m / b / p'},
  {m: 'B', label: 'B · hafif açık'},
  {m: 'C', label: 'C · e / i'},
  {m: 'D', label: 'D · a'},
  {m: 'E', label: 'E · o'},
  {m: 'F', label: 'F · u'},
  {m: 'G', label: 'G · f / v'},
  {m: 'H', label: 'H · l'},
  {m: 'X', label: 'X · dinlenme'},
];
const ARMS: {arms: Arms; label: string; expr?: Expr}[] = [
  {arms: 'rest', label: 'dinlenme · klasör koltuk altında'},
  {arms: 'point', label: 'işaret etme'},
  {arms: 'wave', label: 'el sallama', expr: 'happy'},
  {arms: 'explain', label: 'anlatma'},
  {arms: 'hands-mouth', label: 'eller ağızda', expr: 'surprised'},
  {arms: 'prop', label: 'klasörü okuyor (prop)', expr: 'thinking'},
];

export const HasanSheet: React.FC<{showAnchors?: boolean}> = ({showAnchors = false}) => {
  const r1y = 150;
  const r1h = 640;
  const r2y = r1y + r1h + 20;
  const r2h = 470;
  const r3y = r2y + r2h + 20;
  const r3h = 440;
  const r4y = r3y + r3h + 20;
  const r4h = 620;
  const r5y = r4y + r4h + 20;
  const r5h = SHEET_H - r5y - 30;
  const cell1 = (SHEET_W - 80) / POSES.length;
  const cell9 = (SHEET_W - 80) / 9;
  const cell6 = (SHEET_W - 80) / ARMS.length;
  const S5 = (r5h - 110) / 1920; // ölçek şeridi küçültme

  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} width={SHEET_W} height={SHEET_H}>
        <rect width={SHEET_W} height={SHEET_H} fill={BG} />
        <Label x={60} y={84} size={64} anchor="start" weight={800}>
          Hasan Bey — Apartman Yöneticisi
        </Label>
        <Label x={60} y={128} size={30} anchor="start" color={INK_SOFT} weight={500}>
          55 yaş · pratik, titiz, iyi niyetli · imza: kısa kır saç + kalın kır bıyık · zeytin yeşili kazak-yelek · açık mavi gömlek · mavi klasör
        </Label>
        <Label x={SHEET_W - 60} y={84} size={30} anchor="end" color={INK_SOFT} weight={500}>
          Star İkiz · karakter geliştirme sayfası · ş ğ ı İ ö ü ç
        </Label>

        {/* 1) pozlar */}
        <Row y={r1y} h={r1h} title="1 · Pozlar">
          {POSES.map((p, i) => {
            const cx = 40 + cell1 * (i + 0.5);
            const by = r1y + r1h - 78;
            // tohumlar: blink fazı floor(seed·37) mod 110 → 3 aralıklı tohumlar aynı faza düşer, bu yüzden dağınık seçildi
            const props = {x: cx - (p.pose === 'bust' ? 20 : 0), y: by, pose: p.pose, scale: p.scale, flip: p.flip, seed: POSE_SEEDS[i], expr: 'neutral' as Expr};
            return (
              <g key={i}>
                <Hasan {...props} />
                {showAnchors ? <AnchorDots p={props} /> : null}
                <Label x={cx} y={r1y + r1h - 26}>
                  {p.label}
                </Label>
              </g>
            );
          })}
        </Row>

        {/* 2) ifadeler */}
        <Row y={r2y} h={r2h} title="2 · İfadeler (yakın plan)">
          <defs>
            {EXPRS.map((_, i) => (
              <clipPath key={i} id={`hasan-ec${i}`}>
                <rect x={40 + cell9 * i + 12} y={r2y + 60} width={cell9 - 24} height={r2h - 120} rx={18} />
              </clipPath>
            ))}
          </defs>
          {EXPRS.map((ex, i) => {
            const cx = 40 + cell9 * (i + 0.5);
            const s = 1.3;
            const cy = r2y + 60 + (r2h - 120) / 2 + 22;
            return (
              <g key={ex.expr}>
                <rect x={40 + cell9 * i + 12} y={r2y + 60} width={cell9 - 24} height={r2h - 120} rx={18} fill="#1B3150" />
                <g clipPath={`url(#hasan-ec${i})`}>
                  <Hasan x={cx - 18 * s} y={cy + 278 * s} pose="bust" scale={s} expr={ex.expr} seed={10 + i} />
                </g>
                <Label x={cx} y={r2y + r2h - 24}>
                  {ex.label}
                </Label>
              </g>
            );
          })}
        </Row>

        {/* 3) ağız şekilleri */}
        <Row y={r3y} h={r3h} title="3 · Ağız şekilleri (dudak senkronu)">
          <defs>
            {MOUTHS.map((_, i) => (
              <clipPath key={i} id={`hasan-mc${i}`}>
                <rect x={40 + cell9 * i + 12} y={r3y + 60} width={cell9 - 24} height={r3h - 120} rx={18} />
              </clipPath>
            ))}
          </defs>
          {MOUTHS.map((mm, i) => {
            const cx = 40 + cell9 * (i + 0.5);
            const s = 2.1;
            const headCy = r3y + 60 + (r3h - 120) / 2; // ağız hücre ortasına yakın
            return (
              <g key={mm.m}>
                <rect x={40 + cell9 * i + 12} y={r3y + 60} width={cell9 - 24} height={r3h - 120} rx={18} fill="#1B3150" />
                <g clipPath={`url(#hasan-mc${i})`}>
                  <Hasan x={cx - 28 * s} y={headCy + 224 * s} pose="bust" scale={s} mouth={mm.m} seed={22 + i} />
                </g>
                <Label x={cx} y={r3y + r3h - 22}>
                  {mm.label}
                </Label>
              </g>
            );
          })}
        </Row>

        {/* 4) kollar */}
        <Row y={r4y} h={r4h} title="4 · Kol durumları (ayakta)">
          {ARMS.map((a, i) => {
            const cx = 40 + cell6 * (i + 0.5) - 40;
            return (
              <g key={a.arms}>
                <Hasan x={cx} y={r4y + r4h - 78} pose="stand" scale={0.58} arms={a.arms} expr={a.expr ?? 'neutral'} seed={33 + i} />
                <Label x={cx + 40} y={r4y + r4h - 26}>
                  {a.label}
                </Label>
              </g>
            );
          })}
        </Row>

        {/* 5) ölçek şeridi + palet */}
        <Row y={r5y} h={r5h} title="5 · Ölçek ve kadraj">
          <g transform={`translate(110 ${r5y + r5h - 40 - 1920 * S5}) scale(${S5})`}>
            {/* cetvel 820 px */}
            <g>
              <rect x={0} y={1920 - 820} width={14} height={820} fill={ACCENT} />
              {Array.from({length: 9}).map((_, k) => (
                <g key={k}>
                  <rect x={0} y={1920 - k * 100 - 4} width={k % 5 === 0 ? 70 : 46} height={8} fill={ACCENT} />
                  {k < 8 ? (
                    <text x={86} y={1920 - k * 100 + 14} fontFamily={FONT} fontSize={42} fill={INK_SOFT}>
                      {k * 100}
                    </text>
                  ) : null}
                </g>
              ))}
              <rect x={0} y={1920 - 820 - 4} width={90} height={8} fill={ACCENT} />
              <text x={100} y={1920 - 820 + 14} fontFamily={FONT} fontSize={46} fontWeight={700} fill={ACCENT}>
                820
              </text>
              <Hasan x={380} y={1920} pose="stand" scale={1} seed={40} />
              <AnchorDots p={{x: 380, y: 1920, pose: 'stand', scale: 1, seed: 40}} r={12} />
              <text x={300} y={1920 - 870} fontFamily={FONT} fontSize={58} fontWeight={700} fill={INK} textAnchor="middle">
                scale = 1
              </text>
            </g>
            {/* 9:16 */}
            <g transform="translate(700 0)">
              <rect x={0} y={0} width={1080} height={1920} fill="#10233A" stroke={INK_SOFT} strokeWidth={6} strokeDasharray="24 14" />
              <rect x={1080 / 2 - 304} y={0} width={608} height={1920} fill="none" stroke="rgba(242,169,59,0.35)" strokeWidth={4} />
              <Hasan x={540} y={1700} pose="stand" scale={1} expr="happy" seed={41} />
              <text x={540} y={110} fontFamily={FONT} fontSize={70} fontWeight={700} fill={INK} textAnchor="middle">
                9:16 · 1080×1920
              </text>
            </g>
            {/* 16:9 */}
            <g transform="translate(1930 840)">
              <rect x={0} y={0} width={1920} height={1080} fill="#10233A" stroke={INK_SOFT} strokeWidth={6} strokeDasharray="24 14" />
              <rect x={656} y={0} width={608} height={1080} fill="none" stroke="rgba(242,169,59,0.35)" strokeWidth={4} />
              <Hasan x={960} y={1000} pose="stand" scale={1} arms="explain" seed={42} />
              <text x={60} y={100} fontFamily={FONT} fontSize={70} fontWeight={700} fill={INK}>
                16:9 · 1920×1080
              </text>
            </g>
          </g>
          {/* palet */}
          <g transform={`translate(${110 + 3880 * S5 + 80} ${r5y + 90})`}>
            <Label x={0} y={0} anchor="start" size={30} color={INK_SOFT} weight={600}>
              Palet (3 ton: ana · gölge · ışık; imza renk: zeytin)
            </Label>
            {(
              [
                ['Ten', HASAN_PALETTE.skin],
                ['Kır saç', HASAN_PALETTE.hair],
                ['Kır bıyık', HASAN_PALETTE.stache],
                ['Gömlek', HASAN_PALETTE.shirt],
                ['Yelek (imza)', HASAN_PALETTE.vest],
                ['Pantolon', HASAN_PALETTE.trousers],
                ['Ayakkabı', HASAN_PALETTE.shoes],
                ['Klasör', HASAN_PALETTE.folder],
              ] as const
            ).map(([n, col], k) => (
              <g key={n} transform={`translate(${(k % 4) * 300} ${30 + Math.floor(k / 4) * 150})`}>
                <rect x={0} y={0} width={86} height={86} rx={14} fill={col} />
                <Label x={104} y={36} anchor="start" size={28}>
                  {n}
                </Label>
                <Label x={104} y={72} anchor="start" size={24} color={INK_SOFT} weight={500}>
                  {col}
                </Label>
              </g>
            ))}
            <Label x={0} y={370} anchor="start" size={26} color={INK_SOFT} weight={500}>
              Çapalar (yalnızca scale = 1 figüründe): turuncu daire baş · yeşil/kırmızı nokta el (sol/sağ)
            </Label>
            <Label x={0} y={410} anchor="start" size={26} color={INK_SOFT} weight={500}>
              Kesik turuncu şerit: 16:9 ↔ 9:16 güvenli orta bant
            </Label>
          </g>
          {/* rim varyantları */}
          <g>
            <rect x={2560} y={r5y + 60} width={480} height={r5h - 90} rx={20} fill="#0B1522" />
            <Hasan x={2690} y={r5y + r5h - 60} pose="stand" scale={0.5} rim={{color: '#8FB3D9', side: 'left'}} seed={44} expr="worried" />
            <Hasan x={2910} y={r5y + r5h - 60} pose="stand-back" scale={0.5} rim={{color: '#8FB3D9', side: 'left'}} seed={45} arms="wave" />
            <Label x={2800} y={r5y + 100} size={26} color={INK_SOFT}>
              rim: soldan, soğuk (gece)
            </Label>
            <rect x={3070} y={r5y + 60} width={460} height={r5h - 90} rx={20} fill="#1E2A3A" />
            <Hasan x={3300} y={r5y + r5h - 60} pose="sit" scale={0.62} arms="prop" seed={46} expr="thinking" />
            <Label x={3300} y={r5y + 100} size={26} color={INK_SOFT}>
              oturuyor · klasörü okuyor
            </Label>
          </g>
        </Row>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- kahraman kare (kullanıcıya gönderilen "fotoğraf")
export const HasanHero: React.FC<{expr?: Expr; seed?: number; caption?: boolean}> = ({expr = 'happy', seed = 7, caption = true}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg viewBox="0 0 1080 1350" width={1080} height={1350}>
      <defs>
        <radialGradient id="hasanHeroGlow" cx="0.56" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#21385A" />
          <stop offset="0.55" stopColor="#15263D" />
          <stop offset="1" stopColor={BG} />
        </radialGradient>
        <linearGradient id="hasanHeroFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1B2C" stopOpacity={0} />
          <stop offset="1" stopColor="#081220" stopOpacity={0.9} />
        </linearGradient>
        <radialGradient id="hasanHeroRim" cx="1" cy="0.1" r="0.8">
          <stop offset="0" stopColor="#2B4A75" stopOpacity={0.55} />
          <stop offset="1" stopColor="#2B4A75" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="hasanHeroWarm" cx="0.74" cy="0.36" r="0.22">
          <stop offset="0" stopColor="#F2A93B" stopOpacity={0.07} />
          <stop offset="1" stopColor="#F2A93B" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1350} fill="url(#hasanHeroGlow)" />
      <rect width={1080} height={1350} fill="url(#hasanHeroRim)" />
      <rect width={1080} height={1350} fill="url(#hasanHeroWarm)" />
      <rect y={1120} width={1080} height={230} fill="url(#hasanHeroFloor)" />
      <ellipse cx={610} cy={1292} rx={290} ry={34} fill="#060D18" opacity={0.45} />
      <Hasan x={600} y={1290} pose="stand" scale={1.32} expr={expr} seed={seed} />
      {caption ? (
        <g>
          <text x={64} y={110} fontFamily={FONT} fontSize={64} fontWeight={800} fill={INK}>
            Hasan Bey
          </text>
          <text x={66} y={160} fontFamily={FONT} fontSize={32} fontWeight={500} fill={INK_SOFT}>
            Apartman yöneticisi · 55
          </text>
          <rect x={66} y={184} width={64} height={8} rx={4} fill={HASAN_PALETTE.vest} />
        </g>
      ) : null}
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- idle (göz kırpma + nefes kontrolü)
export const HasanIdle: React.FC = () => <HasanHero expr="neutral" seed={1.76} caption={false} />;
