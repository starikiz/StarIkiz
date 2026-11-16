// Sezon 2 · Bölüm 2 — "e-Devlet'te kayıt yoksa binam sağlam mı?"
// Kaynak öneri: SEZON2-ONERILER.md → "### 2=. S2-B02". Tek mesaj: Sorgu yalnızca yapılmış bir tespiti gösterebilir;
// kayıt olmaması binanın incelendiği ya da sağlam olduğu anlamına gelmez.
//
// Hikâye: Nermin Teyze tabletten binasını sorgular, "kayıt çıkmadı" diye sevinir (kanca) → genel, temsilî sorgu ekranı →
// misafiri Elif sakin bir dille düzeltir, Nermin şaşırır ve sorar → Elif ofiste tahtada anlatır, Nermin dinler → kapanış.
//
// Kaynak kısaltmaları (her sahnenin üstünde hangi iddianın hangi kaynağa dayandığı yazılıdır; tam liste `sources`ta):
//   [K3/1]  6306 sayılı Kanun md. 3/1 (7471 s. K. ile değişik): "Riskli yapıların tespiti … masrafları kendilerine ait olmak
//           üzere, öncelikle yapı malikleri veya kanuni temsilcileri tarafından, Başkanlıkça lisanslandırılan kurum ve
//           kuruluşlara yaptırılır … Başkanlık/İdare riskli yapıların tespitini resen yapabileceği gibi süre vererek
//           maliklerden veya kanuni temsilcilerinden de isteyebilir." — mevzuat.gov.tr/MevzuatMetin/1.5.6306.pdf (16.11.2026 okundu)
//   [K3/2]  6306 s. Kanun md. 3/2: riskli yapılar "tapu kütüğünün beyanlar hanesinde belirtilmek üzere" tapu müdürlüğüne
//           bildirilir; tutanak "maliklere e-Devlet Kapısı üzerinden bildirilir". — aynı PDF
//   [EDV]   turkiye.gov.tr/csb-riskli-yapi-tespiti-4609: Çevre, Şehircilik ve İklim Değişikliği Bakanlığı'nın "Riskli Yapı
//           Tespiti" hizmeti; kimlik doğrulaması ister. Sayfa, sorgunun neyi gösterdiğini AÇIKLAMIYOR (16.11.2026 okundu).
//   [HBR]   Hizmetin "binanın daha önce riskli yapı raporu alıp almadığını" gösterdiği: yalnız ikincil kaynaklar (haber/rehber
//           siteleri, ör. milligazete.com.tr, timeturk.com). Birincil kaynakta bulunamadı → doğrulanmalı (e-Devlet'te bizzat bakılmalı).
//   [Y7]    6306 Uygulama Yönetmeliği md. 7 (RG 21/5/2024-32552 sonrası; ayna alomaliye.com, ICERIK-ONAY.md ile aynı kaynak):
//           tespit saha çalışmasına (rölöve, betonarmede karot/donatı tespiti) dayanır — S1-B01 "Saha incelemesi" adımıyla tutarlı.
//   [GB]    "Kayıt olmaması sağlamlık raporu değildir" çıkarımı — K3/1'den mantıksal sonuç; ifade Gürkan Bey onayı bekliyor.
import type {Episode2} from '../../types';

/** Tablet ekranının set koordinatı (LIVING_ROOM.objects.tablet ≈ 1504,1421 · 78×52) — Nermin'in bakışı buraya iner */
const TABLET = {x: 1540, y: 1440};

export const s2b02: Episode2 = {
  id: 'S2B02-eDevlet-Kayit-Yoksa',
  number: 2,
  series: 'Yapı Güvenliği 101',
  topic: "e-Devlet'te kayıt yoksa binam sağlam mı?",
  status: 'taslak',
  scenes: [
    // 1) KANCA · oturma odası. Nermin kanepede, tablete dönük (sağa bakar), gözlüğünü tutar; sevinçle "kayıt çıkmadı" der.
    //    Kamera Nermin'e yakın başlar, satır bitince yavaşça tablete iner (eşleşme kesmesi → sorgu ekranı).
    //    Kaynak: "e-Devlet'te sorgulama" yapılabildiği [EDV]. Nermin'in "kayıt çıkmadı" cümlesi kurgusal bir durumdur, iddia değildir.
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'none'}},
      lead: 0.4,
      cast: {
        nermin: {
          spot: 'nerminSofa',
          sofa: true,
          flip: false,
          expr: 'surprised',
          arms: 'prop',
          look: TABLET,
          keys: [
            {at: 'L1+0.3', expr: 'happy', exprDur: 10},
            {at: 'L1+0.9', arms: 'explain', look: 'camera'},
            {at: 'L1.end', arms: 'prop', look: TABLET},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: {x: 1235, y: 1420, zoom: 1.75}, h: {x: 1290, y: 1430, zoom: 1.6}}, move: 'cut'},
        {at: 0.1, frame: {v: {x: 1250, y: 1400, zoom: 1.9}, h: {x: 1305, y: 1420, zoom: 1.72}}, move: 'slow', dur: 2.8},
        {at: 'L1.end-0.1', frame: 'tabletClose', move: 'ease', dur: 1.1},
      ],
      lines: [{by: 'nermin', text: "Binamızı e-Devlet'te sorguladım. Kayıt çıkmadı!", to: 'camera', bubble: 'Kayıt yok!'}],
      tail: 0.9,
    },

    // 2) SORGU EKRANI · genel, temsilî tablet arayüzü (kurum logosu/rengi/arayüzü YOK; adres örnektir).
    //    Kaynak: L1 "Bu sorgu, yapılmış bir tespit varsa onu gösterir." → [K3/2] (tespit maliklere e-Devlet'ten bildirilir)
    //    + [EDV] (hizmet var) + [HBR] (hizmetin içeriği; doğrulanmalı). Callout "Kayıt yok ≠ inceleme yapıldı" → [K3/1] + [GB].
    {
      type: 'insert',
      transition: 'cut',
      insert: {
        kind: 'screen',
        device: 'tablet',
        appTitle: 'Bina sorgulama',
        query: 'Örnek Mah., Örnek Sk.',
        typeAt: 0.1,
        result: {title: 'Kayıt bulunamadı', lines: ['Örnek ekran — gerçek bir hizmet değildir.'], tone: 'neutral'},
        callout: {text: 'Kayıt yok ≠ inceleme yapıldı', at: 'L1+1.4'},
      },
      // sonuç ≈2,4 sn'de çıkar (yazma 21 harf × 2,2 kare + arama); kısa sessiz an, ardından Elif'in dış sesi
      lines: [{by: 'elif', text: 'Bu sorgu, yapılmış bir tespit varsa onu gösterir.', pause: 2.3}],
      tail: 0.8,
    },

    // 3) DÜZELTME · oturma odası, iki kişilik. Elif (misafir) sakin; Nermin önce umutlu, sonra şaşırır, sonra merak eder.
    //    Kaynak: L2 "Tespit yapılmadıysa, kayıt da olmaz." → [K3/1] (tespit bir başvuru/istem üzerine yapılır) + [K3/2];
    //    L3 "Kayıt yok demek, bina sağlam demek değil." → [GB] (onay bekliyor).
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'none'}},
      lead: 0.5,
      cast: {
        nermin: {
          spot: 'nerminSofa',
          sofa: true,
          flip: true,
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L2+0.6', expr: 'surprised', exprDur: 10},
            {at: 'L2.end', arms: 'hands-mouth'},
            {at: 'L3-0.2', expr: 'thinking', exprDur: 14},
            {at: 'L3.end-0.4', arms: 'rest'},
          ],
        },
        elif: {spot: 'elifCenter', expr: 'happy', arms: 'rest', keys: [{at: 'L3.end+0.2', expr: 'happy'}]},
      },
      camera: [
        {at: 0, frame: {v: 'twoShotWall', h: {x: 1010, y: 1380, zoom: 1.1}}, move: 'cut'}, // yatay: sofaTwoShot Elif'in başını kesiyordu
        {at: 'L2', frame: {v: {x: 960, y: 1480, zoom: 1.12}, h: {x: 1010, y: 1345, zoom: 1.3}}, move: 'slow', dur: 3},
        {at: 'L4', frame: {v: 'sofa', h: {x: 1330, y: 1400, zoom: 1.75}}, move: 'ease', dur: 0.9},
      ],
      setKeys: [
        {at: 'L3', focus: 0.6, dur: 0.8},
        {at: 'L4', focus: 0, dur: 0.6},
      ],
      lines: [
        {by: 'nermin', text: 'Demek ki binamız sağlam, değil mi?', expr: 'happy', arms: 'explain'},
        {by: 'elif', text: 'Tespit yapılmadıysa, kayıt da olmaz.', expr: 'neutral', arms: 'explain'},
        {by: 'elif', text: 'Kayıt yok demek, bina sağlam demek değil.', expr: 'happy', arms: 'explain'},
        {by: 'nermin', text: 'Peki, bunu nasıl öğreniriz?', expr: 'thinking', arms: 'prop'},
      ],
      tail: 0.5,
    },

    // 4) TAHTA · Elif'in ofisi; Nermin ziyaretçi sandalyesinde dinler.
    //    Kaynaklar (madde ↔ satır):
    //      1 "Tespiti öncelikle malik yaptırır." / L1 → [K3/1] ("öncelikle yapı malikleri veya kanuni temsilcileri tarafından";
    //        idare de resen yapabilir/isteyebilir — bu yüzden "öncelikle" kelimesi korunur). S1-B01 "Başvuru" adımıyla tutarlı.
    //      2 "Lisanslı kuruluş yerinde inceler." / L2 → [K3/1] ("Başkanlıkça lisanslandırılan kurum ve kuruluşlara") + [Y7].
    //      3 "Tespit yoksa kayıt da yok." / L3 → [K3/1] + [K3/2] + [HBR].
    //      4 "Kayıt yok ≠ sağlamlık raporu" / L4 → [GB].
    {
      type: 'board',
      transition: 'dip',
      board: {
        title: 'Kayıt neden yok?',
        layout: 'steps',
        // Diyagram yok: diyagramlı düzende 4 madde tahtaya sığmıyor (2 satıra kırılıp alttan taşıyor). Maddeler tek satır,
        // tahtanın üst yarısında kalır → dikeyde ziyaretçinin başı tahtanın boş sol alt köşesine biner.
        items: [
          {text: 'Tespiti öncelikle malik yaptırır.'},
          {text: 'Lisanslı kuruluş yerinde inceler.'},
          {text: 'Tespit yoksa kayıt da yok.'},
          {text: 'Kayıt yok ≠ sağlamlık raporu'},
        ],
      },
      // Kamera: kuruluş (herkes) → ilk maddede tahtaya yavaş yaklaşma → son (ana) cümlede geri: Elif + Nermin'in tepkisi görünür.
      camera: [
        {at: 0, frame: {v: 'medium', h: 'wide'}, move: 'cut'},
        // dikey: hazır 'board' kadrajında (y 905) alt yazı Nermin'in yüzünü örtüyordu → kadraj 145 px aşağı, yüz alt yazının üstünde
        {at: 'L1+0.2', frame: {v: {x: 1200, y: 1050, zoom: 1.12}, h: 'board'}, move: 'slow', dur: 2.2},
        {at: 'L4-0.1', frame: {v: 'medium', h: 'wide'}, move: 'ease', dur: 1.2},
      ],
      visitor: {
        who: 'nermin',
        expr: 'thinking',
        keys: [
          {at: 'L2.end', expr: 'neutral'},
          {at: 'L4+0.6', expr: 'happy', exprDur: 12},
        ],
      },
      lines: [
        {by: 'elif', text: 'Riskli yapı tespitini öncelikle malikler yaptırır.'},
        {by: 'elif', text: 'Lisanslı bir kuruluş binayı yerinde inceler.'},
        {by: 'elif', text: 'Tespit yapılmamışsa sorguda kayıt da çıkmaz.'},
        {by: 'elif', text: 'Yani kayıt olmaması, bir sağlamlık raporu değildir.'},
      ],
      tail: 0.9,
    },

    // 5) KAPANIŞ · firma kartı. Başlık bir davet; teknik iddia içermez (firma beyanı olarak ekipçe teyit edilmeli).
    {
      type: 'cta',
      title: 'Binanızın durumunu birlikte netleştirelim.',
      lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}],
    },
  ],
  caption:
    "e-Devlet'te binanız için riskli yapı kaydı çıkmadı mı? Bu, binanın incelendiği ya da sağlam olduğu anlamına gelmez. " +
    '6306 sayılı Kanun\'a göre riskli yapı tespitini öncelikle malikler, lisanslı bir kuruluşa yaptırır; tespit yapılmamışsa kayıt da olmaz. ' +
    'Binanızın gerçek durumunu yerinde inceleme ve analiz gösterir. Aklınıza takılanları bize sorun.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#RiskliYapı', '#KentselDönüşüm', '#6306'],
  sources: [
    {
      claim: "e-Devlet'te Çevre, Şehircilik ve İklim Değişikliği Bakanlığı'nın \"Riskli Yapı Tespiti\" adlı bir hizmeti vardır (sorgulama yapılabilir).",
      source: 'turkiye.gov.tr/csb-riskli-yapi-tespiti-4609 ve turkiye.gov.tr/cevre-ve-sehircilik-bakanligi (16.11.2026 okundu)',
      status: 'doğrulandı',
    },
    {
      claim: 'Bu sorgu, bina için yapılmış bir riskli yapı tespiti varsa onu gösterir.',
      source:
        "6306 s. Kanun md. 3/2 (riskli yapı tespiti maliklere e-Devlet Kapısı üzerinden bildirilir; mevzuat.gov.tr/MevzuatMetin/1.5.6306.pdf). Hizmet sayfası içeriği açıklamıyor; içerik yalnız ikincil kaynaklarda (haber/rehber siteleri). Gürkan Bey e-Devlet'te bizzat bakıp ekran ifadesini teyit etmeli.",
      status: 'doğrulanmalı',
    },
    {
      claim: 'Riskli yapı tespitini öncelikle yapı malikleri (veya kanuni temsilcileri) yaptırır; Başkanlık/İdare de resen yapabilir ya da isteyebilir.',
      source: '6306 s. Kanun md. 3/1 (7471 s. Kanun md. 7 ile değişik, 7/11/2023) — mevzuat.gov.tr/MevzuatMetin/1.5.6306.pdf (16.11.2026 okundu)',
      status: 'doğrulandı',
    },
    {
      claim: 'Tespiti Başkanlıkça lisanslandırılan bir kuruluş yapar; binayı yerinde (saha çalışmasıyla) inceler.',
      source: '6306 s. Kanun md. 3/1 (lisanslı kuruluş); 6306 Uygulama Yönetmeliği md. 7 (RG 21/5/2024-32552; ayna alomaliye.com — ICERIK-ONAY.md, S1-B01 "Saha incelemesi" ile aynı kaynak)',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Tespit yapılmamışsa sorguda kayıt da çıkmaz.',
      source: '6306 s. Kanun md. 3/1–3/2 (kayıt, yapılmış bir tespitten doğar) + hizmet içeriği ikincil kaynak; Gürkan Bey onayı',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kayıt olmaması bir sağlamlık raporu değildir; bina hiç incelenmemiş olabilir. ("Kayıt yok ≠ inceleme yapıldı")',
      source: '6306 s. Kanun md. 3/1’den çıkarım; SEZON2-ONERILER.md S2-B02 "doğrulanmalı" listesi — ifade Gürkan Bey onayı bekliyor',
      status: 'doğrulanmalı',
    },
  ],
};
