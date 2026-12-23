// The Guild Hall's three newer classes (js/kits.js): the Cartographer's map, the Publican's tab and the Goose Herder's goose.
import * as g from '../../js/game.js';
import * as K from '../../js/kits.js';
import { autoStep, autoList } from '../../js/auto.js';
import { character, BUILDS } from '../../tools/walls.mjs';
import { WALL } from '../../js/map.js';
import { D } from '../../js/data.js';
import { mealEffects } from '../../js/cooking.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
const kit = (cls, bar) => (BUILDS.kit = { ...BUILDS.scholar, name: 'kit', classes: [cls, 'mage', 'warrior'], bar, points: { [cls]: 0, mage: 0, warrior: 0 }, talents: {} });
const QUEST = ['xmarks', 'lockin', 'restofthem'];
// A clear floor at level 75 with nothing on it, and whatever talents you ask for.
function start(cls, bar, tal = {}, open = true) {
  kit(cls, bar); const { s } = character('kit', 'spire', 75, 1); s.talents = {}; s.qabilities = [...QUEST]; G.save = s; G.onEnd = () => {}; g.startRun('warren');
  const r = G.run, st = G.stats; Object.assign(st.tal, tal); r.monsters = []; r.items = []; if (open) r.stairs = { x: 1, y: 1 }; st.maxHp = 1000; st.dodge = 0; st.crit = 0; st.armor = 0; st.healing = 0; st.manaOnHurt = 0; st.manaOnSpellHit = 0; r.hp = 1000; r.mana = 99; st.maxMana = 200; r.cds = {}; r.did ||= {};
  const floor = r.map.t[r.p.y * r.map.w + r.p.x]; if (open) { r.p.x = r.map.w >> 1; r.p.y = r.map.h >> 1; } // the middle, so there's always room
  if (open) for (let y = r.p.y - 7; y <= r.p.y + 7; y++) for (let x = r.p.x - 7; x <= r.p.x + 7; x++) if (x > 0 && y > 0 && x < r.map.w - 1 && y < r.map.h - 1) r.map.t[y * r.map.w + x] = floor;
  g.updateFov(); const ab = id => st.abilities.find(a => a.id === id), use = (id, t) => { r.mana = 99; r.cds = {}; return g.useAbility(ab(id), t); };
  const foe = (dx, dy, o = {}) => { const def = { ...g.foeFor('goblin', 20), damage: [100, 100], armor: 0, dodge: 0, hp: 9999, ...o }, m = { id: 'goblin', def, x: r.p.x + dx, y: r.p.y + dy, hp: 9999, awake: true, stun: 0, cd: 0 }; r.monsters.push(m); return m; };
  return { r, s, st, ab, use, foe };
}
const idx = (r, x, y) => y * r.map.w + x;

// ---- the Cartographer ----
{ const { r, st } = start('cartographer', ['herebe']); ok('2 mana for every 30 tiles', st.mapMana === 2 && st.mapTiles === 30, `${st.mapMana} ${st.mapTiles}`);
  r.mana = 0; r.charted = 0; K.charted(29); ok('29 tiles pay nothing', r.mana === 0); K.charted(1); ok('the 30th pays 2', r.mana === 2); K.charted(75); ok('and what is left over counts', r.mana === 6 && r.charted === 15, `${r.mana} ${r.charted}`);
  const was = r.mana; g.updateFov(); ok('ground you have already seen pays nothing', r.mana === was && r.charted === 15); }
{ const { r, use, ab } = start('cartographer', ['survey'], {}, false); r.seen.fill(0); g.updateFov(); r.mana = 0; r.charted = 29; // one more tile and it pays
  const pay = K.surveyMana(ab('survey')), was = r.seen.reduce((n, v) => n + !!v, 0); r.cds = {}; g.useAbility(ab('survey')); const now = r.seen.reduce((n, v) => n + !!v, 0);
  ok('Survey draws some more of the map', now > was, `${was} ${now}`); ok('as ground nobody has been to look at', r.seen.some(v => v === 2)); ok('and pays what it said it would', pay > 0 && r.mana >= pay, `${pay} ${r.mana}`);
  let far = false; for (let y = 0; y < r.map.h; y++) for (let x = 0; x < r.map.w; x++) if (r.seen[idx(r, x, y)] === 2 && Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y)) > 13) far = true; ok('no farther than it says', !far);
  r.cds = {}; const t = r.turn; ok('a second one here is refused, and costs no turn', g.useAbility(ab('survey')) === false && r.turn === t);
  const snap = JSON.parse(JSON.stringify(g.runSnapshot())), before = r.seen.join(''); g.resumeRun({ ...snap, equip: snap.equip }); ok('a saved run remembers which is which', G.run.seen.join('') === before); }
// Auto still goes and looks at what a Survey drew in, on real floors, to the end.
{ let bad = 0, left = 0; for (let k = 0; k < 6; k++) { const { r, ab } = start('cartographer', ['survey'], {}, false); let n = 0, step;
  for (; n < 1500; n++) { r.monsters = []; r.npc = r.onpc = r.altar = r.chest = null; if (n % 40 === 5) { r.cds = {}; g.useAbility(ab('survey')); }
    step = autoStep(false); if (step.stop || step === 'enter') break; g.move(...step); }
  if (step?.stop !== 'explored') bad++; for (let i = 0; i < r.seen.length; i++) if (r.seen[i] === 2) left++; }
  ok('Auto finishes the floor after a Survey', bad === 0, `${bad} of 6`); ok('and has been to look at all of it', left < 12, String(left)); }
{ const { r, use, ab, st } = start('cartographer', ['shortcut']), from = { ...r.p }, tiles = g.abilityPath(ab('shortcut'), [1, 0]).tiles; ok('Shortcut goes up to 8 steps the way you point', tiles.length > 0 && tiles.length <= 8 && tiles.at(-1)[0] > from.x + 3, JSON.stringify(tiles));
  use('shortcut', [1, 0]); ok('and that is where you end up', r.p.x === tiles.at(-1)[0] && r.p.y === tiles.at(-1)[1]); }
{ // round a corner: a wall right in front, open past it
  const { r, ab } = start('cartographer', ['shortcut']); for (let y = r.p.y - 2; y <= r.p.y + 2; y++) r.map.t[idx(r, r.p.x + 2, y)] = WALL; r.seen.fill(1); const t = g.abilityPath(ab('shortcut'), [1, 0]).tiles;
  ok('it goes round a wall', t.length && t.at(-1)[0] > r.p.x + 2 && t.every(([x, y]) => g.walkable(x, y)), JSON.stringify(t)); r.seen.fill(0); for (const [dx, dy] of g.DIRS) r.seen[idx(r, r.p.x + dx, r.p.y + dy)] = 1;
  ok('but not over ground that is not on the map', g.abilityPath(ab('shortcut'), [1, 0]).tiles.length <= 1); }
{ const { r, use, foe } = start('cartographer', ['herebe']), m = foe(4, 0), was = m.hp; use('herebe', m); ok('Here Be Monsters hits and marks', m.hp < was && m.mark?.pct === 15 && m.mark.map, JSON.stringify(m.mark));
  const { st } = start('cartographer', ['herebe']); const weak = { ...st, spellAll: 0 }, magic = { ...st, spellAll: 999 }; ok("it uses whichever's bigger", !g.asSpell(weak) && g.asSpell(magic)); }
{ const hits = spell => { const { r, st, use, foe } = start('cartographer', ['herebe']); st.dmg = [40, 40]; st.offDmg = null; st.spellPct = 0; st.spellAll = spell; const m = foe(4, 0); use('herebe', m); return 9999 - m.hp; };
  ok('150% of a 40 damage weapon', Math.abs(hits(10) - 60) <= 1, String(hits(10))); ok('or of 80 spell power', Math.abs(hits(80) - 120) <= 1, String(hits(80))); }
{ const { r, use } = start('cartographer', ['knowground']); use('knowground'); const t = r.turn, x = r.p.x; g.move(1, 0); ok('Know the Ground: the first step is free', r.turn === t && r.p.x === x + 1); g.move(1, 0); ok('and the second takes the turn', r.turn === t + 1 && r.p.x === x + 2); }
{ const { r, use } = start('cartographer', ['xmarks'], {}, false); r.items = []; use('xmarks'); const it = r.items.find(i => i.dig); ok('X Marks the Spot buries something you can walk to', !!it && g.walkable(it.x, it.y), JSON.stringify(r.items));
  ok('and it is on your map', it && r.seen[idx(r, it.x, it.y)] > 0); const gold = r.gold; r.mana = 0; r.p = { x: it.x - 1, y: it.y }; const [dx, dy] = g.DIRS.find(([dx, dy]) => g.walkable(it.x - dx, it.y - dy)); r.p = { x: it.x - dx, y: it.y - dy }; r.monsters = []; g.move(dx, dy);
  ok('digging it up pays gold and mana', r.gold > gold && r.mana >= 50, `${r.gold - gold} ${r.mana}`); ok('once', !r.items.includes(it)); r.cds = {}; ok('and only one a floor', g.useAbility(G.stats.abilities.find(a => a.id === 'xmarks')) === false); }
{ const { r, use, foe } = start('cartographer', ['herebe'], { firstFree: 2 }), m = foe(4, 0), a = G.stats.abilities.find(a => a.id === 'herebe'), cost = () => { r.mana = 50; r.cds = {}; g.useAbility(a, m); return 50 - r.mana; }; r.once = {}; r.charted = -1e9;
  ok('First Draft: the first two on a floor are free', cost() === 0 && cost() === 0); ok('and the third is not', cost() === 3); }
{ const { r } = start('cartographer', ['herebe'], { finishedMap: 0.2 }, false); r.mana = 0; r.finished = false; for (let i = 0; i < r.seen.length; i++) r.seen[i] = 1; K.charted(1); ok('Finished Map fills your mana', r.finished && r.mana === 200, `${r.mana}`); }
{ const { r, s } = start('cartographer', ['herebe'], {}, false); const was = s.lifetime?.mapped || 0; r.seen.fill(0); K.floorDone(); ok('leaving a floor you have not seen does not count', (s.lifetime?.mapped || 0) === was && r.unmapped); r.seen.fill(1); K.floorDone(); ok('one you have does', s.lifetime.mapped === was + 1); }

{ // Auto takes a Shortcut along the way it was going, and only with nobody about and mana to spare.
  const { r, s, foe } = start('cartographer', ['shortcut']), { autoChoice } = await import('../../js/auto.js'); const ids = autoList(s, G.stats.abilities.filter(a => a.id === 'shortcut'), G.stats.abilities); ok('Shortcut is on the list now', ids.includes('shortcut'));
  for (let y = r.p.y - 7; y <= r.p.y + 7; y++) for (let x = r.p.x - 7; x <= r.p.x + 7; x++) if (x > 0 && y > 0 && x < r.map.w - 1 && y < r.map.h - 1) r.seen[idx(r, x, y)] = 1;
  r.seen.fill(1); r.items = []; r.p.x -= 6; r.stairs = { x: r.p.x + 12, y: r.p.y }; r.mana = 200; r.cds = {}; let c = autoChoice({}, ids, {}, true); ok('it goes for the stairs', c.ability?.id === 'shortcut', JSON.stringify(c).slice(0, 120));
  const was = g.cheb(r.p, r.stairs); if (c.ability) g.useAbility(c.ability, c.dir); ok('and gets there quicker', g.cheb(r.p, r.stairs) <= was - 4, `${was} ${g.cheb(r.p, r.stairs)}`);
  r.p.x = r.stairs.x - 12; r.cds = {}; r.mana = 60; c = autoChoice({}, ids, {}, true); ok('not on the last of your mana', !c.ability && !!c.step); r.mana = 200; foe(3, 0); c = autoChoice({}, ids, {}, true); ok('and not with company', c.ability?.id !== 'shortcut'); }

// ---- the Publican ----
{ const { r, foe } = start('publican', ['rounds']), m = foe(1, 0); g.monsterAttack(m); const hit = 1000 - r.hp, tab = K.tabOwed(); ok('half of a hit goes on the tab', Math.abs(hit - tab) <= 1 && hit >= 40, `${hit} ${tab}`);
  r.monsters = []; const seen = []; for (let i = 0; i < 6; i++) { const was = r.hp; g.wait(); seen.push(was - r.hp); } ok('and comes out over 5 turns, to the last point', seen.slice(0, 5).every(n => n > 0) && seen[5] === 0 && Math.abs(seen.reduce((a, b) => a + b) - tab) <= 1, `${seen} of ${tab}`); ok('with nothing left on it', K.tabOwed() === 0); }
{ const { r, foe } = start('publican', ['rounds']), m = foe(1, 0); g.monsterAttack(m); r.monsters = []; const at = Object.values(r.did.hurt)[0]; for (let i = 0; i < 6; i++) g.wait(); const h = r.did.hurt, total = 1000 - r.hp;
  ok('the end card blames whoever hit you, not the tab', Object.keys(h).length === 1 && !h['Your tab'] && Object.values(h)[0] > at * 1.5 && Math.abs(Object.values(h)[0] - total) < 1.5, JSON.stringify(h) + ' ' + total); }
{ const { r } = start('publican', ['rounds']); r.tab = [{ n: 500, t: 5 }]; r.hp = 30; g.wait(); g.wait(); ok("the tab can't kill you", r.hp === 1 && !r.over, String(r.hp)); }
{ const { r, use, foe } = start('publican', ['settleup']), m = foe(1, 0, { damage: [0, 0] }), far = foe(3, 0, { damage: [0, 0], range: 0 }); m.root = far.root = 9; ok('nothing on the tab: Settle Up is refused', use('settleup') === false); r.tab = [{ n: 20, t: 5 }]; r.hp = 500; use('settleup');
  ok('Settle Up clears it', K.tabOwed() === 0 && r.hp >= 499, `${K.tabOwed()} ${r.hp}`); ok('and somebody next to you pays', 9999 - m.hp >= 100, String(9999 - m.hp)); ok('but nobody farther off', far.hp === 9999); }
{ const { r, use, foe } = start('publican', ['lockin']); const m = foe(1, 0); use('lockin'); const was = r.hp; ok('Lock-in: none of it comes out of your Health', was === 1000, String(was)); for (let i = 0; i < 4; i++) g.wait(); ok('for 5 turns', r.hp === 1000 && K.tabOwed() >= 400, `${r.hp} ${K.tabOwed()}`); r.monsters = []; g.wait(); g.wait(); ok('and then it does', r.hp < 1000); }
{ const { r, use, st } = start('publican', ['rounds']); st.spellAll = 0; r.allies = [{ uid: 1, id: 'wolf', name: 'Wolf', x: r.p.x + 1, y: r.p.y, hp: 10, max: 500, dmg: [1, 1], armor: 0, turns: null }]; r.hp = 100; use('rounds'); ok('A Round is for everyone', r.hp > 100 && r.allies[0].hp > 10, `${r.hp} ${r.allies[0].hp}`); }
{ const { r, use, st } = start('publican', ['stewpot']); st.spellAll = 0; r.hp = 100; use('stewpot'); ok('Stew Pot heals you while you are near it', r.hp === 130, String(r.hp)); r.p = { x: r.p.x + 4, y: r.p.y }; g.wait(); ok('and not from across the room', r.hp === 130, String(r.hp)); for (let i = 0; i < 8; i++) g.wait(); ok('and it goes cold', !r.pot); }
{ const { r, use, st, foe } = start('publican', ['lastorders']); r.hp = 100; use('lastorders'); ok('Last Orders leaves you wobbly', r.hp > 130 && r.wobble?.turns === 3, JSON.stringify(r.wobble)); for (let i = 0; i < 3; i++) g.wait(); ok('for 3 turns', !r.wobble); }
{ const { r } = start('publican', ['rounds'], { onTheHouse: 1 }); r.pack.health = 2; r.hp = 100; r.once = {}; g.usePotion('health'); ok('On the House: the first one is free', r.pack.health === 2 && r.hp > 100); r.hp = 100; g.usePotion('health'); ok('and the next is not', r.pack.health === 1); }
{ const { r, foe } = start('publican', ['rounds'], { badDebt: 1 }); const m = foe(1, 0, { damage: [0, 0] }); r.tab = [{ n: 10, t: 5 }]; g.wait(); ok('Bad Debt waits for the last of them', K.tabOwed() > 0); r.monsters = []; g.wait(); ok('and then it is forgotten', K.tabOwed() === 0); }
{ const { s } = start('publican', ['rounds']); s.upgrades = [...new Set([...(s.upgrades || []), 'tavern'])]; s.meals = [{ id: 'stew', runs: 2 }]; const plain = mealEffects(s).xpFind; s.testTalents = true; ok('Well Fed: meals do half as much again', Math.abs(mealEffects(s).xpFind / plain - 1.5) < 0.01, `${plain} ${mealEffects(s).xpFind}`); }

{ const { r, use } = start('publican', ['rounds']); r.tab = [{ n: 40, t: 5 }]; r.hp = 500; use('rounds'); ok('A Round knocks a quarter off the tab', Math.abs(K.tabOwed() - 120) <= 1, String(K.tabOwed())); }
{ const kill = tal => { const { r, foe } = start('publican', ['rounds'], tal), m = foe(1, 0, { damage: [0, 0] }); r.tab = [{ n: 40, t: 5 }]; m.hp = 1; g.move(1, 0); return K.tabOwed(); }; ok('Put It on His: one that dies beside you takes a fifth', Math.abs(kill({ tabKill: 0.2 }) - 128) <= 1 && kill({}) === 160, `${kill({ tabKill: 0.2 })} ${kill({})}`); }

// ---- the Goose Herder ----
{ const { r, foe } = start('gooseherd', ['honk']), m = foe(1, 0); let hits = 0, idle = 0; for (let i = 0; i < 12; i++) { const was = r.hp; g.wait(); if (r.hp < was) hits++; else idle++; } ok('one turn in two, the goose has it', idle === 6 && hits === 6, `${hits} ${idle}`); ok('and nips it', m.hp < 9999 && r.did.damage.Goose > 0); ok("and it's counted", r.gooseTurns === 6 && r.did.stopped.Goose > 0, String(r.gooseTurns)); }
{ const { r, foe } = start('gooseherd', ['honk']); foe(1, 0, { boss: true }); let hits = 0; for (let i = 0; i < 6; i++) { const was = r.hp; g.wait(); if (r.hp < was) hits++; } ok('a boss ignores it', hits === 6, String(hits)); }
{ const { r, use, foe } = start('gooseherd', ['honk']); foe(1, 0); foe(-1, 0); foe(0, 1); const far = foe(6, 0, { range: 0 }); r.gooseT = -99; use('honk'); ok('Honk keeps everything close busy', r.hp === 1000); ok('and they are not paying attention to you', r.monsters.filter(m => g.unaware(m)).length === 3); g.wait(); ok('for 2 turns', r.hp === 1000); g.wait(); ok('and no more', r.hp < 1000); }
{ const { r, use, foe } = start('gooseherd', ['pinch']), m = foe(1, 0, { boss: true }), full = (() => { const was = r.hp; g.monsterAttack(m); return was - r.hp; })(); use('pinch', m); const was = r.hp; g.monsterAttack(m); ok('Pinch halves what it does, boss or not', Math.abs((was - r.hp) / full - 0.5) < 0.03, `${was - r.hp} of ${full}`); }
{ const { r, use, foe } = start('gooseherd', ['bread']); const t = foe(4, 0, { range: 0 }), a = foe(4, 3, { range: 0 }), b = foe(4, -3, { range: 0 }); r.gooseT = -99; use('bread', t); g.wait(); g.wait(); const c = r.goose.bread || { x: t.x, y: t.y }; ok('Bread brings them together', [a, b].every(m => g.cheb(m, t) <= 1), JSON.stringify([a, b, t].map(m => [m.x, m.y]))); ok('and nobody came for you', r.hp === 1000); }
{ const { r, use, foe } = start('gooseherd', ['throwgoose'], { splash: 1 }), m = foe(4, 0, { range: 0 }), o = foe(4, 1, { range: 0 }), at = { x: o.x, y: o.y }; r.gooseT = -99; use('throwgoose', m); ok('Throw Goose hits, and dazes', m.hp < 9999 && m.stun >= 1, `${m.hp} ${m.stun}`); ok('and Splash Landing dazes what is beside it', o.x === at.x && o.y === at.y, JSON.stringify([o.x, o.y, at])); }
{ const { r, use, foe } = start('gooseherd', ['throwgoose']), m = foe(4, 0, { range: 0 }), o = foe(4, 1, { range: 0 }), at = { x: o.x, y: o.y }; r.gooseT = -99; use('throwgoose', m); ok('without it, that one keeps coming', o.x !== at.x || o.y !== at.y); }
// Each trial's condition, met by playing: the ability itself on a boss, and then the killing blow.
for (const [cls, id, quest] of [['gooseherd', 'throwgoose', 'goosecap'], ['cartographer', 'herebe', 'mapcap'], ['publican', 'settleup', 'pubcap']]) {
  const go = did => { const { r, use, foe } = start(cls, [id]), m = foe(1, 0, { boss: true, damage: [0, 0] }); if (cls === 'publican') r.tab = [{ n: 20, t: 5 }]; if (did) use(id, m); m.hp = 1; m.dodge = 0; g.G.stats.crit = 0; for (let i = 0; i < 4 && r.monsters.includes(m); i++) g.move(1, 0); return [!r.monsters.includes(m), g.trialMiss(r, D.quests[quest])]; };
  const yes = go(true), no = go(false); ok(`${quest}: done by using it on the boss`, yes[0] && !yes[1], String(yes)); ok('and not without', no[0] && !!no[1], String(no)); }
{ const { r, s, foe } = start('gooseherd', ['throwgoose', 'pinch']), b = foe(4, 0, { boss: true }), m = foe(1, 0); const pick = g.autoAbilityPick(['pinch', 'throwgoose'], {}); ok('Auto throws it at the boss before anything else', pick?.a.id === 'throwgoose' && pick.dir === b, pick?.a.id); r.bossThrown = true; ok('the first time', g.autoAbilityPick(['pinch', 'throwgoose'], {})?.a.id === 'pinch'); }
{ const { r, use, foe } = start('gooseherd', ['restofthem']); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) foe(dx, dy); r.gooseT = -99; use('restofthem'); for (let i = 0; i < 5; i++) g.wait(); ok('The Rest of Them: four enemies busy for 6 turns', r.hp === 1000, String(r.hp)); g.wait(); ok('and then they go home', r.hp < 1000); }
{ const near = tal => { const { r, foe } = start('gooseherd', ['honk'], tal), m = foe(5, 0, { range: 6 }); for (let i = 0; i < 6; i++) g.wait(); return 9999 - m.hp; }; ok('it leaves an archer five tiles off alone', near({}) === 0); ok('until it is a Goose at Large', near({ gooseReach: 3 }) > 0); }
{ const { r } = start('gooseherd', ['honk']); g.move(1, 0); g.move(1, 0); ok('it follows you about', g.cheb(r.goose, r.p) === 1, JSON.stringify([r.goose, r.p])); ok('and it is not a summon', !(r.allies || []).length); const snap = JSON.parse(JSON.stringify(g.runSnapshot())); ok('and a saved run keeps it', !!snap.goose); }
{ const { r } = start('mage', ['missile']); g.wait(); ok('nobody else has a goose', !r.goose); ok('or a tab', !K.tabOwed()); }
process.exit(0);
