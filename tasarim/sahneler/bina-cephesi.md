# Bina cephesi / sokak — mekân notu

**Kod:** `egitici-animasyonlar/src/sets/Street.tsx` (`Street`, `STREET`, `streetFrameRect`, `StreetCharacterGrade`) · alt parçalar `src/sets/bina-cephesi/`
**Geliştirme sayfası:** `src/dev/sets/StreetSheet.tsx` · giriş `src/dev/sets/bina-cephesi-entry.tsx` (StreetSheet, StreetHero, StreetHero9x16)
**Görseller:** `../sahne_gorselleri/2_bina-cephesi.png` (16:9 kahraman kare, gündüz) · `2_bina-cephesi_dikey.png` (9:16) · `2_bina-cephesi_aksam.png` · `2_bina-cephesi_kesit.png` (xray + kısa kolon vurgusu) · `2_bina-cephesi_sayfa.png` (geliştirme sayfası)

## Amaç ve duygu
Seyirciye "bu bizim sokağımız, bu bizim binamız" dedirten tanıdık bir Balıkesir sokağı. Sıcak, güvenli, gündelik bir hava var: çamaşır asılı balkon, saksıda sardunya, merdivende kedi, köşede bakkal. Korku yok. Sorun, binanın içinden **kesit açılımı** (xray) ile sakin ve öğretici bir dille gösterilir: yumuşak kat (zemin kattaki dükkân vitrini) ve kısa kolon (bodrumdaki bant pencereler).

## Kritik objeler (hikâye için okunmalı)
| Obje | Nerede (set koordinatı) | Not |
|---|---|---|
| **Bodrum bant pencereleri** | `STREET.bandWindows` → bant1 x856, bant2 x1036, bant3 x1216; y 1515, w 148, h 34 | Kaldırımın hemen üstünde, kirişin hemen altında. "Kısa kolon" bölümünün ana objesi. Karakterler bunların önünde durmaz (bkz. spot'lar). |
| **Kısa kolon** | `STREET.shortColumn = 'B2'` (aks x=1020); serbest boy `columns[B2].free` = y 1512–1549 | İki yanında bant pencere var. `highlightColumn="B2"` ile kesitte nabız gibi parlar, yanında serbest boy ölçü çizgisi çıkar. B3 de iki yanı pencereli; B1, B4 tek yanlı. |
| **Zemin kat dükkânı (yumuşak kat)** | `STREET.shopFront` x854–1366, cam y1394–1490 | Geniş vitrin, tente, yazısız tabela. Kesitte zemin katta dolgu duvar yoktur (yalnız kesikli cam çizgisi), üst katlarda tuğla dolgu vardır. Vurgu: `Z1..Z5`. |
| **Taşıyıcı sistem** | `STREET.columns` (B1–B5 bodrum, Z1–Z5 zemin, K1–K5 normal katlar), `building.slabs` | Kesit renkleri seri standardı: kolon krem `#F4F1EA`, kiriş turuncu `#F2A93B` (kolon genişliğinden derin), döşeme `#DCD5C6`, iç hacim açık lacivert `#2E4560 → #3A5676` (gündüz anahtarını bozmaz), tuğla dolgu `#4A6584`. Zamandan bağımsızdır. |
| Stari'nin balkonu | `STREET.stariBalcony` (1. kat, 3. açıklık) | Parapet ön katmanda tekrar çizilir. |
| Çınar gövdesi | `STREET.tree`, `STREET.occluders[treeTrunk]` (x ≈ 236–368, baseY 1905) | Gövde **ön katmandadır**: arkasından geçen karakteri (ayak y < 1905) örter. Kanopi arka katmanda (bütün başların üstünde). |
| Klimalar, uydu çanakları, su depoları, güneş enerjili ısıtıcı | `acUnits`, `roofTanks` | Balıkesir apartmanı imzası. |

## Işık kaynakları
- **Gündüz:** güneş sağ üstten ve hafif önden. Cephede büyük form ışığı var: sağ kenar sıcak (`#FFE9C2`, screen), sol kenar soğuk (`#6C7FA8`, multiply), sağ pilastır ve parapet kenarında ışık şeridi. Balkon ve klima gölgeleri cepheye **sol-alta eğik** düşer, lamba direği ve ağaç gölgesi kaldırımda sol-arkaya uzanır. Güneş hüzmeleri **arka katmanda** (bina önünde, karakterlerin arkasında); ön katmanda yalnızca tek, çok soluk bir hüzme kalır, yüzleri ve bant pencereleri yıkamaz. Havada polen zerreleri, çınarın altında benekli gölge var.
- **Komşu binalar (hava perspektifi):** bütün renkleri gökyüzü pusuna çekilir (gündüz `#D5E7EE` %20, akşam `#6E5579` %25). Çerçeveler duvarın açık tonu (beyaz değil), cam doygunluğu düşük; kepenkler (≈%30, tohumlu yüksekliklerde), kapalı perdeler, bir karanlık daire ve iki camlı balkon kutusu tekrarı kırar. Akşam komşu pencerelerin yalnız ≈%40'ı, kısık yanar: ana bina en parlak ışıklı kütle kalır.
- **Akşam:** gökyüzü mor-lacivertten turuncu ufka geçer (`#283158 → #6E5579 → #E99A5E`). Dünya renkleri sıcak kahve-bej tona çekilir (rehber: `#B9946E` mantığı); üstüne iki ışık geçişi gelir: (a) üst katlara soğuk mor gök ışığı (`#7A6AA8`, multiply, 1. katta söner), (b) her yanan pencerenin ve dükkân alnının altında sıcak taşma (`#FFC27A`, screen). Ana binada pencerelerin ~%60'ı yanar (`#FFD08A`), bir pencerede TV mavisi titrer. Dükkânın ışığı kaldırıma ve yola taşar. Sağdaki sokak lambası (`#FFD08A`) bir ışık konisi, bir hale ve kaldırımda bir havuz oluşturur, çevresinde pervaneler uçar. Giriş apliği ve uzak lamba da yanar.
- **Karakter kenar ışığı:** her iki zamanda da **sağ üstten**: `rim={STREET.rim[time]}` (gündüz `#FFD08A`, akşam `#FFC27A`). Akşam sahnelerinde karakterleri `<StreetCharacterGrade time="evening">` içine alın; bu sarmalayıcı karakterlerin tonunu ortam ışığına indirir.
- `glow` (0..1) bütün lamba ve pencere ışıklarını kısar. `focus` (0..1) arka planı (gökyüzü, binalar, kesit) bulanıklaştırır. Ön kaldırım ve karakter düzlemi net kalır.

## Zamanlar
`time="day"` (ana zaman) ve `time="evening"`. `morning` ve `night` da çalışır (palet + grade hazır) ama asıl tasarlanan iki zaman bunlardır.

## Sabitler, noktalar, kadrajlar
- Set boyutu 2400×2400. Çizim her yönde ~420 px taşkın. Tek noktalı perspektif kullanılır: ufuk `horizonY = 1490`, kaçış noktası x = 1200.
- `floorY = 1840` (ön kaldırım), `characterScale = 0.46` (boy ≈ 377 px). Derinlik için `STREET.scaleAt(y)` kullanın: bina önündeki kaldırımda (y≈1586) ölçek ≈ 0.13.
- **Spot'lar** (`STREET.spots`, hepsi `{x, y, scale, facing}`):
  - `elif` (690, 1840) sağa bakar, `hasan` (1520, 1840) sola bakar (flip). İkisi de bant pencerelerin x aralığının (856–1364) dışında durur; Elif `arms="point"` ile gösterdiğinde parmak ucu bant1'in ≈ 15 px solunda biter (pencereyi örtmez), bakışı `lookY ≈ 0.1` (pencereler göğüs hizasında). Kafaları her zaman ufkun hemen üstünde kaldığı için, bant pencerelerin önünde duran her karakter onları örter. Bu yüzden kısa kolonu anlatırken bu iki spot'u kullanın.
  - `hasanDikey` (1410, 1840): 9:16 `ikili` kadrajında Hasan bunu kullanır (klasörü sağdaki Reels/TikTok düğme sütununun dışında kalır).
  - `nermin` (1740, 1860), `onSol` / `onSag` (y 2010, ölçek ≈ 0.68, boy ≈ 560 px; tek kişilik orta plan, **yalnız** `frames.*.onSol` / `frames.*.onSag` kadrajlarında, diğer yatay kadrajlarda ayaklar kadraj dışında kalır), `binaOnu` (1630, 1574; uzak figür ≈ 90 px, kapı 92 px; uzak lambadan ve cephe kenarından açıkta), `agacArkasi` (356, 1840; çınar gövdesinin yarı arkası, örtme testi).
  - `stariBalkon`: küpeştenin üstünde (y = railTop − 4, **scale 0.17** ≈ 61 px; tepesi 1223, üst balkonun döşeme ucunun altında). **Çıkış animasyonu:** Stari'nin y'sini `stariBalcony.hiddenY` (floorY + 70) değerinden `spots.stariBalkon.y` değerine taşıyın ve Stari'yi `<clipPath>` içinde `stariBalcony.clip` dikdörtgeniyle kırpın (y = üst balkonun döşeme ucu altı 1216 → bu balkonun döşemesi 1334; Stari üst balkonun önüne asla çıkmaz). Stari parapetin arkasından yükselir. Gözleri gövdenin alt kısmında olduğu için "yarı saklanma" pozu okunmaz; küpeşteye tam çıksın. Ekranda okunması için `frames.*.stariBalkon` (zoom 4.2 → ≈ 255 px).
  - **Stari ve kesit:** kesit açılırken balkon kesitin altında kalır. Stari kesitten **önce** balkondan çıkmalıdır; `STREET.stariBalcony.visible(xray)` false olduğunda Stari'yi çizmeyin (ya da önceden soldurun).
- **Kamera kuralı:** `CameraFrame {x, y, zoom}` → görünür pencere = çıktı boyutu / zoom (yatay 1920×1080, dikey 1080×1920). Pencereyi `streetFrameRect(frame, 'horizontal' | 'vertical')` set koordinatında dikdörtgen olarak verir.
  - Yatay: `genis` (0.8, merkez 1200/1272: çatıdan ön kaldırıma, alt kenar 1947), `orta` (1.2, merkez 1110/1480: iki karakter tam boy ≈ 450 px + zemin kat + bodrum, alt kenar 1930 — ayak altında zemin ve temas gölgesi kalır; **kahraman kare** bundan üretilir), `bina` (1.0: kesit için), `zeminKat` (1.9), `kisaKolon` (3.2), `stariBalkon` (4.2), `elifYakin` (2.2), `onSol` / `onSag` (1.35: ön spot'lar).
  - Dikey: `genis` (0.8), `ikili` (1.0, merkez 1120/1330, Hasan `hasanDikey` ile; **dikey kahraman kare**), `bina` (1.25), `zeminKat` (1.6), `kisaKolon` (2.6), `stariBalkon` (4.2), `elifYakin` (2.0), `onSol` / `onSag` (1.3).
  - 9:16 güvenli bölge (geliştirme sayfasında kırmızı örtü): üst 220, alt 380, sağ 140 çıktı pikseli. Önemli karakter parçaları ekran x ∈ [60, 940] içinde.

## Katman ayrımı (set ↔ karakter)
```tsx
<Street layer="back" time="day" xray={x} highlightColumn="B2" />
<StreetCharacterGrade time="day">{/* Elif, Hasan, Nermin, Stari — STREET.spots ile */}</StreetCharacterGrade>
<Street layer="front" time="day" xray={x} />
```
- **Arka katman (set):** gökyüzü, bulutlar, kuşlar, iki sıra tepe, uzak şehir bandı ve blokları, ufuk pusu, iki komşu bina (yan cepheleri perspektifte), ana bina, güneş hüzmeleri, kesit açılımı, zemin (kaldırımlar, yol, bordür, düzensiz asfalt yaması ve çatlaklar, hissedilebilir şerit, ağaç çukuru ızgarası), park etmiş araba, kedi, elektrik direği ve kablolar, uzak lamba, yol kenarı dubaları, çınar **kanopisi**, ön lamba ve ona asılı çöp kutusu.
- **Ön katman (set):** Stari balkonunun parapeti, **çınar gövdesi**, tek soluk hüzme, lamba haleleri ve ışık konisi, toz zerreleri, düşen yaprak, bulanık ön plan (sol üstten sarkan yapraklar, sol altta 3 tonlu beton saksıda taşan çalı, altta iki duba — x 470 ve 1960, ön spot'ların üstüne düşmez).
- **Karakterde kalanlar:** zemin temas gölgesi, tablet ve klasör gibi el objeleri, kenar ışığı.
- **Kesit (xray):** `xray` 0→1 arasında kesit **alttan yukarı silmeyle** açılır (40 px yumuşak kenar, silme cephesinde sıcak tarama çizgisi `#FFE7B0`). Silme çizgisinin altında cephe tamamen örtülür, çift pozlama olmaz; `xray=1` temiz bitiş. 12–20 karelik `crossfade` önerilir. `STREET.xrayWipeY(xray)` silme y'sini, `STREET.xrayCover(y, xray)` bir objenin örtülme oranını verir. Zemin altı (bodrum, radye, toprak) yırtık bir "kesit çizgisi" kenarıyla zemine oyulmuş açıklık olarak görünür: koyu dudak `#2E241C`, iç gölge, krem kesikli kesit sınırı, altta kalan bordür/yol izleri %25. Kesitte hayalet bağlam kalır: balkon çıkmaları, dükkân tabelası/tentesi, giriş sundurması ince krem çizgi (%35). Kedi ve Stari parapeti silme çizgisi geçince kaybolur. Vurgu kolonunun parıltısı geniş kadrajda da seçilir (blur 10).

## Canlılık (kareler hiç donmaz)
Bulutlar sürüklenir, kuşlar kanat çırpar, çınar ve çalı sallanır, çamaşırlar dalgalanır, klima pervaneleri döner, güvercin başını sallar, kedi kuyruğunu oynatır ve kulağını kıpırdatır. Yaprak düşer, toz zerreleri tohumlu sinüsle süzülür. Akşam lambalar hafifçe titrer, TV ışığı oynar, pervaneler uçar. Bütün hareketler deterministiktir (`useCurrentFrame` + `seed`; `Math.random` / `Date` yok).

## Kontrol listesi (rehber §12)
- Ölçek: giriş kapısı ≈ 2 m ve kat yüksekliği ≈ 2,8 m bina düzleminde. Karakterler ön kaldırımda 1,65 m; perspektif oranı tutarlı (`scaleAt`).
- Işık yönü: güneş ve lamba sağda, karakter kenar ışığı sağ üstten; cephede sağ sıcak / sol soğuk form ışığı.
- Katman: çınar gövdesi ön katmanda; sayfadaki "Arka + ön katman" panelinde Elif gövdenin yarı arkasında.
- Kritik objeler: bant pencereler ve kısa kolon her spot'ta açıkta. Yazı yok (tabela yazısız, adres ve marka yok).
- Dikey kırpma: `genis` ve `ikili` kadrajlarında iki karakter de güvenli bölgede, bina ortalanmış.
- Hata ayıklama yazısı ya da yer tutucu yok. Etiketler yalnızca geliştirme sayfasında.

## Görsel üretim promptu (İngilizce)
**Ortak stil cümlesi (tüm mekânlar):**
> Modern flat 2D vector animation background, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool purple-tinted shadow, warm highlight), hard-edged cel shading with a very subtle gradient, warm key light from the upper right, soft atmospheric depth with three planes (blurred foreground, sharp midground, hazy background), gentle light beams and floating dust motes, clean educational explainer look, series palette navy #0E1B2C, construction orange #F2A93B, cream #F4F1EA.

**Bina cephesi / sokak:**
> A typical Turkish (Balıkesir) neighbourhood street seen straight-on from the opposite pavement: in the centre a six-storey reinforced-concrete apartment block with warm cream plaster and terracotta floor bands, white PVC windows with roller-shutter boxes and pastel curtains, projecting balconies with solid terracotta parapets (red geraniums in pots, laundry on a line, one glazed-in balcony, a satellite dish), outdoor AC units with white pipes, a rain downpipe, rooftop parapet with white cylindrical water tanks, a solar water heater, a satellite dish, a TV antenna and a small stair penthouse; the ground floor is a small grocery shop with wide glass shop windows, a green-and-cream striped awning and a blank green fascia (no text); a raised basement with narrow horizontal band windows with thin security bars just above pavement level; an apartment entrance with aluminium double doors, a small canopy and steps with handrails, a ginger cat sitting on the steps. Neighbouring buildings: an older four-storey sage-green house with a hipped terracotta tile roof on the left and a newer seven-storey grey-blue block with a closed roller shutter on the right, with side walls visible in perspective; a concrete utility pole with sagging cables, a small street lamp, a parked generic blue hatchback. Foreground: grey paved sidewalk with a yellow tactile strip and black bollards, a large plane tree with mottled bark on the left framing the top corner, a modern curved street lamp with a hanging green litter bin on the right, fallen leaves. Distant hazy hills with small buildings. Daytime: clear blue sky with soft cumulus, sun from the upper right. (Evening variant: purple-to-orange dusk sky, warm lit windows #FFD08A, glowing shop window spilling light onto the street, street lamp cone and pool of light.) No people, no logos, no readable text, no real brands. 16:9 and 9:16 safe composition with the building centred.

(Kesit varyantı için ek: "cutaway x-ray view of the same building revealing the reinforced-concrete frame: cream columns, orange beams, light slabs, muted blueprint-blue interior with brick infill walls on upper floors, an open ground floor with only glass (soft storey) and short basement columns beside the band windows, foundation raft below ground revealed through a torn section-line opening in the pavement.")

İpucu: Tutarlılık için `2_bina-cephesi.png` dosyasını "image reference" olarak yükleyin. Görseli kullanıcı onayı olmadan hiçbir yere yüklemeyin.

## Bilinen zayıflıklar
- Cephe tamamen önden (tek noktalı perspektif) çizildi. Ters açı ya da köşeden 3/4 bakış için ayrı bir set gerekir.
- Kısa kolon, bina düzleminde küçük kalır (bant pencere ≈ 34 px yükseklik). Anlatım için `kisaKolon` kadrajı (zoom 2.6–3.2) veya kesit + vurgu kullanın.
- Karakterlerin akşam tonlaması `StreetCharacterGrade` ile basit bir renk çarpanıdır. Karakterin kendi ışık modeli değildir.
- Ön kaldırımın alt kısmı (y > 2000) sade. Dikey geniş planda altyazı alanı olarak bırakıldı.
- `binaOnu` figürü bina düzleminin ≈ 0,3 m önünde durduğu için kapıya göre biraz büyük okunur (≈ 90 px / 92 px). Tam bina düzlemi için `STREET.scaleAt(1560)` (≈ 75 px) kullanın.
- Kesitin zemin açıklığı karikatür bir uzlaşmadır: gerçekte ön kaldırım bodrumu örterdi.
