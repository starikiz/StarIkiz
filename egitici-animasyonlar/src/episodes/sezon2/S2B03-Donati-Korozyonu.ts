// Sezon 2 · Bölüm 3 — YER TUTUCU. Kaynak öneri: SEZON2-ONERILER.md → B08.
// Senaryo yazılmadı; yazım rehberi: README-SCHEMA.md. Öneri dosyasındaki "doğrulanmalı" maddeleri Gürkan Bey onaylamadan
// hiçbir teknik ifade, yönetmelik adı, tarih ya da sayı bu dosyaya girmez. Her olgusal cümle `sources` listesine eklenir.
import type {Episode2} from '../../types';

export const s2b03: Episode2 = {
  id: 'S2B03-Donati-Korozyonu',
  number: 3,
  series: 'Yapı Güvenliği 101',
  topic: 'Donatı korozyonu ne anlatır?',
  status: 'taslak',
  scenes: [
    {
      type: 'set-dialog',
      set: {id: 'basement'},
      cast: {elif: {spot: 'elifInspect', expr: 'neutral'}, hasan: {spot: 'hasan', expr: 'thinking'}},
      lines: [{by: 'elif', text: 'Bu bölümün senaryosu henüz yazılmadı.'}],
    },
    {type: 'cta', title: 'Yakında', lines: []},
  ],
  caption: '',
  hashtags: [],
  sources: [],
};
