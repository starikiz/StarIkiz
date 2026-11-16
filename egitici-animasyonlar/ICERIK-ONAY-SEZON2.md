# İçerik Onay Listesi — Sezon 2 (Yapı Güvenliği 101), Bölüm 1–3

Kural: Teknik doğruluk onayı **Gürkan Bey**, görsel/mimari kararlar **Özlem Hanım**. Hiçbir video onaysız paylaşılmaz; paylaşımı ekip kendisi yapar. Üç bölüm de **taslak** durumunda: TASLAK filigranı açık, bütün kaynaklar "doğrulanmalı" olarak işaretli.

Bu dosya, 16.11.2026 tarihli üç bağımsız denetim notunun (S2B01, S2B02, S2B03) birleştirilmiş hâlidir. Her bölüm için sırasıyla şunlar var: **kaynaklar**, **uygulanan değişiklikler**, **Gürkan Bey'in onay listesi**. Görsel onay listesi (Özlem Hanım) ve paylaşım öncesi kontroller en sonda.

Rakam, tarih ya da oran yalnızca mevzuat metninden doğrulandığında kullanıldı. Ekranda hiçbir oran yok (ör. pasın hacim artışı oranı kaynaklar arasında tutarsız olduğu için bilerek konmadı). Deprem tarihi, büyüklük ya da proje adı yok.

## Render edilen dosyalar

| Bölüm | Dikey video (9:16) | Kapak (kare 60) | Süre |
|---|---|---|---|
| S2B01 · "Az hasarlı" dendi: binam riskli değil mi? | `videolar/sezon2/S2B01-Az-Hasarli-Riskli-Mi-dikey.mp4` | `videolar/sezon2/S2B01-Az-Hasarli-Riskli-Mi-dikey-kapak.png` | 45,5 sn |
| S2B02 · e-Devlet'te kayıt yoksa binam sağlam mı? | `videolar/sezon2/S2B02-eDevlet-Kayit-Yoksa-dikey.mp4` | `videolar/sezon2/S2B02-eDevlet-Kayit-Yoksa-dikey-kapak.png` | 44,4 sn |
| S2B03 · Donatı korozyonu ne anlatır? | `videolar/sezon2/S2B03-Donati-Korozyonu-dikey.mp4` | `videolar/sezon2/S2B03-Donati-Korozyonu-dikey-kapak.png` | 44,7 sn |

Süreler `npm run texts` çıktısından alındı (`SENARYOLAR-SEZON2.md`). **Not (S2B01):** Denetim notunda süre 44,9 sn yazıyordu. Sonradan kapanış sahnesinin bekleme süresi (`tail`) 0,85 sn'den 1,4 sn'ye çıkarıldı (kamera yerleştikten sonra karakterlerin ~1 sn sakin görünmesi için). Bu yüzden bölüm 45,5 sn oldu ve `npm run texts` "45 sn'yi aşıyor" uyarısı veriyor. Sınır kesinse `tail` kısaltılabilir. Metin değişmedi.

Yatay (16:9) sürümler bu turda render edilmedi.

## Kaynaklara erişim notu (ayna siteler)

Birincil sitelerin bir kısmına bugün erişilemedi (mevzuat.gov.tr zaman aşımı, csb.gov.tr 503 ve TLS hatası, resmigazete.gov.tr erişilemedi). Bu yüzden bazı maddeler **ayna sitelerden** ya da daha önce indirilmiş **yerel kopyalardan** kontrol edildi. Yayından önce birincil metinle karşılaştırılmaları önerilir.

| Kaynak | Nasıl kontrol edildi | Bölüm |
|---|---|---|
| 6306 s. Kanun (md. 2/1-d, 3/1, 3/2, 6/A-2) | mevzuat.gov.tr konsolide PDF'in **yerel kopyası** (site bugün zaman aşımına düştü) | 1, 2 |
| 7269 s. Kanun md. 13/a | mevzuat.gov.tr konsolide, **yerel kopya** | 1 |
| AFAD Bina Hasar Tespiti Yönetmeliği (RG 22/6/2025-32934), md. 6/1, 6/2, 6/5-b, 19/1 | **Ayna: alomaliye.com** (RG metni) ve **lexpera.com.tr** (konsolide). Değişiklikler: RG 17/12/2025-33110 (alomaliye; yürürlük 22/12/2026) ve RG 12/11/2026-33428 (lexpera değişiklik notları; md. 6 ve 19'a dokunmuyor) | 1 |
| 6306 Uygulama Yönetmeliği md. 7/1, 7/3, 7/4 (Değişik: RG 21/5/2024-32552) | **Ayna: lexpera.com.tr** konsolide; Sezon 1'deki alomaliye aynasıyla aynı metin. mevzuat.gov.tr PDF'i zaman aşımı | 1, 2 |
| AYM E.2023/134 K.2023/209 §6 | **Ayna: lexpera.com.tr**; bu denetimde açılmadı, ikincil dayanak | 1 |
| ÇŞB YİGM bilgi notu, 26/2/2023 (`yigm_20230226033525.pdf`) | webdosya.csb.gov.tr **503**; içerik yalnızca **arama özetinden** | 1 |
| RYTEİE-2019 (Ek-2, Değişik: RG 16/2/2019-30688), §4.1, §4.1.6, §5.1.4 | ÇŞB "ek 2" dosyasının 15.11.2026'da indirilmiş **docx kopyası** (webdosya.csb.gov.tr TLS hatası). Madde numarası 4.1.6, metnin iç atfından (§5.1.4) doğrulandı | 2, 3 |
| TBDY-2018 §15.2.4.3, §15.2.5.3 | resmigazete.gov.tr PDF'inin (RG 18/3/2018-30364 Mük.) **yerel kopyası** yeniden okundu | 3 |
| TS EN 1504-9 md. 4.3 | Tam metne erişilmedi; **yayıncı katalog özeti** | 3 |
| e-Devlet "Riskli Yapı Tespiti" hizmeti (turkiye.gov.tr/csb-riskli-yapi-tespiti-4609) | Hizmetin varlığı doğrulandı; sayfa giriş istediği için içeriği görülemedi | 2 |
| Hakemli makaleler [K1] Koç (2016), [K2] Coşkan ve Yüksel (2013), [K3] Ertuç vd. (2018), [K4] Çil (2006) | dergipark tam metinlerinin yerel kopyaları | 3 |

---

## Bölüm 1 — "Az hasarlı" dendi: binam riskli değil mi? (`S2B01-Az-Hasarli-Riskli-Mi`)

Tek mesaj: Hasar tespiti yaşanan hasarı sınıflandırır, riski ölçmez. "Az hasarlı" ne "riskli değil" ne de "riskli" demektir; bunu riskli yapı tespiti gösterir.

### Kaynaklar

| # | Nerede | İfade | Kaynak | Değerlendirme |
|---|---|---|---|---|
| 1 | S1 · pano | "Hasar tespiti sonucu geldi: az hasarlı!" | AFAD Yön. md. 6/1, 6/5-b ("az hasarlı" resmî hasar derecesi) | Doğru. Panodaki kâğıt genel "DUYURU", resmî belge taklidi yok |
| 2 | S2 · tahta 1 | "Hasar tespiti, depremin binada bıraktığı hasara bakar." | 7269 md. 13/a; AFAD Yön. md. 6/2 | Doğru |
| 3 | S2 · tahta 2 | "Riskli yapı tespiti ise olası bir depremdeki riski değerlendirir." | 6306 md. 2/1-d, 3/1; Uyg. Yön. md. 7/1 | Doğru ("deprem" bölüm bağlamı; Kanun "afet riski" der) |
| 4 | S2 · tahta 3 | "Yani hasar tespiti riski ölçmüyor." / "Hasar tespiti riski ölçmez" | AFAD Yön. md. 19/1 ("… risk analizi ya da … dayanıklılığını ölçer nitelikte bir çalışma değildir"); yürürlükteki dönem için ÇŞB YİGM notu (26/2/2023) | Doğru; yönetmelik 22/12/2026'da yürürlüğe giriyor (soru 1) |
| 5 | S3 | "Riskli yapı tespitiyle. Az hasarlı bir binada da yaptırılabilir." | 6306 md. 3/1, 2/1-d; Uyg. Yön. md. 7/1 istisnaları az hasarlı binayı kapsamıyor | Yorum; onay gerekli (soru 3) |
| 6 | S3 | "Demek "az hasarlı", "riskli değil" demek değil." | #4 ve AFAD Yön. md. 6/5-b | Doğru |
| 7 | S3 | "Riskli demek de değil. Bunu riskli yapı tespiti gösterir." | 6306 md. 2/1-d | Doğru |
| 8 | S3 etiket | "kolon ve kiriş" | Çizimdeki kolon–kiriş birleşimi | Fiziksel olarak doğru; kırmızı vurgu (`highlightColumn`) kullanılmadı |
| 9 | Kapanış | "Binanızın durumunu birlikte netleştirelim." | Firma beyanı | Lisans teyidi gerekli (soru 5) |
| 10 | Açıklama | "…olası bir depremdeki riskini ortaya koymaz. Bunu 6306 … riskli yapı tespiti değerlendirir…" | #2, #3, #4 | Doğru; değiştirilmedi |

### Uygulanan değişiklikler

1. **S2 son satır ve tahta 3:** "Yani biri diğerinin yerini tutmaz." yerine **"Yani hasar tespiti riski ölçmüyor."** Tahta: "Biri diğerinin yerini tutmaz" yerine **"Hasar tespiti riski ölçmez"**. *Gerekçe:* 6306 md. 6/A-2'ye göre acilen boşaltılıp yıktırılması gereken hasarlı binalar riskli yapı "kabul edilir". İki yönlü, mutlak eski cümle bu durumda yanlış kalıyordu. Yeni cümle doğrudan AFAD Yön. md. 19/1'e dayanıyor.
2. **S3 son satır:** "Bunu tespit gösterir." yerine **"Bunu riskli yapı tespiti gösterir."** Yalnız "tespit" demek hasar tespitine geri okunabilirdi.
3. **S1 ilk satır:** "…binamız az hasarlı!" yerine **"…az hasarlı!"** (zamanlama için; "binamız" bir sonraki satırda geçiyor).
4. **Kapanış bekleme süresi:** Denetimde 0,85 sn'ye indirilmişti; sonradan görsel sakinlik için 1,4 sn'ye çıkarıldı (bkz. süre notu yukarıda).
5. Kod içi yorumlar ve `sources` güncellendi (md. 19/1 alıntısı, RG 12/11/2026 değişikliğinin md. 6 ve 19'a dokunmadığı notu, 6306 md. 6/A-2, ÇŞB notu, Uyg. Yön. md. 7/1 ve 7/3).

Okuma hızı 12,5–14,1 kr/sn (sınır 16). Değiştirilmeyenler: "Riskli yapı tespitiyle" cevabı, "Bilemedim…", "… demek … demek değil" kalıbı. Sındırgı depremlerine atıf, tarih ya da büyüklük yok.

### Gürkan Bey — onay listesi

- [ ] **1.** "Hasar tespiti riski ölçmez", bugün yürürlükteki dönem (7269 md. 13 ve ÇŞB uygulaması) için de doğru mu? AFAD Yön. md. 19/1 bunu açıkça söylüyor ama 22/12/2026'da yürürlüğe giriyor. Daha önce yayınlanırsa dayanak yalnız ÇŞB YİGM notu olur.
- [ ] **2.** ÇŞB YİGM notunu (`yigm_20230226033525.pdf`, 26/2/2023) açamadık (503). Hasar tespitinin "binanın depreme dayanıklı olup olmadığının tespiti olmadığı" anlamında bir cümle içerdiğini teyit eder misiniz?
- [ ] **3.** "Az hasarlı bir binada da [riskli yapı tespiti] yaptırılabilir." Kanunda ve Uyg. Yön. md. 7/1 istisnalarında engel görmedik. Pratikte az ya da orta hasar kaydı olan binalarda başvuru kabulünde veya RYTEİE uygulamasında ek koşul var mı?
- [ ] **4.** "Peki riskini nasıl öğreniriz?" → "Riskli yapı tespitiyle." cevabı yeterli mi, yoksa yumuşatılsın mı ("Bunu riskli yapı tespiti değerlendirir")? Yumuşatma ~1 sn ekler.
- [ ] **5.** Kapanış bir firma beyanı. Star İkiz'in 6306 lisansı yayın tarihinde güncel ve aktif mi? (Sezon 1 ile aynı soru.)
- [ ] **6.** Orta/ağır hasarlı binalar için (6306 md. 6/A-2) ayrı bir bölüm planlansın mı? Açıklamaya "Bu bölüm az hasarlı sonucu içindir" notu eklensin mi?
- [ ] **7.** Süre 45,5 sn. 45 sn sınırı kesinse kapanış beklemesi kısaltılsın mı?

---

## Bölüm 2 — e-Devlet'te kayıt yoksa binam sağlam mı? (`S2B02-eDevlet-Kayit-Yoksa`)

Tek mesaj: Sorguda kayıt çıkmaması binanın incelendiğini ya da sağlam olduğunu göstermez; tespit yapılmadıysa kayıt da olmaz.

### Kaynaklar

| # | Nerede | Metin (son hâli) | Kaynak | Durum |
|---|---|---|---|---|
| 1 | S1, Nermin | "Binamızı e-Devlet'te sorguladım. Kayıt çıkmadı!" | Kurgusal durum. Hizmetin varlığı: turkiye.gov.tr/csb-riskli-yapi-tespiti-4609 | Hizmetin varlığı doğrulandı |
| 2 | S2, Elif | "Bu sorgu, bina riskli bulunduysa bunu gösterir." | 6306 md. 3/2 (7471 ile değişik); Uyg. Yön. md. 7/4 (riskli yapılar tapuya bildirilir, tutanak maliklere e-Devlet'ten bildirilir). Hizmetin ekranda ne gösterdiği yalnız ikincil kaynaklarda | Doğrulanmalı (hizmet içeriği) |
| 3 | S2, ekran | "Kayıt bulunamadı" · "Örnek ekran — gerçek hizmetin arayüzü değildir." · etiket "Kayıt yok ≠ inceleme yapıldı" | Temsilî arayüz: kurum logosu, rengi, arayüzü yok; adres "Örnek Mah., Örnek Sk.". Etiket 6306 md. 3/1'den çıkarım | İfade onayı bekliyor |
| 4 | S3, Elif | "Tespit yapılmadıysa, kayıt da olmaz." | 6306 md. 3/1–3/2; Uyg. Yön. md. 7/4 | Doğrulanmalı |
| 5 | S3, Elif | "Kayıt yok demek, bina sağlam demek değil." | 6306 md. 3/1'den mantıksal sonuç | Onay gerekli |
| 6 | Tahta 1 | "Tespiti öncelikle malik yaptırır." | 6306 md. 3/1 ("öncelikle yapı malikleri veya kanuni temsilcileri tarafından … yaptırılır"); Uyg. Yön. md. 7/2-a, b | Doğrulandı |
| 7 | Tahta 2 | "Lisanslı kuruluş yerinde inceler." | 6306 md. 3/1; Uyg. Yön. md. 7/1 → Ek-2 (RYTEİE-2019) §4.1 "Rölöve ve Bilgi Toplama" | Doğrulandı (Ek-2 yerel kopyadan) |
| 8 | Tahta 3 | "Tespit yoksa kayıt da yok." | #4 ile aynı | Doğrulanmalı |
| 9 | Tahta 4 | "Kayıt yok ≠ sağlamlık raporu" | #5 ile aynı | Onay gerekli |
| 10 | Kapanış | "Binanızın durumunu birlikte netleştirelim." | Firma beyanı | Ekip teyidi |
| 11 | Açıklama | "Riskli bulunan bir yapı, rapor incelendikten sonra tapuya ve e-Devlet üzerinden maliklere bildirilir." | Uyg. Yön. md. 7/4; 6306 md. 3/2 | Doğrulandı |
| 12 | Açıklama | "Binanın riskli olup olmadığını, yerinde inceleme ve analize dayanan tespit gösterir." | Uyg. Yön. md. 7/1 + Ek-2 §4.1 ve analiz bölümleri | Doğrulandı |

### Uygulanan değişiklikler

1. **S2 seslendirme:** "Bu sorgu, yapılmış bir tespit varsa onu gösterir." yerine **"Bu sorgu, bina riskli bulunduysa bunu gösterir."** Kanun ve yönetmelik e-Devlet bildirimini yalnızca riskli bulunan yapılar için öngörüyor; eski cümle "her tespit görünür" anlamına geliyordu.
2. **Ekran notu:** "Örnek ekran — gerçek bir hizmet değildir." yerine **"Örnek ekran — gerçek hizmetin arayüzü değildir."** Hizmet gerçek, temsilî olan yalnızca arayüz.
3. **Nermin'in sorusu:** "Peki, bunu nasıl öğreniriz?" yerine **"Peki, riskli mi değil mi, nasıl anlarız?"** Tespit "sağlamlık belgesi" değil, "riskli / riskli değil" sonucu verir (örtük garanti giderildi).
4. **Tahta başlığı:** "Kayıt neden yok?" yerine **"Nasıl anlaşılır?"** (soruyla eşleşiyor).
5. **Açıklama:** Tapu ve e-Devlet bildirim cümlesi eklendi (süre rakamı yazılmadan). "Binanızın gerçek durumunu…" abartısı "Binanın riskli olup olmadığını, yerinde inceleme ve analize dayanan tespit gösterir." oldu.
6. **Kaynak notları:** Rölöve atfı Uyg. Yön. md. 7'den Ek-2 §4.1'e düzeltildi; md. 7/4 eklendi.

Süre 43,7 sn'den 44,4 sn'ye çıktı. Oturma odasında çatlak ya da hasar gösterilmiyor (`crackKind: 'none'`).

### Gürkan Bey — onay listesi

- [ ] **1.** e-Devlet "Riskli Yapı Tespiti" hizmetine kendi hesabınızla girdiğinizde: (a) Yalnız riskli bulunmuş yapılar mı, "riskli değil" sonuçlu raporlar da mı görünüyor? (b) Sorgu kişinin kendi taşınmazlarıyla mı sınırlı, yoksa adresle başka bina da sorgulanabiliyor mu? Yalnız kendi kayıtlarıysa temsilî ekran "Taşınmazlarım" gibi genel bir arayüze çevrilsin mi?
- [ ] **2.** "Bu sorgu, bina riskli bulunduysa bunu gösterir." onaylanıyor mu? Hizmet riskli olmayan raporları da gösteriyorsa "Bu sorgu, binada yapılmış bir tespit varsa onu gösterir." ifadesine dönülebilir.
- [ ] **3.** Balıkesir'de rapor tesliminden e-Devlet'te görünmeye kadar fark edilir bir süre geçiyor mu? Videoda anmaya değer mi? (Süre rakamı yazılmayacak.)
- [ ] **4.** "Kayıt yok demek, bina sağlam demek değil." / "Kayıt olmaması, bir sağlamlık raporu değildir." "Sağlamlık raporu" resmî bir belge adı değil. Alternatif: "Kayıt olmaması, binanın incelendiğini göstermez."
- [ ] **5.** "Peki, riskli mi değil mi, nasıl anlarız?" ve "Nasıl anlaşılır?" Tespitin "sağlamlık" değil "riskli / riskli değil" sonucu verdiği ayrımı doğru kuruldu mu?
- [ ] **6.** Raporu inceleyen birim: açıklamada edilgen "rapor incelendikten sonra" yazıldı. Balıkesir için birim adı (Müdürlük / İl Müdürlüğü / idare) yazılsın mı? (Sezon 1'deki açık soruyla aynı.)
- [ ] **7.** Deprem sonrası e-Devlet'teki **hasar tespit** sorgusuyla karışıklık için açıklamaya bir cümle eklensin mi? Eklenirse hizmetin adı birincil kaynaktan doğrulanacak.
- [ ] **8.** Kapanış cümlesi firma beyanı olarak uygun mu? (S2B01 ile aynı.)

---

## Bölüm 3 — Donatı korozyonu ne anlatır? (`S2B03-Donati-Korozyonu`)

Tek mesaj: Kolondaki pas lekesi donatı korozyonunun işareti olabilir; üstünü sıvamak nedeni gidermez, önce yerinde incelenmeli.

### Kaynaklar

| # | Nerede | Metin (son hâli) | Kaynak | Durum |
|---|---|---|---|---|
| 1 | S1, Hasan | "Kolondaki pası sıvayla kapatsak olur mu?" | Soru | — |
| 2 | S1, Elif | "Bir bakalım. Bu leke, donatının paslandığını gösterebilir." | [K1] Koç (2016), Şekil 2, 4; [K4] Çil (2006). "Gösterebilir" bilerek seçildi | Doğrulanmalı |
| 3 | S1, Elif | "Pas, demirden fazla yer kaplar ve betonu içeriden iter." | [K1] ("büyük hacim genleşmesi"); [K3] Ertuç vd. (2018). Oran verilmedi (kaynaklar tutarsız) | Doğrulanmalı |
| 4 | S1, Elif | "Pas ilerlerse çatlak açılır, beton kabuk atar." | [K3], [K1], [K4] | Doğrulanmalı |
| 5 | S1, Elif | "Donatının kesiti de incelir." | RYTEİE-2019 §4.1.6 ("donatı çapındaki azalma miktarı belirlenecektir"); [K2] Coşkan ve Yüksel (2013); [K1] Şekil 4b | Doğrulanmalı (RYTEİE yürürlük teyidi) |
| 6 | S1, Hasan | "Yani sıva bunu çözmez, gizler." (balon "Çözmez, gizler…") | Mühendislik çıkarımı: [K1], [K4] (korozyon nem ve oksijenle sürer); [K1] onarım önerisi. "Bunu" = mevcut paslanma | Onay gerekli |
| 7 | S1, Elif | "Evet. Önce nedenini yerinde inceleyelim." | TS EN 1504-9 md. 4.3 (katalog özeti); [K1] | Doğrulanmalı |
| 8 | S1 etiketleri | "pas izi", "çatlak", "kabuk atma", "donatı" | Çizimde görüneni adlandırıyor, hüküm yok | — |
| 9 | Tahta diyagramı | nem → pas → çatlak → kabuk atma | [K1], [K2]; bilinçli basitleştirme | Doğrulanmalı (soru 5) |
| 10 | Tahta 1 | "Pasın işareti olabilir" | #2 ile aynı | Doğrulanmalı |
| 11 | Tahta 2 | "Sıva nedeni gidermez" / "Sıvayla kapatmak nemi de pası da gidermez." | #6 ile aynı | Onay gerekli |
| 12 | Tahta 3 | "Korozyon hesaba katılır" / "Mevcut bina incelemesinde korozyon hesaba katılır." | **TBDY-2018 §15.2.4.3, §15.2.5.3** ("… eleman kapasite hesaplarında dikkate alınacaktır"); RYTEİE-2019 §4.1.6 | TBDY için doğrulandı; RYTEİE yürürlük teyidi bekliyor |
| 13 | Tahta 4 | "Yerinde incelenmeli" / "Belirtisini görürseniz, yerinde mühendis incelemesi isteyin." | EN 1504-9 md. 4.3; TBDY §15.2.4–15.2.5 | Doğrulanmalı |
| 14 | Kapanış | "Gördüğünüz belirtiyi bize danışın." | Davet, teknik iddia yok | Ekip teyidi |
| 15 | Açıklama | "…Bunlar, … işareti olabilir. … Paslanma sürdükçe donatının kesiti de incelir. …" | #2–#7 ile aynı | Doğrulanmalı |

RYTEİE-2019 §4.1.6 tam metni (yerel docx kopyası): "Sıyırma işlemi neticesinde donatısında korozyon gözlenen elemanlar ve korozyon sebebi ile meydana gelen donatı çapındaki azalma miktarı belirlenecektir. Sıyırma işlemi ile belirlenen ortalama donatı çap azalma miktarı rölöve alınan her kat için ayrı ayrı hesaplanacaktır. Bu azaltma miktarları, rölöve alınan katlarda tüm elemanların kapasite hesaplarında dikkate alınacaktır."

### Uygulanan değişiklikler

1. **"Sonunda donatının kesiti incelir."** yerine **"Donatının kesiti de incelir."** "Sonunda", kesit kaybının yalnız son aşamada başladığını ima ediyor ve "çatlak yoksa donatı sağlam" gibi yanlış bir rahatlık yaratabiliyordu (klorürlü oyuklanmada kesit kaybı az belirtiyle olabilir [K2]).
2. **"Önce çatlak açılır, sonra beton kabuk atar."** yerine **"Pas ilerlerse çatlak açılır, beton kabuk atar."** Kesin dil koşula bağlandı; aşama sırası korundu.
3. **Hasan:** "Yani sıva bunu sadece gizler." yerine **"Yani sıva bunu çözmez, gizler."** [K1] sağlam yüzeyde sıvayı koruyucu önlem olarak öneriyor; "sadece gizler" sıvanın genel olarak işe yaramadığı gibi okunabiliyordu.
4. **Tahta 4 seslendirmesi:** "Gördüğünüzde, …" yerine **"Belirtisini görürseniz, yerinde mühendis incelemesi isteyin."** (nesne eksikti; korozyonun kendisi değil belirtisi görülür).
5. **Açıklama:** "Bu …" → "Bunlar …"; "Pas … kesitini inceltebilir" → "Paslanma sürdükçe donatının kesiti de incelir".
6. **Zamanlama:** "donatı" etiketi daha erken açılıyor, "kabuk atma" etiketi daha erken sönüyor (üst üste binmiyor); tahta beklemesi 0,9'dan 0,7 sn'ye indi.
7. **Kaynaklar:** RYTEİE-2019 §4.1.6 eklendi; sıva iddiasına [K1]'in koruyucu sıva önerisi not olarak eklendi.

Süre 44,2 sn'den 44,7 sn'ye çıktı; okuma hızı en çok 14,0 kr/sn. Değiştirilmeyenler: "Pas, demirden fazla yer kaplar" (oran yok), "Mevcut bina incelemesinde" (RYTEİE yürürlüğü teyit edilene kadar TBDY dayanağı korunuyor), "nem" etiketi (soru 5).

### Gürkan Bey — onay listesi

- [ ] **1.** "Yani sıva bunu çözmez, gizler." ve "Sıvayla kapatmak nemi de pası da gidermez." onaylanıyor mu? İddia yalnız mevcut paslanmanın üstünü sıvamakla ilgili. Açıklamaya "Sağlam yüzeydeki sıva koruyucudur; ama paslanmış bölgeyi sıvamak onarım değildir." cümlesi eklensin mi?
- [ ] **2.** "Donatının kesiti de incelir." Bu kısalıkta doğru mu, yoksa "Paslanma sürdükçe donatı da incelir." mi?
- [ ] **3.** RYTEİE-2019 §4.1.6 bugün yürürlükte mi, 2024–2026 arasında Ek-2'yi değiştiren düzenleme var mı? Yürürlükteyse tahta 3 "Riskli yapı tespitinde korozyon da hesaba katılır." olsun mu? Tercih: "Mevcut bina incelemesinde" mi, "Riskli yapı tespitinde" mi?
- [ ] **4.** Sıra (leke → çatlak → kabuk atma) saha deneyiminize göre doğru mu? "Kabarma" ve boşluk sesi de anılmalı mı? (Öneri dosyasında geçiyor, videoda yok.)
- [ ] **5.** Diyagramdaki "nem" basitleştirmesi kabul edilebilir mi, yoksa "nem + hava" mı yazılsın? (Etiket alanı dar; değişirse render ile kontrol edilir.)
- [ ] **6.** "Bu leke, donatının paslandığını gösterebilir." Lekenin başka nedenleri de var (paslı tel/kalıp bağı, tesisat damlaması, demirli agrega). "Gösterebilir" yeterli ihtiyat mı?
- [ ] **7.** Son aşama görseli (boğumlu donatı, kopan etriye, düşen beton parçaları) bilgilendirme için uygun ölçüde mi, korku dili gibi mi okunuyor? (Özlem Hanım ile birlikte; görsel listede de var.)
- [ ] **8.** TS EN 1504-9 metni elinizde var mı? "Onarımdan önce kusurlar ve nedenleri değerlendirilir" ilkesinin madde numarasını (4.3) teyit edebilir misiniz?
- [ ] **9.** Kapanış ("Gördüğünüz belirtiyi bize danışın.") firma beyanı olarak uygun mu?

---

## Görsel onay (Özlem Hanım)

Sezon 1'in görünümü değiştirilmedi. Sezon 2 aynı karakterleri (Elif, Nermin Teyze, Hasan Bey) ve çizilmiş setleri kullanıyor.

Genel:
- [ ] **TASLAK filigranı** üç videoda da açık. Onaydan sonra kapatılıp yeniden render edilecek.
- [ ] **Karakterler:** Elif (mühendis anlatıcı), Nermin Teyze (kat maliki), Hasan Bey (apartman yöneticisi). Çizim, ifade ve jestler marka tonuna (güven, bilgilendirme) uygun mu? Karakterler gerçek kişileri temsil etmiyor.
- [ ] **Güvenli alanlar (9:16):** Üst 220 px, alt 380 px, yanlar 80 px. Alt yazılar en çok 2 satır ve bu alanın içinde; denetimlerde kare kare kontrol edildi. Telefonda Reels/TikTok arayüzüyle bir kez de siz bakar mısınız?
- [ ] **Kapak görselleri:** Her bölüm için kare 60'tan alındı (`*-kapak.png`). Kapak olarak uygun mu, yoksa başka bir kare mi seçilsin?
- [ ] **Kapanış kartı:** Logo ve iletişim bilgisi Sezon 1 ile aynı bileşenden geliyor. Sezon 1'deki iletişim yer tutucusu hâlâ geçerliyse gerçek bilgi girilmeden yayın yapılmamalı.

Bölüm 1 (S2B01):
- [ ] Apartman girişi (sabah): Panodaki kâğıt genel bir "DUYURU" kâğıdı; resmî belge, kurum logosu ya da gerçek adres yok. Uygun mu?
- [ ] Tahta sahnesi: "İki ayrı tespit" başlığı, "yaşanan / olası" iki sütunlu diyagram. Okunaklı mı?
- [ ] Bina cephesi / sokak: "kolon ve kiriş" etiketi kolon–kiriş birleşimini gösteriyor. Hüküm bildirmemek için **kırmızı kolon vurgusu bilerek kullanılmadı**. Bu sakin gösterim yeterli mi?
- [ ] Kapanışta kamera yerleştikten sonra Hasan Bey ve Elif ~1 sn sakin görünüyor (süre 45,5 sn'ye çıktı). Uygun mu, kısaltılsın mı?

Bölüm 2 (S2B02):
- [ ] Oturma odası: Çatlak ya da hasar gösterilmiyor (korku dili yok).
- [ ] **Temsilî e-Devlet ekranı:** Kurum logosu, rengi ya da gerçek arayüzü taklit edilmedi; adres "Örnek Mah., Örnek Sk."; ekranda "Örnek ekran — gerçek hizmetin arayüzü değildir." notu tek satır. Gerçek hizmetle karıştırılma riski yeterince düşük mü?
- [ ] "Kayıt yok ≠ inceleme yapıldı" etiketi ve tahta başlığı "Nasıl anlaşılır?" tek satır ve okunaklı mı?

Bölüm 3 (S2B03):
- [ ] Bodrum / otopark (gece ışığı): Işık sakin, alarm dili yok. Uygun mu?
- [ ] **Hasar aşamaları:** pas izi → çatlak → kabuk atma → açıkta donatı. Etiketler ("pas izi", "çatlak", "kabuk atma", "donatı") üst üste binmiyor.
- [ ] **Son aşama (en ağır kare):** Açıktaki boyuna donatıda boğumlu kesit kaybı ve pas pulları; ortadaki etriye kopuyor; yere beton parçaları düşüyor. Bilgilendirme için uygun ölçüde mi, korkutucu mu? Hasar daha erken durdurulursa etriye kopmaz ama kesit kaybı görseli zayıflar. (Gürkan Bey soru 7 ile birlikte karar.)
- [ ] Tahta diyagramı (nem → pas → çatlak → kabuk atma) ve "Çözmez, gizler…" konuşma balonu (tek satır) okunaklı mı?

Denetim kareleri (iç kullanım):
- S2B02: `/tmp/claude-0/-home-user-StarIkiz/c3176791-6f87-5528-bc6a-77910b1116d9/scratchpad/s2/b02/`
- S2B03: `/tmp/claude-0/-home-user-StarIkiz/c3176791-6f87-5528-bc6a-77910b1116d9/scratchpad/s2/b03r/out/` (`sheet-dikey.jpg`, `sheet-yatay.jpg`)

## Paylaşım öncesi

- [ ] Teknik onay alındı (yukarıdaki tüm kutular; "doğrulanmalı" kaynaklar "doğrulandı" oldu)
- [ ] Ayna sitelerden kontrol edilen maddeler birincil metinle karşılaştırıldı
- [ ] Görsel onay alındı
- [ ] TASLAK filigranı kapatıldı, iletişim bilgisi girildi ve videolar yeniden render edildi
- [ ] Açıklama ve etiketler `SENARYOLAR-SEZON2.md`'den kopyalandı
- [ ] Paylaşımı ekip kendisi yaptı (otomatik yayın yok)
