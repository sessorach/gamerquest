// The "better gear" tip only names pieces that leave you better off, and a clear keeps count of what it brought home.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), gear = await import(R + 'js/gear.js');
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const s = sv.newSave(); s.unlocked = ['warrior']; s.active = ['warrior']; s.xp.warrior = g.classXpFor('warrior', 40); s.totalXp = g.xpFor(40); g.G.save = s;
const make = (slot, ilvl, want) => { for (let i = 0; i < 20000; i++) { const it = gear.makeItem(ilvl, 'rare', 0, slot); if (it.rarity === 'rare' && want(g.computeStats({ ...s, equip: { [slot]: it } }))) return it; } };
const bare = g.computeStats(s), slot = 'feet' in D.gear.slots || D.gear.slots.includes('feet') ? 'feet' : 'boots';
const say = x => gear.itemLines(x).join(', '); const tough = make(slot, 44, c => c.maxHp > bare.maxHp + 6), thin = make(slot, 53, c => c.maxHp <= bare.maxHp && c.armor <= bare.armor && c.spellAll === bare.spellAll && c.crit + c.dodge < bare.crit + bare.dodge + 0.06);
s.equip[slot] = tough; s.stash = [thin]; const now = g.computeStats(s), tougher = make(slot, 100, c => c.maxHp > now.maxHp && c.armor >= now.armor + 1);
ok(tough && thin && tougher, `made three pairs of boots: ${[tough, thin, tougher].map(x => x && `${x.name} (${say(x)})`).join('; ')}`);
ok(gear.stashUpgrades(s).length === 1, 'by level alone the thin pair looks better');
ok(gear.stashUpgrades(s, g.gainsFrom(s)).length === 0, `but it would cost Health, so the tip leaves it out (${say(tough)} against ${say(thin)})`);
s.stash = [thin, tougher]; ok(gear.stashUpgrades(s, g.gainsFrom(s))[0] === tougher, 'and names the pair that helps');
// Hauls: an average that leans on the last few clears.
for (const n of [10, 20]) { g.startRun('warren'); g.G.run.supply = n; g.endRun('victory'); }
ok(s.hauls.warren === 13, `two clears, 10 then 20 Scrap: ${s.hauls.warren}`); g.startRun('warren'); g.G.run.supply = 90; g.endRun('death'); ok(s.hauls.warren === 13, "a fall doesn't count");
// A ring is judged against the weaker of the two you've got on.
s.equip = {}; const ring = (n, ilvl, hp) => { let it; do it = gear.makeItem(ilvl, 'rare', 0, 'ring'); while (it.rarity !== 'rare' || (g.computeStats({ ...s, equip: { ring: it } }).maxHp - bare.maxHp > 0) !== hp); return Object.assign(it, { name: n, ilvl }); };
s.equip.ring = ring('Good', 72, true); s.equip.ring2 = ring('Weak', 30, false); s.stash = [ring('Fair', 60, true)];
ok(gear.stashUpgrades(s, g.gainsFrom(s))[0]?.name === 'Fair', 'a ring better than your weaker one is worth a mention');
ok(gear.slotFor(s.equip, s.stash[0]) === 'ring2' && gear.slotFor({ ring: s.equip.ring2, ring2: s.equip.ring }, s.stash[0]) === 'ring' && gear.slotFor({ ring: s.equip.ring }, s.stash[0]) === 'ring2', 'equipping a ring goes on a bare finger, or over the weaker one');
s.equip.ring2 = { ...s.stash[0], uid: 'fine', name: 'Fine', ilvl: 71 }; ok(!gear.stashUpgrades(s, g.gainsFrom(s)).length, "but not one that's no better than the weaker of them"); // the same rolls, so luck can't make it better
// What counts as better follows what's on your bar: a sword's no good to someone who throws Magic Missiles.
{ const c = sv.newSave(); c.unlocked = c.active = ['mage']; c.xp.mage = g.classXpFor('mage', 40); c.totalXp = g.xpFor(40); g.G.save = c; g.barAbilities(c, g.computeStats(c));
  const put = (b, base, stats, o = {}) => ({ uid: base + Math.random(), base, slot: D.gear.bases[base].slot, rarity: 'rare', ilvl: 40, name: b, stats, affixes: [], ...o });
  c.equip = { weapon: put('Wand hand', 'shortsword', { spell: 4 }, { damage: [8, 12] }), offhand: put('Tome', 'tome', { spellPct: 0.1, spell: 4 }) };
  c.stash = [put('Bigger Sword', 'shortsword', {}, { ilvl: 60, damage: [12, 17] }), put('Buckler', 'buckler', { armor: 1 }, { ilvl: 60 })];
  const cast = ['missile', 'arcaneblast', 'breath', null, null], swing = ['iron', 'cleave', 'breath', null, null], marks = () => gear.stashUpgrades(c, g.gainsFrom(c)).map(i => i.name).join();
  c.bar = cast; ok(marks() === '', `with spells on the bar, neither a sword nor a buckler is worth losing spell power for (${marks() || 'none'})`);
  c.unlocked = c.active = ['warrior']; c.xp.warrior = c.xp.mage; c.bar = swing; ok(marks().includes('Bigger Sword'), `with Iron Strike and Cleave on it, the sword is (${marks()})`);
  // The more of something you've got, the less another point of it is worth.
  c.unlocked = c.active = ['mage']; c.bar = cast; const gain = stats => g.gearWorth(c).gain(put('x', 'ring', stats), 'ring'), a = gain({ spell: 1 }); c.equip.amulet = put('Heap', 'amulet', { spell: 20 }); const b = gain({ spell: 1 }); ok(b < a * 0.6, `a point of spell power is worth ${a.toFixed(1)} Health, and ${b.toFixed(1)} once you've stacked it`);
  c.equip.amulet = put('Dodgy', 'amulet', { dodge: 0.5 }); ok(gain({ dodge: 0.05 }) === 0, 'and dodge past the cap is worth nothing'); delete c.equip.amulet;
  // Selling everything at once: what's better by level or by the sum stays, and so does what you had made.
  const worse = put('Dull Cap', 'cap', {}, { slot: 'helmet', ilvl: 30 }), low = put('Low Cap', 'cap', { maxHp: 40 }, { ilvl: 34 }), made = put('Made Ring', 'ring', {}, { made: true, ilvl: 10 });
  c.equip.helmet = put('My Cap', 'cap', { maxHp: 10 }); for (const k of ['ring', 'ring2']) c.equip[k] = put(k, 'ring', { maxHp: 15 }); c.stash = [worse, low, made]; const held = gear.holdBack(c, g.gainsFrom(c));
  ok(held.includes(low) && held.includes(made) && !held.includes(worse), `kept back: ${held.map(i => i.name).join(', ')}`); g.G.save = s; }
// Plenty of names, so three rare caps in your stash aren't all called the same thing.
{ const names = new Set(); for (let i = 0; i < 4000; i++) { const it = gear.makeItem(50, 'rare', 0, 'helmet'); if (it.rarity === 'rare') names.add(it.name); } ok(names.size >= 30, `${names.size} names for a rare cap`); }
// With the weapon filter on, weapons are grouped by type, best level first in each.
{ const w = (base, ilvl) => ({ base, ilvl }), l = gear.byKind([w('bow', 40), w('mace', 60), w('bow', 90), w('shortsword', 5), w('mace', 100)]).map(x => x.base + x.ilvl).join(' ');
  ok(/bow90 bow40/.test(l) && /mace100 mace60/.test(l), `weapons by type: ${l}`); }
