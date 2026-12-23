import { rint } from './rng.js';

export const WALL = 0, FLOOR = 1, BUSH = 2; // a bush: you can walk into it but not see past it
export const center = r => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) });

// Rooms joined by L-shaped corridors. Rooms are sorted left to right so the
// first (start) and last (stairs or boss) end up far apart.
export function makeFloor(w, h, want) {
  const t = new Uint8Array(w * h), rooms = [];
  for (let n = 0; rooms.length < want && n < 400; n++) {
    const rw = rint(4, 9), rh = rint(4, 7), x = rint(1, w - rw - 1), y = rint(1, h - rh - 1);
    if (rooms.some(r => x <= r.x + r.w && x + rw >= r.x && y <= r.y + r.h && y + rh >= r.y)) continue;
    rooms.push({ x, y, w: rw, h: rh });
  }
  rooms.sort((a, b) => a.x - b.x);
  for (const r of rooms)
    for (let y = r.y; y < r.y + r.h; y++)
      for (let x = r.x; x < r.x + r.w; x++) t[y * w + x] = FLOOR;

  const dig = (a, b) => {
    let { x, y } = a;
    const hx = () => { while (x !== b.x) { t[y * w + x] = FLOOR; x += Math.sign(b.x - x); } };
    const vy = () => { while (y !== b.y) { t[y * w + x] = FLOOR; y += Math.sign(b.y - y); } };
    if (Math.random() < 0.5) { hx(); vy(); } else { vy(); hx(); }
    t[y * w + x] = FLOOR;
  };
  for (let i = 1; i < rooms.length; i++) dig(center(rooms[i - 1]), center(rooms[i]));
  // One extra connection makes a loop, so not every floor is a single line.
  if (rooms.length > 3) dig(center(rooms[0]), center(rooms[rint(2, rooms.length - 1)]));
  return { w, h, t, rooms, start: center(rooms[0]), end: center(rooms[rooms.length - 1]) };
}

// The forest: mostly open ground, broken up so you can't see far. Small
// clusters of trees and lone trees, patches of bushes (walk through them,
// but you can't see past them), and one or two lines of trees across the
// map with gaps to get through. o: { clusters, lone, bushes, lines: [min, max] }.
// Start on the left, the end (stairs or boss) on the right. "rooms" here are
// vertical bands, so monsters spawn away from the start like they do underground.
export function makeForest(w, h, o = {}) {
  const { clusters = 28, lone = 16, bushes = 14, lines = [1, 2] } = o, B = 2;
  const inside = (x, y) => x >= B && y >= B && x < w - B && y < h - B;
  for (;;) {
    const t = new Uint8Array(w * h).fill(FLOOR);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!inside(x, y)) t[y * w + x] = WALL;
    const set = (x, y, v) => { if (inside(x, y)) t[y * w + x] = v; };
    // A wandering blob: a few steps of a random walk from (x, y).
    const blob = (x, y, steps, v) => { for (let i = 0; i < steps; i++) { set(x, y, v); if (Math.random() < 0.5) x += rint(-1, 1); else y += rint(-1, 1); } };
    // Tree lines run top to bottom (across your way from start to end), wobbling,
    // with two gaps. Spaced out so they split the map into stretches.
    const nl = rint(lines[0], lines[1]);
    for (let l = 0; l < nl; l++) {
      let x = Math.round(B + 8 + (w - 2 * B - 16) * (l + 0.5 + (Math.random() - 0.5) * 0.4) / nl);
      const gaps = Array.from({ length: 2 }, () => [rint(B, h - B - 4), rint(2, 3)]);
      for (let y = B; y < h - B; y++) {
        const was = x;
        if (Math.random() < 0.3) x += rint(-1, 1);
        if (gaps.some(([g, n]) => y >= g && y < g + n)) continue;
        set(x, y, WALL); set(was, y, WALL); // no diagonal slip-through where it shifts
        if (Math.random() < 0.4) set(x + 1, y, WALL);
      }
    }
    for (let n = 0; n < clusters; n++) blob(rint(B, w - B - 1), rint(B, h - B - 1), rint(4, 11), WALL);
    for (let n = 0; n < lone; n++) set(rint(B, w - B - 1), rint(B, h - B - 1), WALL);
    for (let n = 0; n < bushes; n++) {
      let x = rint(B, w - B - 1), y = rint(B, h - B - 1);
      for (let i = 0, k = rint(4, 10); i < k; i++) { if (t[y * w + x] === FLOOR) set(x, y, BUSH); if (Math.random() < 0.5) x += rint(-1, 1); else y += rint(-1, 1); }
    }
    const start = { x: B + 2, y: rint(B + 2, h - B - 3) }, end = { x: w - B - 3, y: rint(B + 2, h - B - 3) };
    for (const p of [start, end]) for (let y = p.y - 2; y <= p.y + 2; y++) for (let x = p.x - 2; x <= p.x + 2; x++) t[y * w + x] = FLOOR;
    // Anything cut off from the start becomes trees, so every open tile is reachable.
    const seen = new Uint8Array(w * h), q = [start.y * w + start.x];
    seen[q[0]] = 1;
    for (let i = 0; i < q.length; i++) {
      const x = q[i] % w, y = (q[i] / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (y + dy) * w + x + dx;
        if (t[j] !== WALL && !seen[j]) { seen[j] = 1; q.push(j); }
      }
    }
    if (!seen[end.y * w + end.x]) continue;
    for (let i = 0; i < t.length; i++) if (!seen[i]) t[i] = WALL;
    const bands = 6, bw = Math.floor((w - 2 * B) / bands);
    const rooms = Array.from({ length: bands }, (_, i) => ({ x: B + i * bw, y: B, w: bw, h: h - 2 * B }));
    return { w, h, t, rooms, start, end, forest: true };
  }
}

// Rays from the player to every tile on a square around them; a ray stops at
// the first wall, which is itself visible.
export function fov(m, px, py, R) {
  const vis = new Uint8Array(m.w * m.h);
  const cast = (tx, ty) => {
    let x = px, y = py, e;
    const dx = Math.abs(tx - px), dy = -Math.abs(ty - py), sx = px < tx ? 1 : -1, sy = py < ty ? 1 : -1;
    e = dx + dy;
    for (;;) {
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) return;
      if ((x - px) ** 2 + (y - py) ** 2 > R * R + R) return;
      vis[y * m.w + x] = 1;
      const tt = m.t[y * m.w + x];
      if (tt !== FLOOR && tt !== 3 && (x !== px || y !== py)) return; // trees and bushes block sight (not the one you're in); water doesn't
      if (x === tx && y === ty) return;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x += sx; }
      if (e2 <= dx) { e += dx; y += sy; }
    }
  };
  for (let i = -R; i <= R; i++) { cast(px + i, py - R); cast(px + i, py + R); cast(px - R, py + i); cast(px + R, py + i); }
  // A wall (or tree) next to floor you can see is lit too. Rays alone miss
  // some, mostly at room corners and along walls seen at a slant, which left
  // odd dark wall tiles in the middle of lit ones.
  const lit = [];
  for (let y = Math.max(0, py - R); y <= Math.min(m.h - 1, py + R); y++) for (let x = Math.max(0, px - R); x <= Math.min(m.w - 1, px + R); x++) {
    const i = y * m.w + x;
    if (!vis[i] || m.t[i] !== FLOOR) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < m.w && ny < m.h && m.t[ny * m.w + nx] === WALL) lit.push(ny * m.w + nx);
    }
  }
  for (const i of lit) vis[i] = 1;
  return vis;
}

// Caves: twisty tunnels a few tiles wide instead of rooms. A main tunnel
// wanders from the left edge to the right, with side passages (some dead-end
// in a small chamber, one loops back) and stalagmites dotted around the open
// bits. "rooms" are stretches of tunnel, so spawning works as it does in rooms.
// stal: the stalagmites, as tile indices (they're walls to everything else).
export function makeCaves(w, h, o = {}) {
  const { branches = [3, 5], stal = 0.08 } = o;
  const t = new Uint8Array(w * h), B = 2;
  const inside = (x, y) => x >= B && y >= B && x < w - B && y < h - B;
  // r 1 is a plus shape (tunnels about 2-3 wide as it moves), r 2 a 3x3 block, r 3 a small round chamber.
  const carve = (x, y, r) => {
    const lim = r === 1 ? 1 : r === 2 ? 2 : r * r + 1;
    const R = r === 1 ? 1 : r === 2 ? 1 : r;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++)
      if (dx * dx + dy * dy <= lim && inside(x + dx, y + dy)) t[(y + dy) * w + x + dx] = FLOOR;
  };
  // A worm: steps one tile at a time, its heading drifting, pulled toward a
  // target when it has one. Returns the tiles it passed through.
  const worm = (x, y, steps, target) => {
    let a = target ? Math.atan2(target.y - y, target.x - x) : Math.random() * 7, fx = x, fy = y;
    const path = [];
    for (let i = 0; i < steps; i++) {
      a += (Math.random() - 0.5) * 0.7;
      if (target) { const want = Math.atan2(target.y - fy, target.x - fx); a += Math.atan2(Math.sin(want - a), Math.cos(want - a)) * 0.2; }
      fx = Math.min(w - B - 2, Math.max(B + 1, fx + Math.cos(a))); fy = Math.min(h - B - 2, Math.max(B + 1, fy + Math.sin(a)));
      const px = Math.round(fx), py = Math.round(fy);
      carve(px, py, Math.random() < 0.3 ? 2 : 1);
      path.push({ x: px, y: py });
      if (target && Math.abs(px - target.x) <= 1 && Math.abs(py - target.y) <= 1) break;
    }
    return path;
  };
  const start = { x: B + 2, y: rint(B + 4, h - B - 5) }, end = { x: w - B - 3, y: rint(B + 4, h - B - 5) };
  // The main tunnel goes by way of a couple of points, so it snakes up and down.
  // Alternating high and low, so it snakes up and down the map.
  const flip = Math.random() < 0.5, nv = 3;
  const via = [start, ...Array.from({ length: nv }, (_, i) => ({ x: Math.round(B + (w - 2 * B) * (i + 1) / (nv + 1)), y: (i % 2 === 0) === flip ? rint(B + 3, (h >> 1) - 3) : rint((h >> 1) + 3, h - B - 4) })), end];
  let main = [];
  for (let i = 1; i < via.length; i++) main = main.concat(worm(via[i - 1].x, via[i - 1].y, 400, via[i]));
  carve(start.x, start.y, 2); carve(end.x, end.y, 2);
  // Wider spots along the way.
  for (let i = 0; i < 3; i++) { const p = main[rint(5, main.length - 6)]; carve(p.x, p.y, rint(2, 3)); }
  // Side passages: wander off and open into a small chamber; the last one
  // heads back to a later bit of the main tunnel to make a loop.
  const rooms = [], nb = rint(branches[0], branches[1]);
  for (let b = 0; b < nb; b++) {
    const k = rint(5, main.length - 6), from = main[k];
    const loop = b === nb - 1 && main.length > 40;
    const path = loop ? worm(from.x, from.y, 120, main[Math.min(main.length - 1, k + rint(20, 40))]) : worm(from.x, from.y, rint(10, 22));
    const tip = path[path.length - 1];
    if (tip && !loop) { carve(tip.x, tip.y, 2); rooms.push(box(path)); }
  }
  // Stretches of the main tunnel make the rest of the "rooms", the first one at the start.
  const n = 6, seg = Math.ceil(main.length / n);
  for (let i = n - 1; i >= 0; i--) { const part = main.slice(i * seg, (i + 1) * seg); if (part.length) rooms.unshift(box(part)); }
  // Stalagmites: only on a tile with open ground all round it, so none of
  // them can ever cut a passage off.
  const stalTiles = [];
  for (let y = B + 1; y < h - B - 1; y++) for (let x = B + 1; x < w - B - 1; x++) {
    if (Math.random() >= stal || Math.abs(x - start.x) + Math.abs(y - start.y) < 4 || Math.abs(x - end.x) + Math.abs(y - end.y) < 4) continue;
    let open = true;
    for (let dy = -1; dy <= 1 && open; dy++) for (let dx = -1; dx <= 1; dx++) if (t[(y + dy) * w + x + dx] !== FLOOR) { open = false; break; }
    if (open) { t[y * w + x] = WALL; stalTiles.push(y * w + x); }
  }
  return { w, h, t, rooms, start, end, cave: true, stal: stalTiles };

  function box(path) {
    const xs = path.map(p => p.x), ys = path.map(p => p.y);
    const x0 = Math.max(B, Math.min(...xs) - 2), y0 = Math.max(B, Math.min(...ys) - 2);
    return { x: x0, y: y0, w: Math.min(w - B, Math.max(...xs) + 3) - x0, h: Math.min(h - B, Math.max(...ys) + 3) - y0 };
  }
}

// ---- shapes of their own, one per zone ----
// WATER: you can't walk on it, but you can see and shoot across it (marsh pools,
// sewer channels, the void under the Hollow Gate's platforms).
export const WATER = 3;

// Shared ending: flood from the start; anything cut off becomes wall (water stays
// water, so pools still show). Fails (null) if the end isn't reachable.
// rooms: n vertical bands, so monsters spawn away from the start.
function finish(w, h, t, start, end, extra = {}, bands = 6, B = 2) {
  if (t[start.y * w + start.x] !== FLOOR) return null; // a wall went up where you'd come in: draw it again
  const seen = new Uint8Array(w * h), q = [start.y * w + start.x];
  seen[q[0]] = 1;
  for (let i = 0; i < q.length; i++) {
    const x = q[i] % w, y = (q[i] / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if ((t[j] === FLOOR || t[j] === BUSH) && !seen[j]) { seen[j] = 1; q.push(j); }
    }
  }
  if (!seen[end.y * w + end.x]) return null;
  // Over water or the void, a cut-off scrap of ground sinks instead of turning to wall.
  for (let i = 0; i < t.length; i++) if (!seen[i] && t[i] !== WATER && t[i] !== WALL) t[i] = extra.sink ? WATER : WALL;
  delete extra.sink;
  const bw = Math.floor((w - 2 * B) / bands);
  const rooms = Array.from({ length: bands }, (_, i) => ({ x: B + i * bw, y: B, w: bw, h: h - 2 * B }));
  return { w, h, t, rooms, start, end, ...extra };
}
const disc = (t, w, h, cx, cy, r, v, B = 2) => {
  for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++)
    if (x >= B && y >= B && x < w - B && y < h - B && (x - cx) ** 2 + (y - cy) ** 2 <= r * r) t[y * w + x] = v;
};
// A winding trail from a to b, 'width' tiles across (1 or 2).
const trail = (t, w, h, a, b, width = 1, v = FLOOR, wobble = 0.35) => {
  let x = a.x, y = a.y;
  for (let n = 0; n < 2000 && (x !== b.x || y !== b.y); n++) {
    if (Math.random() < wobble) { if (Math.random() < 0.5) y += Math.sign(rint(-1, 1)); else x += Math.sign(rint(-1, 1)); }
    else if (Math.abs(b.x - x) > Math.abs(b.y - y) ? true : Math.random() < 0.3) x += Math.sign(b.x - x);
    else y += Math.sign(b.y - y);
    x = Math.max(2, Math.min(w - 3, x)); y = Math.max(2, Math.min(h - 3, y));
    for (let dy = 0; dy < width; dy++) for (let dx = 0; dx < width; dx++) if (y + dy < h - 2 && x + dx < w - 2) t[(y + dy) * w + x + dx] = v;
  }
};

// Thornwick Grove: round glades walled in by old trees, joined by narrow trails.
// Some glades hold an ancient trunk, ringed by brambles; some a still pool.
export function makeGlades(w, h) {
  for (;;) {
    const t = new Uint8Array(w * h); // all trees
    const cols = Math.round(w / 9.2), glades = [];
    for (let c = 0; c < cols; c++) for (let k = 0, n = rint(1, 2); k < n; k++) {
      const r = rint(3, 5), cx = Math.round(4 + (w - 8) * (c + 0.5) / cols + rint(-2, 2)), cy = n === 1 ? rint(r + 3, h - r - 4) : k === 0 ? rint(r + 3, (h >> 1) - 1) : rint((h >> 1) + 1, h - r - 4);
      glades.push({ x: cx, y: cy, r, c });
      disc(t, w, h, cx, cy, r + Math.random() * 0.6, FLOOR);
    }
    glades.sort((a, b) => a.x - b.x);
    for (let i = 1; i < glades.length; i++) trail(t, w, h, glades[i - 1], glades[i], 1);
    for (let i = 0; i < 2; i++) { const a = glades[rint(0, glades.length - 3)], b = glades[Math.min(glades.length - 1, glades.indexOf(a) + rint(2, 3))]; trail(t, w, h, a, b, 1); }
    // The middle of a few glades: an old trunk with brambles round it, or a pool.
    for (const g of glades.slice(1, -1)) {
      const roll = Math.random();
      if (roll < 0.35 && g.r >= 4) { disc(t, w, h, g.x, g.y, 2.2, BUSH); disc(t, w, h, g.x, g.y, 1, WALL); }
      else if (roll < 0.6 && g.r >= 4) { disc(t, w, h, g.x + 1, g.y, 1.6, WATER); }
      else for (let i = 0; i < 4; i++) { const a = Math.random() * 7; const x = Math.round(g.x + Math.cos(a) * (g.r - 1)), y = Math.round(g.y + Math.sin(a) * (g.r - 1)); if (t[y * w + x] === FLOOR) t[y * w + x] = BUSH; }
    }
    const start = { x: glades[0].x, y: glades[0].y }, end = { x: glades.at(-1).x, y: glades.at(-1).y };
    for (const p of [start, end]) disc(t, w, h, p.x, p.y, 1.5, FLOOR);
    const out = finish(w, h, t, start, end, { forest: true, look: 'grove' });
    if (out) return out;
  }
}

// Mirewater Fen: islands of firm ground in black water, joined by narrow causeways.
// Reeds (bushes) grow at the water's edge.
export function makeMarsh(w, h) {
  for (;;) {
    const t = new Uint8Array(w * h).fill(WATER);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) t[y * w + x] = WALL;
    const isles = [];
    const n = rint(9, 12) + Math.max(0, Math.round((w - 46) / 4));
    for (let i = 0; i < n; i++) {
      const cx = Math.round(5 + (w - 10) * (i + 0.5) / n + rint(-1, 1)), cy = rint(5, h - 6);
      isles.push({ x: cx, y: cy });
      // A lumpy island: a few overlapping discs.
      for (let k = 0; k < 3; k++) disc(t, w, h, cx + rint(-2, 2), cy + rint(-2, 2), rint(2, 3) + Math.random(), FLOOR);
    }
    for (let i = 1; i < isles.length; i++) trail(t, w, h, isles[i - 1], isles[i], 1, FLOOR, 0.25);
    for (let i = 0; i < 2; i++) { const a = rint(0, n - 4); trail(t, w, h, isles[a], isles[a + rint(2, 3)], 1, FLOOR, 0.25); }
    // Reeds along the shore, and a few dead trees on the islands.
    for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
      const i = y * w + x; if (t[i] !== FLOOR) continue;
      const shore = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => t[(y + dy) * w + x + dx] === WATER);
      if (shore && Math.random() < 0.22) t[i] = BUSH;
      else if (!shore && Math.random() < 0.04) t[i] = WALL;
    }
    const start = { ...isles[0] }, end = { ...isles.at(-1) };
    for (const p of [start, end]) disc(t, w, h, p.x, p.y, 1.5, FLOOR);
    const out = finish(w, h, t, start, end, { forest: true, look: 'fen', sink: true });
    if (out) return out;
  }
}

// The Underways: long straight tunnels in a grid, some with a sewer channel down
// the middle that you cross on bridges, and small side cellars off them.
export function makeSewers(w, h) {
  for (;;) {
    const t = new Uint8Array(w * h);
    const set = (x, y, v) => { if (x >= 2 && y >= 2 && x < w - 2 && y < h - 2) t[y * w + x] = v; };
    const rowsY = [], colsX = [];
    for (let y = 5; y < h - 4; y += rint(6, 8)) rowsY.push(y);
    for (let x = 5; x < w - 4; x += rint(7, 10)) colsX.push(x);
    // Tunnels 3 wide; a channel tunnel is 5 wide with water in the middle row.
    for (const y of rowsY) {
      const wet = Math.random() < 0.5, x0 = rint(2, 6), x1 = w - rint(3, 7);
      for (let x = x0; x <= x1; x++) for (let d = wet ? -2 : -1; d <= (wet ? 2 : 1); d++) set(x, y + d, wet && d === 0 ? WATER : FLOOR);
      if (wet) for (const x of colsX) for (let d = -1; d <= 1; d++) set(x + d, y, FLOOR); // bridges where the cross tunnels meet it
    }
    for (const x of colsX) {
      if (Math.random() < 0.2) continue; // not every cross tunnel goes through
      const y0 = rint(2, rowsY[0]), y1 = rint(rowsY.at(-1), h - 3);
      for (let y = y0; y <= y1; y++) for (let d = -1; d <= 0; d++) if (t[y * w + x + d] !== WATER) set(x + d, y, FLOOR);
    }
    // Side cellars, hanging off the tunnels.
    for (let i = 0; i < 7; i++) {
      const y = pickOf(rowsY) + (Math.random() < 0.5 ? -4 : 3), x = rint(4, w - 10), rw = rint(3, 5), rh = 2;
      for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) set(xx, yy, FLOOR);
    }
    const sy = rowsY[0], ey = rowsY.at(-1);
    const start = { x: 4, y: sy }, end = { x: w - 6, y: ey };
    for (const p of [start, end]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) set(p.x + dx, p.y + dy, FLOOR);
    const out = finish(w, h, t, start, end, {});
    if (out) return out;
  }
}
const pickOf = a => a[rint(0, a.length - 1)];

// Ironhold Bastion: a fortress. Rings of wall with a gate in each (never lined up),
// barracks rooms along the outer yard, and the keep in the middle where the stairs are.
export function makeFortress(w, h) {
  for (;;) {
    const t = new Uint8Array(w * h);
    const fill = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 2 && y >= 2 && x < w - 2 && y < h - 2) t[y * w + x] = v; };
    const cx = w >> 1, cy = h >> 1;
    // Outer yard, inner yard, keep: each a floor ring inside the last one's wall.
    const rings = [[3, 3, w - 4, h - 4], [9, 8, w - 10, h - 9], [cx - 5, cy - 3, cx + 5, cy + 3]];
    fill(...rings[0], FLOOR);
    fill(rings[1][0] - 1, rings[1][1] - 1, rings[1][2] + 1, rings[1][3] + 1, WALL); fill(...rings[1], FLOOR);
    fill(rings[2][0] - 1, rings[2][1] - 1, rings[2][2] + 1, rings[2][3] + 1, WALL); fill(...rings[2], FLOOR);
    // Gates: the inner wall's on one side, the keep's on the opposite one.
    const side = rint(0, 3), gate = (r, s) => { const [x0, y0, x1, y1] = r, mx = rint(x0 + 2, x1 - 2), my = rint(y0 + 1, y1 - 1);
      if (s === 0) fill(mx, y0 - 1, mx + 1, y0 - 1, FLOOR); else if (s === 1) fill(x1 + 1, my, x1 + 1, my + 1, FLOOR);
      else if (s === 2) fill(mx, y1 + 1, mx + 1, y1 + 1, FLOOR); else fill(x0 - 1, my, x0 - 1, my + 1, FLOOR); };
    gate(rings[1], side); gate(rings[1], (side + 1) % 4); gate(rings[2], (side + 2) % 4);
    // Barracks: rooms built against the outer wall, doors onto the yard; pillars in the inner yard.
    // Outbuildings in the outer yard: small walled huts with a door, never blocking the yard.
    for (let i = 0; i < 4; i++) {
      const x = i < 2 ? rint(12, w - 18) : (i === 2 ? 4 : w - 8), y = i < 2 ? (i === 0 ? 3 : h - 6) : rint(10, h - 13);
      if (i < 2) { fill(x, y, x + 4, y + 1, WALL); fill(x + 2, i === 0 ? y + 1 : y, x + 2, i === 0 ? y + 1 : y, FLOOR); }
      else { fill(x, y, x + 2, y + 3, WALL); fill(i === 2 ? x + 2 : x, y + 1, i === 2 ? x + 2 : x, y + 2, FLOOR); fill(x + 1, y + 1, x + 1, y + 2, FLOOR); }
    }
    for (let x = rings[1][0] + 2; x < rings[1][2] - 1; x += 4) for (const y of [rings[1][1] + 1, rings[1][3] - 1]) if (t[y * w + x] === FLOOR) t[y * w + x] = WALL;
    const start = { x: 4, y: rint(5, h - 6) }, end = { x: cx, y: cy };
    const out = finish(w, h, t, start, end, {});
    if (!out) continue;
    // Rooms for spawning: the yards and keep, roughly, so foes fill the whole fort.
    out.rooms = [{ x: 3, y: 3, w: 8, h: h - 6 }, { x: 3, y: 3, w: w - 6, h: 4 }, { x: 3, y: h - 7, w: w - 6, h: 4 }, { x: w - 11, y: 3, w: 8, h: h - 6 },
      { x: rings[1][0], y: rings[1][1], w: rings[1][2] - rings[1][0], h: rings[1][3] - rings[1][1] }, { x: rings[2][0], y: rings[2][1], w: 11, h: 7 }];
    return out;
  }
}

// Galecrown Spire: one round floor of a tower. A ring corridor round the outside,
// a second ring inside it, spokes between them, and the stairs in the middle.
export function makeTower(w, h) {
  for (;;) {
    const t = new Uint8Array(w * h), cx = (w - 1) / 2, cy = (h - 1) / 2, R = Math.min(w, h) / 2 - 3;
    const ring = (r0, r1) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - cx) * 0.8, y - cy); if (d >= r0 && d <= r1) t[y * w + x] = FLOOR; } };
    ring(R - 2.2, R); ring(R * 0.55 - 1.6, R * 0.55); ring(0, R * 0.2);
    // Spokes: a few from the outer ring to the inner, fewer from the inner to the middle, offset.
    const spoke = (a, r0, r1) => { for (let r = r0; r <= r1; r += 0.5) { const x = Math.round(cx + Math.cos(a) * r / 0.8), y = Math.round(cy + Math.sin(a) * r); if (x >= 2 && y >= 2 && x < w - 2 && y < h - 2) { t[y * w + x] = FLOOR; t[y * w + x + 1] = FLOOR; } } };
    const a0 = Math.random() * 7;
    for (let i = 0; i < 4; i++) spoke(a0 + i * Math.PI / 2 + (Math.random() - 0.5) * 0.4, R * 0.55, R - 1);
    for (let i = 0; i < 2; i++) spoke(a0 + Math.PI / 4 + i * Math.PI + (Math.random() - 0.5) * 0.4, R * 0.2, R * 0.55);
    // Alcoves: small rooms off the outer ring, and wind-scoured pillars in it.
    for (let i = 0; i < 8; i++) { const a = Math.random() * 7, r = R * 0.75; disc(t, w, h, Math.round(cx + Math.cos(a) * r / 0.8), Math.round(cy + Math.sin(a) * r), 1.5, FLOOR); }
    const start = { x: Math.round(cx - (R - 1) / 0.8), y: Math.round(cy) }, end = { x: Math.round(cx), y: Math.round(cy) };
    for (let dy = -1; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) t[(start.y + dy) * w + start.x + dx] = FLOOR;
    const out = finish(w, h, t, start, end, {});
    if (out) return out;
  }
}

// The Hollow Gate: broken platforms hanging over nothing, joined by thin bridges.
export function makeVoid(w, h) {
  for (;;) {
    const t = new Uint8Array(w * h).fill(WATER);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) t[y * w + x] = WALL;
    const plats = [];
    for (let i = 0, n = rint(7, 8) + Math.max(0, Math.round((w - 50) / 7)); i < n; i++) {
      const pw = rint(4, 6), ph = rint(3, 5), x = Math.round(3 + (w - 6 - pw) * i / (n - 1)), y = i % 2 ? rint(3, (h >> 1) - ph) : rint((h >> 1) + 1, h - ph - 4);
      for (let yy = y; yy < y + ph; yy++) for (let xx = x; xx < x + pw; xx++) if (Math.random() < 0.93) t[yy * w + xx] = FLOOR;
      plats.push({ x: x + (pw >> 1), y: y + (ph >> 1) });
    }
    for (let i = 1; i < plats.length; i++) trail(t, w, h, plats[i - 1], plats[i], 1, FLOOR, 0);
    for (let i = 0; i < 3; i++) { const a = rint(0, plats.length - 3); trail(t, w, h, plats[a], plats[a + 2], 1, FLOOR, 0); }
    const start = { ...plats[0] }, end = { ...plats.at(-1) };
    const out = finish(w, h, t, start, end, { look: 'void', sink: true });
    if (out) return out;
  }
}
