const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const bd = await import(R + 'js/board.js'), ck = await import(R + 'js/cooking.js'), sv = await import(R + 'js/save.js'), f = await import(R + 'js/farm.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const mk = () => { const s = sv.newSave(); s.mayor = { opinion: {}, queue: [], next: 999 }; s.trips = 1; s.gold = 1000; return s; };
// warden: tidy
let s = mk(); s.upgrades = ['chorewheel', 'choreboard'];
s.board = { posts: [{ id: 'pipsale', since: 1 }, { id: 'cat', since: 1 }, { id: 'prices', q: true, stage: 0, since: 1 }, { id: 'mill', q: true, stage: 0, since: 1 }, { id: 'tobinfence', since: 1 }] };
const l = bd.wardenTrip(s);
ok(s.board.posts.map(p => p.id).sort().join() === 'cat,mill' && s.gold === 1000, 'tidy: junk, grumble and a free row dealt with; notice and the paid-only row left; no gold spent: ' + s.board.posts.map(p => p.id));
ok(s.mayor.opinion.peg === -2 + 1 && l.length === 1, 'told Peg and the smith off: ' + s.mayor.opinion.peg);
// friends: backs a friend, keeps a friend's post
s = mk(); s.upgrades = ['chorewheel', 'choreboard']; s.warden = 'friends'; s.mayor.deputy = { mode: 'off', friends: ['peg', 'pip'] };
s.board = { posts: [{ id: 'pipsale', since: 1 }, { id: 'prices', q: true, stage: 0, since: 1 }] };
bd.wardenTrip(s); ok(s.board.posts.length === 1 && s.board.posts[0].id === 'pipsale' && s.mayor.opinion.peg === 6, 'friends: kept Pip\'s post, backed Peg');
s = mk(); s.upgrades = ['chorewheel', 'choreboard']; s.warden = 'off'; s.board = { posts: [{ id: 'pipsale', since: 1 }] }; bd.wardenTrip(s); ok(s.board.posts.length === 1, 'off does nothing');
s = mk(); s.upgrades = ['chorewheel']; s.board = { posts: [{ id: 'pipsale', since: 1 }] }; bd.wardenTrip(s); ok(s.board.posts.length === 1, 'not bought: nothing');
// order spike
s = mk(); s.upgrades = ['tavern', 'chorewheel', 'choreorders']; s.trips = 5; ck.orders(s);
const o = s.orders[0]; s.supplies = {}; for (const [k, n] of Object.entries(ck.orderCost(o))) s.supplies[k] = n;
const g = s.gold, out = f.runChores(s);
ok(s.orders.length === 2 && s.gold === g + o.gold && out.some(x => /order spike sent out 1/.test(x)), 'spike sends out what it can: ' + out.join(' | '));
s = mk(); s.upgrades = ['tavern', 'chorewheel', 'choreorders']; s.trips = 5; ck.orders(s); s.orderMin = 100000;
for (const [k, n] of Object.entries(ck.orderCost(s.orders[0]))) (s.supplies ||= {})[k] = n; f.runChores(s); ok(s.orders.length === 3, 'below the minimum: left');
s.orderMin = 0; s.upgrades.push('deputy'); s.mayor.deputy = { mode: 'off', addons: ['stores'], reserve: Object.fromEntries(Object.keys(ck.orderCost(s.orders[0])).map(k => [k, 1])) };
const hasAddon = (await import(R + 'js/mayor.js')).reserveOf(s, Object.keys(ck.orderCost(s.orders[0]))[0]);
f.runChores(s); ok(hasAddon === 0 || s.orders.length === 3, 'keeps the deputy\'s reserves (' + hasAddon + ')');
console.log(bad ? bad + ' FAIL' : 'all ok');
