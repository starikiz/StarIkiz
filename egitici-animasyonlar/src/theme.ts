// Marka ayarları — renkleri ve iletişim bilgisini buradan değiştirin.
export const theme = {
  bg: '#0E1B2C', // lacivert zemin
  bgSoft: '#15263D',
  grid: 'rgba(120,170,230,0.08)',
  ink: '#F4F1EA', // ana metin
  inkSoft: 'rgba(244,241,234,0.72)',
  accent: '#F2A93B', // vurgu (inşaat sarısı/turuncu)
  accentSoft: 'rgba(242,169,59,0.16)',
  safe: '#4CC38A',
  danger: '#E5534B',
  font: '"Inter Bundled", Inter, "Inter Display", system-ui, sans-serif', // "Inter Bundled": public/fonts
};

export const brand = {
  name: 'Star İkiz',
  fullName: 'Star İkiz Mimarlık Mühendislik İnşaat',
  tagline: 'Riskli yapı tespiti · Güçlendirme · Kentsel dönüşüm',
  city: 'Balıkesir',
  // TODO: gerçek iletişim bilgisini girin (telefon / web / Instagram)
  contact: 'İletişim için DM gönderin',
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Güvenli alanlar (Reels / TikTok / Shorts arayüzü). Önemli içerik bu sınırların içinde kalır.
// Üst ~220 px: uygulama üst bandı (yalnızca dekoratif seri bandı) · Alt ~380 px: açıklama, kullanıcı adı, müzik satırı
// Sağ kenar ~120 px (y 1100–1700): beğeni/yorum/paylaş sütunu · Yan boşluk: 80 px
export const layout = {
  side: 80,
  contentTop: 250, // sahne başlıkları buradan başlar
  contentBottom: 1350, // sahne içeriği bu çizgide biter; altı alt yazıya ayrılır
  subtitleBottom: 400, // alt yazı kutusunun alt kenarı: 1920 - 400 = 1520 (< 1540)
  subtitleSide: 130, // alt yazı kutusu sağdaki ikon sütununa girmesin
};
