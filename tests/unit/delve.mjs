// The Delve (js/delve.js): levels go by floor, the first floor's the Warren and the rest are floors of dungeons you can get into, a boss
// every tenth, the bucket, no supplies or quests, the ladder, picking a run back up, and the list of how deep each set of classes got.
import * as g from '../../js/game.js';
import * as dv from '../../js/delve.js';
import { D } from '../../js/data.js';
import { makeItem } from '../../js/gear.js';
import { autoPotion } from '../../js/auto.js';
import { markAway, tallyAway, awayLines } from '../../js/away.js';
import { character } from '../../tools/walls.mjs';
import { idleRun } from '../../tools/idlerun.mjs';
const ok = (c, n, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), { G } = g, order = Object.keys(D.dungeons);
const save = (lvl = 50, upTo = 'underways') => { const s = character('shield', upTo, lvl).s; s.gold = 0; return s; };
const start = s => { G.save = s; G.onEnd = () => {}; G.stats = g.computeStats(s); g.startRun('delve'); return G.run; };
const down = () => { const r = G.run; r.floor += 1; g.newFloor(); };
const past = () => { const r = G.run; r.stairs = { x: r.p.x, y: r.p.y }; r.items = []; r.altar = r.shrine = null; g.interact(); };

let s = save(), r = start(s); const srcs = [r.delve.src], bosses = [], lv = [];
for (let n = 1; n <= 40; n++) { if (n > 1) { down(); srcs.push(r.delve.src); } const bs = r.monsters.filter(m => m.def.boss); if (bs.length) bosses.push(n); if (r.monsters.some(m => m.def.lvl < n || m.def.lvl > n + 3)) lv.push(n); }
ok(srcs[0] === 'warren', 'floor 1 is always the Goblin Warren'); ok(srcs.every((x, i) => x !== srcs[i - 1]), 'never the same dungeon twice running');
ok(new Set(srcs).size >= 5 && srcs.every(x => g.dungeonOpen(s, x)), 'and only dungeons you can get into', String(new Set(srcs).size)); ok(!lv.length, 'monsters are the level of the floor', lv.join());
ok(bosses.join() === '10,20,30,40', 'a boss every tenth floor, and nowhere else', bosses.join()); ok(dv.delveOf(s).best === 40, 'it remembers how deep you got');
ok([10, 20, 30, 40].every(n => s.clears[srcs[n - 1]]), "a boss you haven't beaten yet stays out of it");
ok(dv.toughAt(1).join() === '1,1' && dv.toughAt(100).join() === D.dungeons.gate.tough.join() && dv.toughAt(140)[0] > dv.toughAt(120)[0] * 1.2, 'as tough as the Hollow Gate by floor 100, and it keeps going');

// The bucket: what you've found is safe at every landing, and a fall costs what you've found since.
s = save(); r = start(s); r.floor = 9; r.delve.plan.length = 0; g.newFloor(); const a = makeItem(9, 'rare', 0), b = makeItem(12, 'magic', 0), c = makeItem(11, 'normal', 0); r.bag = [a]; r.gold = 80; past();
ok(s.stash.some(i => i.uid === a.uid) && s.gold === 80 && !r.bag.length && !r.gold && dv.depthOf(r) === 11, 'past a landing, what you found is home');
r.bag = [b, c]; r.gold = 40; g.endRun('death');
ok(s.gold === 100 && s.stash.filter(i => [a, b, c].some(x => x.uid === i.uid)).length === 2, 'a fall after it keeps that, and the best find and half the gold from since', String(s.gold));
ok(s.delve.log[0].floor === 11 && r.deep.best && r.deep.floor === 11, "it goes on the list");
const away = markAway(s); tallyAway(away, r, 'death'); tallyAway(away, r, 'death'); ok(/2 runs of The Delve/.test(awayLines(s, away).title) && /as deep as floor 11/.test(awayLines(s, away).lines[0]), 'and Repeat sums it up by depth', awayLines(s, away).lines[0]);

// Nothing down there is about the town's jobs, and there are no supplies.
s = save(60); s.upgrades.push('tavern'); s.quests = { warren: 'active' }; s.bounties = [{ uid: 'x', dungeon: 'warren', kind: 'hunt', monster: 'goblin', count: 1, progress: 0, taken: true, name: 'Goblins' }]; const had = JSON.stringify(s.supplies || {});
({ r } = idleRun(s, 'delve', { potHp: '40' }, { until: x => x.floor >= 12 })); ok(r.floor >= 12, 'Idle goes down on its own', `floor ${r.floor + 1}`); r.over = false; g.endRun('climb');
ok(JSON.stringify(s.supplies || {}) === had && !r.supply && !r.ingred, 'no supplies'); ok(s.quests.warren === 'active' && s.bounties.find(x => x.uid === 'x')?.progress === 0 && !s.claims?.length, 'and no quests or jobs, even with the same boss');
ok(!s.clears.delve && s.lastRun.id === 'delve' && s.clock >= 12, 'coming home counts the floors, not a clear', `${s.clock}`);

// Save for the boss: the boss floors count as the bottom.
s = save(); s.potions.health = 1; r = start(s); r.hp = 1; r.monsters = []; const o = { potHp: '40', potSave: '1' }; r.pack.health = 1; ok(!autoPotion(o), "'Save for the boss' holds on to a potion on the way"); r.floor = 9; ok(autoPotion(o) === 'health', 'and drinks it on a boss floor');

// The ladder.
s = save(); s.supplies = {}; s.gold = 1e6; ok(!dv.buildLadder(s) && dv.startsOf(s).join() === '1', "no ladder to a landing you haven't reached");
s.delve.cleared = 20; ok(!dv.buildLadder(s), 'or without the supplies'); for (const k of Object.keys(D.buildings.supplies)) s.supplies[k] = 1000;
ok(dv.buildLadder(s) === 10 && s.supplies.timber === 1000 - D.delve.ladder[0].timber && s.gold === 1e6 - D.delve.ladder[0].gold, 'it costs supplies and gold'); dv.buildLadder(s); ok(!dv.buildLadder(s) && dv.startsOf(s).join() === '1,11,21', 'one stretch at a time');
r = start(s); ok(dv.depthOf(r) === 21 && r.monsters.every(m => m.def.lvl >= 21), 'and you start from there'); s.delve.from = 91; ok(dv.depthOf(start(s)) === 1, 'but not from further than it goes');
ok(dv.ladderCost(130).gold > dv.ladderCost(110).gold && Number.isInteger(dv.ladderCost(150).voidshards), 'it keeps getting dearer');

// Every number there is stays a number a long way down, and a run picks up where it was.
s = save(100, 'gate'); s.delve = { best: 0, cleared: 200, ladder: 200, from: 201, runs: 0, log: [] }; r = start(s); down(); ok(r.monsters.every(m => m.def.hp > 0 && m.def.xp >= 1 && Number.isFinite(m.def.damage?.[1] ?? m.def.damage)), 'floor 202 still adds up');
const snap = JSON.parse(JSON.stringify(g.runSnapshot())), hp = r.monsters.map(m => m.def.hp).join(); g.resumeRun(snap); ok(dv.depthOf(G.run) === 202 && G.run.monsters.map(m => m.def.hp).join() === hp && G.run.dungeon.name === 'The Delve', 'closing the game and coming back changes nothing'); down(); ok(dv.depthOf(G.run) === 203, 'and it goes on from there');
// XP stops at a few levels over you.
const xpAt = (lvl, n) => { const s = save(lvl, 'gate'); s.delve = { best: 0, cleared: 200, ladder: 200, from: 1, runs: 0, log: [] }; const r = start(s); r.delve.plan = Array.from({ length: n - 1 }, () => ({ src: 'mine', i: 1 })); r.delve.plan.push({ src: 'warren', i: 1 }); r.floor = n - 1; g.newFloor(); return r.dungeon.xp * r.dungeon.thin * D.tuning.xpGrowth.monster ** (n - 1); }; // what a kill's worth, give or take the monster
ok(xpAt(40, 80) < xpAt(80, 80) / 3, 'a floor far past your level pays XP for one a little past it');
// The list: one line for each set of classes, whatever order they're in.
s = save(); for (const [cl, n] of [[['warrior', 'mage'], 12], [['mage', 'warrior'], 18], [['priest'], 15], [['warrior', 'mage'], 3]]) { s.active = cl; r = start(s); r.floor = n - 1; dv.noteRun(s, r); }
ok(s.delve.log.length === 2 && s.delve.log[0].floor === 18 && s.delve.log[0].runs === 3 && s.delve.log[1].floor === 15, 'the list keeps the best for each set of classes', JSON.stringify(s.delve.log));
