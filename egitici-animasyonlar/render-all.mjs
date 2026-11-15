// Tüm bölümleri out/ klasörüne MP4 olarak render eder; her bölüm için kapak görseli (0. kare) de üretir.
// Kullanım: npm run render            (hepsi)
//           npm run render -- B03     (id'si "B03" ile başlayanlar)
import {execSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';

const filter = process.argv[2] ?? '';
const ids = execSync('npx remotion compositions src/index.ts --quiet', {encoding: 'utf8'}).trim().split(/\s+/);
mkdirSync('out', {recursive: true});
for (const id of ids.filter((id) => id.startsWith(filter))) {
  console.log(`\n▶ ${id}`);
  execSync(`npx remotion render src/index.ts ${id} out/${id}.mp4 --codec=h264 --crf=20`, {stdio: 'inherit'});
  // Kapak: ilk kare başlık ve çizim hazır olacak şekilde tasarlandı (Reels/TikTok kapağı olarak kullanılabilir)
  execSync(`npx remotion still src/index.ts ${id} out/${id}-kapak.png --frame=60`, {stdio: 'inherit'});
}
