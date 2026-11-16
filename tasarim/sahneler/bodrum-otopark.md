# Set 4 — Bodrum / Otopark

**Kod:** `egitici-animasyonlar/src/sets/Basement.tsx` (`Basement`, `BASEMENT`, `basementProject`, `basementSpot`, `basementScaleAt`, `basementViewBox`)
**Geliştirme sayfası:** `src/dev/sets/BasementSheet.tsx` · giriş `src/dev/sets/bodrum-otopark-entry.tsx` (`BasementSheet`, `BasementHero`, `BasementHero9x16`)
**Görseller:** `../sahne_gorselleri/4_bodrum-otopark.png` (16:9 kahraman kare), `4_bodrum-otopark_dikey.png` (9:16), `4_bodrum-otopark_sayfa.png` (geliştirme sayfası)

## Amaç ve duygu
Apartmanın "görünmeyen" yüzü: alçak tavan, kirişler, floresan ışığı, nem. Korozyon bölümünün sahnesi. İlk duygu **tedirginlik** (soğuk ışık, titreyen tüp, nem lekeleri), ardından Elif'in sıcak çalışma lambası ve el feneriyle **anlaşılır, çözülebilir bir sorun** duygusu. Hasar teknik olarak doğru ama ürkütücü değil: kan/yara gibi değil, mühendisin göstereceği bir bulgu gibi.

## Hikâye için kritik objeler
1. **Kahraman kolon** (60×30 cm betonarme kolon, A aksı, kameraya en yakın yapı elemanı). `damage` 0..1 ile ilerleyen hasar:
   - 0.02–0.45 **pas lekeleri**: donatı hatları boyunca (köşe donatısı x=54 cm, orta donatı x=30 cm) çatlaklardan aşağı akan kahverengi izler.
   - 0.20–0.55 **çatlaklar**: donatıya paralel düşey çatlaklar + etriye hizasında kısa yatay çatlak.
   - 0.50–0.82 **kabuk atma** (paspayı dökülmesi): sağ köşede düzensiz kırık; agrega görünür, kraterin üst kenarı gölgeli, alt dudağı ışık alır.
   - 0.75–1.00 **kesit kaybı**: açıktaki boyuna donatı incelir, yer yer oyulur, pas pulları; ortadaki etriye kopar; yere beton parçaları düşer; kolon dibinde paslı su izi.
2. **Kolonun üstündeki kiriş**: alt donatı hattı boyunca yatay pas + çatlak (0.1–0.55), alt köşede kabuk atma ve açıkta yatay alt donatı + iki etriye (0.6–0.9).
3. **Sıcak çalışma lambası** (sağda, tripod üstünde, kolona dönük): sahnenin anahtar ışığı; karakterlerin sağdan gelen sıcak rim ışığını gerekçelendirir.
4. Ortam: araç (arkadan, markasız, boş plaka), park çizgileri + koridor oku, depo kapıları (1-2-3), yangın dolabı, elektrik panosu, havalandırma jet fanı (pervane döner), kablo tavası, PVC boru, sprinkler hattı, lastik yığını ve koliler, sol duvarda bodrum bant penceresi (ızgaralı), arka-sağda **ÇIKIŞ** levhalı rampa.

## Işık kaynakları
| Kaynak | Renk | Not |
|---|---|---|
| Floresan tüpler (6 + kameraya yakın 1) | soğuk `#F2FBFF` / hale `#A9DDF2` | kirişlerin altına asılı; tavanda hale, zeminde havuz + parlak zemin yansıması. **Sol-orta tüp titrer** (deterministik: çoğunlukla açık, 64 karede bir kısa düşüşler) ve bir ucu kararmış. |
| Çalışma lambası | sıcak `#FFD08A` / `#FFEBC4` | `workLamp` 0..1. Kolonun sağ yüzü ve yan yüzü sıcak; zeminde sıcak havuz; kolonun gölgesi sola düşer. |
| El feneri (`inspect`) | `#FFF6E2` | kaynaktan kabuk atma merkezine yumuşak koni + kolonda ışık lekesi; kaynakta küçük fener objesi (isteğe bağlı). |
| Bant pencere | zamana göre | gece: koyu, hafif sokak turuncusu; akşam/sabah/gündüz: içeri düşen hüzme + yerde parlak leke. |
| Rampa açıklığı + ÇIKIŞ levhası | zamana göre / yeşil `#2FA36B` | ÇIKIŞ levhası hafif yeşil parlar. |

Işık yönü: karakter rim'i **sağdan sıcak** (`BASEMENT.rim = {color:'#FFD08A', side:'right'}`) — lamba sağda olduğu için tutarlı.

## Zamanlar (`time`)
- `night` — **ana zaman** (`BASEMENT.mainTime`). Floresan + sıcak lamba, derin lacivert sis.
- `evening` — pencereden kızıl-turuncu hüzme, sıcak ortam tonu.
- `morning` — altın hüzme.
- `day` — serin, açık gün ışığı; rampa aydınlık.
Sözleşmeye uygun olarak varsayılan `time` = `'day'`; bölümlerde **`time="night"` verin**. Floresanlar her zamanda yanar (bodrum).

## Prop'lar
`SetProps` (layer, time, width, height, glow, focus, seed) + opsiyonel:
- `damage` 0..1 · `inspect` 0..1 · `inspectFrom {x,y}` (fener çıkışı; verilmezse `BASEMENT.inspectBeam.from` = Elif'in `elifInspect` noktasında `arms="point"` iken eli) · `inspectTorch` (varsayılan true; kadraj dışı ışık için false) · `workLamp` 0..1 · `flicker` (varsayılan true).
- `glow` tüm ışık halelerini, `focus` uzak katmanın (arka duvar, uzak kolonlar, araba) bulanıklığını ölçekler; `seed` toz zerresi ve fan fazı.
- `width/height` ≠ 2400 ise tüm set ölçeklenir (sabitler 2400 koordinatındadır).

## Sabitler (`BASEMENT`, sahne koordinatı 2400×2400)
- `floorY` **1879** (Z = 5 m ana düzlem) · `characterScale` **0.66** · `size` 2400×2400.
- Tek nokta perspektif: kaçış noktası (1200, 1400), odak 1640, göz yüksekliği 1.46 m. Başka bir nokta gerekiyorsa elle tahmin etmeyin: `basementSpot(X, Z, facing)` (zeminde metre) ya da `basementProject(X, Y, Z)` kullanın. Derinliğe göre ölçek: `basementScaleAt(Z)`.
- **Noktalar (spots)** — `facing: 'left'` → karakterde `flip`:
  | Ad | x | y | scale | yön | kullanım |
  |---|---|---|---|---|---|
  | `elifInspect` | 938 | 1909 | 0.702 | sol | Elif kolonu inceler (`arms="point"`, fener eli) |
  | `hasan` | 1413 | 1879 | 0.66 | sol | Hasan Bey kolona bakar |
  | `nermin` | 1656 | 1843 | 0.611 | sol | Nermin Teyze biraz geride |
  | `stari` | 1182 | 1938 | 0.742 | sol | Stari (Stari kendi 360 px boyunu bu ölçekle çarpar) |
  | `narrator` | 1266 | 1879 | 0.66 | sağ | koridor ortası, kameraya anlatım |
  | `columnLeft` | 380 | 1860 | 0.635 | sağ | kolonun sol tarafı |
  | `arriveFar` | 1303 | 1649 | 0.344 | sol | rampadan geliş (derinde) |
- `heroColumn`: ön yüz `x 440, y 1124, w 240, h 860` (taban 1984), `damage` merkezi **(640, 1492)**, kabuk atma ≈ 104×312 px; `pxPerCm` 4.
- `heroBeam`: `x 667, y 892`, hasar merkezi (765, 1093).
- `inspectBeam`: from (739, 1472) → to (640, 1492). `workLamp` (1918, 1345). `car` (1699, 1724). `exitSign` (1877, 1323).
- **Kamera çerçeveleri** — `{x, y, zoom}`: kadraj merkezi + zoom (= çıktı px / sahne px). `basementViewBox(frame, 1920, 1080)` veya `(frame, 1080, 1920)` doğrudan SVG `viewBox` verir.
  | | 16:9 (`horizontal`) | 9:16 (`vertical`) |
  |---|---|---|
  | `wide` | (1200, 1440) ×0.95 | (990, 1470) ×0.92 |
  | `twoShot` (Elif+Hasan) | (1010, 1560) ×1.42 | (1150, 1560) ×1.45 |
  | `inspect` (Elif+kolon) | (760, 1500) ×1.9 | (760, 1540) ×1.5 |
  | `closeUp` (kabuk atma) | (640, 1450) ×3.0 | (625, 1450) ×2.4 |
  | `beamCloseUp` (kiriş) | (720, 1070) ×2.3 | (690, 1200) ×2.0 |
  Set her iki kırpmanın dışına taşkın çizilir (x −400…2800, y −200…2700); pan/push-in için güvenli.

## Katman ayrımı (set mi, karakter mi?)
```tsx
<svg viewBox={basementViewBox(BASEMENT.frames.horizontal.twoShot, 1920, 1080)}>
  <Basement layer="back" time="night" damage={d} inspect={i} inspectFrom={elifHand} />
  {/* karakterler: BASEMENT.spots ile */}
  <Basement layer="front" time="night" damage={d} inspect={i} inspectFrom={elifHand} />
</svg>
```
- **back:** duvarlar, zemin, tavan, kirişler, kolonlar (kahraman kolon + hasar dahil), lambalar, tesisat, araba, çalışma lambası, kolon üstündeki fener lekesi, zemin ışık havuzları, kolon gölgesi, beton dokusu.
- **front:** lamba hüzmesi ve fener konisi (hacim ışığı), **fener objesi**, toz zerreleri, kameraya çok yakın bulanık kolon (sağ kenar) ve bulanık floresan armatür (üst). Karakterler bunların arkasında kalır.
- **Karakterde kalır:** karakterin zemin gölgesi (sahne kodu; sheet'te örnek: ayak altı + sola uzayan lamba gölgesi), karakterin rim'i (`BASEMENT.rim`), baret/tablet gibi imza objeler.
- Kahraman kolon her zaman karakterlerin **arkasında** ama noktalar kolonun yüzünü kapatmayacak şekilde seçildi (kritik obje okunur kalır).
- Film katmanı (vinyet + grain) sette değil; teslim karelerinde en üstte bir kez (`BasementHero` örneği).

## Kalite kontrol notları
4 tur render → inceleme → düzeltme yapıldı: kabuk atma şekli (köşeli, köşeye dayanan kırık, kraterde agrega, donatı kratere kırpılı), pas izlerinin yumuşatılması, çatlak kalınlığı, tampon boyasının taşması, zaman varyantlarında pencere hüzmesinin görünürlüğü, fener kaynağının yakın planda kadraja girmemesi, jet fan ile ön plan armatür çakışması. 20/70/75/80. kareler arasında toz, fan ve titreşim farkı doğrulandı (kare asla donuk değil).

## Görsel üretim promptu (Midjourney vb.)
**Ortak stil cümlesi:**
> Modern flat 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with very subtle gradients, soft atmospheric light, gentle depth of field, clean educational explainer series look, deep navy palette (#0E1B2C) with cool fluorescent light and one warm accent light.

**Set promptu:**
> Interior of an apartment building's underground car park at night, one-point perspective down the parking aisle, low concrete ceiling with deep reinforced-concrete beams, rectangular concrete columns with yellow-and-black hazard paint at the base, hanging cool fluorescent tube lights (one slightly flickering), grey PVC pipe and cable tray under the ceiling, red sprinkler pipe, a round jet ventilation fan, painted white parking lines and a floor arrow, a generic hatchback seen from behind with a blank plate, grey metal storage doors numbered 1-2-3, a red fire hose cabinet, an electrical box, a small barred basement ribbon window high on the left wall, a ramp opening with a green exit sign at the back, damp patches with white efflorescence on the walls, a stack of old tyres and cardboard boxes. Foreground left: a concrete column showing reinforcement corrosion — rust-brown stains running down along the bar lines, thin cracks parallel to the bars, and a spalled corner exposing a corroded vertical rebar and stirrups with visible section loss, small concrete fragments on the floor; the beam above shows a similar rust line and small spall. A warm portable work lamp on a tripod on the right lights the column; dust motes float in the light. Technically plausible, calm and informative, not scary. No brands, no readable text except a small exit sign. + [ortak stil cümlesi]
