// Sezon 4 · Bölüm 3 — "Bu duvar kaldırılabilir mi?"  (öneri: SEZON4-ONERILER.md → "D. Bu duvar kaldırılabilir mi?", 20 puan)
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Bir duvarın kaldırılıp kaldırılamayacağı görünüşünden anlaşılmaz. Betonarme binada sıvanın altında kolon olabilir;
// taşıyıcı beton perde de sıvanınca duvar gibi görünür; kolon ya da perde içermeyen tuğla duvar da depremde binanın davranışını
// etkileyebilir. Yığma binada ise yükü duvarlar taşır. Duvarı önce yerinde mühendis incelemeli.
//
// HİKÂYE: Gündüz, Nermin Teyze'nin oturma odası (S1B04'teki aynı duvar; çatlak artık yok). Nermin: "bu duvar kalksa salon mutfakla
// birleşir; usta 'bir günlük iş' dedi, kaldırabilir miyiz?" (kanca) → Elif S1B04'e açıkça gönderme yapar ("geçen sefer burada çatlağa
// bakmıştık, bu kez soru başka") → sıva kesiti açılır: kolon köşede (S1B04'ten tanıdık pilaster), ama tuğla duvar da depremde binayı
// etkileyebilir; Nermin: "yani kolona bakmak yetmiyor" → ofiste tahta (Nermin ziyaretçi): beton perde,
// yığma, yerinde mühendis incelemeli → Nermin'in çıkarımı ("önce mühendis, sonra usta") Elif'çe düzeltilir: önce bakılır, kalkıp
// kalkamayacağı SONRA belli olur (örtük izin yok) → nötr kapanış.
//
// BAĞIMSIZ DENETİM (06.12.2026; bulgular S4B03-M1, M2, M3, F1, F2, F3, iki çürütme denemesinden sağ çıkanlar):
//  · M1: kesit sahnesindeki "Sıvanın altında, duvarın ucunda bir kolon var." / "Hiç belli olmuyormuş." satırları, odada zaten görünen
//    5 cm çıkıntılı pilasteri (geo.ts `column` x 1330–1500; back.tsx'te sürekli çiziliyor) "gizli kolon" diye açıyordu. Nermin'in
//    kaldırmak istediği wallA ise kesitte tuğla dolgu çıkıyordu → "kolon köşedeki çıkıntı, kalan yalnız tuğla" diye örtük izin
//    okunabiliyordu; kolon S1B04'te de Nermin'e gösterilmişti (süreklilik). Satırlar dolgu duvarın kendisine bağlandı (sahne 2 notu).
//  · M2 + F1: "Kararı yerinde mühendis verir" mevzuattan güçlü bir yetki beyanıydı (3194 sk. md. 21: taşıyıcı unsuru etkileyen
//    değişiklik ruhsata bağlı; B02 "proje, ruhsat ve malik onayı" ile çelişki). "Duvarı yerinde mühendis incelemeli" oldu; F1'in
//    "teknik kararı" önerisi yerine M2 tercih edildi: "karar" sözcüğü tümden çıkınca tek-karar-mercii okuması da kalkıyor. Ruhsat
//    ayrıntısı yine ekrana çıkmıyor.
//  · F2: "perde" bu bölümde açıklanmıyordu (gündelik dilde pencere perdesi) → ses "Taşıyıcı beton perde…", tahta "Beton perde…".
//  · F3: caption'daki "Kolon ya da perde görünmese bile…" cümlesi mantıkça tek mesajla çelişiyordu → "Kolon ya da perde içermeyen…".
//  · M3: §11.5.3 yeni yapı tasarım kuralı olarak işaretlendi (KAYNAKLAR).
//
// MARKA/İÇERİK KURALLARI:
//  · Örtük izin YOK: hiçbir satır "kolon yoksa kaldırılır" ya da "mühendis bakınca usta başlar" sonucuna izin vermez. Nermin'in
//    "önce mühendis, sonra usta" çıkarımı tek başına "sonunda kaldırılacak" diye okunabildiği için Elif'in son satırı onu düzeltir
//    (J2: dolgu duvar da güçlendirme sisteminin parçası olabilir → TBDY §15.10.4, EK 15C; dolgu duvar çerçeve davranışını etkiler).
//  · Usta küçümsenmez: "bir günlük iş" sözü Nermin'in aktarımıdır; Elif ustayı yorumlamaz, Nermin'in çıkarımında usta işin bir
//    parçası olarak kalır ("sonra usta"). Yetkinin kimde olduğu söylenir, kimse suçlanmaz.
//  · Ruhsat, izin, kat malikleri kurulu, KMK ve İmar Kanunu ayrıntısı ekranda, seste ve paylaşım metninde YOK (öneri: "ruhsat ve izin
//    ayrıntısı ekrana çıkmaz"). Danıştay/Yargıtay kararı kullanılmadı.
//  · Yığma binalar "riskli" diye damgalanmaz; yığma çizilemediği için yalnız tahtada ve seste kalır. `compare` düzeni kullanılmadı
//    (yığma sütunu turuncu çıkıp "kötü" gibi okunuyordu, J3).
//  · Önerideki tahta maddesi "Yığma binada duvarlar taşıyıcıdır" → "Yığma binada yükü duvarlar taşır" oldu: TBDY §11.5.1 "Taşıyıcı
//    eleman olarak dikkate alınacak duvarlar Tablo 11.4'deki şartları sağlayacaktır" der; yani yığma binada da her duvar taşıyıcı
//    sayılmayabilir. "Duvarlar taşıyıcıdır" tek tek her duvar için hüküm gibi okunuyordu; "yükü duvarlar taşır" taşıyıcı SİSTEMİN
//    duvarlardan oluştuğunu söyler (§11.1.2). J2'nin "duvarın kendisi taşır" itirazıyla aynı yönde, bir adım daha ihtiyatlı.
//    Gürkan Bey onayına bağlı (soru 2).
//  · S1B04 tekrarı azaltıldı: tek callout ("kolon"; dolgu tarafına ikinci callout EKLENMEDİ); S1B04'teki "duvar–kolon birleşimi", "kiriş", "tuğla dolgu" etiketleri ve
//    "Betonarme binayı ise kolon, kiriş, perde gibi elemanlar taşır." satırı KULLANILMADI (J3). S1B04'ün "Sıvanın altına bir bakalım."
//    satırından farklı cümle kuruldu. Kesit kadrajı dikeyde S1B04'ten farklı (daha yakın, Elif dışarıda); yatayda iki karakter
//    boydan görünsün diye S1B04'ün yatay kesit kadrajına yakın kaldı (hazır `jointClose` kullanılamadı, aşağıdaki kamera notu).
//  · Ekranda rakam, madde numarası, tarih YOK. Kesit görseli temsilîdir; sıvanın kat maliki tarafından kazınması önerilmez (Elif
//    "sıvayı açalım" demez; kesit, S1B04'teki gibi anlatım aracıdır).
//
// YERLEŞİM NOTU (koda göre doğrulandı: src/sets/LivingRoom.tsx, src/sets/oturma-odasi/crack.tsx, src/components/s2/sets.tsx):
//  · Noktalar: Nermin `nerminWallNear` (dikey) / `nerminWall` (yatay), Elif `elifWall`; kadraj `twoShotWall` — öneriyle aynı.
//  · `wallCutaway` kesiti, kolon–kiriş birleşimi (JOINT x 1330, y 766) çevresinde açılan yuvarlak bir pencere: solda tuğla dolgu,
//    sağda kolon (x 1330–1500), üstte kiriş. Kolon, odada da 5 cm çıkıntılı pilaster olarak görünür (geo.ts, back.tsx) → kesit "gizli
//    kolon" anlatmaz; bağımsız denetimde (06.12.2026, S4B03-M1) eski "Sıvanın altında, duvarın ucunda bir kolon var." / "Hiç belli
//    olmuyormuş." → "Kolon şurada. Tuğla duvar da depremde binayı etkileyebilir." / "Yani yalnız kolona
//    bakmak yetmiyor." oldu. `column` çapası (1415, 1000) kesitin içinde kalır. "Görünüşten anlaşılmaz" mesajı kesitle verilecek
//    olsaydı kolon pilastersiz çizilmeliydi (set dosyası değişikliği; yapılmadı) → bu yarıyı tahta (perde maddesi) ve caption taşır.
//  · `crackKind: 'none'`: S1B04'teki çatlak bu bölümde yok (onarılmış varsayılır; Elif yalnız "bakmıştık" der, çatlak hakkında yeni
//    hüküm vermez).
//
// KAYNAKLAR (06.12.2026'da bu bölüm için okundu; erişim yolu her birinde yazılı):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.). resmigazete.gov.tr önceki oturumlarda erişilemedi → AYNA:
//          alomaliye.com/wp-content/uploads/2018/03/turkiye-bina-deprem-yonet-eki.pdf — önceki oturumda indirilmiş YEREL kopya
//          (scratchpad/s3/dl/tbdy.txt, pdftotext; bu oturumda yeniden indirilmedi). Okunan yerler:
//          · §11.1.2 (a)–(d): yığma bina türlerinde "taşıyıcı duvarlar" kargir birim ve harçla oluşturulur → "Yığma binada yükü duvarlar taşır".
//          · §11.5.1: "Taşıyıcı eleman olarak dikkate alınacak duvarlar Tablo 11.4'de verilen şartları sağlayacaktır." → her duvar için
//            mutlak hüküm verilmedi (yukarıdaki not).
//          · §11.5.3 ve Şekil 11.3: taşıyıcı duvarlarda bırakılacak kapı ve pencere boşlukları kurallara bağlıdır (lento, boşluk boyu
//            sınırları). Bu YENİ TASARIM kuralıdır (§11.1.1: "inşa edilecek" yığma binalar); mevcut binada boşluk açmaya uygulanması
//            mühendislik yorumu ister → yalnız arka plan (bağımsız denetimde 06.12.2026 eski "yığma duvarda boşluk açmak serbest
//            değildir" çıkarımından yumuşatıldı, S4B03-M3). Ölçüler ekrana TAŞINMADI.
//          · §7.6.1.2: "Perdeler, planda uzun kenarının kalınlığına oranı en az altı olan düşey taşıyıcı sistem elemanlarıdır." → perde
//            duvar biçimli bir taşıyıcı elemandır.
//          · §7.6.9 "Perdelerde Boşluklar": perdede pencere/tesisat boşluğu yalnız belirli bölgede, boyut sınırı ve ilave donatıyla
//            oluşturulur. Bu YENİ TASARIM kuralıdır; mevcut bir perdeye uygulanması mühendislik yorumu ister → yalnız arka plan, ekranda yok.
//          · §15.2.4.1: mevcut betonarme binada bilgi toplarken röleve "tüm betonarme elemanların ve bölme duvarlarının her kattaki yerini
//            ve malzemesini" içermelidir; §15.2.10.3: yığma binada duvar malzemesi "duvar yüzeyinin bir bölümünün sıvası kaldırılarak gözle
//            tespit edilecektir" → elemanın ne olduğu yüzeyden değil, yerinde incelemeyle anlaşılır ("görünüşünden anlaşılmaz").
//          · §15.10.4 "Bölme Duvarlarının Güçlendirilmesi" ve EK 15C.1: betonarme çerçeve içindeki bölme/dolgu duvarların rijitliği ve kesme
//            dayanımı güçlendirme yöntemiyle arttırılabilir → dolgu duvar güçlendirme sisteminin parçası olabilir; "dolgu serbestçe kaldırılır"
//            denmemesinin gerekçesi (J2). §3.6.2.3 (dolgu duvar alanları zayıf kat hesabında) ve §7.3.8 (dolgu duvar boşlukları kısa kolon
//            oluşturabilir): dolgu duvar yerleşimi taşıyıcı sistemin davranışını etkileyebilir → sahne 2 L1 ("Tuğla duvar da depremde
//            binayı etkileyebilir.") ve caption'ın dayanağı (bağımsız denetimde 06.12.2026 bağlandı).
//  [S1B04] S1B04 kaynak notu (bu oturumda yeniden açılmadı; künyeler oradan): Bayrak ve ark. 2020 (OKÜ Fen Bil. Enst. Derg. 3(1):24–28,
//          s. 24) — dolgu duvarlar analizde genellikle taşıyıcı sayılmaz ama çerçeve davranışını etkiler; Arslan 2025 (Ç.Ü. Müh. Fak. Derg.
//          40(2), s. 406) — uzman elemanın duvar mı betonarme mi olduğunu yerinde belirler. İKİNCİL (önceki oturumda okunmuş).
//  [MÜH]   "Taşıyıcı beton perde de sıvanınca duvar gibi görünür." (bağımsız denetimde 06.12.2026 eski "Perde de…"ye "taşıyıcı beton"
//          eklendi, S4B03-F2: "perde" bölümde açıklanmıyordu) — bunu bu sözcüklerle söyleyen bir kaynak BULUNAMADI. Dayanak MÜHENDİSLİK GEREKÇESİ:
//          perde duvar biçimli düşey taşıyıcı elemandır (§7.6.1.2); sıva ve boya iki yüzeyi aynı gösterir; yönetmelik elemanın türünü
//          yerinde rölevede belirletir (§15.2.4.1). Gürkan Bey onayına bağlı (soru 1).
//  [FİRMA] "Bu yüzden duvarı yerinde mühendis incelemeli" / tahta "Yerinde mühendis incelemeli", "Önce bakarız. Kalkıp
//          kalkamayacağı sonra belli olur." — firma uygulama tutumu / mühendislik gerekçesi (TBDY §15.2.4.1, §15.10.4 ile tutarlı).
//          Yetki beyanı DEĞİL: bağımsız denetimde (06.12.2026, S4B03-M2 + F1) önerideki ve eski taslaktaki "Kararı yerinde mühendis
//          verir" bu ifadeye çevrildi; nihai izin süreci (3194 md. 21 ruhsat, KMK md. 18–19, kat malikleri) mühendisin değildir ve
//          ekranda bilerek anılmadı → Gürkan Bey onayına bağlı (soru 3). Kapanış "Sorularınız için bize yazın." (S2B02, S3B01, S3B02, S3B03, S4B01, S4B02) — firmaca teyit.
//  [ARKA PLAN, KULLANILMADI] 634 sayılı KMK md. 18–19 (kat maliki bağımsız bölümünde anagayrimenkule zarar verecek değişiklik yapamaz;
//          ortak yerlerde inşaat için beşte dört yazılı rıza) ve 3194 sayılı İmar Kanunu md. 21 (taşıyıcı sistemi etkileyen tadilat ruhsata
//          tabidir) — mevzuat.gov.tr önceki oturumlarda erişilemedi; yazım oturumunda yalnız WebSearch özeti (5711 sayılı değişiklik
//          metni, mgm.adalet.gov.tr) görüldü. Bağımsız denetimde (06.12.2026) md. 21 metni İTÜ ders sayfasındaki kopyadan okundu
//          (web.itu.edu.tr/yamanhak/ders/uyg/k-imar.pdf): "Ruhsat alınmış yapılarda herhangi bir değişiklik yapılması da yeniden ruhsat
//          alınmasına bağlıdır … taşıyıcı unsuru etkilemeyen diğer tadilatlar ve tamiratlar ruhsata tabi değildir." Bu kopya İKİNCİL,
//          konsolidasyon tarihi belirsiz; KMK metni açılmadı → DOĞRULANMALI; ekrana, sese, paylaşım metnine çıkmaz.
//
// BİLEREK KULLANILMAYANLAR: ruhsat/izin/kat malikleri rızası ve kanun maddeleri (öneri); Danıştay kararı (öneri); yığma duvar boşluk
// ölçüleri ve perde boşluk oranları (§11.5.3, §7.6.9 — rakam yasağı, mevcut binaya uygulanması yorum ister); "kolon yoksa kaldırılır",
// "dolgu duvar taşımaz, kaldırılabilir" (örtük izin; §15.10.4); "Kararı yerinde mühendis verir" (yetki beyanı; S4B03-M2);
// "Hiç belli olmuyormuş" (kolon odada görünür pilaster; S4B03-M1); "yığma bina risklidir" (damgalama); boru deliği ve dükkân vitrini
// örnekleri (tek mesaj); S1B04'ün "kiriş", "tuğla dolgu", "duvar–kolon birleşimi" etiketleri ve taşıyıcı eleman listesi satırı (J3);
// "Yığma binada duvarlar taşıyıcıdır" (§11.5.1 karşısında mutlak — yukarıdaki not); konuşma balonunun tahta sahnesinde kullanımı.
import type {Episode2} from '../../types';

// Nermin'in "bu duvar" derken baktığı yer: dolgu duvarın (wallA x 440–1330) ortası, kanepe arkalığının üstü
const WALL_LOOK = {x: 900, y: 980};
// Kesitin merkezi (kolon–kiriş birleşimi JOINT x 1330, y 766 + açılan pencere) — Elif kesit açılırken buraya bakar
const CUT_LOOK = {x: 1330, y: 900};
// Ofis yatay `medium`ın (x 1150, y 860, zoom 1.0) 65 px sağa kaydırılmışı: tek satırlık uzun alt yazı (≈1020 px, ortalı) Nermin'in
// yüzüne değmesin diye (bağımsız denetim sonrası kontrol karesi k720-y, 06.12.2026). Tahta ve Elif tam kadrajda kalır.
const OFFICE_MED_H = {x: 1215, y: 860, zoom: 1.0};

export const s4e03: Episode2 = {
  id: 'S4B03-Duvar-Kaldirilir-Mi',
  number: 3,
  season: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Bu duvar kaldırılabilir mi?',
  status: 'taslak',
  scenes: [
    // ── 1) OTURMA ODASI (gündüz) · kanca ────────────────────────────────────────────────────────────────────────────────
    // L1, L2 (Nermin) soru ve ustanın sözünün aktarımı — iddia yok (usta yorumlanmaz).
    // L3 (Elif) S1B04'e gönderme (J1, J3) — iddia yok.
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'none'}},
      lead: 0.4,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          expr: 'happy',
          arms: 'explain',
          look: WALL_LOOK,
          keys: [
            {at: 'L1+1.6', look: 'elif'},
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L2', expr: 'thinking', exprDur: 12},
            {at: 'L3+0.8', expr: 'surprised', exprDur: 10},
            {at: 'L3+1.8', expr: 'thinking', exprDur: 14},
          ],
        },
        elif: {
          spot: 'elifWall',
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L1+0.6', look: WALL_LOOK},
            {at: 'L2', look: 'nermin', expr: 'thinking', exprDur: 12},
            {at: 'L3', expr: 'happy', arms: 'explain', exprDur: 12},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.2, frame: 'twoShotWall', move: 'slow', dur: 2.8},
      ],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, bu duvar kalksa salon mutfakla birleşir.', to: 'elif'},
        {by: 'nermin', text: 'Usta "bir günlük iş" dedi. Kaldırabilir miyiz?', bubble: 'Kaldırılır mı?'},
        {by: 'elif', text: 'Geçen sefer burada çatlağa bakmıştık. Bu kez soru başka.', to: 'nermin'},
      ],
      tail: 0.4,
    },

    // ── 2) KESİT · kolon köşede, ama tuğla duvar da önemli ──────────────────────────────────────────────────────────────
    // L1 "Kolon şurada. Tuğla duvar da depremde binayı etkileyebilir." → ilk cümle çizimin betimlemesi
    //    (kolon köşedeki pilaster, S1B04'te de gösterildi; temsilî); ikinci cümle [TBDY §3.6.2.3 (dolgu duvar alanları zayıf kat
    //    değerlendirmesinde), §7.3.8 (dolgu duvarlarda kolonlar arasında bırakılan boşluklar kısa kolon oluşturabilir), §15.10.4 +
    //    EK 15C.1 (dolgu duvar güçlendirme sisteminin parçası olabilir); [S1B04] Bayrak 2020, ikincil]. Bağımsız denetimde (06.12.2026,
    //    S4B03-M1) eski "Sıvanın altında, duvarın ucunda bir kolon var." yerine geldi: kesit odada zaten görünen pilasteri "gizli kolon"
    //    diye açıyor, kaldırılmak istenen kısım tuğla çıkıyordu (örtük izin riski). Süre (≤42 sn) için denetim önerisindeki
    //    "Yanındaki tuğla duvar da depremde binanın davranışını etkileyebilir." kısaltıldı: seste "binayı etkileyebilir", caption'da
    //    kaynaktaki "binanın davranışını etkileyebilir" kalır.
    // L2 (Nermin) tepki — yeni iddia yok. Eski "Hiç belli olmuyormuş." çıkarıldı (kolon görünür pilaster; S1B04 sürekliliği).
    //    "Görünüşünden anlaşılmaz" yarısını tahtadaki perde maddesi ve caption taşır.
    // Tek callout "kolon" (`column` çapası) — S1B04'ün üç etiketi tekrarlanmaz (öneri); "tuğla/dolgu" callout'u EKLENMEDİ (J3).
    {
      type: 'set-dialog',
      transition: 'cut',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'none', wallCutaway: 0}},
      lead: 0.6,
      cast: {
        nermin: {
          spot: {v: 'nerminWallNear', h: 'nerminWall'},
          expr: 'thinking',
          arms: 'clasp',
          look: CUT_LOOK,
          keys: [
            {at: 'L1+1.0', expr: 'thinking', exprDur: 12},
            {at: 'L2', look: 'elif', arms: 'explain'},
            {at: 'L2.end', arms: 'clasp', expr: 'thinking', exprDur: 14},
          ],
        },
        elif: {
          spot: 'elifWall',
          expr: 'happy',
          arms: 'explain',
          look: CUT_LOOK,
          // "Tuğla duvar da…" derken dolguya (wallA) bakar
          keys: [
            {at: 'L1+1.0', look: WALL_LOOK},
            {at: 'L2', look: 'nermin', arms: 'rest'},
          ],
        },
      },
      // Önerideki hazır `jointClose` denendi (kontrol kareleri k440, 06.12.2026): dikeyde (zoom 2,6) Nermin'in yüzü kadrajın altında
      // dev boyutta kesiliyor ve alt yazının arkasında kalıyordu; yatayda (zoom 4,2) yalnız tuğla + beton görünüyor, "duvarın ucu" bağlamı
      // kayboluyor, `column` çapası kadraj dışına düşüyordu. → Kesitin tamamı + Nermin'in tepkisi için serbest kadraj:
      //  dikey x ≈808–1552, y ≈358–1682: kesit (x 730–1555) ve Nermin'in yüzü (alt yazının üstünde), Elif tamamen kadraj dışında (dış ses);
      //  yatay x ≈333–1787, y ≈651–1469: iki karakter boydan, yüzler alt yazının üstünde, kolon ve tuğla birlikte.
      camera: [
        {at: 0, frame: 'twoShotWall', move: 'cut'},
        {at: 0.1, frame: {v: {x: 1180, y: 1020, zoom: 1.45}, h: {x: 1060, y: 1060, zoom: 1.32}}, move: 'ease', dur: 1.1},
      ],
      setKeys: [{at: 0.2, wallCutaway: 1, dur: 1.2}],
      callouts: [{at: 'L1+0.6', anchor: 'column', text: 'kolon', side: 'left'}],
      lines: [
        {by: 'elif', text: 'Kolon şurada. Tuğla duvar da depremde binayı etkileyebilir.'},
        {by: 'nermin', text: 'Yani kolona bakmak yetmiyor.', to: 'elif'},
      ],
      tail: 0.4,
    },

    // ── 3) OFİS · tahta: "Duvara dokunmadan" ────────────────────────────────────────────────────────────────────────────
    // L1 / madde 1 "Taşıyıcı beton perde de sıvanınca duvar gibi görünür." / "Beton perde sıvanınca duvar gibi görünür" → [MÜH] +
    //    TBDY §7.6.1.2 (perde duvar biçimli düşey taşıyıcı eleman), §15.2.4.1 (eleman türü yerinde rölevede). Bağımsız denetimde
    //    (06.12.2026, S4B03-F2) "taşıyıcı beton" / "beton" eklendi: "perde" bölümde açıklanmıyordu (gündelik dilde pencere perdesi);
    //    açıklama §7.6.1.2'nin tanımıdır, yeni iddia eklemez. Gürkan Bey onayına bağlı (soru 1; "beton"/"betonarme" tercihi).
    // L2 / madde 2 "Yığma binada ise yükü duvarlar taşır." → TBDY §11.1.2 (taşıyıcı duvarlar); §11.5.1 yüzünden "duvarlar taşıyıcıdır"
    //    denmedi; §11.5.3 (taşıyıcı duvardaki boşluklar kurala bağlı) arka plan.
    // L3 / madde 3 "Bu yüzden duvarı yerinde mühendis incelemeli." / "Yerinde mühendis incelemeli" → [FİRMA] / mühendislik
    //    gerekçesi: TBDY §15.2.4.1, §15.10.4 + EK 15C.1 (dolgu duvar güçlendirmenin parçası olabilir), [S1B04] Bayrak 2020 (dolgu
    //    çerçeve davranışını etkiler). Zorunlu satır (J2). Bağımsız denetimde (06.12.2026, S4B03-M2 + F1) önerideki ve eski taslaktaki
    //    "Kararı yerinde mühendis verir" yetki beyanı gibi okunduğu için ("mühendis tamam derse usta başlar"; B02 "proje, ruhsat ve malik
    //    onayı" ile çelişki) bu ifadeye çevrildi. J2'nin teknik amacı (dolgu duvar serbestçe kaldırılmaz) korunuyor; hukuki karar mercii
    //    (belediye ruhsatı — 3194 md. 21, kat malikleri — KMK) bilerek anılmadı. "Önce" sözcüğü L4–L5'e bırakıldı.
    // L4 (Nermin) çıkarım — "sonra usta" tek başına örtük izin gibi okunabilir → L5 düzeltir.
    // L5 "Önce bakarız. Kalkıp kalkamayacağı sonra belli olur." → [FİRMA] (firma uygulama tutumu; sonuç önceden verilmez).
    {
      type: 'board',
      transition: 'dip',
      board: {
        title: 'Duvara dokunmadan',
        layout: 'bullets',
        items: [
          {text: 'Beton perde sıvanınca duvar gibi görünür', at: 'L1+0.3'},
          {text: 'Yığma binada yükü duvarlar taşır', at: 'L2+0.3'},
          {text: 'Yerinde mühendis incelemeli', at: 'L3+0.3'},
        ],
      },
      // Varsayılan tahta kamerası (medium → `board` push-in) yatayda Nermin'in yüzünü sol kenarda ikiye bölüyordu (kontrol karesi
      // k800-y, 06.12.2026). → Yatay baştan sona `medium` (iki yüz + tahta tam; denetim sonrası 65 px sağa kaydırılmış hâli, aşağıda); dikeyde varsayılan davranış korunur (push-in iki yüzü
      // de kadrajda tutuyor, k800-d), Nermin'in satırından önce `medium`a dönülür.
      // Bağımsız denetim sonrası (06.12.2026): L1 "Taşıyıcı beton perde de…" (53 kr) yatayda tek satır alt yazı olarak Nermin'in yüzünün
      // sağ yarısını örtüyordu (k720-y; L5 de kenara değiyordu, k1080-y) → yatay kadraj OFFICE_MED_H (65 px sağa); dikey değişmedi.
      camera: [
        {at: 0, frame: {v: 'medium', h: OFFICE_MED_H}, move: 'cut'},
        {at: 'L1+0.3', frame: {v: 'board', h: OFFICE_MED_H}, move: 'slow', dur: 2.5},
        {at: 'L4-0.6', frame: {v: 'medium', h: OFFICE_MED_H}, move: 'ease', dur: 1.0},
      ],
      visitor: {
        who: 'nermin',
        expr: 'thinking',
        keys: [
          {at: 'L1+0.5', look: 'board'},
          {at: 'L3+0.6', look: 'elif'},
          {at: 'L4', expr: 'happy', exprDur: 14},
          {at: 'L5+0.6', expr: 'thinking', exprDur: 12},
          {at: 'L5.end', expr: 'happy', exprDur: 14},
        ],
      },
      lines: [
        {by: 'elif', text: 'Taşıyıcı beton perde de sıvanınca duvar gibi görünür.'},
        {by: 'elif', text: 'Yığma binada ise yükü duvarlar taşır.'},
        {by: 'elif', text: 'Bu yüzden duvarı yerinde mühendis incelemeli.', to: 'nermin'},
        {by: 'nermin', text: 'Yani önce mühendis, sonra usta.', to: 'elif'},
        {by: 'elif', text: 'Önce bakarız. Kalkıp kalkamayacağı sonra belli olur.', to: 'nermin'},
      ],
      tail: 0.5,
    },

    // ── 4) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────────
    // S2B02 / S3B01–S3B03 / S4B01–S4B02 ile aynı nötr cümle → [FİRMA]; yeni firma iddiası yok.
    {
      type: 'cta',
      transition: 'dip',
      title: 'Sorularınız için bize yazın.',
      lines: [{by: 'elif', text: 'Sorularınız için bize yazın.'}],
    },
  ],
  caption:
    'Salonla mutfak arasındaki duvarı kaldırmak mı istiyorsunuz? Bir duvarın kaldırılıp kaldırılamayacağı görünüşünden anlaşılmaz. ' +
    'Betonarme bir binada sıvanın altında kolon olabilir; perde denen taşıyıcı betonarme eleman da sıvanınca sıradan bir duvar gibi ' +
    'görünür. Kolon ya da perde içermeyen sıradan bir duvar da depremde binanın davranışını etkileyebilir. Yığma binalarda ise yükü ' +
    'duvarlar taşır. Bu yüzden duvara dokunmadan önce yerinde inceleme yapan bir inşaat mühendisinin değerlendirmesi gerekir. ' +
    'Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#Tadilat', '#TaşıyıcıSistem', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Bir duvarın ne olduğu (dolgu, kolon/perde içeren ya da taşıyıcı duvar) görünüşünden anlaşılmaz; elemanın türü yerinde incelemeyle belirlenir. (Bu iddia tahta ve caption ile verilir; kesit görseli temsilîdir, kolon köşedeki pilaster olarak çizilir ve sahne 2 sesi bu iddiayı kesite bağlamaz — bağımsız denetimde 06.12.2026 eski "Sıvanın altında, duvarın ucunda bir kolon var." bağlantısı kaldırıldı, S4B03-M1.)',
      source:
        'TBDY-2018 (RG 18/3/2018-30364 Mük. eki) §15.2.4.1 (röleve "tüm betonarme elemanların ve bölme duvarlarının her kattaki yerini ve malzemesini" içerir), ' +
        '§15.2.10.3 (yığma binada duvar malzemesi sıvası kaldırılarak gözle tespit edilir) — ayna alomaliye.com PDF, önceki oturumun yerel kopyası (scratchpad/s3/dl/tbdy.txt); ' +
        'Arslan 2025, Ç.Ü. Müh. Fak. Derg. 40(2), s. 406 (S1B04 kaynak notundan, ikincil).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Taşıyıcı beton perde de sıvanınca duvar gibi görünür. (Tahta: "Beton perde sıvanınca duvar gibi görünür"; caption: "perde denen taşıyıcı betonarme eleman da sıvanınca sıradan bir duvar gibi görünür". Perde: duvar biçimli düşey taşıyıcı betonarme eleman.)',
      source:
        'Mühendislik gerekçesi (bu sözcüklerle söyleyen kaynak bulunamadı): TBDY-2018 §7.6.1.2 — perdeler, planda uzun kenarının kalınlığına oranı en az altı olan düşey taşıyıcı sistem elemanlarıdır (duvar biçimli taşıyıcı); ' +
        '§15.2.4.1 (eleman türü rölevede belirlenir) — ayna alomaliye.com PDF, önceki oturumun yerel kopyası (scratchpad/s3/dl/tbdy.txt). Arka plan: §7.6.9 perdede boşluk ancak belirli koşullarla (yeni tasarım kuralı; mevcut binaya uygulanması yorum ister). ' +
        '"Taşıyıcı beton" açıklaması bağımsız denetimde (06.12.2026, S4B03-F2) eklendi; §7.6.1.2 tanımıdır, yeni iddia değildir. Seste/tahtada yer darlığından "beton", caption\'da "betonarme" kullanıldı. Gürkan Bey onayına bağlı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Yığma binada yükü duvarlar taşır.',
      source:
        'TBDY-2018 §11.1.2 (a)–(d): yığma bina türlerinde "taşıyıcı duvarlar" kargir birim ve harçla oluşturulur; §11.5.3 + Şekil 11.3: taşıyıcı duvarlarda bırakılacak kapı/pencere boşlukları kurallara bağlıdır ' +
        '(yeni yapı tasarım kuralı: §11.1.1 kapsamı "inşa edilecek" yığma binalar; mevcut binada boşluk açmaya uygulanması mühendislik yorumu ister → yalnız arka plan; bağımsız denetimde 06.12.2026 eklendi, S4B03-M3). ' +
        'Ayna alomaliye.com PDF, önceki oturumun yerel kopyası (scratchpad/s3/dl/tbdy.txt). ' +
        'Not: §11.5.1 (taşıyıcı sayılacak duvarlar Tablo 11.4 şartlarını sağlar) yüzünden önerideki "duvarlar taşıyıcıdır" yerine bu ifade kullanıldı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kesit sahnesi: "Kolon şurada. Tuğla duvar da depremde binayı etkileyebilir." / caption: "Kolon ya da perde içermeyen sıradan bir duvar da depremde binanın davranışını etkileyebilir." (dolgu duvar "serbestçe kaldırılır" denmez; kolon S1B04\'te gösterilen pilaster, görsel temsilî).',
      source:
        'TBDY-2018 §3.6.2.3 (dolgu duvar alanları zayıf kat değerlendirmesinde), §7.3.8 ("dolgu duvarlarında kolonlar arasında bırakılan boşluklar nedeni ile" kısa kolon), ' +
        '§15.10.4 ve EK 15C.1 (betonarme çerçeve içindeki bölme/dolgu duvarların rijitliği ve kesme dayanımı güçlendirme yöntemiyle arttırılabilir → dolgu duvar güçlendirme sisteminin parçası olabilir) — ayna alomaliye.com PDF, önceki oturumun yerel kopyası (scratchpad/s3/dl/tbdy.txt); ' +
        'Bayrak ve ark. 2020, OKÜ Fen Bil. Enst. Derg. 3(1):24–28, s. 24 (dolgu çerçeve davranışını etkiler; S1B04 notundan, ikincil). ' +
        'Bağımsız denetimde (06.12.2026, S4B03-M1, F3): kesit sesi eski "Sıvanın altında, duvarın ucunda bir kolon var." / "Hiç belli olmuyormuş." yerine dolgu duvarın kendisine bağlandı; caption\'daki eski "Kolon ya da perde görünmese bile duvar, binanın davranışında rol oynayabilir." cümlesi mantıkça tek mesajla çeliştiği için değişti. ' +
        '"Depremde" sözcüğü §3.6.2.3 / §7.3.8 bağlamına dayanır — Gürkan Bey görmeli.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bu yüzden duvarı yerinde mühendis incelemeli. (Tahta: "Yerinde mühendis incelemeli"; caption: "Bu yüzden duvara dokunmadan önce yerinde inceleme yapan bir inşaat mühendisinin değerlendirmesi gerekir.")',
      source:
        'Firma uygulama tutumu / mühendislik gerekçesi: TBDY-2018 §15.2.4.1 (eleman türü yerinde rölevede), §15.10.4 + EK 15C.1 (dolgu duvar güçlendirmenin parçası olabilir) — ayna alomaliye.com, yerel kopya tbdy.txt. ' +
        'Yetki beyanı değildir: bağımsız denetimde (06.12.2026, S4B03-M2 + F1) eski "Kararı yerinde mühendis verir" bu ifadeye çevrildi (B02 "proje, ruhsat ve malik onayı" ile çelişmesin diye). ' +
        'Nihai izin mühendiste değildir: 3194 sk. İmar Kanunu md. 21\'e göre ruhsatlı yapıdaki değişiklik yeniden ruhsata bağlıdır; ruhsattan muaf olanlar yalnız taşıyıcı unsuru etkilemeyen tadilatlardır; ayrıca 634 sk. KMK md. 18–19. Bu bilgi ekranda bilerek anılmadı. ' +
        'md. 21 metni İTÜ ders kopyasından okundu (web.itu.edu.tr/yamanhak/ders/uyg/k-imar.pdf): İKİNCİL, konsolidasyon tarihi belirsiz, mevzuat.gov.tr\'den doğrulanmalı; KMK metni açılmadı. Gürkan Bey onayına bağlı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Önce bakarız. Kalkıp kalkamayacağı sonra belli olur.',
      source: 'Firma uygulama tutumu (Gürkan Bey onayı gerekir): inceleme öncesinde sonuç (kaldırılabilir/kaldırılamaz) verilmez.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Sorularınız için bize yazın."',
      source: 'Firma beyanı — S2B02, S3B01, S3B02, S3B03, S4B01, S4B02 kapanışıyla aynı nötr cümle; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
