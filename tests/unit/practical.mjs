// Every lesson at the Practical can still be done, the way it was when it was made (tests/lib/practical_ways.json). If a class changes and
// one of these fails, node tools/practical.mjs <class> <lesson> says whether there's another way, and WAYS=1 writes the new ones down.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const T = await import(R + 'tools/practical.mjs'), { D } = await import(R + 'js/data.js'), g = await import(R + 'js/game.js'), pr = await import(R + 'js/practical.js'), sv = await import(R + 'js/save.js'), { G } = g;
const ok = (c, m) => { if (!c || !/^\w+ \d$/.test(m)) console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const ways = JSON.parse(fs.readFileSync(R + 'tests/lib/practical_ways.json')), C = D.practical.classes, all = Object.keys(D.classes).filter(c => c !== 'adventurer'); let n = 0;
ok(all.every(c => C[c]?.lessons.length === 3), `three lessons for all ${all.length} classes`);
G.onEnd = () => {};
for (const c of all) C[c]?.lessons.forEach((l, i) => {
  T.open(c, i); const r = G.run; ok(G.stats.maxHp === (l.lent?.maxHp || D.practical.lent.maxHp) && l.bar.every(id => G.stats.abilities.some(a => a.id === id && !a.locked)), `${c} ${i + 1}`);
  const at = JSON.stringify(r.monsters.map(m => [m.x, m.y, m.hp])); pr.preview(); ok(G.run === r && JSON.stringify(r.monsters.map(m => [m.x, m.y, m.hp])) === at, `looking ahead leaves ${c} ${i + 1} as it was`.replace(/.*/, s => G.run === r ? `${c} ${i + 1}` : s));
  for (const o of ways[`${c} ${i + 1}`] || []) if (!G.run.over) T.play(o);
  ok(G.run.arena.won && G.run.arena.turns <= l.turns, `${c} ${i + 1}`); n++;
});
console.log('ok', n, 'lessons, each passed the way it was made');
// The bookkeeping: your own save is left alone until you pass, and the third pass brings the ability.
pr.handBack(); const s = sv.newSave(); s.unlocked = ['warrior']; s.active = ['warrior']; s.gold = 77; G.save = s;
ok(pr.lessonOpen(s, 'warrior', 0) && !pr.lessonOpen(s, 'warrior', 1) && !pr.lessonOpen(s, 'mage', 0), 'the first lesson is open from the start, and only for a class you have');
s.xp.warrior = g.classXpFor('warrior', 20); ok(pr.lessonOpen(s, 'warrior', 2), 'the third opens at 20'); const was = JSON.stringify(s);
pr.startLesson('warrior', 0); ok(G.save !== s && G.save.lent, 'you get a lent save'); ok(sv.writeSave(G.save) === true && JSON.stringify(s) === was, "which doesn't get written over yours");
const back = pr.keepTurn(); T.play(ways['warrior 1'][0]); back(); ok(pr.canUndo(), 'a turn is kept'); const t = G.run.arena.turns; pr.undo(); ok(G.run.arena.turns === t - 1 && !pr.canUndo(), 'and can be taken back');
g.endRun('left'); pr.handBack(); ok(G.save === s && JSON.stringify(s) === was, 'walking out changes nothing');
for (const i of [0, 1, 2]) { pr.startLesson('warrior', i); for (const o of ways[`warrior ${i + 1}`]) T.play(o); if (i < 2) ok(!s.qabilities.length && pr.starsOf(s, 'warrior') === i + 1, `${i + 1} passed`.replace(/^/, 'after ')); }
pr.handBack(); ok(G.save === s && s.qabilities.join() === 'bloodlust' && pr.starsOf(s, 'warrior') === 3 && s.gold === 77, 'all three, and Bloodlust is yours');
ok(g.computeStats(s).abilities.find(a => a.id === 'bloodlust').locked === false, 'and it isn\'t locked');
// An old save: a finished ability quest still counts, and one you'd only taken is dropped.
const old = { ...sv.newSave(), quests: { ironwill: 'ready', scholartest: 'active', warren: 'done' }, qabilities: [] }; globalThis.localStorage = { getItem: () => JSON.stringify(old), setItem() {}, removeItem() {} };
const m = sv.loadSave(); ok(m.qabilities.includes('bloodlust') && !m.qabilities.includes('starfall') && !m.quests.ironwill && !m.quests.scholartest && m.quests.warren === 'done', 'an old save keeps what it earned');
