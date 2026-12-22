// Usage: node tools/gen-images.mjs <slug> [--force] [--only 1,3]   (cảnh đánh số từ 1)
// Sinh ảnh cho mọi cảnh trong projects/<slug>/story.json -> public/<slug>/img/<id>.jpg. Có cache; --dry chỉ in prompt.
// Nhà cung cấp: pollinations (mặc định, miễn phí) | horde (miễn phí, khóa ẩn danh, chậm) | openai (cần OPENAI_API_KEY). Đổi bằng story.image.provider hoặc IMAGE_PROVIDER.
import fs from 'node:fs'; import path from 'node:path';
import {scenePrompt, imageId, imageProvider, imageSeed, imageRel} from './prompt.mjs';

const args = process.argv.slice(2), slug = args.find((a) => !a.startsWith('--') && !/^[\d,]+$/.test(a));
const force = args.includes('--force'), dry = args.includes('--dry');
const oi = args.indexOf('--only'), only = oi >= 0 ? new Set(args[oi + 1].split(',').map(Number)) : null;
if (!slug || !/^[a-z0-9-]+$/i.test(slug)) throw new Error('Cú pháp: node tools/gen-images.mjs <slug> [--force] [--dry] [--only 1,3]');
const root = path.resolve(import.meta.dirname, '..');
const story = JSON.parse(fs.readFileSync(`${root}/projects/${slug}/story.json`, 'utf8').replace(/^﻿/, ''));
const provider = imageProvider(story);
const W = 720, H = 1280;

async function fetchBuf(url, opt) {
  const r = await fetch(url, {...opt, signal: AbortSignal.timeout(180000)});
  if (!r.ok) {
    const body = await r.text();
    throw Object.assign(new Error(`HTTP ${r.status} ${body.slice(0, 160)}`), {waitSec: +(body.match(/Retry after (\d+)s/)?.[1] ?? 0)});
  }
  return r;
}
const gen = {
  async pollinations(prompt, seed) {
    const q = new URLSearchParams({width: W, height: H, seed, nologo: 'true', model: story.image?.model || 'flux'});
    return Buffer.from(await (await fetchBuf(`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${q}`)).arrayBuffer());
  },
  // AI Horde: miễn phí, khóa ẩn danh 0000000000 (hàng đợi chậm, ưu tiên thấp nhất). Có HORDE_API_KEY thì dùng khóa riêng.
  async horde(prompt, seed) {
    const H = {'content-type': 'application/json', apikey: process.env.HORDE_API_KEY || '0000000000', 'Client-Agent': 'video-kit:1.0:unknown'};
    const body = {prompt: prompt.slice(0, 1400), nsfw: false, censor_nsfw: true, r2: true, shared: false, slow_workers: true,
      params: {width: story.image?.width ?? 384, height: story.image?.height ?? 640, steps: story.image?.steps ?? 20, cfg_scale: 7, sampler_name: 'k_euler_a', n: 1, seed: String(seed)}};
    if (story.image?.model) body.models = [story.image.model];
    const {id} = await (await fetchBuf('https://aihorde.net/api/v2/generate/async', {method: 'POST', headers: H, body: JSON.stringify(body)})).json();
    const t0 = Date.now();
    for (let last = '';;) {
      await new Promise((r) => setTimeout(r, 6000));
      const c = await (await fetchBuf(`https://aihorde.net/api/v2/generate/check/${id}`, {headers: H})).json();
      if (c.faulted) throw new Error('horde faulted');
      const msg = `  hàng đợi: vị trí ${c.queue_position ?? '?'}, ~${c.wait_time ?? '?'}s`;
      if (msg !== last) { console.log(msg); last = msg; }
      if (c.done) break;
      if (Date.now() - t0 > 15 * 60000) { await fetch(`https://aihorde.net/api/v2/generate/status/${id}`, {method: 'DELETE', headers: H}); throw new Error('quá 15 phút trong hàng đợi'); }
    }
    const g = (await (await fetchBuf(`https://aihorde.net/api/v2/generate/status/${id}`, {headers: H})).json()).generations?.[0];
    if (!g?.img) throw new Error('horde không trả ảnh');
    return g.img.startsWith('http') ? Buffer.from(await (await fetchBuf(g.img)).arrayBuffer()) : Buffer.from(g.img, 'base64');
  },
  async openai(prompt) {
    if (!process.env.OPENAI_API_KEY) throw new Error('Thiếu OPENAI_API_KEY');
    const r = await fetchBuf('https://api.openai.com/v1/images/generations', {method: 'POST',
      headers: {'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}`},
      body: JSON.stringify({model: story.image?.model || 'gpt-image-1', prompt, size: '1024x1536', n: 1})});
    return Buffer.from((await r.json()).data[0].b64_json, 'base64');
  },
};
if (!gen[provider]) throw new Error(`Nhà cung cấp không hỗ trợ: ${provider}`);

fs.mkdirSync(`${root}/public/${slug}/img`, {recursive: true});
let ok = 0, fail = 0;
for (let i = 0; i < story.scenes.length; i++) {
  if (only && !only.has(i + 1)) continue;
  const s = story.scenes[i];
  if (s.image) { console.log(`cảnh ${i + 1}: dùng ảnh riêng ${s.image}`); continue; }
  const prompt = scenePrompt(story, s), seed = imageSeed(story, i);
  const rel = imageRel(slug, imageId(prompt, provider, seed)), file = `${root}/public/${rel}`;
  if (dry) { console.log(`cảnh ${i + 1}: ${prompt}\n`); continue; }
  if (!force && fs.existsSync(file) && fs.statSync(file).size > 5000) { console.log(`cảnh ${i + 1}: có sẵn`); ok++; continue; }
  try {
    let buf;
    for (let t = 1; ; t++) {
      try { buf = await gen[provider](prompt, seed); if (buf.length < 5000) throw new Error('ảnh rỗng'); break; }
      catch (e) {
        if (t >= 6 || /HTTP 40[13]/.test(e.message) && !e.waitSec) throw e;
        const w = e.waitSec ? e.waitSec + 2 : 3 * t;
        console.log(`  chờ ${w}s rồi thử lại (${e.waitSec ? 'giới hạn miễn phí' : e.message.slice(0, 60)})`);
        await new Promise((r) => setTimeout(r, w * 1000));
      }
    }
    fs.writeFileSync(`${file}.part`, buf); fs.renameSync(`${file}.part`, file);
    console.log(`cảnh ${i + 1}: đã sinh (${(buf.length / 1024) | 0} KB)`); ok++;
  } catch (e) { console.error(`cảnh ${i + 1}: LỖI ${e.message}`); fail++; }
}
if (!dry) console.log(`Ảnh: ${ok} ok, ${fail} lỗi (${provider}). Chạy lại để thử tiếp các cảnh lỗi.`);
process.exit(fail ? 1 : 0);
