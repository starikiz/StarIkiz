// Elif'e özel giriş: yalnızca geliştirme kompozisyonlarını kaydeder.
// npx remotion still src/dev/elif-entry.tsx ElifSheet ../tasarim/karakter_gorselleri/1_elif_sayfa.png --frame=20 --scale=0.5
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ElifHero, ElifIdle, ElifSheet} from './ElifSheet';

const ElifRoot: React.FC = () => (
  <>
    <Composition id="ElifSheet" component={ElifSheet} durationInFrames={60} fps={30} width={3600} height={4400} />
    <Composition id="ElifHero" component={ElifHero} durationInFrames={60} fps={30} width={1080} height={1350} />
    <Composition id="ElifIdle" component={ElifIdle} durationInFrames={90} fps={30} width={1080} height={1350} />
  </>
);

registerRoot(ElifRoot);
