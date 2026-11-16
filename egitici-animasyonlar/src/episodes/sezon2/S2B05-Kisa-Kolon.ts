// Sezon 2 · Bölüm 5 — YER TUTUCU. Kaynak öneri: SEZON2-ONERILER.md → B07.
// Senaryo yazılmadı; yazım rehberi: README-SCHEMA.md. Öneri dosyasındaki "doğrulanmalı" maddeleri Gürkan Bey onaylamadan
// hiçbir teknik ifade, yönetmelik adı, tarih ya da sayı bu dosyaya girmez. Her olgusal cümle `sources` listesine eklenir.
import type {Episode2} from '../../types';

export const s2b05: Episode2 = {
  id: 'S2B05-Kisa-Kolon',
  number: 5,
  series: 'Yapı Güvenliği 101',
  topic: 'Kısa kolon nedir?',
  status: 'taslak',
  scenes: [
    {
      type: 'set-dialog',
      set: {id: 'street'},
      cast: {elif: {spot: {v: 'elifDikey', h: 'elif'}, expr: 'happy'}, hasan: {spot: {v: 'hasanDikey', h: 'hasan'}, expr: 'neutral'}},
      lines: [{by: 'elif', text: 'Bu bölümün senaryosu henüz yazılmadı.'}],
    },
    {type: 'cta', title: 'Yakında', lines: []},
  ],
  caption: '',
  hashtags: [],
  sources: [],
};
