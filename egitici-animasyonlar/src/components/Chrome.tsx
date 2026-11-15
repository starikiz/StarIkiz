import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand, layout, theme} from '../theme';

// Üst bant (seri + bölüm) ve ilerleme çubuğu.
// Üst ~220 px uygulama arayüzünün altında kalabilir; bu yüzden bant yalnızca dekoratif markalamadır.
export const Chrome: React.FC<{series: string; number: number; topic: string}> = ({series, number, topic}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = Math.min(1, (frame + 1) / durationInFrames);
  return (
    <AbsoluteFill style={{fontFamily: theme.font}}>
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: `${progress * 100}%`, background: theme.accent}} />
      <div style={{position: 'absolute', top: 84, left: layout.side, right: layout.side, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{background: theme.accent, color: theme.bg, fontWeight: 800, fontSize: 30, padding: '10px 20px', borderRadius: 12}}>
            {String(number).padStart(2, '0')}
          </div>
          <div style={{color: theme.ink, fontSize: 30, fontWeight: 600, lineHeight: 1.15}}>
            {series}
            <div style={{color: theme.inkSoft, fontSize: 30, fontWeight: 500}}>{topic}</div>
          </div>
        </div>
        <div style={{color: theme.inkSoft, fontSize: 32, fontWeight: 700, letterSpacing: 2}}>{brand.name.toLocaleUpperCase('tr-TR')}</div>
      </div>
    </AbsoluteFill>
  );
};
