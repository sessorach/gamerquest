const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {};
  // Warren cleared, quest ready to hand in; stand right under the Captain
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'Tess'; s.quests = { warren: 'ready' }; s.clears = { warren: 1 }; GQ.showTown('', { x: 17, y: 7 }); });
  await p.waitForTimeout(300);
  out.before = await p.evaluate(() => GQ.G.town.folk.map(f => f.name + '@' + f.x + ',' + f.y));
  await p.evaluate(() => { GQ.G.town.p = { x: 17, y: 7 }; }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
  out.handin = await p.evaluate(() => ({ msg: GQ.G.town.msg, folk: GQ.G.town.folk.map(f => f.name + '@' + f.x + ',' + f.y), marks: GQ.G.town.marks?.map(m => m.m + '@' + m.x + ',' + m.y) }));
  await p.screenshot({ path: `${S}/tobinmeet.png` });
  // talk to Tobin at 18,6 from 18,7
  await p.evaluate(() => { GQ.G.town.p = { x: 16, y: 7 }; }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200);
  out.talk = await p.evaluate(() => ({ msg: GQ.G.town.msg, say: GQ.G.town.say?.text?.slice(0, 80), q: GQ.G.save.quests.workshop, folk: GQ.G.town.folk.filter(f => f.name === 'Tobin').map(f => f.x + ',' + f.y) }));
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
