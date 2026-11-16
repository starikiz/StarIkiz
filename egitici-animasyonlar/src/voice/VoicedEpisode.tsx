// Sesli bölüm: EpisodeVideo2 + her satırın sesini kendi başlangıç karesinde çalar.
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {EpisodeVideo2} from '../components/s2/EpisodeVideo2';
import {planEpisode} from '../components/s2/plan';
import type {Episode2} from '../types';

export const VoicedEpisode: React.FC<{episode: Episode2; chrome?: boolean}> = ({episode, chrome = true}) => {
  const cues = useMemo(() => {
    const {items} = planEpisode(episode);
    return items.flatMap((it) =>
      it.plan.lines
        .filter((l) => (l as {audio?: string}).audio)
        .map((l) => ({from: it.from + l.start, src: (l as {audio?: string}).audio as string})),
    );
  }, [episode]);
  return (
    <AbsoluteFill>
      <EpisodeVideo2 episode={episode} chrome={chrome} />
      {cues.map((c, i) => (
        <Sequence key={i} from={c.from} name={`ses ${i + 1}`}>
          <Audio src={staticFile(c.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
