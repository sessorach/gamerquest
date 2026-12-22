const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  await p.evaluate(() => { const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 1, grove: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', 'chorewheel', 'tavern', 'forge']; s.gold = 50000; s.supplies = { fish: 40, veg: 20 }; GQ.showTown(); });
  // Tavern without the cooking spoke: no Keep it coming.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'tavern')); }); await p.waitForTimeout(300);
  await p.click('[data-cook="stew"]'); await p.waitForTimeout(200);
  out.keep0 = await p.evaluate(() => ({ box: !!document.querySelector('[data-mkeep]'), note: /cooking spoke/.test(document.getElementById('place')?.innerText || document.body.innerText) }));
  await p.keyboard.press('Escape');
  await p.evaluate(() => { GQ.G.save.upgrades.push('chorecook', 'choredonate', 'route', 'choregamble'); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'tavern')); }); await p.waitForTimeout(300);
  out.keep1 = await p.evaluate(() => !!document.querySelector('[data-mkeep]'));
  await p.keyboard.press('Escape');
  await p.evaluate(() => GQ.openPlace({ id: 'chores', name: 'Chore wheel', blurb: '' })); await p.waitForTimeout(300);
  await p.click('[data-choretab="route"]'); await p.waitForTimeout(150); await p.click('[data-route="mine"]'); await p.click('[data-route="grove"]'); await p.click('[data-choretab="gamble"]'); await p.waitForTimeout(150); await p.click('[data-gfloor="5000"]'); await p.click('[data-gslot="ring"]'); await p.waitForTimeout(200);
  out.state = await p.evaluate(() => ({ route: GQ.G.save.route, g: GQ.G.save.gambling, tabs: [...document.querySelectorAll('[data-choretab]')].map(b => b.dataset.choretab) }));
  await p.screenshot({ path: process.env.S + '/spokes.png', fullPage: true });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
