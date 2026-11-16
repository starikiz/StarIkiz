// Bina cephesi / sokak seti için ayrı giriş: yalnızca geliştirme kompozisyonlarını kaydeder.
// npx remotion still src/dev/sets/bina-cephesi-entry.tsx StreetSheet ../tasarim/sahne_gorselleri/2_bina-cephesi_sayfa.png --frame=20 --scale=0.5
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SHEET_H, SHEET_W, StreetHero, StreetHero9x16, StreetSheet} from './StreetSheet';

const StreetRoot: React.FC = () => (
  <>
    <Composition id="StreetSheet" component={StreetSheet} durationInFrames={60} fps={30} width={SHEET_W} height={SHEET_H} />
    <Composition id="StreetHero" component={StreetHero} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{time: 'day' as const}} />
    <Composition id="StreetHero9x16" component={StreetHero9x16} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{time: 'day' as const}} />
  </>
);

registerRoot(StreetRoot);
