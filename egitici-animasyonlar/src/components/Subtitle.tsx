import {interpolate, useCurrentFrame} from 'remotion';
import {layout, theme} from '../theme';
import type {Scene} from '../types';

export type Chunk = {text: string; start: number; end: number};

const MAX_CHARS = 66; // 2 satırı geçmesin (kutunun iç genişliği ≈ 760 px, 40 px yazı)

// Uzun cümleyi en yakın noktalı virgül / virgülden ikiye böler (gerekirse tekrar)
const splitLong = (s: string): string[] => {
  if (s.length <= MAX_CHARS) return [s];
  const mid = s.length / 2;
  let best = -1;
  for (const re of [/;\s/g, /,\s/g, /\s(ve|ya da|veya)\s/g]) {
    for (const m of s.matchAll(re)) {
      const at = (m.index ?? 0) + (re.source.startsWith('\\s') ? 0 : 1);
      if (best < 0 || Math.abs(at - mid) < Math.abs(best - mid)) best = at;
    }
    if (best > 0) break;
  }
  if (best <= 0) {
    // son çare: ortaya en yakın boşluk
    for (let d = 0; d < mid; d++) {
      if (s[Math.floor(mid + d)] === ' ') { best = Math.floor(mid + d); break; }
      if (s[Math.floor(mid - d)] === ' ') { best = Math.floor(mid - d); break; }
    }
  }
  return [...splitLong(s.slice(0, best).trim()), ...splitLong(s.slice(best).trim())];
};

// Seslendirme metnini ekranda en fazla 2 satır olacak parçalara böler ve sahne süresine yayar.
export const subtitleChunks = (scene: Scene, frames: number): Chunk[] => {
  const first = 4;
  const last = frames - 8;
  if (!scene.voice) return [];
  const partsOk = scene.type === 'steps' && !!scene.voiceParts && scene.voiceParts.length === scene.steps.length && scene.voiceParts.join(' ') === scene.voice;
  if (scene.type === 'steps' && scene.voiceParts && !partsOk) console.warn('voiceParts, voice metniyle birebir aynı değil; otomatik bölmeye düşülüyor:', scene.title);
  if (scene.type === 'steps' && scene.voiceParts && partsOk) {
    // Steps sahnesindeki adım zamanlamasıyla aynı formül (Scenes.tsx -> Steps)
    const n = scene.steps.length;
    const per = (frames - 30) / n;
    return scene.voiceParts.map((text, i) => ({
      text,
      start: i === 0 ? first : Math.round(15 + i * per),
      end: i === n - 1 ? last : Math.round(15 + (i + 1) * per),
    }));
  }
  const sentences = scene.voice.split(/(?<=[.?!])\s+/).flatMap(splitLong);
  const total = sentences.reduce((a, s) => a + s.length + 12, 0); // +12: kısa parçalara da okuma payı
  let t = first;
  return sentences.map((text, i) => {
    const len = ((text.length + 12) / total) * (last - first);
    const c = {text, start: Math.round(t), end: i === sentences.length - 1 ? last : Math.round(t + len)};
    t += len;
    return c;
  });
};

// Sessiz izleyenler için seslendirme metni (alt yazı). Alt ~380 px uygulama arayüzünün üstünde durur.
export const Subtitle: React.FC<{chunks: Chunk[]; duration: number}> = ({chunks, duration}) => {
  const frame = useCurrentFrame();
  if (chunks.length === 0) return null;
  const o = interpolate(frame, [4, 12, duration - 8, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const current = chunks.find((c) => frame < c.end) ?? chunks[chunks.length - 1];
  const textO = current === chunks[0] ? 1 : interpolate(frame, [current.start, current.start + 5], [0.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: layout.subtitleSide,
        right: layout.subtitleSide,
        bottom: layout.subtitleBottom,
        display: 'flex',
        justifyContent: 'center',
        opacity: o,
      }}
    >
      <div
        style={
          {
            background: 'rgba(0,0,0,0.6)',
            color: theme.ink,
            fontFamily: theme.font,
            fontSize: 40,
            fontWeight: 500,
            lineHeight: 1.35,
            padding: '18px 30px',
            borderRadius: 18,
            textAlign: 'center',
            textWrap: 'balance',
          } as React.CSSProperties
        }
      >
        <span style={{opacity: textO}}>{current.text.replace(/(\d) (?=\S)/g, '$1\u00A0')}</span>
      </div>
    </div>
  );
};
