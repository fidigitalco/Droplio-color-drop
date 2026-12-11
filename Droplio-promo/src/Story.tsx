import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { loadFont as loadFredoka } from '@remotion/google-fonts/Fredoka';
import { loadFont as loadNunito } from '@remotion/google-fonts/Nunito';

const { fontFamily: HEAD } = loadFredoka('normal', { weights: ['600', '700'] });
const { fontFamily: BODY } = loadNunito('normal', { weights: ['800', '900'] });

/**
 * Droplio Instagram story / highlight (1080×1920, 16 s). Gameplay is simulated:
 * every ball lands in the slot of its own color. Text stays inside Instagram's
 * safe area (y 250–1650); the end card leaves the lower middle free for a Link sticker.
 */
export type Lang = 'az' | 'en';
export type StoryProps = { lang: Lang };

const COPY = {
  az: {
    hello: 'Rəngləri tut!',
    steps: ['Topu öz rənginə tut', 'Kombo yığ, xal qazan', 'Qızıl sikkə, göy qurşağı topu'],
    level: 'SƏVİYYƏ 120',
    tag: ['Tut.', 'Uyğunlaşdır.', 'Qalib gəl.'],
    free: 'Pulsuz oyun · Droplio: Color Drop',
    tap: 'Oynamaq üçün linkə toxun',
  },
  en: {
    hello: 'Catch the colors!',
    steps: ['Catch each ball in its color', 'Build combos, rack up points', 'Golden coins & rainbow balls'],
    level: 'LEVEL 120',
    tag: ['Catch.', 'Match.', 'Win.'],
    free: 'Free to play · Droplio: Color Drop',
    tap: 'Tap the link to play',
  },
} as const;
type C = (typeof COPY)[Lang];

const INK = '#2b2350';
const GOLD = '#ffc21a';
const BALL = {
  r: { hi: '#ff9aac', base: '#ff3b5c', lo: '#b3122f' },
  b: { hi: '#9cc4ff', base: '#2f7bff', lo: '#123f9c' },
  y: { hi: '#fff0a0', base: '#ffc812', lo: '#b98a00' },
} as const;
type Color = keyof typeof BALL;
const SLOTS: Color[] = ['r', 'b', 'y'];

// Timeline (30 fps).
const INTRO_END = 70;
const PHONE_FROM = 60;
const GAME_LEN = 300;
const STEP = 100;
const CTA_FROM = PHONE_FROM + GAME_LEN;      // 360
export const STORY_TOTAL = CTA_FROM + 120;    // 480 = 16 s

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

const useSpr = (delay: number, damping = 16, mass = 0.8) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass } });
};

/* ───────── shared bits ───────── */

const Sphere: React.FC<{ kind: Color | 'rainbow'; size: number; style?: React.CSSProperties }> = ({ kind, size, style }) => {
  const bg = kind === 'rainbow'
    ? 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0 9%, transparent 22%), conic-gradient(from 30deg, #ff3b5c, #ffc812, #3ddc84, #2f7bff, #b14dff, #ff3b5c)'
    : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0 9%, ${BALL[kind].hi} 20%, ${BALL[kind].base} 55%, ${BALL[kind].lo} 100%)`;
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: bg,
      boxShadow: `0 ${size * 0.18}px ${size * 0.3}px rgba(43,35,80,0.28)`, ...style }} />
  );
};

const Coin: React.FC<{ size: number; spin?: number; style?: React.CSSProperties }> = ({ size, spin = 1, style }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', border: `${size * 0.08}px solid #fff6c8`,
    background: 'radial-gradient(circle at 35% 30%, #fffbe0 0 16%, transparent 18%), linear-gradient(#fff1a8, #ffc21a 55%, #e69a00)',
    boxShadow: `0 ${size * 0.15}px ${size * 0.3}px rgba(201,125,0,0.4)`, transform: `scaleX(${spin})`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c77d00', fontSize: size * 0.5, ...style }}>★</div>
);

const Ground: React.FC = () => {
  const frame = useCurrentFrame();
  const d = Math.sin(frame / 40) * 30;
  const orbs: { k: Color | 'rainbow'; x: number; y: number; s: number; p: number }[] = [
    { k: 'r', x: -60, y: 560, s: 170, p: 0 },
    { k: 'b', x: 900, y: 880, s: 150, p: 1.4 },
    { k: 'y', x: -40, y: 1480, s: 150, p: 2.6 },
    { k: 'rainbow', x: 930, y: 1640, s: 190, p: 3.7 },
  ];
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #7cc4ff 0%, #a99bff 45%, #f4a6d7 100%)' }}>
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', left: -380 + d, top: -260,
        background: 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 65%)' }} />
      <div style={{ position: 'absolute', width: 1000, height: 1000, borderRadius: '50%', right: -460 - d, bottom: -300,
        background: 'radial-gradient(circle, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 65%)' }} />
      {orbs.map((o, i) => (
        <Sphere key={i} kind={o.k} size={o.s}
          style={{ position: 'absolute', left: o.x, top: o.y + Math.sin(frame / 22 + o.p) * 18 }} />
      ))}
    </AbsoluteFill>
  );
};

const Outline: React.CSSProperties = { textShadow: '0 6px 0 rgba(43,35,80,0.28), 0 14px 30px rgba(43,35,80,0.25)' };

/* ───────── 1. intro ───────── */

const Intro: React.FC<{ c: C }> = ({ c }) => {
  const frame = useCurrentFrame();
  const icon = useSpr(2, 11);
  const name = useSpr(18);
  const line = useSpr(30);
  const out = interpolate(frame, [INTRO_END - 12, INTRO_END], [1, 0], clamp);
  const lift = interpolate(frame, [INTRO_END - 12, INTRO_END], [0, -70], { ...clamp, easing: ease });
  const bob = Math.sin(frame / 9) * 8;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: out, transform: `translateY(${lift}px)` }}>
      <Img src={staticFile('icon.png')} style={{ width: 380, height: 380, borderRadius: 86,
        boxShadow: '0 40px 90px rgba(43,35,80,0.3)', transform: `translateY(${bob}px) scale(${0.5 + icon * 0.5}) rotate(${(1 - icon) * -12}deg)`, opacity: icon }} />
      <div style={{ marginTop: 60, fontFamily: `${HEAD}, ${BODY}`, fontSize: 150, fontWeight: 700, color: 'white', letterSpacing: 1,
        ...Outline, opacity: name, transform: `translateY(${(1 - name) * 40}px)` }}>
        Droplio
      </div>
      <div style={{ marginTop: 8, fontFamily: `${HEAD}, ${BODY}`, fontSize: 84, fontWeight: 700, color: '#ffd84a',
        ...Outline, opacity: line, transform: `translateY(${(1 - line) * 30}px) scale(${0.85 + line * 0.15})` }}>
        {c.hello}
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 2. gameplay ───────── */

const PW = 720;
const PH = 1160;
const PTOP = 520;
const SW = PW - 32;                 // screen width 688
const SLOT = 110;
const TRAY_W = SLOT * 3 + 20;       // 350
const TRAY_Y = 900;                 // slot top inside the screen
const SPAWN_Y = 250;
const FALL = 44;
const BALL_D = 58;
const slotOffset = (i: number) => 10 + SLOT / 2 + i * SLOT;

type Kind = Color | 'coin' | 'rainbow';
type Ev = { land: number; kind: Kind; x: number };
const RAW: Ev[] = [
  { land: 48, kind: 'r', x: 250 }, { land: 68, kind: 'b', x: 430 }, { land: 88, kind: 'y', x: 340 },
  { land: 106, kind: 'r', x: 360 }, { land: 124, kind: 'b', x: 220 }, { land: 142, kind: 'y', x: 470 },
  { land: 158, kind: 'r', x: 290 }, { land: 174, kind: 'b', x: 450 }, { land: 192, kind: 'y', x: 380 },
  { land: 212, kind: 'coin', x: 280 }, { land: 232, kind: 'rainbow', x: 430 }, { land: 250, kind: 'y', x: 520 },
  { land: 268, kind: 'coin', x: 330 }, { land: 284, kind: 'r', x: 200 },
];
const slotOf = (k: Kind) => (k === 'r' ? 0 : k === 'y' ? 2 : 1);
// Keep each landing reachable: the matching slot must fit under the ball with the tray on screen.
const EVENTS = RAW.map((e) => {
  const o = slotOffset(slotOf(e.kind));
  const lo = 24 + o;
  const hi = SW - 24 - TRAY_W + o;
  const x = Math.min(hi, Math.max(lo, e.x));
  return { ...e, x, tray: x - o };
});

const trayAt = (f: number) => {
  if (f <= EVENTS[0].land) return EVENTS[0].tray;
  for (let i = 1; i < EVENTS.length; i++) {
    const a = EVENTS[i - 1];
    const b = EVENTS[i];
    if (f <= b.land) {
      return interpolate(f, [a.land + 2, b.land - 4], [a.tray, b.tray], { ...clamp, easing: inOut });
    }
  }
  return EVENTS[EVENTS.length - 1].tray;
};

// Score, combo and coins after each catch.
const STATS = (() => {
  let score = 480;
  let coins = 1240;
  let combo = 4;
  let caught = 27;
  return EVENTS.map((e) => {
    let gain = 0;
    if (e.kind === 'coin') { coins += 1; }
    else { combo += 1; gain = e.kind === 'rainbow' ? 150 : combo * 10; score += gain; caught += 1; }
    return { score, coins, combo, caught, gain };
  });
})();

const statsAt = (f: number) => {
  let s = { score: 480, coins: 1240, combo: 4, caught: 27, gain: 0 };
  EVENTS.forEach((e, i) => { if (f >= e.land) s = STATS[i]; });
  return s;
};

const Caption: React.FC<{ c: C; i: number }> = ({ c, i }) => {
  const frame = useCurrentFrame();
  const inn = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(frame, [STEP - 10, STEP], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', top: 280, left: 50, right: 50, textAlign: 'center',
      opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 30}px)` }}>
      <div style={{ fontFamily: `${HEAD}, ${BODY}`, fontSize: 92, fontWeight: 700, color: 'white', lineHeight: 1.05, ...Outline }}>
        {c.steps[i]}
      </div>
    </div>
  );
};

const Hud: React.FC<{ c: C; f: number }> = ({ c, f }) => {
  const s = statsAt(f);
  const pct = s.caught / 50;
  const coinBump = EVENTS.some((e) => e.kind === 'coin' && f >= e.land && f < e.land + 8) ? 1.15 : 1;
  return (
    <div style={{ position: 'absolute', top: 84, left: 28, right: 28, fontFamily: BODY }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: 'linear-gradient(#fff, #eef0ff)',
          boxShadow: '0 5px 0 #c9cbe8', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 30, fontWeight: 900, color: INK }}>❚❚</div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: 26, fontWeight: 900, color: 'white', letterSpacing: 2, textShadow: '0 2px 0 rgba(43,35,80,0.3)' }}>{c.level}</div>
          <div style={{ position: 'relative', marginTop: 6, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.55)',
            border: '3px solid rgba(255,255,255,0.9)', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct * 100}%`, background: '#25c48a', borderRadius: 14 }} />
            <div style={{ position: 'relative', fontSize: 22, fontWeight: 900, color: INK, lineHeight: '28px' }}>{s.caught}/50</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.92)', borderRadius: 30,
          padding: '8px 18px 8px 8px', boxShadow: '0 4px 8px rgba(43,35,80,0.18)', transform: `scale(${coinBump})` }}>
          <Coin size={40} />
          <div style={{ fontSize: 30, fontWeight: 900, color: INK }}>{s.coins.toLocaleString('en-US')}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 16 }}>
        <div style={{ fontSize: 40, color: '#ff4f86', letterSpacing: 4 }}>♥♥<span style={{ color: 'rgba(255,255,255,0.9)' }}>♡</span></div>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 46, fontWeight: 900, color: 'white', textShadow: '0 3px 0 rgba(43,35,80,0.3)' }}>{s.score}</div>
        <div style={{ background: '#ff7a2f', color: 'white', fontSize: 32, fontWeight: 900, borderRadius: 18, padding: '4px 18px' }}>×{s.combo}</div>
      </div>
    </div>
  );
};

const Tray: React.FC<{ f: number }> = ({ f }) => {
  const x = trayAt(f);
  return (
    <div style={{ position: 'absolute', left: x, top: TRAY_Y, width: TRAY_W, height: 150 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 34, borderRadius: 17,
        background: 'linear-gradient(#ffffff, #e4e6f7)', boxShadow: '0 10px 20px rgba(43,35,80,0.22)' }} />
      {SLOTS.map((k, i) => {
        const hit = EVENTS.find((e) => slotOf(e.kind) === i && f >= e.land && f < e.land + 10);
        const bump = hit ? 1 + Math.sin(((f - hit.land) / 10) * Math.PI) * 0.12 : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: 10 + i * SLOT + 4, bottom: 22, width: SLOT - 8, height: 110,
            borderRadius: 14, background: `linear-gradient(${BALL[k].hi}, ${BALL[k].base})`,
            boxShadow: `inset 0 -10px 0 ${BALL[k].lo}55`, transform: `scaleY(${bump})`, transformOrigin: 'bottom' }}>
            <div style={{ margin: '10px 10px 0', height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.45)' }} />
          </div>
        );
      })}
    </div>
  );
};

const Falling: React.FC<{ f: number }> = ({ f }) => (
  <>
    {EVENTS.map((e, i) => {
      const t = (f - (e.land - FALL)) / FALL;
      if (t < 0 || t > 1.25) return null;
      const p = Math.min(1, t);
      const y = SPAWN_Y + (TRAY_Y + 30 - SPAWN_Y) * Math.pow(p, 1.5);
      const sink = Math.max(0, t - 1) / 0.25;
      const style: React.CSSProperties = {
        position: 'absolute', left: e.x - BALL_D / 2, top: y - BALL_D / 2 + sink * 30,
        opacity: 1 - sink, transform: `scale(${interpolate(t, [0, 0.12], [0.3, 1], clamp)})`,
      };
      return e.kind === 'coin'
        ? <Coin key={i} size={BALL_D} spin={Math.cos(f / 4)} style={style} />
        : <Sphere key={i} kind={e.kind} size={BALL_D} style={style} />;
    })}
  </>
);

const Pops: React.FC<{ f: number }> = ({ f }) => (
  <>
    {EVENTS.map((e, i) => {
      const t = f - e.land;
      if (t < 0 || t > 24) return null;
      const label = e.kind === 'coin' ? '+1' : `+${STATS[i].gain}`;
      const color = e.kind === 'coin' ? GOLD : e.kind === 'rainbow' ? '#ff4f86' : 'white';
      const sparks = Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2 + i;
        const r = interpolate(t, [0, 16], [10, 80], { ...clamp, easing: ease });
        return (
          <div key={k} style={{ position: 'absolute', left: e.x + Math.cos(a) * r - 6, top: TRAY_Y + 10 + Math.sin(a) * r * 0.6 - 6,
            width: 12, height: 12, borderRadius: 6, background: e.kind === 'coin' ? GOLD : 'white',
            opacity: interpolate(t, [0, 16], [1, 0], clamp) }} />
        );
      });
      return (
        <React.Fragment key={i}>
          {sparks}
          <div style={{ position: 'absolute', left: e.x - 100, width: 200, textAlign: 'center',
            top: TRAY_Y - 70 - interpolate(t, [0, 24], [0, 90], { ...clamp, easing: ease }),
            opacity: interpolate(t, [0, 4, 18, 24], [0, 1, 1, 0], clamp), fontFamily: `${HEAD}, ${BODY}`, fontWeight: 700, fontSize: 64,
            color, textShadow: '0 4px 0 rgba(43,35,80,0.3)' }}>{label}</div>
        </React.Fragment>
      );
    })}
  </>
);

const Phone: React.FC<{ c: C }> = ({ c }) => {
  const f = useCurrentFrame();             // 0 = PHONE_FROM
  const enter = useSpr(0, 17);
  const exit = interpolate(f, [GAME_LEN - 14, GAME_LEN + 6], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{
      position: 'absolute', left: (1080 - PW) / 2, top: PTOP, width: PW, height: PH, borderRadius: 100, padding: 16,
      background: '#1d1838', boxShadow: '0 50px 110px rgba(43,35,80,0.35)',
      transform: `translateY(${(1 - enter) * 1100 + exit * 1300}px)`,
    }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 86, overflow: 'hidden',
        background: 'linear-gradient(180deg, #8fd0ff 0%, #b9b3ff 50%, #f7c3e4 100%)' }}>
        <div style={{ position: 'absolute', left: 60, right: 60, top: 228, height: 16, borderRadius: 8,
          background: 'linear-gradient(#ffffff, #dfe2f5)', boxShadow: '0 4px 8px rgba(43,35,80,0.15)' }} />
        <div style={{ position: 'absolute', left: 70, right: 70, top: 244, bottom: 120, borderRadius: 24, background: 'rgba(255,255,255,0.14)' }} />
        <Hud c={c} f={f} />
        <Falling f={f} />
        <Tray f={f} />
        <Pops f={f} />
        <div style={{ position: 'absolute', top: 18, left: '50%', marginLeft: -70, width: 140, height: 40, borderRadius: 20, background: '#000' }} />
      </div>
    </div>
  );
};

/* ───────── 3. end card ───────── */

const Cta: React.FC<{ c: C }> = ({ c }) => {
  const frame = useCurrentFrame();
  const icon = useSpr(2, 11);
  const words = c.tag.map((_, i) => spring({ frame: frame - (14 + i * 7), fps: 30, config: { damping: 14 } }));
  const free = useSpr(40);
  const tap = useSpr(50);
  const bob = Math.sin(frame / 7) * 10;
  const WORD_COLORS = ['white', '#ffd84a', 'white'];
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <Img src={staticFile('icon.png')} style={{ marginTop: 290, width: 280, height: 280, borderRadius: 64,
        boxShadow: '0 34px 80px rgba(43,35,80,0.3)', transform: `scale(${icon})` }} />
      <div style={{ marginTop: 50, padding: '0 40px', fontFamily: `${HEAD}, ${BODY}`, fontSize: 112, fontWeight: 700, lineHeight: 1.08, textAlign: 'center' }}>
        {c.tag.map((w, i) => (
          <span key={i} style={{ display: 'inline-block', margin: '0 14px', color: WORD_COLORS[i], ...Outline,
            opacity: words[i], transform: `translateY(${(1 - words[i]) * 40}px) scale(${0.8 + words[i] * 0.2})` }}>{w}</span>
        ))}
      </div>
      <div style={{ marginTop: 34, padding: '14px 34px', borderRadius: 999, background: 'rgba(255,255,255,0.92)',
        fontFamily: BODY, fontSize: 40, fontWeight: 900, color: INK, opacity: free, transform: `translateY(${(1 - free) * 20}px)` }}>
        {c.free}
      </div>
      {/* The lower middle stays empty: the Link sticker goes there. */}
      <div style={{ position: 'absolute', top: 1260, left: 0, right: 0, textAlign: 'center', opacity: tap,
        transform: `translateY(${(1 - tap) * 20}px)` }}>
        <div style={{ display: 'inline-block', padding: '22px 44px', borderRadius: 999, background: 'linear-gradient(#5ef0a8, #22c27f)',
          boxShadow: '0 8px 0 #139360, 0 18px 40px rgba(43,35,80,0.25)', color: 'white', fontFamily: BODY, fontSize: 42, fontWeight: 900 }}>
          {c.tap}
        </div>
        <svg width="74" height="74" viewBox="0 0 24 24" style={{ display: 'block', margin: '26px auto 0', transform: `translateY(${bob}px)` }}>
          <path d="M12 4v15M5 12l7 7 7-7" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── sound ───────── */

const Sounds: React.FC = () => (
  <>
    <Audio src={staticFile('music.wav')} volume={(f) => interpolate(f, [0, 10, STORY_TOTAL - 20, STORY_TOTAL], [0, 0.45, 0.45, 0], clamp)} />
    {EVENTS.map((e, i) => {
      const src = e.kind === 'coin' ? 'coin.wav' : e.kind === 'rainbow' ? 'star.wav' : `catch_${i % 3}.wav`;
      return (
        <Sequence key={i} from={PHONE_FROM + e.land} durationInFrames={20} layout="none">
          <Audio src={staticFile(src)} volume={0.8} />
        </Sequence>
      );
    })}
    <Sequence from={CTA_FROM + 10} durationInFrames={45} layout="none"><Audio src={staticFile('win.wav')} volume={0.7} /></Sequence>
  </>
);

/* ───────── the story ───────── */

export const Story: React.FC<StoryProps> = ({ lang }) => {
  const c = COPY[lang] ?? COPY.az;
  return (
    <AbsoluteFill style={{ fontFamily: BODY, overflow: 'hidden' }}>
      <Ground />
      <Sequence durationInFrames={INTRO_END} layout="none"><Intro c={c} /></Sequence>
      {[0, 1, 2].map((i) => (
        <Sequence key={i} from={PHONE_FROM + i * STEP} durationInFrames={STEP} layout="none"><Caption c={c} i={i} /></Sequence>
      ))}
      <Sequence from={PHONE_FROM} durationInFrames={GAME_LEN + 8} layout="none"><Phone c={c} /></Sequence>
      <Sequence from={CTA_FROM} layout="none"><Cta c={c} /></Sequence>
      <Sounds />
    </AbsoluteFill>
  );
};
