// The late dungeons say what you're up against, in the list and as you walk in; a curse shows by your Health; packs of wolves draw fine.
const { chromium, devices } = require('playwright'); const S = process.env.S || process.env.SHOTS || '/tmp';
(async () => {
  const b = await chromium.launch(), errs = []; let bad = 0; const ok = (x, m) => { if (!x) bad++; console.log(x ? 'ok' : 'FAIL', m); };
  for (const [name, opt] of [['desk', { viewport: { width: 1280, height: 860 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(opt), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/?unlockall'); await p.waitForSelector('#title [data-new]'); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
    const list = await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save; s.upgrades = [...new Set([...(s.upgrades || []), ...Object.values(D.dungeons).map(d => d.way).filter(Boolean)])]; s.clears = Object.fromEntries(Object.keys(D.dungeons).slice(0, -1).map(k => [k, 1])); GQ.openPlace(D.town.places.find(x => x.id === 'gate' || /dungeon/i.test(x.name + x.id)));
      return [...document.querySelectorAll('#modal .dungeon')].map(e => ({ name: e.querySelector('b').firstChild.textContent, t: e.querySelector('.trouble')?.textContent || '', wide: e.scrollWidth - e.clientWidth })); });
    ok(list.length === 12, `${name}: ${list.length} dungeons listed`); ok(list.filter(d => d.t).map(d => d.name).join() === 'The Ashen Bastion,Sallow Fen,Galecrown Spire,Frostfang Pass,The Deepvault,The Hollow Gate', 'the six late ones say what the trouble is'); ok(list.every(d => d.wide <= 1), 'nothing runs off the side');
    await p.evaluate(() => [...document.querySelectorAll('#modal .trouble')][2].scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${S}/trouble-${name}.png` });
    // Saving up for the way to the next one: it says what it's like already, and the ones after it don't.
    const later = await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save, was = [{ ...s.clears }, s.upgrades]; s.clears = Object.fromEntries(Object.keys(D.dungeons).slice(0, 7).map(k => [k, 1])); s.upgrades = s.upgrades.filter(u => u !== 'wayfen'); document.querySelector('#modal [data-close], #modal .leave')?.click(); GQ.openPlace(D.town.places.find(x => x.id === 'gate' || /dungeon/i.test(x.name + x.id)));
      const l = [...document.querySelectorAll('#modal .dungeon.locked')]; l[0]?.scrollIntoView({ block: 'center' }); return { was, l: l.map(e => ({ name: e.querySelector('b').firstChild.textContent, t: e.querySelector('.trouble')?.textContent || '', o: +getComputedStyle(e).opacity, txt: e.innerText })) }; });
    ok(later.l[0]?.name === 'Sallow Fen' && /Cursed/.test(later.l[0].t) && /causeway/i.test(later.l[0].txt) && later.l[0].o > .8, `${later.l[0]?.name} says what it's like while you save for the causeway`); ok(later.l.slice(1).length === 4 && later.l.slice(1).every(x => !x.t), "the ones after it don't yet");
    await p.screenshot({ path: `${S}/saving-${name}.png` }); await p.evaluate(w => { GQ.G.save.clears = w[0]; GQ.G.save.upgrades = w[1]; }, later.was);
    await p.evaluate(() => { GQ.G.save.clears.frostfang = 0; GQ.enterDungeon('frostfang'); }); await p.waitForFunction(() => GQ.G.run); await p.waitForTimeout(700);
    ok(await p.evaluate(() => GQ.G.run.log.some(l => /big packs/.test(l.msg))), 'the log says so on your first visit');
    const n = await p.evaluate(() => { const r = GQ.G.run; r.vis.fill(1); r.seen.fill(1); r.hp = 60; r.curse = { turns: 5 }; r.monsters.sort((a, b) => Math.hypot(a.x - r.p.x, a.y - r.p.y) - Math.hypot(b.x - r.p.x, b.y - r.p.y)); return r.monsters.filter(m => m.id === 'frostwolf').length; });
    ok(n > 25, `${n} wolves on the first floor`); await p.evaluate(() => { document.activeElement?.blur(); }); await p.keyboard.press('.'); await p.waitForTimeout(500); ok(await p.evaluate(() => [...document.querySelectorAll('.status')].some(e => e.textContent === 'Cursed 4' && /70% less/.test(e.title))), 'a curse shows how long is left'); await p.screenshot({ path: `${S}/wolves-${name}.png` }); await c.close();
  }
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
