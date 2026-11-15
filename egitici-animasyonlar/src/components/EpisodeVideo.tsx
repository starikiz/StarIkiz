import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import type {Episode} from '../types';
import {Background} from './Background';
import {Chrome} from './Chrome';
import {SceneView} from './Scenes';
import {Subtitle} from './Subtitle';

export const episodeFrames = (ep: Episode) => ep.scenes.reduce((a, s) => a + Math.round(s.seconds * FPS), 0);

const SceneWrap: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, frames - 8, frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const EpisodeVideo: React.FC<{episode: Episode; subtitles: boolean}> = ({episode, subtitles}) => {
  let from = 0;
  return (
    <AbsoluteFill>
      <Background />
      {episode.scenes.map((s, i) => {
        const frames = Math.round(s.seconds * FPS);
        const start = from;
        from += frames;
        return (
          <Sequence key={i} from={start} durationInFrames={frames} name={`${i + 1}. ${s.type}`}>
            <SceneWrap frames={frames}>
              <SceneView scene={s} frames={frames} />
            </SceneWrap>
            {subtitles && s.type !== 'cta' && <Subtitle text={s.voice} duration={frames} />}
          </Sequence>
        );
      })}
      <Chrome series={episode.series} number={episode.number} topic={episode.topic} />
    </AbsoluteFill>
  );
};
