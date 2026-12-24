// Gear in a set never shows in the loot bucket, and deleting a set takes two presses.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]', { timeout: 15000 });
  await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save);
  await p.evaluate(async () => { const g = await import('./js/gear.js'), { D } = await import('./js/data.js'), s = GQ.G.save; s.name = 'Tess'; s.upgrades = Object.keys(D.town.carpenter.upgrades);
    s.stash = [0, 1, 2].map(() => Object.assign(g.makeItem(10, 'normal', 0, 'boots'), { stats: {} })); s.gearSets = [{ name: 'Gold run', equip: { boots: s.stash[0].uid } }]; GQ.showTown(); GQ.openCottage('bucket'); });
  await p.waitForTimeout(150); const ids = await p.$$eval('.sitem', l => l.map(e => e.dataset.hsel)), mine = await p.evaluate(() => GQ.G.save.gearSets[0].equip.boots);
  ok(ids.length === 2 && !ids.includes(mine), `the bucket leaves the set out: ${ids.length} of 3 showing`);
  await p.keyboard.press('Escape'); await p.evaluate(() => GQ.openCottage('sets')); await p.waitForTimeout(150);
  await p.click('[data-gsetdel="0"]'); ok(await p.evaluate(() => GQ.G.save.gearSets.length) === 1, 'one press only asks');
  await p.click('[data-gsetdel="0"]'); ok(await p.evaluate(() => GQ.G.save.gearSets.length) === 0, 'the second deletes it');
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
