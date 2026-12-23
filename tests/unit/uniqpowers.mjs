// What makes each unique worth equipping: it has everything a plain item of its kind has, as much on top as a rare, and a power that does what it says.
import * as g from '../../js/game.js';
import * as gear from '../../js/gear.js';
import { D } from '../../js/data.js';
import { statAt } from '../../js/scale.js';
import { character, BUILDS } from '../../tools/walls.mjs';
const ok = (c, n, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), { G } = g, U = D.gear.uniques, A = D.gear.affixes, L = 60;
const PLAIN = new Set([...Object.values(A).map(a => a.stat), 'spellPct', 'manaOnKill']);

// On paper. A bonus counts as how many of a rare's it's worth.
for (const [id, u] of Object.entries(U)) {
  const it = gear.makeUnique(id, L), base = D.gear.bases[u.base].stats || {}, short = Object.keys(base).filter(k => it.stats[k] < statAt(k, base[k], L)); if (short.length) ok(false, `${u.name} has less than a plain one`, short.join());
  const worth = Object.entries(u.stats).reduce((n, [k, v]) => { const a = Object.values(A).find(a => a.stat === k); return n + (a ? statAt(k, v, L) / statAt(k, a.value, L) : 0); }, 0), powers = Object.keys(u.stats).filter(k => !PLAIN.has(k));
  if (!u.noDrop && worth + powers.length * 0.9 < 2.4) ok(false, `${u.name} comes to as much as a rare`, worth.toFixed(1)); if (worth > 4) ok(false, `${u.name} isn't two rares`, worth.toFixed(1));
}
ok(true, `${Object.keys(U).length} uniques: each has what a plain one has, and about a rare's worth on top`);
// Old ones in a save get the new stats.
{ const was = { ...gear.makeUnique('wolfskin', 40), stats: { maxHp: 9, dodge: 0.03 } }, now = gear.makeUnique('wolfskin', 40); gear.fixOldGear(was); ok(JSON.stringify(was.stats) === JSON.stringify(now.stats), 'one you already have gets reworked too'); }
// Every kind of build has something to be glad of in every slot. Rares vary a lot, so it's against eight of them, and a unique has to beat at least half.
{ const none = [], N = 8; for (const b of Object.keys(BUILDS)) { const wins = {}; for (let i = 0; i < N; i++) { const { s } = character(b, 'spire', 80, i), w = g.gearWorth(s); for (const [id, u] of Object.entries(U)) { const sl = D.gear.bases[u.base].slot; if (u.noDrop || !['helmet', 'chest', 'gloves', 'boots', 'ring', 'amulet'].includes(sl)) continue; (wins[sl] ||= {})[id] = (wins[sl][id] || 0) + (w.gain(gear.makeUnique(id, s.equip[sl].ilvl), sl) > 0); } }
    for (const [sl, o] of Object.entries(wins)) { const n = Object.values(o).filter(x => x >= N / 2).length; if (n < 1) none.push(`${b} ${sl} ${JSON.stringify(o)}`); } }
  ok(!none.length, 'every build has a unique that beats a good rare, for each slot', none.join(', ')); }

// In a fight. One of you, some goblins with a lot of Health, and dice that come up how we say.
const real = Math.random; let roll = 0.5; Math.random = () => roll;
const setup = (unique, n = 1, o = {}) => {
  roll = 0.5; const s = character('grinder', 'spire', 80, 1).s; roll = 0.5; s.talents = {}; s.active = o.classes || []; if (o.bar) s.bar = o.bar; for (const k of Object.keys(s.equip)) delete s.equip[k];
  if (o.weapon) s.equip.weapon = { uid: 'w', base: 'shortsword', slot: 'weapon', rarity: 'normal', ilvl: 80, name: 'Sword', damage: [100, 100], stats: {}, affixes: [] };
  if (unique) { const it = gear.makeUnique(unique, 80); s.equip[it.slot] = it; } G.save = s; G.onEnd = () => {}; roll = 0.31; Math.random = real; g.startRun('warren'); Math.random = () => roll; const r = G.run; G.stats = g.computeStats(s); r.hp = G.stats.maxHp;
  for (let y = r.p.y - 3; y <= r.p.y + 3; y++) for (let x = r.p.x - 3; x <= r.p.x + 3; x++) if (r.map.t[y * r.map.w + x] !== undefined) r.map.t[y * r.map.w + x] = r.map.t[r.p.y * r.map.w + r.p.x];
  const spots = [[1, 0], [1, 1], [0, 1], [-1, 1]]; r.items = []; r.monsters = r.monsters.slice(0, 1).flatMap(m => spots.slice(0, n).map(([dx, dy], i) => ({ ...m, uid: 900 + i, elite: null, carry: null, x: r.p.x + dx, y: r.p.y + dy, hp: 5000, awake: true, def: { ...m.def, name: 'Dummy', hp: 5000, armor: 0, dodge: 0, plate: 0, damage: [20, 20], elite: false, boss: false, ...(o.def || {}) } })));
  return { r, s, m: r.monsters }; };
const plainCrit = 0.99, hit = () => { roll = plainCrit; const m = G.run.monsters[0], was = m.hp; g.move(1, 0); return was - m.hp; }; // a roll of 0.99 never crits or dodges
const G0 = () => G.stats;
{ const a = setup('diggergloves', 1, { weapon: 1 }), n = hit(), b = setup('diggergloves', 1, { weapon: 1, def: { elite: true } }), e = hit(); ok(Math.abs(e / n - 1.15) < 0.02, "Gravedigger's Gloves hit elites harder", `${n} ${e}`); }
{ setup('duellist', 1, { weapon: 1 }); const one = hit(); setup('duellist', 2, { weapon: 1 }); const two = hit(); ok(Math.abs(one / two - 1.25) < 0.02, "the Duellist's Guard likes a fair fight", `${one} ${two}`); }
{ const { m } = setup('gravelchoir', 2); const h = hit(); ok(m[1].hp < 5000 && Math.abs((5000 - m[1].hp) * 2 - h) <= 1, 'Gravel Choir always carries on into the next one', `${h} ${5000 - m[1].hp}`); }
{ setup('oldmolar', 1, { def: { armor: 30, plate: 0.5 } }); const h = hit(); setup('oldmolar'); ok(Math.abs(h - hit()) <= 1, 'Old Molar goes through armor and plate'); }
{ const plain = (setup(null, 1, { weapon: 1 }), hit()); setup('ramsbrow', 1, { weapon: 1 }); const h = hit(); ok(h === plain + Math.round(G0().armorHit * G0().armor) && h > plain, "Ram's Brow hits with your armor", `${plain} ${h}`); }
{ const { r } = setup('leechring', 1, { weapon: 1, def: { damage: [1, 1] } }); r.hp = 10; hit(); ok(r.hp > 12, 'the Leech Ring drinks', String(r.hp)); }
{ const { r, m } = setup('kindling', 1, { weapon: 1 }); r.sureCrit = true; hit(); ok(m[0].burn?.dmg > 0, 'a crit with the Kindling Band sets it Burning'); }
{ const { r, m } = setup('whisperstring', 2); r.sureCrit = true; roll = 0.99; g.shootAt(m[0]); ok(m[1].hp < 5000 && m[1].hp > m[0].hp, "Whisperstring's crits hit what's next to it as well", `${m[0].hp} ${m[1].hp}`); }
{ const { r, m } = setup('featherstep', 1, { weapon: 1 }); roll = 0; g.monsterAttack(m[0]); ok(r.sureCrit && m[0].hp < 5000, 'Featherstep Boots: dodge, hit back, and the next one is a crit', String(m[0].hp)); }
{ const { r, m } = setup('lasthope'); roll = 0.99; r.hp = 5; g.monsterAttack(m[0]); const one = r.hp; g.monsterAttack(m[0]); ok(one === 1 && r.over && r.hp === 0, "Cobbler's Last Hope keeps you standing, once a floor", `${one} ${r.hp}`); }
{ const took = n => { const { r, m } = setup('ashplate', n); roll = 0.99; const was = r.hp; g.monsterAttack(m[0]); return was - r.hp; }, a = took(1), b = took(4); ok(b < a, "the Marshal's Plate likes a crowd", `${a} ${b}`); }
{ const { r } = setup('mirelocket'); r.hp = G0().maxHp; r.ward = 0; g.heal(10); ok(r.ward > 0, "the Mire Mother's Locket turns spare healing into Guard"); }
{ const cd = u => { const { s } = setup(u, 1, { classes: ['warrior'] }); return g.computeStats(s).abilities.find(a => a.id === 'charge').cooldown; }; ok(cd('patroncrown') === cd(null) - 1, "the Patron's Crown takes a turn off", `${cd('patroncrown')} ${cd(null)}`); }
{ const wolf = u => { const { r } = setup(u, 1, { classes: ['druid'], bar: ['callwolf'] }); G.save.xp.druid = g.classXpFor('druid', 60); G.stats = g.computeStats(G.save); r.mana = 99; roll = 0.5; g.useAbility(G0().abilities.find(a => a.id === 'callwolf')); return r.allies?.[0]?.max || 0; }, a = wolf(null), b = wolf('shepherdbell'); ok(a > 0 && Math.abs(b / a - 1.35) < 0.05, "the Shepherd's Bell makes a wolf a third stronger", `${a} ${b}`); }
{ const { r, m } = setup('stormtome', 1, { classes: ['mage'], bar: ['missile'] }); r.mana = 99; G0().echo = 1; roll = 0.6; const was = m[0].hp; g.useAbility(G0().abilities.find(a => a.id === 'missile'), m[0]); ok(r.did?.damage?.['Spell Echo'] > 0, 'the Stormglass Tome: a spell can hit twice', JSON.stringify(r.did?.damage)); }
{ const up = u => { const { r } = setup(u); r.hp = 1; r.monsters = []; r.stairs = { ...r.p }; Math.random = real; g.interact(); Math.random = () => roll; return r.hp; }, a = up(null), b = up('sevenleague'); ok(b > a + 10, 'Seven-League Shoes: the stairs do you more good', `${a} ${b}`); }
// A talent and a unique can use the same name for different things, and don't add to each other.
{ const { s } = setup('firstblood', 1, { classes: ['esotericist'] }); const was = g.computeStats(s).freshPct; s.xp.esotericist = g.classXpFor('esotericist', 100); s.talents = { esotericist: Object.fromEntries(D.talents.trees.esotericist.tiers.flat().filter(t => JSON.stringify(t).includes('freshPct')).map(t => [t.id, 1])) }; ok(g.computeStats(s).freshPct === was, 'First Blood and the Esotericist keep out of each other\'s way'); }
Math.random = real;
