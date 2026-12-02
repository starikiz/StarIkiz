// Sezon 2 · Bölüm 5 — Eski bina riskli, yeni bina sağlam mı?
// Kaynak öneri: SEZON1-ONERILER.md → "Diğer öneriler" 10. S2-B05 (jüri: "B09 ile örtüşüyor; B05 daha kolay, doğrulanacak tarih yok").
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Binanın yaşı bir ipucudur, hüküm değildir. Gerçek durumu beton, donatı, taşıyıcı sistem, zemin ve işçilik belirler;
// bunu ancak yerinde inceleme gösterir.
//
// HİKÂYE: Nermin Teyze evinde, kanepede: "Yeni bina sağlamdır, değil mi?" (kanca) — kızının dairesi yepyeni, kendi binası eski →
// Elif: yaş ipucudur, hüküm değil → sokakta Elif binaya "içeriden" bakar (kesit açılır): kolon, kiriş, temel; beton, donatı, taşıyıcı
// sistem içeride, zemin altta, işçilik hepsinde → Nermin kendisi sonuca varır: "Yaşına bakıp karar verilmez." → kapanış.
//
// TARİH / YÖNETMELİK YILI YOK: hiçbir yönetmelik yılı, yapım yılı eşiği ya da "şu yıldan önceki binalar" ifadesi kullanılmadı (öneri
// dosyasındaki uyarı; B09 ile ayrım). "Kırk yaşında" Nermin'in kendi binası için kurgusal bir ayrıntıdır, eşik değildir.
// TON: deprem, yıkım, göçme imgesi yok. "Yeni bina da riskli olabilir" diye korkutulmaz; "yaşına bakarak bilinmez" denir.
//
// KAYNAK ERİŞİM NOTU (02.12.2026):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.). Canlı resmigazete.gov.tr bağlantısı bu oturumda zaman aşımına
//          uğradı; Sezon 1'de resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf'ten çıkarılmış metin (scratchpad/tbdy.txt) okundu:
//          · §15.2.1.1 mevcut binanın değerlendirmesinde kullanılacak bilgiler "binaların projelerinden ve raporlarından, binada yapılacak
//            gözlem ve ölçümlerden, binadan alınacak malzeme örneklerine uygulanacak deneylerden elde edilecektir."
//          · §15.2.1.2 bilgi toplama: "yapısal sistemin tanımlanması, bina geometrisinin, temel sisteminin ve zemin özelliklerinin
//            saptanması, varsa mevcut hasarın… belirlenmesi, eleman boyutlarının ölçülmesi, malzeme özelliklerinin saptanması, sahada
//            derlenen tüm bu bilgilerin binanın varsa projesine uygunluğunun kontrolü" → yapılan bina projeden farklı olabilir.
//          · §1.2.3 yönetmeliğe göre tasarlanan binalar "malzeme ve işçilik koşulları bakımından" standartlara uygun olacaktır → işçilik,
//            tasarımdan ayrı bir koşuldur.
//  [EK2]   6306 Uyg. Yön. Ek-2 "Riskli Yapıların Tespit Edilmesine İlişkin Esaslar" (RG 16/2/2019-30688; RG 21/6/2019-30808 ile değişik).
//          webdosya.csb.gov.tr bu oturumda da TLS hatası verdi; Sezon 1'de indirilen ÇŞB "ek 2" metni (scratchpad/ek2.txt) okundu:
//          · "Riskli yapı tespitlerinde yapının bulunduğu zemin sınıfı, zemin etüdü ile belirlenecektir." (zemin)
//          · Ek-A (bölgesel ön değerlendirme): "Binanın görünen kalitesi malzeme ve işçilik kalitesine ve binanın bakımına verilen önemi
//            yansıtır." Ek-A A.1.1: bu basitleştirilmiş yöntemler "tekil binada risk değerlendirme amaçlı olarak kullanılamaz."
//            → dışarıdan bakarak yapılan değerlendirme bile tek bina için hüküm vermez. (Ek-A parametre listesinde yapım yılı yok;
//            bu ekranda iddia edilmedi.)
//          · Beton (karot) ve donatı tespiti yerinde yapılır (Ek-2 §4.1.5 ve §4.1.8; S1B03/S1B05 kaynak notlarıyla aynı kopya).
//  [IMO]   TMMOB İnşaat Mühendisleri Odası, "6 Şubat 2023 Kahramanmaraş Pazarcık ve Elbistan Depremleri Ön Değerlendirme Raporu",
//          14 Şubat 2023, s. 3 — tmmob.org.tr/sites/default/files/imo_deprem_raporu_2.pdf (02.12.2026'da indirildi, okundu):
//          eski binalarda beton kalitesinin proje beton sınıfının altında kalmasının yaygın olduğu; "Ancak daha sonraki yıllarda yapılan,
//          hatta birkaç yıl önce yapılan bazı binaların da… ağır hasar aldığı tespit edilmiştir. Yeni deprem yönetmelikleri ile
//          tasarlanmış… bu binalar"; "Hiçbir binanın detaylı teknik incelemesi yapılmadan [hasar] sebebini söylemek mümkün olmamakla…".
//          Raporun deprem/göçme bağlamı ekrana TAŞINMADI; yalnız "yaş tek başına hüküm vermez" çıkarımı için kullanıldı.
// Bütün iddialar `sources` listesinde; Gürkan Bey onaylayana kadar status 'doğrulanmalı'.
import type {Episode2} from '../../types';

// Sokak kesiti (src/sets/bina-cephesi/geometry.ts): kolon aksları x 840…1560; 1. kat kirişi ≈ y 1334–1356; radye temel y ≈ 1646–1680.
const BUILDING_LOOK = {x: 1200, y: 1250};
const FOUNDATION = {x: 1290, y: 1664};

export const s2e05: Episode2 = {
  id: 'S2B05-Eski-Bina-Yeni-Bina',
  number: 5,
  season: 2,
  series: 'Yapı Güvenliği 101',
  topic: 'Eski bina riskli, yeni bina sağlam mı?',
  status: 'taslak',
  scenes: [
    // ── 1) OTURMA ODASI · kanca: "yeni bina sağlamdır, değil mi?" ─────────────────────────────────────────────────────
    // L1, L2 (Nermin) soru ve kurgusal ayrıntı — iddia yok. ("kırk yaşında": Nermin'in kendi binası; eşik/yönetmelik yılı değildir.)
    // L3 "Yaş bir ipucu, ama tek başına hüküm değil." → [IMO] s.3 (eski binalarda düşük beton kalitesi yaygın → ipucu; yeni
    //    yönetmelikle tasarlanmış bazı yeni binalarda da ağır hasar → hüküm değil); [EK2] Ek-A A.1.1 (dışarıdan basitleştirilmiş
    //    değerlendirme bile tekil bina için kullanılamaz).
    // L4 "Yenisi de, eskisi de yerinde incelenerek anlaşılır." (bağımsız denetim: "ancak ölçerek" mutlaktı; proje, rölöve, gözlem de bilgi kaynağı) → [TBDY] §15.2.1.1 (gözlem, ölçüm, malzeme deneyleri); [EK2] (karot, donatı
    //    tespiti, zemin etüdü). "Yeni bina" için de geçerli: [IMO] "detaylı teknik inceleme yapılmadan… söylemek mümkün değil".
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'none'}},
      lead: 0.3,
      cast: {
        nermin: {
          spot: 'nerminSofa',
          sofa: true,
          flip: true,
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L1.end', expr: 'thinking', exprDur: 14},
            {at: 'L2+1.2', expr: 'worried', exprDur: 14},
            {at: 'L2.end+0.1', arms: 'clasp'},
            {at: 'L3+1.0', expr: 'thinking', exprDur: 14},
            {at: 'L4.end-0.5', expr: 'surprised', exprDur: 12},
          ],
        },
        elif: {
          spot: 'elifCenter',
          enter: {from: 'left', at: 0, dur: 1.4},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L2+1.0', expr: 'thinking', exprDur: 14, headTilt: 3, dur: 0.5},
            {at: 'L3', expr: 'happy', exprDur: 14, headTilt: 0, dur: 0.4},
          ],
        },
      },
      camera: [
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.6, frame: {v: {x: 960, y: 1450, zoom: 1.15}, h: 'sofaTwoShot'}, move: 'slow', dur: 3},
      ],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, yeni bina sağlamdır, değil mi?', to: 'elif', arms: 'explain', bubble: 'Sağlam mı?'},
        {by: 'nermin', text: 'Kızımın dairesi yepyeni. Bizim bina kırk yaşında.', arms: 'prop'},
        {by: 'elif', text: 'Yaş bir ipucu, ama tek başına hüküm değil.', arms: 'explain'},
        {by: 'elif', text: 'Yenisi de, eskisi de yerinde incelenerek anlaşılır.'},
      ],
      tail: 0.5,
    },

    // ── 2) SOKAK · binanın içi: durumu ne belirler? ───────────────────────────────────────────────────────────────────
    // L1 "Asıl durumun çoğu içeride, dışarıdan görünmez." ("çoğu": öz denetim — yumuşak kat, kısa kolon gibi bazı düzensizlikler
    //    dışarıdan da gözlenir, Ek-A bunları dış gözlemle sayar; beton, donatı, detay ve temel ise görünmez) → [TBDY] §15.2.1.1–15.2.1.2 (eleman detayları, malzeme özellikleri, temel sistemi
    //    yerinde ölçüm/deneyle belirlenir; dışarıdan gözlem yetmez); [EK2] Ek-A A.1.1.
    // L2 "Betonun dayanımı, donatı ve taşıyıcı sistem burada." → [TBDY] §15.2.1.2 ("yapısal sistemin tanımlanması… malzeme özelliklerinin
    //    saptanması"), §15.2.4–15.2.5 (beton numunesi, donatı tespiti); [EK2] §4.1.5 (donatı tespiti), §4.1.8 (beton numunesi); [IMO] (beton kalitesi).
    // L3 "Zemin ve yapım işçiliği de sonucu etkiler." → zemin: [TBDY] §15.2.1.2 ("temel sisteminin ve zemin özelliklerinin saptanması"),
    //    [EK2] ("zemin sınıfı, zemin etüdü ile belirlenecektir"); işçilik: [TBDY] §1.2.3 ("malzeme ve işçilik koşulları"), [EK2] Ek-A
    //    ("malzeme ve işçilik kalitesi"); [IMO] s.3 (konstrüktif zafiyetler: uygulanmayan donatı detayları).
    // L4 (Nermin) çıkarım "Demek yaşına bakıp karar verilmez." → L1 sahne 1 L3 ile aynı dayanak; yeni iddia yok.
    // L5 "Evet. Bunu yerinde yapılan inceleme gösterir." → [TBDY] §15.2.1.1, §15.2.1.3 (inceleme, veri toplama, malzeme örneği alma
    //    inşaat mühendislerinin sorumluluğunda); [EK2] (riskli yapı tespiti yerinde ölçüme dayanır).
    // Etiketler yalnız çizimde görüneni adlandırır: "kolon", "kiriş", "temel". Hüküm bildiren etiket yok.
    {
      type: 'set-dialog',
      transition: 'dip',
      set: {id: 'street', time: 'day', props: {xray: 0}},
      lead: 0.5,
      cast: {
        elif: {
          spot: {v: 'elifDikey', h: 'elif'},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L1+0.6', arms: 'explain', look: BUILDING_LOOK},
            {at: 'L2', arms: 'point', look: BUILDING_LOOK},
            {at: 'L3', look: FOUNDATION},
            {at: 'L3.end', arms: 'rest', look: 'nermin'},
            {at: 'L5', arms: 'explain', expr: 'happy', exprDur: 14},
          ],
        },
        nermin: {
          spot: {v: 'hasanDikey', h: 'hasan'},
          flip: true,
          expr: 'thinking',
          arms: 'clasp',
          keys: [
            {at: 'L1+1.2', look: BUILDING_LOOK},
            {at: 'L2+1.0', expr: 'surprised', exprDur: 12},
            {at: 'L2+2.0', expr: 'thinking', exprDur: 14},
            {at: 'L3+0.6', look: FOUNDATION},
            {at: 'L4-0.2', look: 'elif'},
            {at: 'L5+0.8', expr: 'happy', exprDur: 14},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: 'ikili', h: 'orta'}, move: 'cut'},
        // dikeyde `ikili` bütün binayı ve temeli zaten gösterir (S2B04 kontrol kareleri: `bina` yüzleri alt yazının arkasına itiyor)
        {at: 'L1+0.8', frame: {v: 'ikili', h: 'genis'}, move: 'slow', dur: 2.4},
        // "zemin": temel kesiti (y ≈ 1646–1680) `ikili`de alt yazının arkasında kalıyordu (kontrol karesi f730) → dikeyde kadraj biraz
        // aşağı kayar: temel alt yazının üstünde, iki karakter tam boy ve alt yazının üstünde; çatı üst bantta kesilir (yalnız bina).
        // Sahne sonuna kadar bu kadrajda kalır (Nermin'in çıkarımı ve Elif'in cevabı). Yatayda L4'te ikili `orta`ya kesme.
        {at: 'L3-0.1', frame: {v: {x: 1110, y: 1470, zoom: 1.0}, h: 'genis'}, move: 'ease', dur: 1.0},
        {at: 'L4-0.15', frame: {v: {x: 1110, y: 1470, zoom: 1.0}, h: 'orta'}, move: 'cut'},
      ],
      setKeys: [{at: 'L1+0.8', xray: 1, dur: 1.6}],
      callouts: [
        {at: 'L2+0.4', until: 'L4-0.15', anchor: {x: 1020, y: 1100}, text: 'kolon', side: 'left'},
        {at: 'L2+1.0', until: 'L4-0.15', anchor: {x: 1290, y: 1080}, text: 'kiriş', side: 'right'},
        {at: 'L3+0.4', until: 'L4-0.15', anchor: FOUNDATION, text: 'temel', side: 'right', pos: 'below'},
      ],
      lines: [
        {by: 'elif', text: 'Asıl durumun çoğu içeride, dışarıdan görünmez.'},
        {by: 'elif', text: 'Betonun dayanımı, donatı ve taşıyıcı sistem burada.'},
        {by: 'elif', text: 'Zemin ve yapım işçiliği de sonucu etkiler.'},
        {by: 'nermin', text: 'Demek yaşına bakıp karar verilmez.', arms: 'explain', bubble: 'Yaşı yetmez…'},
        {by: 'elif', text: 'Evet. Bunu yerinde yapılan inceleme gösterir.', to: 'nermin'},
      ],
      tail: 0.7,
    },

    // ── 3) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // Davet; olgusal iddia yok. Firma beyanı → firmaca teyit (README-SCHEMA örnek kapanışıyla aynı cümle).
    {
      type: 'cta',
      title: 'Binanızın durumunu birlikte netleştirelim.',
      lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}],
    },
  ],
  caption:
    'Eski bina riskli, yeni bina sağlam mı? Binanın yaşı bir ipucudur ama tek başına hüküm değildir. ' +
    'Bir binanın gerçek durumunu betonunun dayanımı, donatısı, taşıyıcı sistemi, oturduğu zemin ve yapım işçiliği belirler. ' +
    'Bunların çoğu dışarıdan bakarak görülmez; yerinde ölçüm, numune ve inceleme gerekir. Yeni de olsa eski de olsa, ' +
    'binanızın durumunu yerinde yapılan mühendislik incelemesi gösterir. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#RiskliYapı', '#Betonarme', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Binanın yaşı bir ipucudur ama tek başına hüküm değildir: eski binalarda düşük beton kalitesi yaygın görülmüştür, yeni yönetmeliklerle tasarlanmış bazı yeni binalarda da ağır hasar tespit edilmiştir.',
      source:
        'TMMOB İMO, "6 Şubat 2023 Kahramanmaraş Pazarcık ve Elbistan Depremleri Ön Değerlendirme Raporu", 14.02.2023, s. 3 — ' +
        'https://www.tmmob.org.tr/sites/default/files/imo_deprem_raporu_2.pdf (02.12.2026 indirildi, okundu). Yıllar ve deprem bağlamı ekrana taşınmadı.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Dışarıdan bakarak yapılan değerlendirme tek bir bina için hüküm vermez; tekil binanın durumu yerinde ölçüm ve incelemeyle belirlenir.',
      source:
        'RYTEİE-2019 (6306 Uyg. Yön. Ek-2, RG 16/2/2019-30688; 21/6/2019-30808) Ek-A A.1.1: basitleştirilmiş yöntemler "tekil binada risk değerlendirme amaçlı olarak kullanılamaz" ' +
        '(ÇŞB ek-2 kopyası; webdosya.csb.gov.tr TLS hatası); TBDY-2018 eki (RG 18/3/2018-30364 Mük.) §15.2.1.1 (gözlem, ölçüm, malzeme deneyleri).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Binanın durumunu betonun dayanımı, donatı ve taşıyıcı sistem belirler; bunlar yerinde ölçüm, numune ve donatı tespitiyle saptanır.',
      source: 'TBDY-2018 §15.2.1.2 (yapısal sistem, eleman boyutları, malzeme özellikleri, projeye uygunluk kontrolü), §15.2.4–15.2.5; RYTEİE-2019 §4.1.5 (donatı tespiti), §4.1.8 (beton numunesi/karot) — numaralar iç atıflardan (§5.1 "4.1.5’e göre", "4.1.11’e göre").',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Zemin ve yapım işçiliği de sonucu etkiler (zemin sınıfı zemin etüdüyle belirlenir; işçilik tasarımdan ayrı bir koşuldur).',
      source:
        'RYTEİE-2019: "Riskli yapı tespitlerinde yapının bulunduğu zemin sınıfı, zemin etüdü ile belirlenecektir."; Ek-A: "Binanın görünen kalitesi malzeme ve işçilik kalitesine… yansıtır"; ' +
        'TBDY-2018 §15.2.1.2 ("temel sisteminin ve zemin özelliklerinin saptanması"), §1.2.3 ("malzeme ve işçilik koşulları"); İMO (2023) s. 3 "Konstrüktif Zafiyetler".',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Bunu (binanın gerçek durumunu) yerinde yapılan inceleme gösterir.',
      source: 'TBDY-2018 §15.2.1.1–15.2.1.3 (inceleme, veri toplama, malzeme örneği alma inşaat mühendislerinin sorumluluğunda); İMO (2023) s. 3 ("detaylı teknik incelemesi yapılmadan… söylemek mümkün olmamakla").',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış daveti: "Binanızın durumunu birlikte netleştirelim."',
      source: 'Firma beyanı — firmaca teyit edilmeli (README-SCHEMA §3.4 örnek kapanışı).',
      status: 'doğrulanmalı',
    },
  ],
};
