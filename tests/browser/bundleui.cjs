const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m); };
  await p.evaluate(() => { const s = GQ.G.save; s.upgrades = ['museum']; s.fish = { counts: { perch: 1, roach: 1, bream: 1, carp: 1, eel: 1, pike: 1 }, creel: [] }; GQ.showTown(); GQ.openPlace({ id: 'museum', name: 'Museum', blurb: '' }); });
  await p.waitForTimeout(300);
  await p.click('[data-mtab="fish"]'); await p.waitForTimeout(200);
  await p.click('[data-donateall="fish"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => GQ.G.save.bundles?.includes('pond') && GQ.G.save.supplies.fish === 30), 'donate all fills Pond life and pays');
  await p.click('[data-mtab="bundles"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /Pond life/.test(document.querySelector('.place').innerText) && /Paid:/.test(document.querySelector('.place').innerText)), 'bundles tab shows it paid');
  await p.screenshot({ path: process.env.S + '/bundles.png' });
  console.log('ERRORS', errs); await b.close(); process.exit(bad ? 1 : 0);
})();
