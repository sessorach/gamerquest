const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  out.none = await p.evaluate(() => { GQ.showTown(); return GQ.G.town.gadgets.length; });
  out.all = await p.evaluate(async () => { const { D } = await import('./js/data.js'); const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 1 };
    s.upgrades = ['workshop', 'board', 'forge', 'tavern', 'museum', 'chorewheel', ...Object.keys(D.farm.chores)];
    s.buildings = [{ uid: 1, id: 'crabpot', x: 21, y: 21 }]; s.chores = { choreclerk: false }; GQ.showTown();
    return GQ.G.town.gadgets.map(g => `${g.icon}${g.dim ? ' (off)' : ''}`); });
  await p.waitForTimeout(400);
  await p.screenshot({ path: process.env.S + '/gadgets_town.png' });
  await p.evaluate(() => GQ.openPlace({ id: 'chores', name: 'Gadget cabinet', blurb: '' })); await p.waitForTimeout(300);
  out.icons = 0; out.tabs = await p.evaluate(() => [...document.querySelectorAll('[data-choretab]')].map(b => b.innerText));
  for (const g of ['errands', 'farm', 'gear']) { await p.click(`[data-choretab="${g}"]`); await p.waitForTimeout(150); out.icons += await p.evaluate(() => document.querySelectorAll('.setrow img.ficon').length); }
  await p.screenshot({ path: process.env.S + '/gadgets_page.png' });
  const good = out.none === 0 && out.all.length === 11 && out.all.includes('px:ridge') && out.all.includes('px:pigeon (off)') && !out.all.includes('px:winch') && out.icons >= 12;
  console.log(JSON.stringify(out)); console.log(good ? 'PASS' : 'FAIL'); console.log('ERRORS', errs); await b.close(); process.exit(good && !errs.length ? 0 : 1);
})();
