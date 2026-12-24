// The Rogue and the Esotericist as engines: what gives them mana, and how Auto plays them.
const R = new URL('../../', import.meta.url).pathname; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { D } = await import(R + 'js/data.js'), { character } = await import(R + 'tools/walls.mjs'); // it loads the data too
const g = await import(R + 'js/game.js'), au = await import(R + 'js/auto.js'), { G } = g;
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
// A build in an open patch, with enemies at these spots around it: [dx, dy, Health, extra].
const arena = (build, foes, foe = 'knight') => { const { s } = character(build, 'gate', 95, 1); G.save = s; G.stats = g.computeStats(s); g.startRun('gate'); const r = G.run, W = r.map.w;
  for (let y = 2; y < 18; y++) for (let x = 2; x < 24; x++) r.map.t[y * W + x] = 1;
  r.p = { x: 10, y: 9 }; r.items = []; r.traps = []; r.objective = r.onpc = r.chest = r.shrine = r.npc = r.fishSpot = null; r.vis.fill(1);
  r.monsters = foes.map(([dx, dy, hp, extra], i) => ({ id: foe, def: { ...g.foeFor(foe, 90), erratic: 0, damage: [0, 0], armor: 0, plate: 0, hp: 1e6, ...extra }, x: 10 + dx, y: 9 + dy, hp, awake: true, stun: 0, uid: i + 1, pack: 0 }));
  G.stats.crit = 0; G.stats.manaOnKill = 0; r.hp = G.stats.maxHp; r.mana = G.stats.maxMana; return r; };
const ab = id => G.stats.abilities.find(a => a.id === id);

// ---- Rogue: mana from critical hits, up close and far away, and from kills next to you ----
{ const r = arena('knives', [[1, 0, 1e6]]), st = G.stats, per = D.classes.rogue.passive.critMana;
  ok(per > 0 && st.critMana === per, `a Rogue's critical hits are worth ${per} mana`);
  const swing = crit => { st.crit = crit; r.mana = 0; r.monsters[0].stun = 9; g.move(1, 0); return r.mana; };
  ok(swing(0) === 0, 'an ordinary swing gives none'); const both = swing(1); ok(both === 2 * per, `both blades landing a critical hit gives ${both}`);
  const w = arena('sniper', [[4, 0, 1e6]]); G.stats.crit = 1; w.mana = 10; w.monsters[0].stun = 9; g.useAbility(ab('missile'), w.monsters[0]); ok(!G.stats.critMana && w.mana === 10 - ab('missile').mana, 'without a Rogue, a critical hit gives nothing'); }
{ const r = arena('nightblade', [[4, 0, 1e6]]), st = G.stats, cost = ab('missile').mana; st.crit = 1; r.monsters[0].stun = 9; r.mana = 10; g.useAbility(ab('missile'), r.monsters[0]);
  ok(r.mana === 10 - cost + st.critMana, `a Mage's spell landing a critical hit from 4 tiles away pays too (10 - ${cost} + ${st.critMana})`); }
{ // Opening a fight at full mana: what the kill gives you isn't lost, and mana still never goes over the top.
  const r = arena('knives', [[1, 0, 1], [0, 1, 1e6]]), max = G.stats.maxMana, cost = ab('backstab').mana; g.useAbility(ab('backstab'), [1, 0]);
  ok(r.monsters.length === 1 && r.mana === max, `a ${cost}-mana kill from full leaves you full (${r.mana}/${max})`);
  const q = arena('knives', [[1, 0, 1], [3, 0, 1e6]]); ok(!g.useAbility(ab('backstab'), [0, -1]) && !q.owed, 'an ability that fails owes nothing'); g.move(1, 0); ok(q.monsters.length === 1 && q.mana === max, `and a kill after it can't put you over (${q.mana}/${max})`); }
{ const r = arena('knives', [[1, 0, 1], [0, 1, 1e6], [2, 2, 1e6]]); g.useAbility(ab('backstab'), [1, 0]); const [near, far] = r.monsters; ok(near.exposed && !far.exposed, 'a kill dazes the others next to you, and only those'); }

// ---- Rogue on Auto ----
const pick = (ids, conds = {}) => { G.run.selfRun = 0; const c = au.autoChoice({}, ids, conds, true); return c.ability ? c.ability.id + (c.dir ? ' ' + (Array.isArray(c.dir) ? c.dir : [c.dir.x - G.run.p.x, c.dir.y - G.run.p.y]) : '') : c.step ? 'step ' + c.step : 'stop'; };
const list = ['mend', 'shadowstep', 'execute', 'backstab', 'breath'];
{ const r = arena('knives', [[0, 1, 1e6], [1, 0, 1]]); r.hp = Math.ceil(G.stats.maxHp * 0.4); ok(pick(list) === 'execute 1,0' || pick(list) === 'backstab 1,0', `hurt, with something it can finish: ${pick(list)}, before the heal at the top of the list`);
  r.monsters[1].hp = 1e6; ok(pick(list) === 'mend', `nothing it can finish: ${pick(list)}`);
  r.monsters[1].hp = 1; ok(pick(list, { backstab: { hp: 25 }, execute: { hp: 25 } }) === 'mend', "conditions you've set still hold"); }
{ const r = arena('knives', [[0, 1, 1e6], [1, 0, 1e6]]); r.monsters[1].stun = 2; ok(pick(['backstab']) === 'backstab 1,0', 'Backstab goes for the one that isn\'t paying attention'); }
{ arena('knives', [[4, 0, 1e6]]); ok(pick(list) === 'shadowstep 4,0', 'Shadowstep onto an enemy on its own');
  arena('knives', [[4, 0, 1e6], [5, 0, 1e6], [5, 1, 1e6], [5, -1, 1e6], [6, 0, 1e6]]); ok(!pick(list).startsWith('shadowstep'), `but not into the middle of a pack (${pick(list)})`); }
{ const ids = ['spree', 'arcaneblast'], r = arena('nightblade', [[4, 0, 1e6], [5, 0, 1e6]]), need = ab('spree').mana + ab('arcaneblast').mana; r.mana = need - 1; ok(pick(ids).startsWith('arcaneblast'), 'Killing Spree waits until there\'s mana left to use it');
  r.mana = need; ok(pick(ids) === 'spree', 'then goes first'); r.monsters.pop(); ok(pick(ids).startsWith('arcaneblast'), 'and isn\'t spent on one ordinary enemy'); }

// ---- Esotericist: any ability but your last three ----
{ const r = arena('scholar', [[4, 0, 1e6]]), st = G.stats, m = r.monsters[0], fresh = st.freshMind; m.stun = 99; st.tal.memory = 0; r.recent = [];
  const cast = id => { r.cds = {}; r.mana = 30; r.reprise = 0; m.stun = 9; m.hp = 1e6; g.useAbility(ab(id), m); return r.mana - 30 + ab(id).mana; };
  ok(g.memorySize() === 3, 'it remembers three'); const four = ['missile', 'recollection', 'litany', 'arcaneblast'], turn = [...four, ...four].map(cast); ok(turn.every(n => n === fresh), `four in turn all pay, every time (${turn})`);
  r.recent = []; const three = ['missile', 'recollection', 'litany', 'missile', 'recollection', 'litany'].map(cast); ok(three.slice(3).every(n => n === 0), `three in turn stop paying (${three})`);
  r.recent = []; cast('missile'); cast('recollection'); cast('mend'); m.hp = 1e6; r.cds = {}; r.mana = 30; r.log = []; g.useAbility(ab('litany'), m); const hits = r.log.filter(l => /You hit/.test(l.msg)).length; const more = ab('litany').litany; ok(hits === 3 + more, `Litany still looks back three (${hits} hits, ${more} of them from a talent)`);
  st.tal.memory = -1; ok(g.memorySize() === 2 && g.recentAbilities().join() === 'mend,litany', 'Short Memory makes it two'); r.recent = []; const trio = ['missile', 'recollection', 'litany', 'missile'].map(cast); ok(trio.every(n => n === fresh), `so three in turn pay (${trio})`); }
{ const r = arena('scholar', [[4, 0, 1e6]]), ids = ['mend', 'missile', 'recollection']; G.stats.tal.memory = 0; r.recent = []; ok(pick(ids).startsWith('missile'), 'on Auto, your order as long as everything is fresh');
  r.recent = ['missile']; ok(pick(ids).startsWith('recollection'), 'then what you haven\'t used lately'); r.recent = ['missile', 'recollection']; ok(pick(ids).startsWith('missile'), 'and your order again when it\'s all stale');
  r.recent = ['mend']; r.hp = Math.ceil(G.stats.maxHp * 0.4); ok(pick(ids) === 'mend', 'a heal you\'ve just used still goes first when you\'re hurt');
  const w = arena('sniper', [[4, 0, 1e6]]); w.recent = ['missile']; ok(pick(['missile', 'mend']).startsWith('missile'), 'nobody else\'s order changes'); }

// ---- An enemy you can see and can't get to (across a chasm) ----
// Idle used to skip its errands wherever it could see one and run them wherever it couldn't: two tiles, back and forth, all night.
{ const r = arena('sniper', []), W = r.map.w, set = (x, y, t) => { r.map.t[y * W + x] = t; }; for (let y = 0; y < r.map.h; y++) for (let x = 0; x < W; x++) set(x, y, 0);
  for (let y = 4; y <= 14; y++) set(10, y, 1); for (let x = 10; x <= 14; x++) set(x, 4, 1); set(20, 9, 1); r.seen.fill(0); for (let y = 0; y < r.map.h; y++) for (let x = 0; x < W; x++) if (r.map.t[y * W + x]) r.seen[y * W + x] = 1;
  r.onpc = { x: 14, y: 4, name: 'Herbalist' }; r.objective = { got: true, npc: r.onpc }; r.items = [{ x: 10, y: 14, kind: 'gold', n: 1 }]; r.stairs = { x: 10, y: 13 }; r.portal = null;
  const cut = au.autoStep(true); r.monsters = [{ id: 'knight', def: g.foeFor('knight', 90), x: 20, y: 9, hp: 99, awake: true, stun: 0, uid: 1 }]; const seen = au.autoStep(true);
  ok(String(cut) === '0,-1' && String(seen) === String(cut), `it runs the same errand whether it can see the enemy or not (${cut} and ${seen})`); }
console.log(bad ? `${bad} FAIL` : 'all ok'); process.exit(bad ? 1 : 0);
