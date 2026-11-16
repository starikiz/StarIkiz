# Star İkiz — Karakter ve Sahne Stil Rehberi

Kaynak: `KARAKTER_VE_SAHNE_TASARIM_REHBERI.md` (kullanıcının rehberi). Bütün karakterler ve mekânlar bu dosyaya uyar.

## Genel stil: modern 2D vektör
- **Siyah dış çizgi yok.** Formlar renk ve tonla ayrılır. Gerekirse komşu rengin bir ton koyusu, 2–3 px yumuşak kontur.
- **Her yüzeyde 3 ton:** ana renk · gölge (ana rengin ~%18 koyusu, hafif soğuk/morumsu; `shade()`) · ışık (~%12 açığı, sıcak; `tint()`).
- **Gölgeleme:** sert kenarlı cel gölge + çok hafif gradyan.
- **Rim light:** varsayılan sıcak `#FFD08A`, sağ üstten (prop `rim` ile değiştirilebilir). İnce bant; yakın planda kalın haleye dönüşmesin.
- **Şekiller:** yumuşak bezier path'ler; düz poligon yok.
- **Oranlar:** baş/boy ≈ 1:5. İri ve ifadeli gözler (beyaz + iris + parlama noktası), kalın ve duyguyu taşıyan kaşlar.
- **Arka plan:** seri zemini lacivert `#0E1B2C`. Karakterler bu zeminde net okunmalı; koyu lacivert giysi kullanma, kullanırsan rim ile ayır.
- **Deterministik:** her şey `useCurrentFrame()` ile hesaplanır; `Math.random` ve `Date` yasak.
- **Türkçe:** etiketlerde ş ğ ı İ ö ü ç doğru görünmeli; büyük harf için `toLocaleUpperCase('tr-TR')` kullan.

## Marka renkleri
- **Logo (ölçülen medyan RGB):** STAR yeşili `#CAF776` · İKİZ lilası `#DCB7FA` · zemin siyah, gri/beyaz dikey şerit motifi. Logo dosyaları: `public/logo/`.
- Vurgu (inşaat sarısı/turuncu): `#F2A93B` · Zemin: `#0E1B2C` / `#15263D` · Metin: `#F4F1EA`
- Güvenli/olumlu: `#4CC38A` · Uyarı: `#E5534B` (korku tonu olmasın, ölçülü kullan)

## Kadro (kurgusal karakterler; gerçek kişilere benzemez)

| Karakter | Rol | Yaş/cinsiyet | Kişilik (3 kelime) | İmza öğeler | İmza renk |
|---|---|---|---|---|---|
| **Elif** | Mühendis anlatıcı | 32, kadın | güven veren, net, sıcak | sarı baret · reflektör şeritli turuncu iş yeleği · at kuyruğu saç | turuncu `#F2A93B` |
| **Nermin Teyze** | Kat maliki (soruyu soran) | 64, kadın | meraklı, sıcakkanlı, biraz endişeli | gümüş topuz saç · zincirli yuvarlak gözlük · erik moru hırka | erik `#8E4A7A` |
| **Hasan Bey** | Apartman yöneticisi | 55, erkek | pratik, titiz, iyi niyetli | kır bıyık + kısa kır saç · zeytin yeşili kazak-yelek · koltuk altında mavi klasör | zeytin `#6E7F3A` |
| **Stari** | Maskot | — | — | Star İkiz logosundan türetilir (A harfi, İ noktaları, şerit motifi; konsept jüriyle seçilir) | logo yeşili `#CAF776` + lila `#DCB7FA` |

İmza renkleri birbirinden ve lacivert zeminden ayrışır: turuncu, erik ve zeytin.

## Dosya düzeni ve sahiplik
- Sözleşme: `src/characters/contracts.ts` (yalnızca ana oturum düzenler; yeni **opsiyonel** prop eklenebilir, mevcut prop silinmez veya değiştirilmez)
- Ortak yardımcılar: `src/characters/shared.ts` (yalnızca ana oturum)
- Karakter: `src/characters/<Ad>.tsx` · Geliştirme sayfası: `src/dev/<Ad>Sheet.tsx` · Ayrı giriş: `src/dev/<ad>-entry.tsx` (karakterin ajanı sahiplenir)
- Teslim görselleri: `../tasarim/karakter_gorselleri/` · Karakter notu + İngilizce prompt: `../tasarim/karakterler/<ad>.md`

## Mekânlar (setler)
Rehber bölüm 8-9. Sözleşme: `src/sets/contracts.ts`. Her set: `src/sets/<Ad>.tsx` (layer back/front, time), sabitler (floorY, characterScale, spots, kamera frames), geliştirme sayfası `src/dev/sets/<Ad>Sheet.tsx`, teslim görselleri `../tasarim/sahne_gorselleri/`.

| Set | Kullanım | Zamanlar |
|---|---|---|
| **Apartman girişi** | Nermin & Hasan karşılaşır; posta kutuları, ilan panosu, merdiven | sabah, akşam |
| **Bina cephesi / sokak** | Balıkesir tipi 5-6 katlı apartman; zemin katta dükkân, bodrumda bant pencere; taşıyıcı sistem kesit açılımı | gündüz, akşam |
| **Elif'in ofisi** | Çizim tahtası/ekran (diyagram alanı), masa, paftalar | gündüz |
| **Bodrum / otopark** | Kolonda pas lekesi, beton kabuk atması; floresan ışık | gece-tipi yapay ışık |
| **Oturma odası (Nermin'in evi)** | Duvarda çatlak, kanepe, pencere, tablet/telefon | gündüz, akşam |

Işık paleti: gece `#141A2E/#232B47` + soğuk ekran mavisi; akşam `#B9946E` + lamba `#FFD08A`; şafak/sabah `#8FB3D9`→`#F6C27A`; gündüz yüksek parlaklık, sıcak dolgu.
