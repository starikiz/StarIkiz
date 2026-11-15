// QC: «A Çatı» parça dikişleri (yalnızca Stari ajanı). Büyük ölçekte, parçalar renkli.
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {EMO, StariARoof} from './a-roof';

const Dbg: React.FC = () => {
  const f = useCurrentFrame();
  const keys = ['urkme', 'mutluluk', 'uzuntu'] as const;
  return (
    <AbsoluteFill style={{backgroundColor: '#0E1B2C'}}>
      <svg width={1800} height={1000}>
        {keys.map((k, i) => (
          <g key={k}>
            <StariARoof uid={`d${i}`} x={300 + i * 600} y={460} height={380} emo={{...EMO[k], jitter: 0, marks: undefined}} frame={f} seed={1} debug />
            <StariARoof uid={`n${i}`} x={300 + i * 600} y={940} height={380} emo={{...EMO[k], jitter: 0, marks: undefined}} frame={f} seed={1} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
const R: React.FC = () => <Composition id="Dbg" component={Dbg} durationInFrames={30} fps={30} width={1800} height={1000} />;
registerRoot(R);
