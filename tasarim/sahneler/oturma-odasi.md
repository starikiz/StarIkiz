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
| **Kolon (pilaster) ve kiriş** | Çatlağın kolon-kiriş birleşimine göre konumu anlatılır | kolon x 1330–1500 (genişlik ≈ kiriş yüksekliği 170 px; sıvalıyken bir ton açık yüz, gölgeli sol dönüş yüzü, duvara düşen yumuşak gölge); kiriş alt kotu y 766 — duvarda hafif sarkık bant + alt yüz çizgisi + 20 px gölge, böylece birleşim sıvalıyken de okunur; birleşim `joint` (1330, 766) |
| **Çatlak** | `crack` prop'u ile çizilir (aşağıda) | çapalar `objects.crack` |
| **Kanepe + dantel** | Nermin'in oturduğu yer | ön yüz x 514–1314, oturak üstü y 1565, sırt üstü y 1329, zemin y 1779 |
| **Yan sehpa: tablet, çay bardağı, abajur** | Tablet insert'e eşleşme kesmesi; abajur akşam ışığı | tablet ekranı (1504, 1421) 78×52, −4° · çay (1602, 1476) · abajur x 1659 |
| **Aile fotoğrafı** | Ev sıcaklığı; yüz yok (üç siluet) | (1516, 900) 110×150 — kolonla perde arasındaki dar duvarda; `wallCutaway` > 0.25'te söner |
| **Pencere + tül + kalorifer** | Gündüz ışık kaynağı, ışık hüzmesi | pencere (1760, 791) 400×540; petek (1786, 1397) 364×245 |
| **Tavan avizesi** | Akşam genel ışığı | (1010, ~300) |

Ön yüzler perspektifle (tek kaçış noktası, ufuk y=1150) çizilmiştir; kanepe ve sehpa duvardan öne çıktıkça hafifçe büyür.

## Çatlak ve sıva kesiti
```tsx
<LivingRoom layer="back" crack={{kind: 'diagonal-structural', progress: p}} wallCutaway={c} />
```
- `kind: 'hairline-plaster'` — **kılcal sıva çatlağı**: dolgu duvarın kolonla ve kirişle birleştiği derzde ince, dalgalı çizgi (+ kiriş altı boyunca yatay kılcal, iki küçük dal). Taşıyıcı olmayan, sık görülen çatlak tipini temsil eder.
- `kind: 'diagonal-structural'` — **diyagonal (X) çatlak**: kolon-kiriş köşesinden sol alta inen kalın ana kol, köşeye yakın kesen karşı köşegen (X), kiriş-dolgu ayrışma çizgisi ve köşede sıva kavlaması.
- `progress` 0..1: çatlak uzunluk boyunca açılır (ana kol önce, dallar ve X sonra).
- Çizim dili (konturlu çizgi değil, yırtık sıva): her çatlak **tek dolu çokgen** — çizgi iki yana w(t) = wMax·sin(πt)^0.6 + 0.6 profiliyle ofsetlenir (iki uç kılcal, ortası geniş; büyüyen uç ayrıca incelir), kenarlar ~9 px'lik tohumlu kırıklarla pürüzlü. Katmanlar: bulanık kirli hale (`shade(wall,0.25)`, ≈%40) → (+1.2,+1.6) kaymış aydınlık alt dudak (`tint(wall,0.4)`) → boşluk (`shade(wall,0.65)`) → geniş kollarda derin çekirdek. Kavlamalar düzensiz oyuk: sol-üst iç kenar koyu, sağ-alt dış kenar ışık alır (ışık sağdan). `progress > 0.8`'de kolon dibinde zemine ve süpürgeliğe dökülmüş sıva kırıntıları (`CrackDebris`).
- `wallCutaway` 0..1: birleşim noktasının çevresinde düzensiz kenarlı sıva açılır (sol yarıçap 600'e kadar, sağ yarıçap 225 ile sınırlı → pencere kornişine/perdeye taşmaz); arkada **kiriş** (beton, kalıp izi), **kolon** (beton, 170 px) ve **tuğla dolgu** (yatay delikli tuğla, yivli yüz, her tuğla tohumlu ±%6 ton ve 1–2 px kayma) görünür. Kontur yok: kiriş altında ve kolonun iki yanında 24 px yumuşak ortam kapanması; sıvanın 12 px kesit yüzü sağ/üst kenarda açık tonla, sol/üst iç kenarda tuğlaya düşen bulanık gölge. Diyagonal çatlakta kesitin içinde çatlak tuğla derzlerini kademeli, dolu ve incelen bir boşluk olarak izler. Etiket yok. Fotoğraf çerçevesi kesit açıldıkça söner (`cutawayObjectFade`).
- Çapalar: `objects.crack.joint` (1330, 766), `diagonal.start/mid/end/cross` (uç: 766, 1298 — Elif'in parmağı burayı gösterir), `hairline.start/mid/end`, `box` (yakın plan dikdörtgeni 740,740 · 620×590).

## Işık kaynakları ve zamanlar
| Zaman | Palet / derecelendirme | Işık |
|---|---|---|
| `day` (ana) | kum rengi duvar `#E3D2B3`, yüksek parlaklık | sağdaki pencereden giren güneş: pencere çevresinde aydınlık + pencerenin solunda 600 px sıcak yansıma (screen), sola-aşağı inen hüzme, halıda iki kanatlı ışık lekesi (screen, kırmızı parlar), toz zerreleri **yalnızca hüzme hacminde**. Duvarda ışık düşüşü **yalnız değerle** (duvarın kendi tonunun koyusu `mix(wall,#000,0.3)`, `shade()` kullanılmaz çünkü maviye kayar): çatlak duvarı vitrin tarafında ≈shade 0.06 → kolona 40 px kala ≈0.015; kolonun 8 px gölge + 9 px ışık şeridi 3 tonlu kenarı verir. Boya dokusu bütün duvar düzlemlerinde (duvar, kolon, kiriş) aynı opaklıkta (%12 + %6). Geniş sıcak yansıma (r 1000, merkez 1450,1120), kartonpiyerden y≈900'e inen üst gölge, köşelerde 80 px yumuşak gölge |
| `evening` | bütün renkler sıcak kahve-beje çarpılır (`#CBA27C`, %12 `#2B1E24`); **bütün sete vinyet** (ön katman, multiply, `#24150D` %0 → %6 (r 0.35) → %60 (r 0.95), merkez abajurun 300 px solu, y 1500) → köşeler, tavan kenarı ve vitrin arkası koyu | abajur `#FFD08A`: duvara yukarı/aşağı ışık + **duvar havuzu** (kolon yüzü ve fotoğraf sıcak alır) + **zemin havuzu** (abajurun altı); avize kapları aşağı baktığı için ışık **aşağı** yumuşak çan (y+60…y+400), tavanda yalnız hafif yansıma; halıda avize havuzu; pencereden radyatöre ve önündeki zemine **soğuk** `#4A5A86` (%14) yayılma → sıcak/soğuk kontrast. Havuzlar `LampPools` ile arka katmanın en sonunda (mobilyanın üstünde, karakterlerin altında). Pencerede alacakaranlık + karşı binalarda yanan pencereler; zerreler abajurun üstünde |
| `morning` / `night` | aynı mantıkla türetilmiş (yedek) | sabah: soğuk-altın gökyüzü; gece: lacivert derecelendirme, abajur açık |

Ana ışık **her iki zamanda da sağdan** gelir (gündüz pencere, akşam abajur) → karakterlerin varsayılan sıcak rim'i (sağdan `#FFD08A`) mekânla tutarlıdır. Önerilen rim: `LIVING_ROOM.light.rim.day` / `.evening`.
Canlılık (kare donmaz): toz zerreleri (tohumlu sinüs), tül ve fon perde hafif salınım, bitki yaprakları, çay buharı, akşam lamba titreşimi, pencerede ağaç. `Math.random`/`Date` yok; `seed` fazı kaydırır, `glow` ışık yoğunluğu, `focus` arka katmanı bulanıklaştırır (alan derinliği).

## Sabitler (`LIVING_ROOM`)
- `size` 2400×2400 · `floorY` 1800 · `characterScale` 0.97 (y=1800'de; 820 px × 0.97 ≈ 795 px, bu derinlikte 1 m ≈ 495 px → Elif ≈ 1.61 m; tavan 2.65 m, vitrin 1.95 m, kanepe sırtı 0.9 m) · `horizonY` 1150 · `ceilingY` 600 · `wallBaseY` 1700
- **Perspektif ölçeği:** `LIVING_ROOM.scaleAt(y)` — zeminde y'de duran karakterin ölçeği (öne gelince büyür). Spot'ların `scale` değeri bununla hesaplanmıştır; elle tahmin etmeyin. **Nermin'in spot'ları ×0.95** (`NERMIN_HEIGHT`) → yaşlı Nermin Elif'ten ≈%5 kısa, iki kişilik çekimlerde kuşak farkı okunur.
- **Durma noktaları (`spots`):**

| Spot | x, y | ölçek | yön | Kullanım |
|---|---|---|---|---|
| `elifWall` | 560, 1820 | 1.0 | sağ | Elif kanepenin sol kolu önünde, `arms="point"` ile çatlağın ucunu gösterir |
| `nerminWall` | 1262, 1806 | 0.93 (×0.95) | sol (`flip`) | Nermin kanepenin sağ kolu önünde ayakta, duvara bakar; kolon yüzü ve tablet açıkta kalır (kesit sahneleri dahil) |
| `nerminWallNear` | 1190, 1812 | 0.939 (×0.95) | sol | Nermin Elif'e yakın (dikey iki kişilik); başı çatlağın altında kalır |
| `nerminSofa` | 1140, 1800 | 0.921 (×0.95) | sol | Kanepenin sağ minderi — `NerminOnSofa` ile (ayaklar kanepe ayaklarının hemen önünde, kalça oturak üstünde) |
| `elifCenter` | 760, 1880 | 1.089 | sağ | Elif odanın ortasında, kanepedeki Nermin'le konuşur |
| `guestWindow` | 1880, 1830 | 1.015 | sol | Ziyaretçi/Hasan pencere önünde, güneş lekesinde |
| `front` | 1100, 1960 | 1.209 | sağ | Halının önü, tek kişilik anlatım |

- **Kadrajlar (`frames`):** `CameraFrame {x, y, zoom}` = set koordinatında kadraj merkezi; **görünen alan = çıktı boyutu / zoom** (16:9 için 1920/zoom × 1080/zoom, 9:16 için 1080/zoom × 1920/zoom). Yardımcılar: `frameRect(f, outW, outH)`, `frameViewBox(f, outW, outH)` → `<svg viewBox>`.
  - dikey: `wide` (980,1200, 0.9) · `twoShotWall` (930,1420, 1.0 → x 390–1470, y 460–2380: tavan ≈140 px, X çatlağın başı ≈%16'da, kolonun 1330–1470 kısmı (birleşim için yeterli), Elif'in sol kenarı ≈85 px içeride (güvenli %6 = 65 px), ayaklar ≈%71'de (altyazı çizgisi %78'in üstünde), yan sehpa tamamen dışarıda, bulanık orta sehpa altyazı bandını doldurur) · `sofa` (1260,1400, 1.6) · `crackClose` (1060,1030, 1.75) · `hairlineClose` (1330,1020, 2.2 — kılcal çatlak kadraj ortasında) · `jointClose` (1300,900, 2.6) · `tabletClose` (4.2)
  - yatay: `wide` (1200,1290, 0.9 → y 690–1890, ayak altı ≈60 px, her yanda ≈130 px kaydırma payı) · `hero` (1200,1285, 0.8 → x 0–2400, y 610–1960: **yalnız sabit kuruluş karesi**, kaydırma payı sıfır; hareketli çekimde `wide`) · `twoShotWall` (1050,1290, 0.95 → x 40–2060, y 722–1858: birleşim ve ayaklar birlikte; bu zoom'da x ≥ 1010 kalmalı) · `sofaTwoShot` (1000,1480, 1.25 → y 1048–1912) · `crackClose` (1050,1010, 2.6) · `hairlineClose` (1200,1010, 2.4) · `jointClose` (1300,860, 4.2) · `tabletClose` (7)
  - kahraman görselleri: 16:9 = `horizontal.hero` (kiriş bandı ve birleşim üstte, ayaklar ≈955 px, halı madalyonu görünür) · 9:16 = `vertical.twoShotWall`. İkisi de belgelenmiş, tekrar üretilebilir kadrajlardır.
- **9:16 güvenli alan (`LIVING_ROOM.safe.vertical`):** çerçeve oranı x 0.06–0.88, y 0.08–0.78 (altta ≈%22 altyazı/açıklama, sağda ≈%12 ikon şeridi). Yüzler, çatlak ve kolon bu iç dikdörtgende tutulur; sayfadaki 9:16 kırpımlarda kesikli mavi çerçeveyle gösterilir.
- `closeups`: insert/yakın plan dikdörtgenleri (`crack`, `joint`, `tablet`, `photo`). `objects`: yukarıdaki tüm obje konumları + `rug` köşeleri, `sunPatch` (zemindeki ışık lekesi), `socket`, `foreground` (ön plan objelerinin alanları; bulanık bitkinin bütün yaprakları x < `elifWall.x` − 260 → Elif'in ayaklarını örtmez).
- **Kiriş:** duvar düzleminde sarkık kiriş (CEIL…`beamBottom` 766), 3 ton: ön yüz `tint(wall,0.04)`, alt yüz şeridi 14 px `shade(wall,0.12)`, alt ön kenarda 3 px `tint 0.2` ışık çizgisi, altında duvara düşen 34 px gölge (`shade 0.18` → 0, %80). Alt yüz kolonun üstünde kesilir; kolon–kiriş köşesinde kısa dikey gölge (col.x0−8, beamBottom−30…+40) → birleşim kahraman zoom'unda (0.8) bile köşe olarak okunur.

## Katman ayrımı (set ↔ karakter)
```tsx
<LivingRoom layer="back" time="day" crack={{kind: 'diagonal-structural', progress: 1}} />
<Elif x={LIVING_ROOM.spots.elifWall.x} y={LIVING_ROOM.spots.elifWall.y} scale={LIVING_ROOM.spots.elifWall.scale} pose="stand" arms="point" />
<NerminOnSofa {...LIVING_ROOM.spots.nerminSofa} flip expr="worried" />
<LivingRoom layer="front" time="day" />
```
- **Set (back):** tavan, duvar (doku, kolon çıkıntısı, kartonpiyer, süpürgelik), çatlak ve sıva kesiti, avize, aile fotoğrafı, pencere/tül/fon perde/nazar boncuğu, petek, priz + şarj kablosu, vitrin, köşe bitkisi, halı, zemindeki güneş lekesi, kanepe (dantel ve kırlentlerle), yan sehpa (abajur, tablet, çay bardağı). Duvara düşen lamba havuzları da arka katmanda (karakterin arkasında kalır).
- **Set (front):** havadaki ışık (hüzme, abajur/avize halesi, toz zerreleri) ve bulanık ön plan: sol altta deve tabanı bitkisi, sağ altta berjer koltuğun kolu, altta orta sehpa kenarı (dantel örtü, cam şekerlik). Yakın planlarda `hideForeground` ile kapatılabilir. Ön plan objeleri yüzleri kapatmaz (y ≥ 1480, kenarlarda).
- **Karakter entegrasyonu:** `LivingRoomGroundShadow({x, y, scale, time})` — karakterden önce çizilir, **multiply**: sıkı temas elipsi (#000, rx 70·ölçek, %50) + bulanık geniş elips (rx 110·ölçek, %34–42); ışık sağdan olduğu için 15·ölçek px sola kayık. Multiply sayesinde açık parkede de koyu lacivert halı bordüründe de okunur. `LivingRoomCharacterGrade({time})` — akşamda karakteri RGB (0.84, 0.75, 0.66) ile çarpan filtre (gündüz etkisiz; `LIVING_ROOM.characterGrade`), rim yine sağdan `LIVING_ROOM.light.rim.evening`. Sayfa ve kahraman görselleri bu ikisini kullanır.
- **Karakter:** kendi zemin gölgesi ve oturma mobilyası. Nermin'in `sit` pozundaki tahta sandalye karakterin parçasıdır; **`NerminOnSofa`** (`time` alır) onu CSS ile gizler; kalçanın arkasında koyu oturak boşluğu, minder ön yüzünde basınç kıvrımları ekler, kanepenin sağ kolunu dış uyluğun önüne yeniden çizer ve karakterin kendi gölgesini kapatır (`shadow={false}`, çift gölge yok). Yalnızca Nermin + `sit`; karakter dosyası değişmez. **Seçici (`NERMIN_CHAIR_SELECTOR`):** `[data-lr-sit] g[filter$="rim)"] > g:has(path[fill="#8C5B3B" i], path[fill=shade(#8C5B3B) i]):not(:has([fill$="gs)"], [fill$="gk)"]))` — sıra/derinlik (nth-child) kullanmaz: yalnızca rim filtresi grubunun doğrudan çocuğu olan, sandalye ahşabı dolgusu içeren ve ten/etek gradyanı içermeyen gruplar gizlenir. Nermin'e sarmalayıcı grup eklenirse bacak/etek/gövde **gizlenmez** (en kötü durumda sandalye görünür). **Doğrulandığı yapı (Nermin.tsx, 2026-11):** `<g filter=url(#…rim)>` → `<Chair part=back/seat/front>` (ilk üç çocuk, ahşap `C.wood #8C5B3B`, `C.woodT`) → `Legs` → `SkirtSit` → üst gövde. Geliştirme sayfası (`SitCheck`) her `[data-lr-sit]` içinde eşleşen ve gizlenen grup sayısını sayar; 3 değilse sayfanın üstüne kırmızı **UYARI** kutusu çizer (şu an yeşil: 3/3). Kalıcı çözüm: karakter sahibinden `NerminProps.chair?: boolean` istenmeli, gelince CSS kaldırılmalı.
- Kanepe ve sehpa arka katmanda olduğu için karakterler her zaman bunların **önünde** durur; spot'lar mobilyaların önüne (y > 1780) konmuştur.

## Malzeme ve detay notları
- **Ön plan (bulanık):** berjer sırtı/kolu ve orta sehpa üstü ışık sağdan gradyanla (sol koyu → sağ açık); dantel örtüler fistolu kenarlı sıcak krem (`#EDE3CF` + alt bantta `shade 0.12`), sehpadaki oval dantel %72 opak, üstünde meyveli cam kâse, yanında ince belli çay bardağı → bulanıkken de nesne olarak okunur (gri blok yok).
- **Kanepe:** sırt minderlerinde düğme/kıvrım yok (yüz gibi okunuyordu); sağ üçte birde yumuşak dikey ışık. Oturak minderleri arasında koyu derz.
- **Halı:** arka kenar gölgede → ön kenar aydınlık gradyan, ≈6 px aralıklı perspektif atkı dokusu, ortası hafif aşınmış, ön kenar boyunca 6 px bulanık temas gölgesi, püsküller 3 lifli hafif yelpaze (arka kenarda kısa ve soluk).
- **Vitrin:** kulplar orta kayıtta (camın üstünde değil), camlarda hafif soğuk ton, raf bölmelerinin üstünde iç gölge.
- **Petek:** solda gölge / sağda ışık gradyanı, denizlik altında ortam kapanması, duvara düşen yumuşak gölge; tülden parlak görünmez.

## Görsel üretim (İngilizce)
**Style sentence (shared with characters):**
> Modern 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a subtle gradient, soft rounded shapes, warm key light from the right, gentle atmosphere (light beam, floating dust motes, soft floor shadows), clean educational explainer look, deep navy series background #0E1B2C outside the frame.

**Prompt — Living room (day):**
> A warm, lived-in Turkish apartment living room seen straight-on (one-point perspective, eye level about 1.3 m). Centre-left: a large plain sand-beige plastered wall above a petrol-teal three-seat sofa with white crocheted lace doilies on the backrest and armrests, a mustard kilim cushion and a terracotta cushion; a fine diagonal crack runs from the upper corner where a slightly protruding concrete column meets the ceiling beam down toward the sofa. Left: a walnut glass-front display cabinet with blue-rimmed plates and cups, lace runner and a blue vase of dried flowers on top. Right of the column: a small framed family photo with abstract silhouettes (no faces), a walnut side table with a lace mat, a ceramic table lamp with a fabric shade, a tablet on a folding stand showing a generic news layout, and a thin tulip-shaped Turkish tea glass of red tea on a saucer with a wisp of steam. Far right: a white PVC window with sheer white tulle with lace hem, ochre side drapes on a brass rod, a red geranium on the marble sill, a white panel radiator under the window, a small blue evil-eye bead hanging on the drape, a rubber plant in a terracotta pot in the corner. Warm oak parquet, a red, navy and cream kilim rug with a stepped diamond medallion. Sunlight from the window casts a soft beam with dust motes and a bright two-pane patch on the floor. Blurred foreground: monstera leaves bottom-left, the arm of a teal armchair with a doily bottom-right, the edge of a coffee table at the bottom. No people, no text, no logos. [style sentence]

**Evening variant:** add “evening: the room graded to warm coffee-beige, the table lamp and a small brass ceiling chandelier glowing #FFD08A with soft pools of light on the wall and ceiling, corners in deep warm shadow, dusk sky with lit windows in the opposite apartment blocks behind the tulle”.
**Crack variants:** “a fine hairline plaster crack along the joint between the infill wall and the column/beam” · “a wide X-shaped diagonal shear crack starting at the column-beam corner with small plaster spalls” · “a cutaway where the plaster is broken away around the joint, revealing the concrete beam and column and the red hollow-brick infill behind it”.

Tutarlılık için `5_oturma-odasi.png` görselini "image reference" olarak yükleyin; karakterleri eklerken `../karakter_gorselleri/` görsellerini de referans verin.
