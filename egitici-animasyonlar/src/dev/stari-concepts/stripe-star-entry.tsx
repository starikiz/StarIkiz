// Stari Konsept 3 «Şerit Yıldız» giriş noktası (yalnızca Stari ajanı düzenler).
// npx remotion still src/dev/stari-concepts/stripe-star-entry.tsx Concept out.png --frame=20
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {StripeStarConcept, StripeStarVariants} from './stripe-star';

const StripeStarRoot: React.FC = () => (
  <>
    <Composition id="Concept" component={StripeStarConcept} durationInFrames={60} fps={30} width={1600} height={1000} />
    <Composition id="Variants" component={StripeStarVariants} durationInFrames={60} fps={30} width={1600} height={1000} />
  </>
);
registerRoot(StripeStarRoot);
