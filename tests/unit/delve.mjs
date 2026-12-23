// The Delve (js/delve.js): two floors to a level, the first floor's the Warren and the rest are floors of dungeons you can get into, a boss
// every fifth and a landing every tenth, the bucket, no supplies or quests, the ladder, picking a run back up, and the list of how deep each set of classes got.
import * as g from '../../js/game.js';
import * as dv from '../../js/delve.js';
import { D } from '../../js/data.js';
import { makeItem } from '../../js/gear.js';
import { autoPotion, autoChoice } from '../../js/auto.js';
import { markAway, tallyAway, awayLines } from '../../js/away.js';
import { character } from '../../tools/walls.mjs';
import { idleRun } from '../../tools/idlerun.mjs';
const ok = (c, n, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), { G } = g, order = Object.keys(D.dungeons);
const save = (lvl = 50, upTo = 'underways') => { const s = character('shield', upTo, lvl).s; s.gold = 0; return s; };
const start = s => { G.save = s; G.onEnd = () => {}; G.stats = g.computeStats(s); g.startRun('delve'); return G.run; };
const down = () => { const r = G.run; r.floor += 1; g.newFloor(); };
const past = () => { const r = G.run; r.stairs = { x: r.p.x, y: r.p.y }; r.items = []; r.altar = r.shrine = null; g.interact(); };

let s = save(), r = start(s); const srcs = [r.delve.src], bosses = [], lv = [];
for (let n = 1; n <= 40; n++) { if (n > 1) { down(); srcs.push(r.delve.src); } const bs = r.monsters.filter(m => m.def.boss); if (bs.length) bosses.push(n); const at = dv.levelAt(n); if (r.monsters.some(m => m.def.lvl < at || m.def.lvl > at + 3)) lv.push(n); }
ok(srcs[0] === 'warren', 'floor 1 is always the Goblin Warren'); ok(srcs.every((x, i) => x !== srcs[i - 1]), 'never the same dungeon twice running');
ok(new Set(srcs).size >= 5 && srcs.every(x => g.dungeonOpen(s, x)), 'and only dungeons you can get into', String(new Set(srcs).size)); ok(!lv.length, 'monsters are the level of the floor', lv.join()); ok([1, 2, 3, 40, 41].map(dv.levelAt).join() === '1,1,2,20,21', 'which goes up every other floor');
ok(bosses.join() === '5,10,15,20,25,30,35,40', 'a boss every fifth floor, and nowhere else', bosses.join()); ok(dv.delveOf(s).best === 40, 'it remembers how deep you got');
ok([5, 10, 15, 20, 25, 30, 35, 40].every(n => s.clears[srcs[n - 1]]), "a boss you haven't beaten yet stays out of it");
ok(dv.toughAt(1).join() === '1,1' && dv.toughAt(100).every((x, i) => x >= D.dungeons.gate.tough[i]) && dv.toughAt(140)[0] > dv.toughAt(120)[0] * 1.2, 'as tough as the Hollow Gate by level 100, and it keeps going');
// They're bigger than a dungeon's own, with more in them. A boss keeps its floor the size it was.
{ const look = i => { const s = save(60, 'gate'), r = start(s); r.floor = i; r.delve.plan = Array.from({ length: i }, () => ({ src: 'mine', i: 1 })); r.delve.plan.push({ src: 'bastion', i: i === 4 ? D.dungeons.bastion.floors.length - 1 : 1 }); g.newFloor(); return r; }, [w, h] = D.dungeons.bastion.size, a = look(1), b = look(4);
  ok(a.map.w > w * 1.2 && a.map.h > h * 1.2 && a.dungeon.floors[1].monsters > D.dungeons.bastion.floors[1].monsters * 1.3, 'a floor down there is bigger, and has more in it', `${a.map.w}x${a.map.h}`); ok(b.map.w === w && b.map.h === h && b.monsters.some(m => m.def.boss), "and a boss's is the size it always was"); }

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
s.delve.cleared = 40; ok(!dv.buildLadder(s), 'or without the supplies'); for (const k of Object.keys(D.buildings.supplies)) s.supplies[k] = 1000;
s.delve.cleared = 80; ok(dv.buildLadder(s) === 60 && s.supplies.timber === 1000 - D.delve.ladder[0].timber && s.gold === 1e6 - D.delve.ladder[0].gold, 'it costs supplies and gold'); dv.buildLadder(s); ok(!dv.buildLadder(s) && dv.startsOf(s).join() === '1,21,41,61,81', 'the first stretch goes to floor 60, then twenty at a time');
r = start(s); ok(dv.depthOf(r) === 81 && r.monsters.every(m => m.def.lvl >= 41), 'and you start from there'); s.delve.from = 101; ok(dv.depthOf(start(s)) === 1, 'but not from further than it goes');
ok(dv.ladderCost(260).gold > dv.ladderCost(220).gold && Number.isInteger(dv.ladderCost(300).voidshards), 'it keeps getting dearer');

// Every number there is stays a number a long way down, and a run picks up where it was.
s = save(100, 'gate'); s.delve = { best: 0, cleared: 200, ladder: 200, from: 201, runs: 0, log: [] }; r = start(s); down(); ok(r.monsters.every(m => m.def.hp > 0 && m.def.xp >= 1 && Number.isFinite(m.def.damage?.[1] ?? m.def.damage)), 'floor 202 still adds up');
const snap = JSON.parse(JSON.stringify(g.runSnapshot())), hp = r.monsters.map(m => m.def.hp).join(); g.resumeRun(snap); ok(dv.depthOf(G.run) === 202 && G.run.monsters.map(m => m.def.hp).join() === hp && G.run.dungeon.name === 'The Delve', 'closing the game and coming back changes nothing'); down(); ok(dv.depthOf(G.run) === 203, 'and it goes on from there');
// XP stops at a few levels over you.
const xpAt = (lvl, n) => { const s = save(lvl, 'gate'); s.delve = { best: 0, cleared: 200, ladder: 200, from: 1, runs: 0, log: [] }; const r = start(s); r.delve.plan = Array.from({ length: n - 1 }, () => ({ src: 'mine', i: 1 })); r.delve.plan.push({ src: 'warren', i: 1 }); r.floor = n - 1; g.newFloor(); return r.dungeon.xp * D.tuning.xpGrowth.monster ** (dv.levelAt(n) - 1); }; // what a kill's worth, give or take the monster
{ const s = save(40, 'gate'); s.delve = { best: 0, cleared: 200, ladder: 200, from: 1, runs: 0, log: [] }; const r = start(s); r.delve.plan = Array.from({ length: 121 }, () => ({ src: 'mine', i: 1 })); const pay = () => { r.floor = 119; g.newFloor(); return r.dungeon.xp; }, was = pay(); s.totalXp = g.xpFor(55); ok(pay() === was && dv.gearTo(s) === 55 + D.delve.overGear, "levels you gain on the way down don't make it pay more, but the gear keeps up"); }
ok(xpAt(40, 159) < xpAt(80, 159) / 3, 'a floor far past your level pays XP for one a little past it');
// The list: one line for each set of classes, whatever order they're in.
s = save(); for (const [cl, n] of [[['warrior', 'mage'], 12], [['mage', 'warrior'], 18], [['priest'], 15], [['warrior', 'mage'], 3]]) { s.active = cl; r = start(s); r.floor = n - 1; dv.noteRun(s, r); }
ok(s.delve.log.length === 2 && s.delve.log[0].floor === 18 && s.delve.log[0].runs === 3 && s.delve.log[1].floor === 15, 'the list keeps the best for each set of classes', JSON.stringify(s.delve.log));

// Gear goes up to ten levels over yours, which is what it's for, and stops there so one lucky trip can't get you past the next few walls. Not at level 100.
const best = lvl => { const s = save(lvl, 'gate'); s.delve = { best: 0, cleared: 400, ladder: 220, from: 221, runs: 0, log: [] }; const r = start(s); let top = 0;
  for (let i = 0; i < 12; i++) { down(); for (const x of [...r.items, ...r.monsters.flatMap(m => m.carry || [])]) if (x.gear) top = Math.max(top, x.gear.ilvl); } return top; };
{ const s = save(50); G.save = s; ok(dv.paidTo(s) === 50 + D.delve.over && dv.gearTo(s) === 50 + D.delve.overGear && D.delve.overGear > D.delve.over, 'gear keeps going up past where the XP stops'); const t = best(50), u = best(100); ok(t <= 50 + D.delve.overGear + 5, 'but not however deep you go', String(t)); ok(u === 0 || u > 110, 'and at level 100 it keeps up with the floor', String(u)); ok(dv.gearTo(save(100)) === Infinity, 'with no stopping it'); }

// The first time you get to a landing there's something waiting: a rare, and every fifty floors a unique. The boss before it only has the stairs behind it.
const landing = (n, cleared) => { const s = save(100, 'gate'); s.delve = { best: 0, cleared, ladder: 400, from: n - 9, runs: 0, log: [] }; const r = start(s); r.floor = 9; g.newFloor(); const boss = r.monsters.find(m => m.def.boss); r.monsters = [boss]; r.items = []; r.portal = r.stairs = null; boss.hp = 1;
  Object.assign(boss, { x: r.p.x + 1, y: r.p.y }); r.map.t[boss.y * r.map.w + boss.x] = r.map.t[r.p.y * r.map.w + r.p.x]; for (let i = 0; i < 80 && !r.stairs; i++) { r.hp = 9999; r.monsters = [boss]; boss.hp = Math.min(boss.hp, 1); Object.assign(boss, { x: r.p.x + 1, y: r.p.y }); r.map.t[boss.y * r.map.w + boss.x] = r.map.t[r.p.y * r.map.w + r.p.x]; g.move(1, 0); } if (!r.stairs) console.log('FAIL the test never beat', boss.def.name); return { r, near: r.items.filter(i => i.gear && Math.max(Math.abs(i.x - r.stairs.x), Math.abs(i.y - r.stairs.y)) <= 2), log: r.log?.map(l => l.text || l).join(' ') || '' }; };
{ const a = landing(70, 60), b = landing(250, 240), c = landing(250, 250), d = landing(65, 60), has = (o, q) => o.r.items.some(i => i.gear && (i.gear.rarity === q || i.gear.rarity === 'unique')); // a rare, or better if you're lucky
  ok(has(a, 'rare') && has(b, 'unique'), 'a rare the first time you get to a landing, and a unique at floor 250');
  ok(!d.r.portal && d.r.stairs && !d.r.delve.prizes && G.save.delve.cleared === 60 && a.r.portal, 'a boss between landings has the stairs behind it, and no way up'); ok(b.r.delve.prizes?.length === 1 && !c.r.delve.prizes, 'only the first time'); ok(has(c, 'rare'), 'and that deep, a boss always drops a rare');
  const e = a.r.delve.bosses?.[0]; ok(a.r.delve.bosses?.length === 1 && e[0] === 70 && /^The /.test(e[1]) && e[2] > 0, 'the end card gets each boss you beat', JSON.stringify(a.r.delve.bosses)); }
// Its bosses are more than a floor's worth of trouble.
{ const s = save(80, 'gate'); G.save = s; const as = delve => g.foeFor('patron', 80, { delve, dungeon: {} }), out = as(null), down = as({}), [hp, dmg] = D.delve.boss; ok(hp > 1 && dmg > 1 && Math.abs(down.hp / out.hp - hp) < 0.02 && Math.abs(down.damage[1] / out.damage[1] - dmg) < 0.02, 'a boss is tougher down here', `${down.hp} ${out.hp}`); ok(g.foeFor('rat', 80, { delve: {}, dungeon: {} }).hp === g.foeFor('rat', 80, { dungeon: {} }).hp, 'and nothing else is'); }

// What each build usually does, not only its best.
{ const s = save(); for (const f of [10, 20]) { const r = start(s); r.floor = f - 1; dv.noteRun(s, r); } ok(s.delve.log[0].floor === 20 && s.delve.log[0].sum === 30, 'the list keeps count of every trip'); s.delve.log[0] = { ...s.delve.log[0], sum: undefined }; const r = start(s); r.floor = 4; dv.noteRun(s, r); ok(s.delve.log[0].sum === 45, 'and an older list still adds up', String(s.delve.log[0].sum)); }

// XP goes by how deep you are, for bosses and elites as well. They skip the thinning of what drops, and used to skip the XP's half of it, so one boss paid for thirty floors.
{ const s = save(75, 'gate'); s.delve = { best: 0, cleared: 200, ladder: 200, from: 141, runs: 0, log: [] }; const kill = boss => { const r = start(s); if (boss) { r.floor = 9; g.newFloor(); } const m = r.monsters.find(m => boss ? m.def.boss : !m.def.elite); r.monsters = [m]; m.hp = 1; Object.assign(m, { x: r.p.x + 1, y: r.p.y }); r.map.t[m.y * r.map.w + m.x] = r.map.t[r.p.y * r.map.w + r.p.x]; const was = r.xp;
    for (let i = 0; i < 80 && r.monsters.includes(m); i++) { r.hp = 9999; g.move(1, 0); } return (r.xp - was) / m.def.xp / g.shareOf(m.def, r.dungeon) / r.dungeon.xp; }; const a = kill(false), b = kill(true); ok(a > 0 && b > 0 && b / a < 2 && b / a > 0.5, "a boss pays what it's worth next to anything else", `${a} ${b}`); }
ok(Object.keys(D.dungeons).every(id => D.delve.even[id] > 0), 'every dungeon has its XP evened out');

// Armor plate stops less down there than in the dungeon it's from.
{ const s = save(80, 'gate'), r = start(s); ok(Math.abs(g.foeFor('knight', 80, r).plate - D.monsters.knight.plate * D.delve.plate) < 1e-9 && g.foeFor('knight', 80, { dungeon: D.dungeons.bastion }).plate === D.monsters.knight.plate, 'plate is eased in the Delve, and nowhere else'); }

// The list says what stopped each build.
{ const s = save(), r = start(s); r.floor = 11; r.killer = 'A Fallen Knight'; g.endRun('death'); ok(s.delve.log[0].by === 'A Fallen Knight', 'the list has what got you'); const q = start(s); q.floor = 14; g.endRun('climb'); ok(s.delve.log[0].floor === 15 && !s.delve.log[0].by, "and nothing got you if you walked out"); }

// The bots that measure all this have the roads built, or they'd only ever be dealt the first six dungeons.
ok(Object.keys(D.dungeons).every(id => g.dungeonOpen(character('blaster', 'gate', 100, 0).s, id)), 'the bots can get to every dungeon');

// Closing the game mid-run and coming back leaves every monster as it was, in every dungeon. (Elites in the Deepvault used to come back with twice the Health.)
{ const odd = new Set(), look = () => G.run.monsters.map(m => [m.def.name, m.def.hp, m.def.damage?.join('-'), m.def.plate, m.def.xp].join()).join(';'); let elites = 0;
  for (const id of Object.keys(D.dungeons)) for (let i = 0; i < 12; i++) { const s = save(100, 'gate'); G.save = s; g.startRun(id); G.run.floor = i % (D.dungeons[id].floors.length - 1); g.newFloor(); elites += G.run.monsters.filter(m => m.elite).length; const was = look(); g.resumeRun(JSON.parse(JSON.stringify(g.runSnapshot()))); if (look() !== was) odd.add(id); }
  ok(!odd.size && elites > 5, 'coming back to a run leaves the monsters alone, elites as well', `${[...odd]} ${elites}`); }

// Idle can give it back to you: ten floors short of your deepest, once a trip, or on the stairs at each landing.
{ const go = (best, from, how) => { const s = save(80, 'gate'); s.delve = { v: 2, best, cleared: best, ladder: 100, from, runs: 1, log: [] }; const r = start(s); r.monsters = []; return n => { r.floor = n - from; return autoChoice({ delveStop: how }, null, {}, true).stop === 'yours'; }; };
  let at = go(140, 101, 'near'); ok(!at(129) && at(130), 'Idle stops ten floors short of the deepest you\'ve been'); ok(!at(130) && !at(131), 'the once, so starting it again carries on'); at = go(140, 101, 'near'); ok(at(133), 'or as soon as it can after that');
  at = go(110, 101, 'near'); ok(![101, 102, 105, 111].some(at), "and not at all when you start that close to it"); at = go(140, 101, 'off'); ok(!at(130), "nor when you haven't asked"); at = go(140, 101, 'near'); G.run.floor = 29; ok(!autoChoice({ delveStop: 'near' }, null, {}, false).stop, 'only Idle does it');
  at = go(140, 101, 'land'); const r = G.run; r.floor = 8; r.stairs = { x: r.p.x, y: r.p.y }; r.items = []; g.interact(); r.monsters = []; r.items = []; r.altar = r.shrine = r.npc = r.onpc = r.chest = r.fishSpot = null; r.seen.fill(1); r.stairs = { x: r.p.x, y: r.p.y }; r.portal = { x: r.p.x + 1, y: r.p.y }; ok(dv.depthOf(r) === 110 && at(110), 'or it stops on the stairs at a landing'); ok(!at(110), 'the once there, too'); }

// A save from when every floor was a level keeps its depth in levels, mid-run as well.
{ const { loadSave } = await import('../../js/save.js'), old = { ...save(80, 'gate'), delve: { best: 74, cleared: 70, ladder: 50, from: 51, runs: 3, log: [{ classes: ['mage'], floor: 74, from: 51, level: 80, runs: 2, sum: 140 }] } }, was = globalThis.localStorage;
  const load = o => { globalThis.localStorage = { getItem: () => JSON.stringify(o), setItem() {}, removeItem() {} }; const s = loadSave(1); globalThis.localStorage = was; return s; };
  const s = load(old), d = s.delve; ok(d.best === 148 && d.cleared === 140 && d.ladder === 100 && d.from === 101 && dv.startsOf(s).includes(101) && dv.levelAt(d.from) === 51, 'an older save starts from the same level it did', JSON.stringify(d));
  ok(d.log[0].floor === 148 && d.log[0].sum === 280, 'and its list still adds up'); ok(load(s).delve.best === 148, 'once'); const n = load({ ...old, run: { dungeonId: 'delve', floor: 9, delve: { from: 51, was: 74, plan: [], sent: [] }, items: [], bag: [] } }).run; ok(dv.depthOf(n) === 120 && dv.landingAt(120), 'a run on a boss floor comes back on one', String(dv.depthOf(n))); }
