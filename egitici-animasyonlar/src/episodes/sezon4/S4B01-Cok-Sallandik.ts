// Sezon 4 · Bölüm 1 — "Depremde çok sallandık: binamız zayıf mı?"  (öneri: SEZON4-ONERILER.md → "B. Depremde çok sallandık", 22 puan)
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Hissettiğiniz sallantı tek başına binanın sağlam ya da zayıf olduğunu göstermez. Sarsıntının nasıl hissedildiğini
// depremin büyüklüğü ve uzaklığı, bulunduğunuz yerin zemini, kaçıncı katta olduğunuz ve binanın kendi özellikleri etkiler.
// Binanın durumunu his değil, yerinde inceleme gösterir.
//
// HİKÂYE: Sabah apartman girişi. Nermin Teyze (beşinci kat): "çok sallandık, binamız zayıf mı?" (kanca) ↔ Hasan Bey (zemin kat):
// "az hissettik, demek ki bina sağlam" (karşıt yanılgı). Elif kapıdan girer: "aynı binadasınız ama farklı hissettiniz" → kart:
// sarsıntıyı ne etkiler (dört madde, iki satırda söylenir) → girişte iki çıkarım (Nermin: sırf çok sallandık diye zayıf diyemeyiz;
// Hasan: az hissetmek de sağlam demek değil) → Elif'in güvencesi (yeni çatlak görürseniz bir mühendise baktırın) ve kapanış (binayı
// his değil, yerinde inceleme anlatır).
// Sezonun tek üçlü bölümü; iki yanılgıya eşit mesafe: ikisi de birer çıkarım satırı alır, Nermin'in endişesi sakin karşılanır.
//
// MARKA/İÇERİK KURALLARI: Deprem anı canlandırılmaz; kamera `shake`, çatırtı sesi, yıkım imgesi YOK. "Çok sallanmak hiçbir şey ifade
// etmez" gibi mutlak bir ifade YOK ("tek başına" denir). "Çok sallanan bina esnektir / zayıf değildir" yorumu YOK (kaynaksız, J2).
// Artçıların binayı "yorduğu" iddiası YOK. Ekranda ölçek adı, şiddet derecesi, büyüklük, tarih, madde numarası YOK; Sındırgı ve
// Balıkesir depremleri ekranda ve paylaşım metninde anılmaz (yalnız hedef kitle bağlamı). "Periyot" terimi kullanılmaz; dördüncü madde
// "Binanın kendi özellikleri" (J1, J3). Güvence satırı (J2) "his önemsizdir" okumasını önler; aciliyet / korku dili taşımaz.
// S3B05'in zemin satırları ("Bina, yükünü temeliyle zemine aktarır.", "Deprem de binaya zeminden gelir.", "Zeminin cinsi bu etkiyi
// değiştirebilir.") ve S2B03'ün kapanış satırı ("Sonra bu verilerle bina analiz edilir.") tekrar edilmedi; S1B04'ün "Hangisi olduğunu
// yerinde inceleme gösterir." satırından farklı cümle kuruldu. S2B05'in "Demek yaşına bakıp karar verilmez." / "Bunu yerinde yapılan
// inceleme gösterir." kalıbı da tekrar edilmedi: Nermin'in eski "Yani sallantıya bakıp karar verilmiyor." satırı bu kalıba çok yakındı,
// bağımsız denetimde (06.12.2026) değiştirildi (sahne 3 notu).
//
// BAĞIMSIZ DENETİM (06.12.2026) — uygulanan düzeltmeler:
//  · Sahne 2: tek cümle dört satıra bölünmüştü (küçük harfle başlayan, yüklemsiz alt yazılar; seslendirme satır satır üretildiği için
//    kesik liste riski). İki tam cümleye indirildi ("Sarsıntıyı …" kart başlığındaki soruya sesli cevap), kart maddeleri aynı kaldı;
//    maddeler satır içi zamanla (L1+…, L2+…) açılır.
//  · Sahne 3 L1 (Nermin): mutlak okunabilen ve S2B05 kalıbına yakın satır → "Yani sırf çok sallandık diye zayıf diyemeyiz."
//  · Sahne 3 L3 (Elif): kime baktırılacağı söylenmiyordu (ustaya / sıvacıya "baktırıp" kapatma riski) → "bir mühendise baktırın";
//    caption ve sources aynı şekilde güncellendi.
//  · hashtags: yalın "#Deprem" (canlı afet haber akışı etiketi) → "#DepremGüvenliği" (S1B01 ile aynı).
//  · sources: USGS VII "sarsıntıyı etkiler" dayanağından çıkarıldı (hasarı anlatır); USGS "yerden yere değişir" alıntısı aynı binadaki
//    farkın dayanağı değil, dış merkeze uzaklığın dayanağı olarak ayrıldı; TBDY Bölüm 15 dayanağına §15.1.6 kapsam sınırı eklendi.
//
// YERLEŞİM NOTU (koda göre doğrulandı, öneriden sapmalar):
//  · Öneri `elifDoor` + `enter: {from: 'right'}` + kadraj `twoShot → doorArrival` diyordu. Kodda kapı setin SOLUNDA (geom.ts DOOR x 90–560);
//    `doorArrival` yalnız elifDoor + nerminDoorV'yi alır, Hasan'ı almaz; `twoShot` (dikey x 864–1846) üç kişiye dar. Bu yüzden Elif soldan
//    (kapı tarafından, `doorOpen` ile) girer; üçlü için serbest kadraj (TRIO) ve dikeyde serbest noktalar kullanıldı. Ölçek setin
//    perspektif formülünden (entranceScaleAt) hesaplanır; yatayda Nermin/Hasan setin hazır `nermin`/`hasan` noktalarındadır.
//  · Konuşma balonu kullanılmadı: dikeyde Nermin'in balonu "İLAN PANOSU" başlığını örtüyordu (yerleşim denemesi karesi, 06.12.2026).
//  · Orta sahne `board` yerine aynı maddelerle `insert` kartı (`kind: 'card'`; S3B01'deki gibi maddeler söylendikçe işaretlenir — `check: false`
//    denendi, boş kutular yarım kalmış bir yapılacaklar listesi gibi duruyordu, kontrol karesi k670 06.12.2026).
//    Böylece hikâye girişten çıkmaz (öneride "Seçenek" olarak yazılı); ofise gidip dönme sürekliliği sorunu doğmaz.
//
// KAYNAKLAR (06.12.2026'da bu bölüm için okundu):
//  [USGS]  U.S. Geological Survey, "The Severity of an Earthquake" (General Interest Publication; baskı 1989, sayfa son güncelleme 30.11.2016),
//          pubs.usgs.gov/gip/earthq4/severity_text.html — BİRİNCİL (USGS yayını) ama ESKİ; curl ile indirildi, metin olarak okundu:
//          · "Intensity is based on the observed effects of ground shaking on people, buildings, and natural features. It varies from place
//            to place within the disturbed region depending on the location of the observer with respect to the earthquake epicenter."
//          · "Magnitude is related to the amount of seismic energy released at the hypocenter of the earthquake."
//          · Kısaltılmış Modified Mercalli ölçeği: II "Felt only by a few persons at rest, especially on upper floors of buildings." ·
//            III "Felt quite noticeably by persons indoors, especially on upper floors of buildings." · VII "Damage negligible in buildings of
//            good design and construction; … considerable damage in poorly built or badly designed structures".
//          Güncel USGS sayfası (usgs.gov/programs/earthquake-hazards/modified-mercalli-intensity-scale) curl ile 403 (CloudFront) verdi; WebFetch
//          ile açıldı ama ölçek tablosu yalnız görsel olarak duruyor, metni okunamadı. O sayfadan okunabilen: yoğunluk değeri "refers to the
//          effects actually experienced at that place"; inşa yöntemlerinin değiştiği ve "ground conditions" ölçütlerinin ayrıca ele alındığı.
//          → Yayındaki güncel tablo metniyle karşılaştırılmadı (DOĞRULANMALI).
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.) — resmigazete.gov.tr erişilemedi; AYNA alomaliye.com PDF'inin önceki
//          oturumda indirilmiş yerel metni (scratchpad/s3/dl/tbdy.txt), bu oturumda yeniden okundu:
//          · §2.3.3.1, Tablo 2.1–2.2: yerel zemin etki katsayıları FS, F1 yerel zemin sınıfına göre değişir (tasarım spektrumu zemine bağlı).
//          · §2.3.4.1, Denk.(2.2): yatay elastik tasarım spektral ivmesi Sae(T) "doğal titreşim periyoduna bağlı olarak" tanımlanır.
//          · §4.7.3.4, Denk.(4.27): ampirik hakim doğal titreşim periyodu TpA = Ct·H^(3/4); Ct taşıyıcı sistem türüne, H bina yüksekliğine
//            bağlı → binaya gelen etki binanın yüksekliğine ve taşıyıcı sistemine göre değişir ("binanın kendi özellikleri").
//          · §4.7.2.3, Denk.(4.23): eşdeğer deprem yükü katlara mi·Hi ile (kat kütlesi × kat yüksekliği) dağıtılır → üst katlara düşen pay
//            büyür (mühendislik gerekçesi; "hissetme" ile doğrudan ilişki yönetmelikte yazmaz).
//          · §15.2.1.1: mevcut binanın değerlendirmesinde kullanılacak bilgiler "binaların projelerinden ve raporlarından, binada yapılacak
//            gözlem ve ölçümlerden, binadan alınacak malzeme örneklerine uygulanacak deneylerden elde edilecektir."
//          · KAPSAM SINIRI §15.1.6: "Binada hasara neden olan bir deprem sonrasında hasarlı binanın deprem güvenliği bu Bölüm'de verilen
//            yöntemlerle belirlenemez." (§15.1.7: hasarlı binanın güçlendirilmesi ve güçlendirilmiş binanın performansı için Bölüm 15 esasları
//            uygulanır.) → §15.2.1.1 dayanağı hasar görmemiş mevcut bina içindir; deprem sonrası hasarlı binanın incelenmesi bu bölümde
//            işlenmedi (bağımsız denetimde 06.12.2026 eklendi).
//  [AFAD]  AFAD "Deprem Nedir?" (afad.gov.tr/…/deprem_nedir.pdf) — curl: TLS zinciri doğrulanamadı; WebFetch: 503. Büyüklük (aletsel, açığa çıkan
//          enerji) ile şiddet (gözleme dayalı etki) ayrımı yalnız WebSearch özetinden görüldü → İKİNCİL, hiçbir cümlenin dayanağı yapılmadı;
//          AFAD birincil metni hâlâ DOĞRULANMALI.
//  [FİRMA] Güvence satırı ("Yeni bir çatlak görürseniz, bir mühendise baktırın."), çıkarım satırları ve kapanış cümlesi firma pratik tavsiyesi /
//          mühendislik gerekçesi — Gürkan Bey onayına bağlı. Kapanış kartı "Sorularınız için bize yazın." (S2B02, S3B01–S3B03 ile aynı).
//
// BİLEREK KULLANILMAYANLAR: ölçek adı ve dereceler (Mercalli, MSK, EMS), büyüklük değerleri, Sındırgı/Balıkesir depremlerinin tarih ve
// büyüklüğü, "periyot" / "rezonans" terimleri, "çok sallanan bina esnektir" (kaynaksız), "yüksek bina daha çok sallanır" (TBDY'de doğrudan
// yok; spektrum periyoda göre artıp azalabilir → yön belirtilmedi), "üst katlarda daha çok hissedilir" seslendirmesi (USGS yalnız alt
// dereceler için "especially on upper floors" der; süre için de çıkarıldı, kart maddesi "Kaçıncı katta olduğunuz" yeterli), "artçılar binayı
// yorar", AFAD'ın büyüklük–şiddet tanımı (birincil metin açılamadı), "hasar tespiti başvurusu yapın" (AFAD süreci bu bölümün konusu değil,
// S1B01'de işlendi).
import type {Episode2} from '../../types';

// Giriş seti perspektifi (src/sets/apartman-girisi/geom.ts: HORIZON 1230, FLOOR_Y 1900, CHAR_SCALE 0.85 — Entrance.tsx entranceScaleAt ile aynı)
const sc = (y: number) => +((0.85 * (y - 1230)) / (1900 - 1230)).toFixed(3);
// Dikey üçlü: Elif öne-sola (kapı tarafı), Nermin ortada, Hasan sağda. Yüzler yan 80 px dışında (yerleşim denemesi 06.12.2026).
const ELIF_V = {x: 790, y: 1930, scale: sc(1930), facing: 'right' as const};
const NERMIN_V = {x: 1150, y: 1900, scale: sc(1900), facing: 'right' as const};
const HASAN_V = {x: 1560, y: 1900, scale: sc(1900), facing: 'left' as const};
// Yatay: Nermin/Hasan setin hazır `nermin` (980) / `hasan` (1700) noktalarında; Elif kapının önünde, öne-sola.
const ELIF_H = {x: 560, y: 1930, scale: sc(1930), facing: 'right' as const};
// Üçlü kadraj: dikey x ≈ 575–1775 (üç karakter + pay), yatay x ≈ 180–2100 (kapı → merdiven babası)
const TRIO = {v: {x: 1175, y: 1300, zoom: 0.9}, h: {x: 1140, y: 1460, zoom: 1.0}};

export const s4e01: Episode2 = {
  id: 'S4B01-Cok-Sallandik',
  number: 1,
  season: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Depremde çok sallandık: binamız zayıf mı?',
  status: 'taslak',
  scenes: [
    // ── 1) APARTMAN GİRİŞİ (sabah) · kanca + karşıt yanılgı ──────────────────────────────────────────────────────────────
    // L1 (Nermin) soru — kurgusal, iddia yok ("beşinci kat" kurgu; rakamla yazılmaz).
    // L2 (Hasan) karşıt yanılgı — kurgusal, iddia yok.
    // L3 "İkiniz de aynı binadasınız ama farklı hissettiniz." → kurgudaki duruma dayanan gözlem (beşinci kat ↔ zemin kat); dayanağı [USGS]
    //    MMI II–III "especially on upper floors" (yalnız düşük derecelerde yazılı → sources 1 ve 4). "Yerden yere değişir" alıntısı dış
    //    merkeze uzaklık içindir, L3'ün dayanağı değildir (bağımsız denetimde 06.12.2026 ayrıldı). Mesajın kendisi L1–L2 karşıtlığından
    //    ve sahne 3'ten çıkar.
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'morning'},
      lead: 0.4,
      cast: {
        nermin: {
          spot: {v: NERMIN_V, h: 'nermin'},
          expr: 'worried',
          arms: 'clasp',
          keys: [
            {at: 'L1+0.3', arms: 'explain'},
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L2+0.6', expr: 'thinking', exprDur: 14},
            {at: 'L3+0.8', expr: 'neutral', exprDur: 14},
          ],
        },
        hasan: {
          spot: {v: HASAN_V, h: 'hasan'},
          expr: 'neutral',
          arms: 'rest',
          keys: [
            {at: 'L1+1.0', expr: 'thinking', exprDur: 14},
            {at: 'L2', expr: 'happy', arms: 'explain', exprDur: 12},
            {at: 'L2.end', arms: 'rest'},
            {at: 'L3+0.8', expr: 'thinking', exprDur: 14},
          ],
        },
        elif: {
          spot: {v: ELIF_V, h: ELIF_H},
          enter: {from: 'left', at: 'L2-0.8', dur: 1.8}, // kapı açılır, Elif Hasan Bey konuşurken gelir; L3'ten önce yerleşir
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L3', arms: 'explain'},
            {at: 'L3.end', arms: 'rest'},
          ],
        },
      },
      // Üçlü kadraj baştan sona: S2 yatay açılış yakın planlarında karakter kesiliyordu (ICERIK-ONAY-SEZON2) → yakın plan yok. Sarsıntı yok.
      camera: [{at: 0, frame: TRIO, move: 'cut'}],
      setKeys: [
        {at: 'L2-1.1', doorOpen: 1, dur: 0.5},
        {at: 'L2+1.4', doorOpen: 0, dur: 0.8},
      ],
      lines: [
        {by: 'nermin', text: 'Dünkü depremde beşinci katta çok sallandık. Binamız zayıf mı?', to: 'hasan'},
        {by: 'hasan', text: 'Biz zemin katta az hissettik. Demek ki bina sağlam.', to: 'nermin'},
        {by: 'elif', text: 'İkiniz de aynı binadasınız ama farklı hissettiniz.', to: 'nermin'},
      ],
      tail: 0.4,
    },

    // ── 2) KART · sarsıntıyı ne etkiler? (maddeler sırayla açılır ve işaretlenir) ───────────────────────────────────────
    // Satırlar bağımsız denetimde (06.12.2026) dört parçadan iki tam cümleye indirildi (eski: "Depremin büyüklüğü ve uzaklığı," /
    //    "bulunduğunuz yerin zemini," / "kaçıncı katta olduğunuz" / "ve binanın kendi özellikleri etkiler."): her satır kendi yüklemiyle tam
    //    cümle; dört satırlı "… de etkiler." çözümü bölümü 45,0 sn'ye taşıyordu (planEpisode). L1'de "bulunduğunuz yerin zemini" yerine
    //    "yerin zemini" (77 → 64 kr): uzun hâli yatayda iki satırlık alt yazı olup kartın alt kenarına biniyordu (kontrol karesi k540-y,
    //    06.12.2026); kart maddesi "Bulunduğunuz yerin zemini" aynı kaldı. "Zemin" tek başına denmedi (Hasan'ın "zemin kat"ıyla karışır).
    //    Kart maddeleri ve kaynak eşlemeleri değişmedi. Madde zamanları (L1+3.0, L2+1.9) metin süresinden hesaplandı; ses üretilince
    //    gerçek take'e göre yeniden ayarlanmalı.
    // L1 "Sarsıntıyı depremin büyüklüğü, uzaklığı ve yerin zemini etkiler." (Madde 1–2; Madde 2 "yerin" sözcüğünde açılır)
    // L2 "Kaçıncı katta olduğunuz ve binanın kendi özellikleri de etkiler." (Madde 3–4; Madde 4 "binanın" sözcüğünde açılır)
    // Madde 1 "Depremin büyüklüğü ve uzaklığı" → [USGS] (magnitude: açığa çıkan enerji; intensity: gözlemcinin dış merkeze göre
    //    konumuna bağlı olarak yerden yere değişir).
    // Madde 2 "Bulunduğunuz yerin zemini" → [TBDY] §2.3.3.1, Tablo 2.1–2.2 (yerel zemin etki katsayıları zemin sınıfına göre değişir).
    //    Yönetmelik bunu tasarım spektrumu için söyler, "hissetme" için değil → mühendislik gerekçesi, Gürkan Bey onayı. S3B05'in zemin
    //    satırları tekrar edilmedi; yön ("büyütür") verilmedi.
    // Madde 3 "Kaçıncı katta olduğunuz" → [USGS] II–III "especially on upper floors of buildings"; [TBDY] §4.7.2.3, Denk.(4.23)
    //    (eşdeğer deprem yükünün katlara mi·Hi ile dağılımı) mühendislik gerekçesi.
    // Madde 4 "Binanın kendi özellikleri" → [TBDY] §2.3.4.1 (spektral ivme periyoda bağlı), §4.7.3.4 (periyot yüksekliğe ve taşıyıcı
    //    sisteme bağlı). [USGS] VII dayanak yapılmadı (aynı şiddette hasarın yapı kalitesine göre farklılaştığını anlatır, sarsıntıyı değil —
    //    bağımsız denetimde 06.12.2026 çıkarıldı). "Periyot" denmez; ifade Gürkan Bey onayına bağlı.
    {
      type: 'insert',
      transition: 'dip',
      insert: {
        kind: 'card',
        title: 'Sarsıntıyı ne etkiler?',
        items: [
          {text: 'Depremin büyüklüğü ve uzaklığı', at: 'L1'},
          {text: 'Bulunduğunuz yerin zemini', at: 'L1+3.0'},
          {text: 'Kaçıncı katta olduğunuz', at: 'L2'},
          {text: 'Binanın kendi özellikleri', at: 'L2+1.9'},
        ],
      },
      lead: 0.3,
      lines: [
        {by: 'elif', text: 'Sarsıntıyı depremin büyüklüğü, uzaklığı ve yerin zemini etkiler.'},
        {by: 'elif', text: 'Kaçıncı katta olduğunuz ve binanın kendi özellikleri de etkiler.'},
      ],
      tail: 0.5,
    },

    // ── 3) APARTMAN GİRİŞİ · iki çıkarım, güvence, kapanış ─────────────────────────────────────────────────────────────────
    // L1 (Nermin) "Yani sırf çok sallandık diye zayıf diyemeyiz." → çıkarım; dayanağı sahne 2 + [TBDY] §15.2.1.1 (kapsam: §15.1.6, hasarsız
    //    mevcut bina — bkz. sources). Bağımsız denetimde (06.12.2026) eski "Yani sallantıya bakıp karar verilmiyor." satırından değişti:
    //    eski satır "sallantının hiç önemi yok" diye okunabiliyordu ve S2B05'in "yaşına bakıp karar verilmez" kalıbını tekrar ediyordu.
    //    "Tek başına" anlamı artık "sırf … diye" ile satırın içinde; "diyemeyiz" "zayıf değil" güvencesi vermez (J2); "çok" sahne 1
    //    kancasına bağlar. İfade yine Gürkan Bey onayına bağlı.
    // L2 (Hasan) "Az hissetmek de sağlam demek değilmiş." → aynı dayanak; iki yanılgıya eşit mesafe.
    // L3 "Yeni bir çatlak görürseniz, bir mühendise baktırın." → [FİRMA] pratik tavsiye (J2 güvencesi: gerçek hasar yok sayılmasın).
    //    Bağımsız denetimde (06.12.2026) eski "…, onu da baktırın." satırından değişti: kime baktırılacağı söylenmiyordu (ustaya / sıvacıya
    //    kapattırma riski, S1B03 "sıva gizler" mesajıyla çelişki). "Bir mühendise" genel ifadedir; firma adı ya da "bize" denmez (firma
    //    kendini önermez); S1B03 "yerinde mühendis incelemesi" ve S4B03 "önce mühendis" ile tutarlı. "Mutlaka", "hemen" denmez.
    //    Seslendirmeye "Depremden sonra" eklenmedi: bağlamı sahne 1'deki "Dünkü depremde" veriyor, ek bölümü 42,0 sn'ye (1261 kare, sınırın
    //    üstü) taşıyordu; caption'da "Depremden sonra" yazılı.
    // L4 "Binayı his değil, yerinde inceleme anlatır." → [TBDY] §15.2.1.1 (kapsam: §15.1.6, hasarsız mevcut bina — bkz. sources; bilgiler
    //    binada yapılacak gözlem, ölçüm ve deneylerden); ifade [FİRMA].
    {
      type: 'set-dialog',
      transition: 'dip',
      set: {id: 'entrance', time: 'morning'},
      lead: 0.3,
      cast: {
        nermin: {
          spot: {v: NERMIN_V, h: 'nermin'},
          expr: 'thinking',
          arms: 'clasp',
          keys: [
            {at: 'L1', arms: 'explain', look: 'elif'},
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L3+0.6', expr: 'neutral', exprDur: 14},
            {at: 'L4+0.8', expr: 'happy', exprDur: 14},
          ],
        },
        hasan: {
          spot: {v: HASAN_V, h: 'hasan'},
          expr: 'thinking',
          arms: 'rest',
          keys: [
            {at: 'L2', arms: 'explain', expr: 'neutral', exprDur: 12},
            {at: 'L2.end', arms: 'rest'},
            {at: 'L4+0.8', expr: 'happy', exprDur: 14},
          ],
        },
        elif: {
          spot: {v: ELIF_V, h: ELIF_H},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L3', arms: 'explain', expr: 'neutral', exprDur: 12},
            {at: 'L3.end', arms: 'rest'},
            {at: 'L4', arms: 'explain', expr: 'happy', exprDur: 12},
            {at: 'L4.end', arms: 'rest'},
          ],
        },
      },
      camera: [{at: 0, frame: TRIO, move: 'cut'}],
      lines: [
        {by: 'nermin', text: 'Yani sırf çok sallandık diye zayıf diyemeyiz.', to: 'elif'},
        {by: 'hasan', text: 'Az hissetmek de sağlam demek değilmiş.', to: 'nermin'},
        {by: 'elif', text: 'Yeni bir çatlak görürseniz, bir mühendise baktırın.', to: 'nermin'},
        {by: 'elif', text: 'Binayı his değil, yerinde inceleme anlatır.', to: 'hasan'},
      ],
      tail: 0.5,
    },

    // ── 4) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────────────
    // S2B02 / S3B01–S3B03 ile aynı nötr cümle → [FİRMA].
    {type: 'cta', title: 'Sorularınız için bize yazın.', lines: [{by: 'elif', text: 'Sorularınız için bize yazın.'}]},
  ],
  caption:
    'Bir depremden sonra aynı apartmanda biri “çok sallandık”, diğeri “az hissettik” diyebilir. Sarsıntının nasıl hissedildiğini ' +
    'depremin büyüklüğü ve uzaklığı, bulunduğunuz yerin zemini, kaçıncı katta olduğunuz ve binanın kendi özellikleri etkiler. ' +
    'Bu yüzden hissedilen sallantı, tek başına binanın sağlam ya da zayıf olduğunu göstermez. Depremden sonra yeni bir çatlak fark ' +
    'ederseniz bir mühendise baktırın. Binanın durumunu yerinde yapılan inceleme ortaya koyar. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#DepremGüvenliği', '#RiskliYapı', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Aynı binada farklı katlarda sarsıntı farklı hissedilebilir (İkiniz de aynı binadasınız ama farklı hissettiniz).',
      source:
        'USGS, "The Severity of an Earthquake" (General Interest Publication, 1989 baskısı; pubs.usgs.gov/gip/earthq4/severity_text.html, 06.12.2026 indirildi): ' +
        'Modified Mercalli II ve III "especially on upper floors of buildings". Bu ibare yalnız düşük şiddet dereceleri için yazılı (II "Felt only by a few persons at rest", ' +
        'III "Felt quite noticeably by persons indoors"), üst derecelerde tekrarlanmıyor; daha güçlü sarsıntılarda da kat farkı olduğu mühendislik yorumudur, Gürkan Bey onayına bağlı. ' +
        '4. girdiyle (kat) aynı dayanak. Aynı yayındaki "varies from place to place within the disturbed region depending on the location of the observer with respect to the earthquake epicenter" ' +
        'alıntısı dış merkeze uzaklığa ilişkindir, aynı binadaki farkı desteklemez; 2. girdinin (uzaklık) dayanağıdır — bağımsız denetimde (06.12.2026) claim "aynı bölgede farklı yerlerde" ' +
        'genişliğinden daraltıldı ve bu alıntı ayrıldı. Eski yayın; güncel USGS sayfasının tablo metni okunamadı (403 / tablo görsel).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Sarsıntının nasıl hissedildiğini depremin büyüklüğü ve uzaklığı etkiler.',
      source:
        'USGS, "The Severity of an Earthquake" (yukarıdaki kaynak): magnitude "related to the amount of seismic energy released"; intensity "depending on the location of the observer with respect to the earthquake epicenter". ' +
        'AFAD\'ın büyüklük–şiddet ayrımını anlatan birincil metni ("Deprem Nedir?" PDF) açılamadı (TLS / 503) — yalnız WebSearch özeti, dayanak yapılmadı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bulunduğunuz yerin zemini sarsıntıyı etkiler.',
      source:
        'TBDY-2018 (RG 18/3/2018-30364 Mük. eki) §2.3.3.1, Tablo 2.1–2.2 (yerel zemin etki katsayıları zemin sınıfına göre farklı) — ayna alomaliye.com PDF\'inin yerel metni (resmigazete.gov.tr erişilemedi). ' +
        'Yönetmelik bunu tasarım spektrumu için söyler; "hissedilen sarsıntı" ifadesi mühendislik yorumu, Gürkan Bey onayına bağlı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kaçıncı katta olduğunuz sarsıntının nasıl hissedildiğini etkiler.',
      source:
        'USGS Modified Mercalli kısaltılmış ölçeği II ve III ("especially on upper floors of buildings") — yukarıdaki USGS yayını (eski; güncel tablo metniyle karşılaştırılmadı). ' +
        'Mühendislik gerekçesi: TBDY-2018 §4.7.2.3, Denk.(4.23) (eşdeğer deprem yükünün katlara kat kütlesi × kat yüksekliği ile dağılımı) — ayna, yerel metin.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Binanın kendi özellikleri sarsıntıyı etkiler.',
      source:
        'TBDY-2018 §2.3.4.1, Denk.(2.2) (tasarım spektral ivmesi doğal titreşim periyoduna bağlı), §4.7.3.4, Denk.(4.27) (hakim periyot bina yüksekliğine ve taşıyıcı sistem türüne bağlı) — ayna, yerel metin. ' +
        'Yönetmelik bunu tasarım spektrumu için söyler; "sarsıntıyı etkiler" sade ifadesi mühendislik yorumu. USGS ölçeği VII bu maddeye dayanak yapılmadı ' +
        '(aynı şiddette hasarın yapının tasarım ve yapım kalitesine göre farklılaştığını anlatır, sarsıntıyı değil — bağımsız denetimde 06.12.2026 çıkarıldı). ' +
        'Ekranda "periyot" denmez; sade ifade Gürkan Bey onayına bağlı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Hissedilen sallantı tek başına binanın sağlam ya da zayıf olduğunu göstermez; binanın durumunu yerinde inceleme gösterir (Nermin ve Hasan\'ın çıkarımları "Yani sırf çok sallandık diye zayıf diyemeyiz." / "Az hissetmek de sağlam demek değilmiş.", "Binayı his değil, yerinde inceleme anlatır.").',
      source:
        'TBDY-2018 §15.2.1.1 (mevcut binanın değerlendirmesinde bilgiler projelerden ve raporlardan, binada yapılacak gözlem ve ölçümlerden, malzeme deneylerinden elde edilir) — ayna, yerel metin. ' +
        'Kapsam sınırı (aynı ayna, yerel metin): §15.1.6\'ya göre hasara neden olan bir deprem sonrasında hasarlı binanın deprem güvenliği Bölüm 15 yöntemleriyle belirlenemez ' +
        '(§15.1.7: hasarlı binanın güçlendirilmesi ve güçlendirilmiş binanın performansının belirlenmesi için Bölüm 15 esasları uygulanır). Bu dayanak hasar görmemiş mevcut binanın ' +
        'değerlendirmesi içindir; depremde hasar görmüş binanın nasıl inceleneceği bu bölümde işlenmedi ("yeni çatlak" satırı ayrı girdide firma tavsiyesidir) — bağımsız denetimde (06.12.2026) eklendi. ' +
        'Cümlelerin kendisi mühendislik gerekçesi / firma ifadesi; Gürkan Bey onayına bağlı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Depremden sonra yeni bir çatlak görürseniz, bir mühendise baktırın (seslendirme: "Yeni bir çatlak görürseniz, bir mühendise baktırın.").',
      source:
        'Firma pratik tavsiyesi (jüri J2 güvencesi) — kaynak gösterilmedi; Gürkan Bey onayına bağlı. Bağımsız denetimde (06.12.2026) eski "onu da baktırın" ifadesinden ' +
        '"bir mühendise baktırın" oldu (kime baktırılacağı belirsizdi); "bir mühendise" genel ifadedir, firma kendini önermez.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Sorularınız için bize yazın."',
      source: 'Firma beyanı — S2B02, S3B01, S3B02, S3B03 kapanışıyla aynı cümle; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
