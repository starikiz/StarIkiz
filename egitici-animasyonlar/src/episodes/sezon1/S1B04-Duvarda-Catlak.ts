// Sezon 1 · Bölüm 4 — "Duvarımda çatlak var: binam riskli mi?" (öneri: SEZON1-ONERILER.md → S2-B03)
// Tek mesaj: Çatlağın ne anlama geldiği, nerede olduğuna bağlıdır (sıva / dolgu duvar mı, taşıyıcı eleman mı?).
// Bu ayrımı mühendis yerinde, gerekirse sıvanın altına bakarak yapar.
//
// Kaynak kısaltmaları (tam künye `sources` listesinde):
//   [ARSLAN]  H. M. Arslan, "Deprem Sonrası Hasar Tespit Yöntemlerinin İrdelenmesi", Ç.Ü. Müh. Fak. Dergisi 40(2), 403–414, 2025.
//             DOI 10.21605/cukurovaumfd.1638473 — taşıyıcı sistem elemanları listesi (s. 404); çatlak bu elemanlardaysa
//             "taşıyıcı eleman hasarı" (s. 404); uzman önce elemanın duvar mı betonarme mi olduğunu belirler, kolondaki
//             çatlağın ince sıva → kalın sıva → betona ulaşıp ulaşmadığını yerinde, sıvayı dikkatle açarak kontrol eder (s. 406;
//             önceki taslakta yanlışlıkla s. 407 yazıyordu — PDF'te sayfa altbilgisinden yeniden doğrulandı, 16.11.2026);
//             AFAD Hasar Tespit Genelgesi'nden alıntı: hasar tespiti "gözlemsel olarak değerlendirilip derecelendirilmesi"dir (s. 406).
//   [BAYRAK]  O. F. Bayrak, M. M. Erdem, M. Bikçe, E. Emsen, "Dolgu Duvarların Düzlem İçi ve Düzlem Dışı Davranışına Esnek Derzli
//             Bağlantı Elemanının Etkisi", OKÜ Fen Bil. Enst. Dergisi 3(1), 24–28, 2020 — dolgu duvarlar betonarme çerçevede
//             alanı bölümlere ayırmak için kullanılır, analizde genellikle taşıyıcı olarak dikkate alınmaz, ama çerçeve davranışını etkiler.
//   [6306]    6306 sayılı Kanun md. 2/1-(d) (mevzuat.gov.tr konsolide metni, 16.11.2026'da okundu): "Riskli yapı: … yıkılma veya ağır
//             hasar görme riski taşıdığı ilmî ve teknik verilere dayanılarak tespit edilen yapı". Uygulama Yönetmeliği md. 7: tespit Ek-2
//             esaslarına göre (RG 21/5/2024 değişikliğiyle Başkanlık yazılımı kullanılarak) yapılır — yönetmelik metni ikincil kopyadan.
//   [TBDY]    TBDY-2018 (RG 18/3/2018-30364 Mük.) §11.1.2: yığma binalarda "taşıyıcı duvarlar" kargir birim ve harçla oluşturulur
//             → tuğla duvar her binada dolgu değildir; bölümdeki "dolgu duvar" cümlesi yalnız betonarme çerçeveli bina içindir.
//   [FİRMA]   Star İkiz uygulama tutumu (Gürkan Bey onayı gerekir).
// Bilerek KULLANILMAYANLAR: milimetre eşikleri (DASK-HTM 2020 çatlak genişliği sınıfları [ARSLAN s. 410'da] var ama vatandaşa
// ölçü verip "kendin ölç" mesajı vermemek için), "sıva çatlakları çoğu zaman zararsızdır" genellemesi (yalnız haber kaynağı bulundu),
// çapraz çatlağın ne anlama geldiğine dair hüküm (birincil kaynak bulunamadı — yalnız "yerinde inceleriz" denir).
import type {Episode2} from '../../types';

export const s2b04: Episode2 = {
  id: 'S1B04-Duvarda-Catlak',
  number: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Duvarımda çatlak var: binam riskli mi?',
  status: 'onaylandı',
  scenes: [
    // ── 1) KANCA · oturma odası, gündüz ─────────────────────────────────────────────────────────────
    // Nermin duvardaki ince çatlağı gösterir; Elif yürüyerek gelir. Kamera geniş → ikili, çatlak L1'de belirginleşir.
    // İddialar: "Her çatlak aynı anlama gelmez. Önce yerine bakalım." → [ARSLAN s. 404, 407]: çatlağın sınıfı
    //   hangi elemanda olduğuna göre değişir; inceleme önce elemanın duvar mı betonarme mi olduğunu belirler.
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 0.35}},
      lead: 0.3,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          flip: false, // önce çatlağa döner, başını kaldırıp ona bakar ve eliyle gösterir…
          // ('point' kolu omuz hizasında yatay uzanır ve parmak yan sehpaya varıyordu; çatlak başının üstünde → açık avuç + yukarı bakış)
          expr: 'worried',
          arms: 'explain',
          look: {x: 1306, y: 860},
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
          // "Önce yerine bakalım": başını çatlağın üst kısmına kaldırır ('point' kolu yatay uzanıp Nermin'in başını gösteriyordu)
          keys: [{at: 'L2+1.4', look: {x: 1310, y: 860}, headTilt: 3, dur: 0.5}],
        },
      },
      camera: [
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.3, frame: 'twoShotWall', move: 'slow', dur: 3},
      ],
      setKeys: [{at: 0.4, crack: 1, dur: 2.2}],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, bakın, çatlak var. Binamız riskli mi?', bubble: 'Riskli mi?', to: 'elif'},
        {by: 'elif', text: 'Her çatlak aynı anlama gelmez. Önce yerine bakalım.', expr: 'happy', arms: 'explain'},
      ],
      tail: 0.4,
    },

    // ── 2) YAKIN BAKIŞ + KESİT · sıva açılır, kolon / kiriş / tuğla dolgu görünür ─────────────────────
    // Kamera kılcal çatlağa yaklaşır; etiket yalnız çizimde görüneni adlandırır. "Sıvanın altına" bakınca (wallCutaway)
    // kolon, kiriş ve tuğla dolgu görünür; Nermin şaşırır, sonra anlar.
    // İddialar:
    //   "Bu çizgi, duvarın kolonla birleştiği yerde." → çizimin betimlemesi (LivingRoom: hairline-plaster = duvar–kolon/kiriş derzi).
    //   "Bu bir tuğla dolgu duvar; kolonla kirişin arasını doldurur." → [BAYRAK s. 24] (betonarme çerçevede düşey taşıyıcılar
    //     arasında oluşturulan, alanı bölen duvar) + çizim (kesitte kolon, kiriş ve aralarında tuğla görünür).
    //   "Betonarme binayı ise kolon, kiriş, perde gibi elemanlar taşır." → [ARSLAN s. 404] (taşıyıcı sistem: döşeme, kiriş, merdiven,
    //     kolon, perde, temel; "gibi" listenin eksiksiz olmadığını söyler) + [BAYRAK s. 24] (dolgu duvar analizde genellikle taşıyıcı
    //     sayılmaz). "Betonarme" nitelemesi [TBDY §11.1.2] yüzünden: yığma binada duvar taşıyıcıdır. "Dolgu duvar önemsizdir" denmez.
    {
      type: 'set-dialog',
      transition: 'cut',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 1}},
      lead: 0.5,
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
          arms: 'explain', // 1. sahnenin son pozuyla aynı (kesmede kol sıçramaz); L1 yakın planında kadraj dışında
          look: {x: 1310, y: 860},
          keys: [
            {at: 'L2', look: {x: 1150, y: 900}}, // kesit açılırken duvara bakar (geniş kadrajda görünür)
            {at: 'L2.end', arms: 'explain', look: 'nermin'},
            {at: 'L3', arms: 'point', look: {x: 1100, y: 1000}},
            {at: 'L4', arms: 'explain', look: 'nermin'},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'twoShotWall', move: 'cut'},
        // kılcal çatlağa yaklaş (yatayda hazır 'hairlineClose' Nermin'in başını keser → serbest kadraj).
        // Dikey: görünür x 1006–1574, y 585–1595 → Nermin'in çenesi (≈1237) kadrajın ≈%65'inde, altyazı kutusunun üstünde;
        // kolon yüzü (1330–1500) kadraj x 616–939'da (sağ 80 px ikon şeridinin dışında); kiriş–kolon birleşimi ≈%18'de (başlık bandının altında).
        {at: 0.15, frame: {v: {x: 1290, y: 1090, zoom: 1.9}, h: {x: 1250, y: 1050, zoom: 1.5}}, move: 'ease', dur: 1.3},
        // kesit: kiriş + kolon + tuğla dolgu ve iki karakterin tepkisi aynı kadrajda.
        // Dikey: görünür x 413–1587 → kolonun sağ yüzü (1500) kadraj x ≈1000'de, 'kolon' çapası (1415) ≈922'de; Elif'in sol kenarı (≈475) içeride.
        {at: 'L2+0.2', frame: {v: {x: 1000, y: 1230, zoom: 0.92}, h: {x: 1100, y: 1080, zoom: 1.3}}, move: 'ease', dur: 1.4},
        {at: 'L4-0.2', frame: 'twoShotWall', move: 'slow', dur: 1.6},
      ],
      setKeys: [{at: 'L2+0.4', wallCutaway: 1, dur: 1.6}],
      callouts: [
        {at: 'L1+0.6', until: 'L2+0.3', anchor: 'hairline', text: 'duvar–kolon birleşimi'},
        {at: 'L2+2.0', until: 'L4-0.2', anchor: 'column', text: 'kolon', side: 'right'},
        {at: 'L2+2.4', until: 'L4-0.2', anchor: {x: 950, y: 735}, text: 'kiriş', side: 'left', pos: 'below'},
        {at: 'L3+0.3', until: 'L4-0.2', anchor: {x: 1000, y: 920}, text: 'tuğla dolgu', side: 'left', pos: 'below'},
      ],
      lines: [
        {by: 'elif', text: 'Bu çizgi, duvarın kolonla birleştiği yerde.'},
        {by: 'elif', text: 'Sıvanın altına bir bakalım.', expr: 'happy'},
        {by: 'elif', text: 'Bu bir tuğla dolgu duvar; kolonla kirişin arasını doldurur.', dur: 4.0},
        {by: 'elif', text: 'Betonarme binayı ise kolon, kiriş, perde gibi elemanlar taşır.'},
      ],
      tail: 0.4,
    },

    // ── 3) KARŞILAŞTIRMA · köşeden çapraz inen çatlak ──────────────────────────────────────────────
    // Aynı duvar, bu kez kolon–kiriş köşesinden çapraz inen çatlak. Nermin sorar; Elif hüküm vermez, yerinde incelemeyi anlatır.
    // İddialar:
    //   "O zaman kolonu ve kirişi de yerinde inceleriz." → [FİRMA] (uygulama tutumu; Gürkan Bey onayı).
    //   "Sıvada mı kaldı, betona mı ulaştı, bakarız." → [ARSLAN s. 406] (uzman, kolondaki çatlağın
    //     ince sıva → kalın sıva → betona ulaşıp ulaşmadığını sıvayı dikkatle açarak yerinde kontrol eder).
    {
      type: 'set-dialog',
      transition: 'fade',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'diagonal-structural', crack: 0}},
      lead: 0.3,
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
            {at: 'L1.end-0.2', arms: 'point', look: {x: 1066, y: 1016}}, // eli (≈870, 1190) çatlağın alt kolunun üstüne düşer
            {at: 'L2.end', arms: 'explain', look: 'nermin'},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'twoShotWall', move: 'cut'},
        // yakın: çapraz çatlak + konuşan Elif'in başı aynı kadrajda (hazır 'crackClose' Elif'i dışarıda bırakıyordu → yalnız kolu giriyordu).
        // Dikey: görünür x 470–1409, y 245–1915 → çatlağın başı (1326,772) kadraj x ≈984 / %32, yüzler ≈%48–60 (altyazının üstünde).
        {at: 'L1.end-0.3', frame: {v: {x: 940, y: 1080, zoom: 1.15}, h: {x: 1050, y: 1050, zoom: 1.4}}, move: 'ease', dur: 1.3},
        {at: 'L3', frame: 'twoShotWall', move: 'slow', dur: 2.6},
      ],
      // çatlak, Nermin'in balonu kalktıktan sonra (yakınlaşmayla birlikte) çizilir → balon büyüyen çatlağı örtmez
      setKeys: [{at: 'L1.end', crack: 1, dur: 2.2}],
      callouts: [{at: 'L2+1.4', until: 'L3', anchor: 'crackMid', text: 'köşeden çapraz', side: 'left'}],
      lines: [
        {by: 'nermin', text: 'Peki çatlak köşeden çapraz inseydi?', bubble: 'Ya çapraz olsa?'},
        {by: 'elif', text: 'O zaman kolonu ve kirişi de yerinde inceleriz.', expr: 'thinking'},
        {by: 'elif', text: 'Sıvada mı kaldı, betona mı ulaştı, bakarız.', expr: 'happy'},
      ],
      tail: 0.5,
    },

    // ── 4) TEPKİ + CEVAP · Nermin özetler, Elif kancadaki soruyu ("Binamız riskli mi?") dürüstçe cevaplar ──────────
    // Nermin'in özeti: bölümün tek mesajının tekrarı ([ARSLAN s. 404, 406]).
    // Elif: "Binanın riskli olup olmadığını ise riskli yapı tespiti belirler." → [6306 md. 2/1-(d)] (riskli yapı, ilmî ve teknik
    //   verilere dayanılarak tespit edilen yapıdır) + Uygulama Yönetmeliği md. 7. Bu satır olmadan izleyici "çatlağım sıvada, demek
    //   binam riskli değil" (ya da tersine "çatlak yok, sağlam") sonucunu çıkarabiliyordu.
    {
      type: 'set-dialog',
      transition: 'fade', // varsayımdan (çapraz çatlak) gerçek çatlağa dönüş: aynı kadrajda sert kesme atlama gibi okunuyordu
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 1}},
      lead: 0.3,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          flip: true,
          expr: 'happy',
          arms: 'clasp',
          keys: [
            {at: 'L1.end', arms: 'clasp', look: 'elif'},
            {at: 'L2+0.3', expr: 'thinking', exprDur: 12},
            {at: 'L2.end-0.5', expr: 'happy', exprDur: 12, headTilt: 3, dur: 0.4},
          ],
        },
        elif: {
          spot: 'elifWall',
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L1.end-0.3', headTilt: 4, dur: 0.5},
            {at: 'L2', arms: 'explain', look: 'nermin', headTilt: 0, dur: 0.5},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: 'twoShotWall', h: {x: 1000, y: 1330, zoom: 1.15}}, move: 'cut'},
        {at: 0.1, frame: {v: 'wide', h: 'twoShotWall'}, move: 'slow', dur: 3},
      ],
      lines: [
        {by: 'nermin', text: 'Demek önemli olan yeri.', arms: 'explain'},
        {by: 'elif', text: 'Binanın riskli olup olmadığını ise riskli yapı tespiti belirler.', expr: 'neutral'},
      ],
      tail: 0.5,
    },

    // ── 5) KAPANIŞ ─────────────────────────────────────────────────────────────────────────────────
    // Firma beyanı → [FİRMA].
    {type: 'cta', transition: 'dip', title: 'Çatlağı birlikte değerlendirelim.', lines: [{by: 'elif', text: 'Çatlağı birlikte değerlendirelim.'}]},
  ],
  caption:
    'Duvarınızda bir çatlak mı fark ettiniz? Her çatlak aynı anlama gelmez: önemli olan, çatlağın nerede olduğu. ' +
    'Betonarme bir binada çatlak sıvada ya da dolgu duvarda mı, yoksa kolon, kiriş, perde gibi taşıyıcı bir elemanda mı? ' +
    'Yığma binalarda ise duvarların kendisi taşıyıcı olabilir. ' +
    'Bu ayrımı bir inşaat mühendisi yerinde, gerekirse sıvanın altına bakarak yapar; sıvayı kendiniz kazımayın. ' +
    'Binanın riskli olup olmadığını ise tek bir çatlak değil, riskli yapı tespiti belirler. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#Çatlak', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Her çatlak aynı anlama gelmez; önce çatlağın nerede (duvarda mı, kolon/kiriş/perde gibi taşıyıcı elemanda mı) olduğuna bakılır.',
      source:
        'H. M. Arslan, "Deprem Sonrası Hasar Tespit Yöntemlerinin İrdelenmesi", Ç.Ü. Müh. Fak. Dergisi 40(2):403–414, 2025, ' +
        'DOI 10.21605/cukurovaumfd.1638473, s. 404 (taşıyıcı elemandaki çatlak "taşıyıcı eleman hasarı" sınıfı) ve s. 406 ' +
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
      claim: 'Betonarme binayı kolon, kiriş, perde gibi elemanlar taşır ("gibi": döşeme, merdiven ve temel de taşıyıcı sistemdedir).',
      source: 'Arslan 2025 (yukarıdaki künye), s. 404: "Betonarme bir binada taşıyıcı sistem elemanları; döşeme, kiriş, merdiven, kolon, perde ve temelden oluşmaktadır."',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Açıklama: Yığma binalarda duvarların kendisi taşıyıcı olabilir (bu yüzden "betonarme" nitelemesi kullanıldı).',
      source:
        'TBDY-2018, RG 18/3/2018-30364 (Mükerrer) eki, §11.1.2 (a)–(c): donatısız, donatılı ve kuşatılmış yığma binalarda "taşıyıcı duvarlar" ' +
        'kargir birim ve harç kullanılarak oluşturulur; §11.2.2: yığma taşıyıcı duvarlar tuğla kargir birim (TS EN 771-1) vb. ile yapılır.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Binanın riskli olup olmadığını (tek bir çatlak değil) riskli yapı tespiti belirler.',
      source:
        '6306 sayılı Kanun md. 2/1-(d) (mevzuat.gov.tr konsolide metin, 16.11.2026): "Riskli yapı: Riskli alan içinde veya dışında olup ' +
        'ekonomik ömrünü tamamlamış olan ya da yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere dayanılarak tespit edilen yapıyı". ' +
        'Uygulama Yönetmeliği md. 3/1-(g) aynı tanım; md. 7: tespit Ek-2 esaslarına göre ve (RG 21/5/2024 değişikliği) Başkanlık yazılımıyla ' +
        '— yönetmelik metni ikincil kopyadan (alomaliye.com), resmî metinden teyit edilecek.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Açıklama: "Sıvayı kendiniz kazımayın." (firma tavsiyesi)',
      source:
        'Firma uygulama tutumu (Gürkan Bey onayı gerekir). Dayanak: Arslan 2025, s. 406 — sıva uzman tarafından "çok dikkatli bir şekilde" ' +
        'kırılarak çatlağın kalın sıvaya, betona ulaşıp ulaşmadığı kontrol edilir. SEZON1-ONERILER.md S2-B03 madde listesindeki öneri.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Çatlağın sıvada mı kaldığına, betona mı ulaştığına yerinde bakılır ("Sıvada mı kaldı, betona mı ulaştı, bakarız.").',
      source:
        'Arslan 2025 (yukarıdaki künye), s. 406: uzman kolondaki çatlağı ince sıva → kalın sıva → beton yüzeyi sırasıyla, sıvayı dikkatle ' +
        'kırarak yerinde kontrol eder; s. 405–406: AFAD Hasar Tespit Genelgesi (14.04.2014, 7663 sayılı yazı) — hasar tespiti gözlemsel değerlendirmedir.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Köşeden çapraz inen bir çatlakta kolonu ve kirişi de yerinde inceleriz.',
      source:
        'Firma uygulama tutumu (Gürkan Bey onayı gerekir). Çapraz çatlağın anlamına dair hüküm bilerek verilmedi; ' +
        'SEZON1-ONERILER.md S2-B03 jüri notu J2 ("deprem sonrası çapraz çatlaklar da incelenmeli") üzerine eklendi.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Çatlağı birlikte değerlendirelim." (firma beyanı)',
      source: 'Firma beyanı — SEZON1-ONERILER.md S2-B03 önerisindeki CTA; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
