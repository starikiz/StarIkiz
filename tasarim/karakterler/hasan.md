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
1. **Kısa kır saç**, alın hafif açılmış (M şeklinde saç çizgisi), şakaklarda ve tepede tutam çentikleri. Tuz-biber dokusu: açık tutamlar yalnızca ışık (sağ üst) tarafında, arka/alt kenar boyunca koyu "biber" alt katı. Favoriler kafatası kenarına yapışarak sivrilir (3/4'te uzak yanakta favori çizilmez). Arkadan saç ensede yumuşak bir uçla biter; altında ense derisi ve boyun görünür, yaka ensenin önündedir.
2. **Kalın kır bıyık**: ağız şekilleriyle birlikte hareket eder (kalkar, iner, daralır, uçları gülümsemede belirgin kıvrılır; f/v'de aşağı iner). Yüz silüetine kırpılır; 3/4'te uzak yarısı kısalır. Gülümsemede uçlar belirgin kalkar ve uçların hemen dışında gülümseme kıvrımları çıkar. **Arkadan her pozda** iki bıyık ucu yanakların arkasından taşar (stilize; dönük taraftaki uç ~%30 büyük).
3. **Zeytin yeşili V yaka kazak-yelek** (alt bant ve kol oyuğu ribanalı), altında **açık mavi yakalı gömlek**.
4. **Kahverengi kumaş pantolon** (ütü çizgili) ve **kahverengi ayakkabı**.
5. **Mavi klasör**: dinlenme pozunda yakın kolun altında (ön kol bükük, el klasörün alt kenarını kavrar, kolun gölgesi klasöre düşer), oturunca kucakta, `arms="hands-mouth"` olunca ön kolla göğse bastırılmış, `arms="prop"` olunca açık hâlde elde (okuyor). `prop` pozunda avuç ve parmaklar klasörün arkasında, başparmaklar sayfaların önünde kenarı kavrar. Dinlenmede başparmak kapağın arkasında, parmak boğumları önündedir. Arkadan `prop` pozunda açık klasörün mavi dış kapağı sırtın yanından taşar.

**Beden ve 3/4 duruş:** hafif tıknaz; yelek göbek hizasında şişkin, alt bant göbeğin altında hafif sarkık. 3/4 önden pozda gövde de döner: uzak omuz içeride, uzak kol dinlenmede gövdenin arkasında ve %10 ince, uzak bacak 8 px dar, uzak ayakkabı yukarıda ve hafif dönük. Kollar tıknaz gövdeye uygun kalın (omuz/dirsek/bilek yarı genişliği 26/22/18, hafif pazı şişkinliği), manşet bileği örter. Eller açıklayıcı karakter ölçüsünde hafif iri (×1,36). Oturuşta sandalye de 3/4 döner (arka dikmeler kayık, oturağın uzak yarısı dar), uyluklar kısalmış tüpler hâlinde öne gelir (yakın diz daha aşağıda ve büyük), dirsekler bükük, eller kucaktaki klasörde buluşur.

## Palet (3 ton: ana · gölge `shade()` · ışık `tint()`)
| Parça | Hex |
|---|---|
| Ten (orta ton) | `#C98B60` (burun/dudak `#C27A56` / `#B26A55`) |
| Kır saç / tuz tonu / koyu tel | `#8C8E95` / `#C9CBD0` / `#5F6169` |
| Kır bıyık | `#AEB0B6` |
| Kaş | `#5A5C63` |
| İris | `#6B4527` |
| Kirpik / kapak kenarı | `#4A3428` (sıcak, açık kahve; siyah değil) |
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
- **expr:** neutral, happy, sad, surprised, tired, teary, laugh, worried (ter damlası + gergin ağız), thinking
  - Sözleşmeden bilinçli sapma: `mouth` verilmezse ağız ifadeye uygun **kapalıdır**, yalnızca `surprised` (yuvarlak "o", E) ve `laugh` (açık gülme) varsayılan olarak açık ağızlıdır, çünkü bu ifadeler kapalı ağızla okunmuyor. `mouth` verildiğinde her zaman o şekil kullanılır.
- **İfade geçişi (rehber §7):** `exprTo` + `exprMix` (0..1). Sayısal alanlar (kaşlar, kapaklar, ağız köşesi, baş eğimi, bakış) karışır; iki ağız ve açık/kapalı (^) göz `smoothstep(0,3…0,7)` ile opaklıkla üst üste geçer (pat diye değişmez); çene düşmesi ve bıyık hareketi de karışır; gözyaşı/ter opaklıkla geçer. Örnek: `<Hasan expr="neutral" exprTo="worried" exprMix={crossfade(frame, 30, 12)} />`
- **arms:** `rest` (klasör koltuk altında), `point`, `wave` (el sallanır, kareye bağlı), `explain` (avuçlar yukarı), `hands-mouth`, `prop` (açık klasörü okur; bakış ve baş otomatik olarak aşağı eğilir)
- **mouth:** A–H, X (Preston Blair). Bıyık, ağzın şekline göre hareket eder. A: bastırılmış dudak · B: iki diş sırası arası koyu boşluk · E: yuvarlak dudak halkası · G: üst dişler alt dudağa basar, bıyık iner · H: dil ucu üst dişlerin arkasında.
- **lookX / lookY:** **karakter yönündedir** (Elif ve Nermin ile aynı): `flip` verildiğinde bakış da aynayla birlikte döner. Ekranın sağına baktırmak için flip'li karakterde `lookX = -1` verin.
- **headTurn:** −1..1 → dönüş `0.42 + 0.3·headTurn`, [−0,25 … 0,65] aralığına sınırlı (yüz profile kırılmaz, bıyık/saç taşmaz).
- **Canlılık:** göz kırpma (`blink`, seed ile faz kaydırılır), nefes (1,5 px), hafif baş sallanması, el sallama (seed ile faz kaydırılır; karakterler senkron sallamaz). Göz kırpma fazı `floor(seed·37) mod 110` olduğundan **3 aralıklı tohumlar (1, 4, 7 …) neredeyse aynı karede kırpar**; yan yana karakterlerde 5–8 aralıklı tohum kullanın. `seed` 0–49 arası tam sayılarda 20. kare her zaman gözler açık.
- **Opsiyonel yerel uzantılar** (`HasanProps`; sözleşmeyi değiştirmez): `groundShadow?: boolean` (varsayılan true), `folder?: boolean` (varsayılan true), `exprTo?: Expr`, `exprMix?: number`, `frame?: number` (yalnızca çapalar için; el sallama ve nefesi o kareye göre hesaplar).
- **Ek exportlar:** `HASAN_PALETTE`, `HasanAnchors` (çapa tipi, ek `frame` argümanıyla), `HASAN_METRICS` (ölçülen, scale=1: standHeight 820, sitHeight 656, bustHeight 368, bustCut 460 yerel birim, `unit` = yerel birim → px çarpanı 0,982).

### Çapa noktaları
- İmza: `hasanAnchors.head(p, frame?)`, `hasanAnchors.hands(p, frame?)` (Elif ile aynı; `p.frame` de kabul edilir). **`arms="wave"` için kareyi mutlaka verin**, yoksa 0. karedeki el konumu döner (±30 px sapma).
- `hasanAnchors.head(p, frame)`: baş merkezi (göz/burun hattı; kamera kadrajı ve yüze push-in için). `headTilt`, ifade eğimi ve `prop` eğimi hesaba katılır; nefes ve baş sallanması kareye göre.
- `hasanAnchors.hands(p, frame)`: `{left, right}` el noktaları, **ekran** solu ve sağı (flip hesaba katılır). Objeyi ele yerleştirmek için kullanılır. `bust` pozunda kadraj dışına düşen el noktası kırpma çizgisine sıkıştırılır (her zaman görüntüde); `bust` + `explain` için eller göğüs hizasına kalkar ve avuçlar kadraja girer.
- Geliştirme sayfasında çapalar yalnızca 5. satırdaki scale = 1 figüründe gösterilir (`showAnchors` ile tüm pozlarda açılabilir).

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
> A fictional 55-year-old Turkish apartment building manager, slightly stocky with an upright posture, medium warm skin tone, short salt-and-pepper grey hair with a slightly receding M-shaped hairline, a thick grey walrus-style mustache, bold grey eyebrows, warm brown eyes, friendly practical and meticulous expression. He wears an olive-green V-neck knit sweater vest (#6E7F3A) with ribbed hem stretched slightly over a small belly, over a light-blue collared shirt (#A9C8E8) with long sleeves, brown pressed trousers (#7A5438) and brown leather shoes, and carries a blue document folder (#3D80D4) tucked under his near arm, the bent forearm and hand supporting its lower edge. Full body, three-quarter front view, standing, neutral-happy smile. Not resembling any real person. + [ortak stil cümlesi]

İpucu: Tutarlılık için `3_hasan.png` dosyasını "image reference" (karakter referansı) olarak yükleyin. Görseli kullanıcı onayı olmadan hiçbir yere yüklemeyin.
