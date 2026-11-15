// Hasan Bey için ayrı giriş: yalnızca geliştirme kompozisyonlarını kaydeder.
// npx remotion still src/dev/hasan-entry.tsx HasanSheet ../tasarim/karakter_gorselleri/3_hasan_sayfa.png --frame=20 --scale=0.5
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {HasanHero, HasanIdle, HasanSheet, SHEET_H, SHEET_W} from './HasanSheet';

const HasanRoot: React.FC = () => (
  <>
    <Composition id="HasanSheet" component={HasanSheet} durationInFrames={60} fps={30} width={SHEET_W} height={SHEET_H} defaultProps={{showAnchors: false}} />
    <Composition id="HasanHero" component={HasanHero} durationInFrames={60} fps={30} width={1080} height={1350} defaultProps={{expr: 'happy' as const, seed: 7, caption: true}} />
    <Composition id="HasanIdle" component={HasanIdle} durationInFrames={90} fps={30} width={1080} height={1350} />
  </>
);

registerRoot(HasanRoot);
