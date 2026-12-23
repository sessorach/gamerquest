// The town you walk around between runs, built from data/town.json. Places
// (buildings, the board, gates) and townsfolk block movement; walking into
// one is how you use it. No DOM here; ui.js opens what a place offers.
import { D } from './data.js';
import { rowsFor } from './buildings.js';
import { residentsOf, applicant } from './settlers.js';
import { statueLine } from './gold.js';

// Who's in town: story characters turn up as soon as you take their quest,
// and wait there for you.
const done = (s, q) => s?.quests?.[q] === 'done';
// 'onlyAt' narrows it to some states of that quest (the Pyromancer turns up once you've done the job),
// and 'appears' brings someone to town once a quest is done. The Pilgrim turns up for that (the Bandit Captain),
// or once you've cleared 'appearsClear' (the Briarwood), or if you've finished the quest without meeting them.
// Someone with both turns up for either (the Pyromancer: the staff job, or once Greyvein's done).
const onlyMet = (f, s) => f.onlyAt ? f.onlyAt.includes(s?.quests?.[f.only]) : !!s?.quests?.[f.only];
// 'afterClear' keeps someone away until you've cleared that dungeon (the later class teachers).
// 'greet' stands someone somewhere else until you've taken a quest from them:
// Tobin waits beside the Guard Captain, where you hand in the Warren, then
// goes to his workshop.
const placed = (f, s) => f.greet && !s?.quests?.[f.greet.until] ? { ...f, x: f.greet.x, y: f.greet.y } : f;
const present = s => D.town.folk.map(f => placed(f, s)).filter(f => !f.room && (!f.needs || !!globalThis.GQ_UNLOCK_ALL || !!s?.upgrades?.includes(f.needs)) && (!f.afterClear || s?.clears?.[f.afterClear] > 0) && (f.appears && f.only ? done(s, f.appears) || onlyMet(f, s)
  : (!f.appears || done(s, f.appears) || s?.clears?.[f.appearsClear] > 0 || (f.appearsClear && gives(f).some(q => s?.quests?.[q]))) && (!f.only || onlyMet(f, s))));

// You've been to the bottom of everywhere.
export const lastDungeon = () => Object.keys(D.dungeons).at(-1);
export const allClear = s => s?.clears?.[lastDungeon()] > 0;

// What someone says next. They take turns through their lines, use their
// 'waiting' lines while their quest is underway, and swap to their 'after'
// lines once that quest is done.
export function nextLine(t, f, s) {
  const g = givesNow(f, s), wait = s?.quests?.[g || f.takes] === 'active' && (f.waitings?.[g] || f.waiting);
  const lines = f.after && done(s, f.after.quest) ? f.after.lines : wait || f.lines || [f.says];
  const k = f.id || `${f.x},${f.y}`, i = t.said[k] || 0;
  // The first time you talk to someone after the last dungeon, they've heard. After that it's one line among their others.
  if (f.gate && allClear(s) && !wait) {
    const seen = (s.seen ||= {}), key = 'gate_' + f.name; if (!seen[key]) { seen[key] = 1; return f.gate; }
    if (i % (lines.length + 1) === lines.length) { t.said[k] = i + 1; return f.gate; }
  }
  t.said[k] = i + 1;
  const st = !wait && i % 3 === 1 && statueLine(s, f.name); // every third time, what they make of your statue
  if (st) return st;
  return lines[i % lines.length];
}

// The gate on the road out stays shut until the Guard Captain gives you your first job.
export const gateShut = s => !!D.town.gate && !s?.quests?.[D.town.gate.opens];

// Who has something for you: '!' for a quest to pick up, '?' for one to hand
// in, and a grey ? ('waiting') while their quest is still underway.
// Someone can take one quest and give another (the Pyromancer takes the
// staff job, then gives Cinderdeep's): a hand-in comes first.
export function folkMark(f, s) {
  const q = s?.quests || {}, g = givesNow(f, s);
  if (takesNow(f, s)) return '?';
  if (g && !q[g]) return '!';
  return q[g] === 'active' || (!g && q[f.takes] === 'active') ? 'waiting' : '';
}
// Someone can give a chain of quests, one after another (Tobin: his workshop,
// then the job board). The one they're on is the first that isn't done; it
// waits until the quest before it is.
export const gives = f => [].concat(f.gives || []);
export function givesNow(f, s) {
  const has = id => { const c = D.quests[id]?.needs?.class; return !c || !!s?.unlocked?.includes(c); };
  const open = gives(f).filter(id => !done(s, id) && has(id)), id = (f.anyOrder && open.find(id => !s?.quests?.[id])) || open[0];
  const q = id && D.quests[id], after = q?.after;
  // A capstone trial waits for its lot's third level. (Ones for classes you haven't got are left out above. Old Wenna has several, in any order.)
  if (q?.needsUpgrade && !globalThis.GQ_UNLOCK_ALL && !s?.upgrades?.includes(q.needsUpgrade)) return null;
  return id && (!after || done(s, after)) ? id : null;
}
// Whose quest is waiting on them: the one they take, or the ones they gave.
export const takesNow = (f, s) => [f.takes, ...gives(f)].find(id => id && s?.quests?.[id] === 'ready') || null;
// Some places have to be built first (the job board, Tobin's workshop).
// Until then they show as an empty lot.
export const placeBuilt = (p, s) => p.afterClear ? (s?.clears?.[p.afterClear] || 0) > 0 || !!globalThis.GQ_UNLOCK_ALL : p.mayor ? !!s?.mayor || !!globalThis.GQ_UNLOCK_ALL : !p.needs || !!globalThis.GQ_UNLOCK_ALL || !!s?.upgrades?.includes(p.needs);
export function placeMark(p, s) {
  if (p.id === 'help' && !s?.readHelp) return '!';
  if (p.id === 'home' && !s?.name) return '!'; // until you've told the town your name
  if (p.id === 'statue' && !s?.seen?.statue) return '!'; // until you've been to look at it
  if (p.id === 'townhall' && (s?.mayor?.queue?.length || s?.mayor?.event)) return '!'; // business waiting
  if (p.id === 'museum' && globalThis.GQ_MUSEUM_READY?.(s)) return '?'; // something's ready to donate (set by ui.js)
  return '';
}

export function makeTown(spawn, s) {
  const T = D.town, rows = rowsFor(s), h = rows.length, w = rows[0].length, folk = present(s);
  const block = new Uint8Array(w * h), place = new Array(w * h).fill(null);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ('T#~w'.includes(rows[y][x])) block[y * w + x] = 1;
  for (const p of T.places) for (let dy = 0; dy < p.h; dy++) for (let dx = 0; dx < p.w; dx++) {
    const i = (p.y + dy) * w + p.x + dx;
    place[i] = p; block[i] = 1;
  }
  for (const p of T.places) if (p.sign) block[p.sign[1] * w + p.sign[0]] = 1; // the signposts by the roads out
  for (const f of folk) block[f.y * w + f.x] = 1;
  // Settlers you've let in stand near their spot and wander a little (see wander below).
  const free = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1 && !block[y * w + x] && '_,.'.includes(rows[y][x]);
  residentsOf(s).forEach((r, i) => {
    const a = applicant(r.id), T2 = D.settlers, [hx, hy] = T2.spots[i % T2.spots.length];
    let spot = null;
    for (let d = 0; d <= 3 && !spot; d++) for (let dy = -d; dy <= d && !spot; dy++) for (let dx = -d; dx <= d && !spot; dx++) if (free(hx + dx, hy + dy)) spot = [hx + dx, hy + dy];
    if (!a || !spot) return;
    const f = { id: 'settler:' + a.id, name: a.name, sprite: a.sprite, color: a.color, x: spot[0], y: spot[1], home: spot, wander: true,
      lines: r.lie && r.found ? [T2.foundLine, ...a.lines] : a.lines };
    folk.push(f); block[f.y * w + f.x] = 1;
  });
  const g = T.gate, gate = g && gateShut(s) ? g : null;
  if (gate) block[g.y * w + g.x] = 1;
  // Buildings you've put up (js/buildings.js) stand on the grass and block it too.
  const buildings = s?.buildings || [], bld = new Array(w * h).fill(null);
  for (const b of buildings) { block[b.y * w + b.x] = 1; bld[b.y * w + b.x] = b; }
  const [sx, sy] = T.start;
  // The tree line just above the first field row: where build mode's view starts.
  const fieldTop = Math.max(0, D.town.map.findIndex(r => /^T[.\d]/.test(r)) - 1);
  // Fields that aren't open yet, with the middle of each, for a label saying what opens it.
  const locked = [];
  for (const d of '123456789') {
    const tiles = []; D.town.map.forEach((r, y) => [...r].forEach((c, x) => c === d && tiles.push([x, y])));
    if (!tiles.length || s?.upgrades?.includes('deed' + d)) continue;
    const u = D.town.carpenter.upgrades['deed' + d];
    const [mx, my] = [tiles.reduce((a, [x]) => a + x, 0) / tiles.length, tiles.reduce((a, [, y]) => a + y, 0) / tiles.length];
    locked.push({ x: mx + 0.5, y: my, name: u ? `${u.name}: see Tobin` : 'Not open yet' });
  }
  return { w, h, rows, block, place, bld, buildings, folk, gate, fieldTop, locked, upgrades: s?.upgrades || [], p: spawn || { x: sx, y: sy }, msg: '', say: null, said: {} };
}

const inside = (t, x, y) => x >= 0 && y >= 0 && x < t.w && y < t.h;
export const townWalkable = (t, x, y) => inside(t, x, y) && !t.block[y * t.w + x];
export const placeAt = (t, x, y) => inside(t, x, y) ? t.place[y * t.w + x] : null;
export const buildingAt = (t, x, y) => inside(t, x, y) ? t.bld[y * t.w + x] : null;
// Settlers take a step now and then as you walk about, staying near home.
export function wander(t, rnd = Math.random) {
  const R = D.settlers?.roam || 3;
  for (const f of t.folk) {
    if (!f.wander || rnd() > 0.35) continue;
    const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)], x = f.x + dx, y = f.y + dy;
    if (Math.abs(x - f.home[0]) > R || Math.abs(y - f.home[1]) > R) continue;
    if (t.block[y * t.w + x] || !'_,.'.includes(t.rows[y]?.[x]) || (t.p.x === x && t.p.y === y)) continue;
    t.block[f.y * t.w + f.x] = 0; f.x = x; f.y = y; t.block[y * t.w + x] = 1;
  }
}
export const folkAt = (t, x, y) => t.folk.find(f => f.x === x && f.y === y);

// Coming home from a dungeon, you arrive in front of your cottage.
export function spawnFor() {
  const [x, y] = D.town.start;
  return { x, y };
}
