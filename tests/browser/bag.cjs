const { chromium, devices } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch();
  const errs = [];
  // straight paths on an open grid
  {
    const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/?unlockall'); await p.waitForTimeout(600);
    const paths = await p.evaluate(async () => { const { straightPath } = await import('./js/path.js');
      const ok = () => true; return [[10, 3], [3, 10], [8, 0], [6, 6], [12, 5]].map(t => straightPath(30, 30, ok, [0, 0], [t]).map(q => q.join(',')).join(' ')); });
    console.log('paths from 0,0:'); for (const l of paths) console.log('  ', l);
    // around a wall: still shortest
    const wall = await p.evaluate(async () => { const { straightPath } = await import('./js/path.js');
      const ok = (x, y) => !(x === 5 && y < 8); return straightPath(20, 20, ok, [0, 2], [[10, 2]]).map(q => q.join(',')).join(' '); });
    console.log('around wall:', wall);
    await p.close();
  }
  for (const [name, ctx] of [['desktop', { viewport: { width: 1366, height: 860 } }], ['phone', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(ctx), p = await c.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(name + ': ' + m.text()));
    await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
    await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
    await p.evaluate(async () => { const { makeItem } = await import('./js/gear.js'); const s = GQ.G.save; s.name = 'Mira';
      s.equip.chest = makeItem(3, 'magic', 0, 'chest'); s.equip.helmet = makeItem(3, 'rare', 0, 'helmet');
      GQ.enterDungeon('warren'); const r = GQ.G.run; r.bag.push(makeItem(4, 'rare', 0, 'chest'), makeItem(4, 'magic', 0, 'weapon'), makeItem(2, 'normal', 0, 'boots'));
      r.hp = Math.floor(r.hp / 2); });
    await p.keyboard.press('Space'); await p.waitForTimeout(400);
    console.log(name, 'tracker:', JSON.stringify(await p.evaluate(() => document.getElementById('track').innerText)));
    await p.screenshot({ path: `${S}/run-${name}.png` });
    // tooltip: tap vs hold (phone), hover (desktop)
    if (name === 'phone') {
      const box = await p.locator('#bar [data-ab="0"]').boundingBox();
      await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(500);
      console.log('tap: tip shown?', await p.evaluate(() => !document.getElementById('tip').hidden), 'aiming/used:', await p.evaluate(() => document.getElementById('prompt').hidden ? 'no prompt' : 'aiming'));
      await p.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true })); });
      const btn = p.locator('#bar [data-ab="0"]');
      await btn.dispatchEvent('pointerdown', { pointerType: 'touch', bubbles: true }); await p.waitForTimeout(550);
      console.log('hold: tip shown?', await p.evaluate(() => !document.getElementById('tip').hidden));
      await p.screenshot({ path: `${S}/hold-phone.png` });
      await btn.dispatchEvent('pointerup', { pointerType: 'touch', bubbles: true }); await btn.dispatchEvent('click');
      console.log('after release: tip shown?', await p.evaluate(() => !document.getElementById('tip').hidden), 'prompt:', await p.evaluate(() => !document.getElementById('prompt').hidden));
    } else {
      await p.hover('#bar [data-ab="0"]'); await p.waitForTimeout(150);
      console.log('hover: tip shown?', await p.evaluate(() => !document.getElementById('tip').hidden));
      await p.mouse.move(600, 200);
    }
    // the bag
    const before = await p.evaluate(() => ({ beat: GQ.G.run.beat, hp: GQ.G.run.hp, max: GQ.G.stats.maxHp, mons: GQ.G.run.monsters.map(m => m.x + ',' + m.y).join(' ') }));
    if (name === 'phone') await p.locator('#bar [data-bag]').tap(); else await p.keyboard.press('KeyB');
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${S}/bag-${name}.png`, fullPage: false });
    await p.locator('.sitem').first().click(); await p.waitForTimeout(400);
    await p.screenshot({ path: `${S}/bag-${name}-sel.png` });
    await p.locator('[data-wear]').first().click(); await p.waitForTimeout(200);
    await p.locator('.dslot[data-bsel="slot:helmet"]').click(); await p.locator('[data-boff]').click(); await p.waitForTimeout(200);
    const after = await p.evaluate(() => ({ beat: GQ.G.run.beat, hp: GQ.G.run.hp, max: GQ.G.stats.maxHp, mons: GQ.G.run.monsters.map(m => m.x + ',' + m.y).join(' '), bag: GQ.G.run.bag.map(i => i.slot), chest: GQ.G.save.equip.chest?.name, helmet: GQ.G.save.equip.helmet?.name || null }));
    console.log(name, 'before', JSON.stringify(before), '\n   after', JSON.stringify(after), 'monsters same:', before.mons === after.mons, 'turn same:', before.beat === after.beat);
    if (name === 'desktop') await p.keyboard.press('Escape'); else await p.locator('#closebag').tap();
    await p.waitForTimeout(200);
    console.log(name, 'bag closed:', await p.evaluate(() => document.getElementById('modal').hidden && !document.getElementById('game').hidden));
    // cottage doll
    await p.evaluate(async () => { const g = await import('./js/game.js'); GQ.G.onEnd = () => {}; g.endRun('escape'); GQ.G.run = null; });
    await c.close();
  }
  // cottage
  {
    const p = await b.newPage({ viewport: { width: 1366, height: 860 } }); p.on('pageerror', e => errs.push('home: ' + e.message));
    await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
    await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
    await p.evaluate(async () => { const { makeItem } = await import('./js/gear.js'); const { D } = await import('./js/data.js'); const s = GQ.G.save;
      s.equip.ring = makeItem(3, 'magic', 0, 'ring'); s.stash.push(makeItem(3, 'rare', 0, 'gloves')); GQ.openPlace(D.town.places.find(x => x.id === 'home')); });
    await p.waitForTimeout(200); await p.locator('.dslot[data-hsel="slot:ring"]').click(); await p.waitForTimeout(150);
    await p.screenshot({ path: `${S}/home-doll.png` });
    await p.close();
  }
  console.log('ERRORS', errs);
  await b.close();
})();
