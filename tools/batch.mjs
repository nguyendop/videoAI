// Usage: node tools/batch.mjs [slug...] [--force]   (không ghi slug: dựng mọi truyện chưa có video)
import fs from 'node:fs'; import path from 'node:path'; import {spawnSync} from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2), force = args.includes('--force');
let slugs = args.filter((a) => a !== '--force');
if (!slugs.length) slugs = fs.readdirSync(`${root}/projects`).filter((d) => fs.existsSync(`${root}/projects/${d}/story.json`));
const report = [];
for (const slug of slugs) {
  const video = `${root}/out/${slug}.mp4`, story = `${root}/projects/${slug}/story.json`;
  if (!force && fs.existsSync(video) && fs.existsSync(story) && fs.statSync(video).mtimeMs > fs.statSync(story).mtimeMs) {
    report.push(`BỎ QUA  ${slug} (đã có video)`); continue;
  }
  console.log(`\n=== ${slug} ===`);
  const r = spawnSync(process.execPath, [`${root}/tools/build.mjs`, slug], {stdio: 'inherit'});
  report.push(`${r.status === 0 ? 'XONG  ' : 'LỖI   '}  ${slug}`);
}
fs.mkdirSync(`${root}/out`, {recursive: true});
fs.writeFileSync(`${root}/out/batch-report.txt`, report.join('\n') + '\n');
console.log('\n' + (report.join('\n') || 'Chưa có truyện nào trong projects/'));
