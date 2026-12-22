const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = await p.evaluate(async () => {
    const gear = await import('./js/gear.js'), g = await import('./js/game.js'), s = GQ.G.save;
    s.clears = { warren: 1 }; s.quests = { warren: 'done' };
    for (let i = 0; i < 520; i++) s.stash.push(gear.makeItem(5 + (i % 20), i % 3 ? 'magic' : 'rare'));
    s.stash.push(gear.makeUnique ? gear.makeUnique(Object.keys((await import('./js/data.js')).D.gear.uniques)[0], 5) : null);
    s.stash = s.stash.filter(Boolean);
    const g0 = s.gold; g.startRun('warren'); GQ.G.onEnd = () => {}; const r = GQ.G.run; g.endRun('escape');
    // A full store: the banner shows.
    const real = Storage.prototype.setItem; Storage.prototype.setItem = () => { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; };
    (await import('./js/save.js')).writeSave(s); Storage.prototype.setItem = real;
    await new Promise(r => setTimeout(r, 100));
    return { stash: s.stash.length, uniques: s.stash.filter(i => i.rarity === 'unique').length, gold: s.gold - g0, line: r.townLines.find(l => /room for/.test(l)), banner: document.getElementById('banner').innerText };
  });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
