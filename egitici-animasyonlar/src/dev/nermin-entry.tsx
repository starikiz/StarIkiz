// Nermin Teyze için ayrı Remotion girişi (yalnızca geliştirme kompozisyonları).
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {NerminHero, NerminIdle, NerminSheet} from './NerminSheet';

const NerminRoot: React.FC = () => (
  <>
    <Composition id="NerminSheet" component={NerminSheet} durationInFrames={30} fps={30} width={3600} height={3300} />
    <Composition id="NerminHero" component={NerminHero} durationInFrames={30} fps={30} width={1080} height={1350} />
    <Composition id="NerminIdle" component={NerminIdle} durationInFrames={90} fps={30} width={1080} height={1350} />
  </>
);

registerRoot(NerminRoot);
