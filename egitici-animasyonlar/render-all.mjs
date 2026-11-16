// Bölümleri out/ klasörüne MP4 olarak render eder; her video için kapak görseli (60. kare) de üretir.
// Kullanım: npm run render            (Sezon 1 + Sezon 2, demo hariç)
//           npm run render -- B03     (id'si "B03" ile başlayanlar)
//           npm run render -- S2      (Sezon 2: her bölüm hem dikey hem yatay → <id>-dikey.mp4 / <id>-yatay.mp4 + kapaklar)
//           npm run render -- S2B01   (tek Sezon 2 bölümü, iki en-boy oranı)
//           npm run render -- S2DEMO  (sahne motoru demosu; yalnız açıkça istenince)
// Not: render etmek yayınlamak değildir. Sezon 2 bölümleri onaylanana kadar ekranda TASLAK filigranı taşır.
import {execSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';

const filter = process.argv[2] ?? '';
const ids = execSync('npx remotion compositions src/index.ts --quiet', {encoding: 'utf8'}).trim().split(/\s+/);
const selected = ids.filter((id) => id.startsWith(filter) && (filter.startsWith('S2DEMO') || !id.startsWith('S2DEMO')));
if (!selected.length) console.log(`"${filter}" ile başlayan composition yok. Mevcut: ${ids.join(', ')}`);
mkdirSync('out', {recursive: true});
for (const id of selected) {
  console.log(`\n▶ ${id}`);
  execSync(`npx remotion render src/index.ts ${id} out/${id}.mp4 --codec=h264 --crf=20`, {stdio: 'inherit'});
  // Kapak: 60. kare (Sezon 1'de başlık/çizim hazır; Sezon 2'de ilk sahnenin kuruluş planı)
  execSync(`npx remotion still src/index.ts ${id} out/${id}-kapak.png --frame=60`, {stdio: 'inherit'});
}
