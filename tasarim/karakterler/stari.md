# Stari — Star İkiz maskotu

**Kod:** `egitici-animasyonlar/src/characters/Stari.tsx` (`Stari`, `stariAnchors`, `STARI_FEELS`, `STARI_METRICS`)
**Geliştirme sayfası:** `src/dev/StariSheet.tsx`, giriş `src/dev/stari-entry.tsx` (`StariSheet`, `StariHero`, `StariIdle`)
**Görseller:** `karakter_gorselleri/4_stari.png` (kahraman kare), `karakter_gorselleri/4_stari_sayfa.png` (geliştirme sayfası)
**Konsept:** «A Çatı» (jüri seçimi, 24.5 puan). Kişilik: sakin, sağlam, meraklı. Rolü rehber ve işaretçi. İnsan kadroyla yarışmaz, çünkü insan biçiminde değil.

## 1. Logodan doğuşu
- Kaynak: `public/logo/star-ikiz-logo-renkli.jpg` (2835×2577). Drive'daki ana dosyalarla bayt boyutu aynı: `LOGO.jpg` / `logo.jpg` 987 165 B, `STAR İKİZ logo 9EAC8CB9.jpg` (yatay gri) 1 730 186 B. İzleme bu ana dosyadan yapıldı.
- Yöntem (rehber §5): renk maskesi, `skimage.measure.find_contours`, `approximate_polygon(tol=1.2)`, bezier. A harfinin orijinal maskeyle IoU değeri **0.9963**. Logo ile izlenen hâlin yan yana karşılaştırması `karakter_gorselleri/4_stari_logo_iz_karsilastirma.png` dosyasında.
- Gövde, logodaki **yeşil A**'nın izlenmiş dış konturudur. Logoya yeni bir şekil eklenmedi. Logoda yıldız yok, bu yüzden bütün parıltılar İ noktası biçiminde dairedir.
- A'nın iç üçgeni **çatı penceresi** olur. İçinde logonun siyah zemini ve gri şerit motifi (piyano tuşu) var.
- Logodaki iki **lila İ noktası** gözlerdir.
- A'nın ince **yatayı** konuşma ışığıdır. Ağız yok.

## 2. Parçalar (yalnızca kökten döner veya ölçeklenir, bükülmez)
| Parça | Kök | Hareket |
|---|---|---|
| Baş (sivri tepe, eklem çizgisi y=182'nin üstü) | sabit | — |
| İnce sol bacak (kıl çizgi, kıvrık ayak) | sol dış kenar eklemi (515.9, 182) | dönme ± ve ayak yere değsin diye kökten eksen boyunca ölçek |
| Kalın sağ bacak | sağ dış kenar eklemi (643.6, 182) | dönme (açılmanın %85'i) ve eksen boyunca ölçek |
| Yatay | iki bacağın iç kenarı | bacaklar arasında boyca ölçek; konuşurken kalınlaşır (×1.55'e kadar) |

- Kökler eklemin **dış köşesinde** durur. Bu yüzden dış silüet kesintisiz kalır, eklemde yalnızca menteşe açısı görünür.
- **Pencere her pozda yeniden hesaplanır:** iki bacağın pozlanmış iç kenarları ve yatayın üst çizgisi bir üçgen oluşturur, gövde bu üçgenle kesilir. Pencerenin tepesi her pozda sivri kalır, eski konseptteki basıklık giderildi.
- **Işık ve gölge** pozlanmış uzayda tek parça olarak çizilir ve gövde silüetiyle maskelenir. Eklemde gölge kırığı oluşmaz.
- **Zemin teması:** bacak açılınca gövde çöker, kapanınca yükselir (farkın %60'ı). Kalan farkı bacağın kökten ölçeklenmesi kapatır. Kalın ayakta yukarı kalkan köşe temas noktası olur. Zeminin altına inen kısım kırpılır, böylece taban hep düz basar.
- Eğim (tilt), yaslanılan taraftaki ayağın üstünde döner. Gövde devrilmez, tek ayağa yüklenir.

## 3. Duygu tablosu (rehber §5.5)
Parametreler: `spread` (derece; + dışa), `curl` (iki bacak aynı yöne; + sağa yaslanır, ayaklar yerde kalır), `droop` (0..1; ezilme −0.9·droop, bacaklar −4.5°·droop, bakış aşağı), `stretch` (sy = 1+0.15·s), `tilt` (derece), `lift`/`hop`/`hopH` (zıplama), `jitter` (titreme), `glow` (parıltı), `dim` (ışık kısma), `warm` (pencere içi lila ışık), `bar` (yatay ışığı).

| Sözleşme `expr` / `feel` | Rehberdeki duygu | Silüet (gözler kapalı olsa da okunur) | Ana değerler | Gözler + işaret |
|---|---|---|---|---|
| `neutral` / `notr` | — | dengeli A, bacaklar hafif açık | spread 3, glow .22, warm .35, bar .12 | nokta + parlama |
| `happy` / `mutluluk` | Mutluluk: dalga gibi açılma, parlama | geniş duruş, zıplar, parlar | spread 9, stretch .07, hop 1.1/s × 18, sway 2°, glow .9, bar .55 | ^ ^ yaylar, lime/lila İ noktaları |
| `laugh` | coşkulu mutluluk | en geniş duruş, hızlı sekme, sallanma | spread 13, hop 2.2/s × 11, sway 4°, jitter .4, glow 1, bar .85 | > < , İ noktaları |
| `sad` / `uzuntu` | Üzüntü/hata: parçalar sarkar, ışık kısılır | kısa, dar, hafif eğik, soluk | droop 1, stretch −.15, tilt 4°, dim .35 (+.3), glow 0 | dış uçtan düşük göz kapağı, bakış aşağı |
| `teary` | gözü dolu | hafif çökük, burun çeker gibi titrer | spread 2, droop .55, jitter .3, warm .4 | yarım kapak, çift parlama, düşen lila-beyaz damla |
| `tired` | yorgun | yayvan ve basık, yavaş sallanır | spread 9 (ince bacak +3), droop .45, sway 2.2° @0.22 Hz, dim .22 | yarıya kapalı düz kapak |
| `surprised` / `urkme` | Ürkme: kirpi gibi dikilme, yukarı fırlama | uzun, havada, bacaklar dikilir | spread 13, stretch 1 (sy 1.15), lift 24, jitter .25 | iri oval, büyük parlama (göz bebeği yok, korkutucu değil); tepede 3 yumuşak nokta |
| `worried` | endişe | dar, uzun, titrer, hafif küçülür | spread −7, curl −3, stretch .12, size .97, jitter .8 | hafif kapaklı, yana bakar; yanda ter noktası |
| `thinking` / `merak` | Merak: yana eğik, parçalar öne açık | bacaklar aynı yöne savrulur, gövde yaslanır | spread 5, curl −9, tilt −4°, stretch .06 | sağ göz %20 büyük, sol yukarı bakar; yükselen 3 İ noktası |
| `feel="dinleme"` | Dinleme: ışık kısık, gözler kısık, hareketsiz | geniş ve basık, sese doğru yaslanır, neredeyse kıpırtısız | spread 7, curl 6, stretch −.12, idle .25, dim .18 | kısık göz; noktalardan ses yayları |
| `feel="sefkat"` | Şefkat: hafif küçülme, sıcak ışık | küçülür, yumuşak eğilir | size .95, stretch −.12, tilt 4°, warm 1, glow .5 | yumuşak yaylar, pencerede lila allık ışığı |
| `feel="utanma"` | Utanma: renk koyulaşır, titrer, yarım döner | dar, küçük, koyu yeşil, yana döner | curl −6, size .96, darken .35, jitter .5, warm .9 | kısık, aşağı ve yana bakar |

- **Geçiş:** `exprFrom` + `exprMix` (0..1). Sahne bunu `crossfade(frame, start, 8–16)` ile verir. Sayısal parametreler smoothstep ile karışır, göz biçimleri ve işaretler opaklıkla üst üste biner.
- **İnce ayar:** `emotion={{spread: 12, tilt: -6, ...}}` ile tek tek parametre ezilebilir.
- **Konuşma:** `mouth` nabız değerine çevrilir: X 0 · A .08 · B .4 · C .62 · D 1 · E .8 · F .5 · G .35 · H .55. Ya da `talkLevel` 0..1 (ses genliği) kullanılır; ikisi verilirse büyük olanı geçer. Nabız şunları yapar: yatay lila-beyaz parlar ve lila hale çıkar, yatay ×1.55'e kadar kalınlaşır, gövde %1.8 büyür, pencere ışığı artar, gözler aydınlanır. 120 px boyda da görünür.
- **Idle (hiç donmaz):** nefes (sy ±%0.7), bacaklarda ±0.9° salınım, gövdede ±0.5° salınım, bakış kayması, yatay ışığında nefes nabzı, tohumlu göz kırpma (3 kare kapanır, 3 kare açılır; kapalı göz ince lila çizgi olarak kalır).

## 4. Pozlar (sözleşme)
- `stand`: normal duruş. `bust`: `stand` ile aynıdır, yakın plan için sahnede `scale` büyütülür (Stari'nin tamamı zaten "yüz").
- `sit`: oturma yerine yerleşik ve alçalmış duruş. Bacaklar 6° daha açılır, stretch −0.12, zıplama kapanır.
- `stand-back`: arkadan görünüş. A aynalanır (harfin arkası), pencere kararır, gözler gizlenir, gölge ve rim aynalanır.
- `arms` yok sayılır. `headTilt` eğime eklenir. `headTurn` gözleri kaydırır ve gövdeyi %5'e kadar daraltır. `lookX/lookY` gözleri yönetir. `flip` aynalar. `rim` kenar ışığının rengini ve yönünü belirler, karşı kenara ince lila ışık düşer.
- Anchor'lar: `head` gözlerin arası, yani pencerenin merkezidir. `hands` kol olmadığı için A'nın iki dış kenarının orta noktasıdır (obje yaslamak için).

## 5. Ölçüler
- `scale=1` iken ayakta boy **360 px**, genişlik ≈ 411 px. İnsan kadrosu 820 px olduğundan Stari insanın ≈ %44'ü kadar, bel ile göğüs arası bir boyda.
- 1 logo birimi = 1.492 px (`scale=1`).
- Önerilen kullanım:
  - Köşe maskotu: 9:16'da `scale` 0.35–0.5 (126–180 px), 16:9'da 0.3–0.45.
  - Sahne arkadaşı: `scale=1`.
  - Kahraman kare: 1.75.
- Okunurluk testleri (`4_stari_sayfa.png`, satır 4) 60 / 120 / 240 px boylarda, lacivert ve açık zeminde, konuşurken yapıldı. 120 px boyda göz çapı ≈ 15 px.

## 6. Renkler (logodan ölçülen medyan RGB)
| Rol | Renk |
|---|---|
| Gövde (STAR yeşili) | `#CAF776` |
| Gözler, pencere ışığı, konuşma halesi, karşı kenar ışığı (İKİZ lilası) | `#DCB7FA` |
| Pencere (logo zemini) | `#05070B` (logo `#020202`) |
| Şeritler | `#2C2C2C`, `#474747`, beyaz `#FAFBF6` (yalnızca arkadan) |
| Konuşma çekirdeği, gözyaşı | `#F7F0FF` |
| Sıcak kenar ışığı (rim) | `#FFD08A` |
| Gölge / ışık | `shade()` / `tint()` (STYLE.md) |

## 7. Kullanım
```tsx
import {Stari, stariAnchors} from '../characters/Stari';
<Stari x={860} y={1700} pose="stand" scale={0.45} expr="happy" seed={3} />
<Stari x={860} y={1700} pose="stand" scale={0.45} expr="thinking" exprFrom="neutral" exprMix={crossfade(frame, 30, 12)} />
<Stari x={860} y={1700} pose="stand" scale={0.45} feel="dinleme" />          // Elif anlatırken
<Stari x={860} y={1700} pose="stand" scale={0.45} mouth={rhubarb[frame]} />   // ya da talkLevel={amp}
```
- Bileşen bir SVG `<g>` döndürür; sahnenin `<svg>` öğesinin içine konur. Tamamen deterministiktir (`useCurrentFrame`, tohumlu sinüs).
- Ton: güven veren ve sakin. Ürkme "şaşırdı, dikkat kesildi" diye okunur, korku tonu yoktur. Gözlerde her pozda parlama noktası durur, "karanlıkta göz" görüntüsü oluşmaz.
- Yapma: A'yı bükme, logoda olmayan şekil (yıldız, kol, ağız) ekleme, lime ve lila dışında gövde rengi kullanma.

## 8. Bilinen sınırlar
- Bacaklar ±10° üstünde açılınca eklemde menteşe açısı belirginleşir. Bu kökten dönmenin doğal sonucudur.
- Kalın ayak büyük açılarda zemin çizgisinde kırpılır, ayak birkaç birim kısa görünür.
- Stari'nin tamamı A harfi olduğu için `bust` pozu ayrıca kırpılmaz.

## 9. Görsel üretimi için İngilizce prompt
**Prompt:**
"Stari, a mascot for a structural engineering and urban-renewal firm: a chunky, almost equilateral letter-A shape standing on the ground like a small roof truss, in flat lime green (#CAF776). Its left leg is a thin hairline stroke ending in a small curled foot, its right leg is a thick solid slab with a hard cel-shadow band on its outer half, and a thin horizontal crossbar joins them near the bottom. The triangular counter of the A is a dark attic window (#05070B) with faint vertical grey piano-key stripes, and two round lavender dots (#DCB7FA) with small white highlights peek out of it as eyes. A soft lavender glow fills the window and the crossbar glows lavender-white when it talks. Warm thin rim light (#FFD08A) on the right edge, a faint lavender kicker on the left edge. No mouth, no arms, no outlines, no star shapes; small sparkles are simple circles in lime and lavender. Calm, friendly, trustworthy, standing on a deep navy background (#0E1B2C) with a soft ground shadow."

**Style sentence:**
"Modern flat 2D vector, no black outlines, three tones per surface (base, cool cel shadow, warm light) with a subtle gradient, thin warm rim light, crisp geometric silhouette faithful to the Star İkiz logo's Art Deco letter A, deep navy backdrop."
