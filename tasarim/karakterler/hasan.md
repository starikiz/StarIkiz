# Hasan Bey — Apartman Yöneticisi

Kurgusal bir karakterdir; gerçek bir kişiye benzemez.

| | |
|---|---|
| **Rol** | Apartman yöneticisi. Kentsel dönüşüm ve yapı güvenliği konusunda komşular adına evrakı takip eder, soruları mühendise (Elif) taşır. |
| **Yaş / cinsiyet** | 55, erkek |
| **Kişilik (3 kelime)** | pratik, titiz, iyi niyetli |
| **Beden** | Hafif tıknaz, dik duruşlu; baş/boy ≈ 1:5 |
| **İmza renk** | zeytin `#6E7F3A` |

## İmza öğeler (her pozda, arkadan da görünür)
1. **Kısa kır saç**, alın hafif açılmış (M şeklinde saç çizgisi). Kır tonlarda tuz-biber dokusu var.
2. **Kalın kır bıyık**: ağız şekilleriyle birlikte hareket eder (kalkar, iner, daralır, uçları gülümsemede kıvrılır). Arkadan bakınca bıyık uçları yanaklardan taşar.
3. **Zeytin yeşili V yaka kazak-yelek** (alt bant ve kol oyuğu ribanalı), altında **açık mavi yakalı gömlek**.
4. **Kahverengi kumaş pantolon** (ütü çizgili) ve **kahverengi ayakkabı**.
5. **Mavi klasör**: dinlenme pozunda sağ koltuk altında, oturunca kucakta, `arms="prop"` olunca açık hâlde elde (okuyor).

## Palet (3 ton: ana · gölge `shade()` · ışık `tint()`)
| Parça | Hex |
|---|---|
| Ten (orta ton) | `#C98B60` (burun/dudak `#C27A56` / `#B26A55`) |
| Kır saç / tuz tonu / koyu tel | `#8C8E95` / `#C9CBD0` / `#5F6169` |
| Kır bıyık | `#AEB0B6` |
| Kaş | `#5A5C63` |
| İris | `#6B4527` |
| Gömlek (açık mavi) | `#A9C8E8` |
| Kazak-yelek (zeytin, imza) | `#6E7F3A` |
| Pantolon | `#7A5438` |
| Ayakkabı | `#4F3322` |
| Klasör | `#3D80D4` (iç `#2F68B4`, kâğıt `#F4F1EA`) |
| Sandalye (oturma pozunun parçası) | `#9A6A3F` / oturak `#B07A4A` |

Kenar ışığı (rim): varsayılan `#FFD08A`, sağ üstten. Tek bir SVG filtresiyle yalnızca dış silüete uygulanır. Böylece iç kenarlarda kontur gibi görünmez ve yakın planda kalın bir haleye dönüşmez (genişlik `2.6/√scale`).

## Bileşen kullanımı
```tsx
import {Hasan, hasanAnchors} from '../characters/Hasan';
// Sahnenin <svg>'si içinde kullanılır (bileşen bir <g> döndürür)
<Hasan x={540} y={1700} pose="stand" scale={1} expr="happy" arms="rest" seed={3} />
```
- **pose:** `stand` (3/4 önden) · `stand-back` · `sit` (sandalye karakterin parçasıdır; düşerken birlikte döner) · `bust`
- **(x, y):** ayakta ve oturmada ayak/zemin tabanının ortası. `bust` pozunda göğüs kırpma çizgisinin ortası (bust yüksekliği ≈ 360 px × scale).
- **expr:** neutral, happy, sad, surprised, tired, teary, laugh, worried, thinking
- **arms:** `rest` (klasör koltuk altında), `point`, `wave` (el sallanır, kareye bağlı), `explain` (avuçlar yukarı), `hands-mouth`, `prop` (açık klasörü okur; bakış ve baş otomatik olarak aşağı eğilir)
- **mouth:** A–H, X (Preston Blair). Bıyık, ağzın şekline göre hareket eder.
- **Canlılık:** göz kırpma (`blink`, seed ile faz kaydırılır), nefes (1,5 px), hafif baş sallanması. `seed` 0–49 arası tam sayılarda 20. kare her zaman gözler açık.
- **Opsiyonel yerel uzantılar** (`HasanProps`; sözleşmeyi değiştirmez): `groundShadow?: boolean` (varsayılan true), `folder?: boolean` (varsayılan true).
- **Ek exportlar:** `HASAN_PALETTE`, `HASAN_METRICS` (standHeight 820, bustHeight 360, bustCut 460).

### Çapa noktaları
- `hasanAnchors.head(p)`: baş merkezi (kamera kadrajı / yüze push-in için).
- `hasanAnchors.hands(p)`: `{left, right}` el noktaları, **ekran** solu ve sağı (flip hesaba katılır). Objeyi ele yerleştirmek için kullanılır.

## Dosyalar
- Karakter: `egitici-animasyonlar/src/characters/Hasan.tsx`
- Geliştirme sayfası: `egitici-animasyonlar/src/dev/HasanSheet.tsx` · giriş: `src/dev/hasan-entry.tsx` (HasanSheet, HasanHero, HasanIdle)
- Görseller: `tasarim/karakter_gorselleri/3_hasan.png` (kahraman kare), `3_hasan_sayfa.png` (geliştirme sayfası)

Render:
```
cd egitici-animasyonlar
npx remotion still src/dev/hasan-entry.tsx HasanSheet ../tasarim/karakter_gorselleri/3_hasan_sayfa.png --frame=20 --scale=0.5
npx remotion still src/dev/hasan-entry.tsx HasanHero  ../tasarim/karakter_gorselleri/3_hasan.png --frame=20 --scale=1
```

## Görsel üretim araçları için (Midjourney vb.)

**Ortak stil cümlesi (tüm karakterlerde aynı):**
> Modern flat 2D vector animation style, no black outlines, shapes separated by color and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a very subtle gradient, thin warm rim light (#FFD08A) from the upper right, soft rounded bezier shapes, slightly stylized proportions (head to body about 1:5), big expressive eyes with white, iris and highlight, bold eyebrows, deep navy background (#0E1B2C), clean educational explainer look.

**Hasan Bey promptu:**
> A fictional 55-year-old Turkish apartment building manager, slightly stocky with an upright posture, medium warm skin tone, short salt-and-pepper grey hair with a slightly receding M-shaped hairline, a thick grey walrus-style mustache, bold grey eyebrows, warm brown eyes, friendly practical and meticulous expression. He wears an olive-green V-neck knit sweater vest (#6E7F3A) with ribbed hem over a light-blue collared shirt (#A9C8E8) with long sleeves, brown pressed trousers (#7A5438) and brown leather shoes, and keeps a blue document folder (#3D80D4) tucked under his right arm. Full body, three-quarter front view, standing, neutral-happy smile. Not resembling any real person. + [ortak stil cümlesi]

İpucu: Tutarlılık için `3_hasan.png` dosyasını "image reference" (karakter referansı) olarak yükleyin. Görseli kullanıcı onayı olmadan hiçbir yere yüklemeyin.
