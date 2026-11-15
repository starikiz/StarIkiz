// Stari geliştirme girişi (yalnızca Stari ajanı düzenler).
// npx remotion still src/dev/stari-entry.tsx StariLogoTrace out/stari-logo-trace.png
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {LogoTrace} from './stari-concepts/LogoTrace';
import {LOGO_VIEWBOX} from '../characters/stari/logoPaths';

const StariRoot: React.FC = () => (
  <>
    <Composition id="StariLogoTrace" component={LogoTrace} durationInFrames={1} fps={30}
      width={LOGO_VIEWBOX.srcW} height={LOGO_VIEWBOX.srcH} defaultProps={{mode: 'color' as const}} />
    <Composition id="StariLogoMask" component={LogoTrace} durationInFrames={1} fps={30}
      width={LOGO_VIEWBOX.srcW} height={LOGO_VIEWBOX.srcH} defaultProps={{mode: 'mask' as const}} />
  </>
);
registerRoot(StariRoot);
