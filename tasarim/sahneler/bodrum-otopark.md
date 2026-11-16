# Set 4 — Bodrum / Otopark

**Kod:** `egitici-animasyonlar/src/sets/Basement.tsx` (`Basement`, `BASEMENT`, `basementProject`, `basementSpot`, `basementScaleAt`, `basementViewBox`)
**Geliştirme sayfası:** `src/dev/sets/BasementSheet.tsx` · giriş `src/dev/sets/bodrum-otopark-entry.tsx` (`BasementSheet`, `BasementHero`, `BasementHero9x16`)
**Görseller:** `../sahne_gorselleri/4_bodrum-otopark.png` (16:9 kahraman kare), `4_bodrum-otopark_dikey.png` (9:16), `4_bodrum-otopark_sayfa.png` (geliştirme sayfası)

## Amaç ve duygu
Apartmanın "görünmeyen" yüzü: alçak tavan, kirişler, floresan ışığı, nem. Korozyon bölümünün sahnesi. İlk duygu **tedirginlik** (soğuk ışık, titreyen tüp, nem lekeleri), ardından Elif'in sıcak çalışma lambası ve el feneriyle **anlaşılır, çözülebilir bir sorun** duygusu. Hasar teknik olarak doğru ama ürkütücü değil: kan/yara gibi değil, mühendisin göstereceği bir bulgu gibi.

## Hikâye için kritik objeler
1. **Kahraman kolon** (60×30 cm betonarme kolon, A aksı, kameraya en yakın yapı elemanı). `damage` 0..1 ile ilerleyen hasar:
   - 0.02–0.45 **pas lekeleri**: önce donatı hatlarında (köşe donatısı x=54 cm, orta donatı x=30 cm) hafif renk değişimi; sonra **her akıntı bir çatlak noktasından ya da donatı hattından başlar** (kaynakta en koyu `rustDark → rust` ilk %20, sonra genişleyip söner, kenarı yumuşak, açık hale). Uzunluk/genişlik/opaklık her izde farklı; ikisi ikiye ayrılır (menderes aşağı indikçe büyür). Çatlaksız yerde akıntı yok.
   - 0.20–0.55 **çatlaklar**: kılcal — tek koyu şerit (`shade(col,0.45)`, op 0.8), **düzensiz adımlı**, düşük genlik, iki ucu sıfıra sivrilir, 1-2 kısa yan dal; açık dudak yalnız lamba tarafında 0.25 opaklıkla. Düşey çatlak boyu ≤ ~0.35·H (köşe donatısı 37→105 cm, orta donatı 66→122 cm); üst etriye hizasında kısa yatay çatlak; kabuk atmanın altından kısa bir çatlak.
   - 0.50–0.82 **kabuk atma** (paspayı dökülmesi): sağ köşede düzensiz kırık. Krater duvarı üst-solda gölgede, alt-sağda ışık alır (gradyan); **üst-sağ kırık dudak lambaya bakar (açık çizgi)**; krater tabanında 3 tonlu agrega + donatı çevresinde pas halesi.
   - 0.75–1.00 **kesit kaybı**: açıktaki boyuna donatı koyu pas (`#55290F` gölge yarısı, `#7A3D1A` orta, `#C9803F` yalnız 0.5 cm ışık şeridi + küçük pul lekeleri), **3 yerde belirgin boğum** (genişlik ×(1−0.45·sLoss)), boğumların yanında laminer pas pulları; ortadaki etriye kopar; yere beton parçaları düşer; kolon dibinde paslı su izi.
   - Yüz: kalıp izi (düşey tahta derzleri, ~60 cm'de bir yatay döküm derzi, bağ çubuğu delikleri), 20 düşük kontrastlı benek, soldan serin gölge → sağdan lamba sıcak yıkaması, yukarıdan aşağı ışık düşümü, tampon boyasının üstünde kılcal nem bandı (op 0.15).
   - `inspect`: kabuk atma merkezinde eliptik sıcak leke (`#FFF4DC`, screen, 0.55·ins) + yüzün geri kalanı 0.2·ins kararır → göz donatıya gider.
2. **Kolonun üstündeki kiriş**: kolon–kiriş birleşiminde alt donatı boyunca pas bandı + kaynaktan sarkan kısa akıntılar (0.1–0.55), alt donatıya paralel kılcal çatlaklar (0.25–0.6), alt kenar boyunca kabuk atma: yükseklik ~14 cm'ye kadar, **görünen alt yüze 5-6 cm taşar** (0.6–0.9; d>0.8'de ~1.5 kat uzar). Açıkta **iki ayrı alt boyuna donatı** (ön yüzde y 50.6 cm ve alt yüzde görünen ikinci donatı; 1.8 cm, koyu oyuklu çekirdek) + onları saran düşey etriye kolları — merdiven gibi değil, alt donatı olarak okunur. Birleşimden kolonun köşe donatısı hattına inen kısa pas izi iki hasarı bağlar.
3. **Sıcak çalışma lambası** (tripod, X 1.85 m · Z 4.8 m, kolona dönük): sahnenin sıcak anahtar ışığı; karakterlerin sağdan gelen sıcak rim ışığını gerekçelendirir. 3/4 görünüş: krem lens yüzü (yayıcı yüz %40 kısık, r≈40 screen parlama), U-çatal ile direğe bağlı, sarı gövde 3 ton (aydınlık üst, orta yan, koyu alt yüz), koyu kanatlar. **16:9 ikili kadrajın dışında** (göz kabuk atmada kalsın) — hüzmesi ve zemin havuzu kadrajda; lamba 16:9 geniş ve set görünümünde görünür.
4. Ortam: **iki araç, her biri kendi park şeridinde** (çizgi X 1.0 / 3.45 / 6.2): mavi-gri hatchback (X 1.42, Z 7.4 — yan + arka yüz tek gövde: tüpten aydınlık tavan kenarı, orta yan, koyu marşpiyel, sönük stop lambası, tampon altı temas gölgesi) ve bir şerit sağda daha derinde (Z 7.95), %50 puslu gri araç; markasız, boş plaka. Yakın tavan: kameraya en yakın tali kiriş (Z 1.3; koyu ön yüz, yakın tüpten serin ışık alan alt yüz), kaçış noktasına uzanan delikli kablo tavası (X 1.55–1.9, kiriş altlarından askılı, sarkan kablolar), yakın sprinkler hattı + iniş boruları, yakın tüpün tavanda serin ışık düşümü. Yakın zemin: titreyen tüpü yansıtan su birikintisi, yer süzgeci, genleşme derzi, yağ lekesi, lastik izleri, kılcal zemin çatlağı. Ayrıca park çizgileri + koridor oku + yağ lekeleri + lastik izleri, depo kapıları (1-2-3), yangın dolabı, elektrik panosu, havalandırma jet fanı (pervane döner, orta derinlik sisi alır), kablo tavası, PVC boru, enine + boyuna sprinkler hatları (kırmızı kapaklı başlıklar), 2 tali kiriş (Z 3.2 / 6.0), buat kutuları, lastik yığını ve koliler, sol duvarda bodrum bant penceresi (ızgaralı), arka-sağda **ÇIKIŞ** levhalı rampa.

## Işık kaynakları
| Kaynak | Renk | Not |
|---|---|---|
| Floresan tüpler (6 + kameraya yakın 1) | soğuk `#F2FBFF` / hale `#A9DDF2` | kirişlerin altına asılı; tavanda hale, zeminde yuvarlak + tüp boyunca uzamış havuz, yakın tüplerde düşey parlak zemin yansıması. **Orta-ön tüp (X 0.25, Z 6.8) titrer** — 16:9 ikili kadrajda görünür (deterministik: çoğunlukla açık, ~64 karede bir 2-3 karelik düşüşler; ör. kare 64-67, 74-77). Zemin havuzu da titreşimle söner. Bir ucu kararmış. |
| Çalışma lambası | sıcak `#FFD08A` / `#FFEBC4` | `workLamp` 0..1. Kolonun sağ yüzü ve yan yüzü sıcak; zeminde lamba altı + karakterlerin ayaklarına uzanan sıcak havuz; sahnenin sağına geniş sıcak saçılma; lambadan kolona hacim ışığı. |
| El feneri (`inspect`) | `#FFF6E2` | lensten kabuk atmaya (`inspectBeam.to`) iki katlı koni (dar + geniş yumuşak düşüm, içinde toz zerreleri) + kolonda eliptik sıcak leke ve çevresinde hafif kararma. Fener Elif'in "point" elinde. |
| Bant pencere | zamana göre | gece: koyu. Akşam/sabah/gündüz: tozlu hüzme + ızgara çubuklarının gölgeli şeritleriyle **büyük ışık paralelkenarı** (`TimeLook.sunA/sunB` ile yönü: sabah koridor zemininde Z 6.3–8.5 geniş altın leke; akşam derine, Z 9.3'ten arka duvara uzanıp duvarın dibine tırmanan turuncu leke; gündüz soğuk beyaz leke). |
| Rampa açıklığı + ÇIKIŞ levhası | zamana göre / yeşil `#2FA36B` | ÇIKIŞ levhası hafif yeşil parlar. |

Işık yönü: karakter rim'i **sağdan sıcak** (`BASEMENT.rim = {color:'#FFD08A', side:'right'}`) — lamba sağda olduğu için tutarlı. Gece paleti iki renklidir: soğuk floresan + sıcak lamba.

## Atmosfer
- Toz zerreleri **yalnız ışık hacimlerinde**: fener konisi, lamba hüzmesi, titreyen tüp dahil ön sıra tüplerin ve yakın tüpün altı. Eksenden uzaklaştıkça söner; iri olanlar hafif bulanık; ayrıca 4 iri, odak dışı ön plan zerresi. Seeded sinüs ile süzülür (kare asla donuk değil).
- Tavan köşeleri kararır (alçak, basık tavan hissi); jet fan orta derinlik sisi alır.

## Zamanlar (`time`)
- `night` — **ana zaman ve bu setin varsayılanı** (`BASEMENT.mainTime`; `<Basement/>` prop'suz gece çizer — bodrum yapay ışıklıdır). Floresan + sıcak lamba, derin lacivert sis.
- `evening` — kızıl-turuncu hüzme, zemin + arka duvarda turuncu leke, sis mor-sıcak, ortam sıcak; tüpler %78.
- `morning` — altın hüzme + koridorda geniş altın zemin lekesi, sis sıcak gri; tüpler %75.
- `day` — serin beyaz hüzme + beyaz leke, açık mavi ortam; tüpler %60 (floresan baskın değil).
Floresanlar her zamanda yanar. Zaman tablosu `BASEMENT_TIMES[t]` (`tubeK`, `sunA`, `sunB`, `fog`, `amb`...).

## Prop'lar
`SetProps` (layer, time, width, height, glow, focus, seed) + opsiyonel:
- `damage` 0..1 · `inspect` 0..1 · `inspectFrom {x,y}` · `inspectTorch` (varsayılan true; kadraj dışı ışık için false — o zaman koni doğrudan `inspectFrom`'dan çıkar) · `workLamp` 0..1 · `flicker` (varsayılan true) · **`heroColumnLayer`** `'front'` (varsayılan) | `'back'`.
- **`inspectFrom` her karede Elif'in elinden alınmalı:** `elifAnchors.hands(elifProps, frame)` → ekranda kolona yakın el (`h.left.x < h.right.x ? h.left : h.right`; sheet'teki `torchFrom`). Elif nefes/idle ile hareket eder; `BASEMENT.inspectBeam.from` (774, 1472) yalnız `elifInspect` noktasında `arms="point"`, `flip`, kare 20 için **yedek** değerdir.
- `glow` tüm ışık halelerini, `focus` uzak katmanın (arka duvar, uzak kolonlar, araba) bulanıklığını ölçekler; `seed` toz zerresi, titreşim ve fan fazı.
- `width/height` ≠ 2400 ise tüm set ölçeklenir (sabitler 2400 koordinatındadır).

## Sabitler (`BASEMENT`, sahne koordinatı 2400×2400)
- `floorY` **1879** (Z = 5 m ana düzlem) · `characterScale` **0.66** · `size` 2400×2400.
- Tek nokta perspektif: kaçış noktası (1200, 1400), odak 1640, göz yüksekliği 1.46 m. Başka bir nokta gerekiyorsa elle tahmin etmeyin: `basementSpot(X, Z, facing)` (zeminde metre) ya da `basementProject(X, Y, Z)` kullanın. Derinliğe göre ölçek: `basementScaleAt(Z)`.
- **Noktalar (spots)** — `facing: 'left'` → karakterde `flip`:
  | Ad | x | y | scale | yön | kullanım | hangi kadrajlarda |
  |---|---|---|---|---|---|---|
  | `elifInspect` | 973 | 1909 | 0.702 | sol | Elif kolonu inceler (`arms="point"`, fener eli; X −0.65 → fener kolonun yan yüzünü (x ≤ 715) aşar) | tümü (closeUp hariç) |
  | `hasan` | 1331 | 1879 | 0.66 | sol | Hasan Bey kolona bakar | H wide/twoShot · V wide/twoShot/group |
  | `nermin` | 1513 | 1835 | 0.60 | sol | Nermin Teyze biraz geride | H wide/twoShot · V group (V wide'da kenarda) |
  | `stari` | 1107 | 1944 | 0.75 | sol | Stari (kendi 360 px boyunu bu ölçekle çarpar) | H wide/twoShot · V wide/twoShot/group |
  | `narrator` | 1266 | 1879 | 0.66 | sağ | koridor ortası, kameraya anlatım | H wide/twoShot · V twoShot/group |
  | `columnLeft` | 254 | 1860 | 0.635 | sağ | kolonun sol tarafı (kolon yüzüne binmez; columnLeft ↔ elifInspect yürüyüşü kolonun **arkasından** geçer) | H wide |
  | `arriveFar` | 1303 | 1649 | 0.344 | sol | rampadan geliş (derinde) | H wide/twoShot · V twoShot/group |
- `heroColumn`: ön yüz `x 440, y 1124, w 240, h 860` (taban 1984), `damage` merkezi **(640, 1492)**, kabuk atma ≈ 104×312 px; `pxPerCm` 4.
- `heroBeam`: `x 667, y 892`, hasar merkezi **(700, 1101)** (kolon–kiriş birleşimi).
- `inspectBeam`: from (774, 1472) [yedek] → to **(640, 1408)** (kabuk atmanın üst etriyesi). `workLamp` kafa (1832, 1345). `car` (1710, 1724; ön araç arka yüz ortası). `exitSign` (1877, 1323).
- **Kamera çerçeveleri** — `{x, y, zoom}`: kadraj merkezi + zoom (= çıktı px / sahne px). `basementViewBox(frame, 1920, 1080)` veya `(frame, 1080, 1920)` doğrudan SVG `viewBox` verir. Tümü 0–2400 sahne sınırı içinde.
  | | 16:9 (`horizontal`) | 9:16 (`vertical`) |
  |---|---|---|
  | `wide` | (1200, 1440) ×0.95 | (990, 1350) ×0.92 |
  | `twoShot` (Elif+Hasan+kolon) | (950, 1600) ×1.38 — ağırlık kolonda; lamba kafası + tripod kadraj dışı (hüzme içeride), sağda araç, solda bulanık boru | (1000, 1560) ×1.15 — kolon hasarı + Elif + Hasan |
  | `group` (3-4 kişi) | — (16:9 twoShot zaten kapsar) | (1110, 1480) ×1.05 |
  | `inspect` (Elif+kolon) | (760, 1500) ×1.9 | (760, 1540) ×1.5 |
  | `closeUp` (kabuk atma) | (640, 1450) ×3.0 | (625, 1450) ×2.4 |
  | `beamCloseUp` (kiriş) | (700, 1180) ×2.4 — kiriş hasarı + kolon tepesi birlikte (kolon–kiriş birleşimi okunur) | (700, 1200) ×2.0 |
  Set her iki kırpmanın dışına taşkın çizilir (x −400…2800, y −200…2700); pan/push-in için güvenli.

## Katman ayrımı (set mi, karakter mi?)
```tsx
const hand = elifAnchors.hands(elifProps, frame);           // her kare
const elifHand = hand.left.x < hand.right.x ? hand.left : hand.right;
<svg viewBox={basementViewBox(BASEMENT.frames.horizontal.twoShot, 1920, 1080)}>
  <Basement layer="back" time="night" damage={d} inspect={i} inspectFrom={elifHand} />
  {/* karakterler: BASEMENT.spots ile (uzaktan yakına: nermin, hasan, elif, stari) */}
  <Basement layer="front" time="night" damage={d} inspect={i} inspectFrom={elifHand} />
</svg>
```
- **back:** duvarlar, zemin (ışık havuzları, yağ lekeleri, pencere lekesi, su birikintisi), tavan, kirişler + tali kirişler (kiriş hasarı dahil), uzak kolonlar, lambalar, tesisat, araçlar, **çalışma lambasının zemindeki sıcak havuzu ve sıcak saçılması**, **kahraman kolonun zemin gölgesi**.
- **front:** **kahraman kolon gövdesi** (yüz, pas, çatlak, kabuk atma, döküntü, fener lekesi — `heroColumnLayer='front'`, varsayılan), **çalışma lambası gövdesi** (tripod + kafa + kablo, Z 4.8), lamba hüzmesi ve fener konisi (hacim ışığı), **fener objesi**, toz zerreleri, **kameraya çok yakın bulanık düşey pis su borusu** (X −0.82…−0.71, Z 1.55; 16:9 ikili / 9:16 inceleme / yakın planların sol kenarı — üçüncü derinlik düzlemi), yakın bulanık kolon (sağ, tampon boyalı) ve bulanık floresan armatür (üst). Karakterler bunların arkasında kalır.
- **Karakterde kalır:** karakterin zemin gölgesi (sahne kodu; sheet'te örnek: ayak altı + sola uzayan lamba gölgesi), karakterin rim'i (`BASEMENT.rim`), baret/tablet gibi imza objeler.
- **Derinlik kuralı:** kahraman kolonun ön yüzü Z 4.1, arka köşesi Z 4.4. **Z > 4.1'deki her nokta kolonun ARKASINDADIR** (tüm `spots` Z ≥ 4.4) → kolon gövdesi varsayılan olarak ön katmanda çizilir; kolonun arkasından geçen karakteri kolon örter. Kolonun **önünde** (Z < 4.1) duran bir karakter gerekiyorsa `heroColumnLayer="back"` verin (gövde arka katmana döner). Noktalar kolonun yüzünü kapatmayacak şekilde seçildi (kritik obje okunur kalır).
- Film katmanı (vinyet + tek oktav grain) sette değil; teslim karelerinde en üstte bir kez (`BasementHero` örneği). Sette tam sahne turbulence grain yok (performans).

## Kalite kontrol notları
Revizyon turu (inceleme notları): çatlaklar fermuar gibi değil kılcal (düzensiz, sivri, dallı, kısa); pas izleri kaynağından başlayıp genişleyerek sönen, birbirinden farklı lekeler; açıkta donatı koyu pas, boğumlu, pullu; krater kırık beton gibi (ışıklı dudak, gölgeli duvar, agrega, pas halesi); kolon yüzü kalıp izi + benek + serin/sıcak yıkama + kılcal nem; tam sette boş alanlar dolduruldu (yakın kiriş, kablo tavası, sprinkler inişleri, birikinti, süzgeç, derz, ön kolon 3 ton); varsayılan zaman gece, zamanlar belirgin ayrışıyor; araçlar ayrı şeritlerde; lamba 3/4 ve ikili kadrajın dışında; fener lekesi kabuk atmayı en parlak yer yapıyor; kolon ön katmanda (derinlik doğru); kiriş yakın planı yeniden kadrajlandı. 3 render → inceleme → düzeltme turu.

Önceki turlar:
4 tur + 3 düzeltme turu render → inceleme → düzeltme. Son turda: 16:9 kahraman karede sıcak kaynak görünür (lamba + zemin havuzu + hacim ışığı), titreyen tüp kadraja alındı (kare 65'te sönük doğrulandı), ön plan bulanık boru ile 3 derinlik düzlemi, tripod ön katmana alındı (Nermin önünde), çatlaklar malzeme renginde ve kesişmez, pas izleri tek parça/sivrilen, agrega köşeli ve düşük kontrast, kolon yüzü yumuşak rampa + ışık düşümü + benek, kiriş hasarı mercek biçimli ve kadrajın ortasında, zaman varyantları zemin lekesiyle ayrışır, fener Elif'in elinde parmağı örterek tutuluyor, 9:16 kadrajlar sahne sınırı içinde ve dikey ikili kolonu içeriyor.

## Görsel üretim promptu (Midjourney vb.)
**Ortak stil cümlesi:**
> Modern flat 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with very subtle gradients, soft atmospheric light, gentle depth of field, clean educational explainer series look, deep navy palette (#0E1B2C) with cool fluorescent light and one warm accent light.

**Set promptu:**
> Interior of an apartment building's underground car park at night, one-point perspective down the parking aisle, low concrete ceiling with deep reinforced-concrete beams, rectangular concrete columns with yellow-and-black hazard paint at the base, hanging cool fluorescent tube lights (one slightly flickering), grey PVC pipe and cable tray under the ceiling, red sprinkler pipe, a round jet ventilation fan, painted white parking lines and a floor arrow, a generic hatchback seen from behind with a blank plate, grey metal storage doors numbered 1-2-3, a red fire hose cabinet, an electrical box, a small barred basement ribbon window high on the left wall, a ramp opening with a green exit sign at the back, damp patches with white efflorescence on the walls, a stack of old tyres and cardboard boxes. Foreground left: a concrete column showing reinforcement corrosion — rust-brown stains running down along the bar lines, thin cracks parallel to the bars, and a spalled corner exposing a corroded vertical rebar and stirrups with visible section loss, small concrete fragments on the floor; the beam above shows a similar rust line and small spall. A warm portable work lamp on a tripod (seen three-quarter, lens visible) just off the right side lights the column and leaves a warm pool on the floor; dust motes float only inside the light beams; a blurred vertical drain pipe very close to the camera frames the left edge. Technically plausible, calm and informative, not scary. No brands, no readable text except a small exit sign. + [ortak stil cümlesi]
