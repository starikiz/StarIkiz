import {useCurrentFrame, interpolate} from 'remotion';
import {theme} from '../theme';

// Sessiz izleyenler için seslendirme metni (alt yazı)
export const Subtitle: React.FC<{text: string; duration: number}> = ({text, duration}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [4, 14, duration - 8, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, bottom: 150, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div
        style={{
          background: 'rgba(0,0,0,0.55)',
          color: theme.ink,
          fontFamily: theme.font,
          fontSize: 38,
          fontWeight: 500,
          lineHeight: 1.35,
          padding: '20px 30px',
          borderRadius: 18,
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    </div>
  );
};
