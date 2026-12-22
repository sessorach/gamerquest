const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 760 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  await p.evaluate(() => { GQ.G.save.name = 'T'; GQ.G.save.quests.warren = 'active'; GQ.G.save.potions.health = 20; GQ.enterDungeon('warren'); }); await p.waitForTimeout(400);
  const st = () => p.evaluate(() => { const r = GQ.G.run; return { p: `${r.p.x},${r.p.y}`, hp: r.hp, seen: r.seen.reduce((a, v) => a + v, 0), mons: r.monsters.length, kills: r.kills, floor: r.floor, over: r.over }; });
  console.log('start', JSON.stringify(await st()));
  await p.keyboard.down('KeyF');
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(1500); console.log('held', JSON.stringify(await st())); }
  await p.keyboard.up('KeyF');
  const a = await st(); await p.waitForTimeout(1000); const c = await st();
  console.log('stopped after release:', a.p === c.p);
  await p.screenshot({ path: process.env.S + '/auto.png' });
  console.log('last log:', await p.evaluate(() => [...document.querySelectorAll('#log div')].slice(-4).map(d => d.innerText)));
  // Mobile: hold the Auto button
  const m = await (await b.newContext({ ...require('playwright').devices['iPhone 13'] })).newPage();
  m.on('pageerror', e => errs.push('m:' + e));
  await m.goto('http://localhost:8123/?unlockall'); await m.waitForTimeout(800);
  await m.evaluate(() => document.querySelector('#title [data-new]')?.click()); await m.waitForTimeout(200);
  await m.evaluate(() => { GQ.G.save.name = 'T'; GQ.G.save.quests.warren = 'active'; GQ.enterDungeon('warren'); }); await m.waitForTimeout(400);
  const before = await m.evaluate(() => GQ.G.run.seen.reduce((a, v) => a + v, 0));
  const box = await m.locator('[data-auto]').boundingBox();
  await m.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await m.mouse.down(); await m.waitForTimeout(2500); await m.mouse.up();
  const after = await m.evaluate(() => GQ.G.run.seen.reduce((a, v) => a + v, 0));
  console.log('mobile seen', before, '->', after, 'tip hidden:', await m.evaluate(() => document.getElementById('tip').hidden));
  await m.screenshot({ path: process.env.S + '/auto-m.png' });
  console.log('ERRORS', errs); await b.close();
})();
