# Stari — Star İkiz maskotu

**Kod:** `egitici-animasyonlar/src/characters/Stari.tsx` (`Stari`, `stariAnchors`, `STARI_FEELS`, `STARI_METRICS`)
**Geliştirme sayfası:** `src/dev/StariSheet.tsx`, giriş `src/dev/stari-entry.tsx` (`StariSheet`, `StariHero`, `StariIdle`, `StariMotion`, `StariFidelity`)
**QC:** `StariMotion` (film şeritleri: geç kare geçişleri, konuşma dizisi, göz kırpma, flip+duygu, sınır açılmalar) · `python3 src/dev/stari-concepts/qc_iou.py` (dinlenme pozu ile logodaki A'nın IoU'su, eşik 0.97; son ölçüm **0.996**)
**Görseller:** `karakter_gorselleri/4_stari.png` (kahraman kare), `karakter_gorselleri/4_stari_sayfa.png` (geliştirme sayfası)
**Konsept:** «A Çatı» (jüri seçimi, 24.5 puan). Kişilik: sakin, sağlam, meraklı. Rolü rehber ve işaretçi. İnsan kadroyla yarışmaz, çünkü insan biçiminde değil.

## 1. Logodan doğuşu
- Kaynak: `public/logo/star-ikiz-logo-renkli.jpg` (2835×2577). Drive'daki ana dosyalarla bayt boyutu aynı: `LOGO.jpg` / `logo.jpg` 987 165 B, `STAR İKİZ logo 9EAC8CB9.jpg` (yatay gri) 1 730 186 B. İzleme bu ana dosyadan yapıldı.
- Yöntem (rehber §5): renk maskesi, `skimage.measure.find_contours`, `approximate_polygon(tol=1.2)`, bezier. A harfinin orijinal maskeyle IoU değeri **0.9963**. Logo ile izlenen hâlin yan yana karşılaştırması `karakter_gorselleri/4_stari_logo_iz_karsilastirma.png` dosyasında.
- Gövde, logodaki **yeşil A**'nın izlenmiş dış konturudur. Logoya yeni bir şekil eklenmedi. Logoda yıldız yok, bu yüzden bütün parıltılar İ noktası biçiminde dairedir.
- A'nın iç üçgeni **çatı penceresi** olur. İçinde logonun siyah zemini ve gri şerit motifi (piyano tuşu) var.
- Logodaki iki **lila İ noktası** gözlerdir.
- A'nın ince **yatayı** konuşma ışığıdır. Ağız yok.

## 2. Parçalar — pergel (compass) rig (yalnızca kökten döner veya ölçeklenir, bükülmez)
| Parça | Kök | Hareket |
|---|---|---|
| İnce sol bacak (kıl çizgi, kıvrık ayak; tepe → iç üçgen tepesi dikişinin solu) | **sivri tepe** (580.4, 71.6) | tepeden dönme ve ayak yere değsin diye tepe→ayak ekseni boyunca ölçek |
| Kalın sağ bacak + tepe (dikişin sağı) | **sivri tepe** | tepeden dönme (açılmanın %85'i) ve eksen boyunca ölçek |
| Kilit taşı (dikiş kaması açıldığında) | — | tepe · iki dikiş ucu · pencere tepesi poligonu, gövde renginde; dikişte açılan kamayı doldurur. Kendi renginde ≥ ~1.2 px konturla bacaklara biner (kenar yumuşatma saç teli bırakmaz), iki pozlanmış dış kenar arasındaki zarfa kırpılır (silüeti aşmaz). Bacak bölgeleri dikişte 1.0 birim, yatay ölçeğe göre ≥ 1.6 px bindirir |
| Yatay | iki bacağın pozlanmış iç kenarı | her pozda **terazide**; iki iç kenar arasına poligon olarak çizilir (diş/basamak yok). Konuşurken ×1.55'e kadar kalınlaşır, dudak kapanmasında (A) ×0.75'e incelir |

- İki bacak da tepeden döndüğü için **dış kenarlar her pozda tepeden geçen düz çizgilerdir**; eklem/dirsek, "omuz" ya da beşgen okuması oluşmaz. Duygu derecesi bacakta ×0.6 uygulanır (tepe kökü uzun kol verir); bacak başına ±10°, toplam içe kapanma 8° ile sınırlıdır.
- **Pencere her pozda yeniden hesaplanır:** pozlanmış iki iç kenar ve yatayın üst çizgisi bir üçgen oluşturur, gövde bu üçgenle kesilir. Gözler kalınlaşmamış yataya göre yerleşir; konuşurken gözler yalnızca 1.5 birim kalkar (açık ünlüde soluk alma); yatay, hale ve dikey boy nabız atar.
- **Işık ve gölge** pozlanmış uzayda çizilir ve gövde silüetiyle maskelenir. Sol kenar vurgusu yumuşatılmış (blur 2.5, 8 birim, %50) bir ışıktır, sert bant değil; rim ekranda ~2 px'lik ince bant kalır (`4.4 / px-birim`), düz Art Deco glif okuması korunur. Cel gölge kalın bacakla aynı afin dönüşümü alan, tepeden tabana tek düz çizgiyle ayrılan dar bir yüzdür (tabanda bacağın ~%24'ü, `shade(…, 0.16)`).
- **Zemin teması:** bacak açılınca ayak yükselir; gövde farkın %50'si kadar çöker, kalanını bacağın tepeden eksen boyunca ölçeklenmesi kapatır. Kalın ayakta yukarı kalkan gerçek köşe (601.2, 311.1 / 717.5, 310.9) temas noktası olur; zemin kırpması **yalnızca kalın bacağa** uygulanır, ince bacağın yuvarlak kıvrık ayağı düzleşmez. Toplu yaslanmada ayak ortası yerinde kalır, tepe yana kayar.
- **Duruş eğimi** (`tilt`) ve `headTilt` bacakların toplu yaslanmasına çevrilir: iki ayak yerde kalır. Tek ayak üstünde tüm gövde dönmesi yalnızca sallanmada (`sway`) ve `headTilt`'in %15'inde vardır (±6° sınır).

## 3. Duygu tablosu (rehber §5.5)
Parametreler: `spread` (derece; + dışa, bacakta ×0.6), `curl` (iki bacak aynı yöne; + sağa yaslanır, ayaklar yerde kalır), `droop` (0..1; ezilme −0.9·droop, bacaklar −4.5·droop, bakış aşağı), `stretch` (sy = 1+0.15·s), `tilt` (derece; yaslanmaya çevrilir), `lift`/`hop`/`hopH` (zıplama), `sway`/`swayHz` (sallanma), `jitter` (titreme), `glow` (parıltı: tek geniş hale, `#DFFF9A`, blur 9, opaklık ≤ .35·glow, `screen` karışımı; nötrde 0), `dim` (ışık kısma), `darken`/`flush` (koyulaşma / sıcak kızarma), `warm` (pencere içi lila ışık), `bar` (yatay ışığı).

| Sözleşme `expr` / `feel` | Rehberdeki duygu | Silüet (gözler kapalı olsa da okunur) | Ana değerler | Gözler + işaret |
|---|---|---|---|---|
| `neutral` / `notr` | — | logodaki A'nın birebir kendisi (IoU 0.996) | spread 0, glow 0 (logo gibi keskin), warm .35, bar .12 | nokta + parlama |
| `happy` / `mutluluk` | Mutluluk: dalga gibi açılma, parlama | geniş duruş, zıplar, parlar | spread 9, stretch .07, hop 1.1/s × 18, sway 2°, glow .9, bar .55 | ^ ^ yaylar, lime/lila İ noktaları |
| `laugh` | coşkulu mutluluk | en geniş duruş, hızlı sekme, sallanma | spread 13, hop 2.2/s × 11, sway 4°, jitter .4, glow 1, bar .85 | > < , İ noktaları |
| `sad` / `uzuntu` | Üzüntü/hata: parçalar sarkar, ışık kısılır | kısa, dar, hafif yaslanmış, soluk | droop 1, stretch −.15, tilt 3° (yaslanma), dim .35, glow 0 | dış uçtan düşük göz kapağı, bakış aşağı |
| `teary` | gözü dolu | üzgünden hafif: az çökük, hafif titrer, pencere sıcak | spread 2, droop .3, jitter .15, dim .08, warm .6 | yarım kapak, alt kirpikte su çizgisi, titreşen parlama; **gözyaşı damlası** (`mark: 'tear'`) pencere alt hizasından ince bacağın dış kenarı boyunca 30 karede süzülür, iki uçta ölçekle solar |
| `tired` | yorgun | yayvan ve basık, ince bacağa yüklenir, yavaş sallanır | spread 9, spreadBias −6 (ince bacak), droop .45, stretch −.2, sway 2.2° @0.22 Hz, dim .22 | yarıya kapalı düz kapak |
| `surprised` / `urkme` | Ürkme: kirpi gibi dikilme, yukarı fırlama | uzun, havada, bacaklar dikilir | spread 13, stretch 1 (sy 1.15), lift 24, jitter .25 | iri oval, büyük parlama (göz bebeği yok, korkutucu değil); tepede 3 yumuşak nokta |
| `worried` | endişe | dar, uzun, titrer, hafif küçülür | spread −7, curl −3, stretch .12, size .97, jitter .8 | hafif kapaklı, yana bakar; yanda ter noktası |
| `thinking` / `merak` | Merak: yana eğik, parçalar öne açık | bacaklar aynı yöne savrulur, gövde sola yaslanır | spread 5, curl −9, tilt −3° (yaslanma), stretch .06 | sağ göz %20 büyük, sol yukarı bakar; yükselen 3 İ noktası |
| `feel="dinleme"` | Dinleme: ışık kısık, gözler kısık, hareketsiz | geniş ve basık, sese doğru yaslanır, neredeyse kıpırtısız | spread 7, curl 6, stretch −.12, idle .25, dim .18 | kısık göz; noktalardan ses yayları |
| `feel="sefkat"` | Şefkat: hafif küçülme, sıcak ışık | küçülür, yumuşak yaslanır | size .95, stretch −.12, tilt 3°, warm 1, glow .5 | yumuşak yaylar, gözlerin altında keskin kenarlı pembe-lila allık (`#FFB8E6`, opaklık .85) |
| `feel="utanma"` | Utanma: renk koyulaşır, titrer, yarım döner | dar, küçük, sıcak tona kayar, yana yaslanır | curl −6, size .96, darken .12, flush 1 (şeftaliye %12), jitter .5, warm .9 | kısık, aşağı ve yana bakar; gözlerin altında allık |

- **Geçiş:** `exprFrom` (ya da `feelFrom`) + `exprMix` (0..1). Sahne bunu `crossfade(frame, start, 8–16)` ile verir. Sayısal parametreler smoothstep ile karışır. Salınım frekansları (`hop`, `sway`) **karıştırılmaz**: her duygunun zıplama/sallanma çıktısı kendi frekansıyla hesaplanıp çıktılar karışır, geç karelerde de sıçrama olmaz. Göz biçimi değişimi göz kırparak takas edilir (ortada gözler kapanır, biçim o anda değişir; hayalet üst üste binme yok). İşaretler boyutla büyür/küçülür, renk hep doygun kalır.
- **Poz geçişi:** `poseFrom` + `poseMix` (ör. stand → sit).
- **İnce ayar:** `emotion={{spread: 12, tilt: -6, ...}}` ile tek tek parametre ezilebilir.
- **Konuşma:** `mouth` → `{seviye, en}`: X 0/1 · A 0/1 (kapanma) · B .4/1 · C .62/1 · D 1/1 · E .8/.55 · F .5/.4 · G .35/.75 · H .55/.85. Seviye yatay ışığını, kalınlığını ve boyu sürer; **en**, lila-beyaz çekirdeğin enidir (geniş C/D tam en, yuvarlak E/F merkeze büzülür). **A = dudak kapanması:** o karede yatay ışığı söner, yatay bir ton koyulaşıp ×0.75 incelir, gövde %1 basılır (m/b/p vuruşu görünür). `mouth2` + `mouthT` (Elif ile aynı adlar) iki ağız arasında karıştırır; ışık `talk^0.8` eğrisiyle verilir. Ses genliği varsa sahne **yumuşatılmış** `talkLevel` 0..1 versin (ör. 3–4 karelik ortalama, atak hızlı / sönüş yavaş); Rhubarb kareleri tek başına verilince ışık her ağız değişiminde sıçrar. İkisi verilirse büyük olan geçer. Nabız: lila-beyaz çekirdek **yalnızca konuşurken** yanar (`0.85·talk^0.8`); hale gövdenin altında ve pencere+yatay üçgenine kırpılıdır (bacak arasına sızmaz). Konuşma dinlenme ışığının **yerine geçer**: `lerp(min(dinlenme, .45), 1, talk^0.8)` — mutlu/gülmede de hece vuruşları seçilir. Yatay ×1.55'e kadar kalınlaşır, gövde yalnızca dikeyde %3.5 uzar, gözler 1.5 birim kalkar, pencere ışığı artar, gözler aydınlanır.
- **Duygu ışığı (`bar`):** yatay beyaza değil lilaya çekilir (`mix(gövde, lila, .35·bar)`); logo yatayı ayrı bir beyaz çubuğa dönüşmez. Dinlenme ışığı .45'te tavanlanır, nefes nabzı ±%5'tir ve konuşurken susar.
- **Titreme (`jitter`):** ölçüşemez düşük frekanslı sinüsler (~6–14 Hz), zarf sabit; bölümün hangi karesinde olursa olsun aynı titrer.
- **Idle (hiç donmaz):** yalnızca nefes (tabandan sy ±%0.7), yatay ışığında hafif (±%5) nefes nabzı, bakış kayması ve tohumlu göz kırpma (3 kare kapanır, 3 kare açılır; kapalı göz ince lila çizgi olarak kalır). Silüet dinlenmede logoyla aynı kalır (bacak salınımı yok).

## 4. Pozlar (sözleşme)
- `stand`: normal duruş. `bust`: kadro kuralıyla aynı ölçek; sahnedeki `y` **kesim çizgisidir** (yatayın hemen altı, rig y=292). Ayaklar kırpılır, zemin gölgesi kapalıdır (`groundShadow` ile açılabilir). Görünen boy `STARI_METRICS.bustHeight` ≈ 329 px (scale=1).
- `sit`: oturma yerine yerleşik ve alçalmış duruş. spread +6 (bacakta ×0.6, sınır ±10°), stretch −0.3, zıplama/süzülme kapanır. `poseFrom="stand"` + `poseMix` ile yumuşak geçer.
- `stand-back`: arkadan görünüş. A aynalanır (harfin arkası), pencere kararır, gözler gizlenir, gölge ve rim aynalanır. `poseFrom="stand"` + `poseMix` ile **dönerek** geçer: yatayda `|cos(π·bw)|` (en az %12) basılır, en ince anda (bw .5) aynalanır, gözler/pencere ışığı/işaretler ilk yarıda söner. Tek karede sıçrama yok.
- `arms` yok sayılır. `headTilt` bacakların toplu yaslanmasına çevrilir (ayaklar yerde; ±10 güvenli). `headTurn` gözleri kaydırır ve gövdeyi %5'e kadar daraltır. `flip` aynalar. `rim` kenar ışığının rengini ve yönünü belirler (karşı kenarda lila ışık yok: lime üstünde lila grileşir).
- **Bakış uzayı:** `lookX` prop'u **ekran uzayındadır** (Hasan gibi; flip'te çevrilir, `lookX=1` her zaman ekranın sağı). Duygunun kendi bakışı (ör. dinlemede ses yaylarına, merakta düşünce noktalarına) **rig uzayındadır** ve gövdeyle birlikte aynalanır; flip'te de gözler işarete bakar.
- `edge`: açık zeminde 1.4 px'lik `shade(lime, 0.35)` kontur (STYLE.md: komşu rengin bir ton koyusu).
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
| Gözler, pencere ışığı (yalnızca pencere içinde; çerçeve konturu yok), konuşma halesi (gövdenin altında, pencereye kırpılı), duygu ışığında yatay tonu (İKİZ lilası) | `#DCB7FA` |
| Allık (şefkat/utanma, pencere içinde, keskin kenarlı) | `#FFB8E6` |
| Parıltı (tek geniş hale, `screen`) | `#DFFF9A` |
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
<Stari x={860} y={1700} pose="stand" scale={0.45} mouth={rhubarb[frame]} />   // ya da talkLevel={yumuşatılmış genlik}
<Stari x={860} y={1700} pose="stand" scale={0.45} feel="dinleme" feelFrom="notr" exprMix={crossfade(frame, 60, 12)} />
```
- Bileşen bir SVG `<g>` döndürür; sahnenin `<svg>` öğesinin içine konur. Tamamen deterministiktir (`useCurrentFrame`, tohumlu sinüs).
- Ton: güven veren ve sakin. Ürkme "şaşırdı, dikkat kesildi" diye okunur, korku tonu yoktur. Gözlerde her pozda parlama noktası durur, "karanlıkta göz" görüntüsü oluşmaz.
- Yapma: A'yı bükme, logoda olmayan şekil (yıldız, kol, ağız) ekleme, lime ve lila dışında gövde rengi kullanma.

## 8. Bilinen sınırlar
- Kalın ayak açılınca zemin çizgisinde kırpılır (taban düz basar); en geniş açılmada ayak birkaç birim kısa görünür.
- Açılma tepede kilit taşıyla dolar; çok geniş açılmada (spread > 25) A basıklaşır, pencere tepesi yükselir. Sınırlar rig içinde kenetlenir.
- Tek ayak üstünde dönme yalnızca sallanmada olur; o kısa anlarda öbür ayak birkaç piksel kalkar.

## 9. Görsel üretimi için İngilizce prompt
**Prompt:**
"Stari, a mascot for a structural engineering and urban-renewal firm: a chunky, almost equilateral letter-A shape standing on the ground like a small roof truss, in flat lime green (#CAF776). Its left leg is a thin hairline stroke ending in a small curled foot, its right leg is a thick solid slab with a narrow hard cel-shadow facet along its outer edge, and a thin, perfectly level crossbar joins them near the bottom. The triangular counter of the A is a dark attic window (#05070B) with faint vertical grey piano-key stripes, and two round lavender dots (#DCB7FA) with small white highlights peek out of it as eyes. A soft lavender glow fills the window and the crossbar glows lavender-white when it talks. Warm thin rim light (#FFD08A) on the right edge, a soft warm highlight on the left edge. No mouth, no arms, no outlines, no star shapes; small sparkles are simple circles in lime and lavender. Calm, friendly, trustworthy, standing on a deep navy background (#0E1B2C) with a soft ground shadow."

**Style sentence:**
"Modern flat 2D vector, no black outlines, three tones per surface (base, cool cel shadow, warm light) with a subtle gradient, thin warm rim light, crisp geometric silhouette faithful to the Star İkiz logo's Art Deco letter A, deep navy backdrop."
