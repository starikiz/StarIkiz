// Sezon 2 · Bölüm 4 — "Duvarımda çatlak var: binam riskli mi?" (öneri: SEZON2-ONERILER.md → S2-B03)
// Tek mesaj: Çatlağın ne anlama geldiği, nerede olduğuna bağlıdır (sıva / dolgu duvar mı, taşıyıcı eleman mı?).
// Bu ayrımı mühendis yerinde, gerekirse sıvanın altına bakarak yapar.
//
// Kaynak kısaltmaları (tam künye `sources` listesinde):
//   [ARSLAN]  H. M. Arslan, "Deprem Sonrası Hasar Tespit Yöntemlerinin İrdelenmesi", Ç.Ü. Müh. Fak. Dergisi 40(2), 403–414, 2025.
//             DOI 10.21605/cukurovaumfd.1638473 — taşıyıcı sistem elemanları listesi (s. 404); çatlak bu elemanlardaysa
//             "taşıyıcı eleman hasarı" (s. 404); uzman önce elemanın duvar mı betonarme mi olduğunu belirler, kolondaki
//             çatlağın ince sıva → kalın sıva → betona ulaşıp ulaşmadığını yerinde, sıvayı dikkatle açarak kontrol eder (s. 407);
//             AFAD Hasar Tespit Genelgesi'nden alıntı: hasar tespiti "gözlemsel olarak değerlendirilip derecelendirilmesi"dir (s. 406).
//   [BAYRAK]  O. F. Bayrak, M. M. Erdem, M. Bikçe, E. Emsen, "Dolgu Duvarların Düzlem İçi ve Düzlem Dışı Davranışına Esnek Derzli
//             Bağlantı Elemanının Etkisi", OKÜ Fen Bil. Enst. Dergisi 3(1), 24–28, 2020 — dolgu duvarlar betonarme çerçevede
//             alanı bölümlere ayırmak için kullanılır, analizde genellikle taşıyıcı olarak dikkate alınmaz, ama çerçeve davranışını etkiler.
//   [FİRMA]   Star İkiz uygulama tutumu (Gürkan Bey onayı gerekir).
// Bilerek KULLANILMAYANLAR: milimetre eşikleri (DASK-HTM 2020 çatlak genişliği sınıfları [ARSLAN s. 410'da] var ama vatandaşa
// ölçü verip "kendin ölç" mesajı vermemek için), "sıva çatlakları çoğu zaman zararsızdır" genellemesi (yalnız haber kaynağı bulundu),
// çapraz çatlağın ne anlama geldiğine dair hüküm (birincil kaynak bulunamadı — yalnız "yerinde inceleriz" denir).
import type {Episode2} from '../../types';

export const s2b04: Episode2 = {
  id: 'S2B04-Duvarda-Catlak',
  number: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Duvarımda çatlak var: binam riskli mi?',
  status: 'taslak',
  scenes: [
    // ── 1) KANCA · oturma odası, gündüz ─────────────────────────────────────────────────────────────
    // Nermin duvardaki ince çatlağı gösterir; Elif yürüyerek gelir. Kamera geniş → ikili, çatlak L1'de belirginleşir.
    // İddialar: "Her çatlak aynı anlama gelmez. Önce nerede olduğuna bakalım." → [ARSLAN s. 404, 407]: çatlağın sınıfı
    //   hangi elemanda olduğuna göre değişir; inceleme önce elemanın duvar mı betonarme mi olduğunu belirler.
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 0.35}},
      lead: 0.3,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          flip: false, // önce çatlağa döner ve onu gösterir…
          expr: 'worried',
          arms: 'point',
          look: {x: 1300, y: 1000},
          keys: [
            {at: 'L1+1.7', flip: true, arms: 'explain', look: 'elif'}, // …"Binamız riskli mi?" derken Elif'e döner
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L2+1.2', expr: 'thinking', exprDur: 14},
          ],
        },
        elif: {
          spot: 'elifWall',
          enter: {from: 'left', at: 0, dur: 1.8},
          expr: 'neutral',
          arms: 'rest',
          keys: [{at: 'L2+1.4', arms: 'point', look: {x: 1250, y: 1000}}],
        },
      },
      camera: [
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.3, frame: 'twoShotWall', move: 'slow', dur: 3},
      ],
      setKeys: [{at: 0.4, crack: 1, dur: 2.2}],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, bakın: duvarda çatlak var. Binamız riskli mi?', bubble: 'Riskli mi?', to: 'elif'},
        {by: 'elif', text: 'Her çatlak aynı anlama gelmez. Önce nerede olduğuna bakalım.', expr: 'happy', arms: 'explain'},
      ],
      tail: 0.4,
    },

    // ── 2) YAKIN BAKIŞ + KESİT · sıva açılır, kolon / kiriş / tuğla dolgu görünür ─────────────────────
    // Kamera kılcal çatlağa yaklaşır; etiket yalnız çizimde görüneni adlandırır. "Sıvanın altına" bakınca (wallCutaway)
    // kolon, kiriş ve tuğla dolgu görünür; Nermin şaşırır, sonra anlar.
    // İddialar:
    //   "Bu ince çizgi, duvarın kolonla birleştiği yerde." → çizimin betimlemesi (LivingRoom: hairline-plaster = duvar–kolon/kiriş derzi).
    //   "Bu tuğla duvar dolgu duvar; kolonla kirişin arasını doldurur." → [BAYRAK s. 24] (dolgu duvarın tanımı/işlevi).
    //   "Binayı taşıyanlar ise kolon, kiriş ve perdedir." → [ARSLAN s. 404] (taşıyıcı sistem: döşeme, kiriş, merdiven, kolon, perde, temel;
    //     bölümde yalnız üçü sayılır, liste "taşıyanlar arasında" anlamında eksiksiz değildir) + [BAYRAK s. 24] (dolgu duvar analizde
    //     genellikle taşıyıcı sayılmaz). "Dolgu duvar önemsizdir" denmez: [BAYRAK] çerçeve davranışını etkilediğini de söyler.
    {
      type: 'set-dialog',
      transition: 'cut',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 1}},
      lead: 0.6,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          flip: true,
          expr: 'thinking',
          arms: 'clasp',
          look: {x: 1250, y: 900},
          keys: [
            {at: 'L2+0.5', expr: 'surprised', exprDur: 10, arms: 'hands-mouth'},
            {at: 'L3-0.3', expr: 'thinking', arms: 'clasp', exprDur: 14},
            {at: 'L4+0.6', expr: 'happy', exprDur: 16},
          ],
        },
        elif: {
          spot: 'elifWall',
          expr: 'happy',
          arms: 'point',
          look: {x: 1250, y: 1000},
          keys: [
            {at: 'L2.end', arms: 'explain', look: 'nermin'},
            {at: 'L3', arms: 'point', look: {x: 1100, y: 1000}},
            {at: 'L4', arms: 'explain', look: 'nermin'},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'twoShotWall', move: 'cut'},
        // kılcal çatlağa yaklaş (yatayda hazır 'hairlineClose' Nermin'in başını keser → serbest kadraj)
        {at: 0.15, frame: {v: {x: 1290, y: 1000, zoom: 2.2}, h: {x: 1250, y: 1050, zoom: 1.5}}, move: 'ease', dur: 1.3},
        // kesit: kiriş + kolon + tuğla dolgu ve iki karakterin tepkisi aynı kadrajda
        {at: 'L2+0.2', frame: {v: {x: 1150, y: 1000, zoom: 1.75}, h: {x: 1100, y: 1080, zoom: 1.3}}, move: 'ease', dur: 1.4},
        {at: 'L4-0.2', frame: 'twoShotWall', move: 'ease', dur: 1.2},
      ],
      setKeys: [{at: 'L2+0.4', wallCutaway: 1, dur: 1.6}],
      callouts: [
        {at: 'L1+0.6', until: 'L2+0.3', anchor: 'hairline', text: 'duvar–kolon birleşimi'},
        {at: 'L2+2.0', until: 'L4-0.2', anchor: 'column', text: 'kolon', side: 'right'},
        {at: 'L2+2.4', until: 'L4-0.2', anchor: {x: 950, y: 735}, text: 'kiriş', side: 'left', pos: 'below'},
        {at: 'L3+0.3', until: 'L4-0.2', anchor: {x: 1000, y: 920}, text: 'tuğla dolgu', side: 'left', pos: 'below'},
      ],
      lines: [
        {by: 'elif', text: 'Bu ince çizgi, duvarın kolonla birleştiği yerde.'},
        {by: 'elif', text: 'Sıvanın altına bir bakalım.', expr: 'happy'},
        {by: 'elif', text: 'Bu tuğla duvar dolgu duvar; kolonla kirişin arasını doldurur.', pause: 0.3, dur: 4.2},
        {by: 'elif', text: 'Binayı taşıyanlar ise kolon, kiriş ve perdedir.'},
      ],
      tail: 0.5,
    },

    // ── 3) KARŞILAŞTIRMA · köşeden çapraz inen çatlak ──────────────────────────────────────────────
    // Aynı duvar, bu kez kolon–kiriş köşesinden çapraz inen çatlak. Nermin sorar; Elif hüküm vermez, yerinde incelemeyi anlatır.
    // İddialar:
    //   "O zaman kolonu ve kirişi de yerinde inceleriz." → [FİRMA] (uygulama tutumu; Gürkan Bey onayı).
    //   "Sıvada mı kaldı, betona mı ulaştı? Bunu yerinde inceleme gösterir." → [ARSLAN s. 407] (uzman, kolondaki çatlağın
    //     ince sıva → kalın sıva → betona ulaşıp ulaşmadığını sıvayı dikkatle açarak yerinde kontrol eder).
    {
      type: 'set-dialog',
      transition: 'fade',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'diagonal-structural', crack: 0}},
      lead: 0.5,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          flip: true,
          expr: 'thinking',
          arms: 'explain',
          keys: [
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L3+0.8', expr: 'happy', exprDur: 16},
          ],
        },
        elif: {
          spot: 'elifWall',
          expr: 'neutral',
          arms: 'rest',
          keys: [
            {at: 'L1.end-0.2', arms: 'point', look: {x: 1100, y: 1000}},
            {at: 'L2.end', arms: 'explain', look: 'nermin'},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'twoShotWall', move: 'cut'},
        {at: 'L1.end-0.3', frame: {v: 'crackClose', h: {x: 1050, y: 1050, zoom: 1.4}}, move: 'ease', dur: 1.3},
        {at: 'L3', frame: 'twoShotWall', move: 'slow', dur: 2.6},
      ],
      setKeys: [{at: 'L1+0.4', crack: 1, dur: 2.2}],
      callouts: [{at: 'L2+0.6', until: 'L3', anchor: 'crackMid', text: 'köşeden çapraz', side: 'left'}],
      lines: [
        {by: 'nermin', text: 'Peki köşeden çapraz inen bir çatlak olsaydı?', bubble: 'Ya çapraz olsa?'},
        {by: 'elif', text: 'O zaman kolonu ve kirişi de yerinde inceleriz.', expr: 'thinking'},
        {by: 'elif', text: 'Sıvada mı kaldı, betona mı ulaştı? Bunu yerinde inceleme gösterir.', expr: 'happy'},
      ],
      tail: 0.5,
    },

    // ── 4) TEPKİ · Nermin rahatlar ──────────────────────────────────────────────────────────────────
    // İddia yok (Nermin'in özeti, bölümün tek mesajının tekrarı: [ARSLAN s. 404, 407]).
    {
      type: 'set-dialog',
      transition: 'cut',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 1}},
      lead: 0.3,
      cast: {
        nermin: {spot: {v: 'nerminWallNear', h: 'nerminWall'}, flip: true, expr: 'happy', arms: 'clasp'},
        elif: {spot: 'elifWall', expr: 'happy', arms: 'rest', keys: [{at: 'L1.end', headTilt: 4, dur: 0.5}]},
      },
      camera: [
        {at: 0, frame: {v: 'twoShotWall', h: {x: 1000, y: 1330, zoom: 1.15}}, move: 'cut'},
        {at: 0.1, frame: {v: 'wide', h: 'twoShotWall'}, move: 'slow', dur: 3},
      ],
      lines: [{by: 'nermin', text: 'Demek önce nerede olduğuna bakmak lazım.', arms: 'explain'}],
      tail: 0.6,
    },

    // ── 5) KAPANIŞ ─────────────────────────────────────────────────────────────────────────────────
    // Firma beyanı → [FİRMA].
    {type: 'cta', transition: 'dip', title: 'Çatlağı birlikte değerlendirelim.', lines: [{by: 'elif', text: 'Çatlağı birlikte değerlendirelim.'}]},
  ],
  caption:
    'Duvarınızda bir çatlak mı fark ettiniz? Her çatlak aynı anlama gelmez: önemli olan, çatlağın nerede olduğu. ' +
    'Sıvada ya da dolgu duvarda mı, yoksa kolon, kiriş, perde gibi taşıyıcı bir elemanda mı? ' +
    'Bu ayrımı bir inşaat mühendisi yerinde, gerekirse sıvanın altına bakarak yapar. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#Çatlak', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Her çatlak aynı anlama gelmez; önce çatlağın nerede (duvarda mı, kolon/kiriş/perde gibi taşıyıcı elemanda mı) olduğuna bakılır.',
      source:
        'H. M. Arslan, "Deprem Sonrası Hasar Tespit Yöntemlerinin İrdelenmesi", Ç.Ü. Müh. Fak. Dergisi 40(2):403–414, 2025, ' +
        'DOI 10.21605/cukurovaumfd.1638473, s. 404 (taşıyıcı elemandaki çatlak "taşıyıcı eleman hasarı" sınıfı) ve s. 407 ' +
        '(inceleme önce elemanın duvar mı betonarme mi olduğunu belirler). https://cukurovaumfd.cu.edu.tr/storage/40-2/13.pdf',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Tuğla dolgu duvar, kolonla kirişin arasını doldurur (alanı bölümlere ayırır); analizde genellikle taşıyıcı eleman olarak dikkate alınmaz.',
      source:
        'O. F. Bayrak, M. M. Erdem, M. Bikçe, E. Emsen, "Dolgu Duvarların Düzlem İçi ve Düzlem Dışı Davranışına Esnek Derzli Bağlantı ' +
        'Elemanının Etkisi", OKÜ Fen Bil. Enst. Dergisi 3(1):24–28, 2020, s. 24 (Giriş). https://dergipark.org.tr/en/download/article-file/1152096 ' +
        '— Not: aynı kaynak dolgu duvarın çerçeve davranışını etkilediğini de belirtir; bölüm dolgu duvarı "önemsiz" diye sunmaz.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Binayı taşıyanlar kolon, kiriş ve perdedir (taşıyıcı sistemin elemanları arasında; döşeme, merdiven ve temel de taşıyıcıdır).',
      source: 'Arslan 2025 (yukarıdaki künye), s. 404: "Betonarme bir binada taşıyıcı sistem elemanları; döşeme, kiriş, merdiven, kolon, perde ve temelden oluşmaktadır."',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Çatlağın sıvada mı kaldığını, betona mı ulaştığını yerinde inceleme gösterir.',
      source:
        'Arslan 2025 (yukarıdaki künye), s. 407: uzman kolondaki çatlağı ince sıva → kalın sıva → beton yüzeyi sırasıyla, sıvayı dikkatle ' +
        'kırarak yerinde kontrol eder; s. 406: AFAD Hasar Tespit Genelgesi (14.04.2014, 7663 sayılı yazı) — hasar tespiti gözlemsel değerlendirmedir.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Köşeden çapraz inen bir çatlakta kolonu ve kirişi de yerinde inceleriz.',
      source:
        'Firma uygulama tutumu (Gürkan Bey onayı gerekir). Çapraz çatlağın anlamına dair hüküm bilerek verilmedi; ' +
        'SEZON2-ONERILER.md S2-B03 jüri notu J2 ("deprem sonrası çapraz çatlaklar da incelenmeli") üzerine eklendi.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Çatlağı birlikte değerlendirelim." (firma beyanı)',
      source: 'Firma beyanı — SEZON2-ONERILER.md S2-B03 önerisindeki CTA; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
