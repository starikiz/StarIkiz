// Sezon 1 — ekran katmanları: alt yazı + konuşan adı (lower-third), konuşma balonu, etiketler, üst bant, TASLAK filigranı, film katmanı.
// Hepsi ekran koordinatında ve güvenli alanların içinde çizilir.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand, safe2, theme} from '../../theme';
import type {CharacterId} from '../../types';
import {COLORS, NAMES} from './Actor';
import type {Orientation, PlannedLine} from './plan';
import type {Pt} from './sets';
import {clamp, easeOutBack, smooth} from './time';

const nb = (t: string) => t.replace(/(\d) (?=\S)/g, '$1 ');
const balance = {textWrap: 'balance'} as React.CSSProperties;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Uzun satırı noktalama / bağlaçtan, gerekirse ortadaki boşluktan böler (her parça en fazla 2 ekran satırı) */
export const splitChunks = (s: string, max: number): string[] => {
  if (s.length <= max) return [s];
  const sentences = s.split(/(?<=[.?!…])\s+/);
  if (sentences.length > 1) return sentences.flatMap((x) => splitChunks(x, max));
  const mid = s.length / 2;
  let best = -1;
  for (const re of [/[;:]\s/g, /,\s/g, /\s(ve|ama|ya da|veya|çünkü)\s/g]) {
    for (const m of s.matchAll(re)) {
      const at = (m.index ?? 0) + (re.source.startsWith('\\s') ? 0 : 1);
      if (best < 0 || Math.abs(at - mid) < Math.abs(best - mid)) best = at;
    }
    if (best > 0 && Math.abs(best - mid) < s.length * 0.3) break;
    best = -1;
  }
  if (best <= 0) {
    for (let d = 0; d < mid; d++) {
      if (s[Math.floor(mid + d)] === ' ') {
        best = Math.floor(mid + d);
        break;
      }
      if (s[Math.floor(mid - d)] === ' ') {
        best = Math.floor(mid - d);
        break;
      }
    }
  }
  return [...splitChunks(s.slice(0, best).trim(), max), ...splitChunks(s.slice(best).trim(), max)];
};

/** O karede ekrandaki alt yazı satırı + parçası (satır, bir sonraki satır başlayana kadar, en fazla 0.6 sn ekranda kalır) */
export const subtitleAt = (lines: PlannedLine[], frames: number, f: number, maxChunk: number) => {
  let cur: PlannedLine | undefined;
  let until = 0;
  lines.forEach((l, i) => {
    const next = lines[i + 1];
    const end = Math.min(next ? next.start : frames, l.end + 18);
    if (f >= l.start - 1 && f < end) {
      cur = l;
      until = end;
    }
  });
  if (!cur) return undefined;
  const l = cur as PlannedLine;
  const chunks = splitChunks(l.text, maxChunk);
  const total = chunks.reduce((a, c) => a + c.length + 8, 0);
  let acc = l.start;
  let idx = 0;
  chunks.forEach((c, i) => {
    const len = ((c.length + 8) / total) * (l.end - l.start);
    if (f >= acc) idx = i;
    acc += len;
  });
  return {line: l, until, chunks, idx};
};

export type Rect = {x0: number; y0: number; x1: number; y1: number};
/** Alt yazı plakasının ekrandaki yaklaşık dikdörtgeni (yüz/etiket denetimi için; Inter ≈ 0,52 em ortalama harf genişliği). */
export const subtitleRect = (text: string, o: Orientation, names = true): Rect => {
  const S = safe2[o];
  const W = o === 'vertical' ? 1080 : 1920;
  const H = o === 'vertical' ? 1920 : 1080;
  const maxW = W - 2 * S.subtitleSide;
  const textW = text.length * S.subtitleFont * 0.52;
  const rows = Math.max(1, Math.ceil(textW / (maxW - 60)));
  const w = Math.min(maxW, (rows > 1 ? maxW - 60 : textW) + 60);
  const h = rows * S.subtitleFont * 1.32 + (names ? 14 + 18 + S.subtitleFont * 0.62 * 1.3 + 4 + 4 : 36);
  return {x0: (W - w) / 2, x1: (W + w) / 2, y0: H - S.subtitleBottom - h, y1: H - S.subtitleBottom};
};

/** Üst bandın (seri rozeti · konu · marka) ekrandaki dikdörtgenleri (Chrome2 ile aynı yerleşim); belirgin set objeleri bu şeride girmemeli.
 *  9:16: tek koyu şerit; 16:9: solda rozet + seri/konu (en çok ~1270 px), sağda marka yazısı. */
export const hudRects = (o: Orientation): Rect[] =>
  o === 'vertical'
    ? [{x0: safe2.vertical.side, x1: 1080 - safe2.vertical.side, y0: safe2.vertical.top, y1: safe2.vertical.top + 8 + 66}]
    : [
        {x0: 56, x1: 1270, y0: 28, y1: 96},
        {x0: 1920 - 56 - 200, x1: 1920 - 56, y0: 28, y1: 76},
      ];

/** Her zaman açık alt yazı bandı: o an konuşulan satır (+ isteğe bağlı konuşan adı). */
export const Subtitles2: React.FC<{lines: PlannedLine[]; frames: number; names?: boolean}> = ({lines, frames, names = true}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const o: Orientation = height > width ? 'vertical' : 'horizontal';
  const S = safe2[o];
  const at = subtitleAt(lines, frames, f, S.maxChunk);
  if (!at) return null;
  const {line: l, until, chunks, idx} = at;
  // satır başındaki kesme bir kare önce düşer (Camera.resolveCues); alt yazı tam satır başında görünmeye başlar
  const appear = interpolate(f, [l.start - 1, l.start + 4], [0, 1], cl);
  const leave = interpolate(f, [until - 5, until], [1, 0], cl);
  const op = Math.min(appear, leave);
  const color = COLORS[l.by as CharacterId];
  return (
    <div style={{position: 'absolute', left: S.subtitleSide, right: S.subtitleSide, bottom: S.subtitleBottom, display: 'flex', justifyContent: 'center', opacity: op}}>
      <div
        style={{
          background: 'rgba(8,14,24,0.72)',
          color: theme.ink,
          fontFamily: theme.font,
          fontSize: S.subtitleFont,
          fontWeight: 500,
          lineHeight: 1.32,
          padding: names ? '14px 30px 18px' : '18px 30px',
          borderRadius: 20,
          textAlign: 'center',
          borderBottom: names ? `4px solid ${color}` : undefined,
          transform: `translateY(${(1 - appear) * 10}px)`,
          ...balance,
        }}
      >
        {names && (
          <div style={{fontSize: S.subtitleFont * 0.62, fontWeight: 800, color, letterSpacing: 0.5, marginBottom: 4}}>{NAMES[l.by as CharacterId]}</div>
        )}
        <span key={idx}>{nb(chunks[idx])}</span>
      </div>
    </div>
  );
};

/** Konuşma balonu: konuşanın başının üstünde, ekranda sabit boyutta. */
export const Bubble: React.FC<{text: string; head: Pt; start: number; end: number; who: CharacterId; side?: 'left' | 'right'}> = ({text, head, start, end, who}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const o: Orientation = height > width ? 'vertical' : 'horizontal';
  const S = safe2[o];
  if (f < start || f > end) return null;
  const p = easeOutBack(clamp((f - start) / 9));
  const out = clamp((end - f) / 6);
  const fs = o === 'vertical' ? 42 : 36;
  const w = Math.min(o === 'vertical' ? 560 : 520, text.length * fs * 0.56 + 64);
  const h = fs * 1.3 * Math.ceil((text.length * fs * 0.56) / (w - 64) + 0.01) + 36;
  // balon başın üstünde; güvenli alana sıkıştırılır
  let x = head.x - w / 2;
  let y = head.y - h - (o === 'vertical' ? 150 : 110);
  x = clamp(x, S.side, width - S.side - w - (o === 'vertical' ? 60 : 0));
  y = clamp(y, S.top + (o === 'vertical' ? 90 : 20), height - S.bottom - h - 180); // dikey: üst bandın (y 228–290) altında
  const tailX = clamp(head.x, x + 40, x + w - 40);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, p * 1.4) * out, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: `${tailX - x}px ${h + 30}px`}}>
      <svg width={w} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M ${tailX - x - 18} ${h - 2} L ${tailX - x + (head.x > x + w / 2 ? 26 : -26)} ${h + 34} L ${tailX - x + 22} ${h - 2} Z`} fill="#FBF8F2" />
        <rect x={0} y={0} width={w} height={h} rx={h / 2 > 40 ? 34 : h / 2} fill="#FBF8F2" />
        <rect x={0} y={h - 6} width={w} height={6} rx={3} fill={COLORS[who]} opacity={0} />
      </svg>
      <div style={{position: 'relative', height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 32px', fontFamily: theme.font, fontWeight: 800, fontSize: fs, color: '#1E2A3A', lineHeight: 1.2, textAlign: 'center', ...balance}}>
        {text}
      </div>
    </div>
  );
};

export type CalloutSide = 'left' | 'right';
export type CalloutPos = 'above' | 'below';
/** Etiket yerleşimi (saf): verilen tarafa/konuma göre yazı kutusu ve çizginin bittiği nokta. Seçici (scenes) ve çizim aynı hesabı kullanır. */
export const calloutLayout = (p: Pt, text: string, o: Orientation, side: CalloutSide, pos: CalloutPos) => {
  const S = safe2[o];
  const width = o === 'vertical' ? 1080 : 1920;
  const height = o === 'vertical' ? 1920 : 1080;
  const fs = o === 'vertical' ? 36 : 32;
  const tw = text.length * fs * 0.58 + 44;
  const th = fs * 1.2 + fs * 0.56 + 6;
  let lx = side === 'right' ? p.x + 120 : p.x - 120 - tw;
  let ly = pos === 'below' ? p.y + 90 : p.y - 130;
  lx = clamp(lx, S.side, width - S.side - tw - (o === 'vertical' ? 60 : 0));
  ly = clamp(ly, S.top + (o === 'vertical' ? 90 : 10), height - S.bottom - 250); // dikey: üst bandın altında
  const ex = lx + (side === 'right' ? 0 : tw);
  const ey = ly + fs * 0.85;
  return {fs, tw, th, lx, ly, ex, ey, box: {x0: lx, y0: ly, x1: lx + tw, y1: ly + th} as Rect};
};
/** Verilmezse taraf: nokta ekranın sağ yarısındaysa sola */
export const defaultCalloutSide = (p: Pt, o: Orientation): CalloutSide => (p.x > (o === 'vertical' ? 1080 : 1920) * 0.55 ? 'left' : 'right');

/** Set noktasına bağlı etiket: nokta + çizgi + yazı (yalnız çizimde görünen şeyi adlandırır) */
export const CalloutView: React.FC<{p: Pt; text: string; start: number; end: number; side?: CalloutSide; pos?: CalloutPos}> = ({p, text, start, end, side, pos = 'above'}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const o: Orientation = height > width ? 'vertical' : 'horizontal';
  if (f < start || f > end) return null;
  const a = smooth(clamp((f - start) / 10));
  const lbl = easeOutBack(clamp((f - start - 6) / 10));
  const out = clamp((end - f) / 8);
  const sd = side ?? defaultCalloutSide(p, o);
  const {fs, lx, ly, ex, ey} = calloutLayout(p, text, o, sd, pos);
  const pulse = 1 + 0.18 * Math.sin(f * 0.2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <circle cx={p.x} cy={p.y} r={22 * pulse * a} fill="none" stroke={theme.accent} strokeWidth={4} opacity={0.9} />
        <circle cx={p.x} cy={p.y} r={7 * a} fill={theme.accent} />
        <line x1={p.x} y1={p.y} x2={p.x + (ex - p.x) * a} y2={p.y + (ey - p.y) * a} stroke={theme.accent} strokeWidth={3.5} strokeLinecap="round" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: lx,
          top: ly,
          padding: `${fs * 0.28}px 22px`,
          background: 'rgba(14,27,44,0.88)',
          border: `3px solid ${theme.accent}`,
          borderRadius: 999,
          color: theme.ink,
          fontFamily: theme.font,
          fontSize: fs,
          fontWeight: 750,
          whiteSpace: 'nowrap',
          opacity: clamp(lbl * 1.3),
          transform: `scale(${0.7 + 0.3 * lbl})`,
          transformOrigin: sd === 'right' ? 'left center' : 'right center',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Üst bant: seri + bölüm + ilerleme çubuğu.
 *  9:16: platform arayüzü üst 220 px'i örttüğü için bant güvenli alanın HEMEN altında, tek satır (rozet · konu · marka) ve
 *  koyu yarı saydam zemin üstünde durur: açık duvarlı setlerde (ofis) de okunur. Seri adı dikeyde yazılmaz (yer darlığı).
 *  16:9: seri + konu iki satır, üst kenarda (16:9'da üst güvenli alan sınırı yok; yazılar alt %12'den uzak). */
export const Chrome2: React.FC<{series: string; number: number; topic: string; season?: number}> = ({series, number, topic, season = 1}) => {
  const f = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const v = height > width;
  const progress = Math.min(1, (f + 1) / durationInFrames);
  const badge = `S${season}·${String(number).padStart(2, '0')}`;
  const wordmark = brand.name.toLocaleUpperCase('tr-TR');
  if (v) {
    const S = safe2.vertical;
    const fs = 27;
    return (
      <AbsoluteFill style={{fontFamily: theme.font, pointerEvents: 'none'}}>
        <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: 'linear-gradient(rgba(8,14,24,0.5), rgba(8,14,24,0))'}} />
        <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: `${progress * 100}%`, background: theme.accent}} />
        <div
          style={{
            position: 'absolute',
            top: S.top + 8,
            left: S.side,
            right: S.side,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 22px 8px 8px',
            borderRadius: 18,
            background: 'rgba(8,14,24,0.6)',
            boxShadow: '0 4px 18px rgba(0,0,0,0.18)',
          }}
        >
          <div style={{background: theme.accent, color: theme.bg, fontWeight: 800, fontSize: fs, padding: '7px 14px', borderRadius: 11, flexShrink: 0}}>{badge}</div>
          <div style={{flex: 1, minWidth: 0, color: theme.ink, fontSize: fs, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{topic}</div>
          <div style={{flexShrink: 0, paddingLeft: 16, borderLeft: '2px solid rgba(244,241,234,0.25)', color: 'rgba(244,241,234,0.9)', fontSize: fs - 3, fontWeight: 800, letterSpacing: 1.5}}>{wordmark}</div>
        </div>
      </AbsoluteFill>
    );
  }
  const fs = 24;
  return (
    <AbsoluteFill style={{fontFamily: theme.font, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 150, background: 'linear-gradient(rgba(8,14,24,0.62), rgba(8,14,24,0))'}} />
      <div style={{position: 'absolute', top: 0, left: 0, height: 7, width: `${progress * 100}%`, background: theme.accent}} />
      <div style={{position: 'absolute', top: 34, left: 56, right: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 32}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, minWidth: 0}}>
          <div style={{background: theme.accent, color: theme.bg, fontWeight: 800, fontSize: fs, padding: '7px 14px', borderRadius: 12, flexShrink: 0}}>{badge}</div>
          <div style={{color: theme.ink, fontSize: fs, fontWeight: 600, lineHeight: 1.15, textShadow: '0 2px 8px rgba(0,0,0,0.5)', minWidth: 0}}>
            {series}
            <div style={{color: 'rgba(244,241,234,0.85)', fontWeight: 500, maxWidth: 1100, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{topic}</div>
          </div>
        </div>
        <div style={{color: 'rgba(244,241,234,0.85)', fontSize: fs + 2, fontWeight: 700, letterSpacing: 2, textShadow: '0 2px 8px rgba(0,0,0,0.5)', flexShrink: 0}}>{wordmark}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Onaylanmamış bölümlerde küçük TASLAK filigranı (yanlışlıkla yayınlanmasın) */
export const DraftMark: React.FC<{label?: string}> = ({label = 'TASLAK · onaysız'}) => {
  const {width, height} = useVideoConfig();
  const v = height > width;
  return (
    <div
      style={{
        position: 'absolute',
        top: v ? 150 : 104, // dikey: üst bandın (y 228–290) üstünde; yalnız iç onay işareti, yayında yoktur
        right: v ? 80 : 56,
        padding: '6px 14px',
        borderRadius: 8,
        border: '2px solid rgba(229,83,75,0.85)',
        color: '#FFB4AE',
        background: 'rgba(14,27,44,0.6)',
        fontFamily: theme.font,
        fontWeight: 800,
        fontSize: v ? 24 : 20,
        letterSpacing: 1.5,
      }}
    >
      {label.toLocaleUpperCase('tr-TR')}
    </div>
  );
};

/** 'temsilî' etiketi (genel arayüz/yakın plan çizimleri gerçek bir kurum ya da kaydı göstermez) */
export const RepresentativeTag: React.FC<{text?: string}> = ({text = 'temsilî'}) => {
  const {width, height} = useVideoConfig();
  const v = height > width;
  return (
    <div style={{position: 'absolute', left: v ? 80 : 56, top: v ? 312 : 120, padding: '6px 16px', borderRadius: 999, background: 'rgba(244,241,234,0.14)', border: '2px solid rgba(244,241,234,0.4)', color: theme.ink, fontFamily: theme.font, fontWeight: 700, fontSize: v ? 28 : 22, letterSpacing: 1}}>
      {text}
    </div>
  );
};

/** Film katmanı: çok hafif grain + vinyet (bölüm başına bir kez, en üstte) */
export const FilmLayer: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs>
        <filter id="s2grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={f % 7} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id="s2vig" cx="0.5" cy="0.48" r="0.78">
          <stop offset="0.62" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.32} />
        </radialGradient>
      </defs>
      <rect width={width} height={height} filter="url(#s2grain)" opacity={0.045} />
      <rect width={width} height={height} fill="url(#s2vig)" />
    </svg>
  );
};
