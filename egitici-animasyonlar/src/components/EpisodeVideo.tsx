import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import type {Episode} from '../types';
import {Background} from './Background';
import {Chrome} from './Chrome';
import {ensureFonts} from './fonts';
import {SceneView} from './Scenes';
import {Subtitle, subtitleChunks} from './Subtitle';

ensureFonts();

export const episodeFrames = (ep: Episode) => ep.scenes.reduce((a, s) => a + Math.round(s.seconds * FPS), 0);

const FADE = 6;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// İlk sahne kararmadan başlar (kapak karesi boş olmasın), son sahne kararmadan biter.
const SceneWrap: React.FC<{frames: number; fadeIn: boolean; fadeOut: boolean; children: React.ReactNode}> = ({frames, fadeIn, fadeOut, children}) => {
  const f = useCurrentFrame();
  const a = fadeIn ? interpolate(f, [0, FADE], [0, 1], clamp) : 1;
  const b = fadeOut ? interpolate(f, [frames - FADE, frames], [1, 0], clamp) : 1;
  return <AbsoluteFill style={{opacity: Math.min(a, b)}}>{children}</AbsoluteFill>;
};

export const EpisodeVideo: React.FC<{episode: Episode; subtitles: boolean}> = ({episode, subtitles}) => {
  let from = 0;
  const n = episode.scenes.length;
  return (
    <AbsoluteFill>
      <Background />
      {episode.scenes.map((s, i) => {
        const frames = Math.round(s.seconds * FPS);
        const start = from;
        from += frames;
        return (
          <Sequence key={i} from={start} durationInFrames={frames} name={`${i + 1}. ${s.type}`}>
            <SceneWrap frames={frames} fadeIn={i > 0} fadeOut={i < n - 1}>
              <SceneView scene={s} frames={frames} isFirst={i === 0} />
            </SceneWrap>
            {subtitles && s.type !== 'cta' && <Subtitle chunks={subtitleChunks(s, frames)} duration={frames} />}
          </Sequence>
        );
      })}
      <Chrome series={episode.series} number={episode.number} topic={episode.topic} />
    </AbsoluteFill>
  );
};
