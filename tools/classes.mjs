// Which classes go together? Every set of three goes down the Delve on Idle, each with a build worked out by trying a dozen or so and keeping the
// best, and how deep they get says what each class is worth and which pairs are more than the sum of their parts.
//
//   node tools/classes.mjs run <out file> [level 75] [part/parts, like 1/4]     adds a line to the file for each set, so it can be stopped and carried on.
//                                    About a quarter of an hour for all of them with 4 parts side by side. SETS='mage+priest+rogue;...' for a few. SET= as in walls.mjs
//   node tools/classes.mjs report <file> [older file to compare to]
//   node tools/classes.mjs again <file> [level 75] [ability]        the best builds in that file with this ability on the bar, played again as they were, for trying SET= on
//
// The bots don't pick gear for uniques, and Idle isn't as clever as a person, so a class that wants looking after (traps, Reprise) does better in good hands than it does here.
import fs from 'fs';
import { BUILDS, character, earned } from './walls.mjs';
import { idleRun } from './idlerun.mjs';
import * as g from '../js/game.js';
import { D } from '../js/data.js';
import { levelAt } from '../js/delve.js';
import { autoList, autoSort, BY_HAND } from '../js/auto.js';
const CLASSES = Object.keys(D.classes).filter(c => c !== 'adventurer'), [, , what, file, x3, x4] = process.argv;
const abs = Object.fromEntries(Object.entries(D.classes).flatMap(([c, k]) => k.abilities.map(a => [a.id, { ...a, cls: c }])));

// Three ways to fight, by what an attack goes by, and what gear and talents are worth to each (against 1 Health).
const near = a => ['melee', 'charge', 'around'].includes(a.shape) && a.power, bow = a => a.anim === 'arrow' || a.anim === 'spark', spell = a => !!a.damage || a.shape === 'corpse' || !!a.summon || !!a.spread, attack = a => near(a) || bow(a) || a.either || spell(a) && !a.army;
const STYLE = {
  blade: { hits: a => near(a) || a.either, weapon: ['maul', 'greataxe'], want: { maxHp: 1, armor: 4, damage: 9, crit: 90, dodge: 90, maxMana: 0.4, spell: 0.5, spellPct: 0 }, stat: { damage: 2.5, critPct: 1, crit: 2, dodge: 1.5, armor: 2.2, maxHp: 1.8, spell: 0.6, maxMana: 0.8 } },
  shield: { hits: a => near(a) || a.either, weapon: ['mace', 'shortsword', 'axe'], offhand: ['buckler'], want: { maxHp: 1, armor: 5, damage: 7, crit: 80, dodge: 100, maxMana: 0.4, spell: 1.5, spellPct: 0 }, stat: { damage: 2, crit: 1.6, dodge: 1.7, armor: 2.5, maxHp: 2, spell: 1, maxMana: 0.8 } },
  spell: { hits: a => spell(a) || a.either || a.anim === 'spark', weapon: ['staff'], want: { maxHp: 1, armor: 3, damage: 0, crit: 60, dodge: 80, maxMana: 0.8, spell: 7, spellPct: 60, manaOnKill: 8 }, stat: { spell: 2.6, spellPct: 2.6, echo: 2.2, crit: 1.5, dodge: 1.4, armor: 1.8, maxHp: 1.7, maxMana: 1.2 } },
  bow: { hits: a => bow(a) || a.trap || a.either, weapon: ['bow'], want: { maxHp: 1, armor: 4, damage: 9, crit: 90, dodge: 90, maxMana: 0.4, spell: 0.5, spellPct: 0 }, stat: { damage: 2.5, crit: 2, farPct: 2.4, dodge: 1.5, armor: 2.2, maxHp: 1.8, spell: 0.6, maxMana: 0.8 } },
};
const heals = a => ['bones', 'cutlosses', 'mortar', 'keystone', 'bumper', 'harvest', 'hiredhand', 'bribe', 'smoker', 'honey', 'swarm', 'royaljelly', 'lullaby', 'drinkingsong', 'treat', 'heel', 'stopclock', 'rewind'].includes(a.id) || a.heal || a.healPct || a.ward || a.regen || a.guardian || a.drain || a.brew || a.divine || a.pot || a.lockin || a.goosed || a.flock, GOOD = { healing: 1.6, killHeal: 1.6, healOnKill: 1.6, insight: 2, freshMind: 2, opportunist: 2, rhythm: 2, regrowth: 2, summonHp: 0.9, summonDmg: 1.2, callCd: 1, mapTiles: 1.6, highGround: 1.3, tabTurns: 1.5, goose: 2, busyPct: 1.3, hookMana: 2, landedHeal: 1.6, wallCap: 60, guardPct: 8, scare: 30, scareEvery: 1.2, critDmg: 40, rootedPct: 8, burningPct: 6, bees: 700, beeRange: 1, beast: 35, clock: -3, clockCd: 1.5, critCoin: 0.8, retainer: 1.5, halfPay: 4, scatter: 2, severance: 0.3, hivemind: 3, stingSoft: 8, doubleBill: 3, earworm: 0.5, louder: 25, songHeal: 30, softSongs: 1.5, beastHeal: 6, beastBack: 0.2, feral: 2, loyal: 6, packPct: 8, twoBeasts: 3, slowSoft: 5, slowPct: 6, perpetual: 0.6, headStart: 0.6, bigPct: 8, dazedPct: 3 };

let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)], shuffle = l => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// What a point of a talent is worth to a build: a lot if it's for something on the bar, nothing if it's for something that isn't.
const talentWorth = (t, bar, st) => Object.keys(t.per || {}).reduce((n, k) => { const [a, prop] = k.split('.'); return n + (prop ? (bar.includes(a) ? 2.1 : 0) : st.stat[k] ?? GOOD[k] ?? 0.9); }, 0);

// Quest abilities count once you're past the level of the dungeon their quest is in.
const mineBy = lvl => earned(d => D.dungeons[d].levels[1] <= lvl), can = lvl => { const q = mineBy(lvl); return a => (a.quest ? q.includes(a.id) : a.level <= lvl); };

// A build for these three classes: a way of fighting one of them has attacks for, something to stay alive with, a summon if there is one, one or two attacks that recharge
// next to one that doesn't, and whatever else.
function draw(classes, lvl) {
  const mine = Object.values(abs).filter(a => classes.includes(a.cls) && !BY_HAND.has(a.shape) && !a.toggle && can(lvl)(a)), ways = Object.keys(STYLE).filter(k => mine.some(a => a.damage || a.power ? STYLE[k].hits(a) : false)), way = pick(ways.length ? ways : ['blade', 'shield']), st = STYLE[way]; // nobody with an attack still has a weapon to swing
  const hits = shuffle(mine.filter(a => st.hits(a) && attack(a))), bar = [], put = a => { if (a && bar.length < 5 && !bar.includes(a.id)) bar.push(a.id); };
  put(hits.find(a => !a.cooldown && a.shape !== 'corpse')); const safe = shuffle(mine.filter(heals)); put(safe[0] || abs.bandage); if (rnd() < 0.55) put(safe[1]); const pets = mine.filter(a => a.summon); if (pets.length && rnd() < 0.6) put(shuffle(pets)[0]); put(hits.find(a => a.cooldown || a.radius)); if (rnd() < 0.7) put(abs.breath);
  for (const a of shuffle([...mine.filter(a => !attack(a) || st.hits(a)), abs.bandage, abs.breath])) put(a);
  const order = shuffle(classes); return { way, bar, order, split: pick([[18, 12, 3], [15, 15, 3], [18, 15, 0], [12, 12, 9]]) };
}
// One trip. How deep it got, in levels (the first floor of a level counts for half).
function trip(b, classes, lvl, n, tally) {
  const st = STYLE[b.way]; BUILDS.auto = { name: 'auto', classes, bar: b.bar, weapon: st.weapon, offhand: st.offhand, want: st.want, points: Object.fromEntries(b.order.map((c, i) => [c, b.split[i]])),
    talents: Object.fromEntries(classes.map(c => [c, D.talents.trees[c].tiers.flat().filter(t => !t.milestone).map(t => [talentWorth(t, b.bar, st), t.id]).sort((p, q) => q[0] - p[0]).map(p => p[1]).join(' ')])) };
  const at = Object.keys(D.dungeons).filter(d => D.dungeons[d].levels[0] <= lvl).at(-1), from = Math.max(0, lvl - 5) * D.delve.perLevel + 1, s = character('auto', at, lvl, n).s; s.qabilities = mineBy(lvl);
  // Auto's own order: heals, help, mana, attacks that recharge, and the one that's always ready last.
  const all = g.computeStats(s).abilities; s.autoAbilities = []; s.autoSeen = []; s.autoConds = {}; const mine = b.bar.map(id => all.find(a => a.id === id)).filter(Boolean); autoList(s, mine, all);
  if (process.env.CONDS !== '0') autoSort(s, mine, true); // the way anybody with a Tactics board would have it: area attacks first, for two or more
  s.unlocked = Object.keys(D.classes); s.delve = { v: 2, best: 0, cleared: 0, ladder: 9999, from, runs: 0, log: [] };
  b.auto = s.autoAbilities; const { r } = idleRun(s, 'delve', { potHp: '40', potMp: '20' }, { cap: 40000 }); if (tally) { tally.turns += r.turn; for (const [k, m] of Object.entries(r.did?.damage || {})) tally.did[k] = (tally.did[k] || 0) + m; tally.by[r.killer] = (tally.by[r.killer] || 0) + 1; }
  return levelAt(from + r.floor) - (r.floor % 2 ? 0 : 0.5);
}
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;

if (what === 'run') {
  const lvl = +x3 || 75, [part, parts] = (x4 || '1/1').split('/').map(Number), done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).set) : []);
  const all = process.env.SETS ? process.env.SETS.split(';') : CLASSES.flatMap((a, i) => CLASSES.slice(i + 1).flatMap((b, j) => CLASSES.slice(i + j + 2).map(c => [a, b, c].join('+'))));
  all.forEach((set, i) => {
    if (i % parts !== part - 1 || done.has(set)) return; seed = 7 + 1000 * i; const classes = set.split('+'), tries = [];
    for (let k = 0; k < +(process.env.TRIES || 14); k++) { const b = draw(classes, lvl); tries.push({ b, got: [trip(b, classes, lvl, k % 4)] }); }
    const best = () => tries.sort((p, q) => mean(q.got) - mean(p.got)); best(); for (const t of tries.slice(0, 4)) t.got.push(trip(t.b, classes, lvl, 1), trip(t.b, classes, lvl, 2)); best();
    // The one that did best was partly lucky, so it goes again and only that counts.
    const tally = { turns: 0, did: {}, by: {} }, won = tries[0].b, fresh = [0, 1, 2, 3].map(n => trip(won, classes, lvl, n + 4, tally)), sum = Object.values(tally.did).reduce((a, b) => a + b, 0) || 1;
    fs.appendFileSync(file, JSON.stringify({ set, deep: +mean(fresh).toFixed(2), got: fresh, way: won.way, bar: won.bar, order: won.order, split: won.split, auto: won.auto, turns: Math.round(tally.turns / 4), did: Object.fromEntries(Object.entries(tally.did).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => [k, Math.round(100 * n / sum)])), by: tally.by, second: tries[1].b.bar }) + '\n');
  });
} else if (what === 'again') {
  // The builds in a file that have this ability on the bar, played again just as they were: what a change to it does, without picking new builds.
  const lvl = +x3 || 75, rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => !x4 || r.bar.includes(x4)).slice(0, +(process.env.MOST || 12)), out = [];
  for (const r of rows) { const tally = { turns: 0, did: {}, by: {} }, got = [...Array(+(process.env.TRIPS || 4)).keys()].map(n => trip(r, r.set.split('+'), lvl, n + 4, tally)), sum = Object.values(tally.did).reduce((a, b) => a + b, 0) || 1; out.push(mean(got)); console.log(`  ${mean(got).toFixed(1).padStart(5)}  ${r.set.padEnd(38)} ${r.bar.join(' ').padEnd(56)} ${Object.entries(tally.did).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([k, n]) => `${k} ${Math.round(100 * n / sum)}%`).join(', ')}`); }
  console.log(`${rows.length} builds, ${mean(out).toFixed(1)} on average`);
} else if (what === 'report') {
  const load = f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)), rows = load(file), older = x3 && Object.fromEntries(load(x3).map(r => [r.set, r.deep])), avg = mean(rows.map(r => r.deep));
  // Every set is the average, plus what each of its classes is worth, plus what each pair adds: classes first, then the pairs from what's left over.
  const fit = rs => { const w = Object.fromEntries(CLASSES.map(c => [c, 0])), m = mean(rs.map(r => r.deep)); for (let it = 0; it < 200; it++) for (const c of CLASSES) { const mine = rs.filter(r => r.set.split('+').includes(c)); if (mine.length) w[c] = mean(mine.map(r => r.deep - m - r.set.split('+').filter(x => x !== c).reduce((a, x) => a + w[x], 0))); } return { w, m }; };
  const { w, m } = fit(rows), old = older && fit(load(x3)), left = r => r.deep - m - r.set.split('+').reduce((a, c) => a + w[c], 0), pad = (x, n) => String(x).padStart(n);
  console.log(`${rows.length} sets, ${avg.toFixed(1)} on average, ${Math.min(...rows.map(r => r.deep))} to ${Math.max(...rows.map(r => r.deep))}${older ? ` (was ${mean(Object.values(older)).toFixed(1)})` : ''}\n\nclass          levels it adds   its best set, and how it fought`);
  for (const c of CLASSES.filter(c => rows.some(r => r.set.split('+').includes(c))).sort((a, b) => w[b] - w[a])) { const mine = rows.filter(r => r.set.split('+').includes(c)).sort((a, b) => b.deep - a.deep), top = mine[0], used = {}; for (const r of mine) for (const a of r.bar) if (abs[a].cls === c) used[a] = (used[a] || 0) + 1;
    console.log(`${c.padEnd(12)} ${pad((w[c] >= 0 ? '+' : '') + w[c].toFixed(1), 6)}${old ? pad(`(${old.w[c].toFixed(1)})`, 8) : ''}   ${pad(top.deep, 5)} ${top.set.replace(c + '+', '').replace('+' + c, '')}, ${top.way}    on the bar of ${mine.length}: ${D.classes[c].abilities.map(a => `${a.name} ${used[a.id] || 0}`).join(', ')}`); }
  const pairs = CLASSES.flatMap((a, i) => CLASSES.slice(i + 1).map(b => { const rs = rows.filter(r => r.set.split('+').includes(a) && r.set.split('+').includes(b)); return { p: `${a} + ${b}`, x: rs.length ? mean(rs.map(left)) : 0, deep: rs.length ? mean(rs.map(r => r.deep)) : 0 }; })).sort((a, b) => b.x - a.x);
  console.log('\nbetter together than apart:', pairs.slice(0, 8).map(q => `${q.p} +${q.x.toFixed(1)}`).join(' · ')); console.log('worse together:', pairs.slice(-8).reverse().map(q => `${q.p} ${q.x.toFixed(1)}`).join(' · '));
  const by = [...rows].sort((a, b) => b.deep - a.deep), line = r => `  ${pad(r.deep, 5)}  ${r.set.padEnd(38)} ${r.way.padEnd(7)} ${r.bar.join(' ').padEnd(56)} ${Object.entries(r.did).slice(0, 3).map(([k, n]) => `${k} ${n}%`).join(', ')}`;
  console.log(`\ndeepest\n${by.slice(0, 14).map(line).join('\n')}\n\nshallowest\n${by.slice(-14).map(line).join('\n')}`);
  const ways = {}; for (const r of rows) (ways[r.way] ||= []).push(r.deep); console.log('\nhow the best of each set fought:', Object.entries(ways).map(([k, l]) => `${k} ${l.length} sets, ${mean(l).toFixed(1)}`).join(' · '));
}
