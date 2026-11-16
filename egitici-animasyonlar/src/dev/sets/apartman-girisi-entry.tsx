// Apartman girişi seti için ayrı Remotion girişi (yalnızca geliştirme kompozisyonları).
// npx remotion still src/dev/sets/apartman-girisi-entry.tsx EntranceSheet ../tasarim/sahne_gorselleri/1_apartman-girisi_sayfa.png --frame=20 --scale=0.5
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {EntranceHero, EntranceHero9x16, EntranceSheet, SHEET_H, SHEET_W} from './EntranceSheet';

const EntranceRoot: React.FC = () => (
  <>
    <Composition id="EntranceSheet" component={EntranceSheet} durationInFrames={60} fps={30} width={SHEET_W} height={SHEET_H} />
    <Composition id="EntranceHero" component={EntranceHero} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="EntranceHero9x16" component={EntranceHero9x16} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(EntranceRoot);
