// Bölüm verilerinden senaryo + paylaşım metni dokümanları üretir:
//   SENARYOLAR-PILOT.md         ← src/episodes/index.ts (Pilot, biçim değişmedi)
//   SENARYOLAR-SEZON1.md  ← src/episodes/sezon1/index.ts (sahne/satır/kaynak tablosu + okuma hızı ve kaynak denetimi)
import {writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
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
writeFileSync('SENARYOLAR-PILOT.md', md);
console.log('SENARYOLAR-PILOT.md yazıldı');

// ───────────── Sezon 1 ─────────────
// Sezon 1 dosyaları birbirini uzantısız içe aktarır → esbuild ile tek dosyaya paketlenip yüklenir.
const tmp = mkdtempSync(join(tmpdir(), 'sezon1-'));
const entry = join(tmp, 'entry.ts');
writeFileSync(
  entry,
  `export {episodes2, demoEpisode} from ${JSON.stringify(join(process.cwd(), 'src/episodes/sezon1/index.ts'))};\n` +
    `export {planScene, CPS} from ${JSON.stringify(join(process.cwd(), 'src/components/s2/plan.ts'))};\n`,
);
const out = join(tmp, 'bundle.mjs');
await build({entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error'});
const {episodes2, planScene, CPS} = await import(pathToFileURL(out).href);
rmSync(tmp, {recursive: true, force: true});

const NAME = {elif: 'Elif', nermin: 'Nermin Teyze', hasan: 'Hasan Bey'};
const SET = {entrance: 'Apartman girişi', street: 'Bina cephesi / sokak', office: "Elif'in ofisi", basement: 'Bodrum / otopark', livingRoom: 'Oturma odası'};
const esc = (t) => String(t ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const sceneScreen = (s) => {
  if (s.type === 'set-dialog') {
    const cast = Object.keys(s.cast).map((k) => NAME[k]).join(', ');
    const extra = [s.board ? `tahta: ${s.board.title}` : '', ...(s.callouts ?? []).map((c) => `etiket: “${c.text}”`)].filter(Boolean).join(' · ');
    return `${SET[s.set.id]} (${s.set.time ?? 'varsayılan'}) — ${cast}${extra ? ' · ' + extra : ''}`;
  }
  if (s.type === 'board') {
    const b = s.board;
    const items = b.layout === 'compare' ? `${b.left?.title} ↔ ${b.right?.title}` : (b.items ?? []).map((x, i) => `${i + 1}) ${x.text}`).join(' ');
    return `Tahta: **${b.title}** ${items}${b.diagram ? ` · diyagram: ${b.diagram.name}${b.diagram.labels ? ` (${b.diagram.labels.join(', ')})` : ''}` : ''}`;
  }
  if (s.type === 'insert') {
    const c = s.insert;
    if (c.kind === 'screen') return `Insert (temsilî ekran): “${c.appTitle}” · arama: ${c.query ?? '—'} · sonuç: ${c.result?.title ?? '—'}${c.callout ? ` · etiket: “${c.callout.text}”` : ''}`;
    if (c.kind === 'card') return `Insert (kart): **${c.title}** — ${c.items.map((x) => x.text).join(' / ')}`;
    return `Insert (telefonla fotoğraf): ${SET[c.set.id]}${c.caption ? ` · “${c.caption}”` : ''}`;
  }
  return `Kapanış kartı: ${s.title}`;
};

let m2 = '# Yapı Güvenliği 101 — Sezon 1 Senaryoları\n\n';
m2 += '> Bu dosya `npm run texts` ile `src/episodes/sezon1/` içinden otomatik üretilir. Elle düzenlemeyin.\n';
m2 += '> **Hiçbir bölüm onaysız yayınlanmaz.** Teknik ifadeler Gürkan Bey, görsel kararlar Özlem Hanım onayından geçer. Kaynağı “doğrulanmalı” olan iddia ekrana çıkamaz.\n\n';
const warnings = [];
for (const ep of episodes2) {
  const plans = ep.scenes.map((s) => planScene(s));
  const overlap = ep.scenes.reduce((a, s, i) => a + (i > 0 && (s.transition ?? 'fade') === 'fade' ? 8 : 0), 0);
  const total = (plans.reduce((a, p) => a + p.frames, 0) - overlap) / 30;
  m2 += `## Bölüm ${ep.number}: ${ep.topic} (${total.toFixed(1)} sn) — durum: **${ep.status}**\n\n`;
  m2 += `Dosyalar: \`out/${ep.id}-dikey.mp4\` (9:16) · \`out/${ep.id}-yatay.mp4\` (16:9)\n\n`;
  m2 += '| # | Tip | Süre | Ekran | Konuşan: metin |\n|---|---|---|---|---|\n';
  ep.scenes.forEach((s, i) => {
    const p = plans[i];
    const lines = p.lines.map((l) => `**${NAME[l.by]}:** ${esc(l.text)}`).join('<br>') || '—';
    m2 += `| ${i + 1} | ${s.type} | ${(p.frames / 30).toFixed(1)} sn | ${esc(sceneScreen(s))} | ${lines} |\n`;
    p.lines.forEach((l) => {
      const cps = l.text.length / ((l.end - l.start) / 30);
      if (cps > 16.5) warnings.push(`${ep.id} sahne ${i + 1} satır ${l.i + 1}: okuma hızı ${cps.toFixed(1)} karakter/sn (> 16) — dur'u uzatın ya da metni kısaltın`);
    });
    if (s.note) m2 += `|  |  |  | _Not: ${esc(s.note)}_ |  |\n`;
  });
  m2 += `\n**Açıklama:** ${ep.caption || '—'}\n\n**Etiketler:** ${ep.hashtags.join(' ') || '—'}\n\n`;
  m2 += '**Kaynaklar (her olgusal iddia):**\n\n';
  if (!ep.sources.length) m2 += '- _Kaynak girilmedi._\n';
  ep.sources.forEach((s) => (m2 += `- ${s.status === 'doğrulandı' ? '✅' : '⏳'} “${esc(s.claim)}” — ${esc(s.source)} (${s.status})\n`));
  if (total > 45) warnings.push(`${ep.id}: süre ${total.toFixed(1)} sn (> 45 sn)`);
  if (ep.status === 'onaylandı' && ep.sources.some((s) => s.status !== 'doğrulandı')) warnings.push(`${ep.id}: 'onaylandı' ama doğrulanmamış kaynak var`);
  m2 += '\n---\n\n';
}
if (warnings.length) m2 += '## Denetim uyarıları\n\n' + warnings.map((w) => `- ${w}`).join('\n') + '\n';
m2 += `\n_Okuma hızı varsayımı: ${CPS} karakter/sn (rehber 14–16)._\n`;
writeFileSync('SENARYOLAR-SEZON1.md', m2);
console.log('SENARYOLAR-SEZON1.md yazıldı' + (warnings.length ? ` (${warnings.length} uyarı)` : ''));
