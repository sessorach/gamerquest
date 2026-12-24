// A new class with a full ability bar: its card says nothing of it is on the bar, and puts its first ability on where you say.
const { chromium } = require('playwright');
const S = process.env.SHOTS || process.env.S;
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const click = sel => p.evaluate(sel => { const e = document.querySelector(sel); e?.click(); return !!e; }, sel), text = () => p.evaluate(() => document.getElementById('modal').innerText);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 });
  await p.evaluate(() => { const s = GQ.G.save; s.quests = { warren: 'done' }; for (const d of ['warren', 'briarwood', 'mine']) s.clears[d] = 1; s.unlocked = ['warrior', 'mage', 'priest']; s.active = ['warrior', 'mage']; s.totalXp = 1e6; s.xp = { warrior: 1e6, mage: 1e6 }; s.name = 'Tess'; GQ.drawTown(); });
  await p.evaluate(async () => { const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'hall')); }); await p.waitForTimeout(400);
  await click('[data-htab="classes"]'); await p.evaluate(async () => { GQ.G.stats = (await import('/js/game.js')).computeStats(GQ.G.save); GQ.G.save.bar = ['throw', 'bandage', 'breath', 'payback', 'missile']; });
 
  await click('[data-pick="priest"]'); await p.waitForTimeout(150);
  const n = await p.evaluate(() => GQ.G.save.bar.filter(Boolean).length); ok('the bar is full to begin with', n === 5, n);
  ok('the Priest goes in', await click('[data-slotin="priest"]')); await p.waitForTimeout(150);
  ok('its card says Mend was left off', /nothing of the Priest's is on it/.test(await text()), (await text()).slice(0, 600)); await p.screenshot({ path: `${S}/newclassbar.png` });
  await click('[data-barin="mend:4"]'); await p.waitForTimeout(150);
  ok('and one press puts it on', await p.evaluate(() => GQ.G.save.bar[4] === 'mend'), await p.evaluate(() => GQ.G.save.bar)); ok('then it stops saying so', !/nothing of the Priest's/.test(await text()));
  console.log('ERRORS', errs); await b.close();
})();
