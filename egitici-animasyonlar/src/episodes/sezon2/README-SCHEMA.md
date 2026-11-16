# Sezon 2 — Bölüm Yazım Rehberi (veri şeması)

Sezon 2 bölümleri **kod yazmadan, veriyle** yazılır. Her bölüm bu klasörde tek bir `.ts` dosyasıdır ve `index.ts` içindeki `episodes2` listesine eklenir. Motor; setleri (mekânları), karakterleri, kamerayı, dudak senkronunu, alt yazıyı ve geçişleri bu veriden üretir. Her bölüm iki composition olarak kaydedilir: `<id>-dikey` (1080×1920, Reels/TikTok/Shorts) ve `<id>-yatay` (1920×1080, YouTube/web).

Tam örnek: `_demo.ts` (`S2DEMO-dikey` / `S2DEMO-yatay`). Bütün sahne tiplerini, kamera hareketlerini, oyunculuğu ve dudak senkronunu kullanır. Tipler: `src/types.ts` → "SEZON 2".

---

## 0. Marka ve içerik kuralları (önce bunlar)

- **Dil Türkçe.** Büyük harf gerekiyorsa `toLocaleUpperCase('tr-TR')`; metinlerde ş ğ ı İ ö ü ç doğru yazılır.
- **Önce teknik doğruluk.** Yönetmelik adı, madde numarası, tarih, süre, sayı, oran, kurum ya da proje adı **uydurulmaz**. Her olgusal cümle bölümün `sources` listesine `{claim, source, status}` olarak yazılır. `status: 'doğrulanmalı'` olan iddia yayına çıkamaz; onayı Gürkan Bey verir (görsel kararları Özlem Hanım).
- **Güven ve bilgi tonu.** Korku pazarlaması yok: alarm, kırmızı yanıp sönme, çökme, "hemen arayın yoksa…" dili yok. Hasar ve çatlaklar sakin, öğretici bir dille gösterilir.
- **Kişisel veri yok.** Gerçek adres, ad, telefon, tapu bilgisi, müşteri fotoğrafı yok. Arayüzler genel ve `temsilî`dir (e-Devlet ya da başka bir kurumun logosu, rengi, arayüzü taklit edilmez).
- **Otomatik yayın yok.** `status` `'onaylandı'` olmadıkça videoda **TASLAK** filigranı görünür. Render almak yayınlamak değildir; paylaşımı ekip kendisi yapar.
- Süre hedefi: **30–45 sn**. `npm run texts` 45 sn'yi geçen bölümü ve hızlı okunan satırları uyarır.

---

## 1. Bölüm dosyası

```ts
import type {Episode2} from '../../types';

export const s2b04: Episode2 = {
  id: 'S2B04-Duvarda-Catlak',      // harf, rakam, tire → S2B04-Duvarda-Catlak-dikey / -yatay
  number: 4,
  series: 'Yapı Güvenliği 101',
  topic: 'Duvarımda çatlak var: binam riskli mi?',
  status: 'taslak',                // 'taslak' | 'onay-bekliyor' | 'onaylandı'
  scenes: [ /* aşağıdaki sahne tipleri */ ],
  caption: 'Paylaşım açıklaması…',
  hashtags: ['#Balıkesir', '#YapıGüvenliği'],
  sources: [
    {claim: 'Her çatlak aynı anlama gelmez; ayrımı yerinde inceleme yapar.', source: 'Gürkan Bey onayı, 12.12.2026', status: 'doğrulandı'},
  ],
};
```

`index.ts`'e ekleyin: `import {s2b04} from './S2B04-Duvarda-Catlak';` ve `episodes2` dizisine `s2b04`.

---

## 2. Zaman ve satırlar

### 2.1 Satır (`lines`)
Her sahne tipinin `lines` dizisi olabilir. Bir satır hem **alt yazı**, hem **seslendirme metni**, hem de konuşanın **dudak senkronu**dur.

```ts
{by: 'nermin', text: 'Elif Hanım, duvarda bir çatlak fark ettim. Binamız riskli mi?', expr: 'worried', arms: 'explain', bubble: 'Riskli mi?'}
```

| Alan | Anlamı |
|---|---|
| `by` | `'elif' \| 'nermin' \| 'hasan'`. Kadrajda olmasa da olur (dış ses); kadrajdaysa dudakları oynar. |
| `text` | Konuşulan cümle. Alt yazıda en fazla 2 satırlık parçalara bölünür. |
| `dur` | Süre (sn). Verilmezse **otomatik**: `karakter sayısı / 15 + 0,3`, en az 1,2 sn. |
| `pause` | Satırdan önce ek sessizlik (sn). Satırlar arasında zaten 0,25 sn nefes var. |
| `to` | Konuşanın bakacağı kişi ya da `'camera'` (varsayılan: sahnedeki ilk diğer karakter). |
| `expr`, `arms` | Satır başında konuşanın ifadesi / kolu (kısayol; anahtar kare yazmadan). |
| `cam` | Satır başında kamera: kadraj adı (`'nerminMedium'`) → 0,8 sn yumuşak geçiş; ya da `{frame: 'closeUp', move: 'cut'}`. |
| `bubble` | Kısa konuşma balonu (konuşanın başının üstünde). Alt yazı yine görünür. 2–4 kelime. |

**Okuma hızı:** Türkçe için **14–16 karakter/sn** (motor 15 kullanır). Satırı uzun tutacaksanız `dur` verin; `npm run texts` 16'yı aşan satırı uyarır. Kısa ve tek fikirli cümleler yazın; bir satır ≈ 1,5–6 sn. Uzun açıklamayı iki satıra bölün (aynı kişi art arda konuşabilir).

**Sahne süresi:** `seconds` verilmezse `lead` (ilk satırdan önce, varsayılan 0,5 sn) + satırlar + `tail` (son satırdan sonra, varsayılan 0,7 sn). Kamera hareketi ya da giriş için baştaki boşluğu `lead: 2` gibi uzatın.

### 2.2 Zaman yazımı (`at`, `until`)
Sahne içi her zaman alanı ya **saniye** (sahne başından) ya da **satıra bağlı** metindir. Satırlar 1'den sayılır:

| Yazım | Anlamı |
|---|---|
| `1.5` | sahne başından 1,5 sn |
| `'L2'` | 2. satırın başladığı an |
| `'L2+0.5'` / `'L2-0.3'` | 2. satırın başından 0,5 sn sonra / 0,3 sn önce |
| `'L2.end'` / `'L2.end+0.4'` | 2. satırın bittiği an / 0,4 sn sonra |
| `'end'` / `'end-1.5'` | sahne sonu / sonundan 1,5 sn önce |

Satıra bağlı zaman tercih edin: metin değişince oyunculuk ve kamera kendiliğinden kayar.

### 2.3 Geçişler
`transition` bu sahneye **giriş** biçimidir: `'fade'` (varsayılan, 8 karelik çapraz geçiş), `'dip'` (lacivert zemine kısa kararma: mekân ya da konu değişiminde), `'cut'` (sert kesme).

---

## 3. Sahne tipleri

### 3.1 `set-dialog` — mekân + 1–3 karakter + diyalog

```ts
{
  type: 'set-dialog',
  set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 0.25}},
  lead: 1.4,
  cast: {
    nermin: {spot: 'nerminSofa', sofa: true, flip: true, expr: 'worried', arms: 'hands-mouth',
             keys: [{at: 'L1.end', arms: 'rest'}, {at: 'L2+0.4', expr: 'thinking'}]},
    elif:   {spot: 'elifCenter', enter: {from: 'left', at: 0, dur: 1.5}, expr: 'happy'},
  },
  camera: [
    {at: 0, frame: 'wide', move: 'cut'},
    {at: 0.4, frame: 'twoShotWall', move: 'slow', dur: 3},
    {at: 'L2.end-0.6', frame: 'hairlineClose', move: 'ease', dur: 1.2},
  ],
  setKeys: [{at: 'L1', crack: 1, dur: 2.5}],
  callouts: [{at: 'L2.end+0.4', anchor: 'hairline', text: 'duvar–kolon birleşimi'}],
  lines: [
    {by: 'nermin', text: 'Elif Hanım, duvarda bir çatlak fark ettim. Binamız riskli mi?', arms: 'explain', bubble: 'Riskli mi?'},
    {by: 'elif', text: 'Her çatlak aynı anlama gelmez. Gelin, birlikte bakalım.', arms: 'explain'},
  ],
}
```

Alanlar: `set` (bkz. §5), `cast` (§4), `camera` (§6), `setKeys` (§5), `callouts` (§7), `board` (yalnız ofis: tahtada içerik, §3.2'deki biçim), `display` (`'lower-third'` varsayılan: alt yazının üstünde konuşanın adı ve rengi; `'subtitle'`: yalnız metin).

Kamera verilmezse setin konuşma kadrajı kullanılır (giriş `twoShot`, sokak `ikili`/`orta`, ofis `medium`, bodrum `twoShot`, oturma odası `twoShotWall`).

### 3.2 `board` — ofiste Elif tahtada anlatır

```ts
{
  type: 'board',
  board: {
    title: 'Çatlak nerede?',
    layout: 'bullets',                 // 'bullets' | 'steps' | 'checklist' | 'compare'
    diagram: {name: 'crack-types', at: 'L1+0.6', labels: ['duvar', 'kolon']},
    items: [
      {text: 'Sıvada ya da dolgu duvarda mı?', at: 'L2'},
      {text: 'Kolon, kiriş ya da perdede mi?', at: 'L3'},
      {text: 'Ayrımı yerinde inceleme yapar.', at: 'L4'},
    ],
  },
  lines: [
    {by: 'elif', text: 'Önce şuna bakarız: çatlak nerede?'},
    {by: 'elif', text: 'Sıvada ya da dolgu duvarda olabilir.'},
    {by: 'elif', text: 'Kolon, kiriş ya da perdede de olabilir.'},
    {by: 'elif', text: 'Hangisi olduğunu yerinde inceleme gösterir.'},
  ],
}
```

- Madde `at` verilmezse sırayla satır başlarında açılır (1. madde ↔ 1. satır). Konuşulan madde turuncu hapla vurgulanır (`highlight: false` kapatır), geçmiş maddeler hafif söner.
- Varsayılan oyunculuk: Elif yatayda `elifBoard`, dikeyde `elifBoardV` noktasında (45 px içeride; dikey `board` kadrajı tahtayı ve Elif'in baş-gövdesini birlikte alır); her madde açılırken tahtayı **işaret eder** (ön hazırlık + taşma ile), sonra `explain`'e döner ve kameraya bakar. Kendi oyunculuğunuz için `elif: {keys: [...]}` verin.
- Varsayılan kamera: `medium` → ilk maddede tahtaya yavaş push-in (`board` kadrajı) → son maddeden 2,5 sn sonra sahne sürüyorsa geri `medium`. Kendi kameranız için `camera` verin.
- İsteğe bağlı ziyaretçi: `visitor: {who: 'nermin', expr: 'thinking'}` → dikeyde `visitorBoardV` (visitorChairV'nin biraz solu, ~%8 küçük: başı tahtanın alt çerçevesinin altında, yüzü alt yazının üstünde), yatayda `visitorChair` noktasında oturur.
- Zamanlama denetimi: bir kamera / ifade / yürüyüş anahtarı sahne sonundaki çıkış geçişi (sonraki sahne `fade` → son 8, `dip` → son 6 kare) başlamadan yerleşmiyorsa render günlüğüne `[S2 zamanlama]` uyarısı düşer. Satır başına (`at: 'L3'`) bağlı sert kesmeler bir kare önce düşer; alt yazı tam satır başında görünür.
- `time`: `'day'` (varsayılan) · `'morning'` · `'evening'` · `'night'`. `tone: 'dark'` lacivert ekran yüzeyi.
- **Yerleşim kısıtları:** başlık tek satır (≈ 22 karakter). Diyagramlı düzende madde ≤ 35 karakter (2 satır), diyagramsız ≤ 45 karakter. En fazla 4 madde. Elif işaret ederken tahtanın sağ alt köşesi elle örtülür; motor maddeleri o köşenin üstünde tutar.
- `compare` düzeni: `left: {title, items[]}`, `right: {title, items[]}` (sütun başına 2–3 kısa madde). Sol sütun yeşil, sağ turuncu kenarlıdır.
- **Diyagramlar** (`diagram.name`), sade ve sakin animasyonlu; yazıları yalnız sizin verdiğiniz `labels`dır:
  - `frame` — 3 katlı betonarme çerçeve çizilir (kolon, kiriş). Etiket yok.
  - `corrosion` — kolon kesiti: nem okları → donatıda pas halkası → yüzeye çatlak → köşe kabuk atması. `labels` sırası: [nem, pas, çatlak, kabuk atma].
  - `short-column` — iki kiriş arasında kolon; yarım duvar + bant pencere yükselir, serbest boy ölçü çizgisi kısalır, kısa bölümde ince turuncu çizgiler. `labels[0]`: ölçü etiketi.
  - `crack-types` — solda duvar–kolon birleşiminde ince çizgi (yeşil halka), sağda kolon üzerinde çatlak (turuncu büyüteç). `labels`: [sol, sağ].
  - `two-questions` — solda geriye dönük okla bina (yaşanan), sağda ileri okla bina + büyüteç (olası). `labels`: [sol, sağ].
  - `at` (başlangıç; varsayılan sahne başı), `until` (söner).

### 3.3 `insert` — tam ekran genel arayüz / yakın plan (her zaman `temsilî` etiketli)

```ts
// Genel cihaz ekranı (sorgu)
{type: 'insert', transition: 'dip', insert: {
  kind: 'screen', device: 'tablet',            // 'tablet' | 'phone'
  appTitle: 'Bina sorgulama',                   // genel başlık; kurum/marka adı yok
  query: 'Örnek Mahallesi, Örnek Sokak',        // gerçek adres YAZMAYIN
  typeAt: 0.5,                                  // yazmaya başlama
  result: {title: 'Kayıt bulunamadı', lines: ['…'], tone: 'neutral'},
  resultAt: 'L1',                               // verilmezse yazma bitince + arama animasyonu
  callout: {text: 'Kayıt yok ≠ inceleme yapıldı', at: 'L1+1.6'},
}, lines: [{by: 'elif', text: '…', pause: 1.6}]}

// Kontrol kartı (maddeler sırayla işaretlenir)
{type: 'insert', insert: {kind: 'card', title: 'Çatlak fark ettiğinizde',
  items: [{text: 'Fotoğrafını çekin', at: 'L1'}, {text: 'Tarihini not edin', at: 'L2'}]}, lines: [...]}

// Telefonla fotoğraf (bir set kadrajı telefon vizöründe; deklanşörde flaş)
{type: 'insert', insert: {kind: 'photo', set: {id: 'livingRoom', props: {crackKind: 'hairline-plaster', crack: 1}},
  frame: 'crackClose', caption: 'Fotoğraf + tarih notu', stampAt: 'L1+0.8'}, lines: [...]}
```
`label` ile köşe etiketi değiştirilebilir (varsayılan `temsilî`; kaldırılamaz). Ekran yazıları dikeyde de okunacak boyuttadır; sonuç satırlarını kısa tutun.

### 3.4 `cta` — kapanış kartı
```ts
{type: 'cta', title: 'Binanızın durumunu birlikte netleştirelim.', lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}]}
```
Sezon 1 kapanış kartının iki en-boy oranına uyarlanmışıdır: logo, başlık, firma adı, slogan, iletişim (`src/theme.ts` → `brand`). Arkada bulanık ofis; yatayda Elif sağda el sallar (`elif: false` kapatır). Kapanışta alt yazı gösterilmez; satır yalnız seslendirme içindir. Firma beyanı içeren başlıklar firmaca teyit edilmelidir.

---

## 4. Karakterler (`cast`) ve oyunculuk

```ts
cast: {
  elif:   {spot: 'elifWall', expr: 'happy', arms: 'rest', keys: [...]},
  nermin: {spot: {v: 'nerminWallNear', h: 'nerminWall'}, flip: true},
  hasan:  {spot: 'guestWindow', enter: {from: 'right', at: 'L2', dur: 1.6}},
}
```

| Alan | Değerler |
|---|---|
| `spot` | Setin durma noktası adı (§5 tablosu) ya da `{x, y, scale?}`. Dikey/yatay farklıysa `{v: '…', h: '…'}`. Ölçek ve perspektif noktadan gelir; elle tahmin etmeyin. |
| `pose` | `'stand'` (varsayılan) · `'stand-back'` · `'sit'` (Nermin/Hasan/Elif'in kendi sandalyesiyle) · `'bust'` |
| `sofa` | Yalnız Nermin + oturma odası: kanepede oturur (`spot: 'nerminSofa'`). |
| `expr` | `neutral · happy · sad · surprised · tired · teary · laugh · worried · thinking` |
| `arms` | `rest · point · wave · explain · hands-mouth · prop` + Elif'e özel `hip`, Nermin'e özel `clasp` (eller bel önünde). `prop`: Elif tablet, Nermin gözlük, Hasan açık klasör (bakış objeye iner). |
| `flip` | Ayna (sola bakar). Verilmezse noktanın `facing` yönü. |
| `look` | `'auto'` (varsayılan: konuşana bakar; konuşurken dinleyene) · karakter adı · `'camera'` · `'board'` · `'down'` · `'up'` · `{x, y}` set noktası · `[lookX, lookY]` (ekran yönünde −1..1) |
| `headTilt`, `headTurn` | derece / −1..1 |
| `enter` | `{from: 'left' \| 'right', at?, dur?}` — kadraj dışından yürüyerek gelir (kamera geri çekilse de görünmeyen yerden başlar). |
| `exit` | `{to: 'left' \| 'right', at, dur?}` — yürüyerek çıkar. |
| `seed` | Göz kırpma/nefes fazı (varsayılanlar zaten farklı). |
| `ext` | Karaktere özel ek prop'lar: Hasan `{folder: false}`, Nermin `{lean: 4}` vb. |
| `keys` | Anahtar kareler (aşağıda). |

### 4.1 Anahtar kareler (`keys`)
```ts
keys: [
  {at: 'L1-0.2', arms: 'point', look: 'board'},          // işaret etmeden önce küçük ters hareket, sonra taşma ve yerleşme
  {at: 'L2', expr: 'worried', exprDur: 14},             // ifade 8–16 karede çapraz geçer (varsayılan 12 kare)
  {at: 'L2+1', headTilt: 6, dur: 0.6},                  // sayısal alanlar `dur` saniyede yumuşakça geçer
  {at: 'L3', spot: 'nerminWallNear', dur: 1.4},         // yürüyerek yeni noktaya (yürürken yönüne döner, varınca noktanın yönüne)
  {at: 'L3.end', flip: false},                           // dönüş (kısa çözülme + ön hazırlık)
  {at: 'end-1', visible: false},                         // 0,3 sn'de söner
]
```
Alanlar: `expr`, `exprDur` (kare), `arms`, `pose`, `look`, `headTilt`, `headTurn`, `lean` (Nermin), `spot` (+`dur` = yürüme süresi, varsayılan 1,2 sn), `flip`, `visible`, `ext`. Bir anahtar yalnız verdiğiniz alanları değiştirir.

### 4.2 Motorun kendiliğinden yaptıkları
- **Dudak senkronu:** konuşan karakterin ağzı satır metninden türetilen şekillerle oynar (a→D, e/i/ı→C, o/ö→E, u/ü→F, m/b/p→A, f/v→G, l→H, diğer ünsüzler→B, virgül/nokta→kapalı). Saniyede ≈ 7–10 şekil; satırın son %10'unda ağız kapanır. Konuşmayan karakter ifadesine uygun kapalı ağızla durur.
- **Konuşurken** başta küçük, doğal sallanma; **dinleyen** konuşma bitince başıyla hafifçe onaylar.
- **Bakış** konuşana döner (8 karelik yumuşak geçiş).
- **Kol / ayna / poz değişimi:** 5 karelik ön hazırlık (küçük çömelme), ardından taşma ve yerleşme (≈ 18 kare) + 4–6 karelik çözülme. Ani "pop" yok.
- **İfade geçişi:** 12 kare çapraz geçiş (`exprDur` ile 8–16).
- **Canlılık:** nefes ve göz kırpma karakterlerin içinde; kamera da çok hafif "nefes alır".

### 4.3 İpuçları
- Konuşan karaktere `hands-mouth` vermeyin: eller ağzı kapatır, dudak senkronu görünmez. Tepkiyi satırdan önce verin, satırda `explain`/`rest`e geçin.
- Bir sahnede 1–3 karakter. Yüzün önüne obje ya da etiket gelmesin; bakış yönünde boşluk bırakın.
- Noktaların notları (§5) kadraja göre seçilmiştir: dikeyde `…V` / `…Dikey` noktalarını kullanın.

---

## 5. Setler (`set`) ve set anahtarları (`setKeys`)

`set: {id, time?, props?}` — `props` sahnenin başlangıç değerleri; `setKeys` zamanla değişimleri:
```ts
setKeys: [
  {at: 'L1', damage: 0.9, dur: 3.5},      // sayılar `dur` saniyede yumuşakça
  {at: 'L2', inspect: 1, dur: 0.6},
  {at: 'L2', highlightColumn: 'B2'},      // metin / evet-hayır anında değişir
]
```

| `id` | Mekân · varsayılan zaman | Hikâye prop'ları (`props` / `setKeys`) | Durma noktaları (`spot`) | Kadrajlar (dikey `v` / yatay `h`) | Etiket çapaları (`anchor`) |
|---|---|---|---|---|---|
| `entrance` | Apartman girişi · `morning` (`evening`, `day`, `night`) | `notice` 0..1 (panoya genel "DUYURU" kâğıdı iğnelenir) · `noticeHighlight` 0..1 (turuncu nabız çerçeve) · `doorOpen` 0..1 · `crack` 0..1 (tavandan inen kıl çatlak) · `railFront` | `nermin`, `hasan` (yatay ikili) · `nerminV`, `hasanV` (dikey ikili; Hasan'a `point` vermeyin) · `elifDoor`, `nerminDoorV` · `elifHall` · `nerminMailbox` · `nerminBoard`, `hasanBoard` · `hasanStairs` | `wide`, `twoShot`, `boardClose`, `slotInsert`, `doorArrival`, `nerminMedium`, `hasanMedium`, `stairs` (iki yönde aynı adlar) | `noticeSlot`, `noticeBoard`, `crackTip`, `crackTop`, `door`, `mailboxes`, `meterBox` |
| `street` | Bina cephesi / sokak · `day` (`evening`) | `xray` 0..1 (taşıyıcı sistem kesiti alttan açılır) · `highlightColumn` (`'B2'` kısa kolon, `'Z2'` zemin kat kolonu; `B1–B5`, `Z1–Z5`, `K1–K5`) · `focus` 0..1 | `elif`, `hasan` (yatay `orta`) · `elifDikey`, `hasanDikey` (dikey `ikili`) · `elifHero`, `hasanHero` · `nermin` · `onSol`, `onSag` (yalnız `onSol`/`onSag` kadrajı) · `binaOnu` | dikey: `genis`, `ikili`, `bina`, `zeminKat`, `kisaKolon`, `elifYakin`, `onSol`, `onSag` · yatay: `genis`, `orta`, `hero`, `bina`, `zeminKat`, `kisaKolon`, `elifYakin`, `onSol`, `onSag` | `shortColumn`, `bandWindow1–3`, `shop`, `groundColumn`, `entrance`, `roof` |
| `office` | Elif'in ofisi · `day` (`morning`, `evening`, `night`) | `deskInFront` (Elif masanın arkasında: `elifAtDesk`) · `focus` · tahta içeriği `board` alanıyla | `elifBoard` (tahtayı gösterir) · `center` · `elifDesk` · `elifAtDesk` · `visitorChair` (yatay, `pose:'sit'`) · `visitorChairV` (dikey, oturan) · `visitorStand` · `visitorStandBeside` | dikey: `wide`, `medium`, `board`, `elif`, `visitor`, `shelf`, `desk` · yatay: `wide`, `medium`, `board`, `visitor`, `shelf`, `desk` | `board`, `coreSample`, `rebarScanner`, `hardHat`, `laptop`, `window` |
| `basement` | Bodrum / otopark · `night` (`evening`, `morning`, `day`) | `damage` 0..1 (≈0,3 pas lekesi · ≈0,5 çatlak · ≈0,8 kabuk atma · 1 kesit kaybı) · `inspect` 0..1 (Elif'in elinden fener; Elif'e `arms: 'point'` verin) · `workLamp` 0..1 · `flicker` · `focus` | `elifInspect` (fenerle kolonu inceler) · `hasan` · `nermin` · `narrator` · `columnLeft` · `arriveFar` | dikey: `wide`, `twoShot`, `group`, `inspect`, `closeUp`, `beamCloseUp` · yatay: `wide`, `twoShot`, `inspect`, `closeUp`, `beamCloseUp` | `damage`, `column`, `beamDamage`, `workLamp`, `exit` |
| `livingRoom` | Oturma odası (Nermin'in evi) · `day` (`evening`) | `crackKind` `'hairline-plaster'` (duvar–kolon birleşiminde kılcal) \| `'diagonal-structural'` (köşeden çapraz) \| `'none'` · `crack` 0..1 (çatlak ilerler) · `wallCutaway` 0..1 (sıva açılır, kolon/kiriş/tuğla görünür) · `hideForeground` | `elifWall` (çatlağı gösterir) · `nerminWall` · `nerminWallNear` (dikey ikili) · `nerminSofa` (+ `sofa: true`) · `elifCenter` · `guestWindow` · `front` | dikey: `wide`, `twoShotWall`, `sofa`, `hairlineClose`, `crackClose`, `jointClose`, `tabletClose` · yatay: `wide`, `hero` (yalnız sabit), `twoShotWall`, `sofaTwoShot`, `crackClose`, `hairlineClose`, `jointClose`, `tabletClose` | `joint`, `crackTip`, `crackMid`, `hairline`, `tablet`, `photo`, `column`, `window` |

Ayrıntılar, ölçüler ve "bilinen zayıflıklar": `../../../../tasarim/sahneler/*.md`. Işık yönüyle uyumlu kenar ışığı, karakter tonlaması (akşam), zemin gölgeleri, ön plan objeleri ve bodrumdaki fener motor tarafından otomatik ayarlanır.

---

## 6. Kamera (`camera`)

```ts
camera: [
  {at: 0, frame: 'boardClose', move: 'cut'},                 // ilk anahtar her zaman kesmedir
  {at: 0.95, shake: 0.35, dur: 0.4},                         // hafif sarsıntı (0..1), sönümlü
  {at: 1.5, frame: 'twoShot', move: 'ease', dur: 1.6},       // yumuşak pan + zoom
  {at: 'L2', frame: {v: 'ikili', h: 'orta'}, move: 'cut'},  // yön başına farklı kadraj
  {at: 'L3', frame: {x: 1250, y: 940, zoom: 2.4}, move: 'slow', dur: 3},  // serbest kadraj
]
```
- `frame`: setin kadraj adı (§5) ya da `{x, y, zoom}` (set koordinatında merkez; görünen alan = çıktı boyutu / zoom). Çıktı dikeyse `frames.vertical`, yataysa `frames.horizontal` kullanılır; ad bir yönde yoksa diğerinden alınır.
- `move`: `'cut'` sert kesme · `'ease'` yumuşak push-in/pan (varsayılan, `dur` 1,0 sn) · `'slow'` yavaş süzülme (`dur` 3 sn; duygu yoğunlaşırken push-in, keşif için pan).
- `shake`: 0,2–0,4 yeterli (kapı kapanması, iğne batırma). Korku ya da deprem imgesi için kullanmayın.
- Satır kısayolu: `lines[i].cam`. Kamera setin çizim sınırları içinde tutulur.
- Kompozisyon: dikeyde yüzler ve okunacak yazılar üst 220 / alt 380 / yan 80 px dışında kalmalı; yatayda kilit metin alt %12'den uzak. Hazır kadrajlar buna göre ayarlıdır; serbest kadrajda `npx remotion still` ile kontrol edin.

---

## 7. Etiketler (`callouts`)
```ts
callouts: [
  {at: 'L3+1.2', anchor: 'damage', text: 'kabuk atma', side: 'right'},
  {at: 'L2+1.4', until: 'L3', anchor: 'shortColumn', text: 'bant pencere yanındaki kolon', pos: 'below'},
  {at: 'L1', anchor: {x: 600, y: 1300}, text: 'pas izi'},
  {at: 'L2', anchor: 'nermin', text: '…'},          // karakter adı → başı
]
```
Ekranda sabit boyutlu nokta + çizgi + yazı; kamerayla birlikte hareket eden set noktasına bağlıdır. `side` (`left`/`right`, varsayılan otomatik), `pos` (`above` varsayılan / `below`), `until` (varsayılan sahne sonu). **Yalnız çizimde görünen şeyi adlandırın** ("duvar–kolon birleşimi", "kabuk atma"); hüküm bildiren etiket ("tehlikeli", "riskli") yazmayın. 2–4 kelime.

---

## 8. Alt yazı, üst bant, filigran
- **Alt yazı her zaman açıktır:** o an konuşulan satır, en fazla 2 satır, güvenli alanda (dikey: alt kenar y=1520, yanlardan 130 px; yatay: alt kenar 930). `lower-third` modunda üstünde konuşanın adı ve imza rengi (Elif turuncu, Nermin erik, Hasan zeytin).
- Üst bant: `S2·<no>`, seri adı, konu, ilerleme çubuğu (dekoratif).
- `status !== 'onaylandı'` → sağ üstte **TASLAK · ONAYSIZ**.

---

## 9. Çalışma akışı ve kontrol
```bash
npm run studio                      # S2B04-…-dikey / -yatay önizleme
npm run texts                       # SENARYOLAR-SEZON2.md + denetim uyarıları (okuma hızı, süre, kaynak)
npx remotion still src/index.ts S2B04-Duvarda-Catlak-dikey kare.png --frame=120 --scale=0.5
npm run render -- S2B04             # iki en-boy oranı + kapaklar (60. kare) → out/
npx tsc --noEmit                    # tip denetimi (yanlış alan adı, olmayan ifade vb.)
```
Her sahne için baş, orta ve kilit anından kare alın; hem dikey hem yatay bakın. Kontrol listesi: yüz kapanıyor mu, yazı güvenli alanda mı, konuşanın ağzı görünüyor mu, ışık ve zaman sahneler arasında sürekli mi, kaynaksız iddia kaldı mı, ekranda gerçek kurum/adres/kişi var mı.

---

## 10. Kısa iskelet (kopyalayın)
```ts
import type {Episode2} from '../../types';

export const s2bXX: Episode2 = {
  id: 'S2BXX-Konu', number: 0, series: 'Yapı Güvenliği 101', topic: '…', status: 'taslak',
  scenes: [
    {type: 'set-dialog', set: {id: 'livingRoom'}, lead: 1,
     cast: {nermin: {spot: 'nerminSofa', sofa: true, flip: true, expr: 'worried'}, elif: {spot: 'elifCenter', enter: {from: 'left', at: 0}}},
     camera: [{at: 0, frame: 'wide', move: 'cut'}, {at: 0.5, frame: 'twoShotWall', move: 'slow'}],
     lines: [{by: 'nermin', text: 'Soru…'}, {by: 'elif', text: 'Kısa cevap…'}]},
    {type: 'board', board: {title: '…', items: [{text: '…'}, {text: '…'}]}, lines: [{by: 'elif', text: '…'}, {by: 'elif', text: '…'}]},
    {type: 'cta', title: '…'},
  ],
  caption: '…', hashtags: [], sources: [{claim: '…', source: '…', status: 'doğrulanmalı'}],
};
```
