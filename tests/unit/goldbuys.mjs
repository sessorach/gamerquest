// The big gold purchases: the cart, crates, commissions, the feast, the statue and upstairs.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
(await import(R + 'js/scale.js')).stretchDungeons();
const g = await import(R + 'js/gold.js'), sv = await import(R + 'js/save.js'), b = await import(R + 'js/buildings.js'), tw = await import(R + 'js/town.js'), rm = await import(R + 'js/rooms.js'), gear = await import(R + 'js/gear.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const s = sv.newSave();
ok(!g.traderOpen(s) && g.cart(s) === null && g.buyCrate(s, 'scrap', 1) === 0, 'nothing for sale before the Grove');
s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.gold = 100;
const c = g.cart(s), first = c.item, price = g.cartPrice(first);
ok(first.rarity === 'unique' && price >= 3000 && price <= 8000, `a named item for ${price}`);
ok(g.cart(s).item === first && !g.buyCart(s) && s.gold === 100, 'it stays put, and you can\'t buy it broke');
g.holdCart(s); for (let i = 0; i < 20; i++) b.townTrip(s); ok(g.cart(s).item === first, 'held through 20 trips away');
g.holdCart(s); ok(g.cart(s).item === first && g.cartLeft(s) === 1, 'letting it go leaves you a trip to change your mind'); b.townTrip(s); ok(g.cart(s).item.unique !== first.unique, 'then it changes');
s.gold = 10000; const it = g.cart(s).item, p2 = g.cartPrice(it); ok(g.buyCart(s) === it && s.gold === 10000 - p2 && s.stash.includes(it) && !g.buyCart(s), 'bought once, for its price');
for (let i = 0; i < 4; i++) b.townTrip(s); ok(!g.cart(s).sold && g.cart(s).item.unique !== it.unique, 'and restocked after 4 trips');
for (let i = 0; i < 300; i++) { s.cart.until = 0; const u = D.gear.uniques[g.cart(s).item.unique]; if (u.noDrop || u.noRandom || (u.minIlvl || 0) > g.cart(s).item.ilvl) { ok(false, 'sold a boss\'s item: ' + u.name); break; } }
// crates
ok(g.crateKinds(s).join() === 'scrap,timber,ore,heartwood', 'crates only from cleared dungeons'); s.gold = 1e6; s.supplies = {};
ok(g.buyCrate(s, 'rime', 1) === 0, 'not from ones you haven\'t'); ok(g.buyCrate(s, 'scrap', 5) === 5 && g.buyCrate(s, 'heartwood', 50) === 15 && g.buyCrate(s, 'ore', 1) === 0, '20 at once, all kinds together');
ok(s.gold === 1e6 - 5 * g.cratePrice('scrap') - 15 * g.cratePrice('heartwood') && s.supplies.heartwood === 15, 'paid for'); b.townTrip(s); ok(g.cratesLeft(s) === 0, 'a trip on its own brings no more');
s.clock = (s.clock || 0) + 3; ok(g.cratesLeft(s) === 12, 'four more a floor'); g.buyCrate(s, 'ore', 2); ok(g.cratesLeft(s) === 10, 'less what you buy'); s.clock += 50; ok(g.cratesLeft(s) === 20, 'up to a full load'); s.crates = { trip: s.trips, n: 20 }; ok(g.cratesLeft(s) === 20, 'and a save from before starts full');
// turning round at the door isn't a trip: nothing in town moves on
{ const t = s.trips, u = s.cart.until, gold = s.gold; ok(b.townTrip(s, 0).length === 0 && s.trips === t && s.cart.until === u && s.gold === gold, 'no floor cleared, no trip'); }
// no buying crates, working them and selling the goods for a profit
const val = {}, V = k => val[k] ?? (D.buildings.supplies[k]?.dungeon && !D.buildings.supplies[k].ingredient ? g.cratePrice(k) : 0);
for (let i = 0; i < 4; i++) for (const x of Object.values(D.buildings.buildings)) if (x.converts) { const [o, n] = Object.entries(x.converts.out)[0]; val[o] = Object.entries(x.converts.in).reduce((t, [k, m]) => t + V(k) * m, 0) / n; }
for (const [k, v] of Object.entries(val)) if (v > 0) ok(v > (D.farm.ship[k] || 0), `${k}: ${Math.round(v)} to make from crates, sells for ${D.farm.ship[k]}`);
// commissions
for (const slot of D.gear.slots) for (const kind of g.commissionKinds(slot)) for (const [id, a] of g.commissionBonuses(kind)) { let good = true; for (let i = 0; i < 25; i++) { s.gold = 1e6; const x = g.commission(s, kind, id); good &&= x && x.slot === slot && x.base === kind && x.rarity === 'rare' && x.affixes[0] === id && x.stats[a.stat] > 0 && new Set(x.affixes).size === x.affixes.length && x.affixes.length >= 2; } if (!good) ok(false, `commission ${kind} ${id}`); }
ok(g.commissionKinds('weapon').length === 7 && !g.commissionBonuses('staff').some(([, a]) => a.stat === 'damage') && g.commissionBonuses('maul').some(([, a]) => a.stat === 'damage'), 'any kind of weapon to order, and no weapon damage on a staff');
{ s.gold = 1e6; s.name = 'Tess'; const x = g.commission(s, 'cap', 'vigor'); s.name = ''; const y = g.commission(s, 'cap', 'vigor'); ok(x.name === "Tess's Leather Cap" && x.made && y.made && /Leather Cap$/.test(y.name) && !/'s Leather/.test(y.name.replace(/^(Widow|Hunter)'s/, '')), `made for you, with your name on: ${x.name}, or ${y.name} without one`); }
s.gold = 10; ok(!g.commission(s, 'ring', 'vigor') && s.gold === 10, 'commissions cost gold'); s.gold = 1e6; ok(!g.commission(s, 'ring', 'sharp') && s.gold === 1e6, 'no bonus that slot can\'t have');
// feast
const p = g.feastPrice(s), run = () => b.townEffects(s).run; ok(p === 5000 && !run().rareFind && g.holdFeast(s) && !g.holdFeast(s) && s.gold === 1e6 - 5000, 'one feast at a time');
ok(run().rareFind === 1 && !run().goldFind, 'rares twice as often, and no extra gold'); let lines = []; for (let i = 0; i < 5; i++) { ok(run().rareFind === 1, `run ${i + 1}`); lines = b.townTrip(s); } ok(!run().rareFind && lines.some(l => /feast/.test(l)) && g.feastPrice(s) > p, 'gone after 5 runs, and the next costs more');
{ // 'Twice as often' has to be true, whatever else you have, and for the better drops from elites and bosses.
  const share = (min, luck, rares) => { let n = 0; const N = 60000; for (let i = 0; i < N; i++) if (['rare', 'unique'].includes(gear.makeItem(44, min, luck, null, rares).rarity)) n++; return n / N; };
  for (const [min, luck] of [['normal', 0], ['normal', 0.5], ['magic', 0]]) { const x = share(min, luck, 1) / share(min, luck, 0); ok(x > 1.88 && x < 2.12, `${min}, luck ${luck}: ${x.toFixed(2)} times as many`); }
  ok(share('rare', 0, 1) === 1 && gear.makeItem(44, 'unique', 0, null, 1).rarity === 'unique', 'sure things stay sure'); }
s.mayor = { opinion: {}, queue: [] }; g.holdFeast(s); ok(Object.values(s.mayor.opinion).every(n => n === 4), 'everyone likes the mayor more');
// statue
ok(!g.buyStatue(s), 'no statue before the Underways'); s.clears.underways = 1; ok(g.buyStatue(s).name === 'Small statue' && g.statueSize(s) === 1, 'a small one first'); g.carve(s, 'x'.repeat(99)); ok(s.statue.line.length === 60, 'the plaque has room for 60');
g.buyStatue(s); g.buyStatue(s); ok(s.statue.size === 3 && s.statue.line && !g.buyStatue(s), 'three sizes, and the line stays');
const t = tw.makeTown(null, s), pip = { name: 'Pip', x: 1, y: 1, lines: ['a', 'b'] }, said = [0, 1, 2, 3, 4].map(() => tw.nextLine(t, pip, s)); ok(said[1] === D.gold.statue.says.Pip[2] && said[4] === said[1] && said[0] === 'a', 'Pip has opinions about it');
for (const n of Object.keys(D.gold.statue.says)) ok(D.town.folk.some(f => f.name === n) && D.gold.statue.says[n].length === 3, `${n} is in town, with a line for each size`);
// upstairs
ok(!g.buyUpstairs(s, 'bath'), 'stairs first'); let spent = s.gold; ok(g.buyUpstairs(s, 'stairs') && !g.buyUpstairs(s, 'stairs'), 'mend the stairs once');
for (const r of D.gold.upstairs.rooms) g.buyUpstairs(s, r.id); const room = rm.makeRoom('upstairs', s, null); ok(room.rug && room.objs.length === D.gold.upstairs.rooms.length, 'everything turns up in the room');
const free = (x, y) => !room.block[y * room.w + x]; ok(room.objs.every(o => [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => free(o.x + dx, o.y + dy))) && free(room.p.x, room.p.y), 'and you can get to all of it');
ok(JSON.stringify(b.townEffects(s)) === JSON.stringify(b.townEffects({ ...s, upstairs: [] })), 'none of it does anything');
console.log(bad ? `${bad} FAIL` : 'all ok'); process.exit(bad ? 1 : 0);
