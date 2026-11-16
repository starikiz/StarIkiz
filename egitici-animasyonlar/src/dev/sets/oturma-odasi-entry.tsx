// Oturma odası seti için ayrı Remotion girişi (yalnızca geliştirme kompozisyonları).
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {LivingRoomHero, LivingRoomHero9x16, LivingRoomSheet} from './LivingRoomSheet';

const LivingRoomRoot: React.FC = () => (
  <>
    <Composition id="LivingRoomSheet" component={LivingRoomSheet} durationInFrames={60} fps={30} width={3600} height={2800} />
    <Composition id="LivingRoomHero" component={LivingRoomHero} durationInFrames={90} fps={30} width={1920} height={1080} />
    <Composition id="LivingRoomHero9x16" component={LivingRoomHero9x16} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(LivingRoomRoot);
