// Sezon 2 · Bölüm 5 — Kısa kolon nedir?  (öneri: SEZON2-ONERILER.md → "### 5. B07")
//
// TEK MESAJ: Bant pencere (ya da kolona bitişik yarım duvar) kolonun serbest boyunu kısaltır; kısalan kolon daha büyük
// kesme kuvveti alır. Bu yüzden yönetmelikte ayrı koşulları vardır ve mevcut bina incelemesinde ayrıca işaretlenir.
//
// HİKÂYE: Sokakta Hasan Bey bodrumdaki dar pencereleri sorar (kanca, 0–3 sn) → Elif binaya "içeriden" bakar (kesit açılır,
// B2 kısa kolonu vurgulanır) → Hasan'ın sezgisel yanılgısı: "Kısa olunca daha sağlam olmaz mı?" → ofiste tahtada Elif
// açıklar (short-column diyagramı) → Hasan anlar ("kısa, sağlam demek değil") → kapanış.
//
// KAYNAKLAR (hepsi 16.11.2026'da bu bölüm için yeniden okundu):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki "Deprem Etkisi Altında Binaların Tasarımı İçin Esaslar"
//          (RG 18/3/2018, sayı 30364 Mükerrer) — resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf (birincil, PDF metni okundu).
//          · §7.3.8 "Kısa Kolonlara İlişkin Koşullar": "Kısa kolonlar, taşıyıcı sistem nedeni ile veya dolgu duvarlarında
//            kolonlar arasında bırakılan boşluklar nedeni ile oluşabilirler (Şekil 7.6)." Kesme kuvveti Denk.(7.5) ile, ℓn = kısa
//            kolonun SERBEST BOYU alınarak hesaplanır; kısa kolonun tüm boyunca sarılma bölgesi enine donatı koşulları uygulanır;
//            dolgu duvarı kolona tamamen bitişikse enine donatı tüm kat yüksekliğince sürdürülür.
//          · §7.3.7.1 Denk.(7.5): Ve = (Ma + Mü) / ℓn → aynı uç momentlerinde serbest boy kısaldıkça kesme kuvveti büyür.
//          · §15.2.4.1 / §15.2.5.1 (mevcut binalar, bilgi düzeyleri; §15.2.6.1 15.2.4.1'e gönderir): "Binadaki kısa kolonlar
//            ve benzeri olumsuzluklar kat planına ve kesitlere işlenecektir."
//          · §15.4.8: "7.3.8'e göre kısa kolon olarak tanımlanan kolonlar, taşıyıcı sistem modelinde gerçek serbest boyları ile
//            tanımlanacaktır."  · §15.5.2.2: kırılma türü kesme olan eleman "gevrek" sayılır (ekranda kullanılmadı).
//  [KOC]   Koç, V. (2016) "Deprem öncesi ve sonrası gözlenen beton ve donatı korozyonları ile kısa kolon hasarlarının
//          incelenmesi", Avrupa Bilim ve Teknoloji Dergisi 4(7):8-20 — dergipark.org.tr/tr/download/article-file/714605
//          (hakemli derleme, okundu): duvar desteği alan kolon yalnız desteksiz boyunca serbest çalışır, çalışma boyu
//          kısalır, kolon rijitleşir; rijit eleman deprem kuvvetini üstüne çeker; "Kısa kolonda oluşan kesme kuvveti kısa
//          kolonun yüksekliği ile ters orantılıdır"; bant pencerelerin oluşturduğu kısa kolon örnekleri (bodrum ve zemin kat).
//  [RYTEİE] Riskli Yapıların Tespit Edilmesine İlişkin Esaslar (2019) metnine bu oturumda ERİŞİLEMEDİ (csb.gov.tr: TLS
//          zinciri hatası / 503). Bu yüzden bölüm "6306 riskli yapı tespitinde kısa kolon ayrıca incelenir" DEMİYOR; yalnız
//          TBDY-2018 Bölüm 15'e (mevcut bina değerlendirmesi) dayanan "mevcut bina incelemesinde plana işlenir" diyor.
//          RYTEİE-2019 ile tutarlılığı Gürkan Bey teyit etmeli.
//
// TON: korku dili yok. "Ani hasar", "göçme", "çökme" gibi sözcükler ve X çatlak kullanılmadı; diyagram sakin.
import type {Episode2} from '../../types';

export const s2b05: Episode2 = {
  id: 'S2B05-Kisa-Kolon',
  number: 5,
  series: 'Yapı Güvenliği 101',
  topic: 'Kısa kolon nedir?',
  status: 'taslak',
  scenes: [
    // ── 1) SOKAK · bant pencereler → kesit → kısa kolon ───────────────────────────────────────────────────────────────
    // L1 kanca (soru, olgusal iddia yok).
    // L2 "Bunlara bant pencere denir." → terim: [KOC] (bodrum/zemin kat "bant pencere"); "Etkileyebilir" → [TBDY] §7.3.8
    //    ("dolgu duvarlarında kolonlar arasında bırakılan boşluklar nedeni ile oluşabilirler").
    // L3 "Duvar kolonu yandan tutar; kolon yalnız pencere hizasında serbest kalır." → [KOC] s.9 (duvar desteği alan kolon
    //    "sadece bölme duvarı desteği almayan uzunluğu boyunca serbest çalışacaktır").
    // L4 "Boyu böyle kısalan kolona kısa kolon denir." → [TBDY] §7.3.8 + Şekil 7.6; [KOC] s.9.
    // Etiketler yalnız çizimde görüneni adlandırır: "bant pencere", "kısa kolon" (setin B2 vurgusu + serbest boy ölçüsü).
    // L5 Hasan'ın sorusu yanılgıdır (iddia değil); cevabı 2. sahnede.
    {
      type: 'set-dialog',
      set: {id: 'street', time: 'day', props: {xray: 0}},
      lead: 0.5,
      cast: {
        elif: {
          spot: {v: 'elifDikey', h: 'elif'},
          expr: 'neutral',
          arms: 'rest',
          keys: [
            {at: 'L1+1.2', expr: 'thinking', look: {x: 1036, y: 1530}},
            {at: 'L2', expr: 'happy', look: 'auto'},
            {at: 'L2+1.4', arms: 'point', look: {x: 960, y: 1530}},
            {at: 'L5', arms: 'rest', expr: 'neutral'},
            {at: 'L5.end+0.1', expr: 'happy', exprDur: 14},
          ],
        },
        hasan: {
          spot: {v: 'hasanDikey', h: 'hasan'},
          expr: 'thinking',
          arms: 'rest',
          keys: [
            {at: 'L1.end+0.2', arms: 'rest'},
            {at: 'L4+0.6', expr: 'surprised', exprDur: 12},
            {at: 'L5', expr: 'thinking', arms: 'explain'},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: 'ikili', h: 'orta'}, move: 'cut'},
        // Elif "içeriden bakalım" derken: dikeyde ikili kadraj bütün binayı zaten gösterir (sabit); yatayda geniş plana
        // yavaşça geri çekil, kesit bu sırada alttan açılır (karakterler kadrajda kalır)
        {at: 'L2+1.2', frame: {v: 'ikili', h: 'genis'}, move: 'slow', dur: 2.4},
        // satır başında kısa kolona kesme (yumuşak geçişte karakterler kadraj kenarında büyüyüp alt yazıya biniyordu)
        {at: 'L3-0.1', frame: 'kisaKolon', move: 'cut'},
        // Hasan'ın tepkisi: kesme (kesit açık kalır, arka planda vurgulu kısa kolon görünür). Dikeyde ikili kadrajda
        // karakterler küçük kaldığı için Hasan + B2'yi birlikte alan serbest yakın kadraj.
        {at: 'L5-0.15', frame: {v: {x: 1180, y: 1640, zoom: 1.6}, h: 'orta'}, move: 'cut'},
      ],
      setKeys: [
        {at: 'L2+2.0', xray: 1, dur: 1.6},
        {at: 'L3+1.6', highlightColumn: 'B2'},
      ],
      callouts: [
        {at: 'L2+0.6', until: 'L2+2.2', anchor: 'bandWindow2', text: 'bant pencere', pos: 'below'},
        {at: 'L4+0.3', until: 'L5-0.15', anchor: 'shortColumn', text: 'kısa kolon', side: 'right', pos: 'below'},
      ],
      lines: [
        {by: 'hasan', text: 'Elif Hanım, şu bodrum pencereleri kolonu etkiler mi?', arms: 'point', to: 'elif'},
        {by: 'elif', text: 'Etkileyebilir. Bunlara bant pencere denir. İçeriden bakalım.', arms: 'explain'},
        {by: 'elif', text: 'Duvar kolonu yandan tutar; kolon yalnız pencere hizasında serbest kalır.', pause: 0.5},
        {by: 'elif', text: 'Boyu böyle kısalan kolona kısa kolon denir.'},
        {by: 'hasan', text: 'Kısa olunca daha sağlam olmaz mı?', bubble: 'Daha sağlam?'},
      ],
      tail: 0.8,
    },

    // ── 2) OFİS · tahta: neden ayrıca ele alınır? ────────────────────────────────────────────────────────────────────
    // Diyagram short-column: yarım duvar + bant pencere yükselir, serbest boy ölçüsü kısalır (etiketsiz).
    // L1 / madde 1 "Serbest boy kısalır" → [TBDY] §7.3.8 (ℓn = kısa kolonun serbest boyu); [KOC] s.9.
    // L2 / madde 2 "Kesme kuvveti artar" + "daha rijit olur" → [TBDY] §7.3.7.1 Denk.(7.5) Ve=(Ma+Mü)/ℓn ile
    //    §7.3.8; [KOC] s.9 (kolon rijitleşir, kuvveti üstüne çeker) ve s.15 ("kesme kuvveti kısa kolonun yüksekliği ile ters
    //    orantılıdır").
    // L3 / madde 3 "Yönetmelikte ayrı koşul" → [TBDY] §7.3.8 başlığı ve hükmü (tasarım, süneklik düzeyi yüksek
    //    kolonlar; §7.7.6 sınırlı süneklik için de gönderme yapar).
    // L4 / madde 4 "İncelemede plana işlenir" → [TBDY] §15.2.4.1 / §15.2.5.1 (mevcut binalar). RYTEİE-2019 teyidi bekliyor.
    // L5 Hasan'ın çıkarımı ("kısa, sağlam demek değil") → L2'nin sade tekrarı ([KOC] s.9); yeni iddia yok.
    {
      type: 'board',
      transition: 'dip',
      time: 'day',
      board: {
        title: 'Kolon kısalınca',
        layout: 'bullets',
        diagram: {name: 'short-column', at: 'L1'}, // ölçü etiketi yok: 2. maddeyle çakışıyordu; 1. madde zaten "serbest boy" der
        items: [
          // Tek satırlık kısa maddeler: iki satırlık maddelerle tahtaya (diyagramla) yalnız 3 madde sığıyor.
          {text: 'Serbest boy kısalır', at: 'L1+0.4'},
          {text: 'Kesme kuvveti artar', at: 'L2+0.4'},
          {text: 'Yönetmelikte ayrı koşul', at: 'L3+0.3'},
          {text: 'İncelemede plana işlenir', at: 'L4+0.3'},
        ],
      },
      visitor: {
        who: 'hasan',
        expr: 'thinking',
        keys: [
          {at: 'L2+1.2', expr: 'surprised', exprDur: 12},
          {at: 'L3+0.8', expr: 'thinking'},
          {at: 'L5', expr: 'happy', exprDur: 14},
        ],
      },
      lines: [
        {by: 'elif', text: 'Bant pencere, kolonun serbest boyunu kısaltır.'},
        {by: 'elif', text: 'Kısalan kolon daha rijit olur ve daha büyük kesme kuvveti alır.'},
        {by: 'elif', text: 'Bu yüzden yönetmelik kısa kolona ayrı koşullar koyar.'},
        {by: 'elif', text: 'Mevcut bina incelemesinde de kısa kolonlar plana işlenir.'},
        {by: 'hasan', text: 'Demek kısa, sağlam demek değil.', to: 'elif'},
      ],
      tail: 0.9,
    },

    // ── 3) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // Firma beyanı (davet) → firmaca teyit edilmeli (öneri dosyasındaki CTA metni).
    {
      type: 'cta',
      title: 'Binanızda böyle bir durum var mı? Birlikte bakalım.',
      lines: [{by: 'elif', text: 'Binanızda böyle bir durum var mı? Birlikte bakalım.'}],
    },
  ],
  caption:
    'Bodrumdaki bant pencereler ya da kolona bitişik yarım duvarlar kolonun serbest boyunu kısaltabilir. Buna kısa kolon denir; ' +
    'kısalan kolon daha büyük kesme kuvveti alır. Bu yüzden deprem yönetmeliğinde kısa kolon için ayrı koşullar vardır ve mevcut ' +
    'bina incelemesinde kısa kolonlar plana işlenir. Binanızdaki durumu yerinde inceleme gösterir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#KısaKolon', '#Betonarme', '#DepremYönetmeliği', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Bodrum ve zemin kattaki bu dar, yüksekte bırakılan pencerelere "bant pencere" denir.',
      source: 'Koç, V. (2016), Avrupa Bilim ve Teknoloji Dergisi 4(7):8-20, s.15 — dergipark.org.tr/tr/download/article-file/714605 (okundu 16.11.2026).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bant pencere (dolgu duvarda kolonlar arasında bırakılan boşluk) kolonu etkileyebilir: kısa kolon oluşabilir.',
      source: 'TBDY-2018 eki §7.3.8 ve Şekil 7.6 (RG 18/3/2018-30364 Mük.; resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf, birincil, okundu 16.11.2026).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Duvar kolonu yandan destekler; kolon yalnız duvar desteği almayan (pencere hizasındaki) boyunca serbest çalışır, yani serbest boyu kısalır.',
      source: 'Koç (2016) s.9 ("sadece bölme duvarı desteği almayan uzunluğu boyunca serbest çalışacaktır"); TBDY-2018 §7.3.8 (ℓn = kısa kolonun serbest boyu).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Serbest boyu bu şekilde kısalan kolona kısa kolon denir.',
      source: 'TBDY-2018 §7.3.8 + Şekil 7.6; Koç (2016) s.9 ve §4.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kısalan kolon daha rijit olur ve daha büyük kesme kuvveti alır (kısa bölümde kesme kuvveti artar).',
      source:
        'TBDY-2018 §7.3.7.1 Denk.(7.5) Ve = (Ma+Mü)/ℓn, §7.3.8 (ℓn = serbest boy) — aynı uç momentlerinde ℓn kısaldıkça Ve büyür (formülden çıkarım); ' +
        'Koç (2016) s.9 (kolon rijitleşir, deprem kuvvetini üstüne çeker) ve s.15 ("kesme kuvveti kısa kolonun yüksekliği ile ters orantılıdır").',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Deprem yönetmeliği kısa kolon için ayrı koşullar koyar.',
      source: 'TBDY-2018 §7.3.8 "Kısa Kolonlara İlişkin Koşullar" (kesme hesabı, tüm boyda sarılma donatısı, bitişik duvarda tüm kat yüksekliğince enine donatı); §7.7.6.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Mevcut bina incelemesinde kısa kolonlar kat planına ve kesitlere işlenir (ve modelde gerçek serbest boyuyla tanımlanır).',
      source:
        'TBDY-2018 §15.2.4.1, §15.2.5.1 (§15.2.6.1 gönderme), §15.4.8. RYTEİE-2019 (6306 riskli yapı tespiti) metnine erişilemedi (csb.gov.tr TLS/503): ' +
        '6306 tespiti için aynı ifadenin geçerliliğini Gürkan Bey teyit etmeli.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kısa olması, kolonun daha sağlam olduğu anlamına gelmez (Hasan Bey\'in çıkarımı).',
      source: 'Koç (2016) s.9 (rijitleşen kolon hesaptakinden fazla yüke maruz kalır, kesme kırılması eğilimi) — sade ifade, Gürkan Bey onayı gerekli.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış daveti: "Binanızda böyle bir durum var mı? Birlikte bakalım."',
      source: 'Firma beyanı — SEZON2-ONERILER.md B07 CTA önerisi; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
