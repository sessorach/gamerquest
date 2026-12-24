// Draws a floor: tiles, then things on them, then aiming and feedback.
// Art is Kenney's 1-Bit Pack (CC0): white sprites tinted with each thing's
// colour from the data. If the sheet hasn't loaded, things fall back to
// lettered discs and plain coloured tiles.
import { D, STAMP } from './data.js';
import { G, DIRS, abilityPath, monAt, aimed, targetsFor, shotLine, walkable } from './game.js';
import { listening } from './kits3.js';
import { WALL, BUSH, WATER } from './map.js';
import { ripe, potCount, cropOf } from './farm.js';
import { fill as storeFill } from './factory.js';
import { chalk, intents } from './practicalui.js';
import { ringView, ringGround, ringMarks, ringBlast, ringNext } from './ringview.js';

// ts: a tile's size in pixels. ox, oy: the camera. top: how much of the canvas the boss's card covers, at the Showground.
export const view = { ts: 32, ox: 0, oy: 0, top: 0 };

// ---- sprites ----

const sheet = { img: null, cache: new Map() };

export function loadSprites() {
  return new Promise(done => {
    const img = new Image();
    img.onload = () => { sheet.img = withPixels(img); done(true); };
    img.onerror = () => done(false);
    img.src = D.sprites.sheet + STAMP;
  });
}

// Our own sprites (data/pixels.json), drawn into new rows under the sheet so
// they tint and scale like the rest. Data names one as "px:name".
const pxAt = new Map();
function withPixels(img) {
  const P = D.pixels, n = D.sprites.size, per = Math.floor(img.width / n), names = Object.keys(P?.sprites || {});
  if (!names.length) return img;
  const c = document.createElement('canvas');
  c.width = img.width; c.height = (P.row + Math.ceil(names.length / per)) * n;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.fillStyle = '#fff';
  names.forEach((name, i) => {
    const cx = i % per, cy = P.row + Math.floor(i / per), rows = P.sprites[name];
    const w = Math.max(...rows.map(r => r.length)), ox = Math.floor((n - w) / 2), oy = Math.floor((n - rows.length) / 2);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') g.fillRect(cx * n + ox + x, cy * n + oy + y, 1, 1); }));
    pxAt.set('px:' + name, [cx, cy]);
  });
  return c;
}
const cellOf = cell => typeof cell === 'string' ? pxAt.get(cell) : cell;

// The sound for an effect, timed to when it shows (sound.js, through GQ_SFX).
const MAGIC_SHOTS = new Set(['fire', 'magic', 'holy', 'vine', 'poison']);
function fxSound(f, now) {
  const sfx = globalThis.GQ_SFX; if (!sfx) return;
  const name = f.flash === 'hit' ? (/!$/.test(f.text || '') ? 'crit' : 'hit') : f.flash === 'hurt' ? 'hurt'
    : f.blast ? 'slam' : f.crowd ? 'good' : f.shot ? (MAGIC_SHOTS.has(f.shot) ? 'spell' : 'throw') : f.beam ? 'spell' : f.ring != null ? 'burst' : f.dying ? 'kill'
    : f.text && f.color === '#7ee07a' ? 'heal' : null;
  if (name) sfx(name, Math.max(0, (f.t0 || now) - now));
}

// A sprite as an image URL, for the HTML pages in town (the stash grid).
const urls = new Map();
// The sprite you picked at your cottage.
export const playerCell = (look = G.save?.look) => D.sprites.looks?.[look] || D.sprites.player;

export function iconURL(cell, color) {
  cell = cellOf(cell);
  if (!sheet.img || !cell) return '';
  const key = `${cell}|${color}`;
  if (!urls.has(key)) urls.set(key, tinted(cell, color).toDataURL());
  return urls.get(key);
}

// One sprite in one colour, cut from the sheet the first time it's needed.
function tinted(cell, color) {
  cell = cellOf(cell) || [0, 0];
  const key = `${cell}|${color}`;
  let c = sheet.cache.get(key);
  if (!c) {
    const n = D.sprites.size;
    c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    g.drawImage(sheet.img, cell[0] * n, cell[1] * n, n, n, 0, 0, n, n);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, n, n);
    sheet.cache.set(key, c);
  }
  return c;
}

// A whole tile's worth of sprite, for terrain.
export function tileSprite(ctx, cell, color, px, py, ts) {
  if (sheet.img && cell) ctx.drawImage(tinted(cell, color), px, py, ts, ts);
}

// A stable pseudo-random pick per tile, so scattered details don't flicker.
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 97;

// Forest: grass, tree clumps, and a dense dark thicket as the outer wall.
// Each outdoor zone's colours, [lit, unlit]: the Briarwood's green, the Grove's old
// blue-green moss, the Fen's dead olive and grey.
const WOODS = {
  briar: { ground: ['#2c3a22', '#141b10'], grass: ['#3e5530', '#1c2616'], bush: ['#4f8a3a', '#22381a'], tree: ['#5a9a44', '#26401d'], edge: ['#15240f', '#0b1208'], thicket: ['#2b4a22', '#16240f'], canopy: ['#3f6e32', '#1c2e17'] },
  grove: { ground: ['#1f3a30', '#0e1b16'], grass: ['#2f5a48', '#15281f'], bush: ['#6a8a3a', '#2c3a1a'], tree: ['#3c8a6a', '#1a3a2e'], edge: ['#0c1c16', '#060e0b'], thicket: ['#1f4034', '#0f2019'], canopy: ['#2c6a50', '#143026'] },
  fen: { ground: ['#33362a', '#171812'], grass: ['#4a4e34', '#202218'], bush: ['#7a7a44', '#34341e'], tree: ['#7a7260', '#34302a'], edge: ['#1a1c14', '#0c0d09'], thicket: ['#3a3a2a', '#1a1a12'], canopy: ['#5a5a44', '#28281e'] },
};
// Water: a forest pool, the Fen's black water, a sewer channel, the void under the Hollow Gate.
const WATERS = { grove: ['#24566a', '#10262e'], fen: ['#1e2c26', '#0d1410'], sewer: ['#38482c', '#181f13'], void: ['#0e0a18', '#07050c'] };
function waterTile(ctx, m, x, y, px, py, ts, lit) {
  const c = WATERS[m.look] || WATERS.sewer, k = lit ? 0 : 1;
  ctx.fillStyle = c[k]; ctx.fillRect(px, py, ts, ts);
  // A glint here and there: ripples on water, faint stars in the void.
  if (hash(x, y) % 5 === 0) { ctx.fillStyle = m.look === 'void' ? (lit ? 'rgba(180,150,255,.35)' : 'rgba(120,100,180,.15)') : (lit ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.05)');
    if (m.look === 'void') ctx.fillRect(px + (hash(y, x) % 12) * ts / 16, py + (hash(x + 3, y) % 12) * ts / 16, Math.max(1, ts / 16), Math.max(1, ts / 16));
    else ctx.fillRect(px + ts * 0.2, py + ts * (0.3 + (hash(x, y + 1) % 4) * 0.12), ts * 0.45, Math.max(1, ts / 16)); }
}
function forestTile(ctx, m, x, y, px, py, ts, lit, wall) {
  const S = D.sprites, c = WOODS[m.look] || WOODS.briar, k = lit ? 0 : 1;
  ctx.fillStyle = c.ground[k];
  ctx.fillRect(px, py, ts, ts);
  if (!wall) {
    if (m.t[y * m.w + x] === BUSH) tileSprite(ctx, S.bush, c.bush[k], px, py, ts);
    else if (hash(x, y) % 4 === 0) tileSprite(ctx, S.grass, c.grass[k], px, py, ts);
    return;
  }
  const edge = x < 2 || y < 2 || x >= m.w - 2 || y >= m.h - 2;
  if (!sheet.img) { // plain fallback: round canopies
    ctx.fillStyle = edge ? c.edge[k] : c.canopy[k];
    if (edge) ctx.fillRect(px, py, ts, ts); else { ctx.beginPath(); ctx.arc(px + ts / 2, py + ts / 2, ts * 0.52, 0, 7); ctx.fill(); }
    return;
  }
  if (edge) { ctx.fillStyle = c.edge[k]; ctx.fillRect(px, py, ts, ts); }
  tileSprite(ctx, edge ? S.thicket : S.trees ? S.trees[hash(x, y) % S.trees.length] : S.tree, edge ? c.thicket[k] : c.tree[k], px, py, ts);
}

// Rooms and corridors: brick walls, stone floor with the odd bit of rubble.
// Underground colours: warm brown earth and timber, or a crypt's cold grey stone.
// Each is [wall, wall sprite, floor, rubble, no-sprite wall edge], lit then unlit.
const STONE = {
  earth: { wall: ['#544837', '#26211b'], brick: ['#73634f', '#332c23'], floor: ['#3b3227', '#1c1814'], rubble: ['#4d4233', '#241f19'], edge: ['#857360', '#383128'] },
  crypt: { wall: ['#454852', '#1f2026'], brick: ['#6a6e7c', '#2c2e36'], floor: ['#2f3038', '#17171c'], rubble: ['#41434e', '#1e1f25'], edge: ['#7a7e8c', '#33353e'] },
  ember: { wall: ['#583026', '#281511'], brick: ['#8a4a34', '#3c2018'], floor: ['#3a2420', '#1c1210'], rubble: ['#6a3a28', '#2e1a14'], edge: ['#b0603c', '#4a281c'] },
  ash: { wall: ['#4c4844', '#22201e'], brick: ['#78726a', '#34312e'], floor: ['#35322f', '#191817'], rubble: ['#4a4641', '#21201d'], edge: ['#8c857c', '#3c3934'] },
  ice: { wall: ['#3e5464', '#1b252c'], brick: ['#7a98ac', '#33424c'], floor: ['#2c3a44', '#141b20'], rubble: ['#46606e', '#1f2a31'], edge: ['#a8c4d4', '#44545e'] },
  vault: { wall: ['#4e4632', '#231f16'], brick: ['#8a7a4e', '#3a3422'], floor: ['#34301f', '#18160e'], rubble: ['#4e4630', '#221f15'], edge: ['#b0a068', '#4a432c'] },
  hollow: { wall: ['#3e3450', '#1c1724'], brick: ['#6c5a8a', '#2e263c'], floor: ['#2a2434', '#141018'], rubble: ['#463a58', '#1f1a28'], edge: ['#9a86be', '#40364e'] },
};
function stoneTile(ctx, x, y, px, py, ts, lit, wall, style) {
  const S = D.sprites, c = STONE[style] || STONE.earth, k = lit ? 0 : 1;
  ctx.fillStyle = wall ? c.wall[k] : c.floor[k];
  ctx.fillRect(px, py, ts, ts);
  if (wall) {
    if (sheet.img) tileSprite(ctx, S.wall, c.brick[k], px, py, ts);
    else { ctx.fillStyle = c.edge[k]; ctx.fillRect(px, py, ts, ts * 0.18); }
    return;
  }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1);
  if (hash(x, y) % 7 === 0) tileSprite(ctx, S.rubble, c.rubble[k], px, py, ts);
}

// Caves: rough rock instead of brick, and stalagmites standing on the floor.
const stalOf = new WeakMap();
function caveTile(ctx, m, i, x, y, px, py, ts, lit, wall) {
  const S = D.sprites, c = STONE[m.style] || STONE.earth, k = lit ? 0 : 1;
  if (!stalOf.has(m)) stalOf.set(m, new Set(m.stal || []));
  if (wall && stalOf.get(m).has(i)) {
    ctx.fillStyle = c.floor[k]; ctx.fillRect(px, py, ts, ts);
    if (sheet.img) tileSprite(ctx, S.stalagmite, c.edge[k], px, py, ts);
    else { ctx.fillStyle = c.edge[k]; ctx.beginPath(); ctx.moveTo(px + ts / 2, py + ts * 0.15); ctx.lineTo(px + ts * 0.8, py + ts * 0.9); ctx.lineTo(px + ts * 0.2, py + ts * 0.9); ctx.fill(); }
    return;
  }
  // Solid rock with no open ground beside it stays dark, so the tunnels read as tunnels.
  if (wall) {
    let edge = false;
    for (let dy = -1; dy <= 1 && !edge; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < m.w && ny < m.h && m.t[ny * m.w + nx] !== WALL) { edge = true; break; } }
    if (!edge) return;
    ctx.fillStyle = c.wall[k]; ctx.fillRect(px, py, ts, ts);
    if (sheet.img) tileSprite(ctx, S.caveWall, c.brick[k], px, py, ts);
    return;
  }
  ctx.fillStyle = c.floor[k];
  ctx.fillRect(px, py, ts, ts);
  if (hash(x, y) % 6 === 0) tileSprite(ctx, S.rubble, c.rubble[k], px, py, ts);
}

const FX_MS = 900, FLASH_MS = 320;
// Playback of a turn: projectiles fly at TILE_MS a tile (FLY_MIN..FLY_MAX), a lunge
// connects at LUNGE_HIT, and each beat leaves BEAT_GAP before the next starts.
const TILE_MS = 45, FLY_MIN = 120, FLY_MAX = 300, LUNGE_MS = 180, LUNGE_HIT = 90, BEAT_GAP = 110, RING_MS = 320, BEAM_MS = 260, BLAST_MS = 380, SLIDE_MS = 200;
// anim.until: when the current turn's playback is done; input waits until then.
export const anim = { until: 0 };
const flyMs = f => Math.min(FLY_MAX, Math.max(FLY_MIN, TILE_MS * Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y)));

// Give each new effect its start time. Beats play in order; inside one, hits wait
// for that beat's projectiles to land (or its lunges to connect).
function schedule(fx, now) {
  const fresh = fx.filter(f => !f.t0);
  if (!fresh.length) return;
  const beats = [...new Set(fresh.map(f => f.beat || 0))].sort((a, b) => a - b);
  let t = Math.max(now, anim.until);
  for (const b of beats) {
    const inBeat = fresh.filter(f => (f.beat || 0) === b);
    const fly = Math.max(0, ...inBeat.filter(f => f.shot).map(flyMs), ...inBeat.filter(f => f.lunge).map(() => LUNGE_HIT), ...inBeat.filter(f => f.slide).map(slideMs));
    const queued = new Map();
    for (const f of inBeat) {
      if (f.shot || f.lunge || f.beam || f.slide) { f.t0 = t; fxSound(f, now); continue; }
      // Texts on the same tile start a little apart, so they stack instead of overlapping.
      const n = (queued.get(f.who) ?? -1) + 1; queued.set(f.who, n);
      f.t0 = t + fly + (f.text ? 140 * n : 0);
      fxSound(f, now);
    }
    const busy = inBeat.some(f => f.shot || f.lunge || f.beam || f.slide || f.blast || f.ring != null || f.flash);
    if (busy) t += fly + BEAT_GAP;
  }
  anim.until = t;
}
const slideMs = f => f.ms || SLIDE_MS;
const lifeOf = f => f.dying ? 160 : f.blast ? BLAST_MS : f.slide ? slideMs(f) : f.shot ? flyMs(f) : f.lunge ? LUNGE_MS : f.ring != null ? RING_MS : f.beam ? BEAM_MS : FX_MS;

// How far from its tile something's drawn right now, in tiles: a lunging attacker leans, and a Showground boss that jumps or
// charges slides from where it was ('slide': [[from x, y], [to x, y]], one after another if there are several).
export function lungeOffset(r, who, now) {
  if (who?.act || who?.slides) for (const f of r.fx) if (f.slide && f.who === who && (!f.t0 || now - f.t0 < slideMs(f))) {
    const k = f.t0 && now > f.t0 ? (now - f.t0) / slideMs(f) : 0, [[x0, y0], [x1, y1]] = f.slide;
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, out = (f.bow || 0) * Math.sin(k * Math.PI); // swinging out sideways, so two of them can pass
    return [x0 + (x1 - x0) * k + out * (y1 - y0) / len - who.x, y0 + (y1 - y0) * k - out * (x1 - x0) / len - who.y];
  }
  for (const f of r.fx) if (f.lunge && f.who === who && f.t0 && now >= f.t0 && now - f.t0 < LUNGE_MS) {
    const k = 0.3 * Math.sin(Math.PI * (now - f.t0) / LUNGE_MS);
    return [f.lunge[0] * k, f.lunge[1] * k];
  }
  return [0, 0];
}

// aim: { a: the ability being aimed, hover: [dx, dy] or null }.
// Returns true while feedback is still animating, so the caller keeps drawing.
export function render(cv, aim, now = performance.now()) {
  const ctx = cv.getContext('2d'), r = G.run, m = r.map;
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false; // keep pixel art crisp
  // Show about 23x15 tiles on a wide screen, fewer on a narrow one so tiles stay tappable.
  const cols = W < 700 ? 11 : 23, rows = 15;
  const act = m.ring && ringView(r, W, H, view.top); // the whole ring, always in the same place
  const ts = act ? act.ts : Math.max(16, Math.floor(Math.min(W / cols, H / rows)));
  // Camera keeps the player centred; tile (x, y) is drawn at x*ts - ox.
  const ox = act ? act.ox : r.p.x * ts + ts / 2 - W / 2, oy = act ? act.oy : r.p.y * ts + ts / 2 - H / 2;
  Object.assign(view, { ts, ox, oy });
  ctx.fillStyle = '#0b0908';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const x0 = Math.max(0, Math.floor(ox / ts)), y0 = Math.max(0, Math.floor(oy / ts));
  const x1 = Math.min(m.w - 1, Math.ceil((ox + W) / ts)), y1 = Math.min(m.h - 1, Math.ceil((oy + H) / ts));
  if (act) ringGround(ctx, r, ts, ox, oy, W, H, now);
  else for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x;
    if (!r.seen[i]) continue;
    const lit = r.vis[i], wall = m.t[i] === WALL, px = x * ts - ox, py = y * ts - oy;
    if (m.t[i] === WATER || (wall && m.look === 'void')) waterTile(ctx, m, x, y, px, py, ts, lit); // the void has no walls, just more nothing
    else if (m.forest) forestTile(ctx, m, x, y, px, py, ts, lit, wall);
    else if (m.cave) caveTile(ctx, m, i, x, y, px, py, ts, lit, wall);
    else stoneTile(ctx, x, y, px, py, ts, lit, wall, m.style);
  }

  const glyph = (x, y, ch, fill, ink, scale = 0.42) => {
    const px = x * ts - ox + ts / 2, py = y * ts - oy + ts / 2;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(px, py + ts * 0.3, ts * scale * 0.9, ts * 0.12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(px, py, ts * scale, 0, 7); ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = `bold ${Math.round(ts * scale * 1.2)}px system-ui, sans-serif`;
    ctx.fillText(ch, px, py + 1);
  };
  // A sprite standing on a tile: a shadow, a dark outline so it reads on any
  // ground, then the sprite in its colour. Falls back to a lettered disc.
  // Anything bigger than a tile stands on its own tile and sticks up out of it. lean: tipped over, off balance.
  const thing = (x, y, cell, color, ch, scale, ink = '#111', lean = 0) => {
    if (!sheet.img || !cell) return glyph(x, y, ch, color, ink, Math.min(1, scale) * 0.48);
    const n = Math.round(ts * scale), px = Math.round(x * ts - ox + (ts - n) / 2), py = Math.round(y * ts - oy + (scale > 1 ? ts - n : (ts - n) / 2));
    if (lean) { const cx = px + n / 2, cy = py + n; ctx.save(); ctx.translate(cx, cy); ctx.rotate(lean); ctx.translate(-cx, -cy); }
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(px + n / 2, py + n * 0.92, n * 0.36, n * 0.1, 0, 0, 7); ctx.fill();
    const dark = tinted(cell, '#0b0908'), o = Math.max(1, Math.round(n / 24));
    for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) ctx.drawImage(dark, px + dx, py + dy, n, n);
    ctx.drawImage(tinted(cell, color), px, py, n, n);
    if (lean) ctx.restore();
  };
  const S = D.sprites;
  const seenAt = (x, y) => r.seen[y * m.w + x], visAt = (x, y) => r.vis[y * m.w + x];

  if (r.stairs && seenAt(r.stairs.x, r.stairs.y)) {
    const px = r.stairs.x * ts - ox, py = r.stairs.y * ts - oy;
    if (sheet.img) { ctx.fillStyle = '#1a1408'; ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4); thing(r.stairs.x, r.stairs.y, S.stairs, '#e8c050', '>', 0.8); }
    else {
      ctx.fillStyle = '#d9b44a'; ctx.fillRect(px + 3, py + 3, ts - 6, ts - 6);
      ctx.fillStyle = '#1a1408'; ctx.font = `bold ${Math.round(ts * 0.6)}px system-ui`; ctx.fillText('>', px + ts / 2, py + ts / 2 + 1);
    }
  }
  if (r.ground) { const g = r.ground; ctx.fillStyle = 'rgba(255,230,120,.16)';
    ctx.fillRect((g.x - g.radius) * ts - ox, (g.y - g.radius) * ts - oy, (2 * g.radius + 1) * ts, (2 * g.radius + 1) * ts); }
  // The Publican's Stew Pot, and how far it reaches.
  // The Fieldhand's brambles: every tile that's got some.
  for (const z of r.zones || []) if (z.kind === 'bramble') for (let y = z.y - z.radius; y <= z.y + z.radius; y++) for (let x = z.x - z.radius; x <= z.x + z.radius; x++) if (r.map.t[y * r.map.w + x] !== undefined && walkable(x, y)) { ctx.fillStyle = 'rgba(110,150,50,.2)'; ctx.fillRect(x * ts - ox, y * ts - oy, ts, ts); thing(x, y, 'px:brambles', z.turns > 2 ? '#8aa84a' : '#6a7a3a', '"', 0.8); }
  for (const z of r.zones || []) if (z.kind === 'smoke') for (let y = z.y - z.radius; y <= z.y + z.radius; y++) for (let x = z.x - z.radius; x <= z.x + z.radius; x++) if (walkable(x, y)) { ctx.fillStyle = 'rgba(200,200,190,.16)'; ctx.fillRect(x * ts - ox, y * ts - oy, ts, ts); if ((x + y) % 2 === 0) thing(x + 0.12 * Math.sin(now / 700 + x), y, 'px:smoke', 'rgba(200,200,190,.4)', '~', 0.9); }
  if (r.pot) { const g = r.pot; ctx.fillStyle = 'rgba(224,168,96,.14)'; ctx.fillRect((g.x - g.radius) * ts - ox, (g.y - g.radius) * ts - oy, (2 * g.radius + 1) * ts, (2 * g.radius + 1) * ts); thing(g.x, g.y, S.pot, '#e0a860', 'u', 0.7); }
  if (r.warn?.length) ringMarks(ctx, r, ts, ox, oy);
  if (r.arena?.lesson) chalk(ctx, r, ts, ox, oy);
  else if (act) {
    const prop = D.arena.props[D.arena.acts[r.arena.as || r.arena.id].prop];
    if (prop) for (const [x, y] of m.props) thing(x, y, prop[0], prop[1], '#', 1);
    for (const f of r.arena.fallen) thing(f.x, f.y, S.corpse, '#b8b4a0', '%', 0.6);
  }
  // The Necromancer's corpses (fading as they run out) and the Ranger's traps.
  for (const c of r.corpses || []) if (visAt(c.x, c.y)) { ctx.globalAlpha = Math.min(1, 0.35 + c.turns / 10); thing(c.x, c.y, S.corpse, '#b8b4a0', '%', 0.6); ctx.globalAlpha = 1; }
  for (const t of r.traps || []) if (seenAt(t.x, t.y)) thing(t.x, t.y, S.trap, '#5cc8c0', '^', 0.55);
  if (r.shrine && seenAt(r.shrine.x, r.shrine.y)) thing(r.shrine.x, r.shrine.y, S.shrine, '#f0e6a0', '+', 0.8, '#3a3010');
  if (r.altar && seenAt(r.altar.x, r.altar.y)) thing(r.altar.x, r.altar.y, S.shrine, '#a0d8f0', '*', 0.8, '#102a3a');
  if (r.fishSpot && seenAt(r.fishSpot.x, r.fishSpot.y)) thing(r.fishSpot.x, r.fishSpot.y, D.fishing.fishIcon, '#a8e0f0', '~', 0.6, '#0a2030');
  if (r.npc && seenAt(r.npc.x, r.npc.y)) thing(r.npc.x, r.npc.y, S.npcs[r.npc.id], r.npc.color, r.npc.glyph, 0.85);
  if (r.onpc && seenAt(r.onpc.x, r.onpc.y)) thing(r.onpc.x, r.onpc.y, S.npcs.traveller, r.onpc.color, r.onpc.glyph, 0.85);
  if (r.chest && seenAt(r.chest.x, r.chest.y)) thing(r.chest.x, r.chest.y, S.questItem, '#e0a83a', '■', 0.85, '#3a2a00');
  if (r.portal) thing(r.portal.x, r.portal.y, S.portal, '#b48cff', 'O', 0.95, '#fff');
  for (const it of r.items) {
    if (it.dig && seenAt(it.x, it.y)) { thing(it.x, it.y, S.dig, '#e05a3a', 'X', 0.65); continue; } // X Marks the Spot: on the map from the start
    if (!visAt(it.x, it.y)) continue;
    if (it.quest || it.objective) thing(it.x, it.y, S.questItem, '#ff7a3a', '*', 0.6, '#fff');
    else if (it.pet) { const sp = D.pets.species[it.pet]; thing(it.x, it.y, S.monsters[sp.sprite], sp.color, '♥', 0.55); }
    else if (it.gold) thing(it.x, it.y, S.gold, '#e8c440', '$', 0.6, '#3a2a00');
    else if (it.gear) thing(it.x, it.y, S.gear[it.gear.base], D.gear.rarity[it.gear.rarity].color, D.gear.bases[it.gear.base].glyph, 0.62);
    else { const c = D.items.consumables[it.id]; thing(it.x, it.y, S.consumables[it.id], c.color, c.glyph, 0.6, '#fff'); }
  }
  // Monsters killed this turn stay until the hit lands, then fade.
  for (const f of r.fx) if (f.dying && visAt(f.who.x, f.who.y) && (!f.t0 || now < f.t0 + 160)) {
    ctx.globalAlpha = f.t0 && now > f.t0 ? 1 - (now - f.t0) / 160 : 1;
    thing(f.who.x, f.who.y, S.monsters[f.who.id], f.who.def.color, f.who.def.glyph, f.who.def.boss ? 1 : 0.8);
    ctx.globalAlpha = 1;
  }
  // Showground company that only takes up room: hoods on the move, a line of knights.
  for (const e of r.extras || []) if (!e.off) { const [lx, ly] = lungeOffset(r, e, now); thing(e.x + lx, e.y + ly, e.cell, e.color, '?', 0.95); }
  const taming = G.save.bar?.includes('tame') && G.stats.abilities.some(a => a.id === 'tame' && !a.locked);
  for (const mo of r.monsters) {
    if (!visAt(mo.x, mo.y)) continue;
    const [lx, ly] = lungeOffset(r, mo, now);
    // An elite: a gold ring under it and its name over its head.
    if (mo.elite) {
      const cx = (mo.x + lx) * ts - ox + ts / 2, cy = (mo.y + ly) * ts - oy + ts / 2;
      ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + ts * 0.34, ts * 0.4, ts * 0.13, 0, 0, 7); ctx.stroke();
    }
    if (mo.act && !mo.open && !mo.cell) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect((mo.x + lx) * ts - ox + 2, (mo.y + ly) * ts - oy + 2, ts - 4, ts - 4); } // which tile a big one's really on
    thing(mo.x + lx, mo.y + ly, mo.cell || S.monsters[mo.id], mo.def.color, mo.def.glyph || mo.def.name[0], mo.cell ? 0.95 : mo.size || (mo.def.boss ? 1 : mo.elite ? 0.92 : 0.8), '#111', mo.open ? 0.28 : 0);
    // In a short version, one that hasn't noticed you yet.
    if (r.arena?.short && !mo.awake) { ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 500 + mo.x); ctx.fillStyle = '#c8d0e8'; ctx.font = `bold ${Math.round(ts * 0.36)}px system-ui`; ctx.lineWidth = 3; ctx.strokeStyle = '#0b0908'; for (const f of ['strokeText', 'fillText']) ctx[f]('zz', mo.x * ts - ox + ts * 0.8, mo.y * ts - oy + ts * 0.18); ctx.lineWidth = 1; ctx.globalAlpha = 1; }
    // Treasure Sense: a monster carrying gear glints.
    if (r.sense && mo.carry?.some(it => it.gear) && Math.floor(now / 400) % 3 === 0) {
      ctx.fillStyle = '#ffe680'; const gx = (mo.x + lx) * ts - ox + ts * 0.82, gy = (mo.y + ly) * ts - oy + ts * 0.18, k = ts * 0.09;
      ctx.beginPath(); ctx.moveTo(gx, gy - 2 * k); ctx.lineTo(gx + k / 2, gy - k / 2); ctx.lineTo(gx + 2 * k, gy); ctx.lineTo(gx + k / 2, gy + k / 2);
      ctx.lineTo(gx, gy + 2 * k); ctx.lineTo(gx - k / 2, gy + k / 2); ctx.lineTo(gx - 2 * k, gy); ctx.lineTo(gx - k / 2, gy - k / 2); ctx.fill();
    }

    if (mo.hp < mo.def.hp && !mo.act) { // a Showground boss has its card
      const px = mo.x * ts - ox + ts * 0.15, py = mo.y * ts - oy + 2;
      ctx.fillStyle = '#300'; ctx.fillRect(px, py, ts * 0.7, 4);
      ctx.fillStyle = '#e04848'; ctx.fillRect(px, py, ts * 0.7 * mo.hp / mo.def.hp, 4);
    }
    if (mo.burn) { ctx.fillStyle = '#ff7a2a'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('*', mo.x * ts - ox + ts * 0.15, mo.y * ts - oy + ts * 0.25); }
    if (mo.weak) { ctx.fillStyle = '#c8a0ff'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('v', mo.x * ts - ox + ts * 0.15, mo.y * ts - oy + ts * 0.95); }
    if (mo.stun > 0) { ctx.fillStyle = '#ffe680'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('z', mo.x * ts - ox + ts * 0.85, mo.y * ts - oy + ts * 0.2); }
    // Ready to go home with a Beastmaster: a paw print.
    if (taming && listening(mo)) { const px = mo.x * ts - ox + ts * 0.5, py = mo.y * ts - oy + ts * 0.02, k = ts * 0.08; for (const [col, pad] of [['#0b0908', 1.6], ['#e8c890', 1]]) { ctx.fillStyle = col; for (const [dx, dy, rr] of [[0, 0, 1.3], [-1.7, -1.3, 0.75], [0, -2, 0.75], [1.7, -1.3, 0.75]]) { ctx.beginPath(); ctx.arc(px + dx * k, py + dy * k, rr * k * (pad > 1 ? 1.45 : 1), 0, 7); ctx.fill(); } } }
    if (mo.goosed > 0) { ctx.fillStyle = '#f4f0e0'; ctx.font = `bold ${Math.round(ts * 0.4)}px system-ui`; ctx.fillText('!', mo.x * ts - ox + ts * 0.5, mo.y * ts - oy + ts * 0.1); } // busy with a goose
    // Bleeding (the Rogue's Serrated): a red drop. Marked for Death: purple brackets around it.
    if (mo.bleed) { ctx.fillStyle = '#e05050'; ctx.font = `bold ${Math.round(ts * 0.4)}px system-ui`; ctx.fillText('•', mo.x * ts - ox + ts * 0.85, mo.y * ts - oy + ts * 0.9); }
    if (mo.mark) { if (sheet.img) ctx.drawImage(tinted(S.mark, mo.mark.map ? '#e8c880' : '#d890f0'), mo.x * ts - ox, mo.y * ts - oy, ts, ts);
      else { ctx.strokeStyle = '#d890f0'; ctx.strokeRect(mo.x * ts - ox + 2, mo.y * ts - oy + 2, ts - 4, ts - 4); } }
    // Rooted: green vines around its feet.
    if (mo.root > 0) { const cx = mo.x * ts - ox + ts / 2, cy = mo.y * ts - oy + ts * 0.86; ctx.strokeStyle = '#7ec850'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, ts * 0.36, ts * 0.1, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1; }
  }
  // Your summons: a green ring under them, and a green Health bar.
  for (const al of r.allies || []) {
    if (!visAt(al.x, al.y)) continue;
    // A crow flaps about over the head of whatever it's pecking, or sits by your shoulder. A second one keeps to the other side.
    if (al.fly) {
      const side = r.allies.filter(o => o.fly).indexOf(al) % 2 ? -1 : 1, mine = al.x === r.p.x && al.y === r.p.y;
      thing(al.x + side * (mine ? 0.42 : 0.26), al.y - (mine ? 0.3 : 0.42) + (mine ? 0 : 0.05 * Math.sin(now / 160 + side)), S.monsters[al.id], '#a8d888', 'v', 0.5);
      continue;
    }
    const [lx, ly] = lungeOffset(r, al, now), cx = (al.x + lx) * ts - ox + ts / 2, cy = (al.y + ly) * ts - oy + ts / 2;
    ctx.strokeStyle = '#7ec850'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + ts * 0.34, ts * 0.4, ts * 0.13, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
    const bony = al.id === 'skeleton' || al.id === 'bonegolem', straw = al.id === 'scarecrow', brick = !!al.block, paid = al.from === 'bribe' || al.from === 'hiredhand' || al.from === 'company'; // the Necromancer's dead are pale green
    thing(al.x + lx, al.y + ly, S.monsters[al.id], bony ? '#c8ecd8' : brick ? '#c8906a' : straw ? '#e0c070' : paid ? '#f0d080' : al.from === 'beast' ? '#d8a860' : '#a8d888', D.monsters[al.id]?.glyph || 'w', al.id === 'treant' || al.id === 'bonegolem' ? 0.95 : 0.8);
    const px = al.x * ts - ox + ts * 0.15, py = al.y * ts - oy + 2;
    ctx.fillStyle = '#132a10'; ctx.fillRect(px, py, ts * 0.7, 4);
    ctx.fillStyle = '#7ec850'; ctx.fillRect(px, py, ts * 0.7 * Math.max(0, al.hp) / al.max, 4);
  }
  // The goose. It doesn't take up a tile, so it stands a bit low and to one side, in front of whoever's there.
  if (r.goose && visAt(r.goose.x, r.goose.y)) { const g = r.goose, [lx, ly] = lungeOffset(r, g, now), mine = g.x === r.p.x && g.y === r.p.y;
    thing(g.x + lx + (mine ? 0.3 : 0), g.y + ly + 0.1, S.goose, '#f4f0e0', 'g', 0.62);
    if (g.bread) thing(g.bread.x + 0.3, g.bread.y + 0.3, 'px:loaf', '#d8b070', 'o', 0.35); }
  // Elites' names go on top of everything around them.
  for (const mo of r.monsters) if (mo.elite && visAt(mo.x, mo.y)) {
    const [lx, ly] = lungeOffset(r, mo, now), cx = (mo.x + lx) * ts - ox + ts / 2, top = (mo.y + ly) * ts - oy - 2;
    ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.lineWidth = 3; ctx.strokeStyle = '#0b0908'; ctx.strokeText(mo.def.name, cx, top);
    ctx.fillStyle = '#ffcf4a'; ctx.fillText(mo.def.name, cx, top);
    ctx.textBaseline = 'middle';
  }
  // The target arrow (a setting): a small arrow pointing down at whoever Auto would go for.
  const mk = view.mark;
  if (mk && r.monsters.includes(mk)) {
    const cx = mk.x * ts - ox + ts / 2, top = mk.y * ts - oy - ts * 0.08, w = ts * 0.2;
    ctx.fillStyle = '#ffd25a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - w, top - w * 1.2); ctx.lineTo(cx + w, top - w * 1.2); ctx.lineTo(cx, top); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.lineWidth = 1;
  }
  const [plx, ply] = lungeOffset(r, null, now);
  thing(r.p.x + plx, r.p.y + ply, playerCell(), '#4fe3c1', '@', 0.84, '#04121f'); // teal: no item or monster uses it

  if (r.arena?.lesson) { if (!r.fx.some(f => f.t0)) intents(ctx, r, ts, ox, oy); }
  else if (act) { const [lx, ly] = lungeOffset(r, r.arena.boss, now); ringNext(ctx, r, r.arena.boss.x + lx, r.arena.boss.y + ly, ts, ox, oy, W, view.top); }
  if (aim) drawAim(ctx, aim, ts, ox, oy);
  const busy = drawFx(ctx, r, ts, ox, oy, W, H, now);
  // Quest markers: someone with a job for you, or waiting on what you've found.
  const s = G.save, qn = r.npc && D.quests[r.npc.id], o = r.objective;
  const nm = qn && !s.quests[r.npc.id] ? '!' : '';
  if (nm && seenAt(r.npc.x, r.npc.y)) marker(ctx, nm, r.npc.x * ts - ox + ts / 2, r.npc.y * ts - oy, ts);
  const om = r.onpc && o && (!o.met ? '!' : o.got ? '?' : '');
  if (om && seenAt(r.onpc.x, r.onpc.y)) marker(ctx, om, r.onpc.x * ts - ox + ts / 2, r.onpc.y * ts - oy, ts);
  if (r.say) {
    const w = r.say.who; // someone who just left (a finished quest) stays put while they're talking
    if (w !== r.npc && w !== r.onpc && w.glyph) thing(w.x, w.y, S.npcs[w.id] || S.npcs.traveller, w.color, w.glyph, 0.85);
    bubble(ctx, r.say, w.x * ts - ox + ts / 2, w.y * ts - oy, W);
  }
  return drawWipe(ctx, W, H, ts, r.p.x * ts - ox + ts / 2, r.p.y * ts - oy + ts / 2, now) || busy;
}

// The classic quest marker over someone's head: ! has something for you,
// ? is waiting for what you're carrying. + is an empty Crop Plot waiting for seeds.
export function marker(ctx, m, cx, top, ts) {
  const fs = Math.max(14, Math.round(ts * 0.55));
  ctx.font = `900 ${fs}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  // 'waiting' is a grey ?: a quest underway that this person will take back.
  const ch = m === 'waiting' ? '?' : m;
  ctx.lineWidth = Math.max(3, fs / 5); ctx.strokeStyle = '#1a1206'; ctx.strokeText(ch, cx, top + 2);
  ctx.fillStyle = m === 'waiting' ? '#9a9a9a' : m === '?' ? '#ffe680' : m === '+' ? '#9fdc8a' : '#ffd23a'; ctx.fillText(ch, cx, top + 2);
}

// A speech bubble over someone's head: their name, then what they said,
// wrapped to fit. A line break in the text starts a new paragraph, with a
// small gap (a null line) before it. It stays until you do something else.
export function bubble(ctx, say, cx, top, W) {
  const fs = 14, lh = 18, gap = 8, pad = 8, maxW = Math.min(280, W * 0.7);
  ctx.font = `${fs}px system-ui, sans-serif`;
  const lines = [];
  for (const [i, para] of say.text.split(/\n+/).entries()) {
    if (i) lines.push(null);
    let cur;
    for (const word of para.trim().split(' ')) {
      if (cur !== undefined && ctx.measureText(`${cur} ${word}`).width <= maxW) cur = `${cur} ${word}`;
      else { if (cur !== undefined) lines.push(cur); cur = word; }
    }
    if (cur !== undefined) lines.push(cur);
  }
  ctx.font = `600 12px system-ui, sans-serif`;
  const nameW = say.name ? ctx.measureText(say.name).width : 0;
  ctx.font = `${fs}px system-ui, sans-serif`;
  const w = Math.max(nameW, ...lines.map(l => l ? ctx.measureText(l).width : 0)) + pad * 2;
  const h = lines.reduce((n, l) => n + (l === null ? gap : lh), 0) + (say.name ? 16 : 0) + pad * 2 - 4;
  const x = Math.max(6, Math.min(W - w - 6, cx - w / 2)), y = Math.max(6, top - h - 8);
  ctx.fillStyle = 'rgba(16,12,9,.95)'; ctx.strokeStyle = '#e0a83a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke();
  if (top - h - 8 >= 6) { // the tail, pointing at whoever's talking
    const tx = Math.max(x + 10, Math.min(x + w - 10, cx));
    ctx.beginPath(); ctx.moveTo(tx - 6, y + h - 1); ctx.lineTo(tx, y + h + 7); ctx.lineTo(tx + 6, y + h - 1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 6, y + h); ctx.lineTo(tx, y + h + 7); ctx.lineTo(tx + 6, y + h); ctx.stroke();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  let ty = y + pad - 1;
  if (say.name) { ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = '#e0a83a'; ctx.fillText(say.name, x + pad, ty); ty += 16; ctx.font = `${fs}px system-ui, sans-serif`; }
  ctx.fillStyle = '#eadfcc';
  for (const l of lines) { if (l === null) { ty += gap; continue; } ctx.fillText(l, x + pad, ty); ty += lh; }
}

// ---- town ----

// The town: grass, dirt paths, trees, fences and a pond, then the places
// (drawn across all their tiles, with a name under them), townsfolk and you.
export function renderTown(cv, t, now = performance.now()) {
  if (t.room) return renderRoom(cv, t, now);
  const ctx = cv.getContext('2d'), S = D.sprites;
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  let ts, ox, oy;
  if (t.build && t.fieldTop != null) {
    // Build mode: fit the fields into the space under the build panel.
    const top = t.buildTop || 0, room = Math.max(60, H - top), fr = t.h - t.fieldTop;
    ts = Math.max(12, Math.floor(Math.min(W / t.w, room / fr)));
    ox = t.w * ts <= W ? (t.w * ts - W) / 2 : Math.max(0, Math.min(t.w * ts - W, (t.build.at?.x ?? t.p.x) * ts + ts / 2 - W / 2));
    oy = t.fieldTop * ts - top - Math.max(0, (room - fr * ts) / 2);
    if (fr * ts > room) oy = Math.max(t.fieldTop * ts - top, Math.min(t.h * ts - H, (t.build.at?.y ?? t.fieldTop + fr / 2) * ts - top - room / 2));
  } else {
    const cols = W < 700 ? 15 : t.w, rows = W < 700 ? 15 : t.h;
    ts = Math.max(16, Math.floor(Math.min(W / cols, H / rows)));
    // Centre on you, but don't scroll past the town's edges when it fits.
    const fitX = t.w * ts <= W, fitY = t.h * ts <= H;
    ox = fitX ? (t.w * ts - W) / 2 : Math.max(0, Math.min(t.w * ts - W, t.p.x * ts + ts / 2 - W / 2));
    oy = fitY ? (t.h * ts - H) / 2 : Math.max(0, Math.min(t.h * ts - H, t.p.y * ts + ts / 2 - H / 2));
  }
  Object.assign(view, { ts, ox, oy });
  ctx.fillStyle = '#0b0908';
  ctx.fillRect(0, 0, W, H);
  const at = (x, y) => [x * ts - ox, y * ts - oy];

  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    const ch = t.rows[y][x], [px, py] = at(x, y);
    // The town proper ('_') is mown; the fields you build on ('.') are rougher, with more tufts.
    ctx.fillStyle = ch === ',' ? '#5a4a36' : ch === '~' ? '#24465e' : ch === '.' ? '#2e4126' : '#33452a';
    ctx.fillRect(px, py, ts, ts);
    if ((ch === '.' && hash(x, y) % 3 === 0) || (ch === '_' && hash(x, y) % 7 === 0)) tileSprite(ctx, S.grass, '#466238', px, py, ts);
    if (ch === 'T') tileSprite(ctx, y === 0 || y === t.h - 1 || x === 0 || x === t.w - 1 ? S.thicket : S.tree, '#5a9a44', px, py, ts);
    if (ch === '#') tileSprite(ctx, S.fence, '#a07850', px, py, ts);
    if (ch === 'w') { ctx.fillStyle = '#26301f'; ctx.fillRect(px, py, ts, ts); tileSprite(ctx, hash(x, y) % 3 ? S.grass : S.thicket, '#4a5e36', px, py, ts); } // land you haven't bought
  }
  const sprite = (cell, color, x, y, n, ch) => {
    const [px, py] = at(x, y);
    if (!sheet.img) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px + n / 2, py + n / 2, n * 0.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; ctx.font = `bold ${Math.round(n * 0.45)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch, px + n / 2, py + n / 2 + 1);
      return;
    }
    const dark = tinted(cell, '#0b0908'), o = Math.max(1, Math.round(n / 24));
    for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) ctx.drawImage(dark, px + dx, py + dy, n, n);
    ctx.drawImage(tinted(cell, color), px, py, n, n);
  };
  // An arrowhead on the edge of tile (x, y) that dir faces (0 up, 1 right, 2 down, 3 left).
  const arrow = (x, y, dir, color) => {
    const [px, py] = at(x, y), c = ts / 2, a = ts * 0.16, e = ts * 0.44;
    const pts = [[[c, c - e - a * 0.2], [c - a, c - e + a], [c + a, c - e + a]], [[c + e + a * 0.2, c], [c + e - a, c - a], [c + e - a, c + a]],
      [[c, c + e + a * 0.2], [c - a, c + e - a], [c + a, c + e - a]], [[c - e - a * 0.2, c], [c - e + a, c - a], [c - e + a, c + a]]][dir];
    ctx.beginPath(); pts.forEach(([ax, ay], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, px + ax, py + ay)); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 1; ctx.stroke();
  };
  const label = (text, cx, y, dim) => {
    ctx.font = `600 ${Math.max(11, Math.round(ts * 0.3))}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const w = ctx.measureText(text).width + 8;
    ctx.fillStyle = 'rgba(11,9,8,.75)'; ctx.fillRect(cx - w / 2, y, w, Math.max(14, ts * 0.38));
    ctx.fillStyle = dim ? '#9c8e78' : '#eadfcc'; ctx.fillText(text, cx, y + 1);
  };
  if (t.gate) sprite(S.fence, t.gate.color, t.gate.x, t.gate.y, ts, '='); // under the Dungeons label
  for (const p of D.town.places) {
    if (p.exit != null) { // a way out of town: the road runs off the map, with a signpost pointing along it
      const [px, py] = at(p.x, p.y); ctx.fillStyle = '#5a4a36'; ctx.fillRect(px, py, ts, ts);
      { const c = ts / 2, a = ts * 0.3, rot = [[0, -1], [1, 0], [0, 1], [-1, 0]][p.exit], [ux, uy] = rot, [vx, vy] = [-uy, ux];
        ctx.beginPath(); ctx.moveTo(px + c + ux * a, py + c + uy * a); ctx.lineTo(px + c - ux * a * 0.6 + vx * a, py + c - uy * a * 0.6 + vy * a); ctx.lineTo(px + c - ux * a * 0.6 - vx * a, py + c - uy * a * 0.6 - vy * a); ctx.closePath();
        ctx.fillStyle = '#f0d070'; ctx.fill(); ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 2; ctx.stroke(); }
      const [sx, sy] = p.sign || [p.x, p.y];
      sprite([1, 7], '#c8a070', sx, sy, ts, '|');
      const [ldx, ldy] = p.signLabel || [0, 1]; label(`${p.name} ${'↑→↓←'[p.exit]}`, (sx + 0.5 + ldx) * ts - ox, (sy + ldy) * ts - oy + 2, false);
      continue;
    }
    const up = !p.needs || globalThis.GQ_UNLOCK_ALL || t.upgrades?.includes(p.needs); // not built yet: a faint outline of what's coming
    if (!up) ctx.globalAlpha = 0.25;
    sprite(p.sprite, p.color, p.x, p.y, ts * p.w, p.name[0]);
    ctx.globalAlpha = 1;
    // Your statue stands on its plinth, feet on the top step, as big as you've paid for.
    const st = p.id === 'statue' && D.gold.statue.sizes[(G.save?.statue?.size || 0) - 1];
    if (st) sprite(playerCell(), st.color, p.x + (1 - st.scale) / 2, p.y + 0.45 - st.scale, ts * st.scale, '@');
    const below = p.y + p.h >= t.h;
    label(st ? 'Your statue' : p.name, (p.x + p.w / 2) * ts - ox, below ? (p.y - 0.42) * ts - oy : (p.y + p.h) * ts - oy + 2, !up);
  }
  for (const l of t.locked || []) label(l.name, l.x * ts - ox, l.y * ts - oy, true);
  // Buildings you've put up, and in build mode where things can go.
  const bv = t.buildView;
  if (bv) {
    ctx.fillStyle = 'rgba(159,220,138,.2)';
    for (const [x, y] of bv.ok) { const [px, py] = at(x, y); ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2); }
  }
  for (const b of t.buildings || []) {
    const d = D.buildings.buildings[b.id];
    if (bv?.ghost && t.build?.moving === b.uid) ctx.globalAlpha = 0.3; // the one being moved, where it was
    sprite(d.sprite, d.color, b.x, b.y, ts, d.name[0]);
    ctx.globalAlpha = 1;
    // What's growing on a plot, and what's waiting in a crab pot.
    if (b.crop) {
      const c = cropOf(b.crop.id), done = ripe(b), [k] = Object.keys(c?.gives || {});
      const icon = !done ? 'px:sprout' : D.buildings.supplies[k]?.icon || (k === 'gold' ? D.sprites.gold : D.sprites.consumables?.[k]) || 'px:sprout';
      sprite(icon, done ? '#f0d070' : '#7ac060', b.x + 0.3, b.y + 0.25, ts * (done ? 0.6 : 0.45), '*');
    }
    if (d.pot && potCount(b) > 0) sprite(D.fishing.fishIcon, '#a8e0f0', b.x + 0.4, b.y - 0.15, ts * 0.5, '>');
    // Movers show which way they face: a small arrow on the edge they put things out of.
    if (d.thresher || d.hopper || d.belt || d.converts || d.makes) arrow(b.x, b.y, b.dir ?? 1, '#f0a040');
    // The input and output trackers: a blue bar for what's waiting to go in, an orange
    // one for what's waiting to go out, along the bottom of the tile.
    const fl = storeFill(b);
    if (fl.in != null || fl.out != null) {
      const [px, py] = at(b.x, b.y), bh = Math.max(2, ts * 0.08), y0 = py + ts - bh - 1;
      const bar = (x0, w, f, c) => { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x0, y0, w, bh); if (f > 0) { ctx.fillStyle = c; ctx.fillRect(x0, y0, Math.max(1, w * f), bh); } };
      if (fl.in != null && fl.out != null) { const w = (ts - 6) / 2; bar(px + 2, w, fl.in, '#6eaaf0'); bar(px + 4 + w, w, fl.out, '#f0a040'); }
      else bar(px + 2, ts - 4, fl.in ?? fl.out, fl.in != null ? '#6eaaf0' : '#f0a040');
    }
    // Goods sitting in a farm building's store, waiting to be taken or carried on.
    const [k] = Object.keys(b.out || {}).filter(k => b.out[k] > 0);
    if (k && !d.bin) { const sup = D.buildings.supplies[k], icon = sup?.icon || D.sprites.consumables?.[k];
      if (icon) sprite(icon, sup?.color || '#f0d070', b.x + 0.45, b.y + 0.45, ts * 0.5, '*'); }
  }
  if (bv) {
    const box = (x, y, color, w = 2) => { const [px, py] = at(x, y); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.strokeRect(px + 1.5, py + 1.5, ts - 3, ts - 3); };
    const fill = (x, y, color) => { const [px, py] = at(x, y); ctx.fillStyle = color; ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4); };
    // What the building in hand, picked or under the mouse reaches: green it helps,
    // blue it picks or takes from, orange it puts into.
    const rc = bv.reach;
    if (rc) {
      for (const [x, y] of rc.help || []) { fill(x, y, 'rgba(159,220,138,.3)'); box(x, y, '#9fdc8a', 1.5); }
      for (const [x, y] of rc.pick || []) { fill(x, y, 'rgba(110,170,240,.3)'); box(x, y, '#6eaaf0', 1.5); }
      for (const [x, y] of rc.from || []) { fill(x, y, 'rgba(110,170,240,.35)'); box(x, y, '#6eaaf0', 2.5); }
      for (const [x, y] of rc.to || []) { fill(x, y, 'rgba(240,160,64,.35)'); box(x, y, '#f0a040', 2.5); }
    }
    for (const n of bv.near) box(n.x, n.y, n.good ? '#9fdc8a' : '#ff8a7a');
    if (bv.pick) box(bv.pick.x, bv.pick.y, '#f0d070', 3);
    const g = bv.ghost;
    if (g) {
      ctx.globalAlpha = g.ok ? 0.85 : 0.45;
      sprite(g.sprite, g.color, g.x, g.y, ts, '?');
      ctx.globalAlpha = 1;
      box(g.x, g.y, g.ok ? '#9fdc8a' : '#ff8a7a', 3);
      if (g.label) label(g.label, (g.x + 0.5) * ts - ox, (g.y - 0.45) * ts - oy, false);
    }
  }
  // Fish you've mounted hang over your cottage door.
  const home = D.town.places.find(p => p.id === 'home');
  (t.trophies || []).forEach((c, i) => sprite(c.icon || D.fishing.fishIcon, c.color, home.x + (i % 3) * 0.68, home.y - 0.5 - Math.floor(i / 3) * 0.5, ts * 0.55, '>'));
  if (t.fishing) {
    const f = t.fishing, [bx, by] = at(f.x, f.y), dip = f.bite ? Math.min(1, (now - f.bite) / 150) : 0;
    const cx = bx + ts / 2, cy = by + ts / 2 + Math.sin(now / 450) * ts * 0.05 + dip * ts * 0.12, r = Math.max(2, ts * 0.11);
    const [px, py] = at(t.p.x, t.p.y);
    ctx.strokeStyle = 'rgba(234,223,204,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px + ts * 0.7, py + ts * 0.25); ctx.quadraticCurveTo((px + cx) / 2, Math.min(py, cy) - ts * 0.4, cx, cy); ctx.stroke();
    if (dip) { ctx.strokeStyle = 'rgba(190,225,255,.6)'; ctx.beginPath(); ctx.arc(cx, cy, r * (1.6 + dip), 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#eadfcc'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#d04a3a'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.fill();
  }
  // Tobin's gadgets, where they work (faint if switched off).
  for (const g of t.gadgets || []) { if (g.dim) ctx.globalAlpha = 0.4; sprite(g.icon, g.color, g.x, g.y, ts * 0.6, '*'); ctx.globalAlpha = 1; }
  for (const f of t.folk) sprite(f.sprite, f.color, f.x + 0.1, f.y + 0.1, ts * 0.8, 'p');
  for (const k of t.marks || []) marker(ctx, k.m, k.x * ts - ox, k.y * ts - oy, ts);
  sprite(playerCell(), '#4fe3c1', t.p.x + 0.08, t.p.y + 0.08, ts * 0.84, '@');
  if (t.say) bubble(ctx, t.say, (t.say.x + 0.5) * ts - ox, t.say.y * ts - oy, W);
  const fading = !!t.fading && fadeIn(ctx, t, ts, ox, oy, now);
  return drawWipe(ctx, W, H, ts, t.p.x * ts - ox + ts / 2, t.p.y * ts - oy + ts / 2, now) || fading || !!t.fishing;
}

// A room you've walked into (js/rooms.js): plank floor, walls, the door,
// furniture, museum cases with what's in them, folk and you. Furniture Tobin
// hasn't built yet is drawn faint.
function renderRoom(cv, t, now) {
  const ctx = cv.getContext('2d'), S = D.sprites;
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const ts = Math.max(16, Math.min(64, Math.floor(Math.min(W / t.w, H / t.h))));
  const fitX = t.w * ts <= W, fitY = t.h * ts <= H;
  const ox = fitX ? (t.w * ts - W) / 2 : Math.max(0, Math.min(t.w * ts - W, t.p.x * ts + ts / 2 - W / 2));
  const oy = fitY ? (t.h * ts - H) / 2 : Math.max(0, Math.min(t.h * ts - H, t.p.y * ts + ts / 2 - H / 2));
  Object.assign(view, { ts, ox, oy });
  ctx.fillStyle = '#0b0908'; ctx.fillRect(0, 0, W, H);
  const at = (x, y) => [x * ts - ox, y * ts - oy];
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    const ch = t.rows[y][x], [px, py] = at(x, y);
    if (ch === '.') {
      ctx.fillStyle = (y + (x >> 2)) % 2 ? '#3d2c1f' : '#402f21'; ctx.fillRect(px, py, ts, ts);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px, py + ts - 1, ts, 1); // the gaps between planks
      if ((x + y * 3) % 5 === 0) ctx.fillRect(px, py, 1, ts);
    } else if (ch === 'D') {
      ctx.fillStyle = '#2a1f16'; ctx.fillRect(px, py, ts, ts);
      tileSprite(ctx, [3, 9], '#a07850', px, py, ts);
    } else {
      ctx.fillStyle = '#1c1510'; ctx.fillRect(px, py, ts, ts);
      tileSprite(ctx, S.wall, '#4a3a2c', px, py, ts);
    }
  }
  const sprite = (cell, color, x, y, n, ch = '?') => {
    const [px, py] = at(x, y);
    if (!sheet.img || !cell) { ctx.fillStyle = color; ctx.font = `bold ${Math.round(n * 0.6)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, px + n / 2, py + n / 2 + 1); return; }
    const dark = tinted(cell, '#0b0908'), o = Math.max(1, Math.round(n / 24));
    for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) ctx.drawImage(dark, px + dx, py + dy, n, n);
    ctx.drawImage(tinted(cell, color), px, py, n, n);
  };
  const text = (str, cx, y, color = '#eadfcc', size = 0.28, base = 'top') => {
    ctx.font = `600 ${Math.max(10, Math.round(ts * size))}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = base;
    const w = ctx.measureText(str).width + 6, hgt = Math.max(12, ts * (size + 0.08));
    ctx.fillStyle = 'rgba(11,9,8,.7)'; ctx.fillRect(cx - w / 2, base === 'top' ? y : y - hgt, w, hgt);
    ctx.fillStyle = color; ctx.fillText(str, cx, base === 'top' ? y + 1 : y - 1);
  };
  if (t.rug) { // the good rug, upstairs
    const [px, py] = at(t.rug.x, t.rug.y), w = t.rug.w * ts, h = t.rug.h * ts, b = Math.max(2, ts * 0.1);
    ctx.fillStyle = '#7a2a2a'; ctx.fillRect(px, py, w, h);
    ctx.strokeStyle = '#d0a050'; ctx.lineWidth = b; ctx.strokeRect(px + b * 1.5, py + b * 1.5, w - b * 3, h - b * 3);
    ctx.lineWidth = Math.max(1, b / 2); ctx.beginPath(); ctx.moveTo(px + w / 2, py + b * 3); ctx.lineTo(px + w - b * 4, py + h / 2); ctx.lineTo(px + w / 2, py + h - b * 3); ctx.lineTo(px + b * 4, py + h / 2); ctx.closePath(); ctx.stroke();
  }
  // Museum cases: a glass frame, and what's in it.
  for (const c of t.cases || []) {
    const [px, py] = at(c.x, c.y), [cell, color, glyph] = c.sprite;
    ctx.fillStyle = c.done ? '#2a2118' : 'rgba(0,0,0,.3)'; ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2);
    ctx.strokeStyle = c.done ? '#8a7450' : c.can ? '#7cc47a' : '#4a3c2c'; ctx.lineWidth = c.can ? 2 : 1;
    ctx.strokeRect(px + 1.5, py + 1.5, ts - 3, ts - 3);
    const k = 0.7, n = ts * k, off = (1 - k) / 2;
    if (c.done) sprite(cell, color, c.x + off, c.y + off, n, glyph || '?');
    else if (c.known) { ctx.globalAlpha = 0.28; sprite(cell, color, c.x + off, c.y + off, n, glyph || '?'); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = '#5a4a38'; ctx.font = `700 ${Math.round(ts * 0.4)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', px + ts / 2, py + ts / 2 + 1); }
    if (c.done) { ctx.fillStyle = 'rgba(200,230,255,.10)'; ctx.fillRect(px + 2, py + 2, ts * 0.35, ts * 0.2); } // a glint on the glass
  }
  for (const l of t.labels || []) {
    ctx.font = `600 ${Math.max(10, Math.round(ts * 0.26))}px system-ui, sans-serif`;
    text(l.text, at(l.x, 0)[0] + ctx.measureText(l.text).width / 2 + 3, l.below ? at(0, l.y)[1] + 1 : at(0, l.y + 1)[1] - 1, '#e0c080', 0.26, l.below ? 'top' : 'bottom');
  }
  // Furniture, and what's on it.
  for (const o of t.objs || []) {
    if (o.ghost) ctx.globalAlpha = 0.3;
    if (o.you) sprite(playerCell(), o.color, o.x + 0.1, o.y + 0.1, ts * 0.8, '@');
    else sprite(o.cell, o.color, o.x, o.y, ts, o.name[0]);
    ctx.globalAlpha = 1;
    // The loot bucket (and chest) heap up with what's in them.
    if (o.heap) for (let i = 0; i < Math.min(o.heap, 8); i++) {
      const g = D.sprites.gear, cells = Object.values(g), c = cells[(i * 7 + o.x) % cells.length];
      sprite(c, ['#c8c0b0', '#6a9ae0', '#f0d060', '#e0883a'][i % 4], o.x + 0.1 + (i % 4) * 0.2, o.y - 0.28 - Math.floor(i / 4) * 0.16, ts * 0.36);
    }
    if (o.potions) { const p = G.save?.potions || {}; let i = 0;
      for (const [id, n] of Object.entries(p)) for (let k = 0; k < Math.min(n, 4); k++, i++) sprite(S.consumables[id], id === 'mana' ? '#6a9ae0' : id === 'escape' ? '#d8c8a0' : '#e05050', o.x + 0.05 + (i % 6) * 0.15, o.y - 0.3 - Math.floor(i / 6) * 0.2, ts * 0.3); }
    if (o.stock) for (let i = 0; i < 3; i++) sprite(o.stock, o.stockColor, o.x + 0.08 + i * 0.28, o.y + 0.08, ts * 0.32);
    if (o.show) { const c = D.sprites.gear[o.show.base]; sprite(c, D.gear.rarity[o.show.rarity]?.color || '#eadfcc', o.x + 0.2, o.y + 0.15, ts * 0.6); }
    if (o.fire) { ctx.fillStyle = `rgba(255,140,40,${0.18 + 0.08 * Math.sin(now / 180)})`; const [fx, fy] = at(o.x, o.y); ctx.fillRect(fx - ts * 0.25, fy - ts * 0.25, ts * 1.5, ts * 1.5); }
    if (o.creel) for (let i = 0; i < Math.min(o.creel, 4); i++) sprite(D.fishing.fishIcon, '#f0c040', o.x - 0.1 + i * 0.25, o.y + 0.55, ts * 0.32);
    // Against the back wall, the name goes on the wall above; anywhere else, underneath.
    const [cx] = at(o.x + 0.5, 0), top = o.y === 1, [, by] = at(0, top ? o.y : o.y + 1);
    text(o.name, cx, top ? by - 1 : by + 1, o.ghost ? '#8a7c68' : '#eadfcc', 0.24, top ? 'bottom' : 'top');
  }
  // Fish on your trophy wall hang on the cottage's right-hand wall.
  if (t.room === 'home') (G.save?.fish?.wall || []).forEach((f, i) => { const c = D.fishing.catches[f.id]; if (c) sprite(c.icon || D.fishing.fishIcon, c.color, t.w - 0.85, 1.9 + i * 0.75, ts * 0.65); });
  for (const f of t.folk) sprite(f.sprite, f.color, f.x + 0.1, f.y + 0.1, ts * 0.8, 'p');
  for (const k of t.marks || []) marker(ctx, k.m, k.x * ts - ox, k.y * ts - oy, ts);
  sprite(playerCell(), '#4fe3c1', t.p.x + 0.08, t.p.y + 0.08, ts * 0.84, '@');
  if (t.say) bubble(ctx, t.say, (t.say.x + 0.5) * ts - ox, t.say.y * ts - oy, W);
  return drawWipe(ctx, W, H, ts, t.p.x * ts - ox + ts / 2, t.p.y * ts - oy + ts / 2, now) || (t.objs || []).some(o => o.fire);
}

// Screen wipes between town and dungeons, drawn over everything in screen
// tiles. 'in' uncovers the screen in a wave out from you; 'out' covers it,
// the far edges first and you last, then stays dark until the next wipe or
// clearWipe. kind 'diamond' is the usual one; 'checker' (Escape Scrolls)
// fills a checkerboard, one colour of squares and then the other.
const WIPE_MS = { in: 700, out: 650 };
let wipe = null;
export function startWipe(kind, dir, done = null) { wipe = { kind, dir, t0: null, done }; }
export function clearWipe() { wipe = null; }
export const wiping = () => !!wipe && !wipe.held;
function drawWipe(ctx, W, H, ts, cx, cy, now) {
  if (!wipe) return false;
  wipe.t0 ??= now;
  const k = Math.min(1, (now - wipe.t0) / WIPE_MS[wipe.dir]);
  if (wipe.dir === 'in' && k >= 1) { const d = wipe.done; wipe = null; d?.(); return false; }
  const n0x = Math.floor(-cx / ts) - 1, n1x = Math.ceil((W - cx) / ts) + 1, n0y = Math.floor(-cy / ts) - 1, n1y = Math.ceil((H - cy) / ts) + 1;
  const reach = Math.max(-n0x, n1x) + Math.max(-n0y, n1y) + FADE_EDGE;
  ctx.fillStyle = '#0b0908';
  ctx.beginPath();
  for (let y = n0y; y <= n1y; y++) for (let x = n0x; x <= n1x; x++) {
    let cover;
    if (wipe.kind === 'checker') {
      // Each half of the board fills in its own half of the time, with a little ripple from you.
      const half = (x + y) & 1, d = (Math.abs(x) + Math.abs(y)) / reach, t = Math.min(1, Math.max(0, (k * 2 - half - d * 0.4) / 0.6));
      cover = wipe.dir === 'out' ? t : 1 - t;
      if (cover <= 0) continue;
      const px = cx + x * ts, py = cy + y * ts, r = cover * ts / 2 + 0.5;
      ctx.rect(px - r, py - r, r * 2, r * 2);
      continue;
    }
    const d = Math.abs(x) + Math.abs(y);
    if (wipe.dir === 'in') { const front = (1 - (1 - k) ** 2) * reach; cover = (d - front + FADE_EDGE) / FADE_EDGE; }
    else { const front = (1 - k ** 2) * reach; cover = (d - front + FADE_EDGE) / FADE_EDGE; }
    cover = Math.min(1, Math.max(0, cover));
    if (!cover) continue;
    const px = cx + x * ts, py = cy + y * ts, r = cover * ts;
    ctx.moveTo(px, py - r); ctx.lineTo(px + r, py); ctx.lineTo(px, py + r); ctx.lineTo(px - r, py); ctx.closePath();
  }
  ctx.fill();
  if (wipe.dir === 'out' && k >= 1) {
    ctx.fillRect(0, 0, W, H); // fully covered: hold it dark
    if (!wipe.held) { wipe.held = true; const d = wipe.done; wipe.done = null; if (d) setTimeout(d, 0); }
    return false;
  }
  return true;
}

// Arriving in town: every tile starts under a dark diamond, and the diamonds
// shrink away in a wave that spreads out from where you're standing. True
// while it's still going.
const FADE_MS = 900, FADE_EDGE = 4;
function fadeIn(ctx, t, ts, ox, oy, now) {
  t.fadeAt ??= now;
  const k = (now - t.fadeAt) / FADE_MS;
  if (k >= 1) { t.fading = false; return false; }
  const reach = t.w + t.h + FADE_EDGE, front = (1 - (1 - k) ** 2) * reach; // eases out
  ctx.fillStyle = '#0b0908';
  ctx.beginPath();
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    const d = Math.abs(x - t.p.x) + Math.abs(y - t.p.y), cover = Math.min(1, Math.max(0, (d - front + FADE_EDGE) / FADE_EDGE));
    if (!cover) continue;
    const cx = x * ts - ox + ts / 2, cy = y * ts - oy + ts / 2, r = cover * ts;
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath();
  }
  ctx.fill();
  return true;
}

// The minimap, in its own little canvas in the top-left panel: what you've
// explored, landmarks you've seen, enemies in sight right now, and you.
export function drawMinimap(cv, r) {
  const m = r.map, c = innerWidth < 700 && m.w > 36 ? 2 : 3, w = m.w * c, h = m.h * c, dpr = window.devicePixelRatio || 1;
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; cv.style.width = `${w}px`; cv.style.height = `${h}px`; }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const [floor, wall] = m.forest ? ['#3d5532', '#1c2a16'] : m.style && STONE[m.style] && m.style !== 'earth' ? [STONE[m.style].edge[0], STONE[m.style].wall[1]] : ['#6a5a46', '#2c251d'];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const i = y * m.w + x;
    if (!r.seen[i]) continue;
    ctx.fillStyle = m.t[i] === WALL ? wall : m.t[i] === BUSH ? '#2f4a26' : m.t[i] === WATER ? (WATERS[m.look] || WATERS.sewer)[0] : floor;
    ctx.fillRect(x * c, y * c, c, c);
  }
  // Landmarks get a slightly bigger dot than one tile so they stand out.
  const dot = (x, y, color, k = 1.6) => { ctx.fillStyle = color; const s = c * k; ctx.fillRect(x * c + c / 2 - s / 2, y * c + c / 2 - s / 2, s, s); };
  const seen = p => p && r.seen[p.y * m.w + p.x];
  if (seen(r.stairs)) dot(r.stairs.x, r.stairs.y, '#e8c050', 2);
  if (r.portal) dot(r.portal.x, r.portal.y, '#b48cff', 2);
  if (seen(r.shrine)) dot(r.shrine.x, r.shrine.y, '#f0e6a0');
  if (seen(r.altar)) dot(r.altar.x, r.altar.y, '#a0d8f0');
  if (seen(r.fishSpot)) dot(r.fishSpot.x, r.fishSpot.y, '#a8e0f0');
  if (seen(r.npc)) dot(r.npc.x, r.npc.y, r.npc.color);
  if (seen(r.onpc)) dot(r.onpc.x, r.onpc.y, r.onpc.color);
  if (seen(r.chest)) dot(r.chest.x, r.chest.y, '#e0a83a');
  for (const it of r.items) if (it.dig) dot(it.x, it.y, '#e05a3a', 2);
  // A short version's ringleaders are on the map from the start.
  for (const l of r.arena?.leaders || []) if (!l.down) dot(l.m.x, l.m.y, D.arena.edges[l.edge].color, 3);
  for (const mo of r.monsters) if (!mo.lead && r.vis[mo.y * m.w + mo.x]) dot(mo.x, mo.y, mo.elite ? '#ffcf4a' : '#ff5a4a', mo.def.boss || mo.elite ? 2.2 : 1.4);
  for (const al of r.allies || []) if (!al.fly) dot(al.x, al.y, '#7ec850', 1.4);
  dot(r.p.x, r.p.y, '#4fe3c1', 2);
}

// Every direction the ability could go, like a sea mine's spikes, with the
// hovered one bright and its target marked.
function drawAim(ctx, { a, hover, at }, ts, ox, oy) {
  if (aimed(a)) { drawTargets(ctx, a, at, ts, ox, oy); return; }
  for (const d of DIRS) {
    const { tiles, target } = abilityPath(a, d), on = hover && hover[0] === d[0] && hover[1] === d[1];
    for (const [x, y] of tiles) {
      const hit = a.shape === 'pierce' ? !!monAt(x, y) : target && a.shape !== 'blink' && target.x === x && target.y === y;
      ctx.fillStyle = hit ? (on ? 'rgba(255,80,60,.55)' : 'rgba(255,80,60,.25)') : (on ? 'rgba(255,210,90,.45)' : 'rgba(255,210,90,.13)');
      ctx.fillRect(x * ts - ox + 2, y * ts - oy + 2, ts - 4, ts - 4);
      if (on) { ctx.strokeStyle = hit ? '#ff6a50' : '#ffd25a'; ctx.lineWidth = 2; ctx.strokeRect(x * ts - ox + 2, y * ts - oy + 2, ts - 4, ts - 4); ctx.lineWidth = 1; }
    }
  }
}

// An aimed ability: every enemy it could hit gets a faint box, and the picked
// one a bright box, the line the shot takes, and for a ball its blast.
function drawTargets(ctx, a, at, ts, ox, oy) {
  const p = G.run.p, box = (x, y, fill, line) => { ctx.fillStyle = fill; ctx.fillRect(x * ts - ox + 2, y * ts - oy + 2, ts - 4, ts - 4);
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.strokeRect(x * ts - ox + 2, y * ts - oy + 2, ts - 4, ts - 4); ctx.lineWidth = 1; } };
  for (const m of targetsFor(a)) box(m.x, m.y, m === at ? 'rgba(255,80,60,.5)' : 'rgba(255,80,60,.18)', m === at ? '#ff6a50' : 'rgba(255,106,80,.6)');
  if (!at) return;
  for (const [x, y] of shotLine(p.x, p.y, at.x, at.y)) box(x, y, 'rgba(255,210,90,.2)');
  if (a.shape === 'ball') {
    const k = a.radius;
    ctx.fillStyle = 'rgba(255,110,40,.25)';
    ctx.fillRect((at.x - k) * ts - ox, (at.y - k) * ts - oy, (2 * k + 1) * ts, (2 * k + 1) * ts);
  }
}

function drawFx(ctx, r, ts, ox, oy, W, H, now) {
  schedule(r.fx, now);
  r.fx = r.fx.filter(f => now - f.t0 < lifeOf(f));
  let hurt = 0;
  const tile = p => [p.x * ts - ox + ts / 2, p.y * ts - oy + ts / 2];
  for (const f of r.fx) {
    const age = now - f.t0;
    if (age < 0) continue;
    if (f.shot) { // a small sprite flying from attacker to target; arrows turn to face where they're going
      const k = age / flyMs(f), [x0, y0] = tile(f.from), [x1, y1] = tile(f.to), n = ts * (D.sprites.shotSizes?.[f.shot] || 0.45);
      const cell = D.sprites.shots[f.shot], color = D.sprites.shotColors[f.shot];
      ctx.save(); ctx.translate(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
      if (f.shot === 'arrow') ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 4);
      if (sheet.img) ctx.drawImage(tinted(cell, color), -n / 2, -n / 2, n, n);
      else { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, n / 4, 0, 7); ctx.fill(); }
      ctx.restore();
      continue;
    }
    if (f.lunge || f.slide || f.dying) continue; // drawn with the attacker / the monsters
    if (f.blast) { ringBlast(ctx, f, age / BLAST_MS, r.map.w, ts, ox, oy); continue; }
    if (f.ring != null) { // a ring spreading out to cover the area
      const k = age / RING_MS, [cx, cy] = tile(f.at);
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = Math.max(2, ts * 0.08);
      ctx.beginPath(); ctx.arc(cx, cy, ts * (0.3 + (f.ring + 0.5) * k), 0, 7); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
      continue;
    }
    if (f.beam) {
      const k = age / BEAM_MS, [x0, y0] = tile(f.from), [x1, y1] = tile(f.to);
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.beam; ctx.lineWidth = Math.max(3, ts * 0.18 * (1 - k));
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
      continue;
    }
    const at = f.who || r.p, cx = at.x * ts - ox + ts / 2, cy = at.y * ts - oy + ts / 2;
    if (f.flash && age < FLASH_MS) {
      const k = 1 - age / FLASH_MS;
      if (f.flash === 'hurt') {
        hurt = Math.max(hurt, k);
        ctx.strokeStyle = `rgba(255,50,40,${k})`; ctx.lineWidth = Math.max(3, ts * 0.12);
        const s = ts * 0.32;
        ctx.beginPath(); ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s); ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s); ctx.stroke();
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, ts * (0.4 + 0.2 * (1 - k)), 0, 7); ctx.stroke();
        ctx.lineWidth = 1;
      }
    }
    const p = age / FX_MS;
    ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    ctx.font = `bold ${Math.round(Math.max(14, ts * 0.42))}px system-ui, sans-serif`;
    ctx.lineWidth = 4; ctx.strokeStyle = '#000';
    const ty = cy - ts * 0.45 - p * ts * 0.9;
    ctx.strokeText(f.text, cx, ty); ctx.fillStyle = f.color; ctx.fillText(f.text, cx, ty);
    ctx.globalAlpha = 1; ctx.lineWidth = 1;
  }
  // A red edge around the screen when you take a hit.
  if (hurt) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${0.45 * hurt})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  return r.fx.length > 0;
}
