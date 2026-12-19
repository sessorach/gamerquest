const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), f = await import(R + 'js/farm.js'), ck = await import(R + 'js/cooking.js'), mu = await import(R + 'js/museum.js'), gear = await import(R + 'js/gear.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const s = sv.newSave(); s.clears = { warren: 3, briarwood: 2, mine: 1, grove: 1 }; s.upgrades = ['chorewheel', 'tavern', 'museum', 'forge', 'rod'];
// Cooking: Keep it coming needs the spoke.
const meal = Object.keys(D.cooking.meals)[0]; s.meals = [{ id: meal, runs: 1 }]; s.mealKeep = { [meal]: true }; s.supplies = { fish: 99, veg: 99, eggs: 99, honey: 99, timber: 99 };
let lines = ck.mealTrip(s); ok(!s.meals.length && !lines.some(l => /cooked another/.test(l)), 'no spoke: the meal wears off');
s.upgrades.push('chorecook'); s.meals = [{ id: meal, runs: 1 }]; lines = ck.mealTrip(s); ok(s.meals.length === 1 && lines.some(l => /cooked another/.test(l)), 'cooking spoke: Hilde cooks another');
s.chores = { chorecook: false }; s.meals = [{ id: meal, runs: 1 }]; ck.mealTrip(s); ok(!s.meals.length, 'spoke switched off: wears off'); s.chores = {};
// Donations.
s.fish = { got: [], creel: [], total: 4, junk: 1, counts: { perch: 3, boot: 1 }, best: {}, wall: [] };
s.slain = { goblin: 40, rat: 30 };
const before = ['fish', 'junk', 'beasts'].map(w => mu.progress(s, w).can);
s.upgrades.push('choredonate'); lines = f.runChores(s, { charLevel: 30 });
const after = ['fish', 'junk', 'beasts'].map(w => mu.progress(s, w).can);
ok(before.some(n => n > 0) && after.every(n => n === 0) && lines.some(l => /museum/.test(l)), `donations: ${before} -> ${after} | ${lines.join(' ')}`);
// Route.
ok(f.routeNext(s, 'mine') === 'mine', 'no route board: same dungeon');
s.upgrades.push('route'); ok(f.routeNext(s, 'mine') === 'mine', 'route board, nothing ticked: same dungeon');
s.route = ['warren', 'mine', 'grove', 'fen']; ok(f.routeNext(s, 'warren') === 'mine' && f.routeNext(s, 'mine') === 'grove' && f.routeNext(s, 'grove') === 'warren' && f.routeNext(s, 'briarwood') === 'mine', 'route: next ticked, wraps, skips uncleared');
// Gambling.
s.upgrades.push('choregamble'); s.gold = 30000; s.gambling = { floor: 20000, slots: ['ring', 'amulet'] }; const st0 = s.stash.length;
const better = it => it.rarity === 'rare';
lines = f.runChores(s, { charLevel: 30, price: gear.sellPrice, better });
ok(s.gold >= 20000 - 1 && s.gold < 30000 && lines.some(l => /wager box/.test(l)), `gambling stops at the floor: gold ${s.gold} | ${lines.join(' ')}`);
ok(s.stash.slice(st0).every(it => it.rarity === 'rare' && ['ring', 'amulet', 'ring2'].includes(it.slot)), 'only upgrades kept, picked slots only');
s.gold = 20000 + 50; lines = f.runChores(s, { charLevel: 30, price: gear.sellPrice, better }); ok(!lines.some(l => /wager box/.test(l)), 'under the floor: no gambling');
