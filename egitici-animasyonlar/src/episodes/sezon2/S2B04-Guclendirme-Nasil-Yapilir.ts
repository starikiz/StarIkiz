// Sezon 2 · Bölüm 4 — Güçlendirme nasıl yapılır?
// Kaynak öneri: SEZON1-ONERILER.md → "Diğer öneriler" 7=. B10 · Güçlendirme nasıl yapılır? (jüri: "S1-B04 ile kısmen örtüşüyor;
// her yöntem için ayrı mini seri önerilir" → burada yöntemler yalnız TANITILIR, her biri tek cümle). Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Güçlendirmenin tek tip bir yolu yoktur. Mantolama, perde ekleme, lifli polimer sargı gibi yöntemler vardır;
// hangisinin binaya uyduğuna mühendislik analizi karar verir.
//
// PİLOTLA ÖRTÜŞME: Pilot B04 "Güçlendirme mi, yeniden yapım mı?" ikisi arasındaki SEÇİMİ anlatıyordu. Bu bölüm yalnız güçlendirme
// YÖNTEMLERİNİ anlatır; yeniden yapım, malik çoğunluğu, maliyet, süre, garanti konuşulmaz.
//
// HİKÂYE: Sokakta Hasan Bey "güçlendirme nasıl oluyor?" diye sorar (kanca) → Elif binaya içeriden bakar (kesit açılır): zemin kat
// kolonu vurgulanır ("kolon sarılabilir"), sonra iki kolon arası gösterilir ("perde eklenebilir") → ofiste tahtada yöntemler TEK TEK
// açılır → Hasan Bey: "Peki bizim binaya hangisi?" → Elif: önce zayıf nokta bulunur, seçimi analiz belirler → kapanış.
//
// KAYNAK ERİŞİM NOTU (02.12.2026):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki "Deprem Etkisi Altında Binaların Tasarımı İçin Esaslar" (RG 18/3/2018-30364 Mük.).
//          Canlı resmigazete.gov.tr bağlantısı bu oturumda zaman aşımına uğradı (curl 40–90 sn, 0 bayt); Sezon 1'de
//          resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf'ten çıkarılmış metin (scratchpad/tbdy.txt) okundu:
//          · §15.1.1 Bölüm 15 "mevcut ve güçlendirilecek" binaların değerlendirme kurallarını, "güçlendirme kararlarında esas alınacak
//            ilkeler"i ve "güçlendirme tasarımı ilkeleri"ni tanımlar.
//          · §15.9.1 "Güçlendirilen binaların ve elemanlarının deprem güvenliklerinin hesaplanmasında, mevcut binalar için bu Bölüm'de
//            verilen hesap yöntemleri ve değerlendirme esasları kullanılacaktır."
//          · §15.9.3.1 eleman güçlendirmesi (kolon, kiriş, perde, birleşim kapasitesinin arttırılması) / §15.9.3.2 sistem güçlendirmesi
//            (yeni elemanlar eklenmesi, kütle azaltılması…).
//          · §15.10 "uygulamada sıkça kullanılan teknikleri kapsamaktadır. Ancak burada kapsanmayan güçlendirme türleri… uygulanabilir."
//          · §15.10.1 Kolonların Sarılması: §15.10.1.1 Betonarme Sargı (beton örtüsü sıyrılır/pürüzlendirilir; yatay ve düşey donatı
//            yerleştirilir, beton dökülür; "manto betonu"); §15.10.1.3 Lifli Polimer (LP) Sargı ("LP tabakasının kolonların çevresine…
//            sarılması ve yapıştırılması ile sargılama sağlanır"; süneklik, kesme ve basınç dayanımı artar). §15.10.1: bu yöntemlerle
//            kolonun eğilme kapasitesi arttırılamaz (§15.10.2 kesit büyütme ayrı).
//          · §15.10.5 "Yanal rijitliği ve dayanımı yetersiz olan betonarme taşıyıcı sistemler, yerinde dökme betonarme perdelerle
//            güçlendirilebilir." §15.10.5.1 çerçeve düzlemi içinde perde: "temelden başlayarak perde üst seviyesine kadar sürekli";
//            "Perdenin altına… temel yapılacaktır."
//  [EK2]   6306 Uyg. Yön. Ek-2 "Riskli Yapıların Tespit Edilmesine İlişkin Esaslar" (RG 16/2/2019-30688; RG 21/6/2019-30808 ile değişik).
//          webdosya.csb.gov.tr/db/altyapi/icerikler/ek-2-20190621152916.pdf bu oturumda da TLS hatası verdi (S1 ile aynı); Sezon 1'de
//          indirilen ÇŞB "ek 2" metni (scratchpad/ek2.txt) okundu:
//          · Kapsam: "Bu Esaslarda verilen yöntemler, bina deprem performans değerlendirmesi ve güçlendirmesi amacıyla kullanılamaz."
//            → güçlendirme kararı için riskli yapı raporu tek başına yetmez; ayrı mühendislik analizi gerekir.
//          · §4.1.10 (güçlendirilmiş elemanlarda bilgi toplama; numara iç atıflardan çıkarıldı: §5.1 "4.1.9 ve 4.1.10’a göre", §4.1.11 hesap "4.1.10.a’ya göre tespit edilen manto beton özellikleri"): "betonarme mantolu kolonlar, çelik mantolu kolonlar, lifli polimer
//            sargılı kolonlar ve perdeler" → mevzuatta da kullanılan adlar ("manto", "lifli polimer sargı").
//  [ESEN]  M. C. Esen (2025), "Deprem performansı yetersiz binalarda lifli polimer ve betonarme perde ile güçlendirme yöntemlerinin
//          karşılaştırılması", Yüksek Lisans Tezi, İTÜ — polen.itu.edu.tr/items/c0217511-804c-4e63-84f9-bf307d350245 (özet okundu):
//          LP sargı eleman sünekliğini belirgin artırır, binanın genel rijitliğine etkisi sınırlıdır; perde yanal rijitliği artırır;
//          "yöntem seçimi her binanın yapısal özelliklerine ve yetersizliklerine göre yapılmalıdır".
//
// TON: maliyet, süre, "garanti", "kesin çözüm", "hemen" yok. Yöntemlerin hiçbiri ötekinden "iyi" diye sunulmaz.
// "FRP" kısaltması ne seste ne ekranda; her yerde "lifli polimer sargı" (TBDY ve Ek-2'deki adla uyumlu).
// Bütün iddialar `sources` listesinde; Gürkan Bey onaylayana kadar status 'doğrulanmalı'.
import type {Episode2} from '../../types';

// Sokak kesiti (2400 px, src/sets/bina-cephesi/geometry.ts): kolon aksları x 840/1020/1200/1380/1560; zemin kat kolonları (Z) y 1356–1490;
// 1.–5. kat döşemeleri y 1334…818. Perde örneği için soldaki açıklık (aks 1–2, x 840–1020), orta kat hizası.
const BAY_LOOK = {x: 930, y: 1150};
const GROUND_LOOK = {x: 1020, y: 1420};

export const s2e04: Episode2 = {
  id: 'S2B04-Guclendirme-Nasil-Yapilir',
  number: 4,
  season: 2,
  series: 'Yapı Güvenliği 101',
  topic: 'Güçlendirme nasıl yapılır?',
  status: 'taslak',
  scenes: [
    // ── 1) SOKAK · kanca + binanın içi: kolon nerede sarılır, perde nereye gelir ───────────────────────────────────────
    // L1 (Hasan) soru — olgusal iddia yok.
    // L2 "Tek bir yöntem yok." → [TBDY] §15.10 (birden çok eleman/sistem yöntemi; kapsanmayan türler de ilkelere uyarak uygulanabilir),
    //    §15.9.3 (eleman ve sistem güçlendirmesi); [ESEN] (seçim binanın yetersizliğine göre).
    // L3 "Bazen kolon, yeni bir betonarme katmanla sarılır." → [TBDY] §15.10.1.1 Betonarme Sargı (yatay+düşey donatı, beton,
    //    "manto betonu"); [EK2] §4.1.10 "betonarme mantolu kolonlar". "Bazen" = örnek; hangi kolona uygulanacağını analiz belirler.
    //    Ekranda vurgulanan Z2 yalnız ÖRNEKTİR (temsilî bina); etiket "kolon" yalnız çizimde görüneni adlandırır.
    // L4 "Bazen de iki kolon arasına yeni bir perde eklenir." → [TBDY] §15.10.5 / §15.10.5.1 (çerçeve düzlemi içinde, yani iki
    //    kolon arasındaki aksta, betonarme perde; perde ucunda mevcut kolondan uç bölgesi olarak yararlanılabilir).
    //    Etiket "iki kolon arası" çizimde görünen açıklığı adlandırır; perde çizilmez (ortak sette perde çizimi yok, bkz. signoff soru 6).
    {
      type: 'set-dialog',
      set: {id: 'street', time: 'day', props: {xray: 0}},
      lead: 0.4,
      cast: {
        elif: {
          spot: {v: 'elifDikey', h: 'elif'},
          expr: 'neutral',
          arms: 'rest',
          keys: [
            {at: 'L1+1.4', look: 'hasan', expr: 'happy', exprDur: 14},
            {at: 'L2+1.3', look: GROUND_LOOK, expr: 'thinking', exprDur: 12},
            {at: 'L3', arms: 'explain'},
            {at: 'L4', look: BAY_LOOK, arms: 'point'},
            {at: 'L4.end+0.1', arms: 'rest', look: 'hasan', expr: 'happy', exprDur: 14},
          ],
        },
        hasan: {
          spot: {v: 'hasanDikey', h: 'hasan'},
          expr: 'thinking',
          arms: 'rest',
          keys: [
            {at: 'L1.end+0.1', arms: 'rest'},
            {at: 'L2+1.4', look: GROUND_LOOK},
            {at: 'L3+1.2', expr: 'surprised', exprDur: 12},
            {at: 'L3+2.4', expr: 'thinking', exprDur: 14},
            {at: 'L4+0.4', look: BAY_LOOK, headTilt: 4, dur: 0.6},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: 'ikili', h: 'orta'}, move: 'cut'},
        // kesit açılırken bina tam boy. Dikeyde `ikili` bütün binayı zaten gösterir (sabit kalır): `bina` kadrajı (×1.25) Hasan Bey'in
        // yüzünü alt yazının arkasına, Elif'i kadraj kenarına itiyordu (kontrol karesi f200). Yatayda geniş plana yavaşça geri çekil.
        {at: 'L2+1.0', frame: {v: 'ikili', h: 'genis'}, move: 'slow', dur: 2.2},
        // zemin kat kolonu: satır başında kesme (yumuşak geçişte karakterler kenarda büyüyüp alt yazıya biniyordu — S1B05 notu)
        {at: 'L3-0.1', frame: 'zeminKat', move: 'cut'},
        // perde örneği: bütün bina yüksekliği (perde temelden yukarı sürekli). Dikeyde `ikili` (aynı gerekçe, kontrol karesi f430):
        // iki karakter alt yazının üstünde, Elif soldaki açıklığı gösterir.
        {at: 'L4-0.1', frame: {v: 'ikili', h: 'bina'}, move: 'ease', dur: 1.2},
      ],
      setKeys: [
        {at: 'L2+1.2', xray: 1, dur: 1.6},
        {at: 'L3+0.4', highlightColumn: 'Z2'},
        {at: 'L4-0.1', highlightColumn: ''},
      ],
      callouts: [
        {at: 'L3+0.9', until: 'L4-0.1', anchor: 'groundColumn', text: 'kolon', side: 'right'},
        {at: 'L4+0.8', anchor: BAY_LOOK, text: 'iki kolon arası', side: 'left'},
      ],
      lines: [
        {by: 'hasan', text: 'Elif Hanım, binayı güçlendirmek nasıl oluyor?', arms: 'explain', to: 'elif', bubble: 'Nasıl oluyor?'},
        {by: 'elif', text: 'Tek bir yöntem yok. Önce içeriden bakalım.', arms: 'explain'},
        {by: 'elif', text: 'Bazen kolon, yeni bir betonarme katmanla sarılır.', pause: 0.6},
        {by: 'elif', text: 'Bazen de iki kolon arasına yeni bir perde eklenir.'},
      ],
      tail: 0.6,
    },

    // ── 2) OFİS · tahta: yöntemler tek tek + "bizim binaya hangisi?" ─────────────────────────────────────────────────
    // Diyagram `frame` (3 katlı betonarme çerçeve: kolon + kiriş, etiketsiz) → "güçlendirme taşıyıcı sisteme yapılır" bağlamı.
    // L1 / madde 1 "Mantolamada kolon, donatılı yeni bir betonla sarılır." → [TBDY] §15.10.1.1 (betonarme sargı: yatay ve düşey donatı
    //    + beton; "manto betonu"), §15.10.2 (kesit büyütme); [EK2] §4.1.10 "betonarme mantolu kolonlar". "Mantolama" yaygın meslek terimi.
    // L2 / madde 2 "Perde eklemede, temelden başlayan betonarme bir duvar yapılır." → [TBDY] §15.10.5.1–15.10.5.2 ("temelden
    //    başlayarak perde üst seviyesine kadar sürekli"; perdenin altına temel yapılır).
    // L3 / madde 3 "Lifli polimer sargıda kolon, lifli bir tabakayla sarılır." (TBDY: "sarılması ve yapıştırılması"; süre için "yapıştırılır" seste kısaltıldı, paylaşım metninde var) → [TBDY] §15.10.1.3 (kelimesi kelimesine:
    //    "LP tabakasının kolonların çevresine… sarılması ve yapıştırılması ile sargılama sağlanır"); [EK2] "lifli polimer sargılı kolonlar".
    //    NOT: TBDY LP sargıyı kirişler (§15.10.3.2) ve dolgu duvarlar (Ek 15C) için de tanımlar; burada yalnız kolon örneği verildi.
    // L4 (Hasan) soru — iddia yok.
    // L5 "Önce bina incelenir, zayıf noktaları belirlenir." (bağımsız denetim: tekil "noktası" tek kusur ima ediyordu; TBDY §15.9.3 eleman/sistem düzeyi) (edilgen: firmanın güçlendirme işini üstleneceği ima edilmesin — Pilot B04 çıkar çatışması notu) → [TBDY] §15.2 (bilgi toplama: yapısal sistem, malzeme, eleman detayları),
    //    §15.9.3 (yetersizlik eleman düzeyinde mi sistem düzeyinde mi); [ESEN] (seçim binanın yetersizliklerine göre).
    // L6 / madde 4 "Hangi yöntemin uygun olduğuna mühendislik analizi karar verir." → [TBDY] §15.1.1, §15.9.1 (güçlendirilen binanın
    //    güvenliği Bölüm 15 hesap yöntemleriyle belirlenir); [EK2] Kapsam (riskli yapı tespiti yöntemleri güçlendirme amacıyla
    //    kullanılamaz → ayrı analiz); [ESEN].
    {
      type: 'board',
      transition: 'dip',
      time: 'day',
      board: {
        title: 'Güçlendirme yöntemleri',
        layout: 'bullets',
        diagram: {name: 'frame', at: 0.3},
        // Tek satırlık maddeler (≤ 24 karakter): dikeyde iki satıra kırılan maddeler diyagramlı tahtadan taşıyor (S1B03/S1B05 notu).
        items: [
          {text: 'Mantolama', at: 'L1+0.2'},
          {text: 'Perde ekleme', at: 'L2+0.2'},
          {text: 'Lifli polimer sargı', at: 'L3+0.2'},
          {text: 'Seçimi analiz belirler', at: 'L6+0.2'},
        ],
      },
      visitor: {
        who: 'hasan',
        expr: 'thinking',
        keys: [
          {at: 'L2+1.6', expr: 'surprised', exprDur: 12},
          {at: 'L2+2.6', expr: 'thinking', exprDur: 14},
          {at: 'L4', expr: 'thinking'},
          {at: 'L6.end-0.4', expr: 'happy', exprDur: 14},
        ],
      },
      lead: 0.6,
      lines: [
        {by: 'elif', text: 'Mantolamada kolon, donatılı yeni bir betonla sarılır.'},
        {by: 'elif', text: 'Perde eklemede, temelden başlayan betonarme bir duvar yapılır.'},
        {by: 'elif', text: 'Lifli polimer sargıda kolon, lifli bir tabakayla sarılır.'},
        {by: 'hasan', text: 'Peki bizim binaya hangisi?', to: 'elif', bubble: 'Hangisi?'},
        {by: 'elif', text: 'Önce bina incelenir, zayıf noktaları belirlenir.', to: 'hasan'},
        {by: 'elif', text: 'Hangi yöntemin uygun olduğuna mühendislik analizi karar verir.', to: 'camera'},
      ],
      tail: 0.7,
    },

    // ── 3) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // Davet cümlesi; olgusal iddia yok. Firma beyanı → firmaca teyit (signoff soru 7).
    {
      type: 'cta',
      title: 'Binanıza uygun yolu birlikte inceleyelim.',
      lines: [{by: 'elif', text: 'Binanıza uygun yolu birlikte inceleyelim.'}],
    },
  ],
  caption:
    'Güçlendirme nasıl yapılır? Tek tip bir çözüm yoktur. Kolonlar donatılı yeni bir betonla sarılabilir (mantolama), ' +
    'temelden başlayan yeni betonarme perde duvarlar eklenebilir ya da kolonların çevresine lifli polimer bir tabaka sarılıp yapıştırılabilir (lifli polimer sargı). ' +
    'Bazı yöntemler tek tek elemanları, bazıları binanın bütününü güçlendirir. Hangisinin uygun olduğuna, binanın yerinde ' +
    'incelenmesinden sonra yapılan mühendislik analizi karar verir. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#Güçlendirme', '#Betonarme', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Güçlendirmenin tek bir yöntemi yoktur; yönetmelik eleman ve sistem düzeyinde birden çok yöntem tanımlar ve kapsamadığı türlere de ilkelerine uymak koşuluyla izin verir.',
      source:
        'TBDY-2018 eki (RG 18/3/2018-30364 Mük.) §15.9.3, §15.10 giriş — resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf metni (Sezon 1\'de indirilen kopya; canlı bağlantı 02.12.2026\'da zaman aşımı); ' +
        'M. C. Esen (2025), İTÜ Yüksek Lisans Tezi, polen.itu.edu.tr/items/c0217511-804c-4e63-84f9-bf307d350245.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Mantolamada kolon, dışından donatılı yeni bir beton katmanla (betonarme manto) sarılır.',
      source:
        'TBDY-2018 §15.10.1.1 "Betonarme Sargı" (yatay ve düşey donatı + beton, "manto betonu"; en az sargı kalınlığı ekranda verilmedi), §15.10.2 (kesit büyütme); ' +
        'RYTEİE-2019 (6306 Uyg. Yön. Ek-2) §4.1.10 "betonarme mantolu kolonlar" (ÇŞB ek-2 kopyası; csb.gov.tr TLS hatası).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Perde eklemede iki kolon arasına (çerçeve düzlemine) ya da çerçeveye bitişik, temelden başlayan yeni bir betonarme perde duvar yapılır; perdenin altına temel yapılır.',
      source: 'TBDY-2018 §15.10.5, §15.10.5.1 ("temelden başlayarak perde üst seviyesine kadar sürekli olacaktır"; "Perdenin altına… temel yapılacaktır"), §15.10.5.2.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Lifli polimer sargıda lifli polimer tabaka kolonun çevresine sarılıp yapıştırılır.',
      source: 'TBDY-2018 §15.10.1.3 "Lifli Polimer (LP) Sargı" ("LP tabakasının kolonların çevresine… sarılması ve yapıştırılması ile sargılama sağlanır"); RYTEİE-2019 §4.1.10 "lifli polimer sargılı kolonlar".',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Sargı yöntemleri tek tek elemanları güçlendirir; perde ekleme binanın yanal rijitliğini ve dayanımını (sistemi) artırır (yalnız paylaşım metninde).',
      source:
        'TBDY-2018 §15.9.3.1–15.9.3.2 (eleman / sistem güçlendirmesi), §15.10.1 (sargı: süneklik, kesme ve basınç dayanımı; eğilme kapasitesi arttırılamaz), §15.10.5 ("Yanal rijitliği ve dayanımı yetersiz olan… sistemler… perdelerle güçlendirilebilir"); Esen (2025) özeti.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Önce bina incelenip zayıf noktaları (yetersizlikleri) belirlenir; hangi yöntemin uygun olduğuna mühendislik analizi karar verir.',
      source:
        'TBDY-2018 §15.1.1, §15.2 (bilgi toplama), §15.9.1 (güçlendirilen binanın güvenliği Bölüm 15 hesap yöntemleriyle); ' +
        'RYTEİE-2019 Kapsam: "Bu Esaslarda verilen yöntemler, bina deprem performans değerlendirmesi ve güçlendirmesi amacıyla kullanılamaz." (ÇŞB ek-2 kopyası); ' +
        'Esen (2025): "yöntem seçimi her binanın yapısal özelliklerine ve yetersizliklerine göre yapılmalıdır".',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış daveti: "Binanıza uygun yolu birlikte inceleyelim."',
      source: 'Firma beyanı — firmaca teyit edilmeli (Pilot B04 kapanışındaki çıkar çatışması notu: ICERIK-ONAY-PILOT.md).',
      status: 'doğrulanmalı',
    },
  ],
};
