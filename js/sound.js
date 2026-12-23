// Sound effects: short clips from Kenney's Interface Sounds, RPG Audio and
// Impact Sounds packs (CC0), in assets/kenney-audio. Game code calls
// globalThis.GQ_SFX(name), so the rules files still run without a browser.
// Each name picks one of its clips at random, so repeats don't sound stamped.
const A = 'assets/kenney-audio/';
const n = (base, ids) => ids.map(i => `${base}${i}`);
const CLIPS = {
  hit: n('impactPunch_medium_00', [0, 1, 2, 3, 4]),
  crit: n('impactPunch_heavy_00', [0, 1, 2]),
  hurt: n('impactSoft_heavy_00', [0, 1, 2]),
  kill: n('impactSoft_medium_00', [0, 1, 2]),
  throw: n('drawKnife', [1, 2, 3]),
  spell: n('glass_00', [1, 2, 3]),
  burst: n('maximize_00', [1, 2]),
  heal: n('pluck_00', [1, 2]),
  loot: ['handleSmallLeather', 'handleSmallLeather2'],
  coins: ['handleCoins', 'handleCoins2'],
  stairs: n('footstep_concrete_00', [0, 1, 2]),
  level: ['confirmation_004'],
  good: n('confirmation_00', [1, 2, 3]),
  chime: ['confirmation_004'],
  fall: ['impactBell_heavy_000'],
  slam: n('impactWood_medium_00', [0, 1]),
  doorIn: ['doorOpen_1'],
  doorOut: ['doorClose_1'],
  donate: ['bookPlace1'],
  build: n('impactWood_medium_00', [0, 1]),
  takeDown: ['impactWood_light_000'],
  bite: ['drop_001'],
  catch: ['drop_002', 'pluck_002'],
  error: ['error_001'],
};
// How loud each one sits next to the others, before the volume setting.
const MIX = { hit: 0.5, crit: 0.7, hurt: 0.55, kill: 0.45, throw: 0.4, spell: 0.35, burst: 0.4, heal: 0.4, loot: 0.6, coins: 0.6, stairs: 0.5,
  level: 0.7, good: 0.5, chime: 0.7, fall: 0.6, slam: 0.6, doorIn: 0.5, doorOut: 0.5, donate: 0.6, build: 0.6, takeDown: 0.5, bite: 0.5, catch: 0.55, error: 0.4 };
const ON = 0.4; // one comfortable level: the setting is just on or off

let ctx = null, gain = null, volume = ON;
const buffers = new Map(), loading = new Map(), last = new Map();

function audio() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); gain = ctx.createGain(); gain.gain.value = volume; gain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function load(file) {
  if (buffers.has(file)) return Promise.resolve(buffers.get(file));
  if (!loading.has(file)) loading.set(file, fetch(A + file + '.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b))
    .then(buf => { buffers.set(file, buf); return buf; }).catch(() => null));
  return loading.get(file);
}

export function setVolume(key) {
  volume = key === 'off' ? 0 : ON;
  if (gain) gain.gain.value = volume;
}

// Play one, at most once per 70 ms per name, so a cleave on five goblins is one thud, not five.
export function sfx(name, delayMs = 0) {
  const clips = CLIPS[name];
  if (!clips || !volume) return;
  if (delayMs > 0) { setTimeout(() => sfx(name), delayMs); return; }
  const now = performance.now();
  if (now - (last.get(name) || 0) < 70) return;
  last.set(name, now);
  const c = audio(); if (!c) return;
  const file = clips[Math.floor(Math.random() * clips.length)];
  load(file).then(buf => {
    if (!buf || !volume) return;
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; g.gain.value = MIX[name] ?? 0.5;
    src.connect(g); g.connect(gain); src.start();
  });
}

// Browsers only allow sound after a click or key press, so warm up on the first one.
export function unlockOnInput() {
  const go = () => { if (volume) audio(); removeEventListener('pointerdown', go); removeEventListener('keydown', go); };
  addEventListener('pointerdown', go); addEventListener('keydown', go);
}
