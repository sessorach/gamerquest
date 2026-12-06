import { rint } from './rng.js';

export const WALL = 0, FLOOR = 1;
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

// Open ground with clumps of trees, inside a thick wall of forest. Start on
// the left, the end (stairs or boss) on the right. "rooms" here are vertical
// bands, so monsters spawn away from the start like they do underground.
export function makeForest(w, h, clumps) {
  for (;;) {
    const t = new Uint8Array(w * h).fill(FLOOR), B = 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < B || y < B || x >= w - B || y >= h - B) t[y * w + x] = WALL;
    for (let n = 0; n < clumps; n++) {
      const cx = rint(B, w - B - 1), cy = rint(B, h - B - 1), rad = rint(1, 3);
      for (let y = cy - rad; y <= cy + rad; y++) for (let x = cx - rad; x <= cx + rad; x++)
        if (x >= 0 && y >= 0 && x < w && y < h && (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad + Math.random() * 2) t[y * w + x] = WALL;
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
        if (t[j] === FLOOR && !seen[j]) { seen[j] = 1; q.push(j); }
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
      if (m.t[y * m.w + x] === WALL) return;
      if (x === tx && y === ty) return;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x += sx; }
      if (e2 <= dx) { e += dx; y += sy; }
    }
  };
  for (let i = -R; i <= R; i++) { cast(px + i, py - R); cast(px + i, py + R); cast(px - R, py + i); cast(px + R, py + i); }
  return vis;
}
