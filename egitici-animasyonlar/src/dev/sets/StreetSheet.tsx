// Bina cephesi / sokak seti — geliştirme sayfası (contact sheet) + kahraman kareler
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {CameraFrame, TimeOfDay} from '../../sets/contracts';
import {STREET, Street, StreetCharacterGrade, StreetContactShadow, streetFrameRect} from '../../sets/Street';
import {Elif} from '../../characters/Elif';
import {Hasan} from '../../characters/Hasan';
import {Nermin} from '../../characters/Nermin';
// Stari maskotu kadrodan çıkarıldı; eski çağrılar boş bileşene bağlandı.
const Stari = (_props: Record<string, unknown>) => null;

const BG = '#0E1B2C';
const PANEL = '#15263D';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.62)';
const ACCENT = '#F2A93B';
const LILAC = '#DCB7FA';
const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

export const SHEET_W = 3600;
export const SHEET_H = 3080;

type Cast = 'none' | 'duo' | 'all' | 'trunk' | 'onSol';
type ViewProps = {
  time?: TimeOfDay;
  xray?: number;
  highlight?: string;
  backOnly?: boolean;
  cast?: Cast;
  vb?: {x: number; y: number; w: number; h: number};
  overlay?: React.ReactNode;
  heroPose?: boolean;
  /** 9:16 kadrajı: Elif/Hasan elifDikey/hasanDikey spot'larında */
  vertical?: boolean;
  /** Kahraman kare: elifHero/hasanHero spot'ları */
  hero?: boolean;
};

/** Sayfada kullanıcıya görünen kadraj adları (Türkçe) */
const FRAME_NAMES: Record<string, string> = {
  genis: 'geniş',
  ikili: 'ikili',
  orta: 'orta',
  kisaKolon: 'kısa kolon',
  stariBalkon: 'Stari balkon',
  zeminKat: 'zemin kat',
  elifYakin: 'Elif yakın',
  bina: 'bina',
  onSol: 'ön sol',
  onSag: 'ön sağ',
  hero: 'kahraman',
};
const frameName = (k: string) => FRAME_NAMES[k] ?? k;

/** Seti (ve isteğe bağlı karakterleri) set koordinatında çizer: back → karakterler → front */
const Stage: React.FC<ViewProps> = ({time = 'day', xray = 0, highlight, backOnly, cast = 'none', overlay, heroPose, vertical, hero}) => {
  const S = STREET.spots;
  const rim = STREET.rim[time];
  const hs = hero ? S.hasanHero : vertical ? S.hasanDikey : S.hasan;
  const es = hero ? S.elifHero : vertical ? S.elifDikey : S.elif;
  const duo = cast === 'duo' || cast === 'all';
  const shadows: {x: number; y: number; scale: number}[] = [];
  if (duo) shadows.push(es, hs);
  if (cast === 'all') shadows.push(S.binaOnu);
  if (cast === 'trunk') shadows.push(S.agacArkasi);
  if (cast === 'onSol') shadows.push(S.onSol);
  const sb = STREET.stariBalcony;
  const showStari = cast === 'all' && sb.visible(xray);
  return (
    <g>
      <Street layer="back" time={time} xray={xray} highlightColumn={highlight} />
      {shadows.map((p, k) => (
        <StreetContactShadow key={k} x={p.x} y={p.y} scale={p.scale} time={time} />
      ))}
      {cast !== 'none' && (
        <StreetCharacterGrade time={time}>
          {showStari && (
            <g>
              <defs>
                <clipPath id="street-stari-clip">
                  <rect x={sb.clip.x} y={sb.clip.y} width={sb.clip.w} height={sb.clip.h} />
                </clipPath>
              </defs>
              <g clipPath="url(#street-stari-clip)">
                <Stari x={S.stariBalkon.x} y={S.stariBalkon.y} scale={S.stariBalkon.scale} pose="stand" expr="happy" flip seed={4} rim={rim} />
              </g>
            </g>
          )}
          {cast === 'all' && <Nermin x={S.binaOnu.x} y={S.binaOnu.y} scale={S.binaOnu.scale} pose="stand" expr="neutral" flip seed={9} rim={rim} lookX={1} />}
          {(cast === 'duo' || cast === 'all') && (
            <>
              <Elif
                x={es.x}
                y={es.y}
                scale={es.scale}
                pose="stand"
                expr="happy"
                arms={heroPose ? 'point' : 'explain'}
                mouth={heroPose ? 'C' : undefined}
                lookX={0.7}
                lookY={heroPose ? 0.1 : 0}
                headTilt={0}
                seed={3}
                rim={rim}
              />
              <Hasan x={hs.x} y={hs.y} scale={hs.scale} pose="stand" expr={heroPose ? 'thinking' : 'neutral'} arms="rest" flip seed={14} rim={rim} lookX={1} lookY={heroPose ? 0.1 : 0} />
            </>
          )}
          {cast === 'trunk' && <Elif x={S.agacArkasi.x} y={S.agacArkasi.y} scale={S.agacArkasi.scale} pose="stand" expr="happy" arms="rest" lookX={0.6} seed={3} rim={rim} />}
          {cast === 'onSol' && <Elif x={S.onSol.x} y={S.onSol.y} scale={S.onSol.scale} pose="stand" expr="happy" arms="explain" mouth="C" lookX={0.4} seed={3} rim={rim} />}
        </StreetCharacterGrade>
      )}
      {!backOnly && <Street layer="front" time={time} xray={xray} />}
      {overlay}
    </g>
  );
};

/** 9:16 güvenli bölge (Reels/TikTok arayüzü): üst 220, alt 380, sağ 140 px (çıktı pikseli) */
const SafeZone: React.FC<{r: {x: number; y: number; w: number; h: number}}> = ({r}) => {
  const k = r.w / 1080;
  return (
    <g fill="#E5534B" opacity={0.16}>
      <rect x={r.x} y={r.y} width={r.w} height={220 * k} />
      <rect x={r.x} y={r.y + r.h - 380 * k} width={r.w} height={380 * k} />
      <rect x={r.x + r.w - 140 * k} y={r.y + 220 * k} width={140 * k} height={r.h - 600 * k} />
    </g>
  );
};

const View: React.FC<ViewProps & {x: number; y: number; w: number; h: number}> = ({x, y, w, h, vb, ...rest}) => {
  const v = vb ?? {x: 0, y: 0, w: STREET.size.w, h: STREET.size.h};
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} preserveAspectRatio="xMidYMid slice" overflow="hidden">
      <Stage {...rest} />
    </svg>
  );
};

const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number}> = ({x, y, children, size = 30, color = INK, anchor = 'start', weight = 600}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight}>
    {children}
  </text>
);

const FrameOutlines: React.FC = () => {
  const items: {f: CameraFrame; o: 'vertical' | 'horizontal'; name: string}[] = [];
  (Object.entries(STREET.frames.horizontal) as [string, CameraFrame][]).forEach(([name, f]) => {
    if (['hero', 'orta', 'kisaKolon', 'onSol'].includes(name)) items.push({f, o: 'horizontal', name});
  });
  (Object.entries(STREET.frames.vertical) as [string, CameraFrame][]).forEach(([name, f]) => {
    if (['genis', 'ikili', 'kisaKolon'].includes(name)) items.push({f, o: 'vertical', name});
  });
  return (
    <g>
      {items.map(({f, o, name}, k) => {
        const r = streetFrameRect(f, o);
        const col = o === 'horizontal' ? ACCENT : LILAC;
        return (
          <g key={k}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={col} strokeWidth={8} strokeDasharray={o === 'vertical' ? '28 14' : undefined} />
            <rect x={r.x + 6} y={r.y + 6} width={frameName(name).length * 26 + 140} height={60} fill={BG} opacity={0.8} />
            <text x={r.x + 16} y={r.y + 50} fontFamily={FONT} fontSize={44} fontWeight={700} fill={col}>
              {o === 'horizontal' ? '16:9' : '9:16'} {frameName(name)}
            </text>
          </g>
        );
      })}
      {/* karakter durma noktaları */}
      {(Object.entries(STREET.spots) as [string, {x: number; y: number}][]).map(([name, s]) => (
        <g key={name}>
          <circle cx={s.x} cy={s.y} r={12} fill="#4CC38A" />
          <text x={s.x + 18} y={s.y + 40} fontFamily={FONT} fontSize={40} fontWeight={700} fill="#4CC38A" stroke={BG} strokeWidth={6} paintOrder="stroke">
            {name}
          </text>
        </g>
      ))}
      {/* kısa kolon / bant pencere işareti */}
      {STREET.bandWindows.map((b) => (
        <rect key={b.id} x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="#E5534B" strokeWidth={5} />
      ))}
    </g>
  );
};

const Panel: React.FC<{x: number; y: number; w: number; h: number; title: string; sub?: string; children: React.ReactNode}> = ({x, y, w, h, title, sub, children}) => (
  <g>
    <rect x={x - 12} y={y - 64} width={w + 24} height={h + 88} rx={22} fill={PANEL} />
    <Label x={x} y={y - 22} size={32} weight={700} color={ACCENT}>
      {title.toLocaleUpperCase('tr-TR')}
    </Label>
    {sub && (
      <Label x={x + w} y={y - 22} size={24} color={INK_SOFT} anchor="end">
        {sub}
      </Label>
    )}
    {children}
  </g>
);

export const StreetSheet: React.FC = () => {
  const P = 840; // kare panel boyutu
  const G = 48;
  const col = (i: number) => G + i * (P + G);
  const r1 = 230;
  const r2 = r1 + P + 120;
  const r3 = r2 + P + 120;
  const VH = 860; // dikey kırpma yüksekliği
  const VW = Math.round((VH * 9) / 16);
  const HW = 700;
  const HH = Math.round((HW * 9) / 16);
  const vf = STREET.frames.vertical;
  const hf = STREET.frames.horizontal;
  const vcrop = (f: CameraFrame) => streetFrameRect(f, 'vertical');
  const hcrop = (f: CameraFrame) => streetFrameRect(f, 'horizontal');
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={SHEET_W} height={SHEET_H} viewBox={`0 0 ${SHEET_W} ${SHEET_H}`}>
        <Label x={G} y={96} size={64} weight={800}>
          Bina cephesi / sokak — mekân sayfası
        </Label>
        <Label x={G} y={150} size={30} color={INK_SOFT}>
          Set 2400×2400 · ufuk y=1490 · ön kaldırım floorY={STREET.floorY} · characterScale={STREET.characterScale} (boy ≈ {Math.round(820 * STREET.characterScale)} px) · ışık sağ üstten · kısa kolon = B2
        </Label>

        {/* 1. satır: zamanlar + kesit */}
        <Panel x={col(0)} y={r1} w={P} h={P} title="Gündüz (ana zaman)" sub="time=day">
          <View x={col(0)} y={r1} w={P} h={P} time="day" />
        </Panel>
        <Panel x={col(1)} y={r1} w={P} h={P} title="Akşam" sub="time=evening · pencereler yanık">
          <View x={col(1)} y={r1} w={P} h={P} time="evening" />
        </Panel>
        <Panel x={col(2)} y={r1} w={P} h={P} title="Kesit açılımı" sub="xray=1 · highlightColumn=B2">
          <View x={col(2)} y={r1} w={P} h={P} time="day" xray={1} highlight="B2" />
        </Panel>
        <Panel x={col(3)} y={r1} w={P} h={P} title="Geçiş anı (akşam)" sub="xray=0.5 · Z2 yumuşak kat">
          <View x={col(3)} y={r1} w={P} h={P} time="evening" xray={0.5} highlight="Z2" />
        </Panel>

        {/* 2. satır: katmanlar + karakterler + kadrajlar */}
        <Panel x={col(0)} y={r2} w={P} h={P} title="Yalnız arka katman" sub="layer=back · Elif önde">
          <View x={col(0)} y={r2} w={P} h={P} backOnly cast="trunk" />
        </Panel>
        <Panel x={col(1)} y={r2} w={P} h={P} title="Arka + ön katman" sub="Elif gövdenin arkasında">
          <View x={col(1)} y={r2} w={P} h={P} cast="trunk" />
        </Panel>
        <Panel x={col(2)} y={r2} w={P} h={P} title="Karakterler yerlerinde" sub="+ Nermin, Stari">
          <View x={col(2)} y={r2} w={P} h={P} cast="all" />
        </Panel>
        <Panel x={col(3)} y={r2} w={P} h={P} title="Kadrajlar ve noktalar" sub="turuncu 16:9 · lila 9:16">
          <View x={col(3)} y={r2} w={P} h={P} cast="duo" overlay={<FrameOutlines />} />
        </Panel>

        {/* 3. satır: kırpmalar */}
        <rect x={G - 12} y={r3 - 64} width={SHEET_W - 2 * G + 24} height={VH + 88} rx={22} fill={PANEL} />
        <Label x={G} y={r3 - 22} size={32} weight={700} color={ACCENT}>
          {'Kırpmalar (kamera çerçeveleri)'.toLocaleUpperCase('tr-TR')}
        </Label>
        {(
          [
            ['9:16 geniş', vf.genis, {cast: 'duo' as Cast}],
            ['9:16 ikili', vf.ikili, {cast: 'duo' as Cast}],
            ['9:16 kısa kolon (xray)', vf.kisaKolon, {xray: 1, highlight: 'B2'}],
            ['9:16 ön sol (Elif yakın)', vf.onSol, {cast: 'onSol' as Cast}],
          ] as [string, CameraFrame, Partial<ViewProps>][]
        ).map(([name, f, opt], k) => {
          const x = G + k * (VW + 30);
          const r = vcrop(f);
          return (
            <g key={name}>
              <View x={x} y={r3} w={VW} h={VH} vb={r} vertical {...opt} overlay={<SafeZone r={r} />} />
              <rect x={x} y={r3 + VH - 46} width={VW} height={46} fill={BG} opacity={0.72} />
              <Label x={x + 14} y={r3 + VH - 14} size={26} weight={700} color={LILAC}>
                {name}
              </Label>
            </g>
          );
        })}
        {(
          [
            ['16:9 kahraman (hero)', hf.hero, {cast: 'duo' as Cast, hero: true}],
            ['16:9 orta (ikili, akşam)', hf.orta, {cast: 'duo' as Cast, time: 'evening' as TimeOfDay}],
            ['16:9 bina (kesit, akşam, Z2)', hf.bina, {xray: 1, highlight: 'Z2', time: 'evening' as TimeOfDay}],
            ['16:9 Stari balkonda', hf.stariBalkon, {cast: 'all' as Cast}],
          ] as [string, CameraFrame, Partial<ViewProps>][]
        ).map(([name, f, opt], k) => {
          const x0 = G + 4 * (VW + 30) + 10;
          const x = x0 + (k % 2) * (HW + 30);
          const y = r3 + Math.floor(k / 2) * (HH + (VH - 2 * HH));
          return (
            <g key={name}>
              <View x={x} y={y} w={HW} h={HH} vb={hcrop(f)} {...opt} />
              <rect x={x} y={y + HH - 46} width={HW} height={46} fill={BG} opacity={0.72} />
              <Label x={x + 14} y={y + HH - 14} size={26} weight={700} color={ACCENT}>
                {name}
              </Label>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ kahraman kareler
// Kahraman kareler belgelenmiş kadrajları kullanır (sahne kadrajlarını doğrular)
const HERO_H: CameraFrame = STREET.frames.horizontal.hero;
const HERO_V: CameraFrame = STREET.frames.vertical.ikili;

const Vignette: React.FC<{w: number; h: number}> = ({w, h}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id="hero-vig" cx="50%" cy="50%" r="75%">
        <stop offset="0.6" stopColor="#0E1B2C" stopOpacity={0} />
        <stop offset="1" stopColor="#0E1B2C" stopOpacity={0.35} />
      </radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#hero-vig)" />
  </svg>
);

export const StreetHero: React.FC<{time?: TimeOfDay; xray?: number; highlight?: string}> = ({time = 'day', xray = 0, highlight}) => {
  const r = streetFrameRect(HERO_H, 'horizontal');
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={1920} height={1080} viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`}>
        <Stage time={time} cast="duo" heroPose hero xray={xray} highlight={highlight} />
      </svg>
      <Vignette w={1920} h={1080} />
    </AbsoluteFill>
  );
};

export const StreetHero9x16: React.FC<{time?: TimeOfDay}> = ({time = 'day'}) => {
  const r = streetFrameRect(HERO_V, 'vertical');
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={1080} height={1920} viewBox={`${r.x} ${r.y} ${r.w} ${r.h}`}>
        <Stage time={time} cast="duo" heroPose vertical />
      </svg>
      <Vignette w={1080} h={1920} />
    </AbsoluteFill>
  );
};
