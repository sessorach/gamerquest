// Which builds does each dungeon stop? Ten kinds of build, each with gear and talents to suit it,
// play every late dungeon on Idle at the top of its level range. A good set of dungeons has no
// build that clears them all, and no dungeon that nothing clears.
//
//   node tools/walls.mjs [runs] [dungeon,dungeon,...]       (BUILDS=grinder,blaster  LV=-3  to narrow or shift it)
//
// Every build is measured everywhere, even where a player couldn't have its classes yet: '*' marks those.
// SET='monsters.crow.pack=5;dungeons.fen.tough=[1,1]' tries numbers without editing data/.
// GEAR=8 is how many tries each slot gets at a good piece (higher is better gear). JSON=1 prints one JSON object.
// UNIQ=3 swaps in the three uniques that do the most for the build, at the same item level, and UNIQ=3r three that do it any good, by luck; ILVL=5 makes all of its gear that much better or (-5) worse.
// CONDS='{"bonegolem":{"foes":3}}' is when Auto uses something.
// FIRST=priest spends that class's talent points before the others. The builds put their damage first, and that hid how strong a deep Priest is.
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname, E = process.env;
const { D } = await import(R + 'js/data.js'); for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
for (const kv of (E.SET || '').split(';').filter(Boolean)) { const at = kv.indexOf('='), ks = kv.slice(0, at).split('.'), last = ks.pop(); ks.reduce((o, k) => o[k] ??= {}, D)[last] = JSON.parse(kv.slice(at + 1)); }
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import(R + 'js/game.js'), T = await import(R + 'js/talents.js'), gear = await import(R + 'js/gear.js'), sv = await import(R + 'js/save.js'), { idleRun } = await import(R + 'tools/idlerun.mjs');

// 'want' is what a point of each stat is worth to the build, against 1 Health.
// 'talents' are spent in order, as far as each tree lets them; ranks are all three unless the talent has fewer.
const melee = { maxHp: 1, armor: 4, damage: 9, crit: 90, dodge: 90, maxMana: 0.4, spell: 0, spellPct: 0 }, cast = { maxHp: 1, armor: 3, damage: 0, crit: 60, dodge: 80, maxMana: 0.8, spell: 7, spellPct: 60, manaOnKill: 8 };
const PRIEST = 'greatermend devotion renewal deepmend martyr sanctity faithful';
export const BUILDS = {
  grinder: { name: 'One at a time, up close', classes: ['warrior', 'rogue', 'priest'], bar: ['mend', 'guardian', 'bloodlust', 'breath', 'payback'], weapon: ['maul', 'greataxe'], want: melee,
    talents: { warrior: 'heavyblows thickskin ironskin weaponmaster battlerhythm retaliate secondwind', priest: PRIEST }, points: { warrior: 18, priest: 15 } },
  brawler: { name: 'Everything next to you', classes: ['warrior', 'paladin', 'priest'], early: ['warrior', 'rogue', 'priest'], bar: ['mend', 'warcry', 'cleave', 'wrath', 'payback'], barEarly: ['mend', 'warcry', 'cleave', 'bloodlust', 'payback'], weapon: ['maul', 'greataxe'], want: melee,
    talents: { warrior: 'heavyblows thickskin widecleave battlerhythm weaponmaster widearc retaliate secondwind', priest: PRIEST }, points: { warrior: 18, priest: 15 } },
  blaster: { name: 'Area spells', classes: ['pyromancer', 'warrior', 'priest'], bar: ['mend', 'fireball', 'flashfire', 'warcry', 'breath'], weapon: ['staff'], want: cast,
    talents: { pyromancer: 'kindling pyre heatshield combustion embersoul kindledmind ashenskin', priest: PRIEST }, points: { pyromancer: 18, priest: 15 } },
  sniper: { name: 'One at a time, from far off', classes: ['mage', 'warrior', 'priest'], bar: ['mend', 'blessing', 'missile', 'warcry', 'breath'], weapon: ['staff'], want: cast,
    talents: { mage: 'focus deepreserves arcanemind studious wellspring attunement volatile resonance', priest: PRIEST }, points: { mage: 18, priest: 15 } },
  archer: { name: 'A bow', classes: ['ranger', 'warrior', 'paladin'], early: ['warrior', 'druid', 'priest'], bar: ['layonhands', 'bloodlust', 'warcry', 'aimed', 'breath'], barEarly: ['mend', 'blessing', 'entangle', 'callwolf', 'breath'], weapon: ['bow'], want: melee,
    talents: { ranger: 'steadyhand eagleeye leathers longshot barbed deadlyaim predator bodkin keenedge fieldcraft', paladin: 'fortitude righteous mercy deepwell devotion benevolence unyielding', priest: PRIEST, warrior: 'thickskin heavyblows battlerhythm ironskin weaponmaster secondwind' }, points: { ranger: 18, warrior: 15, priest: 15 } },
  // What a careful player settles on: a shield, and the Priest's points first.
  shield: { name: 'A shield and prayers', classes: ['warrior', 'priest', 'pyromancer'], bar: ['mend', 'guardian', 'payback', 'breath', 'firebolt'], weapon: ['mace', 'shortsword', 'axe'], offhand: ['buckler'], want: melee,
    talents: { priest: PRIEST, warrior: 'thickskin heavyblows battlerhythm ironskin weaponmaster retaliate secondwind', pyromancer: 'hothands kindling pyre heatshield' }, points: { priest: 15, warrior: 12, pyromancer: 6 } },
  // The other two engines: a Rogue on its own blades, a Rogue's crits feeding a Mage, and an Esotericist's variety.
  knives: { name: 'Two blades, no shield', classes: ['rogue', 'paladin', 'priest'], early: ['rogue', 'druid', 'priest'], bar: ['mend', 'shadowstep', 'execute', 'backstab', 'breath'], weapon: ['shortsword', 'axe', 'mace'], offhand: ['shortsword', 'axe', 'mace'], want: { ...melee, armor: 9 },
    talents: { rogue: 'sharpedges opportunist ruthless keenblades exposed deepcuts nimble exploit serrated', priest: PRIEST }, points: { rogue: 18, priest: 15 } },
  nightblade: { name: 'Spells that crit', classes: ['mage', 'rogue', 'priest'], bar: ['mend', 'spree', 'arcaneblast', 'missile', 'breath'], weapon: ['staff'], want: cast,
    talents: { mage: 'focus deepreserves arcanemind studious wellspring attunement volatile resonance', rogue: 'sharpedges opportunist nimble keenblades', priest: PRIEST }, points: { mage: 15, rogue: 6, priest: 12 } },
  scholar: { name: 'Never the same spell twice', classes: ['mage', 'esotericist', 'priest'], bar: ['mend', 'litany', 'missile', 'recollection', 'breath'], weapon: ['staff'], want: cast,
    talents: { mage: 'focus deepreserves arcanemind studious wellspring attunement volatile resonance', esotericist: 'insight studious obscurelore mnemonic eidetic novelty chorus cantor', priest: PRIEST }, points: { mage: 12, esotericist: 12, priest: 9 } },
  summoner: { name: 'Something else does the fighting', classes: ['necromancer', 'warrior', 'priest'], early: ['mage', 'druid', 'priest'], bar: ['mend', 'raise', 'explode', 'bonespear', 'breath'], barEarly: ['mend', 'callwolf', 'guardian_treant', 'missile', 'breath'], weapon: ['staff'], want: cast,
    talents: { necromancer: 'darkpact gravedust sturdybones soulharvest sharpbones splinter bonewall deathly unliving', druid: 'barkhide wildheart packhealth sharpfangs quickcall calloused', priest: PRIEST, mage: 'focus deepreserves arcanemind studious' }, points: { necromancer: 18, druid: 9, priest: 15, mage: 6 } },
};
// TRY='{"archer":{"classes":[...]}}' changes parts of a build, to look for a better version of it.
for (const [k, v] of Object.entries(JSON.parse(E.TRY || '{}'))) BUILDS[k] = { ...BUILDS[v.like || k], ...v };
// When you can have each class: the dungeon whose quest gives it, and so the first one you can take it to.
const order = Object.keys(D.dungeons), from = {}; for (const q of Object.values(D.quests)) for (const c of q.reward?.classes || []) { const d = q.goal.dungeon || order.find(k => D.dungeons[k].floors.some(f => f.boss === (q.goal.monster || q.goal.always))); from[c] = order.indexOf(d) + 1; }
const has = (list, d) => list.every(c => order.indexOf(d) >= (from[c] ?? 0));

// The same rolls for every build and every version of the numbers, so a change in the table is the dungeon's doing.
let seed = 1; const real = Math.random, rolled = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
// The last abilities someone would have by then: each comes from the class's three lessons at the Practical, which all open by level 20.
export const earned = (lvl, classes = Object.keys(D.practical.classes)) => lvl < D.practical.levels.at(-1) ? [] : classes.map(c => D.classes[c].abilities.find(a => a.quest)?.id).filter(Boolean);

export function character(id, dungeon, lvl, n = 0) {
  const b = BUILDS[id], can = has(b.classes, dungeon), early = !can && b.early, classes = early ? b.early : b.classes;
  const s = sv.newSave(); s.name = b.name; s.totalXp = g.xpFor(lvl); s.active = classes; s.unlocked = Object.keys(D.classes); s.clears = Object.fromEntries(order.slice(0, order.indexOf(dungeon) + 1).map(d => [d, 1]));
  s.upgrades.push(...order.slice(0, order.indexOf(dungeon) + 1).map(d => D.dungeons[d].way).filter(Boolean)); // and the roads there, or the late dungeons don't count as open
  for (const c of classes) s.xp[c] = g.classXpFor ? g.classXpFor(c, Math.max(1, lvl - 6)) : g.xpFor(lvl - 6);
  s.qabilities = earned(Math.max(1, lvl - 6));
  s.bar = [...(early && b.barEarly || b.bar)]; s.autoAbilities = [...s.bar]; if (E.CONDS) s.autoConds = JSON.parse(E.CONDS);
  const ilvl = Math.max(1, lvl - 3 + +(E.ILVL || 0));
  seed = 1000 + 7919 * n; Math.random = rolled;
  const worth = it => Object.entries(gear.itemStats ? gear.itemStats(it) : it.stats || {}).reduce((t, [k, v]) => t + (b.want[k] || 0) * v, 0) + (it.damage ? (it.damage[0] + it.damage[1]) / 2 * (b.want.damage / 3) : 0);
  for (const slot of gear.equipSlots()) {
    if (slot === 'offhand' && !b.offhand) continue; // most of these are two-handed builds
    let best = null; const bases = slot === 'weapon' ? b.weapon : slot === 'offhand' ? b.offhand : null, kind = slot === 'ring2' ? 'ring' : slot === 'offhand' && !['buckler', 'tome'].includes(b.offhand[0]) ? 'weapon' : slot;
    for (let i = 0; i < +(E.GEAR || 8); i++) { let it; do it = gear.makeItem(ilvl, 'magic', 0, kind); while (bases && !bases.includes(it.base)); if (it.rarity !== 'unique' && (!best || worth(it) > worth(best))) best = it; }
    if (best) s.equip[slot] = best;
  }
  Math.random = real;
  const total = T.pointsTotal(s, lvl), plan = b.talents; s.talents = {};
  const spend = (tree, cap) => { const want = (plan[tree] || '').split(' ').filter(Boolean); for (let more = true; more && T.spentIn(s, tree) < cap;) { more = false; for (const t of [...want, ...T.tiersOf(tree).flat().filter(x => !x.milestone).map(x => x.id)]) if (T.canAdd(s, tree, t, total)) { T.addPoint(s, tree, t); more = true; break; } } };
  for (const tree of Object.keys(plan).sort((x, y) => (y === E.FIRST) - (x === E.FIRST))) if (classes.includes(tree)) spend(tree, b.points[tree]);
  spend('adventurer', 33);
  for (let i = 0; i < (parseInt(E.UNIQ) || 0); i++) {
    const w = g.gearWorth(s), held = Object.values(s.equip).map(x => x?.unique), reach = x => D.gear.bases[x.base].range || 0, wp = s.equip.weapon; let best = null;
    for (const [id, u] of Object.entries(D.gear.uniques)) {
      if (u.noDrop || held.includes(id) || (u.minIlvl || 0) > ilvl) continue;
      const it = gear.makeUnique(id, ilvl), sl = it.slot === 'ring' ? (s.equip.ring.unique ? 'ring2' : 'ring') : it.slot; // it keeps to the build's own kind of weapon
      if (s.equip[sl]?.unique || !s.equip[sl] || it.slot === 'weapon' && (gear.twoHanded(it) !== gear.twoHanded(wp) || reach(it) !== reach(wp) || (it.base === 'staff') !== (wp.base === 'staff')) || it.slot === 'offhand' && !!it.damage !== !!s.equip.offhand.damage) continue;
      const gain = w.gain(it, sl); if (gain <= 0) continue; const rank = /r/.test(E.UNIQ) ? rolled() : gain; if (rank > (best?.rank || 0)) best = { it, sl, rank };
    }
    if (best) s.equip[best.sl] = best.it;
  }
  return { s, late: !can && !early, early };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const N = +process.argv[2] || 12, ds = (process.argv[3] || 'bastion,fen,spire,frostfang,deepvault,gate').split(','), ids = E.BUILDS ? E.BUILDS.split(',') : Object.keys(BUILDS), rows = {};
  for (const d of ds) for (const id of ids) {
    const lvl = Math.min(100, D.dungeons[d].levels[1] + +(E.LV || 0)), lows = [], out = { cleared: 0, stuck: 0, turns: 0, kills: 0, fell: [], pay: [0, 0, 0, 0] };
    for (let i = 0; i < N; i++) {
      const c = character(id, d, lvl, i % 4), { r, lo } = idleRun(c.s, d, { potHp: '40', potMp: '20' }); out.mark = c.late ? '*' : ''; out.hp = g.G.stats.maxHp;
      out.turns += r.turn || 0; out.kills += r.kills;
      if (!r.over) { out.stuck++; if (E.WHY) console.log(d, id, 'stuck on floor', r.floor + 1, r.log.slice(-3).map(l => l.msg)); } else if (r.hp > 0) { out.cleared++; lows.push(lo); [r.xp, r.supply || 0, (r.gold || 0) + g.G.save.gold, r.bag.length].forEach((x, k) => out.pay[k] += x); } else { out.fell.push(r.floor + 1); if (E.WHY) console.log(d, id, 'floor', r.floor + 1, r.killer); }
    }
    (rows[d] ||= {})[id] = { pct: Math.round(100 * out.cleared / N), low: lows.length ? Math.round(100 * lows.sort((a, b) => a - b)[lows.length >> 1]) : null, mark: out.mark, stuck: out.stuck, pay: out.pay.map(x => Math.round(10 * x / (out.cleared || 1)) / 10), turns: Math.round(out.turns / N), kills: Math.round(out.kills / N), fell: out.fell.sort((a, b) => a - b)[out.fell.length >> 1], hp: out.hp };
  }
  if (E.JSON) console.log(JSON.stringify(rows));
  else { console.log(''.padEnd(11) + ids.map(i => i.padStart(14)).join('')); for (const d of ds) console.log(d.padEnd(11) + ids.map(i => { const x = rows[d][i]; return `${x.pct}%${x.mark}${x.low != null ? ` (${x.low})` : x.fell ? ` f${x.fell}` : ''}${x.stuck ? '!' + x.stuck : ''}`.padStart(14); }).join('')); console.log('cleared, (lowest Health on a clear, median) or fN the floor it usually fell on, * classes you can\'t have yet, !N runs stuck'); }
}
