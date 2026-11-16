# Oturma odası (Nermin Teyze'nin evi)

![Oturma odası](../sahne_gorselleri/5_oturma-odasi.png)

- Dikey (9:16): `../sahne_gorselleri/5_oturma-odasi_dikey.png`
- Geliştirme sayfası: `../sahne_gorselleri/5_oturma-odasi_sayfa.png` (zamanlar, katmanlar, karakterler yerinde, kadrajlar, sıva kesiti, kırpımlar)
- Kod: `egitici-animasyonlar/src/sets/LivingRoom.tsx` (+ `src/sets/oturma-odasi/` parçaları) · Sayfa: `src/dev/sets/LivingRoomSheet.tsx` · Giriş: `src/dev/sets/oturma-odasi-entry.tsx`

## Amaç ve duygu
Duvar çatlağı bölümünün mekânı. İzleyicinin kendi evi gibi tanıdık, sıcak ve güvenli bir salon: dantelli kanepe, tabaklı vitrin, ince belli çay bardağı, tül perde. Bu sıcaklığın ortasında duvardaki çatlak **tek rahatsız edici öğe** olarak öne çıkar; Elif'in açıklamasıyla endişe yerini bilgiye bırakır. Renkler ev sıcaklığı taşır (kum rengi duvar, ceviz, kırmızı kilim, petrol yeşili kanepe); korku tonu yok.

## Kritik objeler (hikâye için)
| Obje | Neden | Konum (set koordinatı, 2400×2400) |
|---|---|---|
| **Düz duvar alanı (dolgu duvar)** | Çatlak burada; kanepenin üstünde, boş ve okunur | `objects.wall` x 440–1330, y 600–1654; boş alan `plainArea` 470,640 · 850×689 |
| **Kolon (pilaster) ve kiriş** | Çatlağın kolon-kiriş birleşimine göre konumu anlatılır | kolon x 1330–1455; kiriş alt kotu y 770 (sıvanın arkasında); birleşim `joint` (1330, 770) |
| **Çatlak** | `crack` prop'u ile çizilir (aşağıda) | çapalar `objects.crack` |
| **Kanepe + dantel** | Nermin'in oturduğu yer | ön yüz x 514–1314, oturak üstü y 1565, sırt üstü y 1329, zemin y 1779 |
| **Yan sehpa: tablet, çay bardağı, abajur** | Tablet insert'e eşleşme kesmesi; abajur akşam ışığı | tablet ekranı (1504, 1421) 78×52, −4° · çay (1602, 1476) · abajur x 1659 |
| **Aile fotoğrafı** | Ev sıcaklığı; yüz yok (üç siluet) | (1478, 890) 140×190 |
| **Pencere + tül + kalorifer** | Gündüz ışık kaynağı, ışık hüzmesi | pencere (1760, 791) 400×540; petek (1786, 1397) 364×245 |
| **Tavan avizesi** | Akşam genel ışığı | (1010, ~300) |

Ön yüzler perspektifle (tek kaçış noktası, ufuk y=1150) çizilmiştir; kanepe ve sehpa duvardan öne çıktıkça hafifçe büyür.

## Çatlak ve sıva kesiti
```tsx
<LivingRoom layer="back" crack={{kind: 'diagonal-structural', progress: p}} wallCutaway={c} />
```
- `kind: 'hairline-plaster'` — **kılcal sıva çatlağı**: dolgu duvarın kolonla ve kirişle birleştiği derzde ince, dalgalı çizgi (+ kiriş altı boyunca yatay kılcal, iki küçük dal). Taşıyıcı olmayan, sık görülen çatlak tipini temsil eder.
- `kind: 'diagonal-structural'` — **diyagonal (X) çatlak**: kolon-kiriş köşesinden sol alta inen kalın ana kol, köşeye yakın kesen karşı köşegen (X), kiriş-dolgu ayrışma çizgisi ve köşede sıva kavlaması.
- `progress` 0..1: çatlak uzunluk boyunca açılır (ana kol önce, dallar ve X sonra). Kalınlık uçlara doğru incelir; koyu çekirdek + ışık alan alt dudak + kirli hale.
- `wallCutaway` 0..1: birleşim noktasının çevresinde düzensiz kenarlı sıva açılır; arkada **kiriş** (beton, kalıp izi), **kolon** (beton) ve **tuğla dolgu** (yatay delikli tuğla, harç derzleri) görünür; dolgu ile çerçeve arasındaki derz koyu çizgiyle ayrılır. Diyagonal çatlakta kesitin içinde çatlak tuğla derzlerini kademeli izler. Etiket yok.
- Çapalar: `objects.crack.joint` (1330, 770), `diagonal.start/mid/end/cross` (uç: 766, 1298 — Elif'in parmağı burayı gösterir), `hairline.start/mid/end`, `box` (yakın plan dikdörtgeni 740,740 · 620×590).

## Işık kaynakları ve zamanlar
| Zaman | Palet / derecelendirme | Işık |
|---|---|---|
| `day` (ana) | kum rengi duvar `#E3D2B3`, yüksek parlaklık | sağdaki pencereden giren güneş: pencere çevresinde aydınlık, sola-aşağı inen hüzme, halıda iki kanatlı ışık lekesi (orta kayıt gölgeli), hüzmede toz zerreleri |
| `evening` | bütün renkler sıcak kahve-beje çarpılır (`#C29A78`), köşeler koyu | abajur `#FFD08A` (sağda, sehpada) duvara yukarı/aşağı ışık havuzu; tavan avizesi; pencerede alacakaranlık + karşı binalarda yanan pencereler; zerreler abajurun çevresinde |
| `morning` / `night` | aynı mantıkla türetilmiş (yedek) | sabah: soğuk-altın gökyüzü; gece: lacivert derecelendirme, abajur açık |

Ana ışık **her iki zamanda da sağdan** gelir (gündüz pencere, akşam abajur) → karakterlerin varsayılan sıcak rim'i (sağdan `#FFD08A`) mekânla tutarlıdır. Önerilen rim: `LIVING_ROOM.light.rim.day` / `.evening`.
Canlılık (kare donmaz): toz zerreleri (tohumlu sinüs), tül ve fon perde hafif salınım, bitki yaprakları, çay buharı, akşam lamba titreşimi, pencerede ağaç. `Math.random`/`Date` yok; `seed` fazı kaydırır, `glow` ışık yoğunluğu, `focus` arka katmanı bulanıklaştırır (alan derinliği).

## Sabitler (`LIVING_ROOM`)
- `size` 2400×2400 · `floorY` 1800 · `characterScale` 0.92 (y=1800'de) · `horizonY` 1150 · `ceilingY` 600 · `wallBaseY` 1700
- **Perspektif ölçeği:** `LIVING_ROOM.scaleAt(y)` — zeminde y'de duran karakterin ölçeği (öne gelince büyür). Spot'ların `scale` değeri bununla hesaplanmıştır; elle tahmin etmeyin.
- **Durma noktaları (`spots`):**

| Spot | x, y | ölçek | yön | Kullanım |
|---|---|---|---|---|
| `elifWall` | 560, 1820 | 0.948 | sağ | Elif kanepenin sol kolu önünde, `arms="point"` ile çatlağın ucunu gösterir |
| `nerminWall` | 1400, 1806 | 0.928 | sol (`flip`) | Nermin kolonun önünde ayakta, duvara bakar (geniş 16:9) |
| `nerminWallNear` | 1190, 1812 | 0.937 | sol | Nermin Elif'e yakın (dikey iki kişilik); başı çatlağın altında kalır |
| `nerminSofa` | 1128, 1830 | 0.962 | sol | Kanepenin sağ minderi — `NerminOnSofa` ile |
| `elifCenter` | 760, 1880 | 1.033 | sağ | Elif odanın ortasında, kanepedeki Nermin'le konuşur |
| `guestWindow` | 1880, 1830 | 0.962 | sol | Ziyaretçi/Hasan pencere önünde, güneş lekesinde |
| `front` | 1100, 1960 | 1.146 | sağ | Halının önü, tek kişilik anlatım |

- **Kadrajlar (`frames`):** `CameraFrame {x, y, zoom}` = set koordinatında kadraj merkezi; **görünen alan = çıktı boyutu / zoom** (16:9 için 1920/zoom × 1080/zoom, 9:16 için 1080/zoom × 1920/zoom). Yardımcılar: `frameRect(f, outW, outH)`, `frameViewBox(f, outW, outH)` → `<svg viewBox>`.
  - dikey: `wide` (980,1200, 0.9) · `twoShotWall` (880,1290, 1.15) · `sofa` (1260,1400, 1.6) · `crackClose` (1060,1030, 1.75) · `hairlineClose` (1250,1020, 2.2) · `jointClose` (1270,860, 3) · `tabletClose` (4.2)
  - yatay: `wide` (1200,1180, 0.84) · `twoShotWall` (990,1250, 1.12) · `sofaTwoShot` (1000,1420, 1.35) · `crackClose` (1050,1010, 2.6) · `hairlineClose` (1200,1010, 2.4) · `jointClose` (1250,840, 4.5) · `tabletClose` (7)
- `closeups`: insert/yakın plan dikdörtgenleri (`crack`, `joint`, `tablet`, `photo`). `objects`: yukarıdaki tüm obje konumları + `rug` köşeleri, `sunPatch` (zemindeki ışık lekesi), `socket`.

## Katman ayrımı (set ↔ karakter)
```tsx
<LivingRoom layer="back" time="day" crack={{kind: 'diagonal-structural', progress: 1}} />
<Elif x={LIVING_ROOM.spots.elifWall.x} y={LIVING_ROOM.spots.elifWall.y} scale={LIVING_ROOM.spots.elifWall.scale} pose="stand" arms="point" />
<NerminOnSofa {...LIVING_ROOM.spots.nerminSofa} flip expr="worried" />
<LivingRoom layer="front" time="day" />
```
- **Set (back):** tavan, duvar (doku, kolon çıkıntısı, kartonpiyer, süpürgelik), çatlak ve sıva kesiti, avize, aile fotoğrafı, pencere/tül/fon perde/nazar boncuğu, petek, priz + şarj kablosu, vitrin, köşe bitkisi, halı, zemindeki güneş lekesi, kanepe (dantel ve kırlentlerle), yan sehpa (abajur, tablet, çay bardağı). Duvara düşen lamba havuzları da arka katmanda (karakterin arkasında kalır).
- **Set (front):** havadaki ışık (hüzme, abajur/avize halesi, toz zerreleri) ve bulanık ön plan: sol altta deve tabanı bitkisi, sağ altta berjer koltuğun kolu, altta orta sehpa kenarı (dantel örtü, cam şekerlik). Yakın planlarda `hideForeground` ile kapatılabilir. Ön plan objeleri yüzleri kapatmaz (y ≥ 1480, kenarlarda).
- **Karakter:** kendi zemin gölgesi ve oturma mobilyası. Nermin'in `sit` pozundaki tahta sandalye karakterin parçasıdır; **`NerminOnSofa`** onu CSS ile gizler ve minderde çöküntü gölgesi ekler (yalnızca Nermin + `sit`; karakter dosyası değişmez, iç yapı değişirse sandalye geri görünür).
- Kanepe ve sehpa arka katmanda olduğu için karakterler her zaman bunların **önünde** durur; spot'lar mobilyaların önüne (y > 1780) konmuştur.

## Görsel üretim (İngilizce)
**Style sentence (shared with characters):**
> Modern 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a subtle gradient, soft rounded shapes, warm key light from the right, gentle atmosphere (light beam, floating dust motes, soft floor shadows), clean educational explainer look, deep navy series background #0E1B2C outside the frame.

**Prompt — Living room (day):**
> A warm, lived-in Turkish apartment living room seen straight-on (one-point perspective, eye level about 1.3 m). Centre-left: a large plain sand-beige plastered wall above a petrol-teal three-seat sofa with white crocheted lace doilies on the backrest and armrests, a mustard kilim cushion and a terracotta cushion; a fine diagonal crack runs from the upper corner where a slightly protruding concrete column meets the ceiling beam down toward the sofa. Left: a walnut glass-front display cabinet with blue-rimmed plates and cups, lace runner and a blue vase of dried flowers on top. Right of the column: a small framed family photo with abstract silhouettes (no faces), a walnut side table with a lace mat, a ceramic table lamp with a fabric shade, a tablet on a folding stand showing a generic news layout, and a thin tulip-shaped Turkish tea glass of red tea on a saucer with a wisp of steam. Far right: a white PVC window with sheer white tulle with lace hem, ochre side drapes on a brass rod, a red geranium on the marble sill, a white panel radiator under the window, a small blue evil-eye bead hanging on the drape, a rubber plant in a terracotta pot in the corner. Warm oak parquet, a red, navy and cream kilim rug with a stepped diamond medallion. Sunlight from the window casts a soft beam with dust motes and a bright two-pane patch on the floor. Blurred foreground: monstera leaves bottom-left, the arm of a teal armchair with a doily bottom-right, the edge of a coffee table at the bottom. No people, no text, no logos. [style sentence]

**Evening variant:** add “evening: the room graded to warm coffee-beige, the table lamp and a small brass ceiling chandelier glowing #FFD08A with soft pools of light on the wall and ceiling, corners in deep warm shadow, dusk sky with lit windows in the opposite apartment blocks behind the tulle”.
**Crack variants:** “a fine hairline plaster crack along the joint between the infill wall and the column/beam” · “a wide X-shaped diagonal shear crack starting at the column-beam corner with small plaster spalls” · “a cutaway where the plaster is broken away around the joint, revealing the concrete beam and column and the red hollow-brick infill behind it”.

Tutarlılık için `5_oturma-odasi.png` görselini "image reference" olarak yükleyin; karakterleri eklerken `../karakter_gorselleri/` görsellerini de referans verin.
