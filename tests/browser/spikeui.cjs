const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  await p.evaluate(() => { const s = GQ.G.save; s.mayor = { opinion: {}, queue: [], next: 99 }; s.upgrades.push('workshop', 'tavern', 'chorewheel', 'choreboard', 'choreorders'); GQ.showTown(); });
  ok(await p.evaluate(() => GQ.G.town.gadgets.some(g => g.icon === 'px:notice') && GQ.G.town.gadgets.some(g => g.icon === 'px:letter')), 'both gadgets stand in town');
  await p.evaluate(() => GQ.openPlace({ id: 'chores', name: 'Switchboard', blurb: '' })); await p.waitForTimeout(300);
  await p.click('[data-choretab="spike"]'); await p.waitForTimeout(200);
  await p.click('[data-warden="friends"]'); await p.waitForTimeout(150);
  await p.click('[data-ordermin="100"]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => GQ.G.save.warden === 'friends' && GQ.G.save.orderMin === 100), 'settings stick');
  await p.screenshot({ path: process.env.S + '/spike.png' });
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
