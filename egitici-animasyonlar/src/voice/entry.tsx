// Sesli bölümlerin ayrı girişi: npx remotion render src/voice/entry.tsx <id>-dikey-sesli out/...
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {episode2Frames} from '../components/s2/plan';
import {episodes2 as s1} from '../episodes/sezon1';
import {episodesS2} from '../episodes/sezon2';
import {episodesS3} from '../episodes/sezon3';
import {episodesS4} from '../episodes/sezon4';
const episodes2 = [...s1, ...episodesS2, ...episodesS3, ...episodesS4];
import {FPS} from '../theme';
import {hasVoice, withVoice} from './voice';
import {VoicedEpisode} from './VoicedEpisode';

const FORMATS = [
  {suffix: 'dikey', width: 1080, height: 1920},
  {suffix: 'yatay', width: 1920, height: 1080},
] as const;

const Root: React.FC = () => (
  <>
    {episodes2.filter(hasVoice).map((raw) => {
      const ep = withVoice(raw);
      return FORMATS.map((f) => (
        <Composition
          key={`${ep.id}-${f.suffix}-sesli`}
          id={`${ep.id}-${f.suffix}-sesli`}
          component={VoicedEpisode}
          durationInFrames={episode2Frames(ep)}
          fps={FPS}
          width={f.width}
          height={f.height}
          defaultProps={{episode: ep, chrome: true}}
        />
      ));
    })}
  </>
);
registerRoot(Root);
