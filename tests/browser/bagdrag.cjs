// In the bag on a run: drag an item onto a slot, double-click to equip, drag a slot back to unequip.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  await p.evaluate(async () => { const s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.name = 'T'; GQ.enterDungeon('warren'); GQ.G.onEnd = () => {}; });
  await p.waitForTimeout(1200);
  await p.evaluate(async () => { const gear = await import('/js/gear.js'); GQ.G.run.bag.push(gear.makeItem(5, 'magic', 0, 'helmet'), gear.makeItem(5, 'magic', 0, 'boots')); });
  await p.keyboard.press('b'); await p.waitForTimeout(300);
  const uid = sl => p.evaluate(x => GQ.G.run.bag.find(i => i.slot === x)?.uid, sl);
  const h = await uid('helmet');
  await p.dragAndDrop(`.sitem[data-bsel="${h}"]`, '.dslot[data-bsel="slot:helmet"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !!GQ.G.save.equip.helmet), 'dragged helmet on');
  const bt = await uid('boots');
  await p.dblclick(`.sitem[data-bsel="${bt}"]`); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!GQ.G.save.equip.boots), 'double-clicked boots on');
  await p.dragAndDrop('.dslot[data-bsel="slot:helmet"]', '.hstash'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !GQ.G.save.equip.helmet && GQ.G.run.bag.some(i => i.slot === 'helmet')), 'dragged helmet back to the bag');
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
