// Bodrum / otopark seti — ayrı giriş: yalnızca bu setin geliştirme kompozisyonlarını kaydeder.
// npx remotion still src/dev/sets/bodrum-otopark-entry.tsx BasementSheet ../tasarim/sahne_gorselleri/4_bodrum-otopark_sayfa.png --frame=20 --scale=0.5
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BasementHero, BasementHero9x16, BasementSheet, SHEET_H, SHEET_W} from './BasementSheet';

const BasementRoot: React.FC = () => (
  <>
    <Composition id="BasementSheet" component={BasementSheet} durationInFrames={60} fps={30} width={SHEET_W} height={SHEET_H} />
    <Composition id="BasementHero" component={BasementHero} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="BasementHero9x16" component={BasementHero9x16} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(BasementRoot);
