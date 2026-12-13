// Tap-to-walk paths. Many routes are equally short on a grid with diagonals,
// so of those this picks the one that stays closest to the straight line
// from you to where you tapped, instead of whichever the search found first.
import { DIRS } from './game.js';

// ok(x, y): can be walked on. goals: tiles that end the walk. aim: the tapped
// tile, which the path hugs the line to. Returns the steps, not counting
// where you stand, or null if no goal can be reached.
export function straightPath(w, h, ok, from, goals, aim = goals[0]) {
  const idx = (x, y) => y * w + x, dist = new Int32Array(w * h).fill(-1), q = [];
  for (const [x, y] of goals) if (x >= 0 && y >= 0 && x < w && y < h && ok(x, y) && dist[idx(x, y)] < 0) { dist[idx(x, y)] = 0; q.push(idx(x, y)); }
  // Steps to the nearest goal from every tile, searched outward from the goals.
  // Stops once it reaches you: tiles further out than that can't be on the path.
  const start = idx(from[0], from[1]);
  for (let i = 0; i < q.length && dist[start] < 0; i++) {
    const x = q[i] % w, y = (q[i] / w) | 0, v = dist[q[i]] + 1;
    for (let k = 0; k < 8; k++) {
      const nx = x + DIRS[k][0], ny = y + DIRS[k][1], j = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || dist[j] >= 0 || !ok(nx, ny)) continue;
      dist[j] = v; q.push(j);
    }
  }
  if (dist[idx(from[0], from[1])] < 0) return null;
  // Walk downhill; of the steps that keep the path shortest, take the one nearest the line.
  const [ax, ay] = from, lx = aim[0] - ax, ly = aim[1] - ay, len = Math.hypot(lx, ly) || 1;
  const off = (x, y) => Math.abs((x - ax) * ly - (y - ay) * lx) / len;
  const path = [];
  let [x, y] = from;
  while (dist[idx(x, y)] > 0) {
    let best = null, bestScore = Infinity;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || dist[idx(nx, ny)] !== dist[idx(x, y)] - 1) continue;
      const score = off(nx, ny) * 100 + Math.hypot(aim[0] - nx, aim[1] - ny);
      if (score < bestScore) { bestScore = score; best = [nx, ny]; }
    }
    path.push(best); [x, y] = best;
  }
  return path;
}
