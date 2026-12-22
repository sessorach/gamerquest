const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const k = c => p.evaluate(c => document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })), c);
  const ev = (f, a) => p.evaluate(f, a);
  // Warren from the Captain, cleared, handed back (as before)
  await ev(() => { GQ.G.town.p = { x: 16, y: 6 }; }); await k('ArrowRight');
  await ev(async () => { const g = await import('./js/game.js'); g.startRun('warren'); const r = GQ.G.run; r.portal = { x: r.p.x, y: r.p.y }; GQ.G.onEnd = () => {}; g.interact(); });
  console.log('warren log:', JSON.stringify(await ev(() => GQ.G.run.questLog)), await ev(() => GQ.G.save.quests.warren));
  await ev(() => { GQ.G.run = null; }); await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  await ev(() => { GQ.G.town.p = { x: 16, y: 6 }; }); await k('ArrowRight');
  console.log('captain:', JSON.stringify(await ev(() => ({ msg: GQ.G.town.msg, q: GQ.G.save.quests.warren, unlocked: GQ.G.save.unlocked }))));
  // Briarwood: pilgrim shrine mid-run, a clear bounty, then the exit
  await ev(() => { const s = GQ.G.save; s.quests.pilgrim = 'active'; s.bounties = [{ uid: 1, dungeon: 'briarwood', kind: 'clear', count: 1, progress: 0, name: 'Clear the Briarwood' }]; });
  await ev(async () => { const g = await import('./js/game.js'); g.startRun('briarwood'); const r = GQ.G.run; r.shrine = { x: r.p.x, y: r.p.y, id: 'pilgrim' }; GQ.G.onEnd = () => {}; g.interact(); });
  await k('Space'); await p.waitForTimeout(400); await p.screenshot({ path: `${S}/tracker-done.png` });
  console.log('mid-run tracker:', await ev(() => document.getElementById('track').innerText));
  const gold0 = await ev(() => GQ.G.save.gold);
  await ev(async () => { const g = await import('./js/game.js'); const r = GQ.G.run; r.portal = { x: r.p.x, y: r.p.y }; g.interact(); });
  console.log('briar log:', JSON.stringify(await ev(() => GQ.G.run.questLog)), 'claims', JSON.stringify(await ev(() => GQ.G.save.claims)), 'pilgrim', await ev(() => GQ.G.save.quests.pilgrim), 'gold', gold0, '->', await ev(() => GQ.G.save.gold));
  // a stored claim from an objective too
  await ev(() => { GQ.G.run = null; GQ.G.save.claims.push({ name: 'Helped the Lost Hunter', reward: { xp: 30, gold: 20 }, dungeon: 'briarwood' }); localStorage.setItem(Object.keys(localStorage)[0], JSON.stringify(GQ.G.save)); });
  await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  console.log('marks:', JSON.stringify(await ev(() => GQ.G.town.marks)));
  await ev(() => GQ.openPlace(GQ.G.town.places?.find?.(x => x.id === 'board') || null)).catch(() => {});
  await ev(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'board')); });
  await p.waitForTimeout(200); await p.screenshot({ path: `${S}/board-handin.png` });
  console.log('board:', (await ev(() => document.getElementById('modal').innerText)).slice(0, 700));
  const st = () => ev(() => ({ gold: GQ.G.save.gold, xp: Math.round(GQ.G.save.totalXp), claims: GQ.G.save.claims.length, pilgrim: GQ.G.save.quests.pilgrim, unlocked: GQ.G.save.unlocked }));
  console.log('before', JSON.stringify(await st()));
  await p.click('button[data-handin="c:0"]'); await p.waitForTimeout(100);
  console.log('one:', await ev(() => document.querySelector('#modal .note').innerText), JSON.stringify(await st()));
// pilgrim now hands in to the Pilgrim:   await p.click('button[data-handin="q:pilgrim"]'); await p.waitForTimeout(100);
// pilgrim now hands in to the Pilgrim:   console.log('two:', await ev(() => document.querySelector('#modal .note').innerText), JSON.stringify(await st()));
  await p.screenshot({ path: `${S}/board-after.png` });
  await k('Escape');
  console.log('marks after:', JSON.stringify(await ev(() => GQ.G.town.marks)));
  // Scholar: notebook handed over in the forest, he waits in town
  await ev(() => { GQ.G.save.quests.scholar = 'ready'; localStorage.setItem(Object.keys(localStorage)[0], JSON.stringify(GQ.G.save)); });
  await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const sch = await ev(() => GQ.G.town.folk.find(f => f.name === 'Wandering Scholar'));
  console.log('scholar here:', !!sch, JSON.stringify(await ev(() => GQ.G.town.marks.filter(m => m.m === '?'))));
  for (const [dx, dy, key] of [[-1, 0, 'ArrowRight'], [0, 1, 'ArrowUp'], [0, -1, 'ArrowDown'], [1, 0, 'ArrowLeft']]) {
    const ok = await ev(async ([x, y]) => { const t = await import('./js/town.js'); if (!t.townWalkable(GQ.G.town, x, y)) return false; GQ.G.town.p = { x, y }; return true; }, [sch.x + dx, sch.y + dy]);
    if (ok) { await k(key); break; }
  }
  await p.waitForTimeout(100); await p.screenshot({ path: `${S}/scholar-town.png` });
  console.log('scholar:', JSON.stringify(await ev(() => ({ say: GQ.G.town.say?.text, msg: GQ.G.town.msg, q: GQ.G.save.quests.scholar, unlocked: GQ.G.save.unlocked }))));
  console.log('ERRORS', errs); await b.close();
})();
