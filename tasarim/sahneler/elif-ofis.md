# Elif'in Ofisi — Mekân (Set)

![Elif'in ofisi, gündüz](../sahne_gorselleri/3_elif-ofis.png)

- Geliştirme sayfası: `../sahne_gorselleri/3_elif-ofis_sayfa.png` (zamanlar, katmanlar, karakterler yerlerinde, kadrajlar)
- Dikey (9:16) kahraman kare: `../sahne_gorselleri/3_elif-ofis_dikey.png`
- Kod: `egitici-animasyonlar/src/sets/Office.tsx` (+ `src/sets/elif-ofis/look.ts`, `objects.tsx`, `City.tsx`)
- Sayfa: `src/dev/sets/OfficeSheet.tsx` · Giriş: `src/dev/sets/elif-ofis-entry.tsx`

## Amaç ve duygu
Serinin "cevap" mekânı. Nermin Teyze ya da Hasan Bey soruyu getirir, Elif tahtada sade bir çizimle açıklar. Mekân **güven, düzen ve sıcaklık** vermeli. Burası iş bilen bir mühendisin aydınlık ofisi; soğuk bir laboratuvar değil. Güneşli pencere, bitki ve sıcak ahşap "korkma, anlaşılır bir konu" duygusunu taşır. Pencereden görünen vinç ve apartmanlar kentsel dönüşümü hatırlatır.

## Kritik objeler (hikâye için)
| Obje | Görevi | Konum (set px) |
|---|---|---|
| **Duvar ekranı / akıllı tahta** | Anlatım yüzeyi. Diyagram, madde listesi ve çizimler buraya çizilir (`board` prop'u) | iç alan `x 790, y 610, 820×500` (çerçeve 22 px) |
| **Karot numunesi** (ahşap ayak üstünde beton silindir) | "Karot testi" bölümleri için | alt raf, taban `(445, 867)` |
| **Donatı tarayıcı** (el tipi, ekranında hiperbol izleri) | "Donatı tespiti" bölümleri için | alt raf, taban `(560, 867)` |
| **Beyaz baret** (turuncu reflektör bantlı) | Saha / denetim | alt raf, taban `(312, 867)` |
| Rulo paftalar | Proje ve çizim | masada `(2162, 1353)`, sepette `(810, 1520)` |
| Laptop (önden; ekranında genel kesit + çubuk grafik, marka yok) | Rapor / hesap | masada `(1976, 1332)` |
| Mimar lambası | Sıcak ışık kaynağı | taban `(2253, 1326)` |
| Pencere + şehir | Kentsel dönüşüm (vinç, 5-6 katlı apartmanlar, tepeler) | `x 1940, y 520, 360×680` |
| Mantar pano, duvar saati (10:10, saniye ibresi her 30 karede bir tık), klima, çerçeveli bina görünüşü, keman yapraklı incir | Gerçekçi ama sade detay | `OFFICE.pinboard`, `OFFICE.clock`, `OFFICE.plant` |

Tahtadaki ve objelerdeki yazılar generic'tir. Marka, logo ya da okunur adres yok. Sette sabit Türkçe yazı bulunmaz; yazıyı sahne `board` içinde verir.

## Işık kaynakları
1. **Ana ışık: pencere (sağ arka, güneş).** Zemine sola-öne kayan iki cam lekesi düşer, havada yumuşak hüzmeler ve toz zerreleri görünür, pencere çevresindeki duvar ısınır. Karakterlerin varsayılan sağ üst sıcak rim'i (`#FFD08A`) bu yönle tutarlıdır.
2. **Masa lambası (sıcak).** Masada ışık havuzu ve koni oluşturur. Akşam ve gece güçlenir.
3. **Lineer tavan armatürü.** Gündüz neredeyse kapalıdır, akşam ve gece yanar.
4. **Ekranlar** (tahta, laptop, tarayıcı) ışık yayar ve ortam derecelendirmesinden geçmez. Gece bile okunur kalırlar, tahtanın çevresinde soğuk bir hale oluşur.
- Gölge yönü her objede sola-aşağıdır (raf altı, tahta, denizlik, masa altı, saksı). Her yüzeyde 3 ton var: sol kenar `shade`, sağ kenar `tint`.

## Zamanlar (`time`)
| Zaman | Kullanım | Not |
|---|---|---|
| **day** (ana) | Bütün anlatım sahneleri | Yüksek parlaklık, sıcak dolgu, güneş hüzmesi |
| morning | İsteğe bağlı | Hafif altın ton, hüzme biraz daha güçlü |
| evening | İsteğe bağlı | `#B9946E` mantığı, lamba ve armatür yanar, şehirde ışıklar yanar |
| night | İsteğe bağlı | `#141A2E/#232B47` gölgeler, ekran mavisi, sıcak lamba |

Akşam ve gecede ön katman, karakterleri de sahne tonuna çeken hafif bir *multiply* katmanı ekler (`ambient={false}` ile kapatılır). Zamana uygun kenar ışığı: `OFFICE.rim[time]`.

## Kullanım
```tsx
import {OFFICE, Office, officeViewBox} from '../sets/Office';
const S = OFFICE.spots, cs = OFFICE.characterScale; // 0.85 → ayakta ≈ 697 px
<svg viewBox={officeViewBox(OFFICE.frames.horizontal.wide, 'horizontal')}>   {/* 9:16 için 'vertical' */}
  <Office layer="back" time="day" board={<MyDiagram />} />                  {/* board: YEREL koordinat 0..820 × 0..500 */}
  <Nermin {...S.visitorChair} scale={cs} pose="sit" lookX={0.7} lookY={-0.45} rim={OFFICE.rim.day} />
  <Elif x={S.elifBoard.x} y={S.elifBoard.y} scale={cs} pose="stand" arms="point" flip rim={OFFICE.rim.day} />
  <Stari {...S.stariShelf} pose="sit" scale={S.stariShelf.scale} />
  <Office layer="front" time="day" />
</svg>
```
- **Ek opsiyonel prop'lar** (`OfficeProps`, sözleşmeye ek): `board?: ReactNode` (tahtanın içine kırpılarak çizilir), `boardTone?: 'light' | 'dark'` (beyaz tahta / lacivert ekran; renkler `OFFICE.board.surface/ink`), `ambient?: boolean`.
- `focus` (0..1) arka katmanı bulanıklaştırır (alan derinliği). `glow` lamba, güneş ve armatürü ölçekler. `seed` toz, yaprak ve saat fazını kaydırır. `width/height` seti ölçekler (sabitler 2400×2400 içindir).
- **Tahta güvenli alanı:** `OFFICE.board.safe = {x 36, y 32, w 650, h 436}` (yerel). Elif `elifBoard` noktasında işaret ederken eli sağdaki ~130 px'e girer.
- **Canlılık** (kare hiçbir zaman donmaz): toz zerreleri (tohumlu sinüs), incir ve ön plan yaprakları salınır, saniye ibresi ilerler, kupa buharı kıvrılır, tarayıcı ekranı nabız atar, laptop imleci yanıp söner, lamba çok hafif titrer, bulutlar kayar.

### Sabitler (`OFFICE`)
- `size 2400×2400`, `bleed 220` (her yönde taşkın çizim), `floorY 1650`, `wallBaseY 1500`, `vanishingPoint (1200, 1040)` (göz hizası), `characterScale 0.85`.
- **Durma noktaları (`spots`):**

| Ad | x, y | Kim / nasıl |
|---|---|---|
| `elifBoard` | 1770, 1650 | Elif tahtanın sağında: `arms="point" flip` (tahtaya döner) |
| `center` | 1230, 1700 | Tahtanın önü (tahtayı kapatır; tahta boşken) |
| `elifDesk` | 2080, 1660 | Pencere ve masa yanı |
| `visitorChair` | 530, 1690 | Nermin ya da Hasan `pose="sit"`, sağa bakar. Sandalye karaktere aittir, zemin boştur |
| `visitorStand` | 290, 1640 | Ayaktaki ziyaretçi (rafın altı, bitkinin önü) |
| `stariShelf` | 668, 867 · scale 0.3 | Stari alt rafta `pose="sit"`. Rafın ön dudağı ön katmanda olduğu için "içine" oturur |
| `stariSill` | 2190, 1206 · scale 0.3 | Stari pencere denizliğinde |

- **Kadrajlar (`frames`):** `CameraFrame = (x, y, zoom)`. Görünen alan dikeyde `1080/zoom × 1920/zoom`, yatayda `1920/zoom × 1080/zoom` boyutundadır. `officeViewBox(frame, 'vertical' | 'horizontal')` bunu viewBox'a çevirir.
  - Dikey: `wide (1250,1150,0.82)`, `medium (1300,1180,0.86)` = Elif + tahta (alt ve üstte altyazı payı), `board (1200,880,1.2)`, `elif (1700,1200,1.5)`, `visitor (520,1250,1.2)`, `shelf (480,790,2.1)`, `desk (2120,1200,1.5)`.
  - Yatay: `wide (1190,1100,0.86)` = kahraman kare, `medium (1200,1030,1.0)` = iki kişi + tahta, `board (1290,900,1.45)`, `visitor (640,1240,1.6)`, `shelf (480,800,2.4)`, `desk (2110,1230,1.9)`.
- Diğer çapalar: `board`, `window`, `shelf`, `hardHat`, `coreSample`, `rebarScanner`, `desk`, `laptop`, `lamp`, `blueprintsDesk`, `blueprintBasket`, `plant`, `clock`, `pinboard`.
- Objeler ayrı bileşenlerdir ve yakın plan insert'lerinde tek başına kullanılabilir (`src/sets/elif-ofis/objects.tsx`; çapa = taban ortası): `CoreSample`, `RebarScanner`, `HardHat`, `Laptop`, `DeskLamp`, `BlueprintRoll`, `StandingRoll`, `Mug`, `WallClock`, `Binder`, `FigPlant`, `WallAC`. Hepsi `g = makeGrade(time)` ister.

## Katman ayrımı (mekân ve karakter sınırı)
- **Arka (`layer="back"`):** tavan, duvar, lambri, süpürgelik, parke, halı, güneş lekeleri, pencere ve şehir, klima, saat, pano, tablo, armatür, raflar ve objeleri, tahta ve içeriği, kablo kanalı, priz, pafta sepeti, incir, masa ve masa üstü, lamba ışık havuzu.
- **Ön (`layer="front"`):** alt rafın ön dudağı (Stari için), güneş hüzmeleri ve toz, bulanık ön plan (sol altta yakın bir bitkinin yaprakları, sağ altta deve tabanı yaprakları, dikey kadrajların altında toplantı masası kenarı ile kupa ve paftalar), akşam/gece ortam katmanı, ışık parlamaları.
- **Karaktere ait olanlar:** ziyaretçi sandalyesi (`sit` pozu), Elif'in tableti, Hasan'ın klasörü, zemin gölgeleri. Mekânda ziyaretçi sandalyesi ya da masa sandalyesi **yoktur**.

## Bilinen zayıflıklar
- Arka duvar düzlemi karakterlere göre biraz büyük ölçeklidir: tahta ≈ 2,8 m, tavan ≈ 4 m. Bu, tahtanın 9:16'da okunması için bilinçli bir hiledir.
- 9:16'da Elif ile tahta yan yana zor sığar. `vertical.medium` iki tarafta da ~40–90 px pay bırakır, ziyaretçi bu kadraja girmez. Dikeyde ziyaretçi için `vertical.visitor`'a kesin.
- Tek (ön) kamera açısı vardır. Ters açı (Elif'in arkasından ziyaretçiye) arka planı çizilmedi.
- Laptop masanın pencere tarafında ama ekranı kameraya dönük (okunurluk için hile).

---

## Görsel üretim promptu (Midjourney vb.)
**Ortak stil cümlesi:**
> Modern flat 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a very subtle gradient, soft rounded shapes, warm sunlight from the upper right, gentle light beams and floating dust, soft floor shadows, three depth planes with a blurred foreground, clean educational explainer series look, no text, no logos.

**Elif'in ofisi (gündüz):**
> Bright, tidy engineering office of a friendly female civil engineer, straight-on eye-level one-point perspective. Centre of the back wall: a large wall-mounted interactive whiteboard screen with a slim graphite bezel and a marker tray, its surface clean and light. Left: two floating oak shelves, the upper with colourful binders (teal, orange, lilac, lime, navy) and a stack of books, the lower with a white engineer's hard hat with an orange reflective band, a grey concrete core sample cylinder with visible aggregate on a small wooden stand, and a handheld rebar scanner with a small green screen; a tall fiddle-leaf fig in a white pot beside them and a grey bin of rolled blueprints on the floor. Right: a cork pinboard with pinned drawings and sticky notes, a wall clock showing ten past ten, a white split air conditioner, and a recessed aluminium window with a half-lowered cream roller blind, a marble sill with a small succulent, and a view of a sunny city with five- and six-storey apartment blocks, hills and a yellow construction crane. Under the window an oak desk with a laptop showing a generic building section and bar chart, a lime coffee mug with steam, rolled blueprints and a teal architect's desk lamp. Warm beige plaster walls above dusty-blue wainscot panels with white rails and skirting, warm oak plank floor, a muted teal rug with a cream border. Sunlight from the window casts soft patches on the floor and visible light shafts with dust motes; blurred big leaves in the bottom corners as foreground. Calm, trustworthy, warm mood. Empty of people.

Tutarlılık için `3_elif-ofis.png` dosyasını "image reference" (stil referansı) olarak yükleyin.

## Yeniden üretmek
```bash
cd egitici-animasyonlar
npx remotion still src/dev/sets/elif-ofis-entry.tsx OfficeSheet ../tasarim/sahne_gorselleri/3_elif-ofis_sayfa.png --frame=20 --scale=0.5
npx remotion still src/dev/sets/elif-ofis-entry.tsx OfficeHero ../tasarim/sahne_gorselleri/3_elif-ofis.png --frame=20 --scale=1
npx remotion still src/dev/sets/elif-ofis-entry.tsx OfficeHero9x16 ../tasarim/sahne_gorselleri/3_elif-ofis_dikey.png --frame=20 --scale=1
# QC: diğer zamanlar → --props='{"time":"night"}' (OfficeHero)
```
