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
  return { w, h, t, rooms };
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
