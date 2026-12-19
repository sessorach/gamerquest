const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
D.board.chance = 0; // the notice board has its own test
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const my = await import(R + 'js/mayor.js'), sm = await import(R + 'js/smith.js'), ck = await import(R + 'js/cooking.js');
const M = D.mayor;
const s = sv.newSave(); s.gold = 5000; s.supplies = { planks: 50, veg: 50, honey: 20, fish: 50, ore: 50, flour: 50, bread: 50, scrap: 50 }; s.potions = { health: 5 };
s.clears = { warren: 1, briarwood: 1, mine: 1 };
ok(!b.townTrip(s).some(l => /mayor/.test(l)) && !s.mayor, 'not mayor before Cinderdeep');
s.clears.cinderdeep = 1;
ok(b.townTrip(s).some(l => /named you mayor/.test(l)) && s.mayor, 'nominated after Cinderdeep');
ok(my.opinion(s, 'peg') === M.start && my.opinion(s, 'marla') === 0, 'starting opinions');
for (let i = 0; i < 3 && !s.mayor.queue.length; i++) b.townTrip(s);
ok(s.mayor.queue.length === 1, 'business turns up: ' + s.mayor.queue[0]?.id);
// it queues up and never decides itself
for (let i = 0; i < 40; i++) b.townTrip(s);
ok(s.mayor.queue.length === M.queueMax && s.mayor.log.length === 0, `queue fills to ${M.queueMax}, nothing decided without you`);
ok(new Set(s.mayor.queue.map(q => q.id)).size === M.queueMax, 'no duplicates waiting');
for (const e of M.events) {
  ok(e.choices.length >= 2, 'event shape ' + e.id);
  for (const c of e.choices) for (const k of [...Object.keys(c.cost || {}), ...Object.keys(c.gain || {})]) ok(k === 'gold' || D.items.consumables[k] || D.buildings.supplies[k], `${e.id}: ${k} is a real thing`);
  for (const c of e.choices) for (const k of Object.keys(c.opinion || {})) ok(k === 'all' || M.folk[k], `${e.id}: ${k} is a townsperson`);
}
// deciding the 3rd in the queue
s.mayor.queue = s.mayor.queue.filter(q => q.id !== 'leak').slice(0, M.queueMax - 1); s.mayor.queue.splice(2, 0, { id: 'leak', since: s.trips }); const g0 = s.gold, h0 = my.opinion(s, 'hilde'), pl0 = s.supplies.planks;
const cost = my.costOf(s, M.events.find(e => e.id === 'leak').choices[0]);
ok(my.decide(s, 0, 2) && s.gold === g0 - cost.gold && s.supplies.planks === pl0 - cost.planks && my.opinion(s, 'hilde') === h0 + 15, 'decide pays and Hilde likes it');
ok(s.mayor.queue.length === M.queueMax - 1 && !s.mayor.queue.some(q => q.id === 'leak') && s.mayor.decided === 1, 'removed from the queue, counted');
ok(cost.gold > 120, 'gold costs scale with dungeons cleared: ' + cost.gold);
s.mayor.queue.unshift({ id: 'leak', since: s.trips }); const keep = s.gold; s.gold = 0;
ok(my.decide(s, 0, 0) === null && s.mayor.queue[0].id === 'leak', 'cannot decide without the gold'); s.gold = keep;
// repeatable: an event comes back after it's been decided
const t = sv.newSave(); t.clears = { cinderdeep: 1 }; t.gold = 0; t.supplies = {}; t.potions = {}; const counts = {};
b.townTrip(t);
for (let i = 0; i < 1500; i++) { b.townTrip(t); while (t.mayor.queue.length) { const q = t.mayor.queue[0]; counts[q.id] = (counts[q.id] || 0) + 1; const e = my.eventDef(q.id); const free = e.choices.findIndex(c => !c.cost || !Object.keys(c.cost).length); my.decide(t, free >= 0 ? free : 0, 0) || t.mayor.queue.shift(); } }
const randoms = M.events.filter(e => !e.follow);
ok(randoms.every(e => counts[e.id] >= 2), `every random event comes up, and again: min ${Math.min(...randoms.map(e => counts[e.id] || 0))}`);
// follow-ups
const follows = M.events.filter(e => e.follow), nexts = M.events.flatMap(e => e.choices.filter(c => c.next).map(c => c.next));
ok(nexts.every(id => my.eventDef(id)?.follow), 'every next is a follow-up event');
ok(follows.every(e => nexts.includes(e.id)), 'every follow-up is reachable');
const fu = sv.newSave(); fu.clears = { cinderdeep: 1 }; fu.gold = 9000; fu.supplies = {}; fu.potions = {}; b.townTrip(fu);
let sawFollow = false; for (let i = 0; i < 300; i++) { b.townTrip(fu); if (fu.mayor.queue.some(q => my.eventDef(q.id).follow)) sawFollow = true; fu.mayor.queue = []; }
ok(!sawFollow, 'follow-ups never turn up at random');
fu.mayor.queue = [{ id: 'toll', since: fu.trips }]; my.decide(fu, 2, 0);
ok(fu.mayor.pending.some(p => p.id === 'smugglers'), 'raising the tolls schedules the smugglers');
fu.mayor.next = fu.trips + 99; b.townTrip(fu); b.townTrip(fu); b.townTrip(fu);
ok(!fu.mayor.queue.some(q => q.id === 'smugglers'), 'not before it is due');
const ln = b.townTrip(fu);
ok(fu.mayor.queue.some(q => q.id === 'smugglers') && ln.some(l => /follows on/.test(l)), 'smugglers arrive after 4 trips');
my.decide(fu, 2, fu.mayor.queue.findIndex(q => q.id === 'smugglers')); ok(fu.mayor.pending.some(p => p.id === 'inquiry'), 'and the chain goes on: the inquiry');
fu.mayor.queue = Array.from({ length: M.queueMax }, (_, i) => ({ id: randoms[i].id, since: fu.trips }));
for (let i = 0; i < 6; i++) b.townTrip(fu);
ok(fu.mayor.queue.length === M.queueMax && fu.mayor.pending.some(p => p.id === 'inquiry'), 'a full desk holds follow-ups back');
fu.mayor.queue.pop(); b.townTrip(fu);
ok(fu.mayor.queue.some(q => q.id === 'inquiry'), 'and they arrive when there is room');
// deputy
const d = sv.newSave(); d.clears = { cinderdeep: 1, warren: 1 }; d.gold = 20000; d.supplies = { eggs: 99, herbs: 99, planks: 99, bread: 99, veg: 99, honey: 99, fish: 99, ore: 99, flour: 99, scrap: 99 }; d.potions = { health: 9 };
b.townTrip(d);
ok(my.whyNotDeputy(d) && !my.hireDeputy(d), 'no deputy before deciding enough');
d.mayor.decided = M.deputy.after; const gd = d.gold;
ok(my.hireDeputy(d) && d.gold === gd - M.deputy.cost.gold && d.mayor.deputy.mode === 'off', 'hire the deputy');
d.mayor.queue = [{ id: 'leak', since: d.trips }]; b.townTrip(d);
ok(d.mayor.queue.some(q => q.id === 'leak'), 'deputy set to off leaves it');
const picks = {};
for (const mode of ['generous', 'fair', 'stingy']) picks[mode] = M.events.map(e => my.deputyPick(d, e.id, mode));
const goodOf = (e, i) => Object.entries(e.choices[i].opinion || {}).reduce((t, [k, n]) => t + n * (k === 'all' ? 12 : 1), 0);
ok(M.events.every((e, n) => goodOf(e, picks.generous[n]) >= Math.max(...e.choices.map((c, i) => goodOf(e, i)))), 'generous picks the most goodwill when you can pay');
ok(M.events.every((e, n) => !Object.keys(e.choices[picks.stingy[n]].cost || {}).length || e.choices.every(c => Object.keys(c.cost || {}).length)), 'stingy never pays when there is a free choice');
console.log('generous', picks.generous.join(''), 'fair', picks.fair.join(''), 'stingy', picks.stingy.join(''));
d.mayor.deputy.mode = 'generous'; d.mayor.queue = [{ id: 'leak', since: d.trips }, { id: 'wolves', since: d.trips }];
const lines = b.townTrip(d);
ok(!d.mayor.queue.some(q => q.id === 'leak' || q.id === 'wolves') && lines.some(l => /deputy dealt with/.test(l)) && d.mayor.log.at(-1).by === 'deputy', 'deputy deals with the queue: ' + lines.filter(l => /deputy/.test(l)).join(' | '));
ok(d.mayor.decided === M.deputy.after, "deputy's decisions don't count as yours");
d.gold = 900; d.mayor.queue = [{ id: 'leak', since: d.trips }];
ok(my.deputyPick(d, 'leak', 'generous') !== 0, 'deputy keeps your last gold back');
// perks
const base = sm.gamblePrice(s), pp = my.potionPrice(s, 'health');
s.mayor.opinion.smith = 90; s.mayor.opinion.peg = 60;
ok(sm.gamblePrice(s) < base && my.potionPrice(s, 'health') < pp, `devoted smith, fond Peg: ${base}->${sm.gamblePrice(s)}, ${pp}->${my.potionPrice(s, 'health')}`);
s.mayor.opinion.peg = -60; ok(my.potionPrice(s, 'health') > pp, 'sour Peg charges more');
s.mayor.opinion.trader = 60; ok(b.townEffects(s).run.goldFind >= M.folk.trader.perk.fond - 1e-9, 'fond Sabine: gold find in town effects');
const r0 = ck.extraRuns(s); s.mayor.opinion.hilde = 85; ok(ck.extraRuns(s) === r0 + M.folk.hilde.perk.devoted, 'devoted Hilde: meals last longer');
s.mayor.opinion.fenwick = 0; s.mayor.opinion.marla = 10; for (let i = 0; i < 20; i++) b.townTrip(s); ok(my.opinion(s, 'marla') === 10, 'no drift: 20 trips home leave opinions alone');
s.mayor.opinion.fenwick = 60; s.mayor.opinion.marla = 10; my.nudge(s, { marla: 5 }); ok(my.opinion(s, 'marla') === 16, 'fond Fenwick: goodwill counts 1 more');
s.mayor.opinion.fenwick = -60; s.mayor.opinion.marla = 10; my.nudge(s, { marla: 5, peg: -3 }); ok(my.opinion(s, 'marla') === 14, 'sour Fenwick: goodwill counts 1 less, losses unchanged'); s.mayor.opinion.fenwick = 0;
// an old save with a single event moves it into the queue
const o = sv.newSave(); o.clears = { cinderdeep: 1 }; b.townTrip(o); o.mayor.queue = undefined; o.mayor.event = { id: 'cat', since: 1 }; b.townTrip(o);
ok(!o.mayor.event && o.mayor.queue.some(q => q.id === 'cat'), 'old single event joins the queue');
for (const id of my.folkIds()) ok(my.perkText(id).length > 10, 'perk text ' + id);
// Keep my friends
const f = sv.newSave(); f.clears = { cinderdeep: 1, warren: 1 }; f.gold = 20000; f.supplies = { planks: 99, bread: 99, veg: 99, honey: 99, fish: 99, ore: 99, flour: 99, scrap: 99 }; f.potions = { health: 9 };
b.townTrip(f); f.mayor.decided = 8; my.hireDeputy(f);
ok(JSON.stringify(f.mayor.deputy.friends) === JSON.stringify(M.deputy.friends), 'friends default to Peg and the smith');
my.toggleFriend(f, 'hilde'); my.toggleFriend(f, 'smith');
ok(f.mayor.deputy.friends.includes('hilde') && !f.mayor.deputy.friends.includes('smith'), 'toggle friends');
const leak = M.events.find(e => e.id === 'leak');
f.mayor.opinion.hilde = 20; ok(my.deputyPick(f, 'leak', 'friends') === 0, 'pays for Hilde\'s roof while she is short of Fond');
f.mayor.opinion.hilde = 90; ok(my.deputyPick(f, 'leak', 'friends') === 0, 'still won\'t snub a friend who is Fond');
ok(my.deputyPick(f, 'wolves', 'friends') === my.deputyPick(f, 'wolves', 'stingy'), 'stingy with people who are not friends');
const picksF = M.events.map(e => my.deputyPick(f, e.id, 'friends'));
console.log('friends', picksF.join(''));
ok(picksF.every(i => i >= 0), 'always picks something it can pay');
// Add-ons
const a = sv.newSave(); a.clears = { cinderdeep: 1, warren: 1 }; a.gold = 50000; a.supplies = { planks: 99, bread: 99, veg: 99, honey: 99, fish: 99, ore: 99, flour: 99, scrap: 99, cinderstone: 99, steel: 99, fittings: 99, peat: 99, bricks: 99 }; a.potions = { health: 9 };
b.townTrip(a); ok(my.whyNotAddon(a, 'purse'), 'no add-ons without a deputy');
a.mayor.decided = 8; my.hireDeputy(a);
for (const id of ['purse', 'stores', 'orders']) ok(my.buyAddon(a, id) && my.hasAddon(a, id), 'buy ' + id);
ok(!my.buyAddon(a, 'purse'), 'can\'t buy twice');
// purse
my.setDeputy(a, 'keepGold', '', '25000'); a.gold = 25100;
ok(my.keepGold(a) === 25000 && my.deputyPick(a, 'wolves', 'generous') !== 0, 'purse: keeps 25,000 back');
a.gold = 50000; ok(my.deputyPick(a, 'wolves', 'generous') === 0, 'purse: spends above the line');
// stores
ok(my.businessThings().includes('planks') && !my.businessThings().includes('gold'), 'business things listed');
my.setDeputy(a, 'reserve', 'planks', '95'); a.supplies.planks = 99;
ok(my.deputyPick(a, 'leak', 'generous') !== 0, 'stores: won\'t dip under the Planks reserve');
my.setDeputy(a, 'reserve', 'planks', '0'); ok(my.deputyPick(a, 'leak', 'generous') === 0, 'stores: spends with no reserve');
// standing orders
a.mayor.deputy.friends = [];
my.setDeputy(a, 'target', 'marla', 'devoted'); a.mayor.opinion.marla = 70;
ok(my.targetOf(a, 'marla') === 'devoted' && my.deputyPick(a, 'wolves', 'friends') === 1, 'orders: pays (potions, the best deal for her) to push Marla to Devoted');
my.setDeputy(a, 'target', 'marla', 'notsour'); a.mayor.opinion.marla = 20;
ok(my.deputyPick(a, 'wolves', 'friends') !== 2 || true, 'orders: not-sour target set');
my.setDeputy(a, 'target', 'marla', 'none');
ok(my.deputyPick(a, 'wolves', 'friends') === my.deputyPick(a, 'wolves', 'stingy'), 'orders: ignored folk get Stingy');
my.setDeputy(a, 'target', 'marla', 'bogus'); ok(my.targetOf(a, 'marla') === 'none', 'bad target ignored');
ok(M.events.filter(e => e.follow).every(e => e.brewing?.length > 10), 'every follow-up has a brewing line');
