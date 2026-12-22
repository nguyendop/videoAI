// Ghép prompt ảnh cho từng cảnh từ "bible" (phong cách + nhân vật cố định) + mô tả cảnh.
// Dùng chung cho build.mjs (tìm ảnh đã sinh) và gen-images.mjs (sinh ảnh).
import crypto from 'node:crypto';

export const SHOTS = {
  wide: 'wide establishing shot, characters small in frame',
  medium: 'medium shot, waist-up',
  close: 'close-up shot, expressive face, shallow depth of field',
  low: 'low angle shot, heroic framing',
  high: 'high angle shot, looking down',
  over: 'over-the-shoulder shot',
};
export const MOOD_LIGHT = {
  calm: 'soft natural light, gentle colors', dark: 'dark moody low-key lighting, deep shadows',
  warm: 'warm golden light, cozy glow', tense: 'dramatic contrast lighting, tense atmosphere',
  hope: 'radiant light rays, uplifting sunrise tones', sad: 'cold muted blue tones, melancholic, overcast',
};

export function scenePrompt(story, scene) {
  const b = story.bible || {};
  const chars = (scene.chars || scene.art?.chars || []).map((id) => {
    const c = b.characters?.[id];
    return c ? (typeof c === 'string' ? c : `${c.name ? c.name + ': ' : ''}${c.look}`) : id;
  });
  const body = scene.imagePrompt || [scene.art?.setting, scene.art?.time].filter(Boolean).join(', ') || scene.text;
  return [
    body,
    chars.length ? `Characters: ${chars.join('; ')}` : '',
    SHOTS[scene.shot] || scene.shot || '',
    MOOD_LIGHT[scene.mood] || '',
    b.setting || '',
    b.style || 'illustrated storybook style, rich detail',
    'vertical 9:16 composition, no text, no watermark, no captions',
  ].filter(Boolean).join('. ');
}

// Tên file ảnh theo nội dung prompt + nhà cung cấp: đổi prompt thì tự sinh lại, giữ nguyên thì dùng cache.
export function imageId(prompt, provider, seed) {
  return crypto.createHash('md5').update(`${provider}|${seed}|${prompt}`).digest('hex').slice(0, 10);
}
export const imageProvider = (story) => story.image?.provider || process.env.IMAGE_PROVIDER || (process.env.OPENAI_API_KEY ? 'openai' : 'pollinations');
export const imageSeed = (story, i) => (story.image?.seed ?? 1000) + i;
export const imageRel = (slug, id) => `${slug}/img/${id}.jpg`;
