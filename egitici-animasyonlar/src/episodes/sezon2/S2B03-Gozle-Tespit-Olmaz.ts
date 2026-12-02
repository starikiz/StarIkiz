// Sezon 2 · Bölüm 3 — '"Gözle tespit" olmaz'  (öneri: SEZON1-ONERILER.md → "Diğer öneriler" 7=. "Gözle tespit" olmaz)
//
// TEK MESAJ: Riskli yapı tespiti dışarıdan bakarak yapılmaz; lisanslı tespit, binada yerinde ölçülen
// verilere (rölöve, karot, donatı tespiti) ve bunlarla yapılan analize dayanır.
//
// HİKÂYE: Apartman girişinde Nermin Teyze, komşusunun "bu bina sağlam" dediğini anlatır (kanca) → Elif sakin: dışarıdan bakarak
// tespit yapılmaz → Nermin: "Ya 'çürük' deseydi?" → "O da bir görüş olur, tespit değil." → ofiste tahtada tespitin dayandığı veriler
// → Nermin'in çıkarımı → kapanış.
// TON (jüri notu): "bu sözleri duyarsanız durun" kalıbı YOK; usta/mühendis/rakip hedef alınmaz (sözü söyleyen bir komşu, iyi niyetli);
// "sağlam" ve "çürük" yorumlarına eşit mesafe; korku dili yok.
//
// KAYNAKLAR (02.12.2026'da bu bölüm için okundu):
//  [K2d]   6306 sayılı Kanun md. 2/1-(d): "Riskli yapı: … yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere
//          dayanılarak tespit edilen yapı" — mevzuat.gov.tr konsolide PDF yerel kopyası (S1B04 ile aynı, 16.11.2026).
//  [K3/1]  6306 md. 3/1 (7471/7): tespit "Başkanlıkça lisanslandırılan kurum ve kuruluşlara yaptırılır"; Başkanlık/İdare resen de yapabilir.
//  [K3/8]  6306 md. 3/8-(b)(3): "Yapıda teknik inceleme yapılmadan riskli yapı tespit raporu hazırlanması" idari para cezası
//          gerektiren fiildir → mevzuat, tespitin yerinde teknik incelemeye dayanmasını şart koşar (ekranda madde anılmaz).
//  [Y7]    6306 Uygulama Yön. md. 7/1 (Değişik: RG 21/5/2024-32552): riskli yapılar Ek-2 (RYTEİE) esaslarına göre ve Başkanlık
//          yazılımı kullanılarak tespit edilir — 4/2/2026 konsolide metin (ayna alomaliye.com, 02.12.2026).
//  [RYT]   RYTEİE-2019 (Ek-2; Değişik: RG 16/2/2019-30688), ÇŞB "ek 2" docx yerel kopyası (15.11.2026; csb.gov.tr bugün de 503).
//          Betonarme (az katlı) bölümünden:
//          · §4.1.1–4.1.2 "Rölöve ve Bilgi Toplama": rölövede "tüm kolon, perde, kiriş ve döşeme boyutları, … dolgu duvar yerleşimi
//            ve kalınlıkları belirlenecektir. Binanın kat adedi ve tüm kat yükseklikleri ölçülerek rölövede belirtilecektir."
//          · donatı: "mevcut donatı düzenini belirlemek amacıyla her kat için toplam kolon sayısının en az %20'sinde … tespit
//            yapılacaktır" (+ kabuk betonu sıyırma, korozyon).
//          · beton: önce tahribatsız yöntemler; "En düşük değerlerin tespit edildiği kolonların ve perdelerin yarısından beton
//            numunesi alınacaktır"; numuneler TS EN 12504-1'e göre alınıp deneye tabi tutulur, Ek-B ile düzeltilir.
//          · §4.2–4.3: üç boyutlu model ve hesap → "analiz".
//          · Ek-A A.1.1: bölgesel (gözleme dayalı) basitleştirilmiş yöntemler "tekil binada risk değerlendirme amaçlı olarak
//            kullanılamaz." → resmî esasların kendisi bile gözlemsel yöntemi tek bina hükmü için kullanmaz.
//            (WebSearch özetinde ÇŞB Ek-A eğitim sunumu da "tekil bina bazında değerlendirme için geçerli değildir" diyor; sunum açılamadı.)
//          Madde numaraları docx'te otomatik; S1B05/S1B03 ile aynı yoldan (iç atıflardan) çıkarıldı. Yığma binalar için RYTEİE §7 ayrı
//          esaslar içerir → karot satırı "betonarme binada" diye niteledi.
//  [FİRMA] Kapanış (S1B01'de onaylanan cümle) — firmaca teyit.
//
// BİLEREK KULLANILMAYANLAR: numune/tarama oranları (%20, 12 adet vb.), "%85" kuralı, ceza tutarları, "gözle tespit yapanlar" gibi
// suçlayıcı genelleme, "hasar tespiti gözlemseldir" (S1B01 ile karışmasın).
import type {Episode2} from '../../types';

export const s2e03: Episode2 = {
  id: 'S2B03-Gozle-Tespit-Olmaz',
  number: 3,
  season: 2,
  series: 'Yapı Güvenliği 101',
  topic: '"Gözle tespit" olmaz',
  status: 'taslak',
  scenes: [
    // ── 1) KANCA · apartman girişi (sabah) ────────────────────────────────────────────────────────────────────────────
    // L1 Nermin aktarır (iddia yok; kurgusal komşu yorumu).
    // L2 "Riskli yapı tespiti dışarıdan bakarak yapılmaz." (bağımsız denetim 02.12.2026: eski "riskli olup olmadığına … karar verilmez" 6306 md. 6/A-2'deki hasarlı bina "riskli yapı kabulü" ile çelişiyordu) → [K2d] (ilmî ve teknik verilere dayanılarak tespit),
    //    [Y7] + [RYT] (Ek-2 esasları: rölöve, malzeme, donatı, analiz), [RYT] Ek-A A.1.1, [K3/8] (b)(3).
    // L3 Nermin'in karşı sorusu (iddia yok). L4 "O da bir görüş olur, tespit değil." → L2'nin simetriği; yeni dayanak gerekmez.
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'morning'},
      lead: 0.35,
      cast: {
        nermin: {
          spot: {v: 'nerminV', h: 'nermin'},
          expr: 'happy',
          arms: 'explain',
          keys: [
            {at: 'L1.end', arms: 'clasp'},
            {at: 'L2+0.6', expr: 'surprised', exprDur: 10},
            {at: 'L2+1.6', expr: 'thinking', exprDur: 14},
            {at: 'L3', arms: 'explain'},
            {at: 'L3.end', arms: 'clasp'},
            {at: 'L4+1.0', expr: 'thinking', headTilt: 4, dur: 0.5},
          ],
        },
        elif: {
          spot: {v: 'hasanV', h: 'hasan'},
          flip: true,
          expr: 'neutral',
          arms: 'rest',
          keys: [
            {at: 'L1+1.2', expr: 'thinking', exprDur: 14},
            {at: 'L2', expr: 'neutral', arms: 'explain'},
            {at: 'L2.end', arms: 'rest'},
            {at: 'L4', expr: 'happy', arms: 'explain'},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: 'twoShot', h: 'twoShot'}, move: 'cut'},
        {at: 0.1, frame: {v: 'nerminMedium', h: 'nerminMedium'}, move: 'slow', dur: 2.6}, // kanca: Nermin'e yavaş push-in
        {at: 'L2-0.3', frame: 'twoShot', move: 'ease', dur: 1.1},
      ],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, komşumuz "bu bina sağlam" dedi. Rahat mıyız?', to: 'elif', bubble: 'Sağlam mı?'},
        {by: 'elif', text: 'Riskli yapı tespiti dışarıdan bakarak yapılmaz.'},
        {by: 'nermin', text: 'Ya biri "çürük" deseydi?'},
        {by: 'elif', text: 'O da bir görüş olur, tespit değil.'},
      ],
      tail: 0.6,
    },

    // ── 2) OFİS · tahta: tespit neye dayanır? ──────────────────────────────────────────────────────────────────────────
    // L1 "Tespit, lisanslı bir kuruluşun binada ölçtüğü verilere dayanır." → [K3/1], [K2d], [Y7]; [K3/8] (b)(3).
    // L2 / madde 1 "rölöve: kolon, kiriş ve duvarlar ölçülür" → [RYT] §4.1.2.
    // L3 / madde 2 "Betonarme binada betondan karot numunesi alınıp test edilir." → [RYT] §4.1 (beton numunesi, TS EN 12504-1, Ek-B).
    // L4 / madde 3 "Kolonlardaki donatı da tespit edilir." → [RYT] §4.1 (donatı düzeni tespiti).
    // L5 / madde 4 "Sonra bu verilerle bina analiz edilir." → [RYT] §4.2–4.3; [Y7] (Başkanlık yazılımı).
    // L6 Nermin'in çıkarımı → bölümün tek mesajı; yeni iddia yok.
    {
      type: 'board',
      transition: 'dip',
      time: 'day',
      board: {
        title: 'Tespit neye dayanır?',
        layout: 'bullets',
        items: [
          {text: 'Rölöve: kolon, kiriş, duvarlar ölçülür', at: 'L2+0.2'},
          {text: 'Karot: betondan numune alınır', at: 'L3+0.2'},
          {text: 'Donatı tespiti yapılır', at: 'L4+0.2'},
          {text: 'Veriler analizle değerlendirilir', at: 'L5+0.2'},
        ],
      },
      visitor: {
        who: 'nermin',
        expr: 'thinking',
        keys: [
          {at: 'L2+0.6', look: 'board'},
          {at: 'L4+0.4', expr: 'happy', exprDur: 14},
          {at: 'L5.end', look: 'elif'},
        ],
      },
      lines: [
        {by: 'elif', text: 'Tespit, lisanslı bir kuruluşun binada ölçtüğü verilere dayanır.', to: 'nermin'},
        {by: 'elif', text: 'Önce rölöve alınır; kolon, kiriş ve duvarlar ölçülür.'},
        {by: 'elif', text: 'Betonarme binada betondan karot numunesi alınıp test edilir.'},
        {by: 'elif', text: 'Kolonlardaki donatı da tespit edilir.'},
        {by: 'elif', text: 'Sonra bu verilerle bina analiz edilir.'},
        {by: 'nermin', text: 'Demek tespit, bakışla değil ölçümle yapılıyor.', to: 'elif'},
      ],
      tail: 0.9,
    },

    // ── 3) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // Firma daveti → [FİRMA] (S1B01 ile aynı cümle).
    {
      type: 'cta',
      title: 'Binanızın durumunu birlikte netleştirelim.',
      lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}],
    },
  ],
  caption:
    'Komşunuz ya da bir tanıdığınız binaya bakıp "sağlam" ya da "çürük" mü dedi? Bu bir görüştür, tespit değil. ' +
    '6306 sayılı Kanun\'a göre riskli yapı, ilmî ve teknik verilere dayanılarak tespit edilir. ' +
    'Tespiti lisanslı kuruluş, Riskli Yapıların Tespit Edilmesine İlişkin Esaslara göre yapar: rölöve alınır, betonarme binada betondan karot ' +
    'numunesi alınıp test edilir, donatı tespit edilir ve bu verilerle bina analiz edilir. ' +
    'Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#RiskliYapıTespiti', '#Karot', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Riskli yapı tespiti dışarıdan bakarak yapılmaz; riskli yapı ilmî ve teknik verilere dayanılarak tespit edilir.',
      source:
        '6306 sayılı Kanun md. 2/1-(d) (mevzuat.gov.tr konsolide PDF, yerel kopya 16.11.2026); 6306 Uyg. Yön. md. 7/1 (RG 21/5/2024-32552; 4/2/2026 konsolide, ayna alomaliye.com); ' +
        'RYTEİE-2019 Ek-A A.1.1 (gözleme dayalı basitleştirilmiş yöntemler "tekil binada risk değerlendirme amaçlı olarak kullanılamaz"); 6306 md. 3/8-(b)(3) (teknik inceleme yapılmadan rapor hazırlanması cezai fiildir).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Tespiti lisanslı bir kuruluş (Başkanlık/İdare de resen) yapar ve binada (sahada) ölçülen verilere dayanır.',
      source: '6306 md. 3/1 (7471/7) ve md. 3/8-(b)(3); RYTEİE-2019 §4.1 "Rölöve ve Bilgi Toplama".',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Rölöve alınır; kolon, kiriş (ve perde, döşeme) boyutları ile dolgu duvarların yeri ölçülür.',
      source: 'RYTEİE-2019 §4.1.2 (az katlı betonarme) / §5.1.1 (orta katlı) — ÇŞB ek 2 docx yerel kopyası (15.11.2026).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Betonarme binada betondan karot (beton numunesi) alınıp test edilir.',
      source: 'RYTEİE-2019 §4.1 (inceleme katında tahribatsız ön ölçüm, en düşük değerli elemanların yarısından beton numunesi; TS EN 12504-1; Ek-B düzeltmesi).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kolonlardaki donatı da tespit edilir.',
      source: 'RYTEİE-2019 §4.1 (mevcut donatı düzeni, kolon ve perdelerin belirli bir kısmında tespit; kabuk betonu sıyırma).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bu verilerle bina analiz edilir.',
      source: 'RYTEİE-2019 §4.2 (üç boyutlu model) ve §4.3 (hesap yöntemi); Uyg. Yön. md. 7/1 (Başkanlıkça belirlenen elektronik yazılım).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Binanızın durumunu birlikte netleştirelim."',
      source: 'Firma beyanı — S1B01 kapanışıyla aynı; firmaca teyit edilmeli (lisansın yayın tarihinde güncel olduğu dahil).',
      status: 'doğrulanmalı',
    },
  ],
};
