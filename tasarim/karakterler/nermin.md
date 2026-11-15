# Nermin Teyze — Kat Maliki

![Nermin Teyze](../karakter_gorselleri/2_nermin.png)

Geliştirme sayfası: `../karakter_gorselleri/2_nermin_sayfa.png`
Kod: `egitici-animasyonlar/src/characters/Nermin.tsx` · Sayfa: `src/dev/NerminSheet.tsx` · Giriş: `src/dev/nermin-entry.tsx`

## Rol
Apartmanda kat maliki; izleyicinin aklındaki soruyu **o sorar** ("Bizim bina riskli mi?", "Kentsel dönüşümde hakkım ne olur?"). Mühendis anlatıcı Elif'e soru yöneltir, cevapla rahatlar. Kurgusal bir karakterdir, gerçek bir kişiye benzemez.

- **Yaş / cinsiyet:** 64, kadın
- **Kişilik (3 kelime):** meraklı, sıcakkanlı, biraz endişeli
- **Doğal jestleri:** endişelenince/şaşırınca elleri ağzına gider (`arms="hands-mouth"`), düşünürken gözlüğünü düzeltir (`arms="prop"`).

## İmza öğeler (her pozda, arkadan da görünür)
1. **Gümüş-gri topuz saç.** Topuz önden tepede, arkadan ensenin üstünde tam görünür. Üzerinde küçük erik moru bir firkete var.
2. **Zincirli yuvarlak gözlük.** İnce altın çerçeve ve boncuklu altın zincir. Önden zincir kulaklardan yakaya iner. Arkadan gözlük sapları kulak üstünde, zincir ensede U çizer.
3. **Erik moru hırka.** Krem bluzun (yuvarlak yakalı) üstünde, iki düğmeli, ribanalı etek ve manşet. Cebinden mendil görünür.
- Bunlara eşlik edenler: orta boy sıcak gri etek, düz ve rahat ayakkabı, inci küpe, pembe yanaklar, gülme çizgileri.

## Palet
| Öğe | Hex |
|---|---|
| Hırka (imza rengi, erik) | `#8E4A7A` (gölge `shade()`, ışık `tint()`, riba bandı `shade(…,0.3)`) |
| Bluz (krem) | `#F3E7D0` |
| Etek (sıcak gri) | `#8E8580` |
| Saç (gümüş) | `#C4C7D0` |
| Kaş | `#7A6C74` |
| Ten | `#F1C3A2` · allık `#E8838A` |
| Çorap/bacak | `#E3B596` |
| Gözlük + zincir (altın) | `#D2A54F` |
| Ayakkabı | `#6B4347` · taban `#E6D6C2` |
| Dudak | `#C0606C` |
| İris | `#6E4A38` |
| Sandalye (ahşap / minder) | `#8C5B3B` / `#D9C3A0` |

Her yüzeyde 3 ton var: ana renk, `shade()` ile gölge, `tint()` ile ışık. Gölgeler sert kenarlı cel gölge, üstünde hafif degrade. Kenar ışığı tek bir SVG filtresiyle yalnızca siluetin ışık tarafına düşer. Ekranda ~3 px kalacak şekilde ölçeğe göre incelir; bust'ta kalın hale olmaz.

## Kullanım
```tsx
import {Nermin, nerminAnchors} from '../characters/Nermin';

<Nermin x={540} y={1700} pose="stand" expr="worried" arms="hands-mouth" mouth={viseme} seed={2} />
```
- **pose:** `stand` (3/4 ön) · `stand-back` · `sit` (sandalye karakterin parçası; x,y = sandalyenin zemin ortası) · `bust` (baş+göğüs, ≈820 px yükseklik; x,y = kesim çizgisinin ortası)
- **expr:** neutral, happy, sad, surprised, tired, teary, laugh, worried, thinking
- **arms:** rest, point, wave, explain, hands-mouth, prop (gözlüğünü düzeltir). Otururken `rest` = eller kucakta.
- **mouth:** A–H, X (Preston Blair / Rhubarb). Verilmezse ifadeye uygun kapalı ağız kullanılır.
- **lookX/lookY, headTilt, headTurn, flip, seed, rim:** sözleşmedeki gibi. Göz kırpma, nefes ve hafif baş salınımı `seed` ile faz kaydırmalı ve otomatik.
- **Ek opsiyonel prop'lar (`NerminProps`):**
  - `exprFrom` + `exprMix` (0..1): ifade geçişi. Kaş, göz kapağı ve allık sayısal olarak karışır; 8–16 karelik çapraz geçiş için `crossfade()` ile kullanın.
  - `shadow`: zemin gölgesi (varsayılan: ayakta/otururken açık).
- **Çapalar:**
  - `nerminAnchors.head(p)`: baş merkezi (kamera kadrajı için).
  - `nerminAnchors.hands(p)`: `{left, right}` el merkezleri; ekran solu/sağı, flip uygulanmış. `arms="prop"` iken sağ el gözlük çerçevesindedir.
- **Kenar ışığı:** `rim={{color:'#9CC8FF', side:'left'}}` ile soğuk/sol ışık verilebilir. Not: cel gölgeler karakterin yerel sağından gelen ışığa göre çizilir; `flip` ile birlikte kullanıldığında tutarlı kalır.

## Görsel üretim prompt'u (İngilizce)
**Ortak stil cümlesi (tüm kadro):**
> Modern 2D vector animation style, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a subtle gradient, thin warm rim light (#FFD08A) from the upper right, soft rounded bezier shapes, slightly stylised proportions (head to body about 1:5), big expressive eyes with white, iris and highlight, bold eyebrows, deep navy background (#0E1B2C), clean educational explainer look.

**Nermin Teyze:**
> A warm, curious 64-year-old Turkish apartment owner woman, fictional character, soft rounded body, light-medium skin with rosy cheeks and kind smile lines, silver-grey hair pulled back into a neat bun on top of her head with a small plum hairpin, round thin gold glasses with a beaded gold eyeglass chain hanging from the temples, small pearl earrings, plum purple cardigan (#8E4A7A) with two buttons and ribbed hem over a cream blouse with a rounded collar, a tissue peeking from the cardigan pocket, mid-length warm grey skirt, comfortable flat burgundy-brown shoes, standing in a 3/4 front view with a gentle, slightly worried but friendly smile, full body. [ortak stil cümlesi]

Tutarlılık için `2_nermin.png` görselini "image reference" olarak yükleyin. Pozlar için "hands over her mouth in surprise", "adjusting her glasses with one hand", "sitting on a simple wooden chair with hands on her lap", "seen from behind showing the bun, glasses temples over the ears and the chain across the nape" gibi ekler kullanın.
