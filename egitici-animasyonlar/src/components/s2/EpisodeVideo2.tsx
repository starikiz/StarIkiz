// Sezon 1 — bölüm oynatıcı: sahneleri sıraya dizer (çapraz geçiş / kararma / kesme), üst bant, TASLAK filigranı, film katmanı.
// Aynı bölüm iki composition olarak kaydedilir: <id>-dikey (1080×1920) ve <id>-yatay (1920×1080).
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../../theme';
import type {Episode2} from '../../types';
import {ensureFonts} from '../fonts';
import {Chrome2, DraftMark, FilmLayer} from './overlays';
import {DIP_FRAMES, planEpisode} from './plan';
import {SceneView2} from './scenes';

ensureFonts();

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Wrap: React.FC<{frames: number; fadeIn: number; dipIn: boolean; dipOut: boolean; children: React.ReactNode}> = ({frames, fadeIn, dipIn, dipOut, children}) => {
  const f = useCurrentFrame();
  let o = 1;
  if (fadeIn > 0) o = Math.min(o, interpolate(f, [0, fadeIn], [0, 1], cl));
  if (dipIn) o = Math.min(o, interpolate(f, [0, DIP_FRAMES], [0, 1], cl));
  if (dipOut) o = Math.min(o, interpolate(f, [frames - DIP_FRAMES, frames], [1, 0], cl));
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const EpisodeVideo2: React.FC<{episode: Episode2; chrome?: boolean}> = ({episode, chrome = true}) => {
  const {items} = useMemo(() => planEpisode(episode), [episode]);
  return (
    <AbsoluteFill style={{backgroundColor: theme.bg}}>
      {items.map((it, i) => {
        const next = items[i + 1];
        return (
          <Sequence key={i} from={it.from} durationInFrames={it.plan.frames} name={`${i + 1}. ${it.scene.type}`}>
            <Wrap frames={it.plan.frames} fadeIn={it.overlapIn} dipIn={i > 0 && it.scene.transition === 'dip'} dipOut={!!next && next.scene.transition === 'dip'}>
              <SceneView2 scene={it.scene} plan={it.plan} />
            </Wrap>
          </Sequence>
        );
      })}
      {chrome && <Chrome2 series={episode.series} number={episode.number} topic={episode.topic} season={episode.season} />}
      {episode.status !== 'onaylandı' && <DraftMark />}
      <FilmLayer />
    </AbsoluteFill>
  );
};
