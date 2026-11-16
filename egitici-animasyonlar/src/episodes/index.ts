import type {Episode} from '../types';

const SERIES = 'Yapı Güvenliği 101';
const TAGS_BASE = ['#Balıkesir', '#KentselDönüşüm', '#RiskliYapı', '#DepremGüvenliği', '#İnşaatMühendisliği'];

// NOT: Teknik ifadeler yayından önce Gürkan Bey'in onayından geçmelidir (bkz. ICERIK-ONAY-PILOT.md).
// Metinlerin kaynakları (kanun/yönetmelik maddeleri) ICERIK-ONAY-PILOT.md içinde listelenmiştir.
export const episodes: Episode[] = [
  {
    id: 'B01-Riskli-Yapi-Tespiti',
    number: 1,
    series: SERIES,
    topic: 'Riskli yapı tespiti',
    scenes: [
      {type: 'hook', seconds: 6.5, kicker: 'Binanız riskli mi?', title: 'Tespit süreci 4 ana adımda', highlight: '4 ana adımda', illo: 'building', voice: 'Binanızın riskli olup olmadığını merak ediyor musunuz? Süreç dört ana adımda ilerler.'},
      {
        type: 'steps',
        seconds: 18,
        title: 'Riskli yapı tespiti nasıl yapılır?',
        steps: [
          {title: 'Başvuru', text: 'Malik veya kanuni temsilcisi, 6306 kapsamında lisanslı bir kuruluşa başvurur.'},
          {title: 'Saha incelemesi', text: 'Rölöve alınır; betonarme binada karot ve donatı tespiti yapılır.'},
          {title: 'Analiz ve rapor', text: 'Bina, yürürlükteki tespit esaslarına göre değerlendirilir.'},
          {title: 'İnceleme', text: 'Rapor Kentsel Dönüşüm Müdürlüğünce incelenir; riskliyse tapuya bildirilir.'},
        ],
        voice: 'Başvuru, saha incelemesi, analiz ve rapor; son olarak da raporun Kentsel Dönüşüm Müdürlüğünce incelenmesi.',
        voiceParts: ['Başvuru,', 'saha incelemesi,', 'analiz ve rapor;', 'son olarak da raporun Kentsel Dönüşüm Müdürlüğünce incelenmesi.'],
      },
      {
        type: 'bullets',
        seconds: 11,
        title: 'Bilmeniz gerekenler',
        items: [
          'Tüm maliklerin onayı gerekmez; tek malik de başvurabilir.',
          'Malikler, ilanın bitiminden itibaren 15 gün içinde itiraz edebilir.',
          'Kuruluşu başvuran malik seçer; kural olarak binaya tek rapor düzenlenir.',
        ],
        voice: 'Tek bir malik de başvurabilir. Malikler, riskli tespitine on beş gün içinde itiraz edebilir.',
      },
      {type: 'cta', seconds: 4, title: 'Binanızın durumunu birlikte öğrenelim.', voice: ''},
    ],
    caption:
      'Binanız riskli mi? 6306 sayılı Kanun kapsamında riskli yapı tespiti 4 ana adımda ilerler: başvuru, saha incelemesi, analiz ve rapor, Kentsel Dönüşüm Müdürlüğü incelemesi. Riskli bulunan yapı tapuya bildirilir ve ilan edilir; malikler ilanın bitiminden itibaren 15 gün içinde itiraz edebilir. Sorularınız için bize yazın.',
    hashtags: [...TAGS_BASE, '#6306', '#RiskliYapıTespiti'],
  },
  {
    id: 'B02-Kolon-Kesilmez',
    number: 2,
    series: SERIES,
    topic: 'Taşıyıcı sistem',
    scenes: [
      {type: 'hook', seconds: 6, kicker: 'Dükkân tadilatı yapacaksanız', title: 'Kolona dokunmadan önce izleyin', highlight: 'Kolona', illo: 'building', voice: 'Dükkânınızda tadilat mı yapacaksınız? Kolona dokunmadan önce bu videoyu izleyin.'},
      {
        type: 'bullets',
        seconds: 10,
        title: 'Kolon kaldırılırsa ne olur?',
        items: ['Yük, komşu kolonlara ve kirişlere biner.', 'Sehim ve çatlak oluşabilir; deprem dayanımı azalır.'],
        tone: 'warning',
        illo: 'building-cut-column',
        voice: 'Kaldırılan kolonun yükü komşu elemanlara biner. Sehim ve çatlak oluşabilir; çatlak görünmese de deprem dayanımı azalır.',
      },
      {
        type: 'bullets',
        seconds: 15,
        title: 'Taşıyıcı elemanlar',
        items: [
          'Kolon, perde, kiriş, döşeme ve temel binanın iskeletidir.',
          'Kontrolsüz kesmek, delmek, paspayını kırmak kapasiteyi düşürür.',
          'Taşıyıcıya müdahale proje, ruhsat ve malik onayı gerektirir.',
        ],
        voice: 'Kolon, perde, kiriş, döşeme ve temel binanın iskeletidir. Kontrolsüz kesmek ya da delmek taşıma kapasitesini düşürür. Bu işler proje, ruhsat ve malik onayı ister; önce mutlaka bir inşaat mühendisine danışın.',
      },
      {type: 'cta', seconds: 4, title: 'Tadilattan önce bize danışın.', voice: ''},
    ],
    caption:
      'Kolon, perde, kiriş, döşeme ve temel binanın taşıyıcı sistemidir; yığma binalarda duvarlar da taşıyıcıdır. Tadilat sırasında kesilen tek bir kolon bile tüm binanın güvenliğini etkileyebilir; çatlak görünmese de deprem dayanımı azalır. Taşıyıcı sisteme dokunan her iş proje, belediye ruhsatı ve kat maliklerinin onayını gerektirir. Müdahaleden önce mutlaka bir inşaat mühendisine danışın.',
    hashtags: [...TAGS_BASE, '#Tadilat', '#TaşıyıcıSistem'],
  },
  {
    id: 'B03-Karot-Nedir',
    number: 3,
    series: SERIES,
    topic: 'Karot numunesi',
    scenes: [
      {type: 'hook', seconds: 5, kicker: 'Sahada sık duyulan soru', title: 'Karot nedir, neden alınır?', highlight: 'Karot', illo: 'core-hero', voice: 'Riskli yapı tespitinde sıkça duyduğunuz karot nedir, neden alınır?'},
      {
        type: 'bullets',
        seconds: 12,
        title: 'Betonun karnesi',
        items: ['Kolon ve perdelerden silindir beton numuneleri alınır.', 'Laboratuvarda basınç dayanımı ölçülür.'],
        illo: 'core',
        stagger: 5.5,
        voice: 'Kolon ve perdelerden silindir şeklinde beton numuneleri alınır ve laboratuvarda basınç dayanımları ölçülür.',
      },
      {
        type: 'bullets',
        seconds: 11,
        title: 'Neden önemli?',
        items: [
          'Analizde karotlardan belirlenen mevcut beton dayanımı kullanılır.',
          'Yerler ön ölçüm ve donatı taramasıyla seçilir.',
          'Alınan yerler uygun onarım harcıyla kapatılır.',
        ],
        voice: 'Böylece analizde karotlardan belirlenen mevcut beton dayanımı kullanılır. Numune boşlukları uygun harçla doldurulur.',
      },
      {type: 'cta', seconds: 4, title: 'Sorularınızı yanıtlayalım.', voice: ''},
    ],
    caption:
      'Karot, binanın kolon ve perdelerinden alınan silindir beton numunesidir. Laboratuvar sonuçları düzeltilerek analizde kullanılan mevcut beton dayanımı belirlenir; bu değer donatı ve rölöve bilgileriyle birlikte değerlendirilir.',
    hashtags: [...TAGS_BASE, '#Karot', '#BetonDayanımı'],
  },
  {
    id: 'B04-Guclendirme-mi-Yeniden-Yapim-mi',
    number: 4,
    series: SERIES,
    topic: 'Güçlendirme',
    scenes: [
      {type: 'hook', seconds: 6.5, kicker: 'Sık sorulan soru', title: 'Güçlendirme mi, yeniden yapım mı?', highlight: 'Güçlendirme', illo: 'building', voice: 'Sık sorulan bir soru: Binam güçlendirilebilir mi, yoksa yıkılıp yeniden mi yapılmalı?'},
      {
        type: 'compare',
        seconds: 15,
        title: 'İki yol, ortak hedef: güvenlik',
        left: {title: 'Güçlendirme', items: ['Mevcut bina korunur', 'Kolon mantolama, perde ekleme gibi yöntemler', 'Uygulanabilirliği analizle belirlenir']},
        right: {title: 'Yeniden yapım', items: ['Bina yıkılıp yeniden projelendirilir', 'Güncel deprem yönetmeliğine göre tasarım', '6306 kapsamında yürütülebilir']},
        footer: 'Analiz ve maliyet yol gösterir; kararı kat malikleri verir.',
        voice: 'Güçlendirmede mevcut taşıyıcı sistem korunur, yeniden yapımda yeni bina tasarlanır. İkisi de güncel deprem yönetmeliğine tabidir. Uygunluğu analiz gösterir, kararı malikler verir.',
      },
      {type: 'bullets', seconds: 9, title: 'Doğru karar için', items: ['Önce binanın mevcut durumu tespit edilir.', 'Teknik ve ekonomik seçenekler birlikte değerlendirilir.'], voice: 'Doğru karar için önce binanın durumu tespit edilir, sonra teknik ve ekonomik seçenekler birlikte değerlendirilir.'},
      {type: 'cta', seconds: 4, title: 'Binanız için doğru yolu birlikte seçelim.', voice: ''},
    ],
    caption:
      'Güçlendirme mi, yeniden yapım mı? Cevap binaya göre değişir. Mühendislik analizi ve maliyet karşılaştırması yol gösterir; kararı kat malikleri yasal çoğunlukla verir. Riskli yapı tespit edilen binada da güçlendirme mümkün olabilir; ancak teknik uygunluk tespiti, malik kararı, proje ve ruhsat, yıktırma için verilen süre içinde tamamlanmalıdır.',
    hashtags: [...TAGS_BASE, '#YapıGüçlendirme', '#Güçlendirme'],
  },
  {
    id: 'B05-Kentsel-Donusum-Sureci',
    number: 5,
    series: SERIES,
    topic: 'Kentsel dönüşüm',
    scenes: [
      {type: 'hook', seconds: 5.5, kicker: '6306 sayılı Kanun', title: 'Riskli yapıda dönüşüm nasıl ilerler?', highlight: 'Riskli yapıda', illo: 'building', voice: 'Riskli yapıda dönüşüm süreci nasıl ilerler? Ana adımlara birlikte bakalım.'},
      {
        type: 'steps',
        seconds: 24,
        title: 'Süreç adım adım',
        steps: [
          {title: 'Riskli yapı tespiti', text: 'Lisanslı kuruluş yapar, idare inceler.'},
          {title: 'Tapuya beyan', text: 'Tespit tapuya işlenir; 15 gün itiraz hakkı vardır.'},
          {title: 'Maliklerin kararı', text: 'Hisse oranında salt çoğunlukla karar alınır.'},
          {title: 'Yıkım, proje, ruhsat', text: 'Tahliye-yıkım yapılır; proje onaylanır, ruhsat alınır.'},
          {title: 'Yapım', text: 'Bina denetim altında inşa edilir.'},
        ],
        voice: 'Riskli yapı tespiti, tapuya beyan ve itiraz süresi, maliklerin kararı, tahliye ve yıkım, proje ve ruhsat, ardından denetim altında yapım.',
        voiceParts: ['Riskli yapı tespiti,', 'tapuya beyan ve itiraz süresi,', 'maliklerin kararı,', 'tahliye ve yıkım, proje ve ruhsat,', 'ardından denetim altında yapım.'],
      },
      {type: 'cta', seconds: 4, title: 'Sürecin her adımında yanınızdayız.', voice: ''},
    ],
    caption:
      'Riskli yapıda dönüşüm 6306 sayılı Kanun kapsamında adım adım ilerler: riskli yapı tespiti, tapuya beyan (15 gün itiraz hakkı), maliklerin kararı, tahliye-yıkım, proje-ruhsat ve yapım. Aklınıza takılanları bize sorun.',
    hashtags: [...TAGS_BASE, '#6306', '#KentselDönüşümSüreci'],
  },
];
