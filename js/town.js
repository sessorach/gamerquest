// The town you walk around between runs, built from data/town.json. Places
// (buildings, the board, gates) and townsfolk block movement; walking into
// one is how you use it. No DOM here; ui.js opens what a place offers.
import { D } from './data.js';

export function makeTown(spawn) {
  const T = D.town, rows = T.map, h = rows.length, w = rows[0].length;
  const block = new Uint8Array(w * h), place = new Array(w * h).fill(null);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ('T#~'.includes(rows[y][x])) block[y * w + x] = 1;
  for (const p of T.places) for (let dy = 0; dy < p.h; dy++) for (let dx = 0; dx < p.w; dx++) {
    const i = (p.y + dy) * w + p.x + dx;
    place[i] = p; block[i] = 1;
  }
  for (const f of T.folk) block[f.y * w + f.x] = 1;
  const [sx, sy] = T.start;
  return { w, h, rows, block, place, folk: T.folk, p: spawn || { x: sx, y: sy }, msg: '' };
}

const inside = (t, x, y) => x >= 0 && y >= 0 && x < t.w && y < t.h;
export const townWalkable = (t, x, y) => inside(t, x, y) && !t.block[y * t.w + x];
export const placeAt = (t, x, y) => inside(t, x, y) ? t.place[y * t.w + x] : null;
export const folkAt = (t, x, y) => t.folk.find(f => f.x === x && f.y === y);

// Coming home from a dungeon, you arrive just inside its gate.
export function spawnFor(dungeonId) {
  const g = D.town.places.find(p => p.id === 'gate' && p.dungeon === dungeonId);
  if (!g) return null;
  return { x: g.x, y: g.y === 0 ? 1 : g.y - 1 };
}
