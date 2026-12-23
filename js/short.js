// Short versions, on the Showground's second tab (design/ARENA.md): a dungeon cut down to one packed floor. Three ringleaders have
// it between them, and each gives everything on the floor an edge for as long as they're up. Put all three down and you're done, so
// who goes first, and what you wake on the way, is the whole puzzle. Same terms as the acts: by hand, full Health, nothing to lose.
// The words and numbers are in data/arena.json ('shorts' and 'edges'). arena.js calls the hooks at the bottom.
import { D } from './data.js';
import { G, beginRun, newFloor, spawnMonster, spawnElite, placeAround, monAt, allyAt, walkable, cheb, distMap, emit, log, updateFov } from './game.js';
import { chance, pick, rint, weighted } from './rng.js';
import { arenaOf, triesOf, actDef, actLevel, tallLevel, cheer } from './arena.js';

const R = () => G.run, S = () => D.arena.short;
export const shortIds = () => Object.keys(D.arena.shorts);
export const isShort = id => id in D.arena.shorts;
// Is this ringleader's edge still on? (game.js asks when somebody gets hit, healed or woken up.)
export const edge = k => !!R()?.arena?.short && R().arena.leaders.some(l => l.edge === k && !l.down) && D.arena.edges[k];

export function startShort(id, { tall = false } = {}) {
  const s = G.save, a = actDef(id), dn = D.dungeons[a.dungeon], lvl = tall ? Math.max(actLevel(id), tallLevel(s)) : actLevel(id), last = dn.floors.at(-2);
  beginRun(a.dungeon, { ...dn, name: 'The Showground', tough: null, levels: [lvl, lvl], quick: S().quick, size: a.size || S().size, rooms: S().rooms, forest: { ...dn.forest, ...S().forest },
    floors: [{ monsters: 0, spawn: a.spawn || last.spawn, gold: 0, items: 0, style: a.style || last.style, map: a.map }] }, {
    hard: 0, modes: [], pack: {}, home: {}, freePots: 0, objective: null, questFloor: {}, once: {}, warn: [],
    arena: { id, lvl, tall, short: true, turns: 0, cheers: 0, clean: true, won: false, leaders: [], packs: {}, called: 0 },
  });
  const r = R(), sh = r.arena;
  newFloor();
  // You get to see the whole layout, and where the ringleaders are. The packs in between are the surprise.
  r.seen.fill(1);
  const d = distMap(), far = (x, y) => d[y * r.map.w + x], spots = [];
  for (let y = 1; y < r.map.h - 1; y++) for (let x = 1; x < r.map.w - 1; x++) if (walkable(x, y) && far(x, y) >= S().away && cheb({ x, y }, r.p) >= S().notice + 3) spots.push({ x, y });
  // Each one goes on the tile furthest from everything placed so far, out of a handful of tries, so the floor fills up evenly.
  const taken = [], place = tries => { let best = null, bd = -1; for (let i = 0; i < tries && spots.length; i++) { const t = pick(spots), k = Math.min(far(t.x, t.y), ...taken.map(o => cheb(o, t) * 1.5)); if (k > bd && !monAt(t.x, t.y)) { bd = k; best = t; } } if (best) taken.push(best); return best; };
  const kinds = r.dungeon.floors[0].spawn;
  a.edges.forEach((k, i) => {
    const t = place(60), e = D.arena.edges[k]; if (!t) return;
    const m = spawnElite(weighted(kinds), t.x, t.y, a.powers || 1, `${pick(D.elites.names.first)}${pick(D.elites.names.second)} the ${e.who}`, a.escort ?? S().escort);
    m.def = { ...m.def, hp: Math.round(m.def.hp * (a.leaderHp || S().leaderHp)) }; m.hp = m.def.hp; m.lead = k;
    sh.leaders.push({ edge: k, who: m.elite.name, m, down: false });
  });
  for (let i = 0; i < a.packs; i++) { const t = place(25); if (t) shortPack(t.x, t.y); }
  arenaOf(s).tries[id] = triesOf(s, id) + 1;
  log(`${tall ? 'The tall story: ' : ''}${a.name}.`, 'big'); log(`"${a.patter}"`);
  log(`Three ringleaders, all on your map. Beat them and you're done.`);
  updateFov();
}
// A pack: a few of one kind, with one or two of something else along.
function shortPack(x, y, awake = false) {
  const r = R(), a = actDef(r.arena.id), kinds = r.dungeon.floors[0].spawn, id = weighted(kinds), n = rint(...a.pack), pack = 1000 + ++r.arena.called;
  const lead = spawnMonster(id, x, y, pack), other = weighted(kinds), rest = [...placeAround(lead, id, Math.ceil((n - 1) / 2), pack), ...placeAround(lead, other, Math.floor((n - 1) / 2), pack)];
  if (awake) for (const m of [lead, ...rest]) { m.awake = true; m.summoned = true; }
  return lead;
}

// ---- the hooks (arena.js) ----

// Something's dead. The last of a pack gets a cheer, and so does a ringleader. The third ringleader ends it.
export function shortDown(m) {
  const r = R(), sh = r.arena, l = sh.leaders.find(o => o.m === m);
  if (l) {
    l.down = true;
    const left = sh.leaders.filter(o => !o.down);
    if (!left.length) { sh.won = true; log('That\'s all three. The crowd goes wild.', 'big'); return; }
    log(`${l.who} is down, so ${D.arena.edges[l.edge].off}. ${left.length} to go.`, 'big'); cheer(true);
    return;
  }
  if (m.pack && !m.summoned && !r.monsters.some(o => o.pack === m.pack)) { if (edge('miser')) log(`That's the whole pack, but nobody's cheering while the Miser's about.`, 'bad'); else cheer(true); }
}
// Once a turn, after the monsters have moved.
export function shortTick() {
  const r = R(), sh = r.arena, cook = edge('cook'), crier = edge('crier'); sh.turns++;
  if (cook) for (const m of r.monsters) if (m.awake && m.hp < m.def.hp && m.hp > 0) m.hp = Math.min(m.def.hp, m.hp + Math.max(1, Math.round(m.def.hp * cook.k)));
  if (crier && sh.turns % crier.k === 0 && r.monsters.length < 60) {
    const d = distMap(), out = []; for (let y = 1; y < r.map.h - 1; y++) for (let x = 1; x < r.map.w - 1; x++) { const k = d[y * r.map.w + x]; if (k >= 9 && k <= 16 && !r.vis[y * r.map.w + x] && walkable(x, y) && !monAt(x, y) && !allyAt(x, y)) out.push([x, y]); }
    if (out.length) { shortPack(...pick(out), true); log('The Crier shouts for more, and another pack comes running.', 'bad'); }
  }
}
// A pack's waking up, and the Lookout tells whoever's nearby.
export function shortWake(m) {
  const l = edge('lookout'); if (!l || R().arena.telling) return;
  R().arena.telling = true;
  const near = R().monsters.filter(o => !o.awake && cheb(o, m) <= l.k);
  if (near.length) { for (const o of near) o.awake = true; for (const o of near) for (const p of R().monsters) if (o.pack && p.pack === o.pack) p.awake = true; log('The Lookout whistles, and the next lot come too.', 'bad'); }
  R().arena.telling = false;
}
