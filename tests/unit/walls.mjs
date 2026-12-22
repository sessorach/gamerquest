// The late dungeons' own tricks: plate armor (Bastion), curses (Fen), casters that blink (Spire), wolf packs
// (Frostfang), and few but huge guards (Deepvault). And that none of it changes what a monster's worth of dungeon pays.
const R = new URL('../../', import.meta.url).pathname; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { D } = await import(R + 'js/data.js'), { character } = await import(R + 'tools/walls.mjs'); // it loads the data too
const g = await import(R + 'js/game.js'), { G } = g;
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
const start = (id, set = {}) => { const { s } = character('grinder', 'gate', 95, 1); Object.assign(s, set); G.save = s; G.stats = g.computeStats(s); g.startRun(id); const r = G.run; r.hp = G.stats.maxHp = 5000; return r; };
// An open patch with you in the middle and one monster of this kind next to you (or 'far' tiles off).
const arena = (id, foe, far = 1, lvl = 90) => { const r = start(id), W = r.map.w; r.monsters = []; for (let y = 2; y < 16; y++) for (let x = 2; x < 22; x++) r.map.t[y * W + x] = 1; r.p = { x: 10, y: 8 }; r.items = []; r.traps = [];
  const def = { ...g.foeFor(foe, lvl), erratic: 0 }, m = { id: foe, def, x: 10 + far, y: 8, hp: 1e6, awake: true, uid: 1 }; r.monsters.push(m); r.vis?.fill?.(1); return { r, m }; };

// Everything says what it's like before you go in.
for (const id of ['bastion', 'fen', 'spire', 'frostfang', 'deepvault', 'gate']) ok(D.dungeons[id].trouble?.length > 60 && D.dungeons[id].trouble.length < 220, `${id} says what the trouble is`);
ok(!D.dungeons.warren.trouble && !D.dungeons.cinderdeep.trouble, 'the early ones have no trick');

// Plate: weapon hits do about half, a spell and an armor-finding shot do all of it.
{ const avg = (foe, plate, act) => { const was = D.monsters[foe].plate; D.monsters[foe].plate = plate; const { r, m } = arena('bastion', foe, 1, 60); G.stats.crit = 0; m.stun = 1e9; let t = 0, n = 0; for (let i = 0; i < 300; i++) { m.hp = 1e6; m.stun = 1e9; r.hp = 5000; r.mana = 99; r.cds = {}; act(r, m); t += 1e6 - m.hp; n++; } D.monsters[foe].plate = was; return t / n; };
  const bump = () => g.move(1, 0), plain = avg('knight', 0, bump), plated = avg('knight', D.monsters.knight.plate, bump); ok(plated < plain * 0.75, `plate: a hit for ${plain.toFixed(1)} does ${plated.toFixed(1)}`);
  const shoot = { ...D.classes.ranger.abilities.find(a => a.id === 'aimed'), mana: 0 }, zap = { ...D.classes.mage.abilities.find(a => a.id === 'missile'), mana: 0 };
  for (const [a, n] of [[zap, 'Magic Missile'], [shoot, 'Aimed Shot']]) { const cast = () => g.useAbility(a, [1, 0]), x = avg('knight', 0, cast), y = avg('knight', 0.5, cast); ok(x > 1 && y > x * 0.93, `${n} goes through it (${x.toFixed(1)}, ${y.toFixed(1)})`); }
  ok(D.monsters.knight.plate >= 0.4 && D.monsters.marshal.plate > 0, 'knights and their Marshal have plate'); }

// Curses: a hit that reaches Health curses you, healing does less, a potion lifts it, and it wears off by itself.
{ const { r } = arena('fen', 'drowned'); let n = 0; while (!r.curse && n++ < 60) g.wait(); ok(r.curse?.turns > 0, `the Drowned curses you (${n} turns)`);
  r.monsters = []; G.stats.maxHp = 1000; const band = D.classes.adventurer.abilities.find(a => a.id === 'bandage'), mend = c => { r.curse = c; r.hp = 100; r.cds = {}; r.kcds = {}; r.mana = 99; g.useAbility(band); return r.hp - 100; }, cursed = mend({ turns: 9 }), clean = mend(null);
  ok(clean > 5 && Math.abs(cursed - clean * (1 - D.tuning.curseCut)) <= 1, `Cursed: Bandage heals ${cursed}, not ${clean}`);
  r.curse = { turns: 5 }; r.hp = 100; r.potions = { ...(r.potions || {}), health: 1 }; g.usePotion('health'); ok(!r.curse && r.hp > 100 + 1000 * D.tuning.curseCut * 0.3, 'a Health Potion lifts it first');
  r.curse = { turns: 3 }; for (let i = 0; i < 3; i++) g.wait(); ok(!r.curse, 'and it wears off');
  r.curse = { turns: 9 }; r.hp = G.stats.maxHp; r.p = { ...r.stairs }; g.interact(); ok(!r.curse, "it doesn't follow you downstairs"); }

// Blinking: a Stormling next to you jumps off, still in sight, and not again straight away. Rooted ones stay put.
{ const { r, m } = arena('spire', 'stormling'); g.wait(); const d = Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)); ok(d >= 3 && d <= 4, `a Stormling blinks ${d} tiles off`);
  m.x = r.p.x + 1; m.y = r.p.y; g.wait(); ok(m.x === r.p.x + 1 || Math.abs(m.x - r.p.x) < 3, "it can't do it twice running");
  const b = arena('spire', 'stormling'); b.m.root = 5; g.wait(); ok(b.m.x === 11 && b.m.y === 8, 'Rooted, it stays where it is'); }

// Swarms and giants: how many there are changes, and what a dungeon's worth of them pays doesn't.
{ const pay = (id, foe) => g.shareOf(D.monsters[foe], D.dungeons[id]), few = D.dungeons.deepvault.few;
  ok(pay('frostfang', 'frostwolf') < 0.5 && pay('gate', 'voidling') < 0.6, 'small ones pay a small share'); ok(Math.abs(pay('deepvault', 'vaultguard') - 1 / few.count) < 1e-9 && pay('deepvault', 'keeper') === 1, 'huge ones pay for the ones that are missing, bosses the same as ever');
  const count = id => { let t = 0; for (let k = 0; k < 6; k++) t += start(id).monsters.length; return t / 6; };
  const wolves = count('frostfang'), vault = count('deepvault'), spire = count('spire'); ok(wolves > spire * 1.8 && vault < spire * 0.8, `monsters on a first floor: Frostfang ${wolves.toFixed(0)}, Spire ${spire.toFixed(0)}, Deepvault ${vault.toFixed(0)}`);
  const L = 95, was = D.dungeons.deepvault.few; start('deepvault'); const big = g.foeFor('vaultguard', L); delete D.dungeons.deepvault.few; const small = g.foeFor('vaultguard', L); D.dungeons.deepvault.few = was; ok(big.hp > small.hp * 2 && big.xp === small.xp, `a Vault Guardian has ${big.hp} Health, not ${small.hp}`); }
// Battle Rhythm: the Warrior's extra mana comes on every other hit, whether your Guard soaks it or not.
{ const { r, m } = arena('bastion', 'knight', 1, 60); G.stats.dodge = 0; m.def.damage = [1, 1]; const per = G.stats.manaOnHurt, hit = () => { r.mana = 0; r.hp = 5000; m.stun = 0; g.wait(); return Math.floor(r.mana); };
  const pts = G.save.talents.warrior.battlerhythm; ok(pts > 0 && G.stats.tal.rhythm === pts, `points in Battle Rhythm count (${pts} spent, ${G.stats.tal.rhythm} extra)`);
  G.stats.tal.rhythm = 0; const plain = [hit(), hit(), hit()]; ok(plain.every(n => n === per), `a hit gives a Warrior ${per} mana without it (${plain})`);
  G.stats.tal.rhythm = 3; r.rhythm = false; const four = [hit(), hit(), hit(), hit()]; ok(four.join() === [per + 3, per, per + 3, per].join(), `and ${four} with all three ranks`);
  r.ward = 99; const soaked = [hit(), hit()]; ok(soaked.join() === [per + 3, per].join(), `the same when Guard takes it (${soaked})`); }
console.log(bad ? `${bad} FAIL` : 'all ok'); process.exit(bad ? 1 : 0);
