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

Sahne sahne senaryo, seslendirme metni, paylaşım açıklaması ve etiketler: [SENARYOLAR.md](SENARYOLAR.md).
**Yayından önce:** [ICERIK-ONAY.md](ICERIK-ONAY.md) içindeki teknik sorular Gürkan Bey, görsel maddeler Özlem Hanım tarafından onaylanmalı. Metinlerin kanun/yönetmelik kaynakları da bu dosyada.

## Kullanım

```bash
npm install
npm run studio          # tarayıcıda önizleme ve düzenleme
npm run render          # tüm bölümleri out/ klasörüne MP4 + kapak PNG (0. kare) olarak üret
npm run render -- B03   # tek bölüm
npm run texts           # SENARYOLAR.md dosyasını yeniden üret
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

## Marka ayarları

Renkler, firma adı, slogan ve **iletişim bilgisi** `src/theme.ts` içindedir. `brand.contact` şu an genel bir yer tutucu; gerçek telefon/web/Instagram bilgisini buraya yazın. Kapanış kartında renkli logo kullanılır (`public/logo/star-ikiz-logo-renkli.jpg`, `src/components/Scenes.tsx` → `Cta`).

## Dosya yapısı

```
src/
  theme.ts                 renkler, marka, boyutlar
  types.ts                 sahne / bölüm tipleri
  episodes/index.ts        tüm bölüm içerikleri (metinler burada)
  components/
    EpisodeVideo.tsx       sahneleri sıraya dizer, geçişler
    Scenes.tsx             sahne tipleri
    Illustrations.tsx      SVG animasyonlu çizimler
    Subtitle.tsx           alt yazı parçalama ve zamanlama
    fonts.ts               Inter yazı tipini public/fonts'tan yükler
    Background.tsx, Chrome.tsx
```
