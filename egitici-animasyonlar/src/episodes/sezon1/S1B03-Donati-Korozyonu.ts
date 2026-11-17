// Sezon 1 · Bölüm 3 — Donatı korozyonu ne anlatır?
// Kaynak öneri: SEZON1-ONERILER.md → "2=. B08 · Donatı korozyonu ne anlatır?". Yazım rehberi: README-SCHEMA.md.
//
// TEK MESAJ: Kolondaki pas lekesi içerideki donatının paslandığının işareti olabilir; sıvayla kapatmak nedeni
// gidermez, önce yerinde mühendis incelemesi gerekir.
//
// Hikâye: Bodrumda Hasan Bey kolondaki pası gösterip "sıvayla kapatsak olur mu?" diye sorar → Elif feneriyle kolona
// bakar; kolonun üstünde korozyonun aşamaları sakin bir dille, sırayla belirir (pas izi → çatlak → kabuk atma →
// incelen donatı) → Hasan Bey kendisi sonuca varır: "Sıva bunu çözmez, gizler." → ofiste Elif tahtada özetler,
// Elif kameraya özetler → kapanış.
// Bodrumdaki hasar ilerlemesi bir anlatım görselidir (Elif "nasıl ilerleyebileceğini" anlatırken); belirli bir binanın
// durumu ya da süresi iddia edilmez. Sayı, oran, süre, hacim oranı kullanılmadı (öneri dosyasının uyarısına uygun).
//
// KAYNAK ERİŞİM NOTU (16.11.2026):
//  · TBDY-2018 (Türkiye Bina Deprem Yönetmeliği, RG 18/3/2018-30364 Mükerrer) eki "Deprem Etkisi Altında Binaların
//    Tasarımı İçin Esaslar": BİRİNCİL — resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf indirildi ve okundu.
//    §15.2.4.3 ve §15.2.5.3 (Bölüm 15 — mevcut bina sistemlerinin değerlendirilmesi): "donatısında korozyon gözlenen
//    elemanlar planda işaretlenecek ve bu durum eleman kapasite hesaplarında dikkate alınacaktır."
//  · RYTEİE-2019 (6306 Uyg. Yön. Ek-2, RG 16/2/2019-30688; RG 21/6/2019-30808 ile değişik): canlı csb.gov.tr bağlantısı
//    16.11.2026'da yine TLS hatası verdi; ÇŞB'nin "ek 2" dosyasının bu oturumda (15.11.2026) indirilen konsolide docx
//    kopyası okundu (S1B02 ile aynı kopya). §4.1.6 (az katlı betonarme; numara iç atıftan doğrulandı: §5.1.4 "Donatı akma
//    gerilmesi ve korozyon miktarı 4.1.6'ya göre tüm elemanlarda tespit edilecektir"): "Sıyırma işlemi neticesinde
//    donatısında korozyon gözlenen elemanlar ve korozyon sebebi ile meydana gelen donatı çapındaki azalma miktarı
//    belirlenecektir… Bu azaltma miktarları… tüm elemanların kapasite hesaplarında dikkate alınacaktır." → hem "tespitte
//    hesaba katılır" hem "donatının kesiti incelir" için mevzuat dayanağı. Yürürlükteki metin olduğu (2024–2026 arası
//    değişiklik yok) Gürkan Bey'ce teyit edilmeli. Önceki sürüm RYTEİE-2013 (6306 Uyg. Yön. değişikliği,
//    RG 2/7/2013-28695, Ek-2 md. 3.2.2) okundu — ayna: faolex.fao.org/docs/pdf/tur151376.pdf (RG PDF kopyası):
//    "Donatısında korozyon gözlenen elemanlar planda işaretlenecek ve bu durum eleman kapasite hesaplarında dikkate
//    alınacaktır." → 6306 tespitinde ilke 2013'ten beri var; 2019 sürümü çap azalmasının ölçülmesini ayrıca ister.
//    Ekrandaki "incelemede hesaba katılır" ifadesi birincil olarak TBDY-2018 Bölüm 15'e dayanır; yönetmelik adı geçmez.
//  · Korozyon mekanizması için hakemli Türkçe dergi makaleleri (dergipark.org.tr, tam metin indirildi ve okundu):
//    [K1] Koç, V. (2016) "Deprem öncesi ve sonrası gözlenen beton ve donatı korozyonları ile kısa kolon hasarlarının
//         incelenmesi", Avrupa Bilim ve Teknoloji Dergisi 4(7):8-20 (dergipark article-file/714605).
//    [K2] Coşkan, S., Yüksel, İ. (2013) "Çerçevelerde donatı korozyonunun taşıyıcı sistem davranışına etkileri",
//         SDU International Technologic Science 5(3):77-88 (article-file/254761).
//    [K3] Ertuç, İ., Yalçıner, H., Kumbasaroğlu, A. (2018) "Korozyon etkisine maruz bırakılmış betonarme kirişlerin
//         eğilme davranışı", Erzincan Üniv. Fen Bil. Enst. Dergisi 11(1), DOI 10.18185/erzifbed.359173 (article-file/473836).
//    [K4] Çil, İ. (2006) "Betonarme donatısında elektriksel yöntemlerle korozyon ölçümü", DEÜ Müh. Fak. Fen ve
//         Mühendislik Dergisi 8(1):59-63 (article-file/590578).
//  · Onarım ilkesi: TS EN 1504-9 / EN 1504-9:2008 (beton yapıların korunması ve onarımı — genel prensipler) madde 4.3
//    "kusurların ve nedenlerinin değerlendirilmesi" onarımdan önce gelir. Standardın tam metnine erişilmedi; içerik
//    yayıncı katalog özetlerinden (standards.iteh.ai, genorma.com) ve [K1]'in onarım önerilerinden teyit edildi.
// Bütün iddialar `sources` listesinde; Gürkan Bey onaylayana kadar status 'doğrulanmalı'.
import type {Episode2} from '../../types';

// Bodrum set koordinatları (2400 px, tasarim/sahneler/bodrum-otopark.md): kahraman kolon ön yüzü x 440–680,
// y 1124–1984; kabuk atma merkezi (640, 1492). Bakış/etiket noktaları buna göre.
const COLUMN_LOOK = {x: 640, y: 1450};
// Yatay yakın plan: setin `closeUp` kadrajı (640, 1450 ×3.0) sağ kenarda Elif'in yüzünü yarım keser → biraz daha
// yakın serbest kadraj (yalnız feneri tutan eli kadraja girer).
// Dikeyde açılış kancası setin `closeUp`'ı (yalnız hasar).
const CLOSE = {v: 'closeUp', h: {x: 615, y: 1460, zoom: 3.3}};
// L3–L5 anlatım yakın planı. Dikey (QA 16.11.2026): `closeUp` (640,1450 ×3.0) Elif'in yüzünü konuşurken sağ kenardan
// dışarı kaydırıyor, L3–L5 boyunca (~9 sn) yüzsüz bırakıyordu → biraz daha geniş, sağa kaymış serbest kadraj: kabuk atma
// sol üçte birde, Elif'in yüzü sağ kenarda kadrajda kalır. Yatay değişmedi.
const EXPLAIN_CLOSE = {v: {x: 735, y: 1450, zoom: 2.15}, h: CLOSE.h};

export const s2b03: Episode2 = {
  id: 'S1B03-Donati-Korozyonu',
  number: 3,
  series: 'Yapı Güvenliği 101',
  topic: 'Donatı korozyonu ne anlatır?',
  status: 'onaylandı',
  scenes: [
    // ── 1) KANCA + ANLATIM · bodrum / otopark (gece, floresan + sıcak çalışma lambası) ────────────────────────────
    // L1 (Hasan) soru — olgusal iddia yok.
    // L2 "Bu leke, donatının paslandığını gösterebilir." → [K1] (pas lekesi/renk değişimi ve paspayı dökülmesi
    //    bodrum kolonlarında korozyon belirtisi; Şekil 2, 4b, 4d), [K4] ("paslanma… hacim genişlemesi neticesinde beton
    //    kabuk tabakasını patlattığını… gösterge"). "gösterebilir" ihtiyatlı ifade: kesin hükmü yerinde inceleme verir.
    // L3 "Pas, demirden fazla yer kaplar ve betonu içeriden iter." → [K1] ("Donatı korozyonunda oluşan demir oksit büyük
    //    hacim genleşmesi meydana getiren… bir maddedir… betonun çatlamasının ve parça atmasının önemli nedenlerinden
    //    biridir"), [K3] ("korozyon ürünleri… beton bölgesinde hacimsel genişlemeye neden olmaktadır"). Oran verilmedi.
    // L4 "Pas ilerlerse çatlak açılır, beton kabuk atar." → [K3] (hacimsel artış birincil çatlakları oluşturur), [K1]
    //    (çatlama ve parça atma), [K4] (kabuk tabakasını patlatır). Denetim 16.11.2026: eski "Önce… sonra…" kesin bir
    //    takvim gibi okunuyordu; koşul ("ilerlerse") eklendi, sıra görselde korunuyor.
    // L5 "Donatının kesiti de incelir." → RYTEİE-2019 §4.1.6 ("korozyon sebebi ile meydana gelen donatı çapındaki
    //    azalma"), [K2] ("Kesitte donatı çapının azalması… korozyonun başlıca sonuçlarıdır"), [K1] Şekil 4b, [K3].
    //    Denetim 16.11.2026: eski "Sonunda…" kesit kaybının yalnız en sonda olduğunu ima ediyordu; oysa paslanma sürdükçe
    //    kesit azalır (klorürlü oyuklanmada görünür çatlak az olsa da kesit kaybı olabilir, [K2]). "de" eşzamanlılığı verir.
    // L6 (Hasan) "Yani sıva bunu çözmez, gizler." → "bunu" = MEVCUT paslanma. Sıva yüzeyi örter; pası temizlemez,
    //    nemin kaynağını kesmez. Dayanak: [K4]/[K1] (korozyon nem + oksijenle sürer), [K1] onarım önerisi (pas temizlenir,
    //    koruyucu tabaka + tamir harcı; bodrumda yalıtım/drenaj/havalandırma). NOT: [K1] sağlam yüzeylerin sıvasız
    //    bırakılmamasını KORUYUCU önlem olarak önerir → eski "sadece gizler" sıvanın hiçbir işe yaramadığı gibi okunabildi;
    //    "sadece" çıkarıldı.
    // L7 "Önce nedenini yerinde inceleyelim." → EN 1504-9 md. 4.3 (onarımdan önce kusurların ve NEDENLERİNİN
    //    değerlendirilmesi), [K1] (korozyonun nedeni olan rutubetin giderilmesi).
    // Etiketler yalnız çizimde görünen şeyi adlandırır (pas izi, çatlak, kabuk atma, donatı); hüküm yok.
    {
      type: 'set-dialog',
      set: {id: 'basement', time: 'night', props: {damage: 0.32, inspect: 0, workLamp: 1}},
      lead: 0.35,
      cast: {
        elif: {
          spot: 'elifInspect',
          expr: 'neutral',
          arms: 'rest',
          seed: 11,
          keys: [
            {at: 0, look: COLUMN_LOOK},
            {at: 'L1.end-0.3', look: 'hasan'},
            {at: 'L2-0.15', arms: 'point', expr: 'thinking', exprDur: 12}, // fener eli; ön hazırlık + taşma motordan
            {at: 'L2+0.5', look: COLUMN_LOOK},
            {at: 'L5.end-0.1', expr: 'neutral'},
            {at: 'L6-0.15', arms: 'rest'}, // fener söner, kol iner (kesmeyle birlikte)
            {at: 'L6+0.2', look: 'hasan'},
            {at: 'L7-0.1', arms: 'explain', expr: 'happy', exprDur: 14},
          ],
        },
        hasan: {
          spot: 'hasan',
          expr: 'neutral',
          // QA 16.11.2026: 'point' kolu ikili kadrajda yatay uzanıp Elif'i gösteriyordu (kolon kadrajın solunda/dışında).
          // Yerine: "Kolondaki pası…" derken kolona bakar, sonra Elif'e dönüp avuçlar yukarı sorar.
          arms: 'rest',
          seed: 4,
          keys: [
            {at: 0, look: COLUMN_LOOK},
            {at: 'L1+1.1', look: 'elif', arms: 'explain'},
            {at: 'L1.end+0.1', arms: 'rest'},
            {at: 'L2+0.6', look: COLUMN_LOOK, expr: 'thinking', exprDur: 14},
            {at: 'L3+1.2', headTilt: 5, dur: 0.6},
            {at: 'L4+1.2', expr: 'surprised', exprDur: 10},
            {at: 'L5+0.8', expr: 'thinking', exprDur: 14, headTilt: 0, dur: 0.5},
            {at: 'L6-0.2', look: 'elif'},
            {at: 'L7.end-0.6', expr: 'happy', exprDur: 14},
          ],
        },
      },
      camera: [
        // Kanca: kabuk atma bölgesi yakın planda, Hasan Bey'in sesi kadraj dışından → kamera geri çekilip ikiliyi açar
        {at: 0, frame: CLOSE, move: 'cut'},
        {at: 0.9, frame: 'twoShot', move: 'ease', dur: 1.5},
        {at: 'L2+0.1', frame: 'inspect', move: 'ease', dur: 1.2},
        {at: 'L3', frame: EXPLAIN_CLOSE, move: 'slow', dur: 2.6},
        // Hasan Bey'in tepkisi: ikili çekime kesme
        {at: 'L6-0.15', frame: 'twoShot', move: 'cut'},
      ],
      setKeys: [
        {at: 'L2-0.15', inspect: 1, dur: 0.6}, // fener, Elif'in 'point' koluyla birlikte gelir
        {at: 'L3+0.5', damage: 0.47, dur: 2.6}, // yalnız çatlaklar (kabuk atma set eşiği 0.50 → L3'te görünmez)
        {at: 'L4+0.2', damage: 0.71, dur: 2.6}, // kabuk atma; donatı henüz sağlam (kesit kaybı eşiği 0.75)
        {at: 'L5', damage: 1, dur: 2.0}, // kesit kaybı (açıkta incelen donatı)
        {at: 'L6-0.15', inspect: 0, dur: 0.01},
      ],
      callouts: [
        {at: 'L2+1.3', until: 'L3+1.6', anchor: {x: 655, y: 1640}, text: 'pas izi', side: 'right'},
        {at: 'L3+2.0', until: 'L4+1.6', anchor: {x: 657, y: 1330}, text: 'çatlak', side: 'left'}, // köşe donatısı hattındaki ana düşey çatlak (kabuk atmanın üstü)
        {at: 'L4+1.8', until: 'L5+0.4', anchor: 'damage', text: 'kabuk atma', side: 'left'},
        // L5 kısaldı (2,2 sn) → "donatı" etiketi 0,4 sn erkene alındı (≈1,7 sn okunur); kabuk atma etiketiyle aynı yerde
        // olduğu için önceki etiket 0,2 sn önce söner.
        {at: 'L5+0.6', until: 'L6-0.15', anchor: {x: 655, y: 1490}, text: 'donatı', side: 'left'},
      ],
      lines: [
        {by: 'hasan', text: 'Kolondaki pası sıvayla kapatsak olur mu?', to: 'elif'},
        {by: 'elif', text: 'Bir bakalım. Bu leke, donatının paslandığını gösterebilir.'},
        {by: 'elif', text: 'Pas, demirden fazla yer kaplar ve betonu içeriden iter.'},
        {by: 'elif', text: 'Pas ilerlerse çatlak açılır, beton kabuk atar.'},
        {by: 'elif', text: 'Donatının kesiti de incelir.'},
        {by: 'hasan', text: 'Yani sıva bunu çözmez, gizler.', bubble: 'Çözmez, gizler…'},
        {by: 'elif', text: 'Evet. Önce nedenini yerinde inceleyelim.', to: 'hasan'},
      ],
      tail: 0.6,
    },
    // ── 2) ÖZET · ofis tahtası (Elif kameraya) ─────────────────────────────────────────────────────────────────
    // Diyagram `corrosion` (nem → pas → çatlak → kabuk atma): [K1] (oksijen, su ve klorürün donatıya ulaşması;
    //    hacim artışıyla çatlama ve parça atma), [K2] (pasivasyonun klorür ya da karbonatlaşmayla kırılması), [K4].
    // L1/madde 1 "Yüzeydeki leke, içerideki pasın işareti olabilir." → [K1], [K4] (sahne 1 L2 ile aynı dayanak).
    // L2/madde 2 "Sıvayla kapatmak nemi de pası da gidermez." → [K4] (atmosferik korozyon: oksijen ve nem birlikte),
    //    [K1] (korozyonun önlenmesi rutubetin giderilmesi, yalıtım/drenaj/havalandırma; onarımda pasın temizlenmesi +
    //    koruyucu tabaka + tamir harcı). Sıva bu işlemlerden hiçbiri değildir.
    // L3/madde 3 "Mevcut bina incelemesinde korozyon hesaba katılır." → TBDY-2018 §15.2.4.3 ve §15.2.5.3 (birincil):
    //    "donatısında korozyon gözlenen elemanlar planda işaretlenecek ve bu durum eleman kapasite hesaplarında dikkate
    //    alınacaktır." Ayrıca RYTEİE-2019 §4.1.6 (6306 tespiti: korozyon ve çap azalması belirlenir, kapasite hesabında
    //    dikkate alınır). Yönetmelik adı ekranda/seste geçmez; "riskli yapı tespitinde" demek için RYTEİE-2019'un yürürlük
    //    teyidi beklenir (signoff-3 soru 3).
    // L4/madde 4 "Belirtisini görürseniz, yerinde mühendis incelemesi isteyin." → EN 1504-9 md. 4.3 (onarımdan önce kusur ve
    //    nedenlerinin değerlendirilmesi); TBDY-2018 §15.2.4–15.2.5 (korozyon yerinde, sıyrılan yüzeylerde incelenir).
    {
      type: 'board',
      transition: 'dip',
      time: 'day',
      board: {
        title: 'Pas lekesi ne anlatır?',
        layout: 'bullets',
        diagram: {name: 'corrosion', at: 0.3, labels: ['nem', 'pas', 'çatlak', 'kabuk atma']},
        // Maddeler tek satır (≤ 23 karakter): dikeyde büyük yazıyla 2 satıra kırılan maddeler 4. maddeyi tahtadan taşırıyordu.
        items: [
          {text: 'Pasın işareti olabilir', at: 'L1+0.2'},
          {text: 'Sıva nedeni gidermez', at: 'L2+0.2'},
          {text: 'Korozyon hesaba katılır', at: 'L3+0.2'},
          {text: 'Yerinde incelenmeli', at: 'L4+0.2'},
        ],
      },
      // Ziyaretçi (Hasan Bey) denendi ve çıkarıldı: dikey push-in'de başı alt yazının arkasında kalıyor, yatayda kadraj
      // dışına düşüyor. Elif tek başına, kameraya özetler.
      lead: 0.6,
      lines: [
        {by: 'elif', text: 'Yüzeydeki leke, içerideki pasın işareti olabilir.'},
        {by: 'elif', text: 'Sıvayla kapatmak nemi de pası da gidermez.'},
        {by: 'elif', text: 'Mevcut bina incelemesinde korozyon hesaba katılır.'},
        {by: 'elif', text: 'Belirtisini görürseniz, yerinde mühendis incelemesi isteyin.', to: 'camera'},
      ],
      tail: 0.7, // 0,9 → 0,7: son satır uzadı, bölüm 45 sn sınırının altında kalsın
    },
    // ── 3) KAPANIŞ ─────────────────────────────────────────────────────────────────────────────────────────────────
    // Davet cümlesi; olgusal iddia yok. Firma beyanı içermez (yalnız danışma daveti).
    {type: 'cta', title: 'Gördüğünüz belirtiyi bize danışın.', lines: [{by: 'elif', text: 'Gördüğünüz belirtiyi bize danışın.'}]},
  ],
  caption:
    'Bodrumda ya da otoparkta kolonda pas lekesi, çatlak ya da kabuk atma mı gördünüz? Bunlar, betonun içindeki donatının paslandığının işareti olabilir. ' +
    'Pas, demirden fazla yer kaplar; betonu çatlatabilir ve kabuk attırabilir. Paslanma sürdükçe donatının kesiti de incelir. Üstünü sıvamak pası da nemi de gidermez. ' +
    'Önce nedenin yerinde, bir mühendis tarafından incelenmesi gerekir. Sorularınız için bize yazın.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#Korozyon', '#Betonarme', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Kolondaki pas lekesi, betonun içindeki donatının paslandığının işareti olabilir (kesin hükmü yerinde inceleme verir).',
      source:
        'Koç, V. (2016), Avrupa Bilim ve Teknoloji Dergisi 4(7):8-20 (dergipark 714605) — bodrum kolonlarında korozyon belirtileri, Şekil 2/4; Çil, İ. (2006), DEÜ Fen ve Müh. Dergisi 8(1):59-63 (dergipark 590578).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Pas (korozyon ürünü) demirden fazla yer kaplar ve betonu içeriden iterek çatlatır (oran verilmedi).',
      source:
        'Koç (2016) "demir oksit büyük hacim genleşmesi meydana getiren… betonun çatlamasının ve parça atmasının önemli nedenlerinden biridir"; Ertuç, Yalçıner, Kumbasaroğlu (2018), Erzincan Üniv. FBE Dergisi 11(1), DOI 10.18185/erzifbed.359173.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Pas ilerlerse çatlak açılır, beton kabuk atar (paspayı dökülür); kabuk atma çatlamadan sonra gelir.',
      source: 'Ertuç vd. (2018) — hacimsel artış birincil çatlakları oluşturur; Koç (2016) — çatlama ve parça atma; Çil (2006) — pas "beton kabuk tabakasını patlatır".',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Paslanma sürdükçe donatının kesiti de incelir (kesit/çap kaybı).',
      source: 'RYTEİE-2019 (6306 Uyg. Yön. Ek-2, RG 16/2/2019-30688) §4.1.6 — "korozyon sebebi ile meydana gelen donatı çapındaki azalma miktarı belirlenecektir" (ÇŞB ek-2 docx kopyası, 15.11.2026; canlı csb.gov.tr TLS hatası); Coşkan, S., Yüksel, İ. (2013), SDU Int. Technologic Science 5(3):77-88 (dergipark 254761) — "Kesitte donatı çapının azalması, aderans kaybı, beton çatlakları… korozyonun başlıca sonuçlarıdır"; Koç (2016) Şekil 4b.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Sıvayla kapatmak nemi de pası da gidermez; mevcut paslanmayı çözmez, üstünü örter (Hasan Bey: "sıva bunu çözmez, gizler").',
      source:
        'Çil (2006) — korozyon oksijen ve nemle sürer; Koç (2016) — önlem rutubetin giderilmesi (yalıtım, drenaj, havalandırma), onarımda pas temizlenir + koruyucu tabaka + tamir harcı. Doğrudan "sıva durdurmaz" cümlesi kaynakta yok; mühendislik çıkarımıdır. Koç (2016) sağlam yüzeylerde sıvayı koruyucu önlem olarak önerir; iddia yalnız MEVCUT paslanmanın üstünü sıvamakla ilgilidir → Gürkan Bey teyidi şart.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Onarımdan önce nedeni yerinde incelenmeli; yerinde mühendis incelemesi istenmeli.',
      source: 'TS EN 1504-9 / EN 1504-9:2008 md. 4.3 "kusurların ve nedenlerinin değerlendirilmesi" (tam metne erişilmedi; katalog özeti: standards.iteh.ai, genorma.com); Koç (2016) onarım önerileri.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Mevcut bina incelemesinde korozyon hesaba katılır (korozyon gözlenen elemanlar işaretlenir, kapasite hesabında dikkate alınır).',
      source:
        'Türkiye Bina Deprem Yönetmeliği (RG 18/3/2018-30364 Mük.) eki, §15.2.4.3 ve §15.2.5.3 — resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf (birincil, okundu). Ayrıca RYTEİE-2013 (6306 Uyg. Yön. Ek-2, RG 2/7/2013-28695) md. 3.2.2 aynı cümleyi içerir (ayna: faolex.fao.org/docs/pdf/tur151376.pdf, okundu). RYTEİE-2019 §4.1.6 (6306 tespiti): korozyon gözlenen elemanlar ve korozyona bağlı donatı çapı azalması belirlenir, kapasite hesaplarında dikkate alınır (ÇŞB ek-2 docx kopyası; yürürlük teyidi Gürkan Bey).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Korozyonun başlaması için betonun koruması zayıflamalı (karbonatlaşma ya da klorür) ve nem/oksijen donatıya ulaşmalı (tahtadaki diyagram: nem → pas → çatlak → kabuk atma).',
      source: 'Coşkan & Yüksel (2013) — pasivasyonun klorür difüzyonu ya da karbonasyonla kırılması; Koç (2016) — oksijen, su ve klorürün donatıya ulaşması; Çil (2006).',
      status: 'doğrulanmalı',
    },
  ],
};
