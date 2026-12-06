// Sezon 4 · Bölüm 4 — "Üst kattayım: tespit beni de ilgilendirir mi?"
//   (bağımsız denetimde (06.12.2026) eski başlık "Benim katım sağlam: tespit beni ilgilendirir mi?" bu oldu: başlık bölüm boyunca
//   ekranda kalıyor ve sağlamlığı tırnaksız, yerleşik bir öncül gibi söylüyordu (örtük güvence; S2B03 "Gözle tespit olmaz" ile
//   çelişiyordu); konuşmadaki "dairem" ile "katım" da tutmuyordu.)
// Kaynak öneri: SEZON4-ONERILER.md → "### E. Benim katım sağlam" (20 puan; kadro Nermin'e verildi, street sahnesi çıkarıldı).
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Riskli yapı tespiti tek bir daire için değil, binanın tamamı için yapılır ve rapor bina için düzenlenir. Taşıyıcı
// sistem çatıdan temele kadar bir bütündür; üst katların yükü de alttaki katlardan geçer (bağımsız denetimde (06.12.2026) bu notta kalan
// "kolonlardan" düzeltildi: seste ve tahtada bilerek "katlardan" deniyor, aşağıda [TBDY] ve sources[4]).
//
// HİKÂYE: Sabah apartman girişi. Elif kapıdan girer; beşinci katta oturan Nermin Teyze onu karşılar: "dairem sağlam görünüyor,
// merak ediyorum, tespit beni de ilgilendirir mi?" (kanca, merak tonu) → Elif: "İlgilendirir. Bina tek parça çalışır." → ofiste
// tahtada üç katlı çerçeve çizilir: yük çatıdan temele iner, sizin katınızın yükü de alttaki katlardan geçer, tespit daire için değil
// bina için yapılır → Nermin'in çıkarımı ("tespit hepimizi ilgilendiriyor") → Elif: sonuç bütün bina için çıkar → nötr kapanış.
//
// MARKA/İÇERİK KURALLARI (öneri metnindeki jüri düzeltmeleri ve kaçınılacaklar):
//  · Yalnız kaynakta okunan "tespit yapı hakkında yapılır, rapor bina için düzenlenir" hükmüne dayanılır (J2, J3). "Bir kat riskliyse
//    bina riskli" ekrana, sese ve paylaşım metnine KONMADI (J1, J2): kaynağı ikincil ve yöntem bina sınıfına göre değişiyor (aşağıda
//    [RYT] arka plan notu). "Tüm katlar hesaplanır" denmedi (J2).
//  · Başvuru (kim yaptırır, nasıl başvurulur, masraf) hiç açılmadı (J2). Sonucun hukuki etkileri (karar çoğunluğu, tahliye, yıkım,
//    tapu şerhi) anlatılmadı: elenen "Karar kimde?" fikrine kayma yok. Bu yüzden `notice` (duyuru kâğıdı) kullanılmadı.
//  · Zemin kat malikleri, dükkân sahipleri suçlanmaz; zemin kat kolonu vurgusu, sokak kesiti (xray) yok (J3; S2B01 ile çakışmasın).
//  · Derzli bloklara ve sitelere genelleme yok: ses ve tahta tek bir binadan söz eder ("bina", "binanın"); "site", "blok" denmez.
//  · Nermin'in sorusu bencillik değil merak gibi kurulur ("Merak ediyorum, …"); ifadesi endişe değil, düşünceli/meraklı.
//  · Örtük güvence ya da korku yok: Elif "riskli olabilir" demez, "sizin kat güvende" de demez; yalnız tespitin kapsamını anlatır.
//    Nermin'in çıkarım ve kapanış satırlarında ifadesi nötr (S3B03 denetimi: endişeli konuya sevinç güvence gibi okunuyordu); Elif
//    tahtada motorun varsayılan oyunculuğunda (son satırda kontrol karesi k850'de nötr görünüyor).
//  · Ekranda rakam, madde numarası, tarih yok. "Beşinci kat" yalnız seste, yazıyla (kurgu; Nermin'in S4B01'deki dairesiyle tutarlı).
//  · Önceki bölümlerle satır tekrarı yok: S1B01'in tespit, S3B02'nin rapor satırları, S4B01'in "beşinci katta" kancası farklı cümle.
//
// YERLEŞİM NOTU (koda göre doğrulandı; src/sets/Entrance.tsx ENTRANCE.spots / frames, src/components/s2/scenes.tsx boardToDialog):
//  · Kapı setin SOLUNDA (geom.ts DOOR x 90–560). `elifDoor` (330, 1815) kapı eşiğinde, sağa bakar; `nerminDoorV` (720, 1905) sola,
//    Elif'e döner (yalnız dikey için tasarlı). Yatayda setin hazır `nermin` (980) noktası kullanıldı, `flip: true` ile Elif'e döner.
//  · `doorArrival` iki yönde de elifDoor + Nermin'i alır. `nerminMedium` dikeyde x 672–1347'yi gösterir; nerminDoorV (720) orada kenarda
//    kesilirdi → dikey yakın plan serbest kadraj (NERMIN_V_CLOSE), yatay setin `nerminMedium` kadrajı (x 547–1613, Nermin 980 ortada).
//  · Tahta sahnesinin yatay kamerası S4B02'deki çözümle kuruldu: ziyaretçi konuşurken varsayılan `medium`/`board` kadrajında yüzü alt
//    yazının arkasında ya da kenarda yarım kalıyordu (ICERIK-ONAY-SEZON3 madde 6, S4B02 k850-y/k990-y). Dikey varsayılan kalır.
//  · Konuşma balonu kullanılmadı: dikey ve yatay girişte balon ilan panosunun başlığını örtme riski taşıyor (S3B01, S3B05, S4B01 notu).
//
// KAYNAKLAR (06.12.2026'da bu bölüm için okundu; erişim yolu her birinde yazılı):
//  [Y7]   6306 Uygulama Yönetmeliği, 4/2/2026 (RG 33158) sonrası konsolide metin — AYNA alomaliye.com .doc; önceki oturumda indirilmiş,
//         LibreOffice ile metne çevrilmiş YEREL kopya (scratchpad/s3/dl/yon2026.txt), bu oturumda yeniden okundu. mevzuat.gov.tr bu
//         oturumda da zaman aşımı verdi (curl, 20 sn) → güncel konsolide metinle karşılaştırılmadı.
//         · md. 7/1 (Değişik: RG 21/5/2024-32552): "Riskli yapı tespiti; kendi başına kullanılabilen, üstü örtülü ve insanların içine
//           girebilecekleri … yapılar hakkında yapılır." → tespitin konusu yapıdır (bina), bağımsız bölüm (daire) değil.
//         · md. 7/3: "… her yapı için sadece bir adet riskli yapı tespiti raporu düzenlenebilir." (itiraz/yargı kararı, gerçeğe aykırılık,
//           somut bir hadise istisnaları sayılı) ve son cümle: "Riskli yapı tespit raporunda, tespite konu binanın Ulusal Adres Veri
//           Tabanında belirtilen adresinin ve bina kodunun yer alması zorunludur." → rapor bina için düzenlenir, binanın kimliğini taşır.
//         · md. 3/1-(g): "Riskli yapı: … yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere dayanılarak tespit edilen
//           yapıyı veya yapıları" → sonuç (riskli olup olmadığı) yapı için çıkar. md. 3/1-(ğ) "Taşınmaz" tanımı, kat mülkiyeti
//           kütüğüne kayıtlı bağımsız bölümleri ayrıca sayar; Yönetmelikte ayrı bir "bağımsız bölüm" tanımı yok, riskli yapı tanımı (g)
//           "yapı" üzerinden kurulur. (Bağımsız denetimde (06.12.2026) eski "md. 3/1-(ğ) 'bağımsız bölüm' ayrı tanımlıdır" notu bu
//           oldu: yerel metinde (ğ) bendi "Taşınmaz" tanımıdır, md. 3'te (a–j) "bağımsız bölüm" diye bir bent yok — yanlış madde atfıydı.)
//  [TBDY] Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.) — resmigazete.gov.tr erişilemedi; AYNA alomaliye.com PDF'inin
//         önceki oturumda indirilmiş YEREL metni (scratchpad/s3/dl/tbdy.txt; ICERIK-ONAY-SEZON3'teki erişim kaydı tartışması geçerli):
//         · §4.4.4.1, Denk.(4.11)–(4.12): taşıyıcı elemanlar düşey yükleri (G, Q) ve deprem etkisini birlikte içeren yük birleşimleriyle
//           tasarlanır.
//         · §4.7.2.1, Denk.(4.21): toplam eşdeğer deprem yükü (taban kesme kuvveti) "bina katlarına etkiyen eşdeğer deprem yüklerinin
//           toplamı" → tabandaki elemanlar bütün katlardan gelen etkiyi taşır.
//         · §4.5.6.1: kat döşemeleri eylemsizlik kuvvetlerini düşey taşıyıcı elemanlara aktaran ve deprem yüklerini bunlar arasında
//           dağıtan yatay elemanlardır. Bilgilendirme Eki (bağlayıcı değil, tavsiye) 3A.2.1: düzenli/simetrik sistemde kuvvetler "en uygun
//           biçimde … aktarılabilir"; 3A.2.2: sistem düşeyde de düzenli "düzenlenmelidir" → taşıyıcı sistem katları birbirine bağlayan bütündür.
//           (Bağımsız denetimde (06.12.2026) eski "Ek 3A.2.1 … Ek 3A.2.2" notu bu oldu: Ek 3A bir BİLGİLENDİRME EKİ'dir, 3A.2.1 koşullu
//           "aktarılabilir", 3A.2.2 yeni tasarıma "düzenlenmelidir" tavsiyesi; bağlayıcı bölümdeki doğrudan hüküm §4.5.6.1 eklendi.)
//         · §4.7.2.1'deki toplam YATAY eşdeğer deprem yüküdür (düşey yük değil); düşey yükün (G, Q) üst kattan alt katlara inmesini TBDY
//           bu sözlerle yazmaz, temel statik bilgisidir (bağımsız denetimde (06.12.2026) sources[4]'te bu ayrım yazıya geçirildi).
//         → "Yük çatıdan temele kadar iner", "Sizin katınızın yükü de alttaki katlardan geçer", "Bina tek parça çalışır" cümlelerini
//         yönetmelik bu sözlerle söylemez: sade dile çeviri, MÜHENDİSLİK GEREKÇESİ, Gürkan Bey onayına bağlı (öneri metni de böyle diyor).
//  [RYT]  RYTEİE-2019 (Uyg. Yön. Ek-2) — YALNIZ ARKA PLAN, ekrana çıkmaz. Birincil metin bu oturumda da açılamadı (webdosya.csb.gov.tr:
//         curl TLS hatası, WebFetch 503). Okunanlar:
//         · İKİNCİL: Demirbaş, Çelik, Oran (2025), "6306 Sayılı Kanun Kapsamında Sunulan Riskli Yapı Tespit Yöntemiyle Az Katlı Betonarme
//           Binaların Değerlendirilmesi…", Fırat Üniv. Müh. Bil. Derg. 37(1):363–376 (dergipark PDF, WebFetch ile indirildi, pdftotext):
//           az katlı betonarmede rölöve "inceleme katı ve bodrum katında" alınır; "bina üzerinde herhangi bir katın riskli bulunması
//           halinde bina riskli bina olarak değerlendirilmelidir"; yöntem bina yükseklik sınıfına (az/orta/yüksek katlı) göre değişir.
//         · İKİNCİL: TMMOB JMO'nun 21/6/2019 değişikliği aktarımı (yerel jmo.txt): 7.1.1 (yığma) "Bina taşıyıcı sistem özellikleri,
//           inceleme katında ve tüm bodrum katlarda alınacak rölöveler ile belirlenecektir."
//         · YÜRÜRLÜKTE DEĞİL: RYTEİE-2013 (yerel fao151376.txt) §3.1.1 kritik kat, §3.4.3 bina modeli kritik katın çoğaltılmasıyla,
//           §3.5.3 "Herhangi bir katın riskli çıkması durumunda bina Riskli Bina olarak kabul edilecektir."
//         → Kat değerlendirmesi bina sonucuna yansıyor gibi görünüyor, ama yöntem ayrıntısı birincil metinden doğrulanmadı ve az/orta
//         katlı ayrımı var: jüri kararı gereği hiçbir satırın dayanağı yapılmadı (Gürkan Bey soru 4).
//  [FİRMA] Kapanış "Sorularınız için bize yazın." (S2B02, S3B01–S3B03, S4B01, S4B02 ile aynı) — firmaca teyit.
//
// BİLEREK KULLANILMAYANLAR: "bir kat riskliyse bina riskli" (J1, J2; yalnız ikincil kaynak + yürürlükte olmayan 2013 metni);
// "tüm katlar hesaplanır / incelenir" (J2; 2013'te kritik kat, 2019 az katlıda inceleme katı + bodrum); kritik kat / inceleme katı
// terimleri; "her yapı için tek rapor" kuralı ve istisnaları (seste/ekranda ikinci mesaj olur; yalnız kaynak notunda); başvuru, masraf,
// malik onayı; karar çoğunluğu, tahliye, yıkım, tapu bildirimi (S3B02'de var; "Karar kimde?" elendi); zemin kat ve dükkân; derzli
// bloklar ve siteler; sokak seti, xray, `highlightColumn`; `notice` duyuru kâğıdı; konuşma balonu (pano başlığını örtme riski).
import type {Episode2} from '../../types';

// Dikey yakın plan: nerminDoorV (720) solda-ortada; görünen x ≈ 470–1190, y ≈ 810–2090 (x 760'ta Elif'in kolu sol kenarda dilim gibi kalıyordu, k230-d) (setin `nerminMedium`'u x 672'den başlar, keserdi).
const NERMIN_V_CLOSE = {x: 830, y: 1450, zoom: 1.5};
// Tahta sahnesi, yatay: tahta + Elif (S4B02 ile aynı, ziyaretçi sol kenarda yarım kalmasın) ve ziyaretçinin konuştuğu tepki planı.
const BOARD_H = {x: 1450, y: 960, zoom: 1.3};
// Tepki planı S4B02'deki {x 640, zoom 1.6}'dan daraltıldı: o kadrajda sağ kenarda tahta yazısı yarım kesik görünüyordu (k770-y).
const VISITOR_H = {x: 600, y: 1290, zoom: 1.8};

export const s4e04: Episode2 = {
  id: 'S4B04-Tespit-Binanin-Tamami',
  number: 4,
  season: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Üst kattayım: tespit beni de ilgilendirir mi?',
  status: 'taslak',
  scenes: [
    // ── 1) APARTMAN GİRİŞİ (sabah) · kanca: "tespit beni de ilgilendirir mi?" ─────────────────────────────────────────────
    // L1, L2 (Nermin) — kurgusal durum ve soru; iddia yok ("beşinci kat" kurgu, yalnız seste).
    // L3 "İlgilendirir. Bina tek parça çalışır." → cevap [Y7] md. 7/1, 7/3 (tespit yapı hakkında yapılır, rapor bina için);
    //    "tek parça çalışır" [TBDY] §4.5.6.1, Bilgilendirme Eki 3A.2 (tavsiye), §4.7.2.1 üzerinden MÜHENDİSLİK GEREKÇESİ (öneri metnindeki cümle) — Gürkan Bey soru 1.
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'morning', props: {doorOpen: 0}},
      lead: 1.3,
      cast: {
        nermin: {
          spot: {v: 'nerminDoorV', h: 'nermin'},
          flip: true,
          expr: 'happy',
          arms: 'clasp',
          keys: [
            {at: 'L1+0.3', arms: 'explain'},
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L2', expr: 'thinking', exprDur: 14},
            {at: 'L3+0.9', expr: 'surprised', exprDur: 10},
            {at: 'L3.end', expr: 'thinking', exprDur: 14},
          ],
        },
        elif: {
          spot: 'elifDoor',
          enter: {from: 'left', at: 0, dur: 1.4},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L2+0.6', expr: 'neutral', exprDur: 14},
            {at: 'L3+0.5', arms: 'explain'},
            {at: 'L3.end', arms: 'rest'},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'doorArrival', move: 'cut'},
        {at: 'L2-0.2', frame: {v: NERMIN_V_CLOSE, h: 'nerminMedium'}, move: 'slow', dur: 2.6},
        {at: 'L2.end', frame: 'doorArrival', move: 'ease', dur: 1.0}, // video kontrolü (06.12.2026): L3-0.3'te açılınca Elif cevaba yarım kadrajda başlıyordu (yatayda gövdesiz el)
      ],
      // Kapı Elif girerken açılır ve açık kalır (eşikteki Elif'in önünden kanat geçmesin).
      setKeys: [{at: 0, doorOpen: 1, dur: 0.5}],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, benim dairem beşinci katta, sağlam görünüyor.', to: 'elif'},
        {by: 'nermin', text: 'Merak ediyorum, tespit beni de ilgilendirir mi?', to: 'elif'},
        {by: 'elif', text: 'İlgilendirir. Bina tek parça çalışır.', to: 'nermin'},
      ],
      tail: 0.7,
    },

    // ── 2) OFİS · tahta: bina tek bir bütün (üç katlı çerçeve diyagramı, etiketsiz) ───────────────────────────────────────
    // L1 / madde 1 "Binanın yükü çatıdan temele kadar iner." → [TBDY] §4.4.4.1, §4.7.2.1, §4.5.6.1, Bilgilendirme Eki 3A.2 (tavsiye) —
    //    MÜHENDİSLİK GEREKÇESİ (sade dil).
    // L2 / madde 2 "Sizin katınızın yükü de alttaki katlardan geçer." (madde: "Alttaki katlardan geçer") → düşey yükün inmesi temel
    //    statik bilgisi; [TBDY] yalnız dolaylı: §4.7.2.1 (taban kuvveti katlara etkiyen YATAY eşdeğer deprem yüklerinin toplamı, düşey yük
    //    değil), §4.4.4.1 (G, Q ve deprem etkisi aynı yük birleşiminde; yük yolunu tanımlamaz) — MÜHENDİSLİK GEREKÇESİ (bağımsız denetimde
    //    (06.12.2026) eski "taban kuvveti bütün katların toplamı / düşey yükler" aktarımı yatay/düşey ayrımı yazılarak düzeltildi); öneri
    //    metninde "Gürkan Bey onayına bağlı" diye yazılı (soru 2). Diyagram çerçeveyi gösterir; ok/etiket çizilmez, callout yok (yük okunu
    //    çizen bir diyagram yok, uydurma görsel eklenmedi).
    // L3 / madde 3 "Tespit de daire için değil, bina için yapılır." (madde: "Tespit daire için değil, bina için") → [Y7] md. 7/1 (tespit
    //    yapı hakkında), md. 7/3 (rapor yapı için, binanın adresi ve bina kodu). "Bu yüzden" bilerek denmedi: tespitin bina için yapılması
    //    yönetmelik hükmüdür, yük yolunun sonucu gibi sunulmadı (mühendislik gerekçesi ile mevzuat hükmü birbirine bağlanmadı).
    // L4 (Nermin) "Yani tespit hepimizi ilgilendiriyor." çıkarım — yeni iddia yok (bağımsız denetimde (06.12.2026) eski "Yani tespit
    //    hepimizin konusu." bu oldu: "X hepimizin konusu" doğal söyleyiş değil; yeni hâli açılıştaki "ilgilendirir mi?" sorusunu kapatır).
    // L5 "Evet. Sonuç bütün bina için çıkar." → [Y7] md. 3/1-(g), md. 7/3.
    {
      type: 'board',
      transition: 'dip',
      time: 'morning',
      lead: 1.2, // çerçeve diyagramı ilk satırdan önce çizilmeye başlasın
      board: {
        title: 'Bina tek bir bütün',
        layout: 'bullets',
        diagram: {name: 'frame', at: 0.4},
        // İlk iki madde tek satır (≤ 23 karakter): dikeyde diyagramlı tahtada üç madde de iki satıra kırılınca üçüncü maddenin ikinci
        // satırı kesiliyordu ("Rapor daire için" görünüyordu, kontrol karesi k690-d). Öneri metnindeki maddeler bu yüzden kısaldı;
        // ikinci madde birinciyi sürdürür (öznesi "yük"). Bağımsız denetimde (06.12.2026) üçüncü madde "Rapor daire için değil, bina
        // için" → "Tespit daire için değil, bina için" oldu: ses L3 "tespit" derken ekran "rapor" yazıyordu, seste "rapor" hiç geçmiyor;
        // madde sesle aynı özneye alındı (34 kr, iki satır beklenir: "Tespit daire için / değil, bina için"; dikey kontrol karesi yeniden alındı).
        items: [
          {text: 'Yük çatıdan temele iner', at: 'L1+0.3'},
          {text: 'Alttaki katlardan geçer', at: 'L2+0.3'},
          {text: 'Tespit daire için değil, bina için', at: 'L3+0.3'},
        ],
      },
      camera: [
        {at: 0, frame: 'medium', move: 'cut'},
        {at: 0.35, frame: {v: 'board', h: BOARD_H}, move: 'ease', dur: 1.0},
        {at: 'L4-0.15', frame: {v: 'board', h: VISITOR_H}, move: 'cut'},
        {at: 'L5-0.15', frame: {v: 'board', h: BOARD_H}, move: 'cut'},
      ],
      visitor: {
        who: 'nermin',
        expr: 'thinking',
        keys: [
          {at: 'L1+0.5', look: 'board'},
          {at: 'L2+0.4', look: 'elif'},
          {at: 'L3+0.6', look: 'board'},
          {at: 'L4-0.2', look: 'elif', expr: 'neutral', exprDur: 14},
        ],
      },
      lines: [
        {by: 'elif', text: 'Binanın yükü çatıdan temele kadar iner.'},
        {by: 'elif', text: 'Sizin katınızın yükü de alttaki katlardan geçer.', to: 'nermin'},
        {by: 'elif', text: 'Tespit de daire için değil, bina için yapılır.'},
        {by: 'nermin', text: 'Yani tespit hepimizi ilgilendiriyor.', to: 'elif'},
        {by: 'elif', text: 'Evet. Sonuç bütün bina için çıkar.', to: 'nermin'},
      ],
      tail: 0.9,
    },

    // ── 3) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────────
    // S2B02, S3B01–S3B03, S4B01, S4B02 ile aynı nötr cümle (öneri metni) → [FİRMA].
    {type: 'cta', title: 'Sorularınız için bize yazın.', lines: [{by: 'elif', text: 'Sorularınız için bize yazın.'}]},
  ],
  caption:
    '"Benim dairem üst katta, sağlam görünüyor; tespit beni de ilgilendirir mi?" İlgilendirir. Riskli yapı tespiti tek bir daire ' +
    'için değil, bina için yapılır; rapor da bina için düzenlenir ve raporda binanın adresi ile bina kodu yer alır. Binayı taşıyan ' +
    'sistem çatıdan temele kadar birbirine bağlı bir bütündür: üst katların yükü de alttaki katlardan geçerek temele iner. Bu yüzden ' +
    'tespit, hangi katta oturursanız oturun binadaki herkesi ilgilendirir. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#RiskliYapıTespiti', '#KentselDönüşüm', '#KatMalikleri'],
  sources: [
    {
      claim: 'Riskli yapı tespiti tek bir daire için değil, bina (yapı) için yapılır ("Tespit beni de ilgilendirir mi?" — "İlgilendirir."; "Tespit de daire için değil, bina için yapılır."; tahta: "Tespit daire için değil, bina için"; Nermin: "Yani tespit hepimizi ilgilendiriyor.").',
      source:
        '6306 Uyg. Yön. md. 7/1 (Değişik: RG 21/5/2024-32552): "Riskli yapı tespiti; kendi başına kullanılabilen, üstü örtülü … yapılar hakkında yapılır." — 4/2/2026 konsolide metin, ' +
        'ayna alomaliye.com .doc (önceki oturumda indirilmiş yerel kopya, bu oturumda yeniden okundu; mevzuat.gov.tr zaman aşımı, güncel metinle karşılaştırılmadı).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Rapor bina için düzenlenir; raporda binanın adresi ve bina kodu yer alır (ekranda ve seste yok; caption ve L5 "Sonuç bütün bina için çıkar" dayanağı — bağımsız denetimde (06.12.2026) tahtadaki "Rapor daire için değil, bina için" maddesi sesle eşlensin diye "Tespit …" oldu).',
      source:
        '6306 Uyg. Yön. md. 7/3: "… her yapı için sadece bir adet riskli yapı tespiti raporu düzenlenebilir." (istisnalar sayılı; ekranda yok) ve son cümle "Riskli yapı tespit raporunda, ' +
        'tespite konu binanın Ulusal Adres Veri Tabanında belirtilen adresinin ve bina kodunun yer alması zorunludur." — ayna alomaliye.com .doc, yerel kopya.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Sonuç bütün bina için çıkar ("Evet. Sonuç bütün bina için çıkar.").',
      source:
        '6306 Uyg. Yön. md. 3/1-(g): riskli yapı, "… tespit edilen yapıyı veya yapıları"; md. 7/3 (her yapı için yalnızca bir riskli yapı tespit raporu; raporda binanın Ulusal Adres Veri Tabanındaki adresi ve bina kodu yer alır) — ayna alomaliye.com .doc, yerel kopya. ' +
        'Bağımsız denetimde (06.12.2026) eski "(bağımsız bölüm md. 3/1-(ğ)\'de ayrı tanımlı)" atfı silindi: (ğ) bendi "Taşınmaz" tanımıdır (kat mülkiyeti kütüğüne kayıtlı bağımsız bölümleri ayrıca sayar), Yönetmelikte ayrı bir "bağımsız bölüm" tanımı yok. ' +
        'Kat değerlendirmesinin bina sonucuna nasıl yansıdığı (RYTEİE-2019) bilerek anlatılmadı; birincil metin okunamadı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bina tek parça çalışır; binanın yükü çatıdan temele kadar iner.',
      source:
        'MÜHENDİSLİK GEREKÇESİ (sade dil), doğrudan bu sözlerle bir mevzuat cümlesi yok: TBDY-2018 (RG 18/3/2018-30364 Mük. eki) §4.5.6.1 (kat döşemeleri, katlardaki kütlelerin eylemsizlik kuvvetlerini düşey taşıyıcı sistem elemanlarına aktaran ve deprem yüklerini bu elemanlar arasında dağıtan yatay taşıyıcı elemanlardır), ' +
        '§4.4.4.1 (düşey yükler ve deprem etkisi birlikte), §4.7.2.1 (taban kesme kuvveti katlara etkiyen yatay eşdeğer deprem yüklerinin toplamı); ayrıca Bilgilendirme Eki 3A.2.1–3A.2.2 (bağlayıcı değil, tasarım tavsiyesi: planda ve düşeyde düzenli sistemde kuvvetler düşey taşıyıcılara "en uygun biçimde … aktarılabilir"; sistem düşeyde de düzenli "düzenlenmelidir") — ' +
        'ayna alomaliye.com PDF\'inin yerel metni (resmigazete.gov.tr erişilemedi). Bağımsız denetimde (06.12.2026) eski "Ek 3A.2.1 (… aktarılır), Ek 3A.2.2" aktarımı bu oldu: Ek 3A tavsiye niteliğinde bilgilendirme ekidir ve "aktarılabilir" der; bağlayıcı bölümdeki §4.5.6.1 eklendi. ' +
        'Gürkan Bey onayına bağlı. Derzle ayrılmış bloklar için geçerli değildir; bölümde genelleme yapılmadı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Üst katın yükü alt katlardan geçer ("Sizin katınızın yükü de alttaki katlardan geçer."; tahta: "Alttaki katlardan geçer").',
      source:
        'MÜHENDİSLİK GEREKÇESİ (sade dil): düşey yükün (G, Q) üst kattan alt katlara inmesini TBDY bu sözlerle söylemez; bu bir statik ilkedir ve sade ifadesi Gürkan Bey onayına bağlıdır. Mevzuatta yalnız dolaylı dayanak var: TBDY-2018 (RG 18/3/2018-30364 Mük. eki) §4.7.2.1, Denk.(4.21) (tabandaki toplam eşdeğer deprem yükü = bina katlarına etkiyen YATAY eşdeğer deprem yüklerinin toplamı + tepe ek yükü ΔFNE; düşey yük değil), ' +
        '§4.4.4.1, Denk.(4.11)–(4.12) (G, Q ve deprem etkisi aynı yük birleşiminde; yük yolunu tanımlamaz). Ayna alomaliye.com PDF\'inin yerel metni (resmigazete.gov.tr erişilemedi). ' +
        'Bağımsız denetimde (06.12.2026) eski "tabandaki toplam eşdeğer deprem yükü bütün katların yüklerinin toplamı … (G, Q düşey yükleri)" aktarımı bu oldu: "katların yükleri" ağırlık gibi okunuyordu, oysa Denk.(4.21) yatay deprem kuvvetidir. ' +
        'SEZON4-ONERILER.md (E): "sade ifadesi Gürkan Bey onayına bağlı". Önerideki "Üst katın yükünü alt kolon taşır" bilerek "alt katlardan geçer" oldu: yığma binada kolon yoktur, perdeli binada yükü perdeler de taşır (S3B02 denetimindeki betonarme/yığma genellemesi dersi).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Sorularınız için bize yazın."',
      source: 'Firma beyanı — S2B02, S3B01, S3B02, S3B03, S4B01, S4B02 kapanışıyla aynı cümle; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
