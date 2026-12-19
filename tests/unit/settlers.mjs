const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
const st = await import(R + 'js/settlers.js'), sv = await import(R + 'js/save.js'), b = await import(R + 'js/buildings.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const s = sv.newSave(); s.trips = 0;
ok(!st.settlersTrip(s).length && !st.queueOf(s).length, 'nothing before mayor');
s.mayor = { opinion: {} };
for (let i = 0; i < 60; i++) { s.trips++; st.settlersTrip(s, Math.random); }
ok(st.queueOf(s).length === D.settlers.queueMax, 'queue fills and waits at cap');
const op = JSON.stringify(s.mayor.opinion); for (let i = 0; i < 30; i++) { s.trips++; st.settlersTrip(s, Math.random); }
ok(JSON.stringify(s.mayor.opinion) === op && st.queueOf(s).length === D.settlers.queueMax, 'idling costs nothing');
const q = st.queueOf(s)[0]; q.lie = false; ok(st.askAround(s, 0) === true, 'Fenwick checks a truthful one');
const a = st.admit(s, 0); ok(a && st.residentsOf(s).length === 1, 'admit');
const fx = b.townEffects(s); ok(Object.values(a.run).every(v => v), 'resident brings a bonus ' + JSON.stringify(a.run));
const q2 = st.queueOf(s)[0]; q2.lie = true; const a2 = st.admit(s, 0);
let lines = []; for (let i = 0; i < D.settlers.foundOut + 1; i++) { s.trips++; lines.push(...st.settlersTrip(s, () => 0.99)); }
ok(st.residentsOf(s).find(r => r.id === a2.id).found && lines.some(l => l.includes(a2.name)), 'liar found out');
ok(st.askToLeave(s, a2.id) && st.residentsOf(s).length === 1, 'ask to leave');
const n = st.turnAway(s, 0); ok(n, 'turn away');
s.mayor.opinion.fenwick = -80; ok(!st.canAsk(s), 'Sour Fenwick will not help');
console.log(bad ? `${bad} FAIL` : 'all ok');
