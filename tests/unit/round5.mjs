// What eight Biscuits turned up in their fifth sitting: small XP, gear sets, the no-repeat trial, crop seeds and a cat.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), gear = await import(R + 'js/gear.js'), b = await import(R + 'js/buildings.js'), farm = await import(R + 'js/farm.js'), my = await import(R + 'js/mayor.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
{ const s = sv.newSave(); g.G.save = s; s.unlocked = ['warrior', 'mage', 'fieldhand']; s.active = [...s.unlocked]; g.G.stats = g.computeStats(s);
  for (let i = 0; i < 30; i++) { s.claims = [{ name: 'Tiny', reward: { xp: 1 }, by: s.active }]; g.cashIn(0); }
  ok(s.active.every(id => s.xp[id] === 10) && s.totalXp === 30, `thirty 1 XP kills reach every class: ${JSON.stringify(s.xp)}`); }
{ const s = sv.newSave(), ids = Object.keys(D.gear.vault || {}); g.G.save = s;
  for (const [id, u] of Object.entries(D.town.carpenter.upgrades)) if (u.holds) (s.upgrades ||= []).push(id);
  const size = gear.vaultSize(s), it = (uid, slot) => ({ uid, slot, name: uid, rarity: 'common', affixes: [], stats: {}, ilvl: 1 });
  s.equip = { ring: it('a1', 'ring'), amulet: it('a2', 'amulet') }; s.gearSets = [{ name: 'A', equip: { ring: 'a1', amulet: 'a2' } }, { name: 'B', equip: { ring: 'b1', amulet: 'b2' } }];
  s.stash = [it('b1', 'ring'), it('b2', 'amulet')]; s.vault = Array.from({ length: size }, (_, i) => it('v' + i, 'ring'));
  gear.equipGearSet(s, 1); ok(size > 0 && s.vault.length === size && s.vault.every(x => x.uid[0] === 'v'), `Saved items stays at ${size}: ${s.vault.length}`);
  ok(s.stash.map(x => x.uid).sort().join() === 'a1,a2', `the other set waits in the stash: ${s.stash.map(x => x.uid)}`); }
{ const q = D.quests.ilse; ok(/ability/.test(g.trialMiss({ casts: 0 }, q)) === false && g.trialMiss({ casts: 0 }, q) !== '', `nothing pressed: ${g.trialMiss({ casts: 0 }, q)}`);
  ok(g.trialMiss({ casts: 20 }, q) === '' && g.trialMiss({ casts: 40, repeated: true }, q) !== '', 'twenty different ones count, a repeat doesn\'t'); }
{ const s = sv.newSave(); s.gold = 1000; s.supplies = { timber: 100, scrap: 100, heartwood: 50, ore: 50 }; s.clears = { warren: 1 }; const was = JSON.stringify([s.gold, s.supplies]);
  b.build(s, 'plot', 3, 21); const p = s.buildings?.[0]; ok(!!p && farm.sow(s, p, 'wheat'), 'planted'); b.takeDown(s, p.uid); ok(JSON.stringify([s.gold, s.supplies]) === was, `a planted plot gives the seed back too: ${s.gold}`); }
{ const s = sv.newSave(); s.mayor = { queue: [{ id: 'cat_again' }], log: [], next: 0 }; let n = 0; for (let i = 0; i < 3000; i++) if (my.pickEvent(s)?.id === 'cat') n++; ok(n === 0, `one cat at a time: ${n}`);
  s.mayor.queue = []; s.mayor.pending = [{ id: 'cat_racket', at: 9 }]; n = 0; for (let i = 0; i < 3000; i++) if (my.pickEvent(s)?.id === 'cat') n++; ok(n === 0, 'nor while the rest of it is on its way');
  s.mayor.pending = []; for (let i = 0; i < 5000 && !n; i++) if (my.pickEvent(s)?.id === 'cat') n++; ok(n > 0, 'and it can come round again after'); }
{ const f = D.quests.wren.goal.floors; ok(D.quests.wren.text.includes(`floors ${f[0] + 1} to ${f[1] + 1}`), D.quests.wren.text); ok(!JSON.stringify(D.quests).includes('{floors}'), 'no blanks left in quest text'); }
ok(['health', 'mana'].every(k => D.farm.ship[k] < D.items.consumables[k].price * 0.8), 'the bin never pays more for a potion than the market charges a friend');
{ const f = await import(R + 'js/fishing.js'), s = sv.newSave(); const koi = i => ({ uid: 'k' + i, id: 'koi', lb: 3 }), [id, id2] = Object.keys(D.fishing.catches).filter(k => D.fishing.catches[k].kind === 'rare');
  s.fish = { total: 200, junk: 0, counts: {}, best: {}, got: ['stool', 'bait', 'wall'], creel: [{ uid: 'c', id }, { uid: 'd', id: id2 }], wall: [{ uid: 'a', id }, { uid: 'b', id }] };
  const x = f.fishOf(s); ok(x.wall.length === 1 && x.creel.length === 3, `copies come off the wall: ${x.wall.length}, ${x.creel.length}`);
  ok(!f.mount(s, 'c') && f.mount(s, 'd') && x.wall.length === 2, 'one of each kind goes up'); }
