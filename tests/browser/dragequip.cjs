const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const out = {};
  await p.evaluate(async () => {
    const gear = await import('/js/gear.js'), s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.name = 'Tess';
    s.stash.push(gear.makeItem(10, 'magic', 0, 'helmet'), gear.makeItem(10, 'magic', 0, 'ring'), gear.makeItem(10, 'magic', 0, 'ring'));
    const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home'));
  }); await p.waitForTimeout(200);
  const uidOf = slot => p.evaluate(sl => GQ.G.save.stash.find(i => i.slot === sl)?.uid, slot);
  // drag helmet onto the helmet slot
  const h = await uidOf('helmet');
  await p.dragAndDrop(`.sitem[data-hsel="${h}"]`, '.dslot[data-hsel="slot:helmet"]');
  await p.waitForTimeout(150);
  out.helmetOn = await p.evaluate(() => GQ.G.save.equip.helmet?.name || null);
  // drag a ring onto the wrong slot: nothing
  const r = await uidOf('ring');
  await p.dragAndDrop(`.sitem[data-hsel="${r}"]`, '.dslot[data-hsel="slot:boots"]'); await p.waitForTimeout(150);
  out.wrongSlot = await p.evaluate(() => !!GQ.G.save.equip.boots);
  await p.dragAndDrop(`.sitem[data-hsel="${r}"]`, '.dslot[data-hsel="slot:ring2"]'); await p.waitForTimeout(150);
  out.ring2 = await p.evaluate(() => !!GQ.G.save.equip.ring2);
  // double-click the other ring: fills the empty left ring slot
  const r2 = await uidOf('ring');
  await p.dblclick(`.sitem[data-hsel="${r2}"]`); await p.waitForTimeout(150);
  out.ringDbl = await p.evaluate(() => [!!GQ.G.save.equip.ring, !!GQ.G.save.equip.ring2]);
  // drag the helmet back to the stash
  await p.dragAndDrop('.dslot[data-hsel="slot:helmet"]', '.hstash'); await p.waitForTimeout(150);
  out.helmetOff = await p.evaluate(() => [!GQ.G.save.equip.helmet, GQ.G.save.stash.length]);
  await p.screenshot({ path: `${S}/dragequip.png` });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
