// Stari geliştirme girişi (yalnızca Stari ajanı düzenler).
// npx remotion still src/dev/stari-entry.tsx StariSheet ../tasarim/karakter_gorselleri/4_stari_sayfa.png --frame=20 --scale=0.5
// npx remotion still src/dev/stari-entry.tsx StariHero ../tasarim/karakter_gorselleri/4_stari.png --frame=20 --scale=1
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {LogoTrace} from './stari-concepts/LogoTrace';
import {LOGO_VIEWBOX} from '../characters/stari/logoPaths';
import {SHEET_H, SHEET_W, StariHero, StariIdle, StariSheet} from './StariSheet';

const StariRoot: React.FC = () => (
  <>
    <Composition id="StariSheet" component={StariSheet} durationInFrames={60} fps={30} width={SHEET_W} height={SHEET_H} defaultProps={{showAnchors: true}} />
    <Composition id="StariHero" component={StariHero} durationInFrames={60} fps={30} width={1080} height={1350} defaultProps={{expr: 'happy' as const, seed: 1.14, caption: true, scale: 1.75}} />
    <Composition id="StariIdle" component={StariIdle} durationInFrames={120} fps={30} width={1080} height={1350} />
    <Composition id="StariLogoTrace" component={LogoTrace} durationInFrames={1} fps={30}
      width={LOGO_VIEWBOX.srcW} height={LOGO_VIEWBOX.srcH} defaultProps={{mode: 'color' as const}} />
    <Composition id="StariLogoMask" component={LogoTrace} durationInFrames={1} fps={30}
      width={LOGO_VIEWBOX.srcW} height={LOGO_VIEWBOX.srcH} defaultProps={{mode: 'mask' as const}} />
  </>
);
registerRoot(StariRoot);
