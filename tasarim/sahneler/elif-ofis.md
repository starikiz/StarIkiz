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
| **Duvar ekranı / akıllı tahta** | Anlatım yüzeyi. Diyagram, madde listesi ve çizimler buraya çizilir (`board` prop'u) | iç alan `x 790, y 650, 820×500` (çerçeve 22 px, üstte açık gri ışık kenarı) |
| **Karot numunesi** (ahşap ayak üstünde beton silindir) | "Karot testi" bölümleri için | alt raf, taban `(445, 867)` |
| **Donatı tarayıcı** (sarı gövde, koyu kauçuk tampon, açılı tabanca kabzası, düz sensör tabanı + küçük makaralar, koyu çerçeveli ekranda yeşil hiperbol izleri) | "Donatı tespiti" bölümleri için | alt raf, taban `(548, 867)` |
| **Beyaz baret** (turuncu reflektör bantlı) | Saha / denetim | alt raf, taban `(312, 867)` |
| Rulo paftalar | Proje ve çizim | masanın sol ucunda (`OFFICE.blueprintsDesk`), sepette `(810, 1520)` |
| Laptop (önden; ekranında genel kesit + çubuk grafik, marka yok; `deskInFront` ile arkadan, logosuz kapak) | Rapor / hesap | masada `OFFICE.laptop` ≈ `(2159, 1300)`; `elifDesk` noktasındaki Elif'in sağında açık kalır |
| Mimar lambası (her zaman yanan sıcak ampul) | Sıcak ışık kaynağı | taban `OFFICE.lamp` ≈ `(2288, 1286)` |
| Pencere + şehir | Kentsel dönüşüm (vinç, 5-6 katlı apartmanlar, tepeler) | `x 1940, y 520, 360×680` |
| Mantar pano, duvar saati (10:10, saniye ibresi her 30 karede bir tık; panonun üstünde), klima (pencerenin sağ üstünde, kadraj dışı), çerçeveli bina görünüşü (üst rafın üstünde, 16:9 kahraman karenin bilinçli olarak dışında), keman yapraklı incir, tahtanın sol alt köşesinden duvar prizine kısa kablo | Gerçekçi ama sade detay | `OFFICE.pinboard (1672,700)`, `OFFICE.clock (1782,580)`, `OFFICE.plant` |

Tahtadaki ve objelerdeki yazılar generic'tir. Marka, logo ya da okunur adres yok. Sette sabit Türkçe yazı bulunmaz; yazıyı sahne `board` içinde verir.

## Işık kaynakları
1. **Ana ışık: pencere (sağ arka, güneş).** Zemine sola-öne kayan iki altın (`#FFD9A0` karışımlı) cam lekesi düşer: yumuşak düşüş + keskin sıcak çekirdek (ön kenar `y 1960`, halının sağ kenarına taşar). Havada *screen* karışımlı hüzmeler vardır: camın önünde zayıf (şehir okunur), denizlik altında en yoğun (`0.1 → 0.85 → 0.4 → 0`), içlerinde daha parlak çekirdek şeritleri. 40 toz zerresi (r 3–6, opaklık 0.6–0.9; her dördünden biri fark edilir hızda süzülür) hüzmelerin içinde süzülür. Pencere çevresindeki duvar ve pencere altındaki lambri ısınır. Ön katmanda soldan hafif bir *multiply* kararma (`x 1600 → -200`, gündüz %16) pencere tarafının anahtar ışık olduğunu okutur. Karakterlerin varsayılan sağ üst sıcak rim'i (`#FFD08A`) bu yönle tutarlıdır.
2. **Masa lambası (sıcak).** Ampul her zaman yanar (40 px parıltı). Masada ışık havuzu ve koni, arkadaki duvarda sıcak yıkama vardır. Akşam ve gece hepsi güçlenir (masa havuzu rx 350, `#FFC98A`). Çekmeceli dolap 3 tonludur (gölgede sol yan, sağa doğru aydınlanan ön yüz, sağ ışık kenarı), tabla altında koyu girinti, çekmece ara çizgileri ve gölgeli kulplar vardır; ayak ve dolabın zemine düşen temas gölgeleri sola kayıktır.
3. **Lineer tavan armatürü** (`y 258`). Gündüz neredeyse kapalıdır. Akşam ve gece yanar: aşağı doğru koni ve zeminde/halıda sıcak bir havuz (`#FFE2B0`) bırakır.
4. **Ekranlar** (tahta, laptop, tarayıcı) ışık yayar ve ortam derecelendirmesinden geçmez. Gece bile okunur kalırlar. Tahtanın çevresinde soğuk bir hale, önündeki zeminde camgöbeği bir yansıma oluşur.
- Gölge yönü her objede sola-aşağıdır (raf altı, tahta, denizlik, masa altı, saksı). Karakterler için `occupied` prop'u dolu noktalara sola kayık (≈ 40·scale px), yumuşak ek bir temas gölgesi düşürür. Her yüzeyde 3 ton var: sol kenar `shade`, sağ kenar `tint`. Lambri panelleri dolgu + üst/sol iç gölge + alt/sağ ışık kenarıyla çizilir. Üst duvarda sıva lekeleri, dikey rulo izleri ve tavana/yanlara doğru %8–10'luk oda vinyeti vardır.
- **Akşam/gece renk kurgusu:** gece ortamı mordan uzak, koyu mavi-camgöbeğidir (çarpan `[0.30, 0.40, 0.56]`, ön katman *multiply* `#C0D0E4`; akşam `#EFDCC9`). Üstüne sıcak (`#FFC98A`) cepler eklenir: masada geniş lamba havuzu (rx 350), zemine taşan havuz, arkadaki duvarda ve pencere sövesinde sıcak yıkama, armatür havuzu. Tahta yüzeyi içerikle birlikte gece `#C4CCE0`, akşam `#EEE6DC` ile *multiply* edilir (≈ %82 parlaklık, soğuk): okunur kalır ama "çıkartma" gibi parlamaz; çevresinde ince soğuk bir hale vardır.
- **Şehir (gündüz):** gök `#6FA8DA → #A9CFEA → #DDEBF2`, uzak bloklar `#9FB2C2`, yakın bloklar `#E4D2B8` (sol yüz `shade 0.18`, pencere sıraları %38), her bloğun sağ kenarında sıcak güneş rim'i (`sunColor`, 0.6). Vinç koyu turuncu (`#D98A1E`) ve kalın çizgilidir.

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
const S = OFFICE.spots; // her noktanın scale'i derinliğe göre hesaplıdır (0.85 × k / k(1650))
<svg viewBox={officeViewBox(OFFICE.frames.horizontal.wide, 'horizontal')}>   {/* 9:16 için 'vertical' */}
  <Office layer="back" time="day" board={<MyDiagram />} occupied={['visitorChair', 'elifBoard']} />  {/* board: YEREL 0..820 × 0..500 */}
  <Nermin {...S.visitorChair} scale={S.visitorChair.scale} pose="sit" lookX={0.7} lookY={-0.45} rim={OFFICE.rim.day} />
  <Elif x={S.elifBoard.x} y={S.elifBoard.y} scale={S.elifBoard.scale} pose="stand" arms="point" flip rim={OFFICE.rim.day} />
  <Stari {...S.stariShelf} pose="sit" scale={S.stariShelf.scale} />
  <Office layer="front" time="day" />
</svg>
// Elif masanın arkasında (laptopta çalışıyor):
<Office layer="back" deskInFront occupied={['elifAtDesk']} />
<Elif {...S.elifAtDesk} scale={S.elifAtDesk.scale} pose="stand" flip lookY={0.6} />
<Office layer="front" deskInFront />
```
- **Ek opsiyonel prop'lar** (`OfficeProps`, sözleşmeye ek): `board?: ReactNode` (tahtanın içine kırpılarak çizilir), `boardTone?: 'light' | 'dark'` (beyaz tahta / lacivert ekran; renkler `OFFICE.board.surface/ink`), `ambient?: boolean`, `deskInFront?: boolean` (masa, laptop, kupa, paftalar ve lamba ön katmana geçer; iki katmana da aynı değeri verin), `occupied?: OfficeSpotName[]` (sola kayık ek temas gölgeleri).
- `focus` (0..1) arka katmanı bulanıklaştırır (alan derinliği). `glow` lamba, güneş ve armatürü ölçekler. `seed` toz, yaprak ve saat fazını kaydırır. `width/height` seti ölçekler (sabitler 2400×2400 içindir).
- **Tahta güvenli alanı:** `OFFICE.board.safe = {x 36, y 32, w 650, h 436}` (yerel). Elif `elifBoard` noktasında işaret ederken parmak ucu tahtaya sağ alttan girer: **`OFFICE.board.pointAt = (656, 450)`** (render'da ölçüldü). Vurgulanacak maddeyi (ör. 3. adım) satır merkezi yerel y ≈ 430–445 ve sağ ucu x ≈ 640–665 olacak şekilde koyun; arkasına yumuşak bir vurgu hapı (ör. `x 312..664, y 412..468, rx 28`, `#F2A93B` ≈ %18) verin, parmak tam hapın ucuna değer. El ve kol yerel `x > 640, y > 430` köşesini örter. Örnek `KarotBoard`: başlık + kesit solda, adımlar `y 210 / 320 / 440`, sütun `x 316`, 23 px; 3. adım kalın ve vurgulu.
- **9:16'da `visitorChairV`:** oturan ziyaretçinin başı tahtanın sol alt çerçevesine biner. Tahtanın sol alt bölgesini (yerel x 120–340, y > 430) boş bırakın. Örnek `KarotBoard` buna uyar.
- **Canlılık** (kare hiçbir zaman donmaz): toz zerreleri (tohumlu sinüs, bir kısmı hızlı), incir ve ön plan yaprakları salınır, saniye ibresi ilerler, kupa buharı kıvrılır, tarayıcı ekranı nabız atar, laptop imleci yanıp söner, lamba çok hafif titrer, bulutlar kayar.

### Sabitler (`OFFICE`)
- `size 2400×2400`, `bleed 220` (her yönde taşkın çizim), `floorY 1650`, `wallBaseY 1500`, `vanishingPoint (1200, 1040)` (göz hizası = Elif'in göz hizası), `characterScale 0.85` (duvar düzleminde ≈ 319 px/m), `cornerX 96` (sol yan duvarın köşesi).
- **Durma noktaları (`spots`):**

| Ad | x, y · scale | Kim / nasıl |
|---|---|---|
| `elifBoard` | 1725, 1650 · 0.85 | Elif tahtanın sağında: `arms="point" flip`. Parmak tahtaya girer |
| `center` | 1230, 1700 · 0.85 | Tahtanın önü (tahtayı kapatır; tahta boşken) |
| `elifDesk` | 1905, 1665 · ≈0.86 | Masanın önü, paftalarla laptop arası; **sağa** (laptop/pencere) döner, `flip` yok. Laptop ve lamba sağında görünür kalır. `stariSill` ile birlikte: Stari omzunun arkasında, yüzünün karşısında |
| `elifAtDesk` | 2095, 1516 · ≈0.66 | **`deskInFront` ile** masanın arkası. Masa bel hizasının altını örter, laptop arkadan görünür |
| `visitorChair` | 600, 1690 · ≈0.91 | Nermin ya da Hasan `pose="sit"`, sağa bakar. Sandalye karaktere aittir, zemin boştur |
| `visitorChairV` | 1010, 1880 · ≈1.17 | **Yalnız 9:16:** tahtanın önünde, kameraya yakın oturan ziyaretçi |
| `visitorStand` | 385, 1640 · ≈0.84 | **Tek** ziyaretçi ayakta, alt rafın konsolları arasında. `visitorChair` ile birlikte kullanılmaz (sandalyenin arkasına sıkışır) |
| `visitorStandBeside` | 290, 1625 · ≈0.82 | **İkili düzen:** ayaktaki ziyaretçi bitkinin önünde, `visitorChair`'ın ~310 px solunda (Hasan ayakta + Nermin oturur) |
| `stariShelf` | 650, 867 · 0.3 | Stari alt rafta `pose="sit"`. Rafın ön kenarı ön katmandadır, Stari rafın "içine" oturur |
| `stariSill` | 2030, 1206 · 0.3 | Stari pencere denizliğinde, laptopun hemen solunda. `elifDesk` ile Elif'in kolları `rest`/`hip` olsun (`point` Stari'yi keser) |
| `stariBoardTop` | 1525, 630 · 0.3 | **9:16 için:** Stari tahtanın üst çerçevesinin sağ ucunda oturur, tahtaya aşağı bakar (`lookY 0.8`); dikey kadrajın boş üst duvarını doldurur |

- **Kadrajlar (`frames`):** `CameraFrame = (x, y, zoom)`. Görünen alan dikeyde `1080/zoom × 1920/zoom`, yatayda `1920/zoom × 1080/zoom` boyutundadır. `officeViewBox(frame, 'vertical' | 'horizontal')` bunu viewBox'a çevirir. Sayfada her kadraj, uygun kadroyla gerçek kırpma olarak gösterilir.
  - Dikey: `wide (1330,1200,0.78)` ve `medium (1335,1300,0.82)` = 9:16 düzeni (tahta tam ve solunda ~75 ekran px pay, Elif sağda ve yüzü sağ buton sütununun solunda, `visitorChairV` solda-önde, Stari `stariBoardTop`'ta). Diğerleri: `board (1200,905,1.12)` (iki yanda ~55 px pay), `elif (1660,1200,1.5)`, `visitor (520,1250,1.2)`, `shelf (480,780,2.1)` (yalnız obje insert'i), `desk (2120,1220,1.5)`.
  - Yatay: `wide (1240,1100,0.84)` = kahraman kare (raflar, saat ve pencere tam içeride, laptop ve lamba sağ kenardan payla; çerçeveli resim ve klima tam dışarıda; Nermin'in ayaklarının altında ~50 px pay), `medium (1150,860,1.0)` = iki kişi (Nermin + Elif) + tahta, uyluk hizasından, `board (1330,960,1.3)` = tahta + Elif'in başı/omuzları, `visitor (640,1200,1.6)`, `shelf (480,800,2.4)` (yalnız obje insert'i; `visitorStand` boşken), `desk (2110,1175,1.75)` (`elifDesk`'te baretin üstünde ~80 px pay).
- Diğer çapalar: `board` (+ `safe`, `pointAt`), `window`, `shelf`, `hardHat`, `coreSample`, `rebarScanner`, `desk`, `laptop`, `lamp`, `blueprintsDesk`, `blueprintBasket`, `plant`, `clock`, `pinboard`, `cornerX`.
- Objeler ayrı bileşenlerdir ve yakın plan insert'lerinde tek başına kullanılabilir (`src/sets/elif-ofis/objects.tsx`; çapa = taban ortası): `CoreSample`, `RebarScanner`, `HardHat`, `Laptop`, `DeskLamp`, `BlueprintRoll`, `StandingRoll`, `Mug`, `WallClock`, `Binder`, `FigPlant`, `WallAC`. Hepsi `g = makeGrade(time)` ister.

## Katman ayrımı (mekân ve karakter sınırı)
- **Arka (`layer="back"`):** tavan, arka ve sol yan duvar, lambri, süpürgelik, parke, halı (kalınlık şeridi, sol-koyu/sağ-ılık bantlar, seyrek hav çizgileri), güneş lekeleri, pencere ve şehir, klima, saat, pano, tablo, armatür, raflar ve objeleri, tahta ve içeriği, kısa kablo ve priz, pafta sepeti, incir, masa gölgesi, (varsayılan) masa ve masa üstü, lamba ışık havuzu ve duvar yıkaması, `occupied` temas gölgeleri.
- **Ön (`layer="front"`):** alt rafın ön kenarı (Stari için), `deskInFront` ise masa ve masa üstü, sol taraf kararması, güneş hüzmeleri ve toz, bulanık ön plan (sol altta yakın bir bitkinin yaprakları, sağ altta deve tabanı yaprakları, dikey kadrajların altında 3 tonlu toplantı masası kenarı: açık üst yüzey, sıcak rim'li yakın kenar, koyu ön yüz; üstünde iki mavi çizgili katlı pafta ve kulplu kupa), akşam/gece ortam katmanı, sıcak ışık cepleri ve parlamalar.
- **Karaktere ait olanlar:** ziyaretçi sandalyesi (`sit` pozu), Elif'in tableti, Hasan'ın klasörü, ana zemin gölgeleri. Mekânda ziyaretçi sandalyesi ya da masa sandalyesi **yoktur** (masa sandalyesi `elifAtDesk` noktasıyla çakışacağı için bilinçli olarak çizilmedi).

## Bilinen zayıflıklar
- Arka duvar düzlemi karakterlere göre biraz büyük ölçeklidir: tahta ≈ 2,7 m'ye, tavan ≈ 4,2 m'ye kadar çıkar. Bu, tahtanın 9:16'da okunması için bilinçli bir hiledir. Pano (2,5 m'ye kadar), saat ve masa (0,75 m) gerçekçi yüksekliğe indirildi. Çerçeveli resim, kahraman karenin üst kenarına teğet düşmesin diye yüksekte bırakıldı (≈ 3,6 m).
- `visitorChairV` ile oturan ziyaretçinin başı her derinlikte tahtanın alt kenarına denk gelir (tek kaçış noktası, göz hizası 1040). Bu yüzden tahtanın sol alt bölgesi 9:16'da boş bırakılmalıdır.
- `elifAtDesk` ile `stariSill` birlikte kullanılabilir, ama Elif'in sol kolu Stari'ye çok yakındır. `elifDesk` ile `stariSill`'de Stari Elif'in omzunun arkasından görünür (derinlik doğru: denizlik masanın arkasında); Stari'nin sağ ucu laptop kapağına birkaç px değer.
- Güneş hüzmeleri ön katmandadır ve `elifBoard`/`elifDesk` noktasındaki karakterin bacaklarını hafifçe yıkar (bilinçli, havada ışık okunur). Gerekirse `glow` ile kısın.
- Sol yan duvar 16:9 kahraman karenin hemen dışındadır. Odaya derinlik yalnızca geniş ve 9:16 ziyaretçi kadrajlarında ve tam sette okunur.
- Tek (ön) kamera açısı vardır. Ters açı (Elif'in arkasından ziyaretçiye) arka planı çizilmedi.
- Laptop masanın pencere tarafında ama ekranı kameraya dönük (okunurluk için hile). `deskInFront` modunda arkadan çizilir.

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
# QC: --props='{"time":"night","cast":"atDesk","vb":"1550 850 1000 562"}' (OfficeHero; cast: full|hero|vert|desk|atDesk|stari|none)
```
