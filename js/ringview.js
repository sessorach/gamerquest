// How the Showground's ring is drawn: the view of it, the sawdust and the fence, the crowd, marked tiles, and what the boss is
// about to do. Everything standing in the ring is drawn by render.js, like in a dungeon. The rules are in arena.js.
import { D } from './data.js';
import { tileSprite } from './render.js';

const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 97;
const HOT = '255,84,48', SOON = '255,190,70';

// The ring and its fence, as big as they'll go in the space under the boss's card (top: how tall that is).
export function ringView(r, W, H, top) {
  const g = r.map.ring, ts = Math.max(16, Math.min(76, Math.floor(Math.min(W / (g.w + 2), (H - top) / (g.h + 2)))));
  return { ts, ox: (g.x + g.w / 2) * ts - W / 2, oy: (g.y + g.h / 2) * ts - top - (H - top) / 2 };
}

// Townsfolk round the fence, thinning out towards the back. They jump about when you get a cheer.
const FOLK = ['miller', 'trader', 'fisher', 'brenna', 'wenna', 'aldric', 'smith', 'ilse', 'orrin', 'peg'].map(n => 'px:folk_' + n).concat('px:marla', 'px:agnes', 'px:pip', 'px:fenwick');
const SHIRTS = ['#8f7a58', '#7a6a80', '#6a8068', '#8a5f52', '#667a8c', '#94865a'];
const cheering = (r, now) => { const f = r.fx.find(f => f.crowd && f.t0 && now >= f.t0); return f ? { k: (now - f.t0) / 900, big: f.crowd > 1 } : null; };
// A lesson at the Practical (practical.js): slate, with the tiles chalked on and the walls hatched in.
function slate(ctx, r, ts, ox, oy, W, H) {
  const g = r.map.ring; ctx.fillStyle = '#171c1d'; ctx.fillRect(0, 0, W, H);
  for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) {
    const px = x * ts - ox, py = y * ts - oy, i = y * r.map.w + x;
    if (!r.seen[i]) continue;
    ctx.fillStyle = r.map.t[i] === 0 ? '#11191a' : (x + y) % 2 ? '#2b3638' : '#273133'; ctx.fillRect(px, py, ts, ts);
    if (r.map.t[i] === 0) { ctx.strokeStyle = 'rgba(244,239,224,.34)'; ctx.lineWidth = Math.max(1, ts * 0.035); ctx.beginPath();
      for (let k = 1; k < 4; k++) { ctx.moveTo(px + ts * k / 4, py + ts * 0.1); ctx.lineTo(px + ts * 0.1, py + ts * k / 4); ctx.moveTo(px + ts * 0.9, py + ts * k / 4); ctx.lineTo(px + ts * k / 4, py + ts * 0.9); } ctx.stroke(); }
    else if (!r.vis[i]) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(px, py, ts, ts); }
  }
  ctx.strokeStyle = 'rgba(244,239,224,.6)'; ctx.lineWidth = Math.max(2, ts * 0.05); ctx.strokeRect(g.x * ts - ox, g.y * ts - oy, g.w * ts, g.h * ts);
}
export function ringGround(ctx, r, ts, ox, oy, W, H, now) {
  if (r.arena.lesson) { slate(ctx, r, ts, ox, oy, W, H); return; }
  const g = r.map.ring, S = D.sprites, up = cheering(r, now), people = [];
  for (let y = Math.floor(oy / ts); y <= Math.ceil((oy + H) / ts); y++) for (let x = Math.floor(ox / ts); x <= Math.ceil((ox + W) / ts); x++) {
    const px = x * ts - ox, py = y * ts - oy, out = Math.max(g.x - x, x - (g.x + g.w - 1), g.y - y, y - (g.y + g.h - 1));
    if (out <= 0) { // sawdust
      ctx.fillStyle = (x + y) % 2 ? '#4b3f2c' : '#473b29'; ctx.fillRect(px, py, ts, ts);
      ctx.fillStyle = 'rgba(224,196,140,.16)';
      for (let i = 0; i < 3; i++) ctx.fillRect(px + (hash(x + i, y * 3) % 15) * ts / 16, py + (hash(y + i, x * 5) % 15) * ts / 16, Math.max(1, ts / 12), Math.max(1, ts / 24));
      continue;
    }
    ctx.fillStyle = '#1d2417'; ctx.fillRect(px, py, ts, ts);
    if (out === 1) tileSprite(ctx, S.fence, '#a07850', px, py, ts);
    else if (hash(x * 3 + 1, y * 5 + 2) % 10 < 8 - out) people.push([x, y, out, px, py]);
    else if (hash(x, y) % 4 === 0) tileSprite(ctx, S.grass, '#2e3b22', px, py, ts);
  }
  // The Forgemaster's vents: iron grates in the floor.
  if (r.arena.id === 'forgemaster') for (const v of ['a', 'b', 'c', 'd']) for (const t of r.map.spots[v]) {
    const px = t.x * ts - ox, py = t.y * ts - oy;
    ctx.fillStyle = '#241c16'; ctx.fillRect(px + 1, py + 1, ts - 2, ts - 2); ctx.fillStyle = '#6a5a48';
    for (let k = 0; k < 4; k++) ctx.fillRect(px + 2, py + ts * (0.14 + k * 0.23), ts - 4, Math.max(2, ts * 0.08));
  }
  for (const [x, y, out, px, py] of people) {
    const h = hash(x, y * 7), jump = up && (up.big || h % 3 === 0) ? Math.abs(Math.sin(up.k * Math.PI * 3 + h)) * ts * (up.big ? 0.28 : 0.18) * (1 - up.k) : 0;
    ctx.globalAlpha = out === 2 ? 0.85 : 0.6;
    tileSprite(ctx, FOLK[h % FOLK.length], SHIRTS[hash(y, x) % SHIRTS.length], px, py - jump, ts);
  }
  ctx.globalAlpha = 1;
}

// Marked tiles. Red and striped goes off after your next move; amber gives you one more than that.
export function ringMarks(ctx, r, ts, ox, oy) {
  const w = r.map.w, mid = p => [p.x * ts - ox + ts / 2, p.y * ts - oy + ts / 2];
  for (const k of [...r.warn].sort((a, b) => b.t - a.t)) {
    const hot = k.t <= 1, c = hot ? HOT : SOON;
    if (k.line) { // it's following you
      const [x0, y0] = mid(k.by), [x1, y1] = mid(k.stop ? { x: k.stop[0], y: k.stop[1] } : r.p), col = k.blocked ? 'rgba(190,186,176,.75)' : `rgba(${c},.95)`;
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, ts * 0.07); ctx.setLineDash(hot && !k.blocked ? [] : [ts * 0.22, ts * 0.16]);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(x1, y1, ts * (k.blocked ? 0.22 : 0.44), 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      continue;
    }
    const all = new Set(k.tiles);
    for (const i of k.tiles) {
      const x = i % w, y = Math.floor(i / w), px = x * ts - ox, py = y * ts - oy;
      ctx.fillStyle = `rgba(${c},${hot ? 0.3 : 0.2})`; ctx.fillRect(px, py, ts, ts);
      if (hot) {
        ctx.strokeStyle = `rgba(${c},.5)`; ctx.lineWidth = Math.max(1, ts / 18); ctx.beginPath();
        for (const [ax, ay, bx, by] of [[0, 1, 1, 0], [0, 0.5, 0.5, 0], [0.5, 1, 1, 0.5]]) { ctx.moveTo(px + ax * ts, py + ay * ts); ctx.lineTo(px + bx * ts, py + by * ts); }
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(${c},.95)`; ctx.lineWidth = Math.max(2, ts / 16); ctx.beginPath();
      if (!all.has(i - w)) { ctx.moveTo(px, py + 1); ctx.lineTo(px + ts, py + 1); }
      if (!all.has(i + w)) { ctx.moveTo(px, py + ts - 1); ctx.lineTo(px + ts, py + ts - 1); }
      if (!all.has(i - 1)) { ctx.moveTo(px + 1, py); ctx.lineTo(px + 1, py + ts); }
      if (!all.has(i + 1)) { ctx.moveTo(px + ts - 1, py); ctx.lineTo(px + ts - 1, py + ts); }
      ctx.stroke(); ctx.lineWidth = 1;
    }
  }
}

// A mark going off: every tile it covered flashes and fades.
export function ringBlast(ctx, f, k, w, ts, ox, oy) {
  ctx.globalAlpha = 0.75 * (1 - k); ctx.fillStyle = f.color;
  const in_ = ts * 0.5 * k * 0.3;
  for (const i of f.blast) ctx.fillRect((i % w) * ts - ox + in_, Math.floor(i / w) * ts - oy + in_, ts - 2 * in_, ts - 2 * in_);
  ctx.globalAlpha = 1;
}

// What the boss does next, over its head. (feet: how far its sprite sits up from its own tile, in tiles.)
export function ringNext(ctx, r, x, y, ts, ox, oy, W, top) {
  const n = r.arena.next, b = r.arena.boss, hid = !!r.arena.hoods; if (!n?.text || b.hp <= 0) return;
  ctx.font = `700 ${Math.max(12, Math.min(16, Math.round(ts * 0.34)))}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(n.text).width + 14, h = Math.max(20, ts * 0.52), size = b.size || 1;
  if (hid) { x = r.map.ring.x + (r.map.ring.w - 1) / 2; y = r.map.ring.y + size - 1; } // over the middle of the ring, so it doesn't give him away
  const cx = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, (x + 0.5) * ts - ox)), cy = Math.max(top + h / 2 + 2, (y + 1 - size) * ts - oy - h / 2 - 3);
  ctx.fillStyle = n.hot ? 'rgba(96,16,8,.95)' : b.open ? 'rgba(70,56,10,.95)' : 'rgba(16,12,9,.92)'; ctx.strokeStyle = n.hot ? `rgb(${HOT})` : b.open ? '#ffe680' : '#8a7a5a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 5); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = n.hot ? '#ffd0c0' : b.open ? '#ffe680' : '#eadfcc'; ctx.fillText(n.text, cx, cy + 1);
}
