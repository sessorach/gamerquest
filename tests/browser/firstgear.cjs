// The first gear you find points at the bag, a fall crosses out what's lost, and no job board is mentioned before there is one.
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
  // One found piece equipped, and one of your own swapped into the bag for it: only what you found is lost.
  await p.evaluate(() => { const r = GQ.G.run, own = gear.makeItem(2); own.name = 'My Own Boots'; r.startEquip.boots = own; r.bag.push(own); g.equipFromBag(r.bag[0].uid); });
  await p.evaluate(() => { GQ.G.run.hp = 0; g.endRun ? g.endRun('death') : 0; }); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => document.querySelectorAll('.found.gone li').length === 2 && !/My Own Boots/.test(document.getElementById('modal').innerText) && /2 items? found/.test(document.getElementById('modal').innerText) && /Gone with the run/.test(document.getElementById('modal').innerText)), 'a fall crosses out what was lost, equipped or not, and nothing of yours');
  await p.screenshot({ path: process.env.S + '/fell.png' });
  console.log('ERRORS', errs); await b.close();
})();
