// Seslendirme: ElevenLabs ile üretilen satır sesleri (public/audio/s1/manifest.json).
// Her satırın süresi ses dosyasının gerçek süresine göre ayarlanır; alt yazı + dudak senkronu sesle aynı anda biter.
import manifest1 from '../../public/audio/s1/manifest.json';
import manifest2 from '../../public/audio/s2/manifest.json';
import manifest3 from '../../public/audio/s3/manifest.json';
import manifest4 from '../../public/audio/s4/manifest.json';
import type {Episode2} from '../types';

type Entry = {by: string; text: string; file: string; sec: number};
const MAN = {...(manifest1 as Record<string, Entry[]>), ...(manifest2 as Record<string, Entry[]>), ...(manifest3 as Record<string, Entry[]>), ...(manifest4 as Record<string, Entry[]>)};
export const VOICE_TAIL = 0.2; // ses bittikten sonra küçük nefes payı (sn)

export const withVoice = (ep: Episode2): Episode2 => {
  const list = MAN[ep.id] ?? [];
  const find = (by: string, text: string) => list.find((e) => e.by === by && e.text === text);
  return {
    ...ep,
    scenes: ep.scenes.map((sc) => {
      const s = sc as {lines?: {by: string; text: string; dur?: number}[]};
      if (!s.lines) return sc;
      return {
        ...sc,
        lines: s.lines.map((l) => {
          const v = find(l.by, l.text);
          return v ? {...l, dur: Math.round((v.sec + VOICE_TAIL) * 100) / 100, audio: v.file} : l;
        }),
      } as typeof sc;
    }),
  };
};

export const hasVoice = (ep: Episode2) => (MAN[ep.id] ?? []).length > 0;
