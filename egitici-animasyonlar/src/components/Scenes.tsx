import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FPS, brand, layout, theme} from '../theme';
import type {Scene} from '../types';
import {fade, pop, slideUp} from './anim';
import {Illustration} from './Illustrations';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const balance = {textWrap: 'balance'} as React.CSSProperties;

// Sahne içeriği: başlık y=250'de başlar, içerik y=1350'de biter; altı alt yazıya, en alt 380 px uygulama arayüzüne ayrılır.
const column: React.CSSProperties = {
  position: 'absolute',
  left: layout.side,
  right: layout.side,
  top: layout.contentTop,
  height: layout.contentBottom - layout.contentTop,
  display: 'flex',
  flexDirection: 'column',
  fontFamily: theme.font,
  color: theme.ink,
};

// Sayı ile ardından gelen kelime (ör. "15 gün", "4 ana") satır sonunda ayrılmasın
export const nb = (t: string) => t.replace(/(\d) (?=\S)/g, '$1\u00A0');

const H: React.FC<{children: React.ReactNode; size?: number; delay?: number}> = ({children, size = 72, delay = 0}) => {
  const f = useCurrentFrame();
  return <div style={{fontSize: size, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, ...balance, ...slideUp(f, delay)}}>{children}</div>;
};

// Başlıktaki vurgulanacak kelimeyi işaretler (vurgu satır sonunda bölünmez)
const withHighlight = (title: string, hl?: string) => {
  if (!hl || !title.includes(hl)) return title;
  const at = title.indexOf(hl);
  return (
    <>
      {title.slice(0, at)}
      <span style={{color: theme.accent, whiteSpace: 'nowrap'}}>{hl}</span>
      {title.slice(at + hl.length)}
    </>
  );
};

const Hook: React.FC<{s: Extract<Scene, {type: 'hook'}>; frames: number; isFirst: boolean}> = ({s, frames, isFirst}) => {
  const f = useCurrentFrame();
  // İlk sahnede kicker ve başlık 0. karede hazır olur (kapak karesi / otomatik oynatma)
  const d = isFirst ? -20 : 0;
  const hasIllo = s.illo && s.illo !== 'none';
  return (
    <div style={{...column, justifyContent: hasIllo ? 'flex-start' : 'center'}}>
      {s.kicker && (
        <div style={{alignSelf: 'flex-start', ...slideUp(f, d), background: theme.accentSoft, color: theme.accent, fontWeight: 700, fontSize: 34, padding: '10px 22px', borderRadius: 999, marginBottom: 30}}>
          {s.kicker}
        </div>
      )}
      <H size={88} delay={d + 4}>{withHighlight(nb(s.title), s.highlight && nb(s.highlight))}</H>
      {hasIllo && (
        <div style={{flex: 1, minHeight: 0, marginTop: 40}}>
          {/* İlk sahnede çizim önceden başlamış olur: kapak karesinde bina çizilmiş görünür */}
          <Sequence from={isFirst ? -75 : 0} layout="none">
            <Illustration name={s.illo} frames={frames} />
          </Sequence>
        </div>
      )}
    </div>
  );
};

const Steps: React.FC<{s: Extract<Scene, {type: 'steps'}>; frames: number}> = ({s, frames}) => {
  const f = useCurrentFrame();
  const n = s.steps.length;
  const per = (frames - 30) / n;
  const active = Math.min(n - 1, Math.floor(Math.max(0, f - 15) / per));
  return (
    <div style={column}>
      <H>{nb(s.title)}</H>
      <div style={{flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', marginTop: 44}}>
        {s.steps.map((st, i) => {
          const start = 15 + i * per;
          const p = pop(f, start, 16);
          const on = i <= active && f >= start;
          const isLast = i === n - 1;
          return (
            // Satırlar kalan yüksekliği paylaşır; bağlantı çizgisi boşluğu doldurur. Henüz açılmamış adımlar soldan kayar,
            // böylece sağ kenar boşluğunu (80 px) hiç aşmaz.
            <div key={i} style={{display: 'flex', gap: 30, flexGrow: isLast ? 0 : 1, opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * -24}px)`}}>
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <div
                  style={{
                    width: 84, height: 84, borderRadius: 999, flexShrink: 0,
                    background: on ? theme.accent : 'transparent',
                    border: `5px solid ${theme.accent}`,
                    color: on ? theme.bg : theme.accent,
                    fontSize: 42, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {i + 1}
                </div>
                {!isLast && (
                  <div style={{width: 5, flex: 1, minHeight: 16, margin: '8px 0', background: theme.accentSoft, position: 'relative'}}>
                    <div style={{position: 'absolute', inset: 0, background: theme.accent, transformOrigin: 'top', transform: `scaleY(${interpolate(f, [start + 10, start + per], [0, 1], clamp)})`}} />
                  </div>
                )}
              </div>
              <div style={{paddingTop: 6, paddingRight: 40, paddingBottom: isLast ? 0 : 16, flex: 1}}>
                <div style={{fontSize: 48, fontWeight: 750, lineHeight: 1.15, ...balance}}>{nb(st.title)}</div>
                <div style={{fontSize: 36, color: theme.inkSoft, lineHeight: 1.3, marginTop: 8, ...balance}}>{nb(st.text)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Bullets: React.FC<{s: Extract<Scene, {type: 'bullets'}>; frames: number}> = ({s, frames}) => {
  const f = useCurrentFrame();
  const color = s.tone === 'warning' ? theme.danger : theme.accent;
  const per = s.stagger !== undefined ? s.stagger * FPS : Math.min(32, (frames * 0.6) / s.items.length);
  const hasIllo = s.illo && s.illo !== 'none';
  // Çizim yoksa maddeler büyür ve kalan alanda dikeyde ortalanır (boş alan kalmasın)
  const size = hasIllo ? 44 : 52;
  return (
    <div style={column}>
      <H>{nb(s.title)}</H>
      {hasIllo && (
        <div style={{flex: 1, minHeight: 0, marginTop: 30}}>
          <Illustration name={s.illo} frames={frames} />
        </div>
      )}
      <div style={{marginTop: hasIllo ? 24 : 0, ...(hasIllo ? {} : {flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40})}}>
        {s.items.map((it, i) => (
          <div key={i} style={{display: 'flex', gap: 26, alignItems: 'flex-start', marginBottom: i === s.items.length - 1 ? 0 : hasIllo ? 26 : 48, ...slideUp(f, 12 + i * per, 40)}}>
            <div style={{width: 22, height: 22, borderRadius: 6, background: color, marginTop: size * 0.42, flexShrink: 0}} />
            <div style={{fontSize: size, fontWeight: 600, lineHeight: 1.3, ...balance}}>{nb(it)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Compare: React.FC<{s: Extract<Scene, {type: 'compare'}>; frames: number}> = ({s, frames}) => {
  const f = useCurrentFrame();
  // Kartlar seslendirmeyle birlikte açılır: sol kart, sağ kart, sonuç cümlesi
  const rightAt = Math.round(frames * 0.22);
  const footerAt = Math.round(frames * 0.62);
  const col = (c: {title: string; items: string[]}, delay: number, color: string) => (
    <div style={{flex: 1, background: theme.bgSoft, borderRadius: 28, padding: 32, borderTop: `10px solid ${color}`, ...slideUp(f, delay)}}>
      <div style={{fontSize: 46, fontWeight: 800, color, marginBottom: 30}}>{c.title}</div>
      {c.items.map((it, i) => (
        <div key={i} style={{fontSize: 38, lineHeight: 1.3, marginBottom: 30, ...balance, opacity: fade(f, delay + 12 + i * 20)}}>
          {nb(it)}
        </div>
      ))}
    </div>
  );
  return (
    <div style={column}>
      <H>{nb(s.title)}</H>
      <div style={{display: 'flex', gap: 30, marginTop: 56}}>
        {col(s.left, 10, theme.safe)}
        {col(s.right, rightAt, theme.accent)}
      </div>
      {s.footer && (
        <div style={{marginTop: 64, fontSize: 44, fontWeight: 700, lineHeight: 1.25, textAlign: 'center', color: theme.accent, ...balance, opacity: fade(f, footerAt)}}>{nb(s.footer)}</div>
      )}
    </div>
  );
};

const Cta: React.FC<{s: Extract<Scene, {type: 'cta'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const p = pop(f, 0, 12);
  return (
    // Blok, üst 220 px ile alt 380 px arasındaki güvenli alanda ortalanır
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: theme.font, color: theme.ink, textAlign: 'center', padding: `220px ${layout.side}px 380px`}}>
      <div style={{transform: `scale(${0.8 + 0.2 * p})`, opacity: p}}>
        <Img src={staticFile('logo/star-ikiz-logo-renkli.jpg')} style={{width: 300, height: 'auto', display: 'block', margin: '0 auto 44px', borderRadius: 20}} />
        <div style={{fontSize: 68, fontWeight: 800, lineHeight: 1.1, ...balance}}>{nb(s.title)}</div>
        <div style={{fontSize: 42, fontWeight: 700, marginTop: 44, ...balance}}>{brand.fullName}</div>
        <div style={{fontSize: 32, color: theme.inkSoft, marginTop: 14}}>{brand.tagline}</div>
        <div style={{display: 'inline-block', marginTop: 44, background: theme.accent, color: theme.bg, fontSize: 40, fontWeight: 800, padding: '22px 40px', borderRadius: 999, opacity: fade(f, 15)}}>
          {brand.contact}
        </div>
        <div style={{fontSize: 32, color: theme.inkSoft, marginTop: 26, opacity: fade(f, 20)}}>{brand.city}</div>
      </div>
    </AbsoluteFill>
  );
};

export const SceneView: React.FC<{scene: Scene; frames: number; isFirst?: boolean}> = ({scene, frames, isFirst = false}) => {
  switch (scene.type) {
    case 'hook':
      return <Hook s={scene} frames={frames} isFirst={isFirst} />;
    case 'steps':
      return <Steps s={scene} frames={frames} />;
    case 'bullets':
      return <Bullets s={scene} frames={frames} />;
    case 'compare':
      return <Compare s={scene} frames={frames} />;
    case 'cta':
      return <Cta s={scene} />;
  }
};
