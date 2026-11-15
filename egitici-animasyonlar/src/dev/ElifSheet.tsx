// Elif geliştirme sayfası (contact sheet) + kahraman portresi + idle testi.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Expr, MouthShape, Pose} from '../characters/contracts';
import {blink} from '../characters/shared';
import {Elif, ELIF_BLINK_PERIOD, type ElifArms} from '../characters/Elif';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const MUTED = '#9FB0C4';
const ACCENT = '#F2A93B';
const FONT = 'Inter, "Inter Display", "DejaVu Sans", sans-serif';
const up = (t: string) => t.toLocaleUpperCase('tr-TR');

export const SHEET_W = 3600;
export const SHEET_H = 4400;

/** 20. karede (ve 0. karede) gözleri açık olan, hücreden hücreye farklı bir tohum. */
const seedFor = (i: number) => {
  let s = i * 0.73 + 0.31;
  while (blink(20, s, ELIF_BLINK_PERIOD) > 0 || blink(0, s, ELIF_BLINK_PERIOD) > 0) s += 0.11;
  return s;
};

const Label: React.FC<{x: number; y: number; t: string; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; weight?: number}> = ({x, y, t, size = 30, color = INK, anchor = 'middle', weight = 600}) => (
  <text x={x} y={y} fill={color} fontFamily={FONT} fontSize={size} fontWeight={weight} textAnchor={anchor}>
    {t}
  </text>
);

const Row: React.FC<{y: number; h: number; title: string; note?: string; children: React.ReactNode}> = ({y, h, title, note, children}) => (
  <g>
    <rect x={40} y={y} width={3520} height={h} rx={28} fill={PANEL} />
    <text x={70} y={y + 50} fill={ACCENT} fontFamily={FONT} fontSize={34} fontWeight={800} letterSpacing={2}>
      {up(title)}
    </text>
    {note ? <Label x={3530} y={y + 50} t={note} size={26} color={MUTED} anchor="end" weight={500} /> : null}
    {children}
  </g>
);

const Cell: React.FC<{x: number; y: number; w: number; h: number; id: string; label: string; children: React.ReactNode}> = ({x, y, w, h, id, label, children}) => (
  <g>
    <defs>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx={18} />
      </clipPath>
    </defs>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={BG} opacity={0.55} />
    <g clipPath={`url(#${id})`}>
      {children}
      <rect x={x} y={y + h - 50} width={w} height={50} fill={BG} opacity={0.78} />
    </g>
    <Label x={x + w / 2} y={y + h - 15} t={label} size={w < 320 ? 24 : 30} />
  </g>
);

export const ElifSheet: React.FC = () => {
  let k = 0;
  const sd = () => seedFor(k++);
  const poses: {pose: Pose; t: string; scale: number}[] = [
    {pose: 'stand', t: 'Ayakta (3/4 önden)', scale: 0.55},
    {pose: 'stand-back', t: 'Arkadan', scale: 0.55},
    {pose: 'sit', t: 'Oturuyor (sandalye dahil)', scale: 0.55},
    {pose: 'bust', t: 'Yakın plan (baş + omuz)', scale: 1.2},
  ];
  const exprs: {e: Expr; t: string}[] = [
    {e: 'neutral', t: 'Nötr'},
    {e: 'happy', t: 'Mutlu'},
    {e: 'sad', t: 'Üzgün'},
    {e: 'surprised', t: 'Şaşkın'},
    {e: 'tired', t: 'Yorgun'},
    {e: 'teary', t: 'Gözü dolu'},
    {e: 'laugh', t: 'Gülme'},
    {e: 'worried', t: 'Endişeli'},
    {e: 'thinking', t: 'Düşünceli'},
  ];
  const mouths: {m: MouthShape; t: string}[] = [
    {m: 'A', t: 'A · m/b/p'},
    {m: 'B', t: 'B · dişler'},
    {m: 'C', t: 'C · e/i'},
    {m: 'D', t: 'D · a'},
    {m: 'E', t: 'E · o'},
    {m: 'F', t: 'F · u'},
    {m: 'G', t: 'G · f/v'},
    {m: 'H', t: 'H · l'},
    {m: 'X', t: 'X · dinlenme'},
  ];
  const arms: {a: ElifArms; t: string}[] = [
    {a: 'rest', t: 'Dinlenme'},
    {a: 'point', t: 'İşaret etme'},
    {a: 'wave', t: 'El sallama'},
    {a: 'explain', t: 'Anlatma'},
    {a: 'hands-mouth', t: 'Eller ağızda'},
    {a: 'prop', t: 'Tablet (imza obje)'},
    {a: 'hip', t: 'Elde bel (kahraman)'},
  ];
  const exprFor = (a: ElifArms): Expr => (a === 'hands-mouth' ? 'worried' : a === 'wave' || a === 'hip' ? 'happy' : 'neutral');
  const R1 = 150;
  const R2 = R1 + 640;
  const R3 = R2 + 540;
  const R3b = R3 + 450;
  const R4 = R3b + 350;
  const R4b = R4 + 640;
  const R5 = R4b + 520;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={SHEET_W} height={SHEET_H} viewBox={`0 0 ${SHEET_W} ${SHEET_H}`}>
        <text x={60} y={95} fill={INK} fontFamily={FONT} fontSize={64} fontWeight={800}>
          Elif — Mühendis Anlatıcı
        </text>
        <text x={1010} y={95} fill={ACCENT} fontFamily={FONT} fontSize={34} fontWeight={600}>
          güven veren · net · sıcak — sarı baret · reflektörlü turuncu yelek · at kuyruğu · tablet
        </text>

        {/* 1 · Pozlar */}
        <Row y={R1} h={620} title="1 · Pozlar">
          {poses.map((p, i) => {
            const x = 110 + i * 860;
            return (
              <Cell key={p.pose} x={x} y={R1 + 70} w={820} h={530} id={`p${i}`} label={p.t}>
                <Elif x={x + 410} y={p.pose === 'bust' ? R1 + 600 : R1 + 548} scale={p.scale} pose={p.pose} expr="neutral" seed={sd()} />
              </Cell>
            );
          })}
        </Row>

        {/* 2 · İfadeler */}
        <Row y={R2} h={520} title="2 · İfadeler (yakın plan)">
          {exprs.map((e, i) => {
            const x = 70 + i * 386;
            return (
              <Cell key={e.e} x={x} y={R2 + 70} w={370} h={430} id={`e${i}`} label={e.t}>
                <Elif x={x + 185 + 10} y={R2 + 70 + 168 + 248 * 1.9} scale={1.9} pose="bust" expr={e.e} seed={sd()} />
              </Cell>
            );
          })}
        </Row>

        {/* 3 · Ağız şekilleri */}
        <Row y={R3} h={430} title="3 · Ağız şekilleri (dudak senkronu)">
          {mouths.map((m, i) => {
            const x = 70 + i * 386;
            return (
              <Cell key={m.m} x={x} y={R3 + 70} w={370} h={340} id={`m${i}`} label={m.t}>
                <Elif x={x + 185 + 16} y={R3 + 70 + 150 + 194 * 2.5} scale={2.5} pose="bust" expr="neutral" mouth={m.m} seed={sd()} />
              </Cell>
            );
          })}
        </Row>

        {/* 3b · Ağızlar tam boy ölçeğinde */}
        <Row y={R3b} h={330} title="3b · Ağızlar tam boy ölçeğinde" note="scale = 1 (1080p'de tam boy karakterin yüzü, 1:1)">
          {mouths.map((m, i) => {
            const x = 70 + i * 386;
            return (
              <Cell key={m.m} x={x} y={R3b + 70} w={370} h={240} id={`mb${i}`} label={m.m}>
                <Elif x={x + 185 + 6} y={R3b + 70 + 92 + 248} scale={1} pose="bust" expr="neutral" mouth={m.m} seed={sd()} />
              </Cell>
            );
          })}
        </Row>

        {/* 4 · Kollar (ayakta) */}
        <Row y={R4} h={620} title="4 · Kol durumları (ayakta)">
          {arms.map((a, i) => {
            const x = 70 + i * 500;
            return (
              <Cell key={a.a} x={x} y={R4 + 70} w={485} h={530} id={`a${i}`} label={a.t}>
                <Elif x={x + 230} y={R4 + 548} scale={0.56} pose="stand" arms={a.a} expr={exprFor(a.a)} seed={sd()} />
              </Cell>
            );
          })}
        </Row>

        {/* 4b · Kollar (arkadan + oturarak) */}
        <Row y={R4b} h={500} title="4b · Kol durumları (arkadan · oturarak)">
          {arms.slice(0, 6).flatMap((a, i) =>
            (['stand-back', 'sit'] as Pose[]).map((pose, j) => {
              const idx = j * 6 + i;
              const x = 70 + idx * 291;
              return (
                <Cell key={a.a + pose} x={x} y={R4b + 70} w={281} h={410} id={`ab${idx}`} label={(pose === 'sit' ? 'Otur · ' : 'Arka · ') + a.t.replace(' (imza obje)', '')}>
                  <Elif x={x + 140} y={R4b + 70 + 352} scale={pose === 'sit' ? 0.46 : 0.4} pose={pose} arms={a.a} expr={exprFor(a.a)} seed={sd()} />
                </Cell>
              );
            }),
          )}
        </Row>

        {/* 5 · Ölçek */}
        <Row y={R5} h={1040} title="5 · Ölçek (scale = 1 → boy ≈ 820 px)">
          {(() => {
            const floor = R5 + 990;
            const rx = 150;
            const ticks = Array.from({length: 21}, (_, i) => i * 41);
            return (
              <g>
                <line x1={rx} y1={floor} x2={rx} y2={floor - 820} stroke={INK} strokeWidth={4} />
                {ticks.map((t, i) => (
                  <g key={t}>
                    <line x1={rx} y1={floor - t} x2={rx + (i % 5 === 0 ? 40 : 20)} y2={floor - t} stroke={INK} strokeWidth={i % 5 === 0 ? 4 : 2} />
                    {i % 5 === 0 ? <Label x={rx - 14} y={floor - t + 10} t={`${t}`} size={28} anchor="end" /> : null}
                  </g>
                ))}
                <line x1={rx} y1={floor - 820} x2={800} y2={floor - 820} stroke={ACCENT} strokeWidth={2} strokeDasharray="10 8" />
                <line x1={rx} y1={floor} x2={1500} y2={floor} stroke={INK} strokeWidth={2} opacity={0.4} />
                <Label x={820} y={floor - 830} t="820 px" color={ACCENT} size={28} anchor="start" />
                <Elif x={470} y={floor} scale={1} pose="stand" expr="happy" seed={sd()} />
                <Elif x={1080} y={floor} scale={1} pose="sit" expr="neutral" arms="prop" seed={sd()} />
                {/* 1080x1920 dikey kare (×0.45) */}
                {(() => {
                  const sc = 0.45;
                  const fx = 1620;
                  const fy = floor - 1920 * sc;
                  return (
                    <g>
                      <rect x={fx} y={fy} width={1080 * sc} height={1920 * sc} fill={BG} stroke={ACCENT} strokeWidth={3} />
                      <Elif x={fx + 540 * sc} y={fy + 1500 * sc} scale={sc} pose="stand" arms="explain" seed={sd()} />
                      <Label x={fx + 540 * sc} y={fy - 14} t="1080×1920 (9:16) · ×0.45" size={26} />
                    </g>
                  );
                })()}
                {/* 1920x1080 yatay kare (×0.45) */}
                {(() => {
                  const sc = 0.45;
                  const fx = 2260;
                  const fy = floor - 1080 * sc;
                  return (
                    <g>
                      <rect x={fx} y={fy} width={1920 * sc} height={1080 * sc} fill={BG} stroke={ACCENT} strokeWidth={3} />
                      <Elif x={fx + 1100 * sc} y={fy + 1000 * sc} scale={sc} pose="stand" arms="point" seed={sd()} />
                      <Label x={fx + 960 * sc} y={fy - 14} t="1920×1080 (16:9) · ×0.45" size={26} />
                    </g>
                  );
                })()}
              </g>
            );
          })()}
        </Row>
      </svg>
    </AbsoluteFill>
  );
};

/** Kullanıcıya gönderilen "fotoğraf": ayakta, nötr-mutlu, 3/4, lacivert zemin + rim; elde bel + tablet. */
export const ElifHero: React.FC<{seed?: number}> = ({seed = 0.4}) => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    <svg width={1080} height={1350} viewBox="0 0 1080 1350">
      <defs>
        <radialGradient id="heroGlow" cx="0.55" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#1C3352" />
          <stop offset="1" stopColor={BG} />
        </radialGradient>
        <radialGradient id="heroWarm" cx="0.9" cy="0.15" r="0.55">
          <stop offset="0" stopColor="#FFC46B" stopOpacity={0.1} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="heroFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1624" stopOpacity={0} />
          <stop offset="1" stopColor="#0B1624" stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1350} fill="url(#heroGlow)" />
      <rect width={1080} height={1350} fill="url(#heroWarm)" />
      <rect y={1180} width={1080} height={170} fill="url(#heroFloor)" />
      <ellipse cx={540} cy={1300} rx={300} ry={26} fill="#000" opacity={0.18} />
      <Elif x={560} y={1300} scale={1.3} pose="stand" expr="happy" arms="hip" lookX={0.2} lookY={0} headTilt={-4} seed={seed} />
      <text x={60} y={110} fill={INK} fontFamily={FONT} fontSize={72} fontWeight={800}>
        {up('Elif')}
      </text>
      <text x={62} y={160} fill={ACCENT} fontFamily={FONT} fontSize={32} fontWeight={600}>
        İnşaat Mühendisi · Anlatıcı
      </text>
    </svg>
  </AbsoluteFill>
);

/** Göz kırpma + nefes kontrolü (90 kare, döngüye girer). */
export const ElifIdle: React.FC = () => <ElifHero seed={1.76} />;
