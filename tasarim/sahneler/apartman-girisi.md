# Mekân: Apartman girişi / merdiven boşluğu

![Apartman girişi, sabah](../sahne_gorselleri/1_apartman-girisi.png)

Geliştirme sayfası: `../sahne_gorselleri/1_apartman-girisi_sayfa.png` · Dikey kare: `../sahne_gorselleri/1_apartman-girisi_dikey.png`
Kod: `egitici-animasyonlar/src/sets/Entrance.tsx` (`Entrance`, `ENTRANCE`, `entranceScaleAt`, `entranceViewBox`, `frameRect`). Parçalar: `src/sets/apartman-girisi/` (`geom.ts` geometri ve perspektif, `palette.ts` zaman paletleri, `back.tsx` arka katman, `front.tsx` ön katman). Sayfa: `src/dev/sets/EntranceSheet.tsx` · Giriş: `src/dev/sets/apartman-girisi-entry.tsx`

## Amaç ve duygu
1990-2000'lerden kalma, 5-6 katlı tipik bir Balıkesir apartmanının giriş holü. Nermin Teyze ile Hasan Bey burada karşılaşıp konuşur, Elif dış kapıdan girer. Mekân **tanıdık, güvenli ve gündelik** hissettirmeli. İzleyici "bizim apartman da böyle" demeli. Tedirginlik mekândan değil, panodaki ilandan gelir. Sabah ışığı umutlu ve sıcaktır. Akşam lambası samimi bir sohbet havası verir.

## Kritik objeler
| Obje | Neden önemli | Konum (set koordinatı) |
|---|---|---|
| **İLAN PANOSU** (mantar, ahşap çerçeve, yeşil başlık levhası) | Hikâye objesi. "Riskli yapı" ilanı buraya asılır. İki konuşma spotunun arasında ve yüz hizasının dışında durur. | `ENTRANCE.noticeBoard` x 1160, y 1100, 360×300 |
| **Boş ilan yuvası** | Çıplak mantar: sökülmüş eski ilanın bıraktığı soluk, yumuşak kenarlı iz (kâğıt dolgusu yok), 5 eski iğne deliği, üst ortada bekleyen kırmızı iğne. Boş bir kâğıt değil, "bir şey asılacak" boşluk olarak okunur. Sahne kodu ilan kâğıdını buraya çizer. `noticeHighlight` turuncu bir nabız çerçevesi ekler. | `ENTRANCE.noticeSlot` x 1394, y 1188, 100×140 · iğne noktası (1444, 1186) |
| Dış kapı (eloksal bronz alüminyum, telli buzlu cam, vasistas) | Elif'in girişi. `doorOpen` ile içeri doğru açılır ve dışarıdaki sokak görünür. | `ENTRANCE.door` x 90, y 903, 470×887 |
| Posta kutuları (3×4, numaralı) | Apartman hissi verir. Nermin'in "posta" anı için kullanılır. | `ENTRANCE.mailboxes` x 640, y 1190, 204×232 (9:16 ikili kadrajın sol kenarına teğet kalmasın diye daraltıldı) |
| Mozaik merdiven + ferforje korkuluk, ahşap küpeşte | Binanın "taşıyıcı" iç mekânı. Hasan'ın inip geldiği yer. | `ENTRANCE.stairs` ilk rıht x 1890 |
| Sahanlık penceresi (sardunya saksısı) | Sabah anahtar ışığının kaynağı. | `ENTRANCE.window` x 2010, y 890, 290×260 |
| Elektrik sayaç panosu (markasız sac dolap, sayaç camı, yazısız yüksek gerilim üçgeni, panjur) | 1990'lar merdiven boşluğu detayı, boş krem duvarı doldurur. | `ENTRANCE.meterBox` x 925, y 948, 176×164 |
| **Kıl çatlak** (opsiyonel, `crack` 0..1) | Kentsel dönüşüm için hikâye kancası. Tavan–duvar birleşiminden panonun sağ üstüne iner (ana hat + 2 dal). 0→1 animasyonla ilerleyerek çizilir. Varsayılan kapalı. | `ENTRANCE.crack` üst (1614, 838) → uç `tip` (1555, 1072); `main`/`branches` nokta listeleri |

Diğer detaylar: iki renkli duvar (krem üst, tozlu petrol-mavi yağlı boya alt bant, merdivende eğime paralel yükselen ayırıcı şerit), mozaik süpürgelik, terrazzo zemin (pirinç derz çıtaları ve kırmızımsı bordür), kablo kanalı, diyafon, neon ışıklı zamanlayıcı düğmesi, kauçuk bitkisi saksısı, hasır paspas, tavanda sarkık betonarme kiriş (alt yüzü duvara doğru koyulaşır; bir yapı firması için bilinçli bir detay), tavan çizgisinde hafif rutubet lekeleri ve iki kabarmış boya parçası, cam kubbeli tavan lambası. Duvar dokusu: büyük (80–300 px), düşük kontrastlı tohumlu sıva lekeleri (açık + koyu, %3–6.5), seyrek ve boyu/opaklığı değişen mala izleri (620×540 karo, tekrar görünmez), alt bantta dikey yağlı boya rulo izleri, kalça hizasında (≈ 0,95 m) kapı ve posta kutuları önünde yoğunlaşan sürtme lekeleri ve çizikler. Duvar boyunca yatay ışık eğimi (pencere/merdiven tarafı +%7, kapı tarafı −%10) ve süpürgelik üstünde 64 px ortam kapanması. Zemin: terrazzo taneleri derinlikle büyür (pirinç derz çizgileriyle ayrılan 10 bant, her bantta tane ölçeği 0.64·k, dikey basıklık yakında azalır; desen dikişleri çıtaların altında kalır), duvar dibinde 120 px ortam kapanması, yakın kenarda kararma ve kapı tarafına doğru koyulaşan yatay eğim. Marka, logo, okunur adres ya da telefon yok. Yazılar yalnızca "İLAN PANOSU", "DUYURU", "AİDAT" ve kutu numaraları (1–12).

## Işık kaynakları
- **Sahanlık penceresi (sabah ve gündüz anahtar ışığı):** sağ-arkadan, sağ üstten gelir; alçak sabah güneşi (`SUN_FWD` 1.15 m öne / `SUN_SIDE` 0.8 m sola, düşülen her metre için). Altın hüzme (`#FFD39A`) karakterlerin arasından ve önünden zemine iner, iki camlı uzun bir ışık lekesi bırakır (`ENTRANCE.sunPatch`, y ≈ 1964–2071, x 1285–1940: 9:16 kadrajın alt zeminini de ışık taşır). Sabah kapalı tavan lambasının opal camında pencereden gelen sıcak bir yansıma vardır. Hüzmede ince ışınlar ve toz zerreleri var. Karakterlerin varsayılan sıcak sağ rim ışığıyla aynı yöndedir.
- **Dış kapı camı:** sabah dışarısı aydınlık olduğu için buzlu cam parlar ve cilalı mozaikte yumuşak bir yansıma bırakır. Akşam/gece cam soğuk mavidir (`#5A6A9A` → koyu lacivert), alt üçte birde sokak lambasının turuncu sıcak noktası görünür, kapı önündeki zemine hafif soğuk ışık sızar: içerideki amberle sıcak/soğuk kontrast.
- **Tavan lambası (akşam ve gece):** x 1360, panonun tam üstünde. Duvarda sıcak bir hale ve lambanın üstünde ayrı bir duvar parıltısı, tavanda lambanın üstünde aydınlık / kenarlara doğru kararan radyal ışık (tavan düz koyu bir şerit değil), panoya ayrı bir ışık yıkaması (pano akşam da okunur), karakterlerin arkasındaki alt banda taşan havuz, zeminde doygun ışık havuzu (`ENTRANCE.lampPool`; screen `#FFC97A` %50, rx 520 çekirdek + geniş hale) ve hafif bir ışık konisi oluşturur. Hafifçe titrer (±%2,5).
- **Zamanlayıcı düğmesi:** akşam turuncu neon noktası.

## Zamanlar
| Zaman | Görünüm |
|---|---|
| `morning` (ana zaman) | Gölgeler soğuk mavi (`#7F9FC6` çarpma katmanı, solda, kapı tarafında daha güçlü). Işık pencereden altın renginde gelir. Lamba kapalıdır. Toz zerreleri hüzmede süzülür. |
| `evening` | Yüzeyler yalnız hafifçe ısınır ve ~0.82 parlaklıkta kalır (`#B9946E` %8 + `#F2D6B4` çarpma). Karanlık tek tip çarpmadan değil, **lambadan uzaklaştıkça artan serin-mor radyal düşüşten** gelir (`BackGrade`: ambient `#2E2632`, %55, lambanın ~450 px içi temiz): havuz içi sıcak, kenarlar serin. Mavi aile (alt bant, ayırıcı şerit, merdiven yan yüzü) umbraya yalnız %25 çekilir: gölgede serin mavi-gri, havuzda ılık okunur. Ön katman çarpması %15'e indi (eskiden %28). Kâğıtlar +0.1 açılır, mantar biraz koyulur (kâğıt/mantar ≥ 3:1). Lamba açıktır. Pencerede alacakaranlık ve karşı binada yanan pencereler görünür, kapı camı lacivert sokak ve sokak lambası halesi gösterir. Kenarlara doğru kararma var. |
| `day` / `night` | Desteklenir ama sayfada gösterilmez. `day` daha parlak ve hüzme zayıf. `night` lacivert-mor gölgeler, lamba açık. |

## Kullanım
```tsx
import {Entrance, ENTRANCE, entranceViewBox} from '../sets/Entrance';
const S = ENTRANCE.spots;
<svg viewBox={entranceViewBox(ENTRANCE.frames.horizontal.twoShot, 1920, 1080)}>
  <Entrance layer="back" time="morning" noticeHighlight={h} doorOpen={d} />
  <Nermin x={S.nermin.x} y={S.nermin.y} scale={S.nermin.scale} pose="stand" ... />
  <Hasan x={S.hasan.x} y={S.hasan.y} scale={S.hasan.scale} flip pose="stand" ... />
  <Entrance layer="front" time="morning" fgPreset="twoShot16" />
</svg>
```
- **Kamera:** `CameraFrame {x, y, zoom}` set koordinatındaki kadraj merkezidir. Görünen alan çıktı boyutunun zoom'a bölümüdür (`entranceViewBox(f, outW, outH)`). Kamera hareketi için iki çerçeve arasında x, y ve zoom değerlerini interpolasyonla geçirin.
- **Ölçek:** `characterScale` 0.85 değerinde, `floorY` 1900'de. Başka bir zemin y'sinde duran karakter için `entranceScaleAt(y)` kullanılır (perspektif, ufuk 1230). Spotlarda ölçek hazırdır.
- **Rim:** `ENTRANCE.rim[time][spot] ?? ENTRANCE.rim[time].default` → `{color, side, lightColor}`. Akşam lamba ortada olduğu için sağdaki Hasan'ın (hasan, hasanV, hasanBoard, hasanStairs) rim ışığı **soldan** gelir. `lightColor` karakterin 3 tonlu `light` yolu için önerilen renktir (akşam `#F6CF9C`, gece `#E9C79A`); karakter desteklemiyorsa sorun değil, ön katman zaten tonlar.
- **Karakter entegrasyonu (akşam/gece):** ön katmandaki `FrontGrade` lamba açık + güneş yokken tüm kadraja sıcak çarpma (`#E8C49A`, akşam %15; gece morumsu `#C9BFD6` %28) ve lamba havuzu çevresinde ısıtan bir screen radyal ışık (r 700, %18) uygular. Karakterler back ile front arasında olduğu için gündüz doygunluğunda "yapıştırılmış" görünmez.
- **Yön gölgeleri:** `shadows={['nermin', 'hasan']}` (spot adı ya da `Spot`) arka katmanda, zeminde ışıktan uzağa düşen yumuşak gölge + koyu temas çekirdeği çizer. Değerler `ENTRANCE.shadowFor(spot, time)` → `{x, y, dx, rx, ry, opacity}`: sabah `dx ≈ -40·scale` (pencere sağ üstte → sola uzar), akşam lamba x'inden uzağa (`LAMP_POOL.x` 1360'a uzaklıkla uzar). Karakterlerin kendi küçük temas gölgesi açık kalabilir; ikisi birlikte "temas + düşen gölge" olarak okunur. Merdivendeki spot için de çalışır (basamağa oturan gölge).
- Ek prop'lar (`EntranceProps`): `doorOpen` 0..1, `noticeHighlight` 0..1, `railFront` (korkuluk ön katmana geçer; karakter merdivende durduğunda kullanılır, **iki katmana da** verin), `foreground` (bulanık ön plan objelerini kapatır), `crack` 0..1 (kıl çatlak, ilerleyerek çizilir), `shadows` (yön gölgeleri, yukarıda), `fgPreset` / `fgOffset` (ön plan yerleşimi, aşağıda). Sözleşmedeki `glow` lamba ve hüzme şiddetini, `focus` arka katman bulanıklığını, `seed` toz ve titreşim fazını ayarlar. `width`/`height` verilirse set ölçeklenir. Sabitler her zaman 2400×2400 koordinatındadır.

### Spotlar (`ENTRANCE.spots`)
| Ad | x, y | scale | bakış | Not |
|---|---|---|---|---|
| `nermin` | 980, 1900 | 0.85 | sağ | konuşma, panonun solunda |
| `hasan` | 1700, 1900 | 0.85 | sol (`flip`) | konuşma, panonun sağında, merdiven babasının önünde |
| `nerminV` / `hasanV` | 1080 / 1605, 1900 | 0.85 | sağ / sol | **9:16 konuşma** (`vertical.twoShot` ile). Nermin sol kenardan ~216 px içeride (gölgesi dahil kadrajda). Hasan'ın gövde sol kenarı ≈ 1508, yuvanın sağ kenarı 1494'ün dışında; dosya kenarı ≈ 1710, UI bandı 1728'den başlar. Bu spotta Hasan'a `arms="point"` vermeyin (kol yuvanın önünden geçer), `explain` kullanın. |
| `elifDoor` | 330, 1815 | 0.742 | sağ | kapı eşiğinde, paspasta (`doorOpen` ≈ 0.85) |
| `nerminDoorV` | 720, 1905 | 0.856 | sol (`flip`) | **9:16 kapıda karşılama** (`vertical.doorArrival` ile): saksı ile posta kutuları arasında, UI güvenli alanında, Elif'e dönük. Başı posta kutularının alt sırasını kısmen örter (göz hizası kamera: başlar hep ufuk çizgisinde); kutuların üst sıraları okunur kalır |
| `elifHall` | 620, 1950 | 0.913 | sağ | içeri girdikten sonra, üçlü çekim |
| `nerminMailbox` | 760, 1860 | 0.799 | sol | posta kutusuna dönük (`stand-back` de olur) |
| `nerminBoard` / `hasanBoard` | 1110 / 1600, 1870 | 0.812 | sağ / sol | panoya yaklaşmış hâl (pano yine açıkta) |
| `hasanStairs` | 2036, 1713 | 0.773 | sol | 2. basamakta (derinlik k 0.91: ayaklar basamak burnunun ~8 px üstünde, "basmış" okunur), iniyor. `railFront` + `shadows={['hasanStairs']}` önerilir |
| `stariBoard` | 1435, 1102 | 0.42 | sol | maskot panonun üst çıtasına tünemiş (taban tamamen çıtanın üstünde). `doorArrival` kadrajının dışındadır, o çekimde Stari'yi kullanmayın |
| `stariFloor` | 1340, 1935 | 0.894 | sağ | maskot iki karakterin arasında, önde |

### Kamera çerçeveleri (`ENTRANCE.frames`)
| | 16:9 (1920×1080) | 9:16 (1080×1920) |
|---|---|---|
| geniş | `wide` 1200, 1330, z 0.8 | `wide` 1280, 1440, z 0.8 (y 240–2640, x 605–1955: posta kutuları ~30 px payla içeride, ölü tavan yerine zemin) |
| orta ikili | `twoShot` 1340, 1480, z 1.0 (nermin/hasan) + `fgPreset="twoShot16"` | `twoShot` 1355, 1450, z 1.1 (**nerminV/hasanV**) + `fgPreset="twoShot9"`: x 864–1846, posta kutuları tamamen dışarıda, sayaç panosu ~47 px payla içeride, merdiven babası dışarıda (kenara teğet obje yok); başlar ≈ %36, ayaklar ≈ %76; sağ %12 ve alt %20 arayüze boş, alt bantta güneş lekesi + bulanık yaprak |
| pano yakın | `boardClose` 1340, 1250, z 2.6 (x 971–1709) | `boardClose` 1340, 1250, z 2.6 (x 1132–1548, panonun çevresinde ~28 px pay) |
| tek ilan | `slotInsert` z 5.2 | `slotInsert` z 4.6 |
| kapı | `doorArrival` 800, 1460, z 1.2 | `doorArrival` 480, 1400, z 1.0 (elifDoor + **nerminDoorV**) |
| tekli | `nerminMedium`, `hasanMedium` z 1.8 | aynı adlar, z 1.6 |
| merdiven | `stairs` 2000, 1330, z 1.25 | `stairs` 1980, 1360, z 1.1 |

Pano merkezi x 1340'tır. **Pano yakın çekimlerde** karakterler kadraj dışında ya da `nerminBoard`/`hasanBoard` spotlarında olmalı: 16:9'da `hasan` spotundaki (x 1700) Hasan kadrajın sağ kenarına değer, `hasanBoard` (1600) kullanın. Geliştirme sayfasındaki 9:16 kırpmalarda kırmızı bant arayüz alanını gösterir.

## Katman ayrımı (set ↔ karakter)
- **Set, arka katman (`back`):** tavan ve kiriş, duvarlar, kapı (kanatlar dahil), pencere ve sardunya, posta kutuları, pano ve ilanlar, diyafon/anahtar/kablo, merdiven, korkuluk (varsayılan), kapı yanındaki saksı, paspas, zemin ışık lekesi ve lamba havuzu, lamba, ortam renk katmanı.
- **Set, ön katman (`front`):** bulanık kauçuk bitkisi (6 büyük yaprak + 2 sap, blur 11 → kasıtlı bokeh, %95 opak, ortam rengine kaymış koyu yeşil ve pencereye bakan kenarda ışık çizgisi) ve bodrum merdiveninin bulanık korkuluk babası + küpeştesi (k ≈ 1.4). Kameraya çok yakın oldukları için kadraja göre kaydırılırlar (`fgPreset`, `ENTRANCE.fgPresets`): `wide` (varsayılan; tüm sette sol alt köşe + sağ kenar x 2330), `twoShot16` (16:9 ikili: yaprak kümesi sol alt köşeye ≈ %25 genişlikte girer, korkuluk babası sağ kenarda x ≈ 2200), `twoShot9` (9:16 ikili: yaprak ucu sol alt %15'e, arayüz bandının içine girer; korkuluk yok). Serbest yerleşim: `fgOffset={{plant: {x, y, rot}, rail: {x, y} | null}}`. Ayrıca pencere hüzmesi (karakter bandında y 1250→1850 arasında zayıflar, ortasında koyu kayıt şeridi) ve ışınları, toz zerreleri, lamba konisi, akşam/gece karakter tonlaması, hafif vinyet. `railFront` verilirse korkuluk da buraya geçer.
- **Karakter:** kendi zemin gölgesi, rim ışığı, elde tutulan objeler (Hasan'ın klasörü, Elif'in tableti). **Riskli yapı ilanı kâğıdı sahne kodundadır.** Set yalnızca yuvayı ve iğneyi sağlar. Film grain'i bölüm düzeyinde bir kez uygulanır, sette yoktur.

## Bilinen zayıflıklar
- Kamera göz hizasında olduğu için zemindeki güneş lekesi basık bir dörtgen olarak görünür (alçak sabah güneşiyle uzatıldı).
- Dikey kadrajlar mekânın üst ve alt kısmını doldurmak zorunda kalıyor: 9:16 ikili çekimin üst ~%15'i kiriş/tavan. Alt bant güneş lekesi ve ön plan yaprağıyla dolduruldu.
- 9:16 kapı çekiminde Nermin posta kutularının alt sırasının önünde durur (göz hizası kamerada başlar ufka denk gelir; kutuların önünde duran her karakter onları kısmen örter).
- Ön plan objeleri kırpmalar arasında bilinçli olarak "hile"lenir (`fgPreset`); aynı sahnede iki kadraj arasında kesme yapılırken bitki yer değiştirir, kamera hareketinde (interpolasyon) ise `fgOffset` de interpole edilmelidir.
- Merdiven ve objelerin cel gölgeleri akşam da sağ ışığa göre çizili, lamba yönüne göre yeniden hesaplanmıyor.
- Akşam pano yakın çekimi (z 2.6) lamba halesinin tam içinde olduğu için hafif puslu; okunur ama sabahki kadar keskin değil.
- Kapının açılışı perspektife yaklaşık bir dörtgen eşlemesiyle yapılıyor. Kanat kalınlığı çizilmiyor.
- Asansör yok (bu tip 5 katlı binalarda çoğunlukla bulunmaz).

## Görsel üretim promptu (İngilizce)
**Ortak stil cümlesi (tüm setler):**
> Modern flat 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with very subtle gradients, soft atmospheric light (light shafts, dust motes, lamp glow), three depth planes with a blurred foreground element, clean educational explainer look, consistent with characters lit by a thin warm rim light from the upper right.

**Apartman girişi:**
> Interior of the ground-floor entrance hall and stairwell of a typical 1990s Turkish five-storey apartment building, eye-level one-point perspective. Left: an aluminium double entrance door in bronze anodised finish with wired frosted glass and a transom window, a coir doormat, a terracotta pot with a rubber plant, a beige intercom handset and a light switch with a small orange timer button on a surface cable channel. Centre: a row of twelve grey metal mailboxes with numbered name slots, a cork notice board in a wooden frame with a dark green header plaque reading "İLAN PANOSU", a few generic pinned paper notices and one clearly empty, slightly lighter cork slot with a single red pushpin waiting. Right: a terrazzo staircase rising to the right along the wall with black wrought-iron balusters and a wooden handrail, a landing window above it with a red geranium on the sill and a neighbouring building outside. Two-tone painted walls (cream upper wall, dusty petrol-blue oil-painted lower band with a darker dividing stripe that follows the stair slope), terrazzo skirting, polished terrazzo floor with brass divider strips and a reddish border band, a downstand concrete beam on the ceiling and a milky glass dome ceiling lamp. Morning: cool blue ambient shadows and a golden light shaft from the landing window falling diagonally to the floor, floating dust motes. Evening variant: warm ceiling lamp pool of light, dusk outside the windows. Blurred rubber-plant leaves in the lower-left foreground. No people, no brands, no readable addresses. [shared style sentence]

Tutarlılık için `1_apartman-girisi.png` dosyasını "image reference" olarak yükleyin.
