const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const st = async (q) => p.evaluate(async q => { const t = await import('./js/town.js'); const { D } = await import('./js/data.js'); const s = GQ.G.save; s.quests = q;
    const f = D.town.folk.find(f => f.name === 'Hooded Pyromancer'); const tw = t.makeTown(null, s); const here = tw.folk.includes(f);
    return { here, mark: t.folkMark(f, s), takes: t.takesNow(f, s) }; }, q);
  console.log('before greyvein', JSON.stringify(await st({ warren: 'done', captain: 'done', greyvein: 'active' })));
  console.log('embers ready', JSON.stringify(await st({ warren: 'done', captain: 'done', greyvein: 'active', embers: 'ready' })));
  console.log('greyvein done, no embers', JSON.stringify(await st({ warren: 'done', captain: 'done', greyvein: 'done' })));
  console.log('embers ready + greyvein done', JSON.stringify(await st({ warren: 'done', captain: 'done', greyvein: 'done', embers: 'ready' })));
  // talk twice: hand in embers, then get cinder
  const talk = () => p.evaluate(async () => { const { D } = await import('./js/data.js'); const f = D.town.folk.find(f => f.name === 'Hooded Pyromancer');
    GQ.openPlace && 0; const ui = await import('./js/ui.js'); return null; });
  const r = await p.evaluate(async () => { const g = await import('./js/game.js'); const t = await import('./js/town.js'); const { D } = await import('./js/data.js'); const s = GQ.G.save;
    const f = D.town.folk.find(f => f.name === 'Hooded Pyromancer');
    const a = g.handIn('embers'); const m1 = t.folkMark(f, s); g.accept ? 0 : 0; return { a, m1, unlocked: s.unlocked, q: s.quests }; });
  console.log(JSON.stringify(r));
  const r2 = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.quests.cinder = 'ready'; const a = g.handIn('cinder'); return { a, unlocked: s.unlocked }; });
  console.log(JSON.stringify(r2));
  console.log('ERRORS', errs); await b.close();
})();
