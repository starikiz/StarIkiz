import {Composition} from 'remotion';
import {EpisodeVideo, episodeFrames} from './components/EpisodeVideo';
import {EpisodeVideo2} from './components/s2/EpisodeVideo2';
import {episode2Frames} from './components/s2/plan';
import {episodes} from './episodes';
import {demoEpisode, episodes2} from './episodes/sezon1';
import {episodesS2} from './episodes/sezon2';
import {episodesS3} from './episodes/sezon3';
import {episodesS4} from './episodes/sezon4';
import {FPS, HEIGHT, WIDTH} from './theme';
import type {Episode2} from './types';

// Sezon 1: her bölüm iki en-boy oranında
const S2_FORMATS = [
  {suffix: 'dikey', width: 1080, height: 1920},
  {suffix: 'yatay', width: 1920, height: 1080},
] as const;

const s2Compositions = (ep: Episode2) =>
  S2_FORMATS.map((f) => (
    <Composition
      key={`${ep.id}-${f.suffix}`}
      id={`${ep.id}-${f.suffix}`}
      component={EpisodeVideo2}
      durationInFrames={episode2Frames(ep)}
      fps={FPS}
      width={f.width}
      height={f.height}
      defaultProps={{episode: ep, chrome: true}}
    />
  ));

export const RemotionRoot: React.FC = () => (
  <>
    {episodes.map((ep) => (
      <Composition
        key={ep.id}
        id={ep.id}
        component={EpisodeVideo}
        durationInFrames={episodeFrames(ep)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{episode: ep, subtitles: true}}
      />
    ))}
    {episodes2.map(s2Compositions)}
    {episodesS2.map(s2Compositions)}
    {episodesS3.map(s2Compositions)}
    {episodesS4.map(s2Compositions)}
    {s2Compositions(demoEpisode)}
  </>
);
