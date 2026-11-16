// Sezon 2 · Bölüm 4 — YER TUTUCU. Kaynak öneri: SEZON2-ONERILER.md → S2-B03.
// Senaryo yazılmadı; yazım rehberi: README-SCHEMA.md. Öneri dosyasındaki "doğrulanmalı" maddeleri Gürkan Bey onaylamadan
// hiçbir teknik ifade, yönetmelik adı, tarih ya da sayı bu dosyaya girmez. Her olgusal cümle `sources` listesine eklenir.
import type {Episode2} from '../../types';

export const s2b04: Episode2 = {
  id: 'S2B04-Duvarda-Catlak',
  number: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Duvarımda çatlak var: binam riskli mi?',
  status: 'taslak',
  scenes: [
    {
      type: 'set-dialog',
      set: {id: 'livingRoom'},
      cast: {elif: {spot: 'elifWall', expr: 'happy'}, nermin: {spot: 'nerminWall', expr: 'worried'}},
      lines: [{by: 'elif', text: 'Bu bölümün senaryosu henüz yazılmadı.'}],
    },
    {type: 'cta', title: 'Yakında', lines: []},
  ],
  caption: '',
  hashtags: [],
  sources: [],
};
