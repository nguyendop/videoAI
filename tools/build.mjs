// Usage: node tools/build.mjs <slug>   (đọc projects/<slug>/story.json -> out/<slug>.mp4, -cover.png, .txt)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import {execSync} from 'node:child_process';
import {EdgeTTS} from 'node-edge-tts';
import {ensureAudio} from './audio.mjs';
import {scenePrompt, imageId, imageProvider, imageSeed, imageRel} from './prompt.mjs';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/i.test(slug)) throw new Error('slug chỉ gồm chữ không dấu, số và gạch ngang');
const root = path.resolve(import.meta.dirname, '..');
const story = JSON.parse(fs.readFileSync(`${root}/projects/${slug}/story.json`, 'utf8').replace(/^﻿/, ''));
if (!story.title || !story.scenes?.length || story.scenes.some((s) => !s.text?.trim())) throw new Error('story.json cần title và các cảnh có text');
const pub = `${root}/public/${slug}`;
fs.mkdirSync(pub, {recursive: true}); fs.mkdirSync(`${root}/out`, {recursive: true});
ensureAudio(`${root}/public/_audio`);

const FPS = 30, baseVoice = story.voice || 'vi-VN-HoaiMyNeural', rate = story.rate || '+0%';
const provider = imageProvider(story);
const scenes = [];
// Ảnh: ưu tiên ảnh riêng của cảnh, rồi ảnh AI đã sinh (gen-images.mjs), không có thì dùng tranh vector.
function sceneImage(s, i) {
  if (s.image && fs.existsSync(`${root}/public/${s.image}`)) return s.image;
  const rel = imageRel(slug, imageId(scenePrompt(story, s), provider, imageSeed(story, i)));
  return fs.existsSync(`${root}/public/${rel}`) ? rel : undefined;
}
for (let i = 0; i < story.scenes.length; i++) {
  const s = story.scenes[i];
  // Nhiều giọng: scene.speaker tra trong story.voices.
  const voice = (s.speaker && story.voices?.[s.speaker]) || baseVoice;
  // Tên file theo nội dung: sửa lời hoặc đổi giọng thì tự đọc lại.
  const id = crypto.createHash('md5').update(`${voice}|${rate}|${s.text}`).digest('hex').slice(0, 10);
  const file = `${pub}/${id}.mp3`, part = `${file}.part`;
  for (let t = 1; !(fs.existsSync(file) && fs.statSync(file).size > 1000); t++) {
    try {
      await new EdgeTTS({voice, lang: 'vi-VN', rate, timeout: 30000}).ttsPromise(s.text, part);
      fs.renameSync(part, file);
    } catch (e) { if (t >= 5) throw e; await new Promise((r) => setTimeout(r, 1500 * t)); }
  }
  const dur = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${file}"`).toString());
  scenes.push({text: s.text, mood: s.mood || 'calm', art: s.art, scene3d: s.scene3d,
    image: sceneImage(s, i),
    audio: `${slug}/${id}.mp3`, frames: Math.ceil((dur + 0.4) * FPS)});
  console.log(`cảnh ${i + 1}/${story.scenes.length} ${dur.toFixed(1)}s ${scenes[i].image ? '[ảnh AI]' : '[tranh vector]'}`);
}

const props = `${root}/projects/${slug}/props.json`;
fs.writeFileSync(props, JSON.stringify({title: story.title, slug, fps: FPS, scenes}));
const run = (cmd) => execSync(cmd, {cwd: root, stdio: 'inherit'});
run(`npx remotion still src/index.ts Cover out/${slug}-cover.png --props="${props}"`);
const gl = scenes.some((s) => s.scene3d) ? ' --gl=angle' : ''; // cảnh 3D cần WebGL
run(`npx remotion render src/index.ts Story out/${slug}.mp4 --props="${props}" --concurrency=50%${gl}`);

const tags = (story.hashtags?.length ? story.hashtags : ['kechuyen', 'truyenhay', 'shorts']).map((t) => `#${String(t).replace(/^#|\s/g, '')}`);
fs.writeFileSync(`${root}/out/${slug}.txt`,
  `${story.postTitle || story.title}\n\n${story.description || story.scenes[0].text}\n\n${tags.join(' ')}\n`);
console.log(`XONG: out/${slug}.mp4, out/${slug}-cover.png, out/${slug}.txt`);
