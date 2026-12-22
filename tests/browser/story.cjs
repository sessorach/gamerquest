const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const k = c => p.evaluate(c => document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })), c);
  const ev = (f, a) => p.evaluate(f, a);
  const save = () => ev(() => localStorage.setItem(Object.keys(localStorage)[0], JSON.stringify(GQ.G.save)));
  await ev(() => { GQ.G.town.p = { x: 16, y: 6 }; }); await k('ArrowRight');
  console.log('captain marks after accept:', JSON.stringify(await ev(() => GQ.G.town.marks.filter(m => m.m !== '!'))));
  await p.screenshot({ path: `${S}/captain-grey.png` });
  // Briarwood: shrine + clear bounty + objective, then die -> all lost
  await ev(() => { const s = GQ.G.save; s.quests.warren = 'done'; s.unlocked = ['warrior']; s.active = ['warrior']; s.quests.pilgrim = 'active';
    s.bounties = [{ uid: 7, dungeon: 'briarwood', kind: 'hunt', monster: 'wolf', count: 2, progress: 1, name: 'Wolf Bounty' }]; });
  await ev(async () => { const g = await import('./js/game.js'); g.startRun('briarwood'); const r = GQ.G.run; GQ.G.onEnd = () => {};
    r.shrine = { x: r.p.x, y: r.p.y, id: 'pilgrim' }; g.interact(); r.hunt[7] = 1; });
  await ev(async () => { const g = await import('./js/game.js'); const r = GQ.G.run; r.claims.push({ name: 'Wolf Bounty', reward: { xp: 1, gold: 1 }, dungeon: 'briarwood' }); r.claims.push({ name: 'Helped the Lost Trapper', reward: { xp: 15, gold: 10 }, dungeon: 'briarwood', objective: true }); r.qitems.notebook = 1; });
  await k('Space'); await p.waitForTimeout(300);
  console.log('tracker:', await ev(() => document.getElementById('track').innerText));
  await ev(async () => { const g = await import('./js/game.js'); g.endRun('death'); });
  console.log('after death:', JSON.stringify(await ev(() => ({ log: GQ.G.run.questLog, pilgrim: GQ.G.save.quests.pilgrim, claims: GQ.G.save.claims, b: GQ.G.save.bounties }))));
  // Scholar: meet him, accept, he leaves
  await ev(async () => { const g = await import('./js/game.js'); const { D } = await import('./js/data.js'); g.startRun('briarwood'); const r = GQ.G.run; GQ.G.onEnd = () => {};
    r.npc = { x: r.p.x + 1, y: r.p.y, id: 'scholar', ...D.quests.scholar.npc }; r.map.t[r.p.y * r.map.w + r.p.x + 1] = 1; });
  await k('ArrowRight'); await p.waitForTimeout(300); await p.screenshot({ path: `${S}/scholar-accept.png` });
  console.log('accept:', JSON.stringify(await ev(() => ({ q: GQ.G.save.quests.scholar, npc: GQ.G.run.npc, log: GQ.G.run.log.slice(-2).map(l => l.msg) }))));
  await ev(async () => { const g = await import('./js/game.js'); g.endRun('death'); GQ.G.run = null; }); await save();
  await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const sch = await ev(() => GQ.G.town.folk.find(f => f.name === 'Wandering Scholar'));
  console.log('scholar in town:', !!sch, JSON.stringify(await ev(() => GQ.G.town.marks.filter(m => m.m !== '!'))));
  const bump = async () => { for (const [dx, dy, key] of [[-1, 0, 'ArrowRight'], [0, 1, 'ArrowUp'], [0, -1, 'ArrowDown'], [1, 0, 'ArrowLeft']]) {
    const ok = await ev(async ([x, y]) => { const t = await import('./js/town.js'); if (!t.townWalkable(GQ.G.town, x, y)) return false; GQ.G.town.p = { x, y }; return true; }, [sch.x + dx, sch.y + dy]);
    if (ok) { await k(key); return; } } };
  await bump(); await p.waitForTimeout(100); await p.screenshot({ path: `${S}/scholar-waiting.png` });
  console.log('waiting line:', await ev(() => GQ.G.town.say?.text));
  // Get the notebook; escape blocked with an enemy in sight, works without
  await ev(async () => { const g = await import('./js/game.js'); g.startRun('briarwood'); const r = GQ.G.run; GQ.G.onEnd = () => {}; r.qitems.notebook = 1; r.pack.escape = 1;
    r.monsters.push({ ...r.monsters[0] || {}, x: r.p.x + 1, y: r.p.y, id: r.monsters[0]?.id || 'wolf', def: r.monsters[0]?.def, hp: 5 }); r.vis[r.p.y * r.map.w + r.p.x + 1] = 1; });
  console.log('in sight:', await ev(async () => { const g = await import('./js/game.js'); return [g.enemyInSight(), g.usePotion('escape'), GQ.G.run.over, GQ.G.run.log.at(-1).msg]; }));
  console.log('escape:', await ev(async () => { const g = await import('./js/game.js'); GQ.G.run.monsters = []; return [g.usePotion('escape'), GQ.G.run.over, GQ.G.run.questLog, GQ.G.save.quests.scholar]; }));
  await ev(() => { GQ.G.run = null; }); await save(); await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  console.log('marks:', JSON.stringify(await ev(() => GQ.G.town.marks.filter(m => m.m !== '!'))));
  await bump(); await p.waitForTimeout(100);
  console.log('hand in:', JSON.stringify(await ev(() => ({ say: GQ.G.town.say?.text, msg: GQ.G.town.msg, q: GQ.G.save.quests.scholar, unlocked: GQ.G.save.unlocked }))));
  console.log('ERRORS', errs); await b.close();
})();
