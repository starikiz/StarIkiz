import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

// Mimari pafta hissi veren hafif hareketli ızgara
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.4) % 60;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 0%, ${theme.bgSoft} 0%, ${theme.bg} 70%)`}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${theme.grid} 2px, transparent 2px), linear-gradient(90deg, ${theme.grid} 2px, transparent 2px)`,
          backgroundSize: '60px 60px',
          backgroundPosition: `0 ${shift}px`,
        }}
      />
    </AbsoluteFill>
  );
};
