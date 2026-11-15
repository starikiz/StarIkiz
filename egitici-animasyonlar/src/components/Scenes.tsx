import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {brand, theme} from '../theme';
import type {Scene} from '../types';
import {fade, pop, slideUp} from './anim';
import {Illustration} from './Illustrations';

const pad: React.CSSProperties = {position: 'absolute', left: 80, right: 80, fontFamily: theme.font, color: theme.ink};

const H: React.FC<{children: React.ReactNode; size?: number; delay?: number}> = ({children, size = 76, delay = 0}) => {
  const f = useCurrentFrame();
  return <div style={{fontSize: size, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, ...slideUp(f, delay)}}>{children}</div>;
};

// Başlıktaki vurgulanacak kelimeyi işaretler
const withHighlight = (title: string, hl?: string) => {
  if (!hl || !title.includes(hl)) return title;
  const [a, b] = title.split(hl);
  return (
    <>
      {a}
      <span style={{color: theme.accent}}>{hl}</span>
      {b}
    </>
  );
};

const Hook: React.FC<{s: Extract<Scene, {type: 'hook'}>}> = ({s}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{...pad, top: 260}}>
        {s.kicker && (
          <div style={{...slideUp(f, 0), display: 'inline-block', background: theme.accentSoft, color: theme.accent, fontWeight: 700, fontSize: 34, padding: '10px 22px', borderRadius: 999, marginBottom: 30}}>
            {s.kicker}
          </div>
        )}
        <H size={96} delay={4}>{withHighlight(s.title, s.highlight)}</H>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 820, height: 760}}>
        <Illustration name={s.illo} />
      </div>
    </>
  );
};

const Steps: React.FC<{s: Extract<Scene, {type: 'steps'}>; frames: number}> = ({s, frames}) => {
  const f = useCurrentFrame();
  const per = (frames - 30) / s.steps.length;
  const active = Math.min(s.steps.length - 1, Math.floor(Math.max(0, f - 15) / per));
  return (
    <>
      <div style={{...pad, top: 250}}>
        <H size={72}>{s.title}</H>
      </div>
      <div style={{...pad, top: 520}}>
        {s.steps.map((st, i) => {
          const start = 15 + i * per;
          const p = pop(f, start, 16);
          const on = i <= active && f >= start;
          return (
            <div key={i} style={{display: 'flex', gap: 34, marginBottom: 44, opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * 40}px)`}}>
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <div
                  style={{
                    width: 92, height: 92, borderRadius: 999, flexShrink: 0,
                    background: on ? theme.accent : 'transparent',
                    border: `5px solid ${theme.accent}`,
                    color: on ? theme.bg : theme.accent,
                    fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {i + 1}
                </div>
                {i < s.steps.length - 1 && (
                  <div style={{width: 5, height: 120, background: theme.accentSoft, marginTop: 10, position: 'relative'}}>
                    <div style={{position: 'absolute', inset: 0, background: theme.accent, transformOrigin: 'top', transform: `scaleY(${interpolate(f, [start + 10, start + per], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`}} />
                  </div>
                )}
              </div>
              <div style={{paddingTop: 8}}>
                <div style={{fontSize: 50, fontWeight: 750}}>{st.title}</div>
                <div style={{fontSize: 36, color: theme.inkSoft, lineHeight: 1.3, marginTop: 8}}>{st.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

const Bullets: React.FC<{s: Extract<Scene, {type: 'bullets'}>; frames: number}> = ({s, frames}) => {
  const f = useCurrentFrame();
  const color = s.tone === 'warning' ? theme.danger : theme.accent;
  const per = Math.min(40, (frames * 0.6) / s.items.length);
  return (
    <>
      <div style={{...pad, top: 250}}>
        <H size={72}>{s.title}</H>
      </div>
      <div style={{...pad, top: s.illo && s.illo !== 'none' ? 1180 : 520}}>
        {s.items.map((it, i) => (
          <div key={i} style={{display: 'flex', gap: 26, alignItems: 'flex-start', marginBottom: 30, ...slideUp(f, 12 + i * per, 40)}}>
            <div style={{width: 22, height: 22, borderRadius: 6, background: color, marginTop: 16, flexShrink: 0}} />
            <div style={{fontSize: 44, fontWeight: 600, lineHeight: 1.3}}>{it}</div>
          </div>
        ))}
      </div>
      {s.illo && s.illo !== 'none' && (
        <div style={{position: 'absolute', left: 80, right: 80, top: 450, height: 700}}>
          <Illustration name={s.illo} />
        </div>
      )}
    </>
  );
};

const Compare: React.FC<{s: Extract<Scene, {type: 'compare'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const col = (c: {title: string; items: string[]}, delay: number, color: string) => (
    <div style={{flex: 1, background: theme.bgSoft, borderRadius: 28, padding: 40, borderTop: `10px solid ${color}`, ...slideUp(f, delay)}}>
      <div style={{fontSize: 46, fontWeight: 800, color, marginBottom: 26}}>{c.title}</div>
      {c.items.map((it, i) => (
        <div key={i} style={{fontSize: 34, lineHeight: 1.3, marginBottom: 22, opacity: fade(f, delay + 12 + i * 10)}}>
          {it}
        </div>
      ))}
    </div>
  );
  return (
    <>
      <div style={{...pad, top: 250}}>
        <H size={72}>{s.title}</H>
      </div>
      <div style={{...pad, top: 560, display: 'flex', gap: 30}}>
        {col(s.left, 10, theme.safe)}
        {col(s.right, 22, theme.accent)}
      </div>
      {s.footer && (
        <div style={{...pad, top: 1210, fontSize: 40, fontWeight: 700, textAlign: 'center', color: theme.accent, opacity: fade(f, 70)}}>{s.footer}</div>
      )}
    </>
  );
};

const Cta: React.FC<{s: Extract<Scene, {type: 'cta'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const p = pop(f, 0, 12);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: theme.font, color: theme.ink, textAlign: 'center', padding: 80}}>
      <div style={{transform: `scale(${0.8 + 0.2 * p})`, opacity: p}}>
        <div style={{width: 160, height: 160, margin: '0 auto 40px', borderRadius: 36, background: theme.accent, color: theme.bg, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          ★
        </div>
        <div style={{fontSize: 70, fontWeight: 800, lineHeight: 1.1}}>{s.title}</div>
        <div style={{fontSize: 44, fontWeight: 700, marginTop: 50}}>{brand.fullName}</div>
        <div style={{fontSize: 34, color: theme.inkSoft, marginTop: 14}}>{brand.tagline}</div>
        <div style={{display: 'inline-block', marginTop: 50, background: theme.accent, color: theme.bg, fontSize: 40, fontWeight: 800, padding: '22px 40px', borderRadius: 999, opacity: fade(f, 15)}}>
          {brand.contact}
        </div>
        <div style={{fontSize: 32, color: theme.inkSoft, marginTop: 30, opacity: fade(f, 20)}}>{brand.city}</div>
      </div>
    </AbsoluteFill>
  );
};

export const SceneView: React.FC<{scene: Scene; frames: number}> = ({scene, frames}) => {
  switch (scene.type) {
    case 'hook':
      return <Hook s={scene} />;
    case 'steps':
      return <Steps s={scene} frames={frames} />;
    case 'bullets':
      return <Bullets s={scene} frames={frames} />;
    case 'compare':
      return <Compare s={scene} />;
    case 'cta':
      return <Cta s={scene} />;
  }
};
