// Sezon 2 · Bölüm 1 — YER TUTUCU. Kaynak öneri: SEZON2-ONERILER.md → S2-B01.
// Senaryo yazılmadı; yazım rehberi: README-SCHEMA.md. Öneri dosyasındaki "doğrulanmalı" maddeleri Gürkan Bey onaylamadan
// hiçbir teknik ifade, yönetmelik adı, tarih ya da sayı bu dosyaya girmez. Her olgusal cümle `sources` listesine eklenir.
import type {Episode2} from '../../types';

export const s2b01: Episode2 = {
  id: 'S2B01-Az-Hasarli-Riskli-Mi',
  number: 1,
  series: 'Yapı Güvenliği 101',
  topic: '"Az hasarlı" dendi: binam riskli değil mi?',
  status: 'taslak',
  scenes: [
    {
      type: 'set-dialog',
      set: {id: 'livingRoom'},
      cast: {nermin: {spot: 'nerminSofa', sofa: true, flip: true, expr: 'thinking'}, elif: {spot: 'elifCenter', expr: 'happy'}},
      lines: [{by: 'elif', text: 'Bu bölümün senaryosu henüz yazılmadı.'}],
    },
    {type: 'cta', title: 'Yakında', lines: []},
  ],
  caption: '',
  hashtags: [],
  sources: [],
};
