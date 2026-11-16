// DEMO — sahne motorunun bütün özelliklerini gösteren deneme bölümü (S1DEMO-dikey / S1DEMO-yatay).
// YAYIN İÇİN DEĞİLDİR. Metinler motor denemesi içindir; teknik ifadeler SEZON1-ONERILER.md taslağından alındı ve
// hiçbiri doğrulanmadı (bkz. sources). Ekranda TASLAK filigranı görünür.
import type {Episode2} from '../../types';

export const demo: Episode2 = {
  id: 'S1DEMO',
  number: 0,
  series: 'Yapı Güvenliği 101',
  topic: 'Sahne motoru demosu',
  status: 'taslak',
  scenes: [
    // 1) set-dialog · oturma odası: Elif yürüyerek girer, kamera yavaşça yaklaşır, çatlak ilerler, balon + etiket
    {
      type: 'set-dialog',
      set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 0.25}},
      lead: 1.4,
      cast: {
        nermin: {spot: 'nerminSofa', sofa: true, expr: 'worried', arms: 'hands-mouth', flip: true, keys: [{at: 'L1.end', arms: 'rest'}, {at: 'L2+0.4', expr: 'thinking'}, {at: 'L2.end', expr: 'happy'}]},
        elif: {spot: 'elifCenter', enter: {from: 'left', at: 0, dur: 1.5}, expr: 'happy', arms: 'rest'},
      },
      camera: [
        {at: 0, frame: 'wide', move: 'cut'},
        {at: 0.4, frame: 'twoShotWall', move: 'slow', dur: 3},
        {at: 'L2.end-0.6', frame: {v: 'hairlineClose', h: 'hairlineClose'}, move: 'ease', dur: 1.2},
      ],
      setKeys: [{at: 'L1', crack: 1, dur: 2.5}],
      callouts: [{at: 'L2.end+0.4', anchor: 'hairline', text: 'duvar–kolon birleşimi'}],
      lines: [
        {by: 'nermin', text: 'Elif Hanım, duvarda bir çatlak fark ettim. Binamız riskli mi?', arms: 'explain', bubble: 'Riskli mi?'},
        {by: 'elif', text: 'Her çatlak aynı anlama gelmez. Gelin, birlikte bakalım.', arms: 'explain'},
      ],
      tail: 2.2,
    },
    // 2) set-dialog · apartman girişi: pano yakın plan, ilan iğnelenir (hafif sarsıntı), kamera ikili çekime kayar; Nermin girer
    {
      type: 'set-dialog',
      set: {id: 'entrance', time: 'morning'},
      lead: 2.2,
      cast: {
        hasan: {spot: {v: 'hasanV', h: 'hasanBoard'}, expr: 'neutral', arms: 'rest'},
        nermin: {spot: {v: 'nerminV', h: 'nermin'}, enter: {from: 'left', at: 1.2, dur: 1.6}, expr: 'neutral', arms: 'clasp'},
      },
      camera: [
        {at: 0, frame: 'boardClose', move: 'cut'},
        {at: 0.95, shake: 0.35, dur: 0.4},
        {at: 1.5, frame: 'twoShot', move: 'ease', dur: 1.6},
      ],
      setKeys: [
        {at: 0.4, notice: 1, dur: 0.55},
        {at: 1.0, noticeHighlight: 1, dur: 0.3},
        {at: 'L2', noticeHighlight: 0, dur: 0.8},
      ],
      lines: [
        {by: 'hasan', text: 'Toplantı duyurusunu panoya astım.', expr: 'happy', arms: 'explain'},
        {by: 'nermin', text: 'Binamızı da konuşalım mı? Aklım hep o çatlakta.', expr: 'worried', arms: 'rest'},
        {by: 'hasan', text: 'Konuşalım. Önce bir mühendise danışalım.', expr: 'happy', arms: 'rest'},
      ],
    },
    // 3) board · ofis: Elif tahtada; maddeler satırlarla açılır, Elif işaret eder, kamera tahtaya yaklaşır
    {
      type: 'board',
      board: {
        title: 'Çatlak nerede?',
        layout: 'bullets',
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
    },
    // 4) insert · genel tablet ekranı (temsilî): arama yazılır, nötr sonuç, etiket
    {
      type: 'insert',
      transition: 'dip',
      insert: {
        kind: 'screen',
        device: 'tablet',
        appTitle: 'Bina sorgulama',
        query: 'Örnek Mahallesi, Örnek Sokak',
        typeAt: 0.5,
        result: {title: 'Kayıt bulunamadı', lines: ['Örnek ekran — gerçek bir hizmet değildir.']},
        callout: {text: 'Kayıt yok ≠ inceleme yapıldı', at: 'L1+1.6'},
      },
      lines: [{by: 'elif', text: 'Sorguda kayıt çıkmaması, binanın incelendiği anlamına gelmez.', pause: 1.6}],
    },
    // 5) set-dialog · bodrum: hasar ilerler, fener açılır, kamera inceleme → yakın plan, etiketler
    {
      type: 'set-dialog',
      transition: 'dip',
      set: {id: 'basement', time: 'night', props: {damage: 0.35}},
      cast: {
        elif: {spot: 'elifInspect', expr: 'neutral', arms: 'rest', keys: [{at: 'L2-0.3', arms: 'point', look: {x: 640, y: 1420}}]},
        hasan: {spot: 'hasan', expr: 'thinking', arms: 'rest', keys: [{at: 'L2+0.5', look: {x: 640, y: 1450}}]},
      },
      camera: [
        {at: 0, frame: 'twoShot', move: 'cut'},
        {at: 'L2', frame: 'inspect', move: 'ease', dur: 1.4},
        {at: 'L3', frame: 'closeUp', move: 'slow', dur: 2.4},
      ],
      setKeys: [
        {at: 'L1', damage: 0.9, dur: 3.5},
        {at: 'L2', inspect: 1, dur: 0.6},
      ],
      callouts: [
        {at: 'L3+1.2', anchor: 'damage', text: 'kabuk atma', side: 'right'},
        {at: 'L3+1.8', anchor: {x: 600, y: 1300}, text: 'pas izi', side: 'left'},
      ],
      lines: [
        {by: 'hasan', text: 'Kolondaki şu pası sıvayla kapatsak olmaz mı?', arms: 'explain'},
        {by: 'elif', text: 'Önce nedenini yerinde inceleyelim.', expr: 'thinking'},
        {by: 'elif', text: 'Üstünü kapatmadan önce nedeni anlaşılmalı.', expr: 'neutral'},
      ],
      tail: 1.6,
    },
    // 6) set-dialog · sokak: kesit açılır (xray), kısa kolon vurgulanır, kamera geri çekilip yaklaşır
    {
      type: 'set-dialog',
      set: {id: 'street', time: 'day'},
      cast: {
        elif: {spot: {v: 'elifDikey', h: 'elif'}, expr: 'happy', arms: 'explain'},
        hasan: {spot: {v: 'hasanDikey', h: 'hasan'}, expr: 'neutral'},
      },
      camera: [
        {at: 0, frame: {v: 'ikili', h: 'orta'}, move: 'cut'},
        {at: 'L1+1.0', frame: 'bina', move: 'slow', dur: 2.2},
        {at: 'L2', frame: 'kisaKolon', move: 'ease', dur: 1.6},
        {at: 'L3', frame: {v: {x: 1330, y: 1600, zoom: 1.9}, h: 'orta'}, move: 'cut'}, // dikeyde serbest kadraj: Hasan yakın
      ],
      setKeys: [
        {at: 'L1+1.2', xray: 1, dur: 1.4},
        {at: 'L2', highlightColumn: 'B2'},
        {at: 'L3', xray: 0, dur: 0.01},
      ],
      callouts: [{at: 'L2+1.4', until: 'L3', anchor: 'shortColumn', text: 'bant pencere yanındaki kolon', side: 'right', pos: 'below'}],
      lines: [
        {by: 'elif', text: 'Binanın taşıyıcı sistemine kesitten bakalım.'},
        {by: 'elif', text: 'Bant pencerelerin yanındaki kolona yakından bakalım.', pause: 1.2},
        {by: 'hasan', text: 'Demek her ayrıntı önemli.', expr: 'happy'},
      ],
    },
    // 7) insert · kontrol kartı
    {
      type: 'insert',
      insert: {kind: 'card', title: 'Çatlak fark ettiğinizde', items: [{text: 'Fotoğrafını çekin', at: 'L1'}, {text: 'Tarihini not edin', at: 'L2'}, {text: 'Bir mühendise danışın', at: 'L3'}]},
      lines: [
        {by: 'elif', text: 'Fotoğrafını çekin.'},
        {by: 'elif', text: 'Tarihini not edin.'},
        {by: 'elif', text: 'Bir mühendise danışın.'},
      ],
    },
    // 8) insert · telefonla fotoğraf (oturma odası kadrajı)
    {
      type: 'insert',
      insert: {kind: 'photo', set: {id: 'livingRoom', time: 'day', props: {crackKind: 'hairline-plaster', crack: 1}}, frame: {v: 'crackClose', h: 'crackClose'}, caption: 'Fotoğraf + tarih notu', stampAt: 'L1+0.8'},
      lines: [{by: 'nermin', text: 'Tamam, fotoğrafını hemen çekiyorum.'}],
    },
    // 9) kapanış
    {type: 'cta', title: 'Binanızın durumunu birlikte netleştirelim.', lines: [{by: 'elif', text: 'Binanızın durumunu birlikte netleştirelim.'}]},
  ],
  caption: 'DEMO — yayın için değildir.',
  hashtags: [],
  sources: [
    {claim: 'Her çatlak aynı anlama gelmez; ayrımı yerinde inceleme yapar.', source: 'SEZON1-ONERILER.md · S2-B03 (taslak)', status: 'doğrulanmalı'},
    {claim: 'Sorguda kayıt çıkmaması, binanın incelendiği anlamına gelmez.', source: 'SEZON1-ONERILER.md · S2-B02 (taslak)', status: 'doğrulanmalı'},
    {claim: 'Fotoğrafını çekin, tarihini not edin, bir mühendise danışın.', source: 'SEZON1-ONERILER.md · S2-B03 (taslak; firma tutumu netleşmeli)', status: 'doğrulanmalı'},
  ],
};
