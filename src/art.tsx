import React from 'react';

// Thư viện hình vẽ bằng code: bối cảnh + nhân vật, khung 1080x1920.
export type ArtSpec = {setting?: string; time?: string; chars?: string[]};
export const SETTINGS = ['village', 'forest', 'palace', 'river', 'sea', 'mountain', 'room', 'field'];
export const CHARS = ['boy', 'girl', 'man', 'woman', 'elder', 'king', 'queen', 'bird', 'fish', 'buffalo'];

const SKY: Record<string, [string, string]> = {day: ['#6fc3ff', '#e6f6ff'], dusk: ['#3b2a63', '#ff9e6d'], night: ['#070b24', '#2b3a75']};
const rnd = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
const range = (n: number) => Array.from({length: n}, (_, i) => i);

const Cloud = ({x, y, s}: {x: number; y: number; s: number}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="#fff" opacity={0.75}>
    <circle r={55} /><circle cx={60} cy={-25} r={70} /><circle cx={130} r={55} /><rect width={130} height={55} />
  </g>
);
const Tree = ({x, y, s, sway}: {x: number; y: number; s: number; sway: number}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-22} y={-190} width={44} height={200} rx={14} fill="#6b4226" />
    <g transform={`rotate(${sway},0,-190)`}>
      <circle cy={-300} r={125} fill="#2f7d4a" /><circle cx={-90} cy={-220} r={90} fill="#3b9158" /><circle cx={90} cy={-225} r={95} fill="#276b40" />
    </g>
  </g>
);
const House = ({x, y, s}: {x: number; y: number; s: number}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-130} y={-170} width={260} height={170} fill="#e8cfa0" />
    <polygon points="-175,-160 0,-300 175,-160" fill="#a9552f" />
    <rect x={-35} y={-110} width={70} height={110} fill="#6b4226" />
    <rect x={55} y={-125} width={50} height={50} fill="#ffd972" /><rect x={-105} y={-125} width={50} height={50} fill="#ffd972" />
  </g>
);
const Water = ({y, f, color}: {y: number; f: number; color: string}) => (
  <g>
    <rect y={y} width={1080} height={1920 - y} fill={color} />
    {range(14).map((i) => (
      <rect key={i} x={((rnd(i) * 1200 + f * (1 + (i % 3))) % 1300) - 150} y={y + 40 + i * 55} width={130} height={8} rx={4} fill="#fff" opacity={0.3} />
    ))}
  </g>
);

const Setting = ({name, f}: {name: string; f: number}) => {
  const sway = Math.sin(f / 25) * 1.8;
  const ground = (c: string) => <path d="M0 1180 Q300 1120 560 1180 T1080 1160 V1920 H0 Z" fill={c} />;
  switch (name) {
    case 'forest':
      return <g>{range(6).map((i) => <Tree key={i} x={i * 220 - 20} y={1130} s={1.1 + rnd(i) * 0.5} sway={sway} />)}{ground('#24523a')}<Tree x={60} y={1400} s={1.9} sway={-sway} /><Tree x={1040} y={1380} s={1.7} sway={sway} /></g>;
    case 'palace':
      return (
        <g>
          {ground('#b9a27c')}
          <rect x={140} y={820} width={800} height={370} fill="#c0392b" />
          <path d="M70 830 Q200 790 260 680 H820 Q880 790 1010 830 Z" fill="#e6a817" />
          <path d="M240 690 Q330 660 380 580 H700 Q750 660 840 690 Z" fill="#f2bd30" />
          {range(5).map((i) => <rect key={i} x={185 + i * 165} y={850} width={40} height={340} fill="#7d1f17" />)}
          <rect x={470} y={960} width={140} height={230} rx={70} fill="#3a0d09" />
        </g>
      );
    case 'river':
      return <g>{ground('#4f9a52')}<Water y={1290} f={f} color="#2f7fb8" /><Tree x={130} y={1190} s={1.3} sway={sway} /><House x={850} y={1180} s={0.9} /></g>;
    case 'sea':
      return <g><Water y={1040} f={f} color="#1f6f9f" /><path d="M0 1270 Q540 1190 1080 1290 V1920 H0 Z" fill="#e8d29b" /></g>;
    case 'mountain':
      return (
        <g>
          <polygon points="-100,1200 260,620 620,1200" fill="#56708f" /><polygon points="340,1200 780,480 1220,1200" fill="#435a78" />
          <polygon points="695,620 780,480 865,620 810,600 775,640 740,600" fill="#fff" />{ground('#4b7f4f')}
        </g>
      );
    case 'room':
      return (
        <g>
          <rect width={1080} height={1200} fill="#8a5a3b" /><rect y={1200} width={1080} height={720} fill="#5b3822" />
          <rect x={650} y={480} width={300} height={330} fill="#1b2a5c" stroke="#3d2415" strokeWidth={24} /><circle cx={860} cy={560} r={42} fill="#fff4c2" />
          <rect x={120} y={1010} width={200} height={26} fill="#3d2415" /><rect x={200} y={1030} width={36} height={170} fill="#3d2415" />
          <circle cx={218} cy={950} r={70 + Math.sin(f / 4) * 6} fill="#ffcc55" opacity={0.3} /><ellipse cx={218} cy={975} rx={18} ry={34} fill="#ffd54a" />
        </g>
      );
    case 'field':
      return <g>{ground('#c9a93f')}{range(70).map((i) => <path key={i} d={`M${rnd(i) * 1080} ${1220 + rnd(i + 9) * 600} q ${8 + sway * 6} -40 ${sway * 10} -75`} stroke="#f4dc78" strokeWidth={9} fill="none" />)}<Tree x={950} y={1180} s={0.9} sway={sway} /></g>;
    default:
      return <g>{ground('#5da257')}<House x={230} y={1170} s={1.25} /><House x={820} y={1150} s={1} /><Tree x={540} y={1150} s={0.95} sway={sway} /></g>;
  }
};

const PEOPLE: Record<string, {robe: string; hair: string; scale: number}> = {
  boy: {robe: '#8a5a2b', hair: '#1c120c', scale: 0.8}, girl: {robe: '#e25b7a', hair: '#1c120c', scale: 0.8},
  man: {robe: '#2e6b8f', hair: '#1c120c', scale: 1}, woman: {robe: '#7b4ea3', hair: '#1c120c', scale: 0.96},
  elder: {robe: '#6f7f76', hair: '#e8e8e8', scale: 0.92}, king: {robe: '#d99a0b', hair: '#1c120c', scale: 1.08},
  queen: {robe: '#c62f4b', hair: '#1c120c', scale: 1.02},
};

const Person = ({kind, f}: {kind: string; f: number}) => {
  const p = PEOPLE[kind];
  const long = ['girl', 'woman', 'queen'].includes(kind);
  const blink = f % 90 < 4 ? 2 : 9;
  return (
    <g transform={`scale(${p.scale})`}>
      {long && <path d="M-80 -330 Q-100 -200 -70 -150 H70 Q100 -200 80 -330 Z" fill={p.hair} />}
      <path d="M-60 -250 Q0 -285 60 -250 L115 0 H-115 Z" fill={p.robe} />
      <path d="M-55 -235 L-115 -110 M55 -235 L115 -110" stroke={p.robe} strokeWidth={38} strokeLinecap="round" />
      <circle cy={-325} r={78} fill="#f5c9a0" />
      <path d="M-80 -335 Q-70 -430 0 -420 Q70 -430 80 -335 Q30 -385 -80 -335 Z" fill={p.hair} />
      <ellipse cx={-28} cy={-320} rx={8} ry={blink} fill="#222" /><ellipse cx={28} cy={-320} rx={8} ry={blink} fill="#222" />
      <path d="M-22 -285 Q0 -270 22 -285" stroke="#9b3b32" strokeWidth={6} fill="none" strokeLinecap="round" />
      {kind === 'elder' && <path d="M-45 -280 Q0 -160 45 -280 Q0 -255 -45 -280 Z" fill="#eee" />}
      {(kind === 'king' || kind === 'queen') && <polygon points="-62,-390 -62,-460 -30,-425 0,-480 30,-425 62,-460 62,-390" fill="#ffd633" />}
    </g>
  );
};

const Animal = ({kind, f, dy}: {kind: string; f: number; dy: number}) => {
  if (kind === 'bird') {
    const wing = Math.sin(f / 3) * 35;
    return (
      <g transform={`translate(0,${-520 + Math.sin(f / 15) * 25})`}>
        <ellipse rx={75} ry={45} fill="#f0a020" /><circle cx={70} cy={-25} r={34} fill="#f0a020" /><polygon points="100,-30 140,-18 100,-8" fill="#c0392b" />
        <circle cx={80} cy={-32} r={6} fill="#222" /><path d={`M-20 -10 Q-60 ${-90 + wing} -120 ${-40 + wing} Q-60 0 20 5 Z`} fill="#c96f12" />
      </g>
    );
  }
  if (kind === 'fish')
    return (
      <g transform={`translate(${Math.sin(f / 20) * 40},${dy + Math.sin(f / 9) * 20})`}>
        <ellipse rx={95} ry={52} fill="#ff7a3d" /><polygon points="-80,0 -155,-55 -155,55" fill="#e85a1f" /><circle cx={52} cy={-12} r={12} fill="#fff" /><circle cx={55} cy={-12} r={6} fill="#222" />
      </g>
    );
  return (
    <g>
      {[-90, -40, 45, 95].map((x) => <rect key={x} x={x - 16} y={-90} width={32} height={90} fill="#3f4650" />)}
      <ellipse cy={-140} rx={150} ry={90} fill="#59616d" /><circle cx={145} cy={-185} r={66} fill="#59616d" />
      <path d="M130 -240 Q60 -320 40 -250 M165 -240 Q240 -320 255 -245" stroke="#e8dcc0" strokeWidth={20} fill="none" strokeLinecap="round" />
      <circle cx={170} cy={-195} r={8} fill="#111" />
    </g>
  );
};

export const Art: React.FC<{spec: ArtSpec; frame: number}> = ({spec, frame: f}) => {
  const setting = SETTINGS.includes(spec.setting ?? '') ? spec.setting! : 'village';
  const time = SKY[spec.time ?? ''] ? spec.time! : 'day';
  const [top, bottom] = SKY[time];
  const chars = (spec.chars ?? []).filter((c) => CHARS.includes(c)).slice(0, 3);
  const xs = [[540], [320, 760], [220, 540, 860]][Math.max(0, chars.length - 1)];
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.65" stopColor={bottom} /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#sky-${time})`} />
      {time === 'night' && range(60).map((i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 7) * 850} r={2 + rnd(i + 3) * 3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 12 + i)} />)}
      <circle cx={time === 'dusk' ? 540 : 840} cy={time === 'dusk' ? 760 : 300} r={time === 'night' ? 75 : 105} fill={time === 'night' ? '#fff4c2' : time === 'dusk' ? '#ffd27a' : '#ffe14d'} />
      {time !== 'night' && <><Cloud x={((f * 0.8 + 100) % 1400) - 200} y={330} s={1} /><Cloud x={((f * 0.5 + 800) % 1400) - 200} y={530} s={0.7} /></>}
      <Setting name={setting} f={f} />
      {time === 'night' && <rect width={1080} height={1920} fill="#08103a" opacity={0.3} />}
      {chars.map((c, i) => (
        <g key={i} transform={`translate(${xs[i]},${1300 + Math.sin(f / 18 + i * 2) * 6})`}>
          {PEOPLE[c] ? <Person kind={c} f={f + i * 31} /> : <Animal kind={c} f={f} dy={setting === 'sea' ? -150 : setting === 'river' ? 90 : 170} />}
        </g>
      ))}
    </svg>
  );
};
