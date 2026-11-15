# Star İkiz — Eğitici Animasyon Serisi (Remotion)

**Yapı Güvenliği 101**: Kat malikleri ve apartman yöneticileri için 25–35 saniyelik dikey (1080×1920) eğitici animasyonlar. Reels, TikTok, YouTube Shorts ve İşletme Profili için uygundur.

## Bölümler

| # | Konu | Süre | Composition id |
|---|---|---|---|
| 1 | Riskli yapı tespiti 4 adımda | 33 sn | `B01-Riskli-Yapi-Tespiti` |
| 2 | Kolonu kesmeyin (taşıyıcı sistem) | 27 sn | `B02-Kolon-Kesilmez` |
| 3 | Karot nedir, neden alınır? | 27 sn | `B03-Karot-Nedir` |
| 4 | Güçlendirme mi, yeniden yapım mı? | 27 sn | `B04-Guclendirme-mi-Yeniden-Yapim-mi` |
| 5 | Kentsel dönüşüm süreci (6306) | 28 sn | `B05-Kentsel-Donusum-Sureci` |

Sahne sahne senaryo, seslendirme metni, paylaşım açıklaması ve etiketler: [SENARYOLAR.md](SENARYOLAR.md).
**Yayından önce:** [ICERIK-ONAY.md](ICERIK-ONAY.md) içindeki teknik ifadeler Gürkan Bey tarafından onaylanmalı.

## Kullanım

```bash
npm install
npm run studio          # tarayıcıda önizleme ve düzenleme
npm run render          # tüm bölümleri out/ klasörüne MP4 olarak üret
npm run render -- B03   # tek bölüm
npm run texts           # SENARYOLAR.md dosyasını yeniden üret
```

## Yeni bölüm eklemek

Kod yazmaya gerek yok: `src/episodes/index.ts` içine yeni bir nesne ekleyin. Sahne tipleri:

- `hook`: açılış kancası (büyük başlık + isteğe bağlı çizim)
- `steps`: numaralı süreç adımları (sırayla yanar)
- `bullets`: madde listesi (isteğe bağlı çizimle, `tone: 'warning'` kırmızı vurgu)
- `compare`: iki sütunlu karşılaştırma
- `cta`: kapanış / iletişim kartı

Çizimler (`illo`): `building` (betonarme çerçeve çizilir), `building-cut-column` (kolon kaldırılır, sehim ve çatlak), `core` (karot alınır, preste kırılır).

Her sahnenin `voice` alanı hem alt yazı olarak ekrana basılır (sessiz izleyenler için) hem de seslendirme metnidir.

## Marka ayarları

Renkler, firma adı, slogan ve **iletişim bilgisi** `src/theme.ts` içindedir. `brand.contact` şu an genel bir yer tutucu; gerçek telefon/web/Instagram bilgisini buraya yazın. Logo dosyası eklenirse kapanış kartındaki ★ simgesi logoyla değiştirilebilir (`src/components/Scenes.tsx`, `Cta`).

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
    Background.tsx, Chrome.tsx, Subtitle.tsx
```
