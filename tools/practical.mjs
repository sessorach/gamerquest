// Can every lesson at the Practical be done, and is there a cheap way round it? Tries everything you could do, turn by turn, on
// copies of the room. There's no luck in a lesson, so what this finds is what a player gets.
//
//   node tools/practical.mjs [class] [lesson]     SHOW=1 prints a way to do it, WAYS=1 writes it down for tests/unit/practical.mjs
//
// For each lesson: the fewest turns it can be done in, whether it can be done without each ability on the bar, or with none of
// them, and how often somebody pressing things at random gets there (out of 300).
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname;
const { D } = await import(R + 'js/data.js'); for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] ??= JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import(R + 'js/game.js'), pr = await import(R + 'js/practical.js'), sv = await import(R + 'js/save.js');
const { G } = g;

// Everything you could do from here: { step }, { wait }, { id, to or d }, { shot }.
export function choices(ban = []) {
  const r = G.run, out = [];
  for (const [dx, dy] of g.DIRS) { const x = r.p.x + dx, y = r.p.y + dy; if (g.monAt(x, y) ? !ban.includes('attack') : g.walkable(x, y)) out.push({ step: [dx, dy] }); }
  for (const a of G.stats.abilities) {
    if (!G.save.bar.includes(a.id) || ban.includes(a.id) || r.cds[a.id] > 0 || !g.affordable(a)) continue;
    if (g.aimed(a)) { for (const m of g.targetsFor(a)) out.push({ id: a.id, to: r.monsters.indexOf(m) }); }
    else if (g.needsDir(a)) for (const d of g.DIRS) out.push({ id: a.id, d });
    else out.push({ id: a.id });
  }
  if (!ban.includes('attack')) for (const m of g.bowTargets()) out.push({ shot: r.monsters.indexOf(m) });
  for (const id in r.pack) if (r.pack[id] > 0 && !ban.includes(id)) out.push({ drink: id });
  out.push({ wait: 1 });
  return out;
}
export function play(o) {
  const r = G.run, a = o.id && G.stats.abilities.find(a => a.id === o.id);
  return o.drink ? g.usePotion(o.drink) : o.wait ? g.wait() : o.step ? g.move(...o.step) : o.shot != null ? g.shootAt(r.monsters[o.shot]) : g.useAbility(a, o.to != null ? r.monsters[o.to] : o.d);
}
const SKIP = new Set(['map', 'dungeon', 'log', 'fx', 'did', 'beat', 'seen', 'vis', 'acts', 'last', 'using', 'kills', 'startEquip', 'home', 'questFloor', 'say', 'casts', 'potionsUsed', 'minHp', 'hist']);
const key = r => JSON.stringify(r, (k, v) => SKIP.has(k) || k === 'uid' || k === 'took' ? undefined : k === 'def' ? 0 : v) + G.save.beast + (r.arena.fog ? r.seen.join('') : '') + (r.hist ? JSON.stringify(r.hist.slice(-5)) : '');
const from = s => { G.run = pr.snap(s.run); G.run.sim = true; G.save.beast = s.beast; return G.run; };
export function solve(...how) { const run = G.run, beast = G.save.beast, out = search(...how); G.run = run; G.save.beast = beast; return out; }
// The shortest way to pass, or null if there isn't one ('gave up' past 'cap' positions).
function search(ban = [], cap = 60000, start = { run: G.run, beast: G.save.beast }) {
  const seen = new Set([key(start.run)]); let ring = [{ ...start, way: [] }], n = 0;
  while (ring.length) {
    const next = [];
    for (const s of ring) {
      from(s); const all = choices(ban);
      for (const o of all) {
        const r = from(s); if (!play(o)) continue;
        if (++n > cap) return { gaveUp: true, n };
        const way = [...s.way, o];
        if (r.arena.won) return { way, turns: r.arena.turns, n };
        if (r.over) continue;
        const k = key(r); if (seen.has(k)) continue; seen.add(k);
        next.push({ run: r, beast: G.save.beast, way });
      }
    }
    ring = next;
  }
  return { n };
}
let seed = 7; const roll = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
// How often pressing things at random does it. It never waits on purpose, and it always hits somebody it could.
export function fluke(times = 300) {
  const start = { run: G.run, beast: G.save.beast }; let won = 0;
  for (let i = 0; i < times; i++) {
    from(start);
    for (let k = 0; k < 40 && !G.run.over && !G.run.arena.won; k++) { const c = choices().slice(0, -1); if (!c.length || !play(c[roll(c.length)])) play({ wait: 1 }); }
    if (G.run.arena.won) won++;
  }
  G.run = start.run; G.save.beast = start.beast;
  return won / times;
}
export function open(cls, n) { G.save = sv.newSave(); pr.handBack(); G.save = sv.newSave(); pr.startLesson(cls, n); return G.run; }
export const picture = (r = G.run) => { const q = r.map.ring, rows = []; for (let y = q.y; y < q.y + q.h; y++) { let s = ''; for (let x = q.x; x < q.x + q.w; x++) { const m = r.monsters.find(m => m.x === x && m.y === y);
  s += r.p.x === x && r.p.y === y ? '@' : m ? m.tag || '?' : (r.allies || []).some(a => !a.fly && a.x === x && a.y === y) ? '+' : r.map.t[y * r.map.w + x] === 0 ? '#' : (r.corpses || []).some(c => c.x === x && c.y === y) ? '%' : r.arena.goal?.x === x && r.arena.goal?.y === y ? 'X' : '.'; } rows.push(s); } return rows; };
export const say = (o, r) => o.drink ? 'drink ' + o.drink : o.wait ? 'wait' : o.step ? (r.monsters.some(m => m.x === r.p.x + o.step[0] && m.y === r.p.y + o.step[1]) ? 'hit ' : 'step ') + o.step : o.shot != null ? 'shoot ' + r.monsters[o.shot].tag : o.id + (o.to != null ? ' at ' + (r.monsters[o.to].tag || '?') : o.d ? ' ' + o.d : '');
export function show(way) {
  const live = G.run; from({ run: live, beast: G.save.beast });
  const st = () => `  hp ${G.run.hp} mana ${Math.floor(G.run.mana)} guard ${G.run.ward}${G.run.coins != null ? ' coins ' + G.run.coins : ''} | ${G.run.monsters.map(m => `${m.tag || '?'}${m.hp}${m.root ? 'r' : ''}${m.stun ? 'z' : ''}${m.burn ? '*' : ''}`).join(' ')}`;
  console.log(picture().join('\n') + st());
  for (const o of way) { const t = say(o, G.run); play(o); console.log(`> ${t}\n${picture().join('\n')}${st()}`); }
  G.run = live;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv[2], one = process.argv[3], W = R + 'tests/lib/practical_ways.json', ways = {}; let bad = 0;
  for (const cls of Object.keys(D.practical.classes)) if (!only || only === 'all' || only === cls) D.practical.classes[cls].lessons.forEach((l, n) => {
    if (one != null && +one !== n + 1) return;
    open(cls, n); const best = solve(), without = l.bar.filter(a => solve([a]).way), bare = solve(l.bar).way, luck = fluke();
    const ok = best.way && (!bare || l.potions) && luck < 0.15; // (the Apothecary's first is about its potion) if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'BAD '} ${cls} ${n + 1} "${l.name}": ${best.way ? `${best.way.length} moves, ${l.turns} turns allowed` : best.gaveUp ? 'gave up' : "can't be done"}${bare ? ', needs no abilities' : ''}${without.length ? `, can skip ${without.join(', ')}` : ''}, by luck ${Math.round(100 * luck)}%`);
    if (best.way) ways[`${cls} ${n + 1}`] = best.way;
    if (process.env.SHOW && best.way) show(best.way);
  });
  if (process.env.WAYS) { const all = { ...(fs.existsSync(W) ? JSON.parse(fs.readFileSync(W)) : {}), ...ways }; fs.writeFileSync(W, `{\n${Object.keys(all).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(all[k])}`).join(',\n')}\n}\n`); }
  process.exitCode = bad ? 1 : 0;
}
