// The first gear you find points at the bag, a fall keeps it short, and no job board is mentioned before there is one.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForTimeout(400);
  await p.evaluate(async () => { window.g = await import('./js/game.js'); window.gear = await import('./js/gear.js'); GQ.G.save.quests.warren = 'active'; GQ.enterDungeon('warren'); });
  await p.waitForTimeout(900);
  const find = () => p.evaluate(() => { const r = GQ.G.run; for (const m of r.monsters) m.hp = 9999; r.bag.push(gear.makeItem(2)); r.hp = 30; }).then(() => p.keyboard.press('Space')).then(() => p.waitForTimeout(500));
  ok(!await p.evaluate(() => document.querySelector('[data-bag].nudge')), 'no nudge with an empty bag');
  await find();
  ok(/open your bag and equip/.test(await p.evaluate(() => document.getElementById('banner').innerText)), 'the first gear gets a banner');
  ok(await p.evaluate(() => !!document.querySelector('[data-bag].nudge')), 'the Bag button glows');
  await p.screenshot({ path: process.env.S + '/firstgear.png' });
  await p.keyboard.press('KeyB'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150); await find();
  ok(!await p.evaluate(() => document.querySelector('[data-bag].nudge')), 'and stops once the bag has been opened');
  const line = await p.evaluate(() => { const a = [g.handInLine(null, false), g.handInLine(null, true)]; GQ.G.save.upgrades.push('board'); a.push(g.handInLine(null, false)); GQ.G.save.upgrades.pop(); return a; });
  ok(/paid once Millbrook has a job board/.test(line[0]) && /^Get home and you'll/.test(line[1]) && /Hand it in at the job board/.test(line[2]), line.join(' / '));
  await p.evaluate(() => { GQ.G.run.hp = 0; g.endRun ? g.endRun('death') : 0; }); await p.waitForTimeout(2500);
  const fell = await p.evaluate(() => document.getElementById('modal').innerText);
  ok(/On floor 1 of 3\s+Lost all items and gold found this run\s+Kept \d+ experience gained this run/.test(fell) && !await p.evaluate(() => document.querySelector('#modal .found')), 'a fall is short, with no list of what was lost');
  await p.screenshot({ path: process.env.S + '/fell.png' });
  console.log('ERRORS', errs); await b.close();
})();
