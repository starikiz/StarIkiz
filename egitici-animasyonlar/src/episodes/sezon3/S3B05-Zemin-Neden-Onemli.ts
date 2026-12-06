// Sezon 3 · Bölüm 5 — "Zemin neden incelenir?"
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Binanın davranışını yalnız beton ve donatı değil, oturduğu zemin de etkiler. Yönetmelik zemini sınıflara ayırır;
// sınıfı zemin araştırması (etüt) belirler; riskli yapı tespitinde ve güçlendirme / yeni bina projelendirmesinde zemin bilgisi kullanılır.
//
// HİKÂYE: Akşam apartman girişinde Nermin Teyze: "tespitte zemine de mi bakılıyor? Ben yalnız betona bakılır sanıyordum." (kanca)
// → Elif: zemin de etkiler → sokakta kesit açılır, kamera temele iner: bina yükünü temelle zemine aktarır; deprem de binaya zeminden
// gelir, zeminin cinsi bu etkiyi değiştirebilir → ofiste tahtada: zemin sınıfı, tespitte hesap, projelendirme → Nermin'in çıkarımı.
//
// MARKA/İÇERİK KURALLARI: Sıvılaşma, oturma, "kötü zemin" korkusu YOK; "yumuşak zemin depremi büyütür" gibi mutlak hüküm YOK
// (TBDY Tablo 2.1'de ZE zemin için katsayı yüksek ivmelerde 0,8'e iner → "değiştirebilir" denir, "büyütür" denmez). Zemin sınıfı
// harfleri (ZA–ZF), Vs30, katsayılar ekranda YOK. S2B05 ile örtüşme: S2B05 zemini "durumu belirleyen beş şeyden biri" olarak tek
// cümlede andı; bu bölüm zeminin tespitte ve projede NASIL kullanıldığını anlatır, S2B05'in satırları kullanılmadı.
//
// KAYNAKLAR (06.12.2026'da bu bölüm için okundu):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.). resmigazete.gov.tr bugün zaman aşımı → AYNA:
//          alomaliye.com/wp-content/uploads/2018/03/turkiye-bina-deprem-yonet-eki.pdf (indirildi, pdftotext ile okundu):
//          · §16.1.1: zemin araştırmalarının kapsamı ve temel tasarımı kuralları "Deprem etkisi altında tasarımı yapılacak yeni binalar
//            ile deprem performansı değerlendirilecek veya güçlendirilecek mevcut binalar için" bu Bölüme göre yapılır.
//          · §16.2.1.1: "Zemin koşullarının belirlenmesi için, arazi ve laboratuvar çalışmalarını içeren zemin araştırmaları yapılacaktır";
//            §16.2.2: "Zemin ve Temel Etüd Raporları"; §16.2.2.2-(b): temel sistemi seçimi, taşıma gücü, oturma → temel zemine göre tasarlanır.
//          · §16.4.1: "Bölüm 2'ye göre deprem tasarım spektrumlarının tanımlanmasında esas alınacak yerel zemin sınıfları, bu Bölüm'e
//            göre yapılacak zemin araştırmaları ile belirlenecektir." Tablo 16.1 "Yerel Zemin Sınıfları" (ZA–ZF).
//          · §2.3.3.1, Tablo 2.1–2.2: yerel zemin etki katsayıları FS, F1 zemin sınıfına göre değişir → "zeminin cinsi deprem etkisini
//            değiştirebilir". (Katsayılar bazı durumlarda 1'in altındadır → "büyütür" denmedi.)
//          · §15.2.1.2: mevcut binada bilgi toplama "temel sisteminin ve zemin özelliklerinin saptanması"nı içerir.
//  [RYT-D] RYTEİE-2019 §3.8 (Değişik: RG 21/6/2019-30808): "Az Katlı Binalar için zemin sınıfının ZF olması durumunda yerel zemin etki
//          katsayıları ZE zemin sınıfı ile aynı alınacaktır. Orta Katlı Binalar için … 1.4 ile çarpılarak Denklem 2.2'de kullanılacaktır."
//          → riskli yapı tespiti hesabında zemin sınıfı kullanılır. Kaynak: TMMOB Jeoloji Mühendisleri Odası'nın 21/6/2019 değişikliğini
//          madde madde aktaran öneri belgesi, jmo.org.tr/resimler/ekler/b2931dd8a4e9b4c_ek.pdf (AYNA niteliğinde, indirildi, okundu);
//          RG metni ile karşılaştırılmadı.
//  [RYT]   RYTEİE-2019: "Riskli yapı tespitlerinde yapının bulunduğu zemin sınıfı, zemin etüdü ile belirlenecektir." — BU OTURUMDA Ek-2
//          okunamadı (csb.gov.tr TLS/503). Cümle: S2B05 kaynak notu (önceki oturumun ÇŞB ek-2 yerel kopyası) + WebSearch özetinde ÇŞB
//          "1-genel" eğitim sunumu (webdosya.csb.gov.tr; AÇILAMADI): aynı cümle "(RYTEİE (2013)'ten farklı)" notuyla; ayrıca sahada etüt
//          yapılamıyorsa zemin sınıfının daha önce yapılmış/temsil eden en yakın bölgedeki etütlere göre belirleneceği → İKİNCİL.
//          Bağımsız denetimde (06.12.2026) caption'daki "(zemin sınıfı zemin etüdüyle, bazı durumlarda mevcut etütlerden belirlenir)"
//          parantezi çıkarıldı: kesin hüküm gibi duruyordu, dayanağı yalnız bu ikincil kaynaktı; "ayrıca etüt gerekmez" diye de
//          okunabilirdi. [RYT] artık kamuya açık metinde hiçbir cümlenin dayanağı değil; tespit hesabı iddiasını [RYT-D] taşır.
//  [FİRMA] Nermin'in çıkarımı; kapanış "Binanızın durumunu birlikte netleştirelim." (S1B01, S2B03, S2B05) — firmaca teyit.
//
// BİLEREK KULLANILMAYANLAR: zemin sınıfı harfleri, Vs30 / SPT / cu eşikleri, "üst 30 m", sıvılaşma ve şev, katsayı değerleri,
// "kötü zemindeki bina riskli" hükmü, Balıkesir'e özel zemin bilgisi (kaynak yok), "zemin etüdü her tespitte yeniden yapılır" ve
// "mevcut etütlerden belirlenebilir" (RYTEİE mevcut etütlere izin veriyor olabilir — yalnız ikincil kaynak; bağımsız denetimde
// (06.12.2026) caption'dan da çıkarıldı), "güçlendirmede temel yeniden tasarlanır" (§16.1.1 bunu söylemez — bağımsız denetimde
// (06.12.2026) tahta ve caption'dan çıkarıldı).
import type {Episode2} from '../../types';

// Sokak kesiti (src/sets/bina-cephesi/geometry.ts): bodrum döşemesi y 1646, radye temel altı y 1680; altı zemin.
const FOUNDATION = {x: 1290, y: 1664};
// x 1450 Nermin'in eteğine düşüyordu (video kontrolü 06.12.2026) → zemin bandının karakterin sağında kalan kısmı
const SOIL = {x: 1570, y: 1712};
const BUILDING_LOOK = {x: 1200, y: 1250};

export const s3e05: Episode2 = {
  id: 'S3B05-Zemin-Neden-Onemli',
  number: 5,
  season: 3,
  series: 'Yapı Güvenliği 101',
  topic: 'Zemin neden incelenir?',
  status: 'taslak',
  scenes: [
    // ── 1) APARTMAN GİRİŞİ (akşam) · kanca ──────────────────────────────────────────────────────────────────────────
    // L1, L2 (Nermin) soru — iddia yok.
    // L3 "Binanın davranışını yalnız beton ve donatı değil, zemin de etkiler." → [TBDY] §2.3.3 + Tablo 2.1–2.2 (deprem etkisi zemin sınıfına
    //    bağlı), §16.1.1, §16.2.2.2-(b) (temel/zemin), §15.2.1.2 (mevcut binada zemin özellikleri saptanır).
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'evening'},
      lead: 0.4,
      cast: {
        nermin: {
          spot: {v: 'nerminV', h: 'nermin'},
          expr: 'thinking',
          arms: 'clasp',
          keys: [
            {at: 'L1+0.4', arms: 'explain'},
            {at: 'L2.end', arms: 'clasp'},
            {at: 'L3+0.8', expr: 'surprised', exprDur: 10},
            {at: 'L3+1.8', expr: 'thinking', exprDur: 14},
          ],
        },
        elif: {
          spot: {v: 'hasanV', h: 'hasan'},
          flip: true,
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L2+0.6', expr: 'thinking', exprDur: 12},
            {at: 'L3', expr: 'happy', arms: 'explain', exprDur: 12},
            {at: 'L3.end', arms: 'rest'},
          ],
        },
      },
      // ikili plan baştan sona (S2 yatay açılış yakın planlarında karakter kesiliyordu)
      camera: [
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.2, frame: 'twoShot', move: 'slow', dur: 2.6},
      ],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, tespitte zemine de bakılıyor mu?', to: 'elif', bubble: 'Zemine de mi?'},
        {by: 'nermin', text: 'Ben yalnız betona bakılır sanıyordum.'},
        {by: 'elif', text: 'Binanın davranışını yalnız beton ve donatı değil, zemin de etkiler.', to: 'nermin'},
      ],
      tail: 0.5,
    },

    // ── 2) SOKAK · kesit: temel ve zemin ──────────────────────────────────────────────────────────────────────────────
    // L1 "Bina, yükünü temeliyle zemine aktarır." → [TBDY] Bölüm 16 (§16.2.2.2-(b) temel sistemi, taşıma gücü, zemin yerdeğiştirmesi;
    //    §16.7–16.8 temel tasarımı) — genel mühendislik bilgisi.
    // L2+L3 "Deprem de binaya zeminden gelir." / "Zeminin cinsi bu etkiyi değiştirebilir." → [TBDY] §16.4.1 (tasarım spektrumu yerel zemin
    //    sınıfına göre), §2.3.3.1, Tablo 2.1–2.2 (FS, F1 zemin sınıfına göre değişir). "Değiştirebilir": artırabilir de azaltabilir de.
    // Etiketler yalnız çizimde görüneni adlandırır: "temel", "zemin" (setin zemin altı çizimi temsilîdir — Özlem Hanım görsel sorusu).
    {
      type: 'set-dialog',
      transition: 'dip',
      set: {id: 'street', time: 'evening', props: {xray: 0}},
      lead: 0.4,
      cast: {
        elif: {
          spot: {v: 'elifDikey', h: 'elif'},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 0.3, look: BUILDING_LOOK},
            {at: 'L1', arms: 'explain', look: FOUNDATION},
            {at: 'L2', arms: 'point', look: SOIL},
            {at: 'L2.end', arms: 'rest', look: 'nermin'},
          ],
        },
        nermin: {
          spot: {v: 'hasanDikey', h: 'hasan'},
          flip: true,
          expr: 'thinking',
          arms: 'clasp',
          keys: [
            {at: 0.5, look: BUILDING_LOOK},
            {at: 'L1+0.6', look: FOUNDATION},
            {at: 'L2+1.2', expr: 'surprised', exprDur: 12},
            {at: 'L2+2.2', expr: 'thinking', exprDur: 14},
          ],
        },
      },
      camera: [
        {at: 0, frame: {v: 'ikili', h: 'orta'}, move: 'cut'},
        // temel kesiti dikeyde `ikili`de alt yazının arkasında kalıyordu (S2B05 kontrol karesi) → aynı serbest kadraj: temel alt yazının üstünde
        // yatay `genis`te temel/zemin kesiti ve etiketleri alt yazının arkasında kalıyordu (video kontrolü 06.12.2026, ~13–21 sn)
        //    → yatay kadraj aşağı kaydırıldı: kesit alt yazının üstünde, karakterlerin yalnız bacakları alt yazıya denk gelir
        {at: 'L1-0.3', frame: {v: {x: 1110, y: 1470, zoom: 1.0}, h: {x: 1200, y: 1480, zoom: 0.8}}, move: 'ease', dur: 1.2},
      ],
      setKeys: [{at: 0.4, xray: 1, dur: 1.4}],
      callouts: [
        {at: 'L1+0.8', anchor: FOUNDATION, text: 'temel', side: 'right', pos: 'above'},
        {at: 'L2+0.8', anchor: SOIL, text: 'zemin', side: 'right', pos: 'below'},
      ],
      lines: [
        {by: 'elif', text: 'Bina, yükünü temeliyle zemine aktarır.'},
        // yatayda iki satırlık alt yazı karakterleri ve temel/zemin etiketlerini örtüyordu (kontrol karesi f560) → iki kısa satıra bölündü
        {by: 'elif', text: 'Deprem de binaya zeminden gelir.'},
        {by: 'elif', text: 'Zeminin cinsi bu etkiyi değiştirebilir.'},
      ],
      tail: 0.6,
    },

    // ── 3) OFİS · tahta: zemin bilgisi nerede kullanılır? ───────────────────────────────────────────────────────────────
    // L1 / madde 1 "Yönetmelik zemini sınıflara ayırır; sınıfı zemin etüdü belirler." → [TBDY] §16.4.1, Tablo 16.1, §16.2.1.1, §16.2.2.
    //    Tahta maddesi "Sınıfını zemin etüdü belirler" bağımsız denetimde (06.12.2026) "Zemin sınıfını etüt belirler" oldu: başlıkla
    //    ("Zemin bilgisi") birlikte "zemin bilgisinin sınıfı" diye okunuyordu; tahta konuşmasız da anlaşılsın.
    // L2 / madde 2 "Riskli yapı tespitinde de hesap, bu zemin sınıfıyla yapılır." → [RYT-D] §3.8 (zemin sınıfı katsayıları tespit
    //    hesabında). [RYT] (zemin sınıfı etüdle / mevcut etütlerden belirlenir — ikincil) bu satırın dayanağı sayılmaz.
    // L3 / madde 3 "Güçlendirme ya da yeni bina projesinde de zemin verisi kullanılır." → [TBDY] §16.1.1 (yeni binalar ve güçlendirilecek
    //    mevcut binalar), §16.2.2.2 (geoteknik rapor: temel tasarımına öneriler). Tahta maddesi "Projede temel ona göre çözülür"
    //    bağımsız denetimde (06.12.2026) "Projede de kullanılır" oldu: konuşmadan güçlüydü ("güçlendirmede temele mutlaka müdahale
    //    edilir" diye okunabilirdi; §16.1.1 bunu söylemez), "çözülür" jargondu, "ona" tahtada belirsizdi.
    // L4 (Nermin) çıkarım — yeni iddia yok.
    {
      type: 'board',
      transition: 'dip',
      time: 'evening',
      board: {
        title: 'Zemin bilgisi',
        layout: 'bullets',
        items: [
          {text: 'Zemin sınıfını etüt belirler', at: 'L1+0.3'},
          {text: 'Tespit hesabında kullanılır', at: 'L2+0.3'},
          {text: 'Projede de kullanılır', at: 'L3+0.3'},
        ],
      },
      visitor: {
        who: 'nermin',
        expr: 'thinking',
        keys: [
          {at: 'L1+0.5', look: 'board'},
          {at: 'L2+0.8', expr: 'happy', exprDur: 14},
          {at: 'L3+0.6', look: 'elif'},
        ],
      },
      lines: [
        {by: 'elif', text: 'Yönetmelik zemini sınıflara ayırır; sınıfı zemin etüdü belirler.'},
        {by: 'elif', text: 'Riskli yapı tespitinde de hesap, bu zemin sınıfıyla yapılır.'},
        {by: 'elif', text: 'Güçlendirme ya da yeni bina projesinde de zemin verisi kullanılır.', to: 'nermin'},
        {by: 'nermin', text: 'Demek binanın bastığı yer de hesaba giriyor.', to: 'elif'},
      ],
      tail: 0.9,
    },

    // ── 4) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // S1B01 / S2B03 / S2B05 ile aynı cümle → [FİRMA].
    {
      type: 'cta',
      title: 'Binanızın durumunu birlikte netleştirelim.',
      lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}],
    },
  ],
  // Caption bağımsız denetimde (06.12.2026): 4. cümledeki "mevcut etütler" parantezi çıkarıldı (yalnız ikincil kaynak, örtük güvence
  // riski); 5. cümle "temel, zemin verisine göre tasarlanır" → L3 ile aynı ihtiyatlı ifade "zemin verisi kullanılır".
  caption:
    'Bir binanın deprem davranışını yalnız betonu ve donatısı değil, oturduğu zemin de etkiler. Bina yükünü temeliyle zemine aktarır; ' +
    'deprem de binaya zeminden ulaşır ve zeminin cinsi bu etkiyi değiştirebilir. Türkiye Bina Deprem Yönetmeliği zeminleri sınıflara ayırır; ' +
    'sınıf, arazi ve laboratuvar çalışmalarını içeren zemin araştırmasıyla belirlenir. Riskli yapı tespitinde de hesap bu zemin sınıfıyla ' +
    'yapılır. Güçlendirme ya da yeni bina projesinde de zemin verisi kullanılır. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#ZeminEtüdü', '#DepremYönetmeliği', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Binanın davranışını yalnız beton ve donatı değil, oturduğu zemin de etkiler; bina yükünü temeliyle zemine aktarır.',
      source:
        'TBDY-2018 (RG 18/3/2018-30364 Mük. eki) §15.2.1.2 ("temel sisteminin ve zemin özelliklerinin saptanması"), §16.1.1, §16.2.2.2-(b) (temel sistemi, taşıma gücü, oturma) — ' +
        'ayna alomaliye.com PDF (06.12.2026 indirildi; resmigazete.gov.tr zaman aşımı).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Deprem binaya zeminden gelir; zeminin cinsi bu etkiyi değiştirebilir.',
      source: 'TBDY-2018 §16.4.1 (tasarım spektrumları yerel zemin sınıfına göre), §2.3.3.1 ve Tablo 2.1–2.2 (yerel zemin etki katsayıları FS, F1 zemin sınıfına göre farklı; bazı durumlarda 1\'in altında → "değiştirebilir") — ayna alomaliye.com PDF.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Yönetmelik zemini sınıflara ayırır; sınıfı zemin araştırması (etüt) belirler.',
      source: 'TBDY-2018 §16.4.1 ("yerel zemin sınıfları, bu Bölüm\'e göre yapılacak zemin araştırmaları ile belirlenecektir"), Tablo 16.1 "Yerel Zemin Sınıfları", §16.2.1.1, §16.2.2 (Zemin ve Temel Etüd Raporları).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Riskli yapı tespitinde de hesap bu zemin sınıfıyla yapılır.',
      source:
        'RYTEİE-2019 §3.8 (Değişik: RG 21/6/2019-30808; zemin sınıfına göre yerel zemin etki katsayıları) — JMO\'nun 21/6/2019 değişikliğini aktaran belgesi (jmo.org.tr PDF, 06.12.2026 okundu; RG ile karşılaştırılmadı). ' +
        'Bağımsız denetimde (06.12.2026) "zemin etüdüyle, bazı durumlarda mevcut etütlerden belirlenir" ayrıntısı caption\'dan çıkarıldı: dayanağı yalnız S2B05 notundaki önceki oturum kopyası + ÇŞB eğitim sunumu (yalnız WebSearch özeti, açılamadı) — ikincil; kamuya açık metinde kullanılmıyor.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Güçlendirme ya da yeni bina projesinde de zemin verisi kullanılır.',
      source:
        'TBDY-2018 §16.1.1 (yeni binalar ve güçlendirilecek mevcut binalar için zemin araştırmaları ve temel tasarımı bu Bölüme göre), §16.2.2.2 (geoteknik rapor, temel tasarımına öneriler). ' +
        'Bağımsız denetimde (06.12.2026) tahtadaki "Projede temel ona göre çözülür" ve caption\'daki "temel, zemin verisine göre tasarlanır" bu ihtiyatlı ifadeye indirildi: §16.1.1 her güçlendirmede temelin yeniden tasarlanacağını söylemez.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Binanızın durumunu birlikte netleştirelim."',
      source: 'Firma beyanı — S1B01, S2B03, S2B05 kapanışıyla aynı cümle; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
