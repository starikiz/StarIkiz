// Stari Konsept 2 ("İ figürü + A") — ayrı giriş (yalnızca Stari ajanı düzenler).
// npx remotion still src/dev/stari-concepts/i-person-entry.tsx Concept out.png --frame=20
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {IPersonConcept} from './i-person';

const Root: React.FC = () => (
  <Composition id="Concept" component={IPersonConcept} durationInFrames={90} fps={30} width={1600} height={1000} />
);
registerRoot(Root);
