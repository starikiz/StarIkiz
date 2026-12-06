// Sezon 4 · Bölüm 5 — "Güçlendirme hep bir şey eklemek mi?"  (öneri: SEZON4-ONERILER.md → "C. Güçlendirme hep bir şey eklemek mi?", 21,5 puan)
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Her zaman değil. Yönetmelik binanın kütlesini azaltmayı da bir güçlendirme yolu sayar: ağır çatıyı hafif bir çatıyla
// değiştirmek ya da çatıdaki su deposunu zemine indirmek gibi. Neyin, nasıl hafifletileceğini proje belirler, bunun yetip yetmediğini
// analiz gösterir. Bu işlere proje olmadan girişilmemeli. (Bağımsız denetimde (06.12.2026) eski "Bunlar kendi başına sökülüp
// atılmaz." cümlesinden düzeltildi: "kendi başına" iki anlamlıydı, "atılmaz" yanlıştı — depo atılmaz, zemine indirilir — ve
// kesin bir yasak gibi kuruluydu; [MÜH] notu bunu her bina için söyleyen bir madde okunmadığını yazıyor → tavsiye kipi.)
//
// HİKÂYE: Gündüz sokakta Hasan Bey çatıya bakar: "güçlendirme deyince hep yeni beton mu eklenir?" (kanca) → Elif: "Her zaman değil.
// Bazen bina hafifletilir." (kamera çatıya çıkar, etiket depoyu gösterir) → deprem etkisi binanın kütlesiyle de ilgilidir → ofiste
// tahtada üç hafifletme örneği → Hasan'ın çıkarımı: "bunları kendimiz söküp atmıyoruz" → Elif: hayır; neyin nasıl hafifletileceğini
// proje belirler, yetip yetmediğini analiz gösterir → nötr kapanış.
//
// MARKA/İÇERİK KURALLARI (öneri metnindeki jüri düzeltmeleri ve kaçınılacaklar):
//  · Kendin-yap çağrışımı YOK: "kendimiz söküp atmıyoruz" satırı zorunlu (J1–J3); uyarı son tahta maddesiyle ("Neyin, nasıl: proje ve
//    analiz belirler") yazıyla da ekranda kalır. "Karar" kelimesi bilerek kullanılmadı: bağımsız denetimde (06.12.2026) eski
//    "Kararı analiz ve proje verir" maddesinden düzeltildi — 6306 bağlamında güçlendirme kararını malikler KMK md. 19/2 ile alır
//    ([YÖN] md. 7-(7)); analiz ve proje teknik seçimi belirler (bkz. ICERIK-ONAY-SEZON2 "karar → tespit" düzeltmesi).
//  · Tahta konuşmadan güçlü olmaz: madde 2 ve 3 seslendirmedeki "-ebilir" kipini taşır (bağımsız denetimde (06.12.2026) eski
//    "… zemine iner" / "… hafifletilir" geniş zamanından düzeltildi; ICERIK-ONAY-SEZON3 "Tahta konuşmadan güçlüydü").
//  · Örtük güvence YOK: hafifletme "yeter" diye sunulmaz; son satır "Yetip yetmediğini de analiz gösterir." (TBDY §15.9.1). Elif
//    "Her zaman değil." der, "beton gerekmez" demez.
//  · TBDY §15.10.7 listesindeki "üst katların iptali", "bölme duvarlar", "ağır balkonlar" ve "cephe kaplamaları" ekrana, sese ve paylaşım
//    metnine ALINMADI (J2, J3: duvar bölümüyle çelişir, daire yıkımı korkusu, malikin bireysel tadilatı, mantolama sorusu).
//  · "Kütlesiyle de ilgilidir" — "orantılıdır" gibi sayısal bir ilişkiye kaydırılmadı (J2). "de" bilerek eklendi: kütle tek etken
//    değildir (rijitlik/periyot, zemin — S3B04 notu: "kütle periyodu da değiştirir"; S3B05: zemin). Formül ekranda yok.
//  · §15.10.7'nin "en etkin yöntemler" nitelemesi KULLANILMADI (karşılaştırmalı üstünlük iddiası; her bina için geçerli sayılamaz).
//  · Su deposunun tesisat ve yangın boyutu, kat malikleri kurulu kararı, ruhsat açılmadı. Ekranda rakam, madde numarası, tarih yok.
//  · S3B04'ün "ek kat yük getirir" satırları tekrar edilmedi; aynı fizik tersinden ("hafifletilir") kullanıldı. S2B04'ün yöntem
//    satırları ve "Seçimi analiz belirler" maddesi, S4B02'nin "Güçlendirme gerekip gerekmediğini mühendislik incelemesi gösterir."
//    satırı tekrar edilmedi.
//  · Kanca soru, Hasan Bey meraklı (endişeli değil); kapanışta Elif ve Hasan gülümsemez, nötr kalır (S3B03 denetimi).
//
// YERLEŞİM NOTU (koda göre doğrulandı; src/sets/Street.tsx STREET.spots / frames / roofTanks, src/sets/bina-cephesi/geometry.ts
// ROOF_ITEMS, src/components/s2/sets.tsx street anchors):
//  · Su depoları ROOF_ITEMS.tanks: x 900–974 ve 990–1064, y 620–656 (PARAPET_TOP 668 − 48). `roof` çapası cephe ortasına (1200, 668)
//    düşüyor → öneriye uygun olarak serbest {x, y} ile sağdaki depoya bağlandı (TANK).
//  · Öneri "yatay `orta`, L2'de yavaşça `bina`" diyordu. Yatay `orta` (y 1030–1930) çatıyı hiç göstermiyor; yatay `bina` iki yüzü de alt
//    yazının arkasına itiyordu (S3B04 video kontrolü, S4B02 k530). Dikey `bina` yüzleri alt yazıya itiyor ve elifDikey'i (x 770) kenarda
//    kesiyor (S2B04 notu). Bu yüzden: dikey `ikili`nin 70 px yukarı kaydırılmışı baştan sona (IKILI_UP: `ikili`de depolar bölüm başlığı bandının arkasında kalıyordu); yatay L2'de çatıya
//    yavaş pan (ROOF_FRAME), L3 boyunca orada; karakterler bu planda kadraj dışında (Elif dış ses). Ayrıntı kamera yorumunda.
//
// KAYNAKLAR (06.12.2026'da bu bölüm için okundu; erişim yolu her birinde yazılı):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.). resmigazete.gov.tr önceki oturumlarda erişilemedi → AYNA:
//          alomaliye.com/wp-content/uploads/2018/03/turkiye-bina-deprem-yonet-eki.pdf — önceki oturumda indirilmiş YEREL kopya
//          (scratchpad/s3/dl/tbdy.txt, pdftotext; bu bölüm için yeniden okundu, RG ile karşılaştırılmadı):
//          · §15.9 giriş: "Binaların güçlendirilmesi, … yeni elemanlar eklenmesi, kütle azaltılması, mevcut elemanlarının deprem
//            davranışlarının iyileştirilmesi, kuvvet aktarımında sürekliliğin sağlanması türündeki işlemleri içerir." → güçlendirme
//            yalnız eleman eklemek değildir.
//          · §15.9.3.2: "… deprem etkilerinin azaltılması amacıyla binanın kütlesinin azaltılması işlemleri sistem güçlendirmesi olarak
//            tanımlanır." → kütle azaltma bir güçlendirme türüdür ve amacı deprem etkisini azaltmaktır.
//          · §15.10.7 "Betonarme Sistemin Kütlesinin Azaltılması": "Deprem yüklerinin azaltılması amacıyla uygulanabilecek en etkin
//            yöntemler binanın üst katının veya katlarının iptal edilerek kaldırılması, mevcut çatının hafif bir çatı ile değiştirilmesi,
//            çatıda bulunan su deposu vb. tesisat ağırlıklarının zemine indirilmesi, ağır balkonların, parapetlerin, bölme duvarların,
//            cephe kaplamalarının daha hafif elemanlar ile değiştirilmesidir." → tahtanın üç maddesi. DİKKAT: madde §15.10 (betonarme
//            binalar) altındadır; yığma binalar için aynı liste okunmadı (Gürkan Bey soru 2).
//          · §4.7.1.1–4.7.1.2, Denk. (4.19)–(4.20): eşdeğer deprem yükü VtE = mt·SaR(Tp); mt = Σ mi (kat kütleleri) → "deprem etkisi
//            binanın kütlesiyle de ilgilidir". SaR(Tp) periyoda, periyot da kütleye bağlı → "orantılıdır" denmedi (J2).
//          · §15.9.1: "Güçlendirilen binaların … deprem güvenliklerinin hesaplanmasında, mevcut binalar için bu Bölüm'de verilen hesap
//            yöntemleri ve değerlendirme esasları kullanılacaktır." → "yetip yetmediğini analiz gösterir".
//  [YÖN]   6306 sayılı Kanunun Uygulama Yönetmeliği, md. 7-(7) (Değişik: RG 21/5/2024-32552): riskli yapının güçlendirilmesi istenirse
//          "güçlendirmenin teknik olarak mümkün olduğunun tespit ettirilmesi, … güçlendirme kararı alınması, güçlendirme projesinin
//          hazırlatılması ve imar mevzuatı çerçevesinde ruhsat alınması gerekir." — konsolide metin, AYNA alomaliye.com .doc, önceki oturumda
//          indirilmiş YEREL kopya (scratchpad/s3/dl/yon2026.txt); mevzuat.gov.tr ile karşılaştırılmadı. Yalnız RİSKLİ YAPI güçlendirmesi
//          için hüküm; "proje belirler" satırının genel dayanağı [MÜH]. KMK kararı ve ruhsat ekrana ÇIKMADI. Aynı hüküm güçlendirme
//          KARARINI maliklere (KMK md. 19/2) verir → tahtada "karar" kelimesi kullanılmadı (bağımsız denetim, 06.12.2026).
//  [MÜH]   "Bu işlere proje olmadan girişilmemeli" / "Neyin, nasıl hafifletileceğini proje belirler" — bunu her bina için doğrudan söyleyen
//          bir madde okunmadı. MÜHENDİSLİK GEREKÇESİ + FİRMA PRATİK TAVSİYESİ: kütle azaltma TBDY'de güçlendirme türüdür (§15.9.3.2) ve
//          güçlendirilmiş binanın güvenliği Bölüm 15 hesaplarıyla belirlenir (§15.9.1); [YÖN] riskli yapıda güçlendirme projesi ister.
//          Gürkan Bey onayına bağlı (soru 3).
//  WebSearch (06.12.2026, "mevcut binalarda kütle azaltma güçlendirme su deposu çatı"): su deposunu ya da çatıyı hafifletmeyi doğrudan
//          inceleyen ikincil kaynak bulunamadı; hiçbir arama sonucu dayanak olarak kullanılmadı.
//  [FİRMA] Kapanış "Sorularınız için bize yazın." (S2B02, S3B01–S3B03, S4B02) — firmaca teyit.
//
// BİLEREK KULLANILMAYANLAR: üst kat iptali, bölme duvarlar, ağır balkonlar, cephe kaplaması (J2, J3 + ek seçim notu); "en etkin yöntem";
// kütle–deprem yükü formülü ve "orantılı"; "hafifletme tek başına yeter"; su deposunun tesisat/yangın/hijyen boyutu; KMK kararı ve
// ruhsat (yalnız kaynak notunda); yığma binalara genelleme; kütle azaltma örneklerinde yüzde/oran (WebSearch'te görülen sönümleyici
// çatı çalışmasının yüzdeleri — konu dışı ve sayı); DBYBHY-2007 (yürürlükte değil).
import type {Episode2} from '../../types';

// Sağdaki su deposu (ROOF_ITEMS.tanks[1]: x 990–1064, y 620–656) — gövdenin ortası
const TANK = {x: 1027, y: 640};
const ROOF_LOOK = {x: 1050, y: 650};
const BUILDING_LOOK = {x: 1200, y: 1150};
// Yatay çatı planı: görünen x 240–2160, y 300–1380 → depolar, güneş paneli, kule ve parapet üst üçte birde; karakterlerin başları
// (FLOOR_Y 1840 − ≈ 377) kadrajın altında kalır.
const ROOF_FRAME = {x: 1200, y: 840, zoom: 1.0};
// Dikey: `ikili` (y 1300) depoları üst banttaki bölüm başlığının arkasına sokuyordu (kontrol karesi k300-d, ilk deneme) → aynı ölçekte
// 70 px yukarı: depolar bandın altında (çıktı y ≈ 350–386), yüzler alt yazı kutusunun üstünde, ayaklar kadrajda.
const IKILI_UP = {x: 1110, y: 1230, zoom: 1.0};

export const s4e05: Episode2 = {
  id: 'S4B05-Binayi-Hafifletmek',
  number: 5,
  season: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Güçlendirme hep bir şey eklemek mi?',
  status: 'taslak',
  scenes: [
    // ── 1) SOKAK (gündüz, kesit kapalı) · kanca + "bazen bina hafifletilir" ───────────────────────────────────────────
    // L1 (Hasan) — kurgusal merak sorusu; iddia yok.
    // L2 "Her zaman değil. Bazen bina hafifletilir." → [TBDY] §15.9 giriş ("kütle azaltılması" güçlendirme işlemleri arasında),
    //    §15.9.3.2 (kütle azaltma = sistem güçlendirmesi). "Bazen": her binada uygulanmaz.
    // L3 "Depremde binaya gelen etki, binanın kütlesiyle de ilgilidir." → [TBDY] §4.7.1.1–4.7.1.2 (mt = Σ mi), §15.9.3.2 ("deprem
    //    etkilerinin azaltılması amacıyla binanın kütlesinin azaltılması"), §15.10.7 ("Deprem yüklerinin azaltılması amacıyla").
    //    Sade ifade ("etki … ilgilidir") Gürkan Bey onayına bağlı (soru 1).
    // Etiket yalnız çizimde görüneni adlandırır: "su deposu" (sağdaki depo; çizimde iki depo var).
    {
      type: 'set-dialog',
      set: {id: 'street', time: 'day', props: {xray: 0}},
      lead: 0.4,
      cast: {
        hasan: {
          spot: {v: 'hasanDikey', h: 'hasan'},
          expr: 'thinking',
          arms: 'rest',
          keys: [
            {at: 0, look: ROOF_LOOK},
            {at: 'L1+1.2', look: 'elif', arms: 'explain'},
            {at: 'L1.end', arms: 'rest'},
            {at: 'L2+0.6', look: ROOF_LOOK},
            {at: 'L3+0.4', look: BUILDING_LOOK, headTilt: 4, dur: 0.6},
            {at: 'L3.end', look: 'elif'},
          ],
        },
        elif: {
          spot: {v: 'elifDikey', h: 'elif'},
          expr: 'neutral',
          arms: 'rest',
          keys: [
            {at: 'L1+1.0', look: 'hasan'},
            {at: 'L2', arms: 'explain'},
            {at: 'L2+0.8', look: ROOF_LOOK, arms: 'point'},
            {at: 'L3', arms: 'explain', look: BUILDING_LOOK},
            {at: 'L3.end', arms: 'rest', look: 'hasan'},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: IKILI_UP, h: 'orta'}, move: 'cut'},
        // Yatay: `orta` çatıyı göstermiyor, `bina` yüzleri alt yazıya itiyor (dosya başı YERLEŞİM NOTU) → çatıya yavaş pan.
        // Dikey: sabit (IKILI_UP); depolar kadrajın üst kısmında, bölüm başlığı bandının altında.
        {at: 'L2+0.3', frame: {v: IKILI_UP, h: ROOF_FRAME}, move: 'slow', dur: 2.2},
      ],
      callouts: [{at: 'L2+1.6', anchor: TANK, text: 'su deposu', side: 'right', pos: 'below'}],
      lines: [
        {by: 'hasan', text: 'Elif Hanım, güçlendirme deyince hep yeni beton mu eklenir?', to: 'elif', bubble: 'Hep beton mu?'},
        {by: 'elif', text: 'Her zaman değil. Bazen bina hafifletilir.', to: 'hasan'},
        {by: 'elif', text: 'Depremde binaya gelen etki, binanın kütlesiyle de ilgilidir.'},
      ],
      tail: 0.6,
    },

    // ── 2) OFİS · tahta: hafifletme örnekleri + "kendimiz sökmüyoruz" ─────────────────────────────────────────────────
    // Başlık "Hafifletmek de bir yol" (22 karakter, J1) → [TBDY] §15.9 giriş, §15.9.3.2.
    // L1 / madde 1 "Ağır bir çatı, daha hafif bir çatıyla değiştirilebilir." → [TBDY] §15.10.7 ("mevcut çatının hafif bir çatı ile
    //    değiştirilmesi"). "-ebilir" kipi: seçenek, her binaya reçete değil.
    // L2 / madde 2 "Çatıdaki su deposu zemine indirilebilir." → [TBDY] §15.10.7 ("çatıda bulunan su deposu vb. tesisat ağırlıklarının
    //    zemine indirilmesi"). Tahta maddesi bağımsız denetimde (06.12.2026) "Çatıdaki su deposu zemine iner" → "Çatıdaki su deposu
    //    zemine indirilebilir" oldu: geniş zaman kural/reçete gibi okunuyordu (kaynak "uygulanabilecek" der) ve geçişsiz "iner"
    //    "depo aşağı düşer" diye de okunabiliyordu.
    // L3 / madde 3 "Ağır parapetler de hafifletilebilir." → [TBDY] §15.10.7 ("ağır … parapetlerin … daha hafif elemanlar ile
    //    değiştirilmesi"). "Kaplama" bilerek yok (öneri ek seçim notu). Tahta maddesi bağımsız denetimde (06.12.2026) "Ağır parapetler
    //    hafifletilir" → "Ağır parapetler hafifletilebilir" oldu (aynı gerekçe: tahta konuşmadan güçlüydü).
    // L4 (Hasan) çıkarım — iddia yok; jüri zorunlu satırı.
    // L5 / madde 4 "Hayır. Neyin, nasıl hafifletileceğini proje belirler." → [MÜH] + [YÖN] md. 7-(7) (riskli yapıda güçlendirme projesi).
    //    Tahta maddesi bağımsız denetimde (06.12.2026) "Kararı analiz ve proje verir" → "Neyin, nasıl: proje ve analiz belirler" oldu
    //    (L5–L6 ile aynı sıra): "karar" 6306 bağlamında hukuki terim, güçlendirme kararını malikler KMK md. 19/2 ile alır ([YÖN]
    //    md. 7-(7)); eski madde "karar mühendiste" diye okunabiliyordu.
    // L6 "Yetip yetmediğini de analiz gösterir." → [TBDY] §15.9.1 (güçlendirilen binanın güvenliği Bölüm 15 hesaplarıyla).
    //    Örtük güvenceyi kapatır (hafifletme tek başına yeterli sayılmaz).
    {
      type: 'board',
      transition: 'dip',
      time: 'day',
      board: {
        title: 'Hafifletmek de bir yol',
        layout: 'bullets',
        items: [
          {text: 'Ağır çatı yerine hafif çatı', at: 'L1+0.3'},
          {text: 'Çatıdaki su deposu zemine indirilebilir', at: 'L2+0.3'},
          {text: 'Ağır parapetler hafifletilebilir', at: 'L3+0.3'},
          {text: 'Neyin, nasıl: proje ve analiz belirler', at: 'L5+0.3'},
        ],
      },
      // Elif varsayılan "happy" yerine nötr (işaret etme anahtarları motorun otomatiği olarak kalır): Hasan'ın "kendimiz söküp
      // atmıyoruz" satırında gülümseyen Elif (kontrol karesi k760-y, ilk deneme) "sorun değil" güvencesi gibi okunuyordu.
      elif: {expr: 'neutral'},
      // Kamera: dikey motor varsayılanının aynısı (medium → ilk maddede `board` → son maddeden 2,8 sn sonra medium).
      // Yatay: varsayılan `board` push-in'de Hasan Bey sol kenarda yüzü yarım kesik konuşuyordu (k760-y, ilk deneme; S4B02 k850-y ile
      // aynı) → S4B02'nin doğrulanmış yatay kadrajları: tahta + Elif (görünen x ≈ 710–2190), L4'te ziyaretçi tepki planı, L5'te geri.
      camera: [
        {at: 0, frame: 'medium', move: 'cut'},
        {at: 'L1+0.3', frame: {v: 'board', h: {x: 1450, y: 960, zoom: 1.3}}, move: 'slow', dur: 2.6},
        {at: 'L4-0.15', frame: {v: 'board', h: {x: 640, y: 1290, zoom: 1.6}}, move: 'cut'},
        {at: 'L5-0.15', frame: {v: 'board', h: {x: 1450, y: 960, zoom: 1.3}}, move: 'cut'},
        {at: 'L5+2.8', frame: {v: 'medium', h: {x: 1450, y: 960, zoom: 1.3}}, move: 'ease', dur: 1.2},
      ],
      visitor: {
        who: 'hasan',
        expr: 'thinking',
        keys: [
          {at: 'L1+0.4', look: 'board'},
          {at: 'L4-0.2', look: 'elif'},
          {at: 'L5+0.8', look: 'board'},
          {at: 'L6+0.4', look: 'elif', expr: 'neutral', exprDur: 14},
        ],
      },
      lines: [
        {by: 'elif', text: 'Ağır bir çatı, daha hafif bir çatıyla değiştirilebilir.'},
        {by: 'elif', text: 'Çatıdaki su deposu zemine indirilebilir.'},
        {by: 'elif', text: 'Ağır parapetler de hafifletilebilir.'},
        {by: 'hasan', text: 'Yani bunları kendimiz söküp atmıyoruz.', to: 'elif'},
        {by: 'elif', text: 'Hayır. Neyin, nasıl hafifletileceğini proje belirler.', to: 'hasan'},
        {by: 'elif', text: 'Yetip yetmediğini de analiz gösterir.', to: 'hasan'},
      ],
      tail: 0.9,
    },

    // ── 3) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // S2B02 / S3B01–S3B03 / S4B02 ile aynı nötr cümle; yeni firma iddiası yok → [FİRMA].
    {type: 'cta', title: 'Sorularınız için bize yazın.', lines: [{by: 'elif', text: 'Sorularınız için bize yazın.'}]},
  ],
  caption:
    '"Güçlendirme deyince hep yeni beton mu eklenir?" Her zaman değil. Türkiye Bina Deprem Yönetmeliği, binanın kütlesinin azaltılmasını ' +
    'da güçlendirme işlemleri arasında sayar; depremde binaya gelen etki, binanın kütlesiyle de ilgilidir. Yönetmelikte betonarme binalar ' +
    'için verilen örnekler arasında ağır bir çatının hafif bir çatıyla değiştirilmesi, çatıdaki su deposunun zemine indirilmesi ve ağır ' +
    'parapetlerin daha hafif elemanlarla değiştirilmesi var. Bu işlere proje olmadan girişilmemeli: neyin, nasıl hafifletileceğini ' +
    'proje belirler, bunun yetip yetmediğini analiz gösterir. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#Güçlendirme', '#DepremYönetmeliği', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Güçlendirme her zaman yeni eleman (beton) eklemek değildir; binanın kütlesini azaltmak da bir güçlendirme yoludur ("Her zaman değil. Bazen bina hafifletilir."; tahta başlığı "Hafifletmek de bir yol").',
      source:
        'TBDY-2018 (RG 18/3/2018-30364 Mük. eki) §15.9 giriş ("yeni elemanlar eklenmesi, kütle azaltılması, … türündeki işlemleri içerir"), §15.9.3.2 ("deprem etkilerinin azaltılması amacıyla binanın kütlesinin azaltılması işlemleri sistem güçlendirmesi olarak tanımlanır") — ' +
        'ayna alomaliye.com PDF, önceki oturumda indirilmiş yerel kopya (06.12.2026 yeniden okundu; resmigazete.gov.tr ile karşılaştırılmadı).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Depremde binaya gelen etki, binanın kütlesiyle de ilgilidir ("orantılı" denmez; kütle tek etken değildir).',
      source:
        'TBDY-2018 §4.7.1.1–4.7.1.2, Denk. (4.19)–(4.20): toplam eşdeğer deprem yükü VtE = mt·SaR(Tp), mt = Σ mi (kat kütleleri); §15.9.3.2 ve §15.10.7 kütle azaltmayı "deprem etkilerinin / yüklerinin azaltılması amacıyla" tanımlar — ayna alomaliye.com PDF, yerel kopya. ' +
        'Sade anlatım ("etki … kütlesiyle de ilgilidir") firma ifadesidir — Gürkan Bey onayına bağlı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Ağır bir çatı daha hafif bir çatıyla değiştirilebilir; çatıdaki su deposu zemine indirilebilir; ağır parapetler hafifletilebilir.',
      source:
        'TBDY-2018 §15.10.7 "Betonarme Sistemin Kütlesinin Azaltılması" ("mevcut çatının hafif bir çatı ile değiştirilmesi, çatıda bulunan su deposu vb. tesisat ağırlıklarının zemine indirilmesi, ağır balkonların, parapetlerin, bölme duvarların, cephe kaplamalarının daha hafif elemanlar ile değiştirilmesi") — ayna alomaliye.com PDF, yerel kopya. ' +
        'Madde betonarme binalar başlığı (§15.10) altındadır; listedeki üst kat iptali, bölme duvarlar, balkonlar ve cephe kaplamaları bilerek alınmadı (jüri J2, J3); "en etkin yöntemler" nitelemesi kullanılmadı. ' +
        'Tahta maddeleri bağımsız denetimde (06.12.2026) seslendirmenin "-ebilir" kipine çekildi (eski "Çatıdaki su deposu zemine iner" / "Ağır parapetler hafifletilir": kaynak bunları "uygulanabilecek" yöntemler olarak sayar, kural olarak değil).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bu işlere proje olmadan girişilmemeli (firma tavsiyesi); neyin, nasıl hafifletileceğini proje belirler (Hasan: "Yani bunları kendimiz söküp atmıyoruz." / Elif: "Hayır. …"; tahta: "Neyin, nasıl: proje ve analiz belirler").',
      source:
        'Mühendislik gerekçesi ve firma pratik tavsiyesi: kütle azaltma TBDY-2018 §15.9.3.2\'ye göre bir güçlendirme türüdür ve güçlendirilen binanın güvenliği §15.9.1\'e göre Bölüm 15 hesaplarıyla belirlenir. ' +
        '6306 Uygulama Yönetmeliği md. 7-(7) (Değişik: RG 21/5/2024-32552) riskli yapının güçlendirilmesinde "güçlendirme projesinin hazırlatılması" ve ruhsat ister — ayna alomaliye.com .doc, önceki oturumun yerel kopyası (yalnız riskli yapı için; mevzuat.gov.tr ile karşılaştırılmadı). ' +
        'Her bina için bunu doğrudan söyleyen bir madde okunmadı — Gürkan Bey onayına bağlı. ' +
        'Bağımsız denetimde (06.12.2026): caption ve iddia "Bunlar kendi başına sökülüp atılmaz" yerine tavsiye kipinde "Bu işlere proje olmadan girişilmemeli" oldu (eski cümle iki anlamlıydı ve depo atılmaz, zemine indirilir); tahta "Kararı analiz ve proje verir" yerine "Neyin, nasıl: proje ve analiz belirler" oldu — aynı md. 7-(7) güçlendirme kararını maliklere (KMK md. 19/2) verir, karar mercii analiz ya da proje değildir.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Hafifletmenin yetip yetmediğini analiz gösterir.',
      source: 'TBDY-2018 §15.9.1 ("Güçlendirilen binaların ve elemanlarının deprem güvenliklerinin hesaplanmasında, mevcut binalar için bu Bölüm\'de verilen hesap yöntemleri ve değerlendirme esasları kullanılacaktır.") — ayna alomaliye.com PDF, yerel kopya.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Sorularınız için bize yazın."',
      source: 'Firma beyanı — S2B02, S3B01–S3B03 ve S4B02 kapanışıyla aynı cümle; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
