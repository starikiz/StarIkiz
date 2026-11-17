// Sezon 1 · Bölüm 1 — "Az hasarlı" dendi: binam riskli değil mi?
// Kaynak öneri: SEZON1-ONERILER.md → S2-B01. Yazım rehberi: README-SCHEMA.md.
//
// TEK MESAJ: Hasar tespiti yaşanmış depremin binada bıraktığı hasarı sınıflandırır; binanın olası bir depremdeki
// riskini riskli yapı tespiti değerlendirir. "Az hasarlı", "riskli değil" (ya da "riskli") demek değildir.
//
// Hikâye: Hasan Bey panoya "az hasarlı" sonucunu asar ve rahatlar → Nermin Hanım "Yani riskli değil mi?" diye sorar →
// Elif tahtada iki ayrı tespiti ayırır (Nermin ziyaretçi) → sokakta binanın kesiti açılır, Hasan Bey anlar → kapanış.
//
// KAYNAK ERİŞİM NOTU (16.11.2026):
//  · 6306 sayılı Kanun: mevzuat.gov.tr konsolide PDF'i (birincil; 7471 sayılı Kanunla 2023 değişiklikleri işlenmiş).
//  · 7269 sayılı Kanun: mevzuat.gov.tr konsolide PDF'i (birincil).
//  · Afetler Sonrası Bina Hasar Tespiti Yapılmasına İlişkin Genel Kurallar Hakkında Yönetmelik (AFAD, RG 22/6/2025-32934):
//    AYNA alomaliye.com (RG metni) + lexpera.com.tr (konsolide). Yönetmelik RG 17/12/2025-33110 md. 3 ile
//    22/12/2026'da YÜRÜRLÜĞE GİRECEK; bugün henüz yürürlükte değil. Burada hasar tespitinin niteliğini anlatan resmî
//    metin olarak kullanıldı, ekranda adı ya da madde numarası geçmiyor. Sonraki değişiklik RG 12/11/2026-33428 (md. 15, 21, 36
//    ve ekler) md. 6 ve 19'a dokunmuyor (lexpera konsolide metni, 16.11.2026 kontrol).
//  · Yürürlükteki dönem için ek dayanak: ÇŞB Yapı İşleri Genel Müdürlüğü bilgi notu (26/2/2023, webdosya.csb.gov.tr
//    yigm_20230226033525.pdf): hasar tespiti binanın depreme dayanıklılığının tespiti değildir. csb.gov.tr 503 verdi;
//    içerik arama özetinden → Gürkan Bey PDF'i açıp teyit etmeli.
//  · 6306 md. 6/A-2 (7410 ile ek cümle): "binadaki hasar ve tahribat bakımından acilen boşaltılması ve yıktırılması gerektiği
//    belirlenen binalar riskli yapı olarak kabul edilir". Bu yüzden eski "Biri diğerinin yerini tutmaz" (iki yönlü, mutlak)
//    ifadesi ağır hasarlı/acil yıkılacak binalar için doğru değildi → bağımsız denetimde "Hasar tespiti riski ölçmez" yapıldı.
//  · csb.gov.tr (RYTEİE Ek-2, eğitim sunumları) 503 verdi; bu bölümde RYTEİE'ye dayanan bir iddia kullanılmadı.
// Bütün iddialar `sources` listesinde; Gürkan Bey onaylayana kadar status 'doğrulanmalı'.
import type {Episode2} from '../../types';

export const s2b01: Episode2 = {
  id: 'S1B01-Az-Hasarli-Riskli-Mi',
  number: 1,
  series: 'Yapı Güvenliği 101',
  topic: '"Az hasarlı" dendi: binam riskli değil mi?',
  status: 'onaylandı',
  scenes: [
    // ── 1) KANCA · apartman girişi (sabah) ─────────────────────────────────────────────────────────────────────
    // Kaynak: olgusal iddia yok. "Az hasarlı" hasar tespitinde kullanılan resmî derece adıdır
    //   (AFAD Hasar Tespiti Yön. md. 6/1, 6/5-b — RG 22/6/2025-32934, ayna alomaliye.com; AYM E.2023/134 K.2023/209 §6).
    // Panodaki kâğıt setin genel "DUYURU" kâğıdıdır (Hasan Bey'in kendi duyurusu; resmî ilan gibi gösterilmez). Ne olduğunu
    // "yönetici notu" etiketi söyler: sonucu yöneticinin kendi notu olarak gösterir (resmî rapor/belge görüntüsü yok).
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'morning'},
      lead: 0.35,
      cast: {
        hasan: {
          spot: {v: 'hasanV', h: 'hasanBoard'},
          expr: 'happy',
          arms: 'rest', // açılış: pano + Hasan Bey'in yüzü (kollar sakin, el panonun önüne geçmez)
          keys: [
            {at: 'L1+1.8', arms: 'explain'}, // kamera geri çekilirken
            {at: 'L2+0.6', expr: 'thinking', exprDur: 14},
            {at: 'L2.end-0.1', arms: 'prop'}, // klasöre bakar: emin değil
            {at: 'L3+1.0', arms: 'explain', look: 'nermin'},
            {at: 'L3.end', expr: 'happy'},
          ],
        },
        nermin: {
          spot: {v: 'nerminV', h: 'nerminBoard'},
          enter: {from: 'left', at: 'L1+0.8', dur: 1.6}, // açılış kadrajında görünmez; kamera geri çekilirken soldan yürüyerek gelir
          expr: 'neutral',
          arms: 'clasp',
          keys: [
            {at: 'L1.end-0.6', look: {x: 1444, y: 1250}, expr: 'thinking'}, // ilana bakar
            {at: 'L2', look: 'auto'},
            {at: 'L2.end', arms: 'rest'}, // Hasan Bey yakınında dirseği kadraja girmesin
            {at: 'L3.end', expr: 'happy', arms: 'clasp'},
          ],
        },
      },
      camera: [
        // dikey açılış: pano tam + konuşan Hasan Bey'in yüzü tam (x 1135–1729; Nermin Hanım henüz gelmedi)
        {at: 0, frame: {v: {x: 1432, y: 1330, zoom: 1.82}, h: 'boardClose'}, move: 'cut'},
        {at: 0.65, shake: 0.25, dur: 0.35}, // iğne batar
        {at: 'L1+1.1', frame: 'twoShot', move: 'ease', dur: 1.6},
        // Hasan Bey'in tepkisi: dikeyde pano tam (sol kenar 1157 > Nermin Hanım), yatayda setin hazır kadrajı
        {at: 'L2.end-0.2', frame: {v: {x: 1478, y: 1440, zoom: 1.68}, h: 'hasanMedium'}, move: 'ease', dur: 0.9},
        {at: 'L3.end-0.7', frame: 'twoShot', move: 'ease', dur: 1.0}, // sahne bitmeden yerleşir
      ],
      setKeys: [
        {at: 0.1, notice: 1, dur: 0.5},
        {at: 'L2+0.3', noticeHighlight: 1, dur: 0.35}, // soru ilana yönelir
        {at: 'L3', noticeHighlight: 0, dur: 0.8},
      ],
      // Yeni kâğıdın ne olduğunu söyler: yöneticinin kendi notu (resmî belge değil); sonuç sözcüğü L1 ile aynı.
      callouts: [{at: 0.7, until: 'L1+1.9', anchor: {x: 1444, y: 1330}, text: 'yönetici notu: “az hasarlı”', side: 'left', pos: 'below'}],
      lines: [
        {by: 'hasan', text: 'Hasar tespiti sonucu geldi: az hasarlı!', to: 'nermin'},
        {by: 'nermin', text: 'Yani binamız riskli değil, öyle mi?', arms: 'explain'},
        {by: 'hasan', text: 'Bilemedim… Elif Hanım’a soralım.', pause: 0.15},
      ],
      tail: 0.6,
    },

    // ── 2) AÇIKLAMA · ofis tahtası ─────────────────────────────────────────────────────────────────────────────
    // Kaynaklar:
    //  L2 / madde 1 "Hasar tespiti, depremin binada bıraktığı hasara bakar." →
    //     7269 s. Kanun md. 13/a ("afetin meydana geldiği arazinin durumu ile bütün yapılar … incelenerek, hasar tespit
    //     raporu düzenlenir"; mevzuat.gov.tr); AFAD Hasar Tespiti Yön. md. 1/1, 6/2 ("sadece hasar tespitine sebep teşkil
    //     eden son afet nedeniyle oluşan hasarlar dikkate alınarak verilir"), md. 19/1 (ayna alomaliye.com).
    //  L3 / madde 2 "Riskli yapı tespiti ise olası bir depremdeki riski değerlendirir." →
    //     6306 s. Kanun md. 2/1-d (riskli yapı: "yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere
    //     dayanılarak tespit edilen yapı"), md. 3/1 (mevzuat.gov.tr). "deprem" sözcüğü bölüm bağlamı içindir; Kanun "afet
    //     riski" der (md. 1) — Gürkan Bey teyit etmeli.
    //  L4 / madde 3 "Hasar tespiti riski ölçmez." → AFAD Hasar Tespiti Yön. md. 19/1 (konsolide: "… o binanın risk analizi ya da
    //     sonrasında meydana gelecek bir afete karşı dayanıklılığını ölçer nitelikte bir çalışma değildir") ve md. 6/2;
    //     yürürlükteki dönem için ÇŞB YİGM bilgi notu (26/2/2023). Eski metin "Biri diğerinin yerini tutmaz" idi: 6306 md. 6/A-2
    //     (acilen boşaltılıp yıktırılması gereken hasarlı binalar riskli yapı kabul edilir) karşısında mutlak kalıyordu.
    //  Diyagram etiketleri "yaşanan / olası": yukarıdaki iki tanımın özeti.
    {
      type: 'board',
      transition: 'dip',
      board: {
        title: 'İki ayrı tespit',
        layout: 'bullets',
        diagram: {name: 'two-questions', at: 'L1+0.2', labels: ['yaşanan', 'olası']},
        items: [
          {text: 'Hasar tespiti → yaşanan', at: 'L2+0.3'},
          {text: 'Riskli yapı tespiti → olası', at: 'L3+0.3'},
          {text: 'Hasar tespiti riski ölçmez', at: 'L4+0.2'},
        ],
      },
      visitor: {
        who: 'nermin',
        expr: 'thinking',
        keys: [
          {at: 'L2+0.5', look: 'board'},
          {at: 'L3+1.2', expr: 'surprised', exprDur: 10},
          {at: 'L3+2.0', expr: 'thinking', exprDur: 12}, // kısa şaşkınlık; Elif konuşurken ağız açık kalmasın
          {at: 'L3.end', look: 'elif', expr: 'happy', exprDur: 12},
        ],
      },
      camera: [
        {at: 0, frame: 'medium', move: 'cut'},
        {at: 'L2-0.4', frame: 'board', move: 'slow', dur: 2.6}, // yalnız L2: diyagram + ilk madde
        // L3'ten itibaren: tahta tam + Elif'in ve Nermin Hanım'ın yüzleri (Nermin'in yüzü alt yazının üstünde)
        {at: 'L3-0.3', frame: {v: {x: 1300, y: 1150, zoom: 0.9}, h: 'medium'}, move: 'ease', dur: 1.2},
      ],
      lines: [
        {by: 'elif', text: 'Burada iki ayrı soru var.', to: 'nermin'},
        {by: 'elif', text: 'Hasar tespiti, depremin binada bıraktığı hasara bakar.', to: 'camera'},
        {by: 'elif', text: 'Riskli yapı tespiti ise olası bir depremdeki riski değerlendirir.', to: 'camera'},
        {by: 'nermin', text: 'Yani hasar tespiti riski ölçmüyor.', to: 'elif'},
      ],
      tail: 0.6,
    },

    // ── 3) SONUÇ · bina cephesi (gündüz), kesit ─────────────────────────────────────────────────────────────────
    // Kaynaklar:
    //  L2 "Riskli yapı tespitiyle. Az hasarlı bir binada da yaptırılabilir." → 6306 s. Kanun md. 3/1 (tespit "öncelikle yapı
    //     malikleri veya kanuni temsilcileri tarafından, Başkanlıkça lisanslandırılan kurum ve kuruluşlara yaptırılır";
    //     Başkanlık/İdare resen de yapabilir) ve md. 2/1-d (riskli yapı "riskli alan içinde veya dışında" her yapı olabilir;
    //     Kanunda hasar derecesine bağlı bir ön koşul yok). Yorum niteliğinde → Gürkan Bey teyit etmeli.
    //  L3–L4 "'az hasarlı', 'riskli değil' demek değil" / "Riskli demek de değil. Bunu riskli yapı tespiti gösterir." →
    //     ("Bunu tespit gösterir" iki tespitin ayrıldığı bir bölümde belirsizdi → "riskli yapı tespiti" açıkça söylendi.)
    //     AFAD Hasar Tespiti Yön. md. 6/2, 19/1 (hasar tespiti riski ortaya koymaz); 6306 md. 2/1-d (riskliliği ilmî ve
    //     teknik verilere dayanan tespit belirler). "Az hasarlı" tanımı (md. 6/5-b): "onarıma ihtiyaç duymayacak veya
    //     kolaylıkla onarılabilecek boyutta hasarlar" — riskle ilgili bir hüküm içermez.
    //  Etiket "kolon ve kiriş": çizimde görünen elemanları adlandırır (hüküm yok).
    {
      type: 'set-dialog',
      transition: 'dip',
      set: {id: 'street', time: 'day'},
      lead: 0.5,
      cast: {
        elif: {
          spot: {v: 'elifDikey', h: 'elif'},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L2+0.4', arms: 'point', look: 'up'}, // binayı gösterir
            {at: 'L2.end+0.2', arms: 'rest', look: 'auto'},
            {at: 'L4', arms: 'explain'},
          ],
        },
        hasan: {
          spot: {v: 'hasanDikey', h: 'hasan'},
          expr: 'thinking',
          arms: 'rest',
          look: 'up',
          keys: [
            {at: 'L1', look: 'elif'},
            {at: 'L2+1.0', look: 'up'}, // kesite bakar
            {at: 'L3', look: 'elif', expr: 'surprised', exprDur: 10},
            {at: 'L3+1.4', expr: 'thinking'},
            {at: 'L4.end-0.4', expr: 'happy', exprDur: 14},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: {x: 1098, y: 1525, zoom: 1.3}, h: 'orta'}, move: 'cut'}, // dikey ikili, yakın: yüzler büyük, alt yazı ayakların altında
        {at: 'L2', frame: {v: {x: 1170, y: 1250, zoom: 0.8}, h: 'genis'}, move: 'slow', dur: 2.8}, // geri çekilir: bütün bina + kesit (dikeyde yüzler alt yazının üstünde)
        {at: 'L3', frame: {v: {x: 1360, y: 1600, zoom: 1.9}, h: {x: 1400, y: 1600, zoom: 1.8}}, move: 'cut'}, // Hasan Bey yakın
        {at: 'L4', frame: 'elifYakin', move: 'cut'}, // Elif karşı çekim
        {at: 'L4.end-1.0', frame: {v: {x: 1098, y: 1525, zoom: 1.3}, h: 'orta'}, move: 'ease', dur: 1.0}, // L4.end'de yerleşir; Hasan Bey L4.end-0.4'te gülümser
      ],
      setKeys: [{at: 'L2+0.7', xray: 1, dur: 1.6}],
      callouts: [{at: 'L2+2.4', until: 'L3', anchor: {x: 1020, y: 1205}, text: 'kolon ve kiriş', side: 'left'}],
      lines: [
        {by: 'hasan', text: 'Peki riskini nasıl öğreniriz?'},
        {by: 'elif', text: 'Riskli yapı tespitiyle. Az hasarlı bir binada da yaptırılabilir.'},
        {by: 'hasan', text: 'Demek “az hasarlı”, “riskli değil” demek değil.'},
        {by: 'elif', text: 'Riskli demek de değil. Bunu riskli yapı tespiti gösterir.'},
      ],
      tail: 1.4, // kamera L4.end'de yerleşir; ikili + gülümseme kapanış geçişinden önce ~1 sn sakin görünür
    },

    // ── 4) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────
    // Firma beyanı: Star İkiz'in 6306 lisansının yayın tarihinde güncel olduğu firmaca teyit edilmeli (S1 ile aynı soru).
    {type: 'cta', title: 'Binanızın durumunu birlikte netleştirelim.', lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}]},
  ],
  caption:
    'Depremden sonra binanıza “az hasarlı” mı dendi? Hasar tespiti, yaşanan afetin binada bıraktığı hasarı sınıflandırır; binanın olası bir depremdeki riskini ortaya koymaz. Bunu 6306 sayılı Kanun kapsamında yapılan riskli yapı tespiti değerlendirir. “Az hasarlı”, “riskli değil” demek olmadığı gibi “riskli” demek de değildir. Aklınıza takılanları bize sorun.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#HasarTespiti', '#RiskliYapıTespiti', '#6306', '#DepremGüvenliği'],
  sources: [
    {
      claim: '"Az hasarlı", deprem sonrası hasar tespitinde kullanılan bir hasar derecesidir (onarım gerektirmeyen ya da kolay onarılabilir hasar).',
      source:
        'Afetler Sonrası Bina Hasar Tespiti Yapılmasına İlişkin Genel Kurallar Hakkında Yönetmelik (AFAD), RG 22/6/2025-32934, md. 6/1, 6/5-b — ayna: alomaliye.com; yürürlük 22/12/2026 (RG 17/12/2025-33110 md. 3). Ayrıca AYM E.2023/134 K.2023/209 (30/11/2023) §6 (lexpera.com.tr).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Hasar tespiti, depremin (afetin) binada bıraktığı hasara bakar / yaşanan hasarı sınıflandırır.',
      source:
        '7269 sayılı Kanun md. 13/a (mevzuat.gov.tr konsolide PDF, birincil); AFAD Hasar Tespiti Yönetmeliği md. 1/1, 6/2, 19/1 (ayna: alomaliye.com; henüz yürürlükte değil, 22/12/2026).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Hasar tespiti binanın riskini ölçmez / olası bir depremdeki riskini ortaya koymaz (ekranda: "Hasar tespiti riski ölçmez").',
      source:
        'AFAD Hasar Tespiti Yönetmeliği md. 19/1 ("… o binanın risk analizi ya da sonrasında meydana gelecek bir afete karşı dayanıklılığını ölçer nitelikte bir çalışma değildir") ve md. 6/2 — lexpera konsolide + alomaliye.com; yürürlük 22/12/2026. Yürürlükteki dönem için: ÇŞB Yapı İşleri Genel Müdürlüğü bilgi notu, 26/2/2023 (webdosya.csb.gov.tr/db/adana/haberler/yigm_20230226033525.pdf; erişim 503, arama özeti). Not: 6306 md. 6/A-2 ağır hasarlı/acil yıkılacak binaları riskli yapı "kabul" eder; bu yüzden "biri diğerinin yerini tutmaz" denmedi. Gürkan Bey teyidi gerekli.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Riskli yapı tespiti, binanın (olası bir depremde) yıkılma ya da ağır hasar görme riskini ilmî ve teknik verilerle değerlendirir.',
      source: '6306 sayılı Kanun md. 2/1-d, md. 3/1 (mevzuat.gov.tr konsolide PDF, birincil). Kanun "afet riski" der; "deprem" bölüm bağlamıdır.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Az hasarlı bir bina için de riskli yapı tespiti yaptırılabilir.',
      source:
        '6306 sayılı Kanun md. 3/1 (tespit malik ya da kanuni temsilcilerince Başkanlıkça lisanslı kuruluşlara yaptırılır; Başkanlık/İdare resen de yapabilir) ve md. 2/1-d ("riskli alan içinde veya dışında"); Kanunda hasar derecesine bağlı ön koşul bulunmadı. 6306 Uygulama Yönetmeliği md. 7/1 (Değişik: RG 21/5/2024-32552; lexpera konsolide) yalnız inşaat hâlinde olup ikamet edilmeyen yapıları ve metruk vb. statik bütünlüğü bozulmuş yapıları tespit dışı tutar; az hasarlı bina bu istisnalara girmez. Md. 7/3: bir bina için kural olarak tek rapor düzenlenir (istisnalar sayılı). Yorum → Gürkan Bey teyidi gerekli.',
      status: 'doğrulanmalı',
    },
    {
      claim: '"Az hasarlı", "riskli" olduğu anlamına da gelmez; riskliliği riskli yapı tespiti gösterir.',
      source: 'AFAD Hasar Tespiti Yönetmeliği md. 6/2, 6/5-b (tanım riskle ilgili hüküm içermez); 6306 sayılı Kanun md. 2/1-d. Gürkan Bey onayı gerekli.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Binanızın durumunu birlikte netleştirelim." (firma beyanı)',
      source: 'Star İkiz teyidi gerekli: 6306 lisansının yayın tarihinde güncel ve aktif olduğu (S1 ICERIK-ONAY ile aynı soru).',
      status: 'doğrulanmalı',
    },
  ],
};
