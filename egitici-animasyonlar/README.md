# Star İkiz — Eğitici Animasyon Serisi (Remotion)

**Yapı Güvenliği 101**: Kat malikleri ve apartman yöneticileri için 30–40 saniyelik dikey (1080×1920) eğitici animasyonlar. Reels, TikTok, YouTube Shorts ve İşletme Profili için uygundur.

## Bölümler

| # | Konu | Süre | Composition id |
|---|---|---|---|
| 1 | Riskli yapı tespiti 4 ana adımda | 39,5 sn | `B01-Riskli-Yapi-Tespiti` |
| 2 | Kolonu kesmeyin (taşıyıcı sistem) | 35 sn | `B02-Kolon-Kesilmez` |
| 3 | Karot nedir, neden alınır? | 32 sn | `B03-Karot-Nedir` |
| 4 | Güçlendirme mi, yeniden yapım mı? | 34,5 sn | `B04-Guclendirme-mi-Yeniden-Yapim-mi` |
| 5 | Riskli yapıda dönüşüm süreci (6306) | 33,5 sn | `B05-Kentsel-Donusum-Sureci` |

Sahne sahne senaryo, seslendirme metni, paylaşım açıklaması ve etiketler: [SENARYOLAR-PILOT.md](SENARYOLAR-PILOT.md).
**Yayından önce:** [ICERIK-ONAY-PILOT.md](ICERIK-ONAY-PILOT.md) içindeki teknik sorular Gürkan Bey, görsel maddeler Özlem Hanım tarafından onaylanmalı. Metinlerin kanun/yönetmelik kaynakları da bu dosyada.

## Kullanım

```bash
npm install
npm run studio          # tarayıcıda önizleme ve düzenleme
npm run render          # tüm bölümleri out/ klasörüne MP4 + kapak PNG (0. kare) olarak üret
npm run render -- B03   # tek bölüm
npm run texts           # SENARYOLAR-PILOT.md dosyasını yeniden üret
```

## Yeni bölüm eklemek

Kod yazmaya gerek yok: `src/episodes/index.ts` içine yeni bir nesne ekleyin. Sahne tipleri:

- `hook`: açılış kancası (büyük başlık + isteğe bağlı çizim)
- `steps`: numaralı süreç adımları (sırayla yanar). İsteğe bağlı `voiceParts`: alt yazının adım başına parçaları; boşlukla birleşince `voice` ile birebir aynı olmalı
- `bullets`: madde listesi (isteğe bağlı çizimle, `tone: 'warning'` kırmızı vurgu, `stagger`: maddeler arası saniye)
- `compare`: iki sütunlu karşılaştırma
- `cta`: kapanış / iletişim kartı

Çizimler (`illo`): `building` (betonarme çerçeve çizilir), `building-cut-column` (kolon kaldırılır; komşu kolonlar sabit, kirişlerde sehim ve çatlak), `core` (donatı taranır, karot alınır, preste basınç dayanımı ölçülür; sahne süresine yayılır), `core-hero` (karot boşluğu + numune, açılış görseli).

Her sahnenin `voice` alanı hem alt yazı olarak ekrana basılır (sessiz izleyenler için) hem de seslendirme metnidir. Alt yazı en fazla 2 satırlık parçalara bölünür ve sahne boyunca sırayla gösterilir.

## Yerleşim ve güvenli alanlar

Ölçüler `src/theme.ts` → `layout` içindedir. Sahne başlıkları y=250'den başlar, içerik y=1350'de biter. Alt yazı kutusunun alt kenarı y=1520'dedir; en alttaki 380 px Reels/TikTok arayüzüne bırakılır. Yan boşluk 80 px'tir; alt yazı sağdaki ikon sütununa girmesin diye yanlardan 130 px içeride durur. Üst bant (seri adı, logo yazısı) dekoratiftir. Yeni ve uzun metin eklerken `npx remotion still` ile kare alıp kontrol edin. Sahne süresi, seslendirmede saniyede en fazla ~14 karakter olacak şekilde ayarlanır; bölüm 45 sn'yi geçmez.

Türkçe büyük harf için her zaman `toLocaleUpperCase('tr-TR')` kullanın. Inter yazı tipi `public/fonts` içinde projeyle birlikte gelir (OFL-1.1).

## Sezon 1 — karakterli, setli bölümler (dikey + yatay)

Sezon 1'de bölümler çizili mekânlarda (setler) Elif, Nermin Teyze ve Hasan Bey'in diyaloğuyla anlatılır. Her bölüm iki composition olarak kaydedilir: `<id>-dikey` (1080×1920) ve `<id>-yatay` (1920×1080). Bölümler **veriyle** yazılır: `src/episodes/sezon1/<id>.ts` → `src/episodes/sezon1/index.ts`. **Yazım rehberi:** [src/episodes/sezon1/README-SCHEMA.md](src/episodes/sezon1/README-SCHEMA.md). Motor demosu: `S1DEMO-dikey` / `S1DEMO-yatay` (`src/episodes/sezon1/_demo.ts`, yayın için değil).

| # | Konu (taslak, öneri: SEZON1-ONERILER.md) | Composition id |
|---|---|---|
| 1 | "Az hasarlı" dendi: binam riskli değil mi? | `S1B01-Az-Hasarli-Riskli-Mi-dikey` / `-yatay` |
| 2 | e-Devlet'te kayıt yoksa binam sağlam mı? | `S1B02-eDevlet-Kayit-Yoksa-dikey` / `-yatay` |
| 3 | Donatı korozyonu ne anlatır? | `S1B03-Donati-Korozyonu-dikey` / `-yatay` |
| 4 | Duvarımda çatlak var: binam riskli mi? | `S1B04-Duvarda-Catlak-dikey` / `-yatay` |
| 5 | Kısa kolon nedir? | `S1B05-Kisa-Kolon-dikey` / `-yatay` |

Şu an hepsi **yer tutucu**dur; senaryolar "doğrulanmalı" maddeleri onaylandıktan sonra yazılır. Onaylanmamış (`status !== 'onaylandı'`) bölümler ekranda TASLAK filigranı taşır.

```bash
npm run render -- S2        # tüm Sezon 1 bölümleri, iki en-boy oranı + kapaklar (60. kare)
npm run render -- S1B03     # tek bölüm
npm run render -- S1DEMO    # motor demosu (yalnız açıkça istenince)
npm run texts               # SENARYOLAR-PILOT.md + SENARYOLAR-SEZON1.md (okuma hızı / süre / kaynak uyarıları)
```

Sahne tipleri: `set-dialog` (set + 1–3 karakter + satırlar, kamera anahtarları, set hikâye prop'ları, etiketler, konuşma balonu), `board` (ofiste Elif tahtada; madde/adım/kontrol listesi/karşılaştırma + sade diyagramlar), `insert` (tam ekran genel arayüz, kontrol kartı, telefonla fotoğraf; hep `temsilî` etiketli), `cta` (Pilot kapanış kartının iki en-boy uyarlaması). Alt yazı her zaman açık; güvenli alanlar `src/theme.ts` → `safe2` (9:16: üst 220 / alt 380 / yan 80 px; 16:9: kilit metin alt %12'nin üstünde).

Motor kodu (`src/components/s2/`): `Camera.tsx` (sanal kamera: kesme, push-in, pan, sarsıntı; setlerin `frames.vertical` / `frames.horizontal` kadrajları), `Actor.tsx` (oyunculuk zaman çizelgesi: poz, ifade çapraz geçişi, kol, bakış, baş eğimi, yürüme, ayna; ön hazırlık + taşma/yerleşme; konuşana bakma; Türkçe metinden dudak senkronu), `visemes.ts`, `plan.ts` (satır zamanlaması, 15 karakter/sn), `sets.tsx` (set kayıt defteri), `scenes.tsx`, `board.tsx`, `inserts.tsx`, `overlays.tsx`, `EpisodeVideo2.tsx`.

## Marka ayarları

Renkler, firma adı, slogan ve **iletişim bilgisi** `src/theme.ts` içindedir. `brand.contact` şu an genel bir yer tutucu; gerçek telefon/web/Instagram bilgisini buraya yazın. Kapanış kartında renkli logo kullanılır (`public/logo/star-ikiz-logo-renkli.jpg`, `src/components/Scenes.tsx` → `Cta`).

## Dosya yapısı

```
src/
  theme.ts                 renkler, marka, boyutlar
  types.ts                 sahne / bölüm tipleri (Pilot + Sezon 1)
  episodes/index.ts        Pilot bölüm içerikleri (metinler burada)
  episodes/sezon1/         Sezon 1: bölüm başına bir dosya + README-SCHEMA.md (yazım rehberi)
  characters/, sets/       kadro (Elif, Nermin, Hasan) ve mekânlar (giriş, sokak, ofis, bodrum, oturma odası)
  components/
    EpisodeVideo.tsx       sahneleri sıraya dizer, geçişler
    Scenes.tsx             sahne tipleri
    Illustrations.tsx      SVG animasyonlu çizimler
    Subtitle.tsx           alt yazı parçalama ve zamanlama
    fonts.ts               Inter yazı tipini public/fonts'tan yükler
    Background.tsx, Chrome.tsx
    s2/                    Sezon 1 sahne motoru (kamera, oyunculuk, dudak senkronu, sahne tipleri)
```
