# İçerik Onay Listesi — Sezon 2 (Yapı Güvenliği 101), Bölüm 1–5

Kural: Teknik doğruluk onayı **Gürkan Bey**, görsel/mimari kararlar **Özlem Hanım**. Hiçbir video onaysız paylaşılmaz; paylaşımı ekip kendisi yapar. Beş bölüm de **taslak** durumunda: TASLAK filigranı açık, bütün kaynaklar "doğrulanmalı" olarak işaretli.

Bu dosya, 16.11.2026 tarihli beş bağımsız denetim notunun (S2B01–S2B05; `signoff-1.md` … `signoff-5.md`) birleştirilmiş hâlidir. Her bölüm için sırasıyla şunlar var: **kaynaklar**, **uygulanan değişiklikler**, **Gürkan Bey'in onay listesi**. Görsel onay listesi (Özlem Hanım) ve paylaşım öncesi kontroller en sonda.

Rakam, tarih ya da oran yalnızca mevzuat metninden doğrulandığında kullanıldı. Ekranda hiçbir oran yok (ör. pasın hacim artışı oranı kaynaklar arasında tutarsız olduğu için bilerek konmadı). Deprem tarihi, büyüklük ya da proje adı yok.

## Render edilen dosyalar

| Bölüm | Dikey video (9:16) | Kapak (kare 60) | Süre |
|---|---|---|---|
| S2B01 · "Az hasarlı" dendi: binam riskli değil mi? | `videolar/sezon2/S2B01-Az-Hasarli-Riskli-Mi-dikey.mp4` | `videolar/sezon2/S2B01-Az-Hasarli-Riskli-Mi-dikey-kapak.png` | 45,5 sn |
| S2B02 · e-Devlet'te kayıt yoksa binam sağlam mı? | `videolar/sezon2/S2B02-eDevlet-Kayit-Yoksa-dikey.mp4` | `videolar/sezon2/S2B02-eDevlet-Kayit-Yoksa-dikey-kapak.png` | 44,4 sn |
| S2B03 · Donatı korozyonu ne anlatır? | `videolar/sezon2/S2B03-Donati-Korozyonu-dikey.mp4` | `videolar/sezon2/S2B03-Donati-Korozyonu-dikey-kapak.png` | 44,7 sn |
| S2B04 · Duvarımda çatlak var: binam riskli mi? | `videolar/sezon2/S2B04-Duvarda-Catlak-dikey.mp4` | `videolar/sezon2/S2B04-Duvarda-Catlak-dikey-kapak.png` | 44,7 sn |
| S2B05 · Kısa kolon nedir? | `videolar/sezon2/S2B05-Kisa-Kolon-dikey.mp4` | `videolar/sezon2/S2B05-Kisa-Kolon-dikey-kapak.png` | 47,9 sn |

Süreler `npm run texts` çıktısından alındı (`SENARYOLAR-SEZON2.md`); S2B04 ve S2B05 süreleri render edilen MP4 dosyasından `ffprobe` ile ölçüldü. **Not (S2B01):** Denetim notunda süre 44,9 sn yazıyordu. Sonradan kapanış sahnesinin bekleme süresi (`tail`) 0,85 sn'den 1,4 sn'ye çıkarıldı (kamera yerleştikten sonra karakterlerin ~1 sn sakin görünmesi için). Bu yüzden bölüm 45,5 sn oldu ve `npm run texts` "45 sn'yi aşıyor" uyarısı veriyor. Sınır kesinse `tail` kısaltılabilir. Metin değişmedi.

Yatay (16:9) sürümler bu turda render edilmedi.

**Not (S2B05):** Süre 45 sn hedefinin üstünde (denetim notunda 47,9 sn). Kısaltma seçenekleri Bölüm 5, soru 6'da; karar Gürkan Bey'de.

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
| 6306 s. Kanun md. 2/1-(d) | mevzuat.gov.tr konsolide PDF (7471 değişiklikleri dahil), **bu oturumda indirildi**: birincil | 4 |
| 6306 Uygulama Yön. md. 3/1-(g), md. 7 (RG 21/5/2024 sonrası) | **İkincil kopya**: alomaliye.com 403, mevzuat.gov.tr yönetmelik bağlantısı 404. Teyit bekliyor | 4 |
| TBDY-2018 §11.1.2 (a)–(c), §11.2.2 (yığma) | RG PDF'inin **yerel kopyası** | 4 |
| TBDY-2018 §7.3.7.1, §7.3.8, §7.7.6, §15.2.4.1, §15.4.8 | resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf, **bu oturumda indirildi**: birincil, birebir kontrol | 5 |
| RYTEİE-2019 §4.1.2, §5.1.1, Ek-A | ÇŞB "ek 2" docx'inin 15.11.2026 **yerel kopyası** (csb.gov.tr bugün de açılmadı); numaralar metnin iç atıflarından çıkarıldı | 5 |
| Hakemli makaleler [ARSLAN] Arslan (2025), [BAYRAK] Bayrak vd. (2020) | Yerel PDF kopyaları | 4 |
| Hakemli makale [KOC] Koç (2016) | dergipark PDF metni okundu | 5 |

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

## Bölüm 4 — Duvarımda çatlak var: binam riskli mi? (`S2B04-Duvarda-Catlak`)

Tek mesaj: Her çatlak aynı anlama gelmez; önce yerine bakılır (sıvada / dolgu duvarda mı, taşıyıcı elemanda mı). Binanın riskli olup olmadığını ise riskli yapı tespiti belirler.

Süre: MP4 44,7 sn; `npm run texts` planı 44,7 sn (denetim notunda 45,0 sn yazıyordu; sonraki küçük zamanlama değişiklikleriyle kısaldı, metin aynı). Süre uyarısı yok. Okuma hızı en çok ≈14,5 kr/sn. `tsc --noEmit` temiz.

### Kaynaklar

| # | Nerede | Metin | Kaynak | Durum |
|---|---|---|---|---|
| 1 | S1 L1, Nermin (balon "Riskli mi?") | "Elif Hanım, bakın, çatlak var. Binamız riskli mi?" **(kısaldı)** | Soru | — |
| 2 | S1 L2, Elif | "Her çatlak aynı anlama gelmez. Önce yerine bakalım." **(kısaldı)** | [ARSLAN] s. 404: döşeme, kiriş, merdiven, kolon, perde ya da temeldeki çatlak "taşıyıcı eleman hasarı" olarak sınıflandırılır. s. 406: uzman önce "incelenecek yapı elemanının duvar mı betonarme eleman mı olduğunu" tespit eder. | doğrulanmalı |
| 3 | S2 L1 ve etiket | "Bu çizgi, duvarın kolonla birleştiği yerde." / "duvar–kolon birleşimi" | Çizimin betimlemesi. `crack.tsx` dosyasında `hairline` çapası kolon kenarı boyunca uzanıyor (x 1318→1290, y 780→1300); kiriş altında kısa bir kol da var. | — |
| 4 | S2 L2 | "Sıvanın altına bir bakalım." | [ARSLAN] s. 406: sıva uzman tarafından dikkatle kırılarak çatlağın kalın sıvaya ve betona ulaşıp ulaşmadığı kontrol edilir. RYTEİE-2019 §4.1.6'daki "sıyırma işlemi" de aynı uygulamadır (S2B03 notunda doğrulandı). | doğrulanmalı |
| 5 | S2 L3 ve etiketler | "Bu bir tuğla dolgu duvar; kolonla kirişin arasını doldurur." **(Türkçesi düzeldi)** / "kolon", "kiriş", "tuğla dolgu" | [BAYRAK] s. 24: betonarme çerçevelerde dolgu duvarlar alanı bölümlere ayırmak için düşey taşıyıcı elemanlar arasında oluşturulur. Çizimdeki kesit de bunu gösteriyor: beton kiriş, beton kolon ve yatay delikli tuğla. | doğrulanmalı |
| 6 | S2 L4 | "Betonarme binayı ise kolon, kiriş, perde gibi elemanlar taşır." **(değişti)** | [ARSLAN] s. 404: "Betonarme bir binada taşıyıcı sistem elemanları; döşeme, kiriş, merdiven, kolon, perde ve temelden oluşmaktadır." [BAYRAK] s. 24: dolgu duvar analizde genellikle taşıyıcı sayılmaz, ama çerçeve davranışını etkiler. | doğrulanmalı |
| 7 | S3 L1, Nermin (balon "Ya çapraz olsa?") | "Peki çatlak köşeden çapraz inseydi?" **(kısaldı)** | Soru | — |
| 8 | S3 L2 | "O zaman kolonu ve kirişi de yerinde inceleriz." | [FİRMA] uygulama tutumu. Çapraz çatlağın ne anlama geldiğine dair hüküm bilerek verilmedi. | Gürkan Bey onayı |
| 9 | S3 L3 | "Sıvada mı kaldı, betona mı ulaştı, bakarız." **(değişti)** | [ARSLAN] s. 406: ince sıva, kalın sıva ve beton yüzeyi sırasıyla kontrol edilir. | doğrulanmalı |
| 10 | S3 etiketi | "köşeden çapraz" | Çizimin betimlemesi (`diagonal` çapaları) | — |
| 11 | S4 L1, Nermin | "Demek önemli olan yeri." **(kısaldı)** | #2'nin özeti | — |
| 12 | S4 L2, Elif | "Binanın riskli olup olmadığını ise riskli yapı tespiti belirler." **(YENİ)** | **6306 sayılı Kanun md. 2/1-(d)**. Kaynak: mevzuat.gov.tr konsolide PDF (7471 değişikliklerini içeriyor), bu oturumda indirilip okundu. Metin: "Riskli yapı: Riskli alan içinde veya dışında olup ekonomik ömrünü tamamlamış olan ya da yıkılma veya ağır hasar görme riski taşıdığı ilmî ve teknik verilere dayanılarak tespit edilen yapıyı". Uygulama Yönetmeliği md. 3/1-(g) aynı tanımı içeriyor. md. 7'ye göre tespit Ek-2 esaslarına göre yapılır; RG 21/5/2024 değişikliğinden sonra Başkanlık yazılımı kullanılır. Yönetmelik bilgisi ikincil kopyadan alındı: alomaliye.com 403 verdi, mevzuat.gov.tr yönetmelik bağlantısı 404 verdi. | Kanun için doğrulandı; yönetmelik teyit bekliyor |
| 13 | Kapanış | "Çatlağı birlikte değerlendirelim." | Firma beyanı (öneri dosyasındaki CTA) | ekip teyidi |
| 14 | Açıklama | "…Betonarme bir binada çatlak sıvada ya da dolgu duvarda mı, yoksa kolon, kiriş, perde gibi taşıyıcı bir elemanda mı?" | #2, #6 | doğrulanmalı |
| 15 | Açıklama | "Yığma binalarda ise duvarların kendisi taşıyıcı olabilir." **(YENİ)** | **TBDY-2018 §11.1.2 (a)–(c)** (RG 18/3/2018-30364 Mük. eki, yerel PDF kopyasından okundu): donatısız, donatılı ve kuşatılmış yığma binalarda "taşıyıcı duvarlar" kargir birim ve harçla oluşturulur. §11.2.2: yığma taşıyıcı duvarlar tuğla kargir birimle (TS EN 771-1) de yapılır. | doğrulanmalı |
| 16 | Açıklama | "Bu ayrımı bir inşaat mühendisi yerinde, gerekirse sıvanın altına bakarak yapar; sıvayı kendiniz kazımayın." **(ikinci yarı YENİ)** | İlk yarının dayanağı #4. "Kazımayın" tavsiyesi [FİRMA]; [ARSLAN] s. 406'ya göre sıvayı uzman "çok dikkatli bir şekilde" kırar. Öneri dosyasındaki kontrol listesinde de bu madde var. | Gürkan Bey onayı |
| 17 | Açıklama | "Binanın riskli olup olmadığını ise tek bir çatlak değil, riskli yapı tespiti belirler. Görseller temsilîdir." **(YENİ)** | #12 | #12 ile aynı |

**Kaynak künyeleri** (yerel PDF kopyalarından yeniden okundu):
- **[ARSLAN]** H. M. Arslan, "Deprem Sonrası Hasar Tespit Yöntemlerinin İrdelenmesi", Ç.Ü. Müh. Fak. Dergisi 40(2):403–414, 2025, DOI 10.21605/cukurovaumfd.1638473. Kullanılan yerler:
  - s. 404: taşıyıcı sistem listesi.
  - s. 405–406: AFAD 14.04.2014 tarihli ve 7663 sayılı "Hasar Tespit Genelgesi"nden alıntı ("gözlemsel olarak değerlendirilip derecelendirilmesi").
  - s. 406: çekiçle önce duvar mı betonarme mi olduğu belirlenir; sıva katman katman kırılır. Bu paragraf ayrıca "hasar görmüş bölme duvarlarında çekiç kullanarak kırım işlemi" yapılmadığını söylüyor.
- **[BAYRAK]** O. F. Bayrak, M. M. Erdem, M. Bikçe, E. Emsen, OKÜ Fen Bil. Enst. Dergisi 3(1):24–28, 2020, s. 24 (Giriş).

### Uygulanan değişiklikler

1. **Kancadaki soru cevapsız kalıyordu. S4'e Elif'in satırı eklendi: "Binanın riskli olup olmadığını ise riskli yapı tespiti belirler."**
   - *İtiraz:* Bölüm "Binamız riskli mi?" sorusuyla açılıyor. Elif "dolgu duvar" deyince ve Nermin rahatlayınca izleyici şu sonucu çıkarabiliyordu: "çatlağım sıvada, demek binam riskli değil". Tersi de mümkündü: "çatlak yok, demek sağlam". Bu bir örtük garanti, ayrıca S2B01 ve S2B02'deki "karar tespitle verilir" çizgisiyle çelişiyordu.
   - *Çürütme denemesi:* Bölümün tek mesajı "yerine bakılır" ve hiçbir satır "riskli değil" demiyor. Ama başlık ve kanca doğrudan riskliliği soruyor, Nermin de görsel olarak rahatlıyor. Bu yüzden ima güçlü ve itiraz geçerli.
   - *Dayanak:* 6306 md. 2/1-(d), birincil kaynak.
   - Nermin önce "düşünceli" ifadeye geçiyor, satır bitmeden önce yeniden "mutlu" ifadeye dönüp başıyla onaylıyor. Böylece korku dili oluşmuyor; tonu bilgi ve güven taşıyor.
2. **S2 L4: "Binayı taşıyanlar ise kolon, kiriş ve perdedir." yerine "Betonarme binayı ise kolon, kiriş, perde gibi elemanlar taşır."**
   - *İtiraz 1:* Eski cümle bütün binalar için genel bir kural gibi duyuluyordu. Yığma binalarda taşıyıcı olan duvarlardır (TBDY §11.1.2). Bu binalar Balıkesir'in eski yapı stokunda yaygın. Bir yığma bina sakini "tuğla duvardaki çatlak taşıyıcıda değil" sonucunu çıkarabilirdi; bu, doğrudan güvenlik açısından yanlış bir sonuç olurdu.
   - *İtiraz 2:* Liste eksiksizmiş gibi duyuluyordu, oysa döşeme, merdiven ve temel de taşıyıcıdır ([ARSLAN] s. 404).
   - *Çürütme denemesi:* Kesit görüntüsünde betonarme çerçeve görünüyor, yani bağlam belli. Ancak seslendirmedeki cümle genel bir kural biçiminde kurulmuştu. İtiraz geçerli. Açıklamaya ayrıca yığma notu eklendi (#15).
3. **Açıklamaya iki yeni cümle eklendi:** yığma notu ve riskli yapı tespiti cümlesi (gerekçeler 1 ve 2). Ayrıca "sıvayı kendiniz kazımayın" eklendi.
   - *İtiraz:* Elif'in "Sıvanın altına bir bakalım" demesi ve sıvanın açıldığı görüntü, izleyiciyi evde sıva kazımaya özendirebilir. [ARSLAN] s. 406'ya göre bu işi uzman, dikkatle yapar.
   - *Çürütme denemesi:* Kesit sahnesi stilize bir "röntgen" görüntüsü. Ancak çizim düzensiz kenarlı, kırılmış sıva olarak okunuyor. İtiraz zayıf ama geçerli. Bu yüzden ekrana değil yalnız açıklamaya eklendi; firma tavsiyesi olduğu için soru 3'te onaya sunuldu.
4. **S2 L3: "Bu tuğla duvar dolgu duvar; …" yerine "Bu bir tuğla dolgu duvar; …"** Eski cümlede "duvar dolgu duvar" tekrarı vardı ve yazım hatası gibi duyuluyordu. İçerik aynı kaldı.
5. **S3 L3: "Sıvada mı kaldı, betona mı ulaştı? Bunu yerinde inceleme gösterir." yerine "Sıvada mı kaldı, betona mı ulaştı, bakarız."**
   - İçerik değişmedi; "yerinde" sözcüğü bir önceki satırda zaten geçiyor.
   - Yeni satır Elif'in ağzında daha doğal ve 1,5 sn kısa. Kazanılan süre 1. değişikliğe ayrıldı.
6. **Süreyi 45 sn'de tutmak için yapılan kısaltmalar** (anlamı korunan kısaltmalar):
   - S1 L1'den "duvarda" atıldı, çünkü Nermin zaten duvarı gösteriyor.
   - S1 L2'de "nerede olduğuna" yerine "yerine" kullanıldı.
   - S2 L1'den "ince" atıldı, çünkü çizimde ve yakın planda görünüyor.
   - S3 L1 "Peki çatlak köşeden çapraz inseydi?" oldu.
   - S4 L1 "Demek önemli olan yeri." oldu.
   - S2 L3'teki 0,3 sn duraklama kaldırıldı. Kesit L2+2,0'da tamamlanıyor, L3 ise L2+2,35'te başlıyor, yani açılma bitmeden konuşma başlamıyor. `dur` 4,2'den 4,0'a indi.
   - Sahne başı ve sonu boşlukları kısaldı: S2 lead 0,6→0,5 ve tail 0,5→0,4; S3 lead 0,5→0,3; S4 tail 0,6→0,5.
   - Bütün oyunculuk, kamera ve etiket anahtarları satırlara bağlı olduğu için kendiliğinden kaydı.
   - S4'teki yeni anahtarlar çıkış geçişinden (dip, 6 kare) önce yerleşiyor: Nermin'in son ifadesi 'L2.end-0.5' anında ve 12 kare sürüyor.
7. **Kaynak sayfa düzeltmesi:**
   - Önceki taslak "sıvayı katman katman açma" ve "duvar mı betonarme mi" ifadelerini [ARSLAN] **s. 407**'ye bağlıyordu. PDF'in sayfa altbilgisine göre bu paragraf **s. 406**'da; AFAD alıntısı da s. 405–406'da. Kod notları ve `sources` düzeltildi.
   - `sources` listesine üç kayıt eklendi: yığma, riskli yapı tespiti ve "kazımayın".

**Değiştirilmeyenler** (itiraz çürütüldü):
- **"Dolgu duvar" ifadesinin "önemsiz" diye okunması:** Hiçbir satır dolgu duvarın önemsiz olduğunu söylemiyor ve yeni S4 satırı bu yorumu kapatıyor. [BAYRAK]'ın "çerçeve davranışını etkiler" notu ekrana taşınmadı.
- **Çapraz çatlak hakkında yorum ("kesme çatlağı", "deprem hasarı" gibi):** Eklenmedi. [ARSLAN] s. 404'e göre çatlak taşıyıcı elemandaysa "taşıyıcı eleman hasarı" sayılır. Ancak çizimdeki X çatlak dolgu duvarda ve köşeden başlıyor; anlamına dair birincil bir hüküm bulunamadı. Elif yalnız "yerinde inceleriz" diyor ve bu doğru tutum.
- **Set görseli:** Fiziksel olarak tutarlı.
  - Kılcal çatlak, dolgu ile kolon ve kiriş arasındaki derzde.
  - Kesitte beton kiriş, beton kolon ve delikli tuğla dolgu görünüyor.
  - Diyagonal çatlak kesitte tuğla derzlerini kademeli izliyor; bu, dolgu duvardaki kayma çatlağının tipik görünümü.
  - Kırmızı renk ya da alarm efekti yok.
- **Milimetre eşikleri (DASK-HTM çatlak genişliği sınıfları):** Bilerek kullanılmadı. İzleyiciye "kendin ölç" mesajı vermemek için önceki karar korundu.
- **"Bir inşaat mühendisi" ifadesi (açıklamada):** Mevzuat iddiası değil, mesleki bir tarif. Lisanslı kuruluş vurgusu bu bölümün konusu değil.

### Gürkan Bey — onay listesi

- [ ] **1.** **Yeni S4 satırı:** "Binanın riskli olup olmadığını ise riskli yapı tespiti belirler." Bu ifadeyi onaylıyor musunuz?
   - Deprem sonrası hasar tespitinde ağır hasarlı ya da yıkık bulunan yapılar için yönetmelikte ayrı bir yol var mı? Örneğin bu yapılar tespit yapılmadan riskli yapı sayılabiliyor mu? Varsa cümle "çoğu durumda" gibi bir yumuşatma gerektirir mi, yoksa bu düzeyde yeterli mi?
   - Uygulama Yönetmeliği md. 3/1-(g) ve md. 7'nin (RG 21/5/2024 sonrası) yürürlükteki metnini resmî kaynaktan teyit edebilir misiniz?
- [ ] **2.** **S2 L4:** "Betonarme binayı ise kolon, kiriş, perde gibi elemanlar taşır." Kamuya yönelik bu sadeleştirme uygun mu? "Betonarme" nitelemesinin seslendirmede kalmasını onaylıyor musunuz? (Gerekçe: yığma binalarda duvar taşıyıcıdır, TBDY §11.1.2.)
- [ ] **3.** **Açıklamadaki firma tavsiyesi "sıvayı kendiniz kazımayın":** Firma tutumu olarak onaylıyor musunuz?
   - Öneri dosyasındaki "fotoğrafını çekin, tarihini not edin" maddesi de eklensin mi? (Şu an eklenmedi; kaynak gerektirmeyen bir tavsiye, ama karar size ait.)
- [ ] **4.** **S3 L2, "O zaman kolonu ve kirişi de yerinde inceleriz.":** Köşeden çapraz inen bir çatlakta firmanın uygulaması bu mu? Dolgu duvardaki X çatlağı için ekranda hiçbir hüküm verilmemesi sizce yeterli mi, yoksa yanıltıcı bir eksiklik mi?
- [ ] **5.** **S2 L1 ve etiket ("duvar–kolon birleşimi"):** Çizimde kılcal çatlağın kısa bir kolu kiriş altında da uzanıyor. Etiketi "duvar–kolon/kiriş birleşimi" olarak genişletmek ister misiniz? (Ekran genişliği açısından mümkün; şu an değiştirilmedi.)
- [ ] **6.** **[ARSLAN] makalesinin dayanak olarak kullanılması:** Makale deprem sonrası hasar tespitini ele alıyor. Burada genel bir "çatlak inceleme" bölümüne dayanak olarak kullanılıyor. Bu kullanımı uygun buluyor musunuz?
- [ ] **7.** **Kapanış "Çatlağı birlikte değerlendirelim.":** Firma CTA'sı olarak onaylıyor musunuz?

---

## Bölüm 5 — Kısa kolon nedir? (`S2B05-Kisa-Kolon`)

Tek mesaj: Bant pencere ya da yarım duvar kolonun serbest boyunu kısaltır; kısalan kolon daha rijit olur ve depremde daha büyük kesme kuvveti alır. Bu yüzden yönetmelik kısa kolona ayrı koşullar koyar; "kısa" "sağlam" demek değildir.

Süre: MP4 47,9 sn; `npm run texts` planı 47,9 sn, 45 sn hedefinin üstünde (`npm run texts` uyarı veriyor; soru 6). Okuma hızı en çok 14,1 kr/sn. `tsc --noEmit` temiz.

### Kaynaklar

| # | Nerede | Metin (son hâli) | Kaynak | Durum |
|---|---|---|---|---|
| 1 | S1 L1, Hasan | "Elif Hanım, şu bodrum pencereleri kolonu etkiler mi?" | Soru; iddia içermiyor | — |
| 2 | S1 L2, Elif | "Etkileyebilir. Bunlara bant pencere denir. İçeriden bakalım." | [TBDY] §7.3.8: kısa kolonlar "dolgu duvarlarında kolonlar arasında bırakılan boşluklar nedeni ile oluşabilirler (Şekil 7.6)". Bodrum ve zemin kattaki "bant pencere" terimi ve örnekleri [KOC] s.15'te geçiyor. "Etkileyebilir" ifadesi bilerek ihtiyatlı seçildi. | doğrulanmalı |
| 3 | S1 L3, Elif | "Duvar kolonu yandan tutar; kolon yalnız pencere hizasında serbest kalır." | [KOC] s.9: kolon "sadece bölme duvarı desteği almayan uzunluğu boyunca serbest çalışacaktır". | doğrulanmalı |
| 4 | S1 L4, Elif | "**Serbest boyu** böyle kısalan kolona kısa kolon denir." **(değişti)** | [TBDY] §7.3.8: "ℓn ise kısa kolonun serbest boyu olarak alınacak". Ayrıca Şekil 7.6 ve [KOC] s.9. | doğrulanmalı |
| 5 | S1 etiketleri | "bant pencere", "kısa kolon" | Etiketler yalnız çizimde görüneni adlandırıyor. Sette B2 kolonunun iki yanında bant pencere var ve serbest boy (y 1512–1549) pencere yüksekliğiyle eşleşiyor. Çizim fiziksel olarak tutarlı. | — |
| 6 | S1 L5, Hasan | "Kısa olunca daha sağlam olmaz mı?" | Bir yanılgıyı dile getiren soru; iddia içermiyor. Cevabı 2. sahnede. | — |
| 7 | Tahta 1 / Elif L1 | "Serbest boy kısalır" / "Bant pencere, kolonun serbest boyunu kısaltır." | #3 ve #4 ile aynı | doğrulanmalı |
| 8 | Tahta 2 / Elif L2 | "Kesme kuvveti artar" / "Kısalan kolon daha rijit olur; **depremde** daha büyük kesme kuvveti alır." **(değişti)** | [TBDY] §7.3.7.1 Denk.(7.5) "Ve = (Ma + Mü) / ℓn" ve §7.3.8 (ℓn = serbest boy). Uç momentleri aynı kaldığında ℓn kısaldıkça Ve büyür. [KOC] s.9: "Özellikle deprem yatay kuvvetleri altında, yatay rijitliği büyük elemanlar daha çok deprem kuvvetini üstüne çek[er]". [KOC] s.15: "Kısa kolonda oluşan kesme kuvveti kısa kolonun yüksekliği ile ters orantılıdır". | doğrulanmalı |
| 9 | Tahta 3 / Elif L3 | "Yönetmelikte ayrı koşul" / "Bu yüzden yönetmelik kısa kolona ayrı koşullar koyar." | [TBDY] §7.3.8 "Kısa Kolonlara İlişkin Koşullar". Kesme hesabı Ma ≈ 1.4Mra ve Mü ≈ 1.4Mrü ile yapılır. Kısa kolonun tüm boyunca sarılma bölgesi enine donatı koşulları uygulanır. Duvar kolona tamamen bitişikse enine donatı tüm kat yüksekliğince devam ettirilir. §7.7.6 aynı koşulları sınırlı süneklikli kolonlar için de uygular. | doğrulandı (birincil, RG PDF) |
| 10 | Tahta 4 / Elif L4 | "İncelemede plana işlenir" / "Mevcut bina incelemesinde de kısa kolonlar plana işlenir." | **[TBDY] §15.2.4.1** (ve §15.2.5.1; §15.2.6.1 buraya gönderir): "Binadaki kısa kolonlar ve benzeri olumsuzluklar kat planına ve kesitlere işlenecektir." §15.4.8: kısa kolonlar modelde "gerçek serbest boyları ile tanımlanacaktır". **[RYTEİE-2019] §4.1.2** (az katlı betonarme): "Rölöve alınan katlardaki kısa kolonlar ve çıkmalar rölöveye işlenecektir." §5.1.1 (orta katlı betonarme) aynı hükmü konsol ve çıkmalarla birlikte tekrarlar. Ek-A'da da "Kısa kolon etkisi" ayrı bir parametre. | TBDY için doğrulandı; RYTEİE için yürürlük teyidi bekliyor |
| 11 | Tahta / Hasan L5 | "Demek kısa, sağlam demek değil." | #8'in sade bir tekrarı. "Kısa kolon çürüktür" demiyor; yalnız "kısa = sağlam" çıkarımını reddediyor. | Gürkan Bey onayı |
| 12 | Tahta diyagramı | Yarım duvar ve bant pencere yükseliyor, serbest boy ölçüsü kısalıyor, kısa bölümde ince turuncu bir X çatlağı beliriyor | Fiziksel olarak doğru: kısa kolonun kesme hasarı çapraz (X) çatlakla görülür ([KOC] Şekil 1 ve Şekil 8–14 fotoğrafları). Çatlak yalnız kısa bölümde. | Gürkan Bey onayı (soru 4) |
| 13 | Kapanış | "Binanızda böyle bir durum var mı? Birlikte bakalım." | Firma daveti; teknik iddia içermiyor | ekip teyidi |
| 14 | Açıklama | "…kısaltabilir. Serbest boyu böyle kısalan kolona kısa kolon denir; kısa kolon daha rijittir ve depremde daha büyük kesme kuvveti alır. …ayrı koşullar vardır ve mevcut bina incelemesinde kısa kolonlar plana işlenir. Binanızdaki durumu yerinde inceleme gösterir." **(değişti)** | #2–#10 ile aynı | doğrulanmalı |

**Kaynak dosyaları**
- [TBDY] TBDY-2018 eki, RG 18/3/2018-30364 (Mükerrer), resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf. Bu oturumda indirilen PDF'in metninden okundu. Alıntılar §7.3.7.1, §7.3.8, §7.7.6, §15.2.4.1 ve §15.4.8'den birebir kontrol edildi.
- [RYTEİE-2019] 6306 Uygulama Yönetmeliği Ek-2, "(Değişik: RG-16/2/2019-30688) EK-2". Yönetmeliğin md. 7/1'i (Değişik: RG 21/5/2024-32552) tespitin Ek-2'ye göre yapılmasını öngörüyor.
  - Okunan metin, ÇŞB "ek 2" docx'inin 15.11.2026'da indirilmiş yerel kopyası (S2B02 ve S2B03'te kullanılanla aynı).
  - Canlı csb.gov.tr bağlantısı bugün de açılmadı.
  - Madde numaraları docx'te otomatik numaralandırmayla üretildiği için metinde görünmüyor. Numaralar metnin kendi iç atıflarından çıkarıldı: §5.1.2 "4.1.3 ve 4.1.4'e göre", §5.1.4 "4.1.6'ya göre". Bunlara göre §4.1'in ikinci paragrafı **§4.1.2**, §5.1'in ilk paragrafı ise **§5.1.1**.
- [KOC] Koç, V. (2016), Avrupa Bilim ve Teknoloji Dergisi 4(7):8-20, dergipark.org.tr/tr/download/article-file/714605. Hakemli; PDF metni okundu.

### Uygulanan değişiklikler

1. **S1 L4:** "Boyu böyle kısalan…" yerine **"Serbest boyu böyle kısalan kolona kısa kolon denir."**
   - *İtiraz:* Kolonun fiziksel boyu değişmiyor; kısalan şey serbest (çalışan) boyu. "Boyu kısalan" ifadesi, kolonun gerçekten kısa yapıldığı biçiminde okunabiliyordu. Ayrıca 2. sahnenin ilk cümlesi "serbest boy" terimini tanımlanmış varsayıyordu.
   - *Çürütme denemesi:* Bir önceki cümlede "serbest kalır" geçiyor ve "böyle" sözcüğü ona gönderme yapıyor. Ancak terim yine de adıyla verilmemiş oluyordu. TBDY'nin kendi terimi (ℓn = "kısa kolonun serbest boyu") kullanılınca hem doğruluk hem anlatının sürekliliği artıyor. İtiraz geçerli. Satıra +0,5 sn eklendi.
2. **Tahta L2:** "Kısalan kolon daha rijit olur ve daha büyük kesme kuvveti alır." yerine **"Kısalan kolon daha rijit olur; depremde daha büyük kesme kuvveti alır."**
   - *İtiraz:* Kesme kuvvetindeki artış yatay (deprem) yükü altında anlamlıdır. Kaynak da bunu açıkça söylüyor: [KOC] "Özellikle deprem yatay kuvvetleri altında…". Niteleme olmadan cümle, kolonun günlük kullanımda da tehlikede olduğu biçiminde okunabiliyordu. Bu hem bir teknik belirsizlik hem de istemeden korku yaratma riski.
   - *Çürütme denemesi:* "Yönetmelik" sözcüğü ve #DepremYönetmeliği etiketi bağlamı veriyor olabilir. Ancak seslendirmede bu bağlam duyulmuyor. İtiraz geçerli.
   - Rijitlik her zaman yüksektir; kuvvetteki artış depremde ortaya çıkar. Bu ayrım noktalı virgülle korundu. Dikey alt yazı da noktalı virgülden iki parçaya bölünüyor (30 + 39 karakter).
   - Satıra +0,4 sn eklendi.
3. **Açıklama:** #1 ve #2 açıklamaya da işlendi. "Buna kısa kolon denir" ifadesindeki belirsiz "buna" kaldırıldı.
4. **Diyagram zamanlaması:** Diyagram `L1` yerine `L1+0.8`'de, "Serbest boy kısalır" maddesi `L1+0.4` yerine `L1+1.9`'da açılıyor.
   - *İtiraz:* Ortak ShortColumn diyagramı X çatlağını 2,5 sn'lik çizimin sonunda (p 0,85–1) çiziyor. Eski zamanlamayla çatlak L1'in ortasında, yani kesmeden hiç söz edilmeden beliriyordu ve hasar, açıklamasından önce gösterilmiş oluyordu. Ayrıca madde "serbest boy kısalır" derken çizimdeki ölçü henüz kısalmamıştı.
   - *Yeni sıra:* Ölçü "serbest boyunu kısaltır" sözleriyle kısalıyor. Çatlak L1 biterken, L2'den (kesme cümlesi) yaklaşık 0,3 sn önce tamamlanıyor.
   - `L1+1.2` de denendi. Çatlak tam L2'ye oturuyordu, ama tahta dip geçişinden sonra 1,7 sn boş kaldığı için vazgeçildi.
5. **Kaynak notları ve `sources`:**
   - Dosya başındaki "RYTEİE'ye erişilemedi" notu güncellendi; RYTEİE-2019 §4.1.2, §5.1.1 ve Ek-A eklendi.
   - Başlıktaki **yanlış** "X çatlak kullanılmadı" beyanı düzeltildi. Çatlak, ortak bileşen tarafından çiziliyor ve bu dosyadan kapatılamıyor.
   - #8'in kaynağına Koç'un birebir alıntısı eklendi.

**Değerlendirilip uygulanmayan itirazlar** (çürütüldükleri için)
- *"Hasan, 'kolonu' değil 'kolonları' demeli":* Türkçede genel tekil kullanım doğal. Değişiklik yapılmadı.
- *"'rijit' sözcüğü halka uzak":* TDK'da "rijit" maddesi var ve Elif'in mühendis sesine uyuyor. Tek teknik terim olarak kaldı (bkz. soru 5).
- *"Tahtadaki 'Kesme kuvveti artar' maddesine de 'depremde' eklensin":* Tahtada maddeler tek satır olmalı. Satırın kendisi zaten "depremde" diyor. Değişiklik yapılmadı.
- *"Mevcut bina … plana işlenir" yerine "riskli yapı tespitinde rölöveye işlenir" denmeli:* RYTEİE-2019 §4.1.2 bunu destekliyor. Ancak Ek-2'nin yürürlükteki metin olduğu henüz teyit edilmedi. S2B03 ile tutarlı olmak için TBDY dayanaklı ifade korundu. Mevcut ifade her iki metinle de doğru (bkz. soru 2).
- *"'Demek kısa, sağlam demek değil' cümlesinde 'demek' tekrarı var":* Konuşma dilinde doğal ve kısa (2,4 sn). Hasan'ın sesine uygun. Değişiklik yapılmadı.

Kamera, set, karakter ve 1. sezon dosyalarına dokunulmadı. Kadraj ve oyunculuk anahtarları satıra bağlı olduğu için yeni satır sürelerine kendiliğinden uydu.

### Gürkan Bey — onay listesi

- [ ] **1.** **Kesme kuvveti cümlesi:** Formül (Denk. 7.5, uç momentleri sabitken ℓn küçülünce Ve büyür) ile rijitlik etkisi (kolonun kuvveti üstüne çekmesi) tek cümlede birleştirildi: "Kısalan kolon daha rijit olur; depremde daha büyük kesme kuvveti alır." Bu sadeleştirme teknik olarak kabul edilebilir mi?
- [ ] **2.** **RYTEİE-2019 §4.1.2 / §5.1.1:** "Rölöve alınan katlardaki kısa kolonlar … rölöveye işlenecektir." hükmü bugün yürürlükte mi? 2024–2026 arasında Ek-2'yi değiştiren bir düzenleme var mı? Varsa, tahta 4 ve Elif L4 şöyle değiştirilsin mi: "Riskli yapı tespitinde de kısa kolonlar rölöveye işlenir." (tahtada "Tespitte rölöveye işlenir")?
- [ ] **3.** **"Bant pencere" adlandırması:** Setteki bodrum pencereleri (kirişin hemen altında, kaldırım hizasında) için bu terim doğru mu? Pencerelerin altındaki duvarın dolgu duvar olarak çizilmesi uygun mu? Birçok binada bodrum çevresi betonarme perde olabilir.
- [ ] **4.** **Diyagramdaki ince X çatlağı:** Ortak bileşen çiziyor; çatlak "depremde daha büyük kesme kuvveti" cümlesinin hemen öncesinde beliriyor. Kalabilir mi? Kaldırılması gerekirse bu, `src/components/s2/board.tsx` (ShortColumn) dosyasında yapılacak ortak bir değişiklik; bu bölümün dosyasından yapılamıyor.
- [ ] **5.** **"Rijit" sözcüğü:** Halk için anlaşılır mı? Yoksa satır "Kısalan kolon depremde daha büyük kesme kuvveti alır." diye sadeleştirilsin mi? (−1,1 sn)
- [ ] **6.** **Süre:** 47,9 sn, hedefin (45 sn) üstünde; eski hâli de ≈ 47,0 sn idi. 45 sn'nin altına inmek için üç seçenek var:
   - (a) S1 L2'den "İçeriden bakalım." çıkarılır (−1,1 sn); kesit Elif'in işaretiyle açılır.
   - (b) Soru 5'teki sadeleştirme yapılır (−1,1 sn).
   - (c) Sahne kuyrukları ve S1 L3 öncesindeki duraklama 0,1–0,2 sn kısaltılır (toplam ≈ −0,4 sn).

   Hangileri uygulansın? Yoksa 48 sn kabul mü?
- [ ] **7.** **Hasan'ın çıkarımı:** "Demek kısa, sağlam demek değil." cümlesi izleyicide "kısa kolon = çürük bina" algısı yaratır mı? Gerekirse Elif'e kısa bir yanıt eklenebilir: "Evet; durumu yerinde inceleme gösterir." (+2,4 sn)
- [ ] **8.** **Kapanış daveti:** "Binanızda böyle bir durum var mı? Birlikte bakalım." firma olarak onaylanıyor mu?

---

## Görsel onay (Özlem Hanım)

Sezon 1'in görünümü değiştirilmedi. Sezon 2 aynı karakterleri (Elif, Nermin Teyze, Hasan Bey) ve çizilmiş setleri kullanıyor.

Genel:
- [ ] **TASLAK filigranı** beş videoda da açık. Onaydan sonra kapatılıp yeniden render edilecek.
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

Bölüm 4 (S2B04):
- [ ] Oturma odası duvarı: kılcal çatlak dolgu ile kolon/kiriş arasındaki derzde; kırmızı renk ya da alarm efekti yok. Sakin gösterim uygun mu?
- [ ] **Sıva kesiti ("röntgen" görünümü):** beton kiriş, beton kolon, yatay delikli tuğla dolgu; etiketler "kolon", "kiriş", "tuğla dolgu", "duvar–kolon birleşimi". Düzensiz kenarlı kırık sıva izleyiciyi evde sıva kazımaya özendirir mi? (Açıklamaya "sıvayı kendiniz kazımayın" eklendi; ekrana eklenmedi.)
- [ ] Köşeden çapraz (X) çatlak çizimi tuğla derzlerini kademeli izliyor; ekranda bu çatlak için hüküm verilmiyor. Görsel olarak yeterince nötr mü?
- [ ] Yeni S4 satırında ("…riskli yapı tespiti belirler.") Nermin "düşünceli" ifadeden "mutlu" ifadeye geçip başıyla onaylıyor; kamera aynı geniş çekimde. Bu tepki uygun mu?

Bölüm 5 (S2B05):
- [ ] Sokak / bodrum cephesi: B2 kolonunun iki yanında kaldırım hizasında bant pencereler; serbest boy pencere yüksekliğiyle eşleşiyor. Pencerelerin altındaki duvarın dolgu duvar olarak çizilmesi uygun mu? (Gürkan Bey soru 3 ile birlikte.)
- [ ] Etiketler "bant pencere", "kısa kolon" ve tahta maddeleri tek satır, okunaklı mı?
- [ ] **Tahta diyagramı:** yarım duvar ve bant pencere yükseliyor, serbest boy ölçüsü kısalıyor, kısa bölümde ince turuncu X çatlağı beliriyor (kesme cümlesinden ≈0,3 sn önce). Korkutucu mu? Kaldırılması ortak `src/components/s2/board.tsx` (ShortColumn) değişikliği gerektirir (Gürkan Bey soru 4).
- [ ] Süre 45 sn'nin üstünde; kısaltma seçenekleri (Gürkan Bey soru 6) görsel akışı etkiler mi?

Denetim kareleri (iç kullanım):
- S2B02: `/tmp/claude-0/-home-user-StarIkiz/c3176791-6f87-5528-bc6a-77910b1116d9/scratchpad/s2/b02/`
- S2B03: `/tmp/claude-0/-home-user-StarIkiz/c3176791-6f87-5528-bc6a-77910b1116d9/scratchpad/s2/b03r/out/` (`sheet-dikey.jpg`, `sheet-yatay.jpg`)
- S2B04: `/tmp/claude-0/-home-user-StarIkiz/c3176791-6f87-5528-bc6a-77910b1116d9/scratchpad/s2/b04r/`
- S2B05: `/tmp/claude-0/-home-user-StarIkiz/c3176791-6f87-5528-bc6a-77910b1116d9/scratchpad/s2/b05r/`

## Paylaşım öncesi

- [ ] Teknik onay alındı (yukarıdaki tüm kutular; "doğrulanmalı" kaynaklar "doğrulandı" oldu)
- [ ] Ayna sitelerden kontrol edilen maddeler birincil metinle karşılaştırıldı
- [ ] Görsel onay alındı
- [ ] TASLAK filigranı kapatıldı, iletişim bilgisi girildi ve videolar yeniden render edildi
- [ ] Açıklama ve etiketler `SENARYOLAR-SEZON2.md`'den kopyalandı
- [ ] Paylaşımı ekip kendisi yaptı (otomatik yayın yok)
