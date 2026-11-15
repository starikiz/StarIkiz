// Bölüm verilerinden senaryo + paylaşım metni dokümanı üretir: SENARYOLAR.md
import {writeFileSync} from 'node:fs';
const {episodes} = await import('./src/episodes/index.ts');

let md = '# Yapı Güvenliği 101 — Senaryolar ve Paylaşım Metinleri\n\n';
md += '> Bu dosya `npm run texts` ile `src/episodes/index.ts` içinden otomatik üretilir. Elle düzenlemeyin.\n\n';
for (const ep of episodes) {
  const total = ep.scenes.reduce((a, s) => a + s.seconds, 0);
  md += `## Bölüm ${ep.number}: ${ep.topic} (${total} sn)\n\nDosya: \`out/${ep.id}.mp4\`\n\n`;
  md += '| # | Süre | Ekran | Seslendirme |\n|---|---|---|---|\n';
  ep.scenes.forEach((s, i) => {
    const screen =
      s.type === 'steps' ? `${s.title}: ${s.steps.map((x, j) => `${j + 1}) ${x.title}`).join(' ')}` :
      s.type === 'bullets' ? `${s.title}: ${s.items.join(' / ')}` :
      s.type === 'compare' ? `${s.title}: ${s.left.title} ↔ ${s.right.title}` :
      s.title;
    md += `| ${i + 1} | ${s.seconds} sn | ${screen.replace(/\|/g, '/')} | ${s.voice || '— (kapanış kartı)'} |\n`;
  });
  md += `\n**Açıklama:** ${ep.caption}\n\n**Etiketler:** ${ep.hashtags.join(' ')}\n\n---\n\n`;
}
writeFileSync('SENARYOLAR.md', md);
console.log('SENARYOLAR.md yazıldı');
