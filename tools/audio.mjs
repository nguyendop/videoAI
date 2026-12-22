// Tự tổng hợp nhạc nền và tiếng chuyển cảnh (không dùng nhạc của người khác).
import fs from 'node:fs';
const SR = 22050;

function wav(file, data) {
  const b = Buffer.alloc(44 + data.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + data.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  fs.writeFileSync(file, b);
}

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// mood: [giây mỗi hợp âm, các hợp âm (nốt MIDI), số nốt rải mỗi hợp âm]
const MOODS = {
  calm: [4, [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], 4],
  dark: [5, [[45, 48, 52], [41, 44, 48], [43, 46, 50], [45, 48, 52]], 2],
  warm: [3.5, [[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]], 6],
  tense: [2, [[45, 48, 51], [46, 49, 52], [45, 48, 51], [44, 47, 50]], 8],
  hope: [3, [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], 6],
  sad: [5, [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]], 3],
};

function music([sec, chords, notes]) {
  const out = new Float64Array(Math.round(sec * chords.length * SR));
  const add = (start, len, freq, amp, env) => {
    const s0 = Math.round(start * SR), n = Math.round(len * SR);
    for (let i = 0; i < n && s0 + i < out.length; i++) out[s0 + i] += amp * env(i / n) * Math.sin((2 * Math.PI * freq * i) / SR);
  };
  chords.forEach((c, k) => {
    for (const m of c) add(k * sec, sec, hz(m), 0.16, (x) => Math.min(1, x * 5, (1 - x) * 5));
    for (let j = 0; j < notes; j++) add(k * sec + (j * sec) / notes, sec / notes, hz(c[j % 3] + 12), 0.22, (x) => Math.min(1, x * 40) * (1 - x) ** 2);
  });
  return out;
}

function whoosh() {
  const n = Math.round(0.45 * SR);
  let seed = 7, low = 0;
  return Float64Array.from({length: n}, (_, i) => {
    seed = (seed * 16807) % 2147483647;
    low += (0.04 + 0.25 * (i / n)) * ((seed / 2147483647) * 2 - 1 - low);
    return low * Math.sin((Math.PI * i) / n) ** 2 * 0.9;
  });
}

export function ensureAudio(dir) {
  fs.mkdirSync(dir, {recursive: true});
  const make = (name, fn) => { if (!fs.existsSync(`${dir}/${name}.wav`)) wav(`${dir}/${name}.wav`, fn()); };
  for (const [name, spec] of Object.entries(MOODS)) make(name, () => music(spec));
  make('whoosh', whoosh);
}
