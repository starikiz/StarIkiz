# Nermin Teyze — Kat Maliki

![Nermin Teyze](../karakter_gorselleri/2_nermin.png)

Geliştirme sayfası: `../karakter_gorselleri/2_nermin_sayfa.png`
Kod: `egitici-animasyonlar/src/characters/Nermin.tsx` · Sayfa: `src/dev/NerminSheet.tsx` · Giriş: `src/dev/nermin-entry.tsx`

## Rol
Apartmanda kat maliki; izleyicinin aklındaki soruyu **o sorar** ("Bizim bina riskli mi?", "Kentsel dönüşümde hakkım ne olur?"). Mühendis anlatıcı Elif'e soru yöneltir, cevapla rahatlar. Kurgusal bir karakterdir, gerçek bir kişiye benzemez.

- **Yaş / cinsiyet:** 64, kadın
- **Kişilik (3 kelime):** meraklı, sıcakkanlı, biraz endişeli
- **Doğal jestleri:** endişelenince/şaşırınca elleri ağzına gider, dirsekler yana açılır (`arms="hands-mouth"`). Düşünürken gözlüğünün çerçevesini tutup kaldırır (`arms="prop"`). Dinlerken elleri bel önünde kavuşur (`armsExt="clasp"`, Nermin'e özel ek durum).

## İmza öğeler (her pozda, arkadan da görünür)
1. **Gümüş-gri topuz saç.** Topuz her görünüşte başın tepesinde, siluetten taşar. Arkadan saç enseden topuza toplanır, ense ve boyun görünür. Topuzda küçük erik moru bir firkete var (arkadan ekranın solunda).
2. **Zincirli yuvarlak gözlük.** İnce altın çerçeve ve boncuklu altın zincir. Zincir gözlük sapının kulaktaki ucundan (küçük altın halka) çene hizasına, oradan yakanın arkasına iner. Baş eğilince/dönünce zincir başla birlikte hareket eder. Arkadan gözlük sapları kulak üstünde, zincir sırtta U çizer.
3. **Erik moru hırka.** Krem bluzun (yuvarlak yakalı) üstünde, iki düğmeli, ribanalı etek ve manşet. Cebinden yumuşak lila bir mendil ucu görünür (önkol cebi örttüğünde, yani `clasp` ve otururken, gizlenir).
- Bunlara eşlik edenler: baldırın üstüne inen koyu-sıcak gri, dışbükey A kesim etek (dalgalı etek ucu, arkada kırma pli; renk değeri hırkadan koyu, böylece ana renk erik kalır), düz ve rahat ayakkabı, kulak memesinde küçük inci, pembe yanaklar, gülme çizgileri.
- **Beden dili:** yumuşak armut silueti (eğimli dar omuzlar, göğüs kavisi, hafif karın, yuvarlak hırka köşeleri), belirgin 3/4 duruş (yüz ve gövde ön çizgisi uzak tarafa kayık, uzak taraf daralmış, ağzın uzak yarısı da daralır). Ayakta kontraposto: kalça ağırlık taşıyan yakın bacağa kayar, üst gövde 1.8° karşı yöne yaslanır, uzak bacak gevşek (diz bükük, topuk kalkık). Kollar dinlenmede dirsekten hafif bükük; kol içi kenarında okluzyon şeridi ve gövdeye düşen yumuşak gölge.

## Palet
| Öğe | Hex |
|---|---|
| Hırka (imza rengi, erik) | `#8E4A7A` (gölge `shade()`, ışık `tint()`, riba bandı `shade(…,0.3)`) |
| Bluz (krem) | `#F3E7D0` |
| Etek (koyu sıcak gri) | `#7E736E` |
| Saç (gümüş) | `#C4C7D0` |
| Kaş | `#7A6C74` |
| Ten | `#F1C3A2` · allık `#E8838A` |
| Çorap/bacak | `#E3B596` |
| Gözlük + zincir (altın) | `#D2A54F` |
| Ayakkabı | `#6B4347` · taban `#E6D6C2` |
| Dudak | `#C0606C` |
| İris | `#6E4A38` |
| Sandalye (ahşap / minder) | `#8C5B3B` / `#D9C3A0` |

Her yüzeyde 3 ton var: ana renk, `shade()` ile gölge, `tint()` ile ışık. Gölgeler sert kenarlı cel gölge, üstünde hafif degrade. Düşen gölgeler: hırka eteğinden eteğe, etek ucundan bacaklara, çene altından boyna. Kenar ışığı tek bir SVG filtresiyle yalnızca siluetin ışık tarafına düşer: baş ve omuzlarda güçlü, ayakkabıda yaklaşık yarı şiddette. Ekranda ~3 px kalacak şekilde ölçeğe göre incelir; bust'ta kalın hale olmaz. Cel gölge tarafı `rim.side` ve `flip`'e göre kendiliğinden aynalanır (ışık ve gölge hep zıt taraflarda).

## Kullanım
```tsx
import {Nermin, nerminAnchors} from '../characters/Nermin';

<Nermin x={540} y={1700} pose="stand" expr="worried" arms="hands-mouth" mouth={viseme} seed={2} />
```
- **pose:** `stand` (3/4 ön) · `stand-back` · `sit` (sandalye karakterin parçası; x,y = sandalyenin zemin ortası) · `bust` (baş+göğüs, ayakta y=-470 hattından kesilir; scale=1'de ≈360 px yükseklik, Elif ve Hasan ile aynı ölçek; x,y = kesim çizgisinin ortası). Yakın planı kamera/viewBox ile büyütün.
- **expr:** neutral, happy, sad, surprised, tired, teary, laugh, worried, thinking
- **arms:** rest, point, wave, explain, hands-mouth, prop (yakın el gözlüğün dış çerçevesini tutar, gözlük 3 px kalkar). Otururken `rest` = eller kucakta. Ek: `armsExt="clasp"` (eller bel önünde kavuşmuş; verildiğinde `arms`'ın yerine geçer). Arkadan `hands-mouth`/`prop`'ta yalnızca yana açılan üst kollar görünür.
- **headTurn:** -1..1 aralığının tamamı kullanılır (temel dönüş 0.6, 3/4 sağa).
- **mouth:** A–H, X (Preston Blair / Rhubarb). Verilmezse ifadeye uygun kapalı ağız kullanılır.
- **lookX:** EKRAN yönündedir: +1 her zaman ekranın sağına bakar (flip dahil; Hasan ile aynı kural).
- **lookY, headTilt, headTurn, flip, seed, rim:** sözleşmedeki gibi. Göz kırpma, nefes ve hafif baş salınımı `seed` ile faz kaydırmalı ve otomatik.
- **Ek opsiyonel prop'lar (`NerminProps`):**
  - `exprFrom` + `exprMix` (0..1): ifade geçişi. Kaş, göz kapağı ve allık sayısal karışır; kapalı göz ve ağız iki katman olarak opaklıkla karışır (pop yok). 8–16 karelik çapraz geçiş için `crossfade()` ile kullanın.
  - `armsExt: 'clasp'`: eller bel önünde kavuşmuş (sözleşmedeki `Arms` tipi değişmez; `Nermin` bu sayede `React.FC<CharacterProps>` olarak da atanabilir, ayrıca `NerminC` takma adı var).
  - `lean`: üst gövdeye ek eğim (derece, + = baş uzak tarafa). Ayaktaki kontrapostoya eklenir.
  - `shadow`: zemin gölgesi (varsayılan: ayakta/otururken açık).
  - `chair` (varsayılan `true`): `sit` pozundaki tahta sandalye. `false` → sandalyesiz oturur (kanepe; Sezon 1 sahne motoru `NerminOnSofa` ile birlikte `chair={false}` verir, CSS gizleme seçicisi böylece boşa düşer).
- **Çapalar:**
  - `nerminAnchors.head(p)`: baş merkezi (kamera kadrajı için).
  - `nerminAnchors.hands(p)`: `{left, right}` el merkezleri; ekran solu/sağı, flip uygulanmış. `arms="prop"` iken sol (yakın) el gözlük çerçevesindedir. Baş eğimi (`headTilt`) baş çapasına ve yüze giden ellere işlenir.
  - Sözleşme çapaları **durağandır** (kare 0). El sallama gibi hareketli kollara obje bağlamak için `nerminHandsAt(p, frame)` kullanın.
  - Rehber §3 takma adları: `characterHead`, `characterHands`.
- **Kenar ışığı:** `rim={{color:'#9CC8FF', side:'left'}}` ile soğuk/sol ışık verilebilir; cel gölgeler buna göre karşı tarafa geçer.

## Görsel üretim prompt'u (İngilizce)
**Ortak stil cümlesi (tüm kadro):**
> Modern 2D vector animation style, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a subtle gradient, thin warm rim light (#FFD08A) from the upper right, soft rounded bezier shapes, slightly stylised proportions (head to body about 1:5), big expressive eyes with white, iris and highlight, bold eyebrows, deep navy background (#0E1B2C), clean educational explainer look.

**Nermin Teyze:**
> A warm, curious 64-year-old Turkish apartment owner woman, fictional character, soft rounded body, light-medium skin with rosy cheeks and kind smile lines, silver-grey hair pulled back into a neat bun on top of her head with a small plum hairpin, round thin gold glasses with a beaded gold eyeglass chain hanging from the temple tips behind her ears, small pearl stud earrings, plum purple cardigan (#8E4A7A) with two buttons and ribbed hem over a cream blouse with a rounded collar, a soft lilac handkerchief peeking from the cardigan pocket, knee-to-calf dark warm grey A-line skirt, soft pear-shaped figure, comfortable flat burgundy-brown shoes, standing in a 3/4 front view with her hands loosely clasped at the waist, head slightly tilted, a warm open smile showing her upper teeth, big friendly eyes, full body. [ortak stil cümlesi]

Tutarlılık için `2_nermin.png` görselini "image reference" olarak yükleyin. Pozlar için "hands over her mouth in surprise", "adjusting her glasses with one hand", "sitting on a simple wooden chair with hands on her lap", "seen from behind showing the bun, glasses temples over the ears and the chain across the nape" gibi ekler kullanın.
