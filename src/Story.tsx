import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Art, ArtSpec} from './art';
import {Scene3D, Spec3D} from './Scene3D';

export type Scene = {text: string; mood: string; frames: number; audio: string; image?: string; art?: ArtSpec; scene3d?: Spec3D};
export type StoryProps = {title: string; slug: string; fps: number; scenes: Scene[]};

const INTRO = 90;
const FALLBACK: Record<string, ArtSpec> = {
  calm: {setting: 'village', time: 'day'}, dark: {setting: 'forest', time: 'night'}, warm: {setting: 'field', time: 'dusk'},
  tense: {setting: 'mountain', time: 'dusk'}, hope: {setting: 'river', time: 'day'}, sad: {setting: 'sea', time: 'night'},
};

const split = (t: string) => t.split(/(?<=[.!?…])\s+/).filter(Boolean);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Backdrop: React.FC<{s: Scene; frames: number}> = ({s, frames}) => {
  const f = useCurrentFrame();
  const zoom = 1 + (f / Math.max(1, frames)) * 0.08;
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 60%'}}>
      {s.scene3d ? <Scene3D spec={s.scene3d} frames={frames} />
        : s.image ? <img src={staticFile(s.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        : <Art spec={s.art ?? FALLBACK[s.mood] ?? FALLBACK.calm} frame={f} />}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const parts = split(s.text);
  const total = parts.reduce((a, p) => a + p.length, 0) || 1;
  let acc = 0, cur = parts[parts.length - 1] ?? '', start = 0, len = s.frames;
  for (const p of parts) {
    const dur = (p.length / total) * s.frames;
    if (f < acc + dur) { cur = p; start = acc; len = dur; break; }
    acc += dur;
    start = acc - dur; len = dur;
  }
  const lf = f - start;
  const words = cur.split(/\s+/);
  const active = Math.floor((lf / Math.max(1, len - 4)) * words.length);
  const pop = spring({frame: lf, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{opacity: interpolate(f, [0, 10], [0, 1], clamp)}}>
      <Backdrop s={s} frames={s.frames} />
      <AbsoluteFill style={{background: 'linear-gradient(transparent 60%,rgba(0,0,0,.6))'}} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', padding: '0 60px 230px'}}>
        <div style={{transform: `translateY(${(1 - pop) * 30}px)`, background: 'rgba(0,0,0,.55)', borderRadius: 32, padding: '28px 36px',
          fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 54, lineHeight: 1.35, textAlign: 'center', color: '#fff'}}>
          {words.map((w, i) => <span key={i} style={{color: i === active ? '#ffd633' : '#fff'}}>{w} </span>)}
        </div>
      </AbsoluteFill>
      <Audio src={staticFile(s.audio)} />
    </AbsoluteFill>
  );
};

const Music: React.FC<{mood: string; frames: number}> = ({mood, frames}) => (
  <Audio loop src={staticFile(`_audio/${FALLBACK[mood] ? mood : 'calm'}.wav`)}
    volume={(f) => 0.16 * interpolate(f, [0, 20, frames - 20, frames], [0, 1, 1, 0], clamp)} />
);

export const TitleCard: React.FC<{title: string; scene?: Scene}> = ({title, scene}) => (
  <AbsoluteFill style={{background: '#0f0c29'}}>
    {scene && <Backdrop s={scene} frames={INTRO} />}
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', padding: '360px 70px 0'}}>
      <div style={{color: '#fff', background: 'rgba(15,12,41,.82)', border: '8px solid #ffd633', borderRadius: 40, padding: '40px 50px',
        fontFamily: 'Arial, sans-serif', fontWeight: 900, fontSize: 92, lineHeight: 1.2, textAlign: 'center'}}>{title}</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const Story: React.FC<StoryProps> = ({title, scenes}) => {
  let from = INTRO;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence durationInFrames={INTRO}>
        <TitleCard title={title} scene={scenes[0]} />
        <Music mood={scenes[0]?.mood ?? 'calm'} frames={INTRO} />
      </Sequence>
      {scenes.map((s, i) => {
        const el = (
          <Sequence key={i} from={from} durationInFrames={s.frames}>
            <SceneView s={s} />
            <Music mood={s.mood} frames={s.frames} />
            <Audio src={staticFile('_audio/whoosh.wav')} volume={0.25} />
          </Sequence>
        );
        from += s.frames;
        return el;
      })}
    </AbsoluteFill>
  );
};

export const Cover: React.FC<StoryProps> = ({title, scenes}) => <TitleCard title={title} scene={scenes[0]} />;
