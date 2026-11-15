import type {Episode} from '../types';

const SERIES = 'Yapı Güvenliği 101';
const TAGS_BASE = ['#Balıkesir', '#KentselDönüşüm', '#RiskliYapı', '#DepremGüvenliği', '#İnşaatMühendisliği'];

// NOT: Teknik ifadeler yayından önce Gürkan Bey'in onayından geçmelidir (bkz. ICERIK-ONAY.md).
export const episodes: Episode[] = [
  {
    id: 'B01-Riskli-Yapi-Tespiti',
    number: 1,
    series: SERIES,
    topic: 'Riskli yapı tespiti',
    scenes: [
      {type: 'hook', seconds: 4, kicker: 'Binanız riskli mi?', title: 'Tespit süreci 4 adımda', highlight: '4 adımda', illo: 'building', voice: 'Binanızın riskli olup olmadığını merak ediyor musunuz? Süreç dört adımda ilerler.'},
      {
        type: 'steps',
        seconds: 18,
        title: 'Riskli yapı tespiti nasıl yapılır?',
        steps: [
          {title: 'Başvuru', text: 'Malik veya kanuni temsilcisi, Bakanlık lisanslı bir kuruluşa başvurur.'},
          {title: 'Saha incelemesi', text: 'Rölöve alınır, beton numunesi (karot) ve donatı tespiti yapılır.'},
          {title: 'Analiz ve rapor', text: 'Bina, yürürlükteki tespit esaslarına göre değerlendirilir.'},
          {title: 'Onay', text: 'Rapor İl Müdürlüğü incelemesinden geçer, sonuç tapuya bildirilir.'},
        ],
        voice: 'Başvuru, saha incelemesi, analiz ve rapor, son olarak da raporun İl Müdürlüğü tarafından incelenip onaylanması.',
      },
      {type: 'bullets', seconds: 7, title: 'Bilmeniz gerekenler', items: ['Tespit için tüm malikler gerekmez; tek malik de başvurabilir.', 'Sonuca kanuni süre içinde itiraz edilebilir.', 'Lisanslı kuruluşu seçmek sizin elinizde.'], voice: 'Tek bir malik bile başvurabilir, sonuca kanuni süre içinde itiraz hakkınız vardır.'},
      {type: 'cta', seconds: 4, title: 'Binanızın durumunu birlikte öğrenelim.', voice: ''},
    ],
    caption: 'Binanız riskli mi? 6306 sayılı Kanun kapsamında riskli yapı tespiti 4 adımda ilerler: başvuru, saha incelemesi, analiz ve rapor, onay. Sorularınız için bize yazın.',
    hashtags: [...TAGS_BASE, '#6306', '#RiskliYapıTespiti'],
  },
  {
    id: 'B02-Kolon-Kesilmez',
    number: 2,
    series: SERIES,
    topic: 'Taşıyıcı sistem',
    scenes: [
      {type: 'hook', seconds: 5, kicker: 'Dükkân tadilatı yapacaksanız', title: 'Kolona dokunmadan önce izleyin', highlight: 'Kolona', illo: 'building', voice: 'Dükkânınızda tadilat mı yapacaksınız? Kolona dokunmadan önce bu videoyu izleyin.'},
      {type: 'bullets', seconds: 9, title: 'Bir kolon gidince ne olur?', items: ['Yük, komşu kolonlara ve kirişlere biner.', 'Döşemelerde sehim ve çatlaklar oluşabilir.'], tone: 'warning', illo: 'building-cut-column', voice: 'Kaldırılan kolonun taşıdığı yük, komşu elemanlara biner. Bu da sehim ve çatlaklara yol açabilir.'},
      {type: 'bullets', seconds: 9, title: 'Taşıyıcı elemanlar', items: ['Kolon, perde duvar ve kiriş binanın iskeletidir.', 'Kesmek, delmek veya pas payını sıyırmak kapasiteyi düşürür.', 'Her müdahale öncesi inşaat mühendisine danışın.'], voice: 'Kolon, perde ve kiriş binanın iskeletidir. Kesmek ya da delmek taşıma kapasitesini düşürür. Önce mutlaka bir inşaat mühendisine danışın.'},
      {type: 'cta', seconds: 4, title: 'Tadilattan önce bize danışın.', voice: ''},
    ],
    caption: 'Kolon, perde ve kiriş binanın iskeletidir. Tadilat sırasında kesilen tek bir kolon bile tüm binanın güvenliğini etkileyebilir. Müdahaleden önce mutlaka bir inşaat mühendisine danışın.',
    hashtags: [...TAGS_BASE, '#Tadilat', '#TaşıyıcıSistem'],
  },
  {
    id: 'B03-Karot-Nedir',
    number: 3,
    series: SERIES,
    topic: 'Karot numunesi',
    scenes: [
      {type: 'hook', seconds: 4, kicker: 'Sahada sık duyulan soru', title: 'Karot nedir, neden alınır?', highlight: 'Karot', voice: 'Riskli yapı tespitinde sıkça duyduğunuz karot nedir, neden alınır?'},
      {type: 'bullets', seconds: 11, title: 'Betonun karnesi', items: ['Taşıyıcı elemandan silindir beton numunesi alınır.', 'Laboratuvarda basınç dayanımı ölçülür.'], illo: 'core', voice: 'Taşıyıcı elemandan silindir şeklinde bir beton numunesi alınır ve laboratuvarda basınç dayanımı ölçülür.'},
      {type: 'bullets', seconds: 8, title: 'Neden önemli?', items: ['Analizde binanın gerçek beton dayanımı kullanılır.', 'Numune yerleri mühendis tarafından belirlenir.', 'Alınan yerler uygun onarım harcıyla kapatılır.'], voice: 'Böylece analizde binanın gerçek beton dayanımı kullanılır. Numune alınan yerler uygun harçla onarılır.'},
      {type: 'cta', seconds: 4, title: 'Sorularınızı yanıtlayalım.', voice: ''},
    ],
    caption: 'Karot, binanın taşıyıcı elemanlarından alınan silindir beton numunesidir. Laboratuvarda ölçülen dayanım, binanın gerçek durumunu analize yansıtır.',
    hashtags: [...TAGS_BASE, '#Karot', '#BetonDayanımı'],
  },
  {
    id: 'B04-Guclendirme-mi-Yeniden-Yapim-mi',
    number: 4,
    series: SERIES,
    topic: 'Güçlendirme',
    scenes: [
      {type: 'hook', seconds: 4, kicker: 'En çok sorulan soru', title: 'Güçlendirme mi, yeniden yapım mı?', highlight: 'Güçlendirme', illo: 'building', voice: 'En çok sorulan soru: Binam güçlendirilebilir mi, yoksa yıkılıp yeniden mi yapılmalı?'},
      {
        type: 'compare',
        seconds: 13,
        title: 'İki yol, tek kriter: güvenlik',
        left: {title: 'Güçlendirme', items: ['Mevcut bina korunur', 'Mantolama, perde ekleme gibi yöntemler', 'Uygulanabilirliği analizle belirlenir']},
        right: {title: 'Yeniden yapım', items: ['Bina yıkılıp yeniden projelendirilir', 'Güncel deprem yönetmeliğine göre tasarım', 'Kentsel dönüşüm ile planlanabilir']},
        footer: 'Karar; analiz sonuçları ve maliyet karşılaştırmasıyla verilir.',
        voice: 'Güçlendirmede mevcut bina korunur. Yeniden yapımda bina güncel yönetmeliğe göre baştan tasarlanır. Hangisinin uygun olduğu analizle belirlenir.',
      },
      {type: 'bullets', seconds: 6, title: 'Doğru karar için', items: ['Önce binanın mevcut durumu tespit edilir.', 'Teknik ve ekonomik seçenekler birlikte değerlendirilir.'], voice: 'Doğru karar için önce binanın durumu tespit edilir, sonra teknik ve ekonomik seçenekler birlikte değerlendirilir.'},
      {type: 'cta', seconds: 4, title: 'Binanız için doğru yolu birlikte seçelim.', voice: ''},
    ],
    caption: 'Güçlendirme mi, yeniden yapım mı? Cevap her bina için farklıdır. Karar; mühendislik analizi ve maliyet karşılaştırmasıyla verilir.',
    hashtags: [...TAGS_BASE, '#YapıGüçlendirme', '#Güçlendirme'],
  },
  {
    id: 'B05-Kentsel-Donusum-Sureci',
    number: 5,
    series: SERIES,
    topic: 'Kentsel dönüşüm',
    scenes: [
      {type: 'hook', seconds: 4, kicker: '6306 sayılı Kanun', title: 'Kentsel dönüşüm nasıl ilerler?', highlight: 'Kentsel dönüşüm', illo: 'building', voice: 'Kentsel dönüşüm süreci nasıl ilerler? Ana adımlara birlikte bakalım.'},
      {
        type: 'steps',
        seconds: 20,
        title: 'Süreç adım adım',
        steps: [
          {title: 'Riskli yapı tespiti', text: 'Lisanslı kuruluşça yapılır ve onaylanır.'},
          {title: 'Tapuya şerh', text: 'Riskli yapı kararı tapu kaydına işlenir.'},
          {title: 'Malikler kararı', text: 'Uygulama kararı, kanundaki çoğunlukla alınır.'},
          {title: 'Proje ve ruhsat', text: 'Yeni bina projelendirilir, yapı ruhsatı alınır.'},
          {title: 'Yapım', text: 'Bina denetim altında inşa edilir.'},
        ],
        voice: 'Riskli yapı tespiti, tapuya şerh, maliklerin kararı, proje ve ruhsat, ve son olarak denetim altında yapım.',
      },
      {type: 'cta', seconds: 4, title: 'Sürecin her adımında yanınızdayız.', voice: ''},
    ],
    caption: 'Kentsel dönüşüm 6306 sayılı Kanun kapsamında adım adım ilerler: riskli yapı tespiti, tapuya şerh, malikler kararı, proje-ruhsat ve yapım. Aklınıza takılanları bize sorun.',
    hashtags: [...TAGS_BASE, '#6306', '#KentselDönüşümSüreci'],
  },
];
