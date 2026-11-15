// Stari Konsept 1 «A Çatı» giriş noktası (yalnızca Stari ajanı düzenler).
// npx remotion still src/dev/stari-concepts/a-roof-entry.tsx Concept out.png --frame=20
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ARoofConcept} from './a-roof';

const ARoofRoot: React.FC = () => (
  <Composition id="Concept" component={ARoofConcept} durationInFrames={60} fps={30} width={1600} height={1000} />
);
registerRoot(ARoofRoot);
