// The Pilgrim turns up once the Briarwood's cleared, with a banner, and explains things if you did the job before meeting them.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const here = () => p.evaluate(() => { GQ.showTown(); return GQ.G.town.folk.some(f => f.name === 'Pilgrim'); });
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; });
  ok(!(await here()), 'not in town before the Briarwood');
  await p.evaluate(() => { GQ.G.save.clears.briarwood = 1; }); ok(await here(), 'in town once the Briarwood is cleared, board job or not');
  await p.waitForTimeout(500); ok(await p.evaluate(() => !!GQ.G.save.seen?.news_pilgrim), 'a banner says so');
  await p.screenshot({ path: process.env.S + '/pilgrim.png' });
  await p.evaluate(() => { const s = GQ.G.save; s.quests.pilgrim = 'ready'; s.unmet = { pilgrim: true }; GQ.showTown(); const f = GQ.G.town.folk.find(f => f.name === 'Pilgrim'), t = GQ.G.town;
    const d = [[0, 1, 'ArrowUp'], [1, 0, 'ArrowLeft'], [-1, 0, 'ArrowRight'], [0, -1, 'ArrowDown']].find(([x, y]) => !t.block[(f.y + y) * t.w + f.x + x]); t.p = { x: f.x + d[0], y: f.y + d[1] }; window.K = d[2]; GQ.drawTown(); });
  await p.keyboard.press(await p.evaluate(() => window.K)); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ say: GQ.G.town.say?.text, q: GQ.G.save.quests.pilgrim, cls: GQ.G.save.unlocked }));
  ok(/We haven't met/.test(r.say) && r.q === 'done' && r.cls.includes('priest'), 'handed in unmet: explains, and teaches the Priest');
  console.log('ERRORS', errs); await b.close();
})();
