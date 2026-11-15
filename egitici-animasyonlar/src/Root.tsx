import {Composition} from 'remotion';
import {EpisodeVideo, episodeFrames} from './components/EpisodeVideo';
import {episodes} from './episodes';
import {FPS, HEIGHT, WIDTH} from './theme';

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
  </>
);
