// Elif'in ofisi — ayrı giriş: yalnızca bu setin geliştirme kompozisyonlarını kaydeder.
// npx remotion still src/dev/sets/elif-ofis-entry.tsx OfficeSheet ../tasarim/sahne_gorselleri/3_elif-ofis_sayfa.png --frame=20 --scale=0.5
// npx remotion still src/dev/sets/elif-ofis-entry.tsx OfficeHero ../tasarim/sahne_gorselleri/3_elif-ofis.png --frame=20 --scale=1
// npx remotion still src/dev/sets/elif-ofis-entry.tsx OfficeHero9x16 ../tasarim/sahne_gorselleri/3_elif-ofis_dikey.png --frame=20 --scale=1
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {OfficeHero, OfficeHero9x16, OfficeSheet, SHEET_H, SHEET_W} from './OfficeSheet';

const OfficeRoot: React.FC = () => (
  <>
    <Composition id="OfficeSheet" component={OfficeSheet} durationInFrames={60} fps={30} width={SHEET_W} height={SHEET_H} />
    <Composition id="OfficeHero" component={OfficeHero} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="OfficeHero9x16" component={OfficeHero9x16} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(OfficeRoot);
