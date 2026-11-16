// Sezon 2 · Bölüm 2 — YER TUTUCU. Kaynak öneri: SEZON2-ONERILER.md → S2-B02.
// Senaryo yazılmadı; yazım rehberi: README-SCHEMA.md. Öneri dosyasındaki "doğrulanmalı" maddeleri Gürkan Bey onaylamadan
// hiçbir teknik ifade, yönetmelik adı, tarih ya da sayı bu dosyaya girmez. Her olgusal cümle `sources` listesine eklenir.
import type {Episode2} from '../../types';

export const s2b02: Episode2 = {
  id: 'S2B02-eDevlet-Kayit-Yoksa',
  number: 2,
  series: 'Yapı Güvenliği 101',
  topic: "e-Devlet'te kayıt yoksa binam sağlam mı?",
  status: 'taslak',
  scenes: [
    {
      type: 'set-dialog',
      set: {id: 'entrance'},
      cast: {hasan: {spot: {v: 'hasanV', h: 'hasan'}, expr: 'neutral'}, elif: {spot: {v: 'nerminV', h: 'nermin'}, expr: 'happy'}},
      lines: [{by: 'elif', text: 'Bu bölümün senaryosu henüz yazılmadı.'}],
    },
    {type: 'cta', title: 'Yakında', lines: []},
  ],
  caption: '',
  hashtags: [],
  sources: [],
};
