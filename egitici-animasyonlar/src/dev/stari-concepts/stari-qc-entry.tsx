// QC: üretim Stari'sinin büyük ölçekli eklem/pencere kontrolü (yalnızca Stari ajanı).
import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {Stari, StariProps} from '../../characters/Stari';

const CASES: Partial<StariProps>[] = [
  {emotion: {spread: 14, idle: 0, hop: 0, lift: 0, sway: 0, jitter: 0, mark: 'none'}},
  {emotion: {spread: -9, idle: 0, hop: 0, lift: 0, sway: 0, jitter: 0, mark: 'none'}},
  {emotion: {spread: 0, curl: 12, idle: 0, sway: 0, jitter: 0, mark: 'none'}},
  {emotion: {spread: 0, curl: -12, idle: 0, sway: 0, jitter: 0, mark: 'none'}},
  {emotion: {spread: 10, spreadBias: 8, idle: 0, sway: 0, jitter: 0, mark: 'none'}},
  {expr: 'surprised', emotion: {jitter: 0}},
];

const Q: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#0E1B2C'}}>
    <svg width={2400} height={1400}>
      {CASES.map((c, i) => (
        <Stari key={i} x={400 + (i % 3) * 800} y={620 + Math.floor(i / 3) * 700} pose="stand" scale={1.45} seed={1} {...c} />
      ))}
    </svg>
  </AbsoluteFill>
);
const RootQ: React.FC = () => <Composition id="Q" component={Q} durationInFrames={30} fps={30} width={2400} height={1400} />;
registerRoot(RootQ);
