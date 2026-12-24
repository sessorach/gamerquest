// Why a clear didn't count for a trial, and getting out when you've built yourself in.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import(R + 'js/game.js'), sv = await import(R + 'js/save.js'), B = await import(R + 'js/buildings.js'), T = await import(R + 'js/town.js');
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const Q = { ...D.quests, wardentest: { goal: { bossRooted: true } }, ironwill: { goal: { noPotions: true } } }, boss = { bossName: 'the Mire Mother' };
ok(g.trialMiss({ ...boss, bossRooted: false }, Q.wardentest) === "the Mire Mother wasn't Rooted at the end", g.trialMiss(boss, Q.wardentest)); ok(!g.trialMiss({ ...boss, bossRooted: true }, Q.wardentest), 'Rooted counts');
ok(g.trialMiss({ potionsUsed: 1 }, Q.ironwill) === 'you drank a potion' && !g.trialMiss({ potionsUsed: 0 }, Q.ironwill), 'Iron Will');
const plain = ['type', 'dungeon'], known = Object.values(Q).filter(q => q.goal.type === 'clear'), bare = { bossAllies: 0, potionsUsed: 1, manaPotions: 1, lowHp: true, repeated: true, unmapped: true };
for (const q of known) { const conds = Object.keys(q.goal).filter(k => !plain.includes(k)); ok(!!g.trialMiss(bare, q) === conds.length > 0, `${q.name}: ${g.trialMiss(bare, q) || 'no conditions'}`); }
// A ring of buildings around you: each one's allowed, because the pocket is small. You can still get home.
const s = sv.newSave(); s.upgrades = ['hoe', 'deed1']; const rows = B.rowsFor ? B.rowsFor(s) : D.town.map; let at = null;
for (let y = 18; y < rows.length - 2 && !at; y++) for (let x = 2; x < rows[0].length - 2; x++) if ([-1, 0, 1].every(i => [-1, 0, 1].every(j => !B.whyNot(s, x + i, y + j)))) { at = { x, y }; break; }
ok(at && !B.wayOut(s, at.x, at.y), 'out in the open there is nothing to climb'); s.buildings = []; let uid = 1;
for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (i || j) { if (s.buildings.length === 7) ok(!B.wayOut(s, at.x, at.y), 'seven of eight and you can still squeeze out'); s.buildings.push({ uid: uid++, id: 'lantern', x: at.x + i, y: at.y + j }); }
const to = B.wayOut(s, at.x, at.y); ok(to && Math.max(Math.abs(to.x - at.x), Math.abs(to.y - at.y)) === 2 && !B.wayOut(s, to.x, to.y), `built in at ${at.x},${at.y}, out at ${to?.x},${to?.y}`);
