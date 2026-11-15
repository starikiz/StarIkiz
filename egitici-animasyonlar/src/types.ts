export type Illustration = 'building' | 'building-cut-column' | 'core' | 'core-hero' | 'compare' | 'process' | 'none';

export type Scene =
  | {type: 'hook'; seconds: number; kicker?: string; title: string; highlight?: string; illo?: Illustration; voice: string}
  | {
      type: 'steps';
      seconds: number;
      title: string;
      steps: {title: string; text: string}[];
      voice: string;
      // İsteğe bağlı: alt yazının adımlarla eş zamanlı parçaları (adım başına bir parça).
      // Boşlukla birleştirildiğinde `voice` ile birebir aynı olmalıdır (npm run texts kontrol eder).
      voiceParts?: string[];
    }
  | {
      type: 'bullets';
      seconds: number;
      title: string;
      items: string[];
      tone?: 'neutral' | 'warning';
      illo?: Illustration;
      voice: string;
      stagger?: number; // maddeler arası gecikme (saniye); verilmezse otomatik
    }
  | {type: 'compare'; seconds: number; title: string; left: {title: string; items: string[]}; right: {title: string; items: string[]}; footer?: string; voice: string}
  | {type: 'cta'; seconds: number; title: string; voice: string};

export type Episode = {
  id: string; // Remotion composition id (harf, rakam, tire)
  number: number;
  series: string;
  topic: string;
  scenes: Scene[];
  caption: string; // paylaşım açıklaması
  hashtags: string[];
};
