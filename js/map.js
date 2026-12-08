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
      if (m.t[y * m.w + x] !== FLOOR && (x !== px || y !== py)) return; // trees and bushes block sight (not the one you're in)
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
