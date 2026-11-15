# Elif — Mühendis Anlatıcı

**Rol:** Serinin anlatıcısı. İnşaat mühendisi; riskli yapı, güçlendirme ve kentsel dönüşümü sade dille anlatır.
**Yaş / cinsiyet:** 32, kadın. **Kişilik (3 kelime):** güven veren · net · sıcak.
Kurgusal bir karakterdir; gerçek bir kişiye benzemez.

## İmza öğeler (her pozda, arkadan da görünür)
1. **Sarı baret:** parlak plastik yansımalı, ortası kabartmalı (sırt) kubbe, geniş siper.
2. **Reflektör şeritli turuncu iş yeleği:** önde V yaka + fermuar + göğüs cebinde mavi kalem. Önde iki dikey + iki yatay gümüş şerit, arkada iki dikey + iki yatay şerit.
3. **Koyu kahve at kuyruğu:** baretin altından, ensede petrol rengi tokayla toplanır; önden sağda omuza iner, arkadan sırtın ortasına sarkar. Önde yana taranmış kâkül + iki şakak tutamı.

Yeleğin altında **petrol/teal gömlek** (kollar dirsek altına kıvrık, yaka yeleğin üstünde), **koyu gri pantolon**, **kahve iş botu**. İmza obje: **tablet** (ekranında genel bir bina kesiti + yeşil onay işareti; marka yok). Küçük altın küpe. İmza renk: **turuncu**.

## Palet (`ELIF_COLORS`, `src/characters/Elif.tsx`)
| Öğe | Hex | | Öğe | Hex |
|---|---|---|---|---|
| Ten (sıcak orta) | `#C98D66` | | Gömlek (petrol) | `#23858B` |
| Saç (koyu kahve) | `#3B2420` | | Pantolon (koyu gri) | `#4B505A` |
| Baret (sarı) | `#F5B83D` | | Bot / taban | `#7A4B2A` / `#2E2622` |
| Yelek (turuncu) | `#EC6A25` | | Göz bebeği (iris) | `#6B3E22` |
| Reflektör (gümüş) | `#CCD4DB` + parlama `#F4F7FA` | | Kaş / kirpik | `#2F1B16` / `#2A1612` |
| Dudak | `#B8645A` | | Toka | `#1B5E63` |
| Sandalye ahşap / metal | `#A06E40` / `#8893A0` | | Tablet gövde / ekran | `#2A3340` / `#173447` |

Her yüzeyde 3 ton: ana renk + `shade()` gölge (cel, ışığın tersi) + `tint()` ışık bandı; üstte çok hafif dikey gradyan ve ince rim (varsayılan `#FFD08A`, sağ üstten). Siyah dış çizgi yok.

## Kullanım
```tsx
import {Elif, elifAnchors} from '../characters/Elif';
// Elif bir SVG <g> döndürür → sahnenin <svg viewBox="0 0 1080 1920"> içine koyun.
<Elif x={540} y={1700} scale={1} pose="stand" expr="happy" arms="explain" mouth={viseme} seed={2} />
```
- **x, y:** ayak tabanının ortası. `sit` pozunda da **zemin** noktasıdır (sandalye ayakları ve botlar y'de); `bust` pozunda kesim çizgisinin ortası (gövde bel hizasından kesilir, scale=1'de yükseklik ≈ 380 px — yakın plan için scale 2–3 verin).
- **Pozlar:** `stand` (3/4 önden), `stand-back`, `sit` (sandalye karakterin parçası), `bust`.
- **İfadeler:** neutral, happy, sad, surprised, tired, teary, laugh, worried, thinking.
- **Kollar:** rest, point (sağa işaret), wave, explain (avuçlar açık), hands-mouth, prop (tablet: sol el tutar, sağ işaret parmağı ekrana dokunur; bakış otomatik tablete iner).
- **Ağız:** Preston Blair A–H + X; verilmezse ifadeye uygun kapalı/açık ağız.
- **Canlılık:** otomatik göz kırpma (`seed` ile faz), nefes (1–2 px), hafif baş salınımı, at kuyruğu salınımı.
- **Opsiyonel uzantılar (`ElifProps`):** `exprFrom?: Expr`, `exprMix?: number` → iki ifade arasında parametrik çapraz geçiş (`crossfade(frame, start, 12)` ile kullanın).
- **Çapalar:** `elifAnchors.head(p)` → baş merkezi (kamera kadrajı); `elifAnchors.hands(p)` → `{left, right}` avuç noktaları (`left` = flip=false iken ekranın solundaki el). `characterHead` / `characterHands` takma adları da export edilir.
- **Rim:** `rim={{color, side}}` ile sahne ışığına uydurun; `flip` rim tarafını sahne koordinatında korur.

## Görseller
- `../karakter_gorselleri/1_elif.png` — portre (1080×1350)
- `../karakter_gorselleri/1_elif_sayfa.png` — geliştirme sayfası (pozlar, ifadeler, ağızlar, kollar, ölçek)
- Yeniden üretmek: `npx remotion still src/dev/elif-entry.tsx ElifSheet … --frame=20 --scale=0.5` (ayrıca `ElifHero`, `ElifIdle` 90 kare).

## Görsel üretim promptu (Midjourney vb.)
**Ortak stil cümlesi (tüm karakterler):**
> Modern flat 2D vector cartoon, no black outlines, shapes separated by colour and tone, three tones per surface (base, cool cel shadow, warm light), hard-edged cel shading with a very subtle gradient, thin warm rim light from the upper right, soft rounded bezier shapes, stylised proportions with head-to-body ratio about 1:5, big expressive eyes with white, iris and highlight, bold expressive eyebrows, deep navy background #0E1B2C, clean educational explainer style.

**Elif:**
> Elif, a friendly 32-year-old female civil engineer and narrator, warm medium skin, big warm brown eyes, bold dark brown eyebrows, small nose, gentle confident smile, dark brown hair in a ponytail coming out from under a glossy yellow hard hat with a centre ridge, side-swept fringe, tiny gold stud earring; bright safety-orange work vest with silver reflective stripes (two vertical, two horizontal), V-neck with zip and a blue pen in the chest pocket, teal petrol-blue shirt with collar and sleeves rolled to the forearm, dark grey work trousers, brown leather work boots; holding a tablet showing a simple building section drawing; standing in a three-quarter view, trustworthy, clear and warm personality. Fictional character, not resembling any real person.

Tutarlılık için `1_elif.png` dosyasını "image reference" (karakter referansı) olarak yükleyin.
