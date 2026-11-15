import {continueRender, delayRender, staticFile} from 'remotion';

// Inter yazı tipi public/fonts içinde projeyle birlikte gelir (OFL-1.1, bkz. public/fonts/LICENSE-Inter.txt).
// Böylece render alınan makinede Inter kurulu olmasa da satır kırılımları değişmez.
export const BUNDLED_FAMILY = 'Inter Bundled';

const weights: [number, string][] = [
  [400, 'Inter-Regular.otf'],
  [500, 'Inter-Medium.otf'],
  [600, 'Inter-SemiBold.otf'],
  [700, 'Inter-Bold.otf'],
  [800, 'Inter-ExtraBold.otf'],
  [900, 'Inter-Black.otf'],
];

let started = false;
export const ensureFonts = () => {
  if (started || typeof document === 'undefined' || typeof FontFace === 'undefined') return;
  started = true;
  const handle = delayRender('Inter yazı tipi yükleniyor');
  Promise.all(
    weights.map(([weight, file]) => {
      const face = new FontFace(BUNDLED_FAMILY, `url('${staticFile(`fonts/${file}`)}') format('opentype')`, {weight: String(weight)});
      return face.load().then((f) => {
        document.fonts.add(f);
      });
    }),
  )
    .catch((e) => console.warn('Yazı tipi yüklenemedi, sistem yazı tipine düşülüyor', e))
    .finally(() => continueRender(handle));
};
