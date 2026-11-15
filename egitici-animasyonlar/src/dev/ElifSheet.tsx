// Elif geliştirme sayfası (contact sheet) + kahraman portresi + idle testi.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Arms, Expr, MouthShape, Pose} from '../characters/contracts';
import {blink} from '../characters/shared';
import {Elif} from '../characters/Elif';

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const ACCENT = '#F2A93B';
const FONT = 'Inter, "Inter Display", "DejaVu Sans", sans-serif';
const up = (t: string) => t.toLocaleUpperCase('tr-TR');

/** 20. karede gözleri açık olan, hücreden hücreye farklı bir tohum. */
const seedFor = (i: number) => {
  let s = i * 0.73 + 0.31;
  while (blink(20, s) > 0 || blink(0, s) > 0) s += 0.11;
  return s;
};

const Label: React.FC<{x: number; y: number; t: string; size?: number; color?: string; anchor?: 'middle' | 'start'}> = ({x, y, t, size = 30, color = INK, anchor = 'middle'}) => (
  <text x={x} y={y} fill={color} fontFamily={FONT} fontSize={size} fontWeight={600} textAnchor={anchor}>
    {t}
  </text>
);

const Row: React.FC<{y: number; h: number; title: string; children: React.ReactNode}> = ({y, h, title, children}) => (
  <g>
    <rect x={40} y={y} width={3520} height={h} rx={28} fill={PANEL} />
    <text x={70} y={y + 50} fill={ACCENT} fontFamily={FONT} fontSize={34} fontWeight={800} letterSpacing={2}>
      {up(title)}
    </text>
    {children}
  </g>
);

const Cell: React.FC<{x: number; y: number; w: number; h: number; id: string; children: React.ReactNode}> = ({x, y, w, h, id, children}) => (
  <g>
    <defs>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx={18} />
      </clipPath>
    </defs>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={BG} opacity={0.55} />
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

export const ElifSheet: React.FC = () => {
  let k = 0;
  const sd = () => seedFor(k++);
  const poses: {pose: Pose; t: string; scale: number}[] = [
    {pose: 'stand', t: 'Ayakta (3/4 önden)', scale: 0.6},
    {pose: 'stand-back', t: 'Arkadan', scale: 0.6},
    {pose: 'sit', t: 'Oturuyor (sandalye dahil)', scale: 0.6},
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
  const arms: {a: Arms; t: string}[] = [
    {a: 'rest', t: 'Dinlenme'},
    {a: 'point', t: 'İşaret etme'},
    {a: 'wave', t: 'El sallama'},
    {a: 'explain', t: 'Anlatma'},
    {a: 'hands-mouth', t: 'Eller ağızda'},
    {a: 'prop', t: 'Tablet (imza obje)'},
  ];
  const R1 = 150;
  const R2 = R1 + 640;
  const R3 = R2 + 450;
  const R4 = R3 + 430;
  const R5 = R4 + 640;
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={3600} height={3400} viewBox="0 0 3600 3400">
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
              <Cell key={p.pose} x={x} y={R1 + 70} w={820} h={530} id={`p${i}`}>
                <Elif x={x + 410} y={p.pose === 'bust' ? R1 + 600 : R1 + 560} scale={p.scale} pose={p.pose} expr="neutral" seed={sd()} />
                <rect x={x} y={R1 + 554} width={820} height={50} fill={BG} opacity={0.75} />
                <Label x={x + 410} y={R1 + 590} t={p.t} />
              </Cell>
            );
          })}
        </Row>

        {/* 2 · İfadeler */}
        <Row y={R2} h={430} title="2 · İfadeler (yakın plan)">
          {exprs.map((e, i) => {
            const x = 70 + i * 386;
            return (
              <Cell key={e.e} x={x} y={R2 + 70} w={370} h={340} id={`e${i}`}>
                <Elif x={x + 185 + 8} y={R2 + 574} scale={1.3} pose="bust" expr={e.e} seed={sd()} />
                <rect x={x} y={R2 + 360} width={370} height={50} fill={BG} opacity={0.75} />
                <Label x={x + 185} y={R2 + 396} t={e.t} />
              </Cell>
            );
          })}
        </Row>

        {/* 3 · Ağız şekilleri */}
        <Row y={R3} h={410} title="3 · Ağız şekilleri (dudak senkronu)">
          {mouths.map((m, i) => {
            const x = 70 + i * 386;
            return (
              <Cell key={m.m} x={x} y={R3 + 70} w={370} h={320} id={`m${i}`}>
                <Elif x={x + 185 + 14} y={R3 + 70 + 160 + 206 * 2.5} scale={2.5} pose="bust" expr="neutral" mouth={m.m} seed={sd()} />
                <rect x={x} y={R3 + 340} width={370} height={50} fill={BG} opacity={0.75} />
                <Label x={x + 185} y={R3 + 376} t={m.t} />
              </Cell>
            );
          })}
        </Row>

        {/* 4 · Kollar */}
        <Row y={R4} h={620} title="4 · Kol durumları">
          {arms.map((a, i) => {
            const x = 70 + i * 580;
            return (
              <Cell key={a.a} x={x} y={R4 + 70} w={560} h={530} id={`a${i}`}>
                <Elif x={x + 260} y={R4 + 560} scale={0.6} pose="stand" arms={a.a} expr={a.a === 'hands-mouth' ? 'worried' : a.a === 'wave' ? 'happy' : 'neutral'} seed={sd()} />
                <rect x={x} y={R4 + 554} width={560} height={50} fill={BG} opacity={0.75} />
                <Label x={x + 280} y={R4 + 590} t={a.t} />
              </Cell>
            );
          })}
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
                    {i % 5 === 0 ? <Label x={rx - 16} y={floor - t + 10} t={`${t}`} size={28} anchor="middle" /> : null}
                  </g>
                ))}
                <line x1={rx} y1={floor - 820} x2={800} y2={floor - 820} stroke={ACCENT} strokeWidth={2} strokeDasharray="10 8" />
                <line x1={rx} y1={floor} x2={1500} y2={floor} stroke={INK} strokeWidth={2} opacity={0.4} />
                <Label x={820} y={floor - 830} t="820 px" color={ACCENT} size={28} anchor="start" />
                <Elif x={460} y={floor} scale={1} pose="stand" expr="happy" seed={sd()} />
                <Elif x={1060} y={floor} scale={1} pose="sit" expr="neutral" arms="prop" seed={sd()} />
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

/** Kullanıcıya gönderilen "fotoğraf": ayakta, nötr-mutlu, 3/4, lacivert zemin + rim. */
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
      <ellipse cx={540} cy={1290} rx={300} ry={26} fill="#000" opacity={0.18} />
      <Elif x={540} y={1290} scale={1.38} pose="stand" expr="happy" seed={seed} />
      <text x={60} y={110} fill={INK} fontFamily={FONT} fontSize={72} fontWeight={800}>
        {up('Elif')}
      </text>
      <text x={62} y={160} fill={ACCENT} fontFamily={FONT} fontSize={32} fontWeight={600}>
        İnşaat Mühendisi · Anlatıcı
      </text>
    </svg>
  </AbsoluteFill>
);

/** Göz kırpma + nefes kontrolü (90 kare). */
export const ElifIdle: React.FC = () => <ElifHero seed={1.76} />;
