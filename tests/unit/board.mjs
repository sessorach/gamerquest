const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
const bd = await import(R + 'js/board.js'), sv = await import(R + 'js/save.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const s = sv.newSave(); s.trips = 0;
ok(!bd.boardTrip(s).length && !s.board, 'nothing before you are mayor');
s.mayor = { opinion: {} };
for (const d of [...D.board.posts, ...D.board.quarrels]) for (const c of d.choices) for (const k of Object.keys(c.opinion)) ok(k === 'all' || D.mayor.folk[k], `${d.id}: ${k} is a townsperson`);
for (let i = 0; i < 30; i++) { s.trips++; bd.boardTrip(s, Math.random); }
ok(bd.postsOf(s).length <= D.board.max && bd.postsOf(s).length > 0, 'board fills, capped: ' + bd.postsOf(s).length);
// spam costs goodwill while up
const t = sv.newSave(); t.mayor = { opinion: {} }; t.trips = 0; t.board = { posts: [{ id: 'pipsale', since: 0 }] };
for (let i = 1; i <= 20; i++) { t.trips = i; bd.boardTrip(t, () => 0.99); } ok(!Object.values(t.mayor.opinion).some(Boolean) && t.board.posts.length === 1, 'junk waits 20 trips and costs nothing');
const r = bd.moderate(t, 0, 1); ok(r && !t.board.posts.length && t.mayor.opinion.pip === -2 && t.mayor.opinion.fenwick === 2, 'taking junk down');
// quarrel escalates and boils over
const u = sv.newSave(); u.mayor = { opinion: {} }; u.trips = 0; u.board = { posts: [{ id: 'prices', q: true, stage: 0, since: 0 }] };
for (let i = 1; i <= 3; i++) { u.trips = i; bd.boardTrip(u, () => 0.99); }
ok(u.board.posts[0]?.stage === 3, 'row grows a line a trip');
for (let i = 4; i <= 30; i++) { u.trips = i; bd.boardTrip(u, () => 0.99); }
ok(u.board.posts.length === 1 && u.board.posts[0].stage === 3 && !Object.values(u.mayor.opinion).some(Boolean), 'row waits after its last line, no cost');
const w = sv.newSave(); w.mayor = { opinion: {} }; w.board = { posts: [{ id: 'prices', q: true, stage: 1, since: 0 }] };
bd.moderate(w, 0, 0); ok(w.mayor.opinion.peg === 6 && w.mayor.opinion.smith === -5 && !w.board.posts.length, 'siding with Peg');
const x = sv.newSave(); x.mayor = { opinion: {} }; x.gold = 0; x.board = { posts: [{ id: 'tobinfence', since: 0 }] };
ok(!bd.moderate(x, 0, 2), 'cannot pay to move the fence with no gold');
// notices fade
const y = sv.newSave(); y.mayor = { opinion: {} }; y.trips = 0; y.board = { posts: [{ id: 'cat', since: 0 }] };
y.trips = 4; bd.boardTrip(y, () => 0.99); ok(!y.board.posts.length, 'notice comes down by itself');
console.log(bad ? bad + ' FAIL' : 'all ok');
