// Sezon 3 · Bölüm 1 — "Toplantıdan önce binanın dosyası"  (öneri: SEZON1-ONERILER.md → havuz 11. "Kat malikleri toplantısından önce:
// binanın dosyasını hazırlayın", 21 puan)
// Yazım rehberi: ../sezon1/README-SCHEMA.md
//
// TEK MESAJ: Kat malikleri toplantısından önce binanın belgelerini (varsa proje ve ruhsat, varsa yapı kullanma izni, varsa önceki
// raporlar, tapudaki ada-parsel bilgisi) tek dosyada toplamak teknik incelemeyi ve ortak kararı kolaylaştırır. Proje bulunamasa da
// inceleme yapılır.
//
// HİKÂYE: Apartman girişinde, panoda toplantı duyurusu asılı; Hasan Bey Elif'e "ne hazırlayalım?" diye sorar (kanca) → "belgeleri tek
// dosyada toplayın" → Hasan klasörüne bakar: "dağınık" → kontrol kartı (dört belge, sırayla işaretlenir) → Hasan: "ya proje
// bulunamazsa?" → "inceleme yine yapılır; bina yerinde ölçülür" → Hasan toplantıya dosyayla gidecek → nötr kapanış.
//
// MARKA/İÇERİK KURALLARI: Hiçbir belgenin "zorunlu" olduğu söylenmez; liste FİRMA PRATİK TAVSİYESİDİR (mevzuat maddesi değil) —
// Gürkan Bey onayı. Her belgede "varsa" denir. Jüri notu (J2): yönetici tapudan güncel malik listesini serbestçe alamaz ve toplantıda
// paylaşmak KVKK sorunu doğurur → malik listesi YOK; yalnız "ada ve parsel bilgisi". Belge görselleri, kurum logosu, tapu/ruhsat
// formu taklidi YOK (kart yalnız düz metin). Panodaki kâğıt setin genel "DUYURU" kâğıdıdır.
//
// KAYNAKLAR (06.12.2026'da bu bölüm için okundu):
//  [TBDY]  Türkiye Bina Deprem Yönetmeliği eki (RG 18/3/2018-30364 Mük.). resmigazete.gov.tr bugün zaman aşımı → AYNA:
//          alomaliye.com/wp-content/uploads/2018/03/turkiye-bina-deprem-yonet-eki.pdf (indirildi, pdftotext ile okundu):
//          · §15.2.1.1: mevcut binada kullanılacak bilgiler "binaların projelerinden ve raporlarından, binada yapılacak gözlem ve
//            ölçümlerden, binadan alınacak malzeme örneklerine uygulanacak deneylerden elde edilecektir." → proje ve önceki raporlar
//            incelemede bilgi kaynağıdır ("incelemeyi kolaylaştırır" dayanağı).
//          · §15.2.1.2: "…sahada derlenen tüm bu bilgilerin binanın VARSA projesine uygunluğunun kontrolüdür." → proje olmayabilir.
//          · §15.2.4.1: "Saha çalışması ile binanın taşıyıcı sistem plan rölevesi elde edilecektir. Mimari projeler mevcut ise röleve
//            çalışmalarına yardımcı olarak kullanılır." → "proje bulunamazsa da bina yerinde ölçülür".
//  [RYT]   RYTEİE-2019 (Uyg. Yön. Ek-2): BU OTURUMDA OKUNAMADI (webdosya.csb.gov.tr TLS hatası / 503). Rölövenin sahada alındığı
//          (§4.1.2) yalnız S2B01/S2B03 kaynak notlarından (önceki oturumun 15.11.2026 yerel kopyası). Ek-2'nin yürürlükte olduğu:
//          Uyg. Yön. md. 7/1 (Değişik: RG 21/5/2024-32552), 4/2/2026 konsolide metin — AYNA alomaliye.com .doc (indirildi, okundu).
//  [J2]    SEZON1-ONERILER.md havuz 11 jüri notu (yerel): malik listesi yerine "ada-parsel bilgisi"; "proje bulunamasa da tespit
//          yapılabilir" mesajı rahatlatıcı.
//  [FİRMA] Belge listesi (proje, yapı ruhsatı, yapı kullanma izni/iskân, önceki raporlar, ada-parsel) ve "tek dosya, ortak kararı
//          kolaylaştırır" — pratik tavsiye, mevzuat maddesi değil. "Yapı ruhsatı" ve "yapı kullanma izin belgesi" terimleri 3194 sayılı
//          İmar Kanunu'ndaki adlardır; Kanun metni bu oturumda OKUNMADI (mevzuat.gov.tr zaman aşımı) → terimler Gürkan Bey teyidine.
//          Kapanış "Sorularınız için bize yazın." (S2B02) — firmaca teyit.
//
// BAĞIMSIZ DENETİM (06.12.2026; iletişim merceği, iki çürütme denemesi): Sahne 1 L1 kancası incelemeyi anar ve "malik toplantısı"
// → "kat malikleri" (izleyici her apartman toplantısına bu dosyayı götürmesi gerektiğini sanmasın; L4'teki "inceleme" önceden kurulur);
// Sahne 2 L2 ara söz düzeltildi ve "girsin" → "ekleyin"; L3'e kartla ve "her belgede varsa" kuralıyla uyumlu "varsa" eklendi;
// paylaşım metnindeki "Kişisel bilgileri (malik listesi gibi) … dikkatli olun." cümlesi çıkarıldı (J2: malik listesi bölümde bilerek
// yok; belirsiz uyarı ikinci bir konu açıyordu). Yeni iddia eklenmedi.
//
// BİLEREK KULLANILMAYANLAR: "zorunlu belge" dili; belgelerin nereden (belediye arşivi, tapu müdürlüğü) ve nasıl alınacağı (kurum
// süreçleri doğrulanmadı); malik listesi / iletişim listesi (KVKK, J2); toplantı ve karar nisapları (KMK; bu bölümün konusu değil).
import type {Episode2} from '../../types';

export const s3e01: Episode2 = {
  id: 'S3B01-Toplanti-Dosyasi',
  number: 1,
  season: 3,
  series: 'Yapı Güvenliği 101',
  topic: 'Toplantıdan önce binanın dosyası',
  status: 'taslak',
  scenes: [
    // ── 1) APARTMAN GİRİŞİ · kanca: toplantı duyurusu, "ne hazırlayalım?" ─────────────────────────────────────────────────
    // L1 (Hasan) soru — iddia yok. Bağımsız denetimde (06.12.2026) "Elif Hanım, malik toplantısı var." → "Elif Hanım, kat malikleri bina
    //    incelemesini konuşacak." oldu: toplantının konusu (inceleme) kancada kurulur, L4'teki "incelemeyi" havada kalmaz; "malik toplantısı"
    //    doğal söyleyiş değildi. Şüphecinin önerisi seçildi ("bina incelemesi için toplanacak" incelemenin toplantıda yapılacağı gibi okunabilirdi). L2 "Binanın belgelerini tek dosyada toplayın." → [FİRMA] tavsiye.
    // L3 (Hasan) "Belgeler var ama dağınık." — kurgusal, iddia yok (klasör: arms 'prop').
    // L4 "Tek dosya, incelemeyi de ortak kararı da kolaylaştırır." → [TBDY] §15.2.1.1 (proje ve raporlar incelemede bilgi kaynağı);
    //    "ortak karar" kısmı [FİRMA] (malikler aynı belgelere bakar) — Gürkan Bey onayı.
    // Panodaki kâğıt setin genel DUYURU kâğıdıdır (içerik okunmaz; etiket konmadı).
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'morning', props: {notice: 1}},
      lead: 0.5,
      cast: {
        hasan: {
          spot: {v: 'hasanV', h: 'hasan'},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L1+1.6', arms: 'explain'},
            {at: 'L1.end', arms: 'rest'},
            {at: 'L2+0.8', expr: 'thinking', exprDur: 14},
            {at: 'L3-0.2', arms: 'prop'}, // açık klasöre bakar: dağınık kâğıtlar
            {at: 'L4+0.4', arms: 'rest', look: 'elif'},
            {at: 'L4+1.8', expr: 'happy', exprDur: 14},
          ],
        },
        elif: {
          spot: {v: 'nerminV', h: 'nermin'},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 0, look: {x: 1340, y: 1250}}, // panoya bakar
            {at: 'L1+0.6', look: 'hasan'},
            {at: 'L2', arms: 'explain', expr: 'neutral', exprDur: 12},
            {at: 'L2.end', arms: 'rest'},
            {at: 'L4', arms: 'explain', expr: 'happy', exprDur: 14},
          ],
        },
      },
      camera: [
        // İkili plan baştan: S2 yatay açılış yakın planlarında karakter kenarda kesiliyordu (ICERIK-ONAY-SEZON2 notu) → yakın plan yok.
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.3, frame: 'twoShot', move: 'slow', dur: 2.6},
      ],
      // Etiket yok: "toplantı duyurusu" etiketi her iki yerleşimde de pano başlığını ve Elif'in baretini örtüyordu (kontrol kareleri f60, f180);
      // panodaki genel DUYURU kâğıdı ve diyalog yeterli.
      lines: [
        {by: 'hasan', text: 'Elif Hanım, kat malikleri bina incelemesini konuşacak. Ne hazırlayalım?', to: 'elif', bubble: 'Ne hazırlayalım?'},
        {by: 'elif', text: 'Binanın belgelerini tek dosyada toplayın.'},
        {by: 'hasan', text: 'Belgeler var ama dağınık.'},
        {by: 'elif', text: 'Tek dosya, incelemeyi de ortak kararı da kolaylaştırır.', to: 'hasan'},
      ],
      tail: 0.5,
    },

    // ── 2) KONTROL KARTI · binanın dosyası (sırayla işaretlenir) ───────────────────────────────────────────────────────
    // L1 "Proje ve yapı ruhsatı varsa ekleyin." → [FİRMA]; projelerin incelemede kullanıldığı [TBDY] §15.2.1.1, §15.2.4.1.
    // L2 "Varsa yapı kullanma iznini, yani iskânı da ekleyin." → [FİRMA] (terim teyidi: 3194, okunmadı). Bağımsız denetimde (06.12.2026)
    //    "Yapı kullanma izni, yani iskân varsa o da girsin." bu hâle geldi: ara söz kapanmıyordu ("iskân varsa" tek öbek okunuyordu),
    //    "o da girsin" belirsizdi; L1/L4'teki "ekleyin" kalıbına uyuldu (şüphecinin önerisi; "iskân, varsa" kuruluşundan daha akıcı).
    // L3 "Önceki inceleme raporu varsa o da işe yarar." → [TBDY] §15.2.1.1 ("binaların projelerinden ve raporlarından"). Bağımsız denetimde
    //    (06.12.2026) "Önceki inceleme raporları da işe yarar." bu hâle geldi: kart "(varsa)" diyor, seslendirme raporun var olduğunu
    //    varsayıyordu ("her belgede varsa" kuralı). Şüphecinin önerisi seçildi: L2 de "Varsa…" ile başladığından art arda tekrar önlendi.
    // L4 "Bir de tapudaki ada ve parsel bilgisini ekleyin." → [FİRMA] + [J2] (malik listesi yerine ada-parsel).
    {
      type: 'insert',
      transition: 'dip',
      insert: {
        kind: 'card',
        title: 'Binanın dosyası',
        items: [
          {text: 'Proje ve ruhsat (varsa)', at: 'L1+0.2'},
          {text: 'Yapı kullanma izni (varsa)', at: 'L2+0.2'},
          {text: 'Önceki raporlar (varsa)', at: 'L3+0.2'},
          {text: 'Ada ve parsel bilgisi', at: 'L4+0.2'},
        ],
      },
      lead: 0.5,
      lines: [
        {by: 'elif', text: 'Proje ve yapı ruhsatı varsa ekleyin.'},
        {by: 'elif', text: 'Varsa yapı kullanma iznini, yani iskânı da ekleyin.'},
        {by: 'elif', text: 'Önceki inceleme raporu varsa o da işe yarar.'},
        {by: 'elif', text: 'Bir de tapudaki ada ve parsel bilgisini ekleyin.'},
      ],
      tail: 0.7,
    },

    // ── 3) APARTMAN GİRİŞİ · "ya proje bulunamazsa?" ─────────────────────────────────────────────────────────────────
    // L1 (Hasan) soru. L2 "İnceleme yine yapılır; bina yerinde ölçülür." → [TBDY] §15.2.1.2 ("varsa projesine"), §15.2.4.1 (plan
    //    rölevesi saha çalışmasıyla; mimari proje "mevcut ise" yardımcı); [RYT] §4.1.2 (rölöve sahada; önceki oturum notu); [J2].
    // L3 (Hasan) çıkarım — yeni iddia yok.
    {
      type: 'set-dialog',
      transition: 'dip',
      set: {id: 'entrance', time: 'morning', props: {notice: 1}},
      lead: 0.3,
      cast: {
        hasan: {
          spot: {v: 'hasanV', h: 'hasan'},
          expr: 'thinking',
          arms: 'prop',
          keys: [
            {at: 'L1+0.5', arms: 'explain', look: 'elif'},
            {at: 'L1.end', arms: 'rest'},
            {at: 'L2+1.0', expr: 'happy', exprDur: 14},
            {at: 'L3', arms: 'prop'},
          ],
        },
        elif: {
          spot: {v: 'nerminV', h: 'nermin'},
          expr: 'happy',
          arms: 'rest',
          keys: [
            {at: 'L2', arms: 'explain'},
            {at: 'L2.end', arms: 'rest'},
            {at: 'L3+0.8', expr: 'happy', exprDur: 12},
          ],
        },
      },
      camera: [{at: 0, frame: 'twoShot', move: 'cut'}],
      lines: [
        {by: 'hasan', text: 'Ya proje hiç bulunamazsa?', to: 'elif', bubble: 'Proje yoksa?'},
        {by: 'elif', text: 'İnceleme yine yapılır; bina yerinde ölçülür.', to: 'hasan'},
        {by: 'hasan', text: 'Tamam, toplantıya dosyayla gideriz.', to: 'elif'},
      ],
      tail: 0.6,
    },

    // ── 4) KAPANIŞ ──────────────────────────────────────────────────────────────────────────────────────────────────
    // Nötr davet (S2B02 kapanışıyla aynı cümle) → [FİRMA].
    {type: 'cta', title: 'Sorularınız için bize yazın.', lines: [{by: 'elif', text: 'Sorularınız için bize yazın.'}]},
  ],
  caption:
    'Kat malikleri toplantısı mı yapacaksınız? Önce binanın belgelerini tek bir dosyada toplamak işinizi kolaylaştırır. ' +
    'Varsa mimari ve statik proje ile yapı ruhsatı, varsa yapı kullanma izin belgesi (iskân), varsa daha önce yapılmış inceleme raporları ' +
    've tapudaki ada-parsel bilgisi bu dosyaya girebilir. Mühendislik incelemesinde binanın projeleri ve raporları da bilgi kaynağıdır; ' +
    'proje bulunamasa da inceleme yapılır, bina yerinde ölçülür. Bu liste pratik bir öneridir; hangi belgenin gerektiğini ' +
    'işin türü belirler. Görseller temsilîdir.',
  hashtags: ['#Balıkesir', '#YapıGüvenliği', '#ApartmanYönetimi', '#KatMalikleri', '#KentselDönüşüm'],
  sources: [
    {
      claim: 'Binanın belgelerini tek dosyada toplamak teknik incelemeyi ve ortak kararı kolaylaştırır.',
      source:
        'Firma pratik tavsiyesi (mevzuat maddesi değil) — Gürkan Bey onayı gerekli. Teknik dayanak: TBDY-2018 §15.2.1.1 (mevcut binada bilgiler "binaların projelerinden ve raporlarından" da elde edilir) — ' +
        'RG 18/3/2018-30364 Mük. eki, ayna alomaliye.com PDF (06.12.2026 indirildi; resmigazete.gov.tr zaman aşımı).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Dosyaya girebilecek belgeler: varsa proje ve yapı ruhsatı, varsa yapı kullanma izni (iskân), varsa önceki inceleme raporları, tapudaki ada-parsel bilgisi.',
      source:
        'Firma pratik tavsiyesi; hiçbir belge "zorunlu" diye sunulmadı. Malik listesi yerine ada-parsel bilgisi: SEZON1-ONERILER.md havuz 11 jüri notu (KVKK). ' +
        'Bağımsız denetimde (06.12.2026) seslendirmede her belgeye "varsa" eklendi (L2, L3); paylaşım metnindeki malik listesi uyarısı çıkarıldı (malik listesi bölümde bilerek yok). ' +
        '"Yapı ruhsatı" / "yapı kullanma izin belgesi" terimleri: 3194 sayılı İmar Kanunu (metin bu oturumda okunmadı; teyit gerekli).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Projeler ve önceki raporlar mevcut bina incelemesinde bilgi kaynağıdır.',
      source: 'TBDY-2018 §15.2.1.1 ("binaların projelerinden ve raporlarından, binada yapılacak gözlem ve ölçümlerden…"), §15.2.4.1 ("Mimari projeler mevcut ise röleve çalışmalarına yardımcı olarak kullanılır") — ayna alomaliye.com PDF.',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Proje bulunamasa da inceleme yapılır; bina yerinde ölçülür.',
      source:
        'TBDY-2018 §15.2.1.2 ("…binanın varsa projesine uygunluğunun kontrolü"), §15.2.4.1 ("Saha çalışması ile binanın taşıyıcı sistem plan rölevesi elde edilecektir"); ' +
        'RYTEİE-2019 §4.1.2 (rölöve sahada; S2B01/S2B03 notlarındaki önceki oturum kopyası — bu oturumda csb.gov.tr erişilemedi).',
      status: 'doğrulanmalı',
    },
    {
      claim: 'Kapanış: "Sorularınız için bize yazın."',
      source: 'Firma beyanı — S2B02 kapanışıyla aynı cümle; firmaca teyit edilmeli.',
      status: 'doğrulanmalı',
    },
  ],
};
