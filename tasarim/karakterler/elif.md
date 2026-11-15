# Elif — Mühendis Anlatıcı

**Rol:** Serinin anlatıcısı. İnşaat mühendisi; riskli yapı, güçlendirme ve kentsel dönüşümü sade dille anlatır.
**Yaş / cinsiyet:** 32, kadın. **Kişilik (3 kelime):** güven veren · net · sıcak.
Kurgusal bir karakterdir; gerçek bir kişiye benzemez.

## İmza öğeler (her pozda, arkadan da görünür)
1. **Sarı baret:** inşaat bareti — parlak plastik yansımalı kubbe, ortada sırt + iki yan kaburga, **bakış yönüne çıkan kısa ön siper** (altı koyu hilal), yanlarda/arkada ince kenar. Siper genişliği omuz genişliğini geçmez.
2. **Reflektör şeritli turuncu iş yeleği:** önde V yaka + fermuar + göğüs cebinde mavi kalem. Önde iki dikey + iki yatay gümüş şerit, arkada iki dikey + iki yatay şerit.
3. **Koyu kahve at kuyruğu:** baretin altından, ensede petrol rengi tokayla toplanır; önden sağda omuza iner, arkadan sırtın ortasına sarkar. Önde yana taranmış kâkül + iki şakak tutamı.

Yeleğin altında **petrol/teal gömlek** (kollar dirsek altına kıvrık, yaka yeleğin üstünde), **koyu gri pantolon** (paçası botun üstüne hafif açılır), **sağlam taba iş botu** (yüksek konç, yuvarlak çelik burun kapağı, kalın tırtıklı taban + açık renk taban dikişi). İmza obje: **tablet** — arduvaz gri sağlam kılıf + **marka turuncusu köşe tamponları** (ekranında genel bir bina kesiti + yeşil onay işareti; marka yok). Yanda sarkıtılırken ekranı hafif dışa dönük durur, lacivert zeminde kaybolmaz. Küçük altın küpe. İmza renk: **turuncu**.

## Palet (`ELIF_COLORS`, `src/characters/Elif.tsx`)
| Öğe | Hex | | Öğe | Hex |
|---|---|---|---|---|
| Ten (sıcak orta) | `#C98D66` | | Gömlek (petrol) | `#23858B` |
| Saç (koyu kahve) | `#3B2420` | | Pantolon (koyu gri) | `#4B505A` |
| Baret (sarı) | `#F5B83D` | | Bot (taba) / taban | `#9A6234` / `#3B302A` |
| Yelek (turuncu) | `#EC6A25` | | Göz bebeği (iris) | `#6B3E22` |
| Reflektör (gümüş) | `#D3DAE0` + parlama `#F6F9FB` | | Kaş / kirpik | `#2F1B16` / `#2A1612` |
| Dudak | `#B8645A` | | Toka | `#1B5E63` |
| Sandalye ahşap / metal | `#A06E40` / `#8893A0` | | Tablet kılıf / tampon / ekran | `#5C6878` / `#F2A93B` / `#173447` |

Her yüzeyde 3 ton: ana renk + `shade()` gölge + `tint()` ışık; **tasarlanmış cel gölgeler** (uzak yanak terminatörü, yelek uzak yanı, yeleğin pantolona, kolun yeleğe, siperin at kuyruğuna düşen gölgeleri) + yedek otomatik cel bandı + çok hafif dikey gradyan. Siyah dış çizgi yok.
**Rim:** parça parça değil, karakterin silüetine SVG filtresiyle (varsayılan `#FFD08A`, sağ üstten); iç kenarlarda çizgi oluşmaz. Bant hafif bulanıktır ve rengi **üstüne boyamaz, alttaki yüzeyi aydınlatır** (teal'de açık teal, turuncuda sıcak açık turuncu). Gövde/baş tam güçte, bacaklar ~%40 güçte (ışık aşağı doğru söner). Filtre bölgesi poza göre sıkı tutulur (performans). Reflektör şeritler yeleğin turuncu gölgelerinin üstünde, kendi nötr tonlarıyla çizilir (net kalır).

## Yapı (3/4 ve vücut dili)
- Gövde gerçek 3/4: frontal path'ler `mkWarp(turn)` ile bükülür (uzak yarı sıkışır, V yaka/fermuar uzak tarafa kayar); uzak kol gövdenin arkasında başlar, yeleğin kol oyuğu kol köklerinin önündedir.
- Ayakta **contrapposto:** yakın bacak ağırlığı taşır (düz), uzak bacak rahat (diz içe, ayak dışa ve 5 px geride); kalça ve omuz hattı ters yönde hafif eğik. Botların burnu bakış yönüne bakar.
- Silüet: omuzlar baretten geniş, yelek belde daralıp etekte hafif açılır, pantolonda kalça kavsi.
- Oturma: kalça eklemi oturağın üstünde, uyluklar bakış yönüne uzanır, eller uyluklarda; sandalye karakterin parçası.

## Kullanım
```tsx
import {Elif, elifAnchors} from '../characters/Elif';
// Elif bir SVG <g> döndürür → sahnenin <svg viewBox="0 0 1080 1920"> içine koyun.
<Elif x={540} y={1700} scale={1} pose="stand" expr="happy" arms="explain" mouth={viseme} seed={2} />
```
- **x, y:** ayak tabanının ortası. `sit` pozunda da **zemin** noktasıdır (sandalye ayakları ve botlar y'de); `bust` pozunda kesim çizgisinin ortası (gövde bel hizasından kesilir, scale=1'de yükseklik ≈ 380 px — yakın plan için scale 2–3 verin).
- **Pozlar:** `stand` (3/4 önden), `stand-back`, `sit` (sandalye karakterin parçası), `bust`.
- **İfadeler:** neutral, happy, sad, surprised, tired, teary, laugh, worried, thinking.
- **Kollar:** rest (dirsekler hafif bükük), point (sağa işaret), wave, explain (avuçlar açık), hands-mouth (açık avuçlar çenenin önünde, parmak uçları dudak hizasında, burun açıkta; yakın el önde), prop (tablet: sol el tutar, başparmak çerçevede, sağ işaret parmağı ekrana dokunur; bakış otomatik tablete iner). Arkadan `hands-mouth`/`prop`'ta dirsekler dışa açılır, tabletin kenarı görünür.
- **Elif'e özel kol durumu `arms="hip"`** (`ElifArms`): yakın el belde (dirsek dışarıda), uzak el tableti yanında sarkıtır — kahraman/tanıtım pozu. Oturunca `rest` gibi davranır.
- **Ağız:** Preston Blair A–H + X; verilmezse ifadeye uygun kapalı/açık ağız. Açık ağızlarda alt dudak hilali + üst dudak bandı ve **çene düşüşü** (D en çok). B = iki diş sırası + koyu aralık; G = yalnız üst dişler alt dudağa basar; H = dil ucu üst dişlerin arkasında. Ağız 3/4 dönüşe göre daralır. Sakin ifadelerde üst kapak irisin tepesini örter (güven veren bakış); yalnız `surprised`'da irisin çevresinde beyaz halka görünür.
- **Canlılık:** otomatik göz kırpma (`seed` ile faz, periyot `ELIF_BLINK_PERIOD` = 90), nefes (göğüs ölçeği ±0.003 + omuz kalkışı; omuzda ≈ ±1.1 yerel px, kesintisiz — ölçek değerleri yuvarlanmaz), hafif baş salınımı, at kuyruğu salınımı — hepsi 90 karelik periyotlarla → `ElifIdle` döngüye girer.
- **Opsiyonel uzantılar (`ElifProps` = CharacterProps'tan `arms` genişletilmiş):** `arms?: ElifArms` (`'hip'` ek), `exprFrom?: Expr` + `exprMix?: number` → ifade çapraz geçişi (parametreler karışır; ağız ve ^^ gözler opaklıkla eriyerek geçer — `crossfade(frame, start, 12)` ile kullanın), `pxScale?: number` → sanal kamera zoom'u dahil toplam ekran büyütmesi (rim kalınlığı sabit kalsın; ekranda küçük yüzde ağız şekilleri ≈%15 büyür), `rimMode?: 'filter' | 'off'` → kalabalık/uzak çekimde kenar ışığını kapatıp hız kazanın.
- **headTurn:** −1..1, dinlenme 3/4'ünün (−0.35) iki yanında simetrik aralık (−0.95..+0.6); pozitifte at kuyruğu başın arkasına saklanır, rahat bacak yer değiştirir.
- **Çapalar:** `elifAnchors.head(p, frame?)` → baş merkezi (boyun pivotu etrafında baş eğimi, ifade eğimi/düşüşü ve contrapposto dahil; `frame` verilirse nefes + idle da); `elifAnchors.hands(p, frame?)` → `{left, right}` avuç noktaları (`frame` ile el sallama salınımını izler). `left`/`right` çizimin flip'ten önceki sol/sağıdır; flip=true iken ekran tarafları yer değiştirir. `characterHead` / `characterHands` takma adları da export edilir.
- **Rim:** `rim={{color, side}}` ile sahne ışığına uydurun; `flip` rim tarafını sahne koordinatında korur.

## Görseller
- `../karakter_gorselleri/1_elif.png` — portre (1080×1350)
- `../karakter_gorselleri/1_elif_sayfa.png` — geliştirme sayfası (pozlar, ifadeler, ağızlar yakın + tam boy ölçeğinde, kollar ayakta + arkadan + oturarak, ölçek)
- Yeniden üretmek: `npx remotion still src/dev/elif-entry.tsx ElifSheet … --frame=20 --scale=0.5` (ayrıca `ElifHero`, `ElifIdle` 90 kare).

## Görsel üretim promptu (Midjourney vb.)
**Ortak stil cümlesi (tüm karakterler):**
> Modern flat 2D vector cartoon, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool cel shadow, warm light), hard-edged cel shading with a very subtle gradient, thin warm rim light from the upper right, soft rounded bezier shapes, stylised proportions with head-to-body ratio about 1:5, big expressive eyes with white, iris and highlight, bold expressive eyebrows, deep navy background #0E1B2C, clean educational explainer style.

**Elif:**
> Elif, a friendly 32-year-old female civil engineer and narrator, warm medium skin, big warm brown eyes, bold dark brown eyebrows, small nose, gentle confident smile, dark brown hair in a ponytail coming out from under a glossy yellow construction hard hat with a centre ridge, side ribs and a short front peak, side-swept fringe, tiny gold stud earring; bright safety-orange work vest with silver reflective stripes (two vertical, two horizontal), V-neck with zip and a blue pen in the chest pocket, teal petrol-blue shirt with collar and sleeves rolled to the forearm, dark grey work trousers, sturdy tan leather work boots with rounded steel toe caps and thick lugged soles; one hand on her hip, the other holding a rugged tablet (slate case, orange corner bumpers) at her side (or showing a tablet with a simple building section drawing); standing in a relaxed three-quarter contrapposto pose, trustworthy, clear and warm personality. Fictional character, not resembling any real person.

Tutarlılık için `1_elif.png` dosyasını "image reference" (karakter referansı) olarak yükleyin.
