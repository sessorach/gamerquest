const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(async () => { const gear = await import('./js/gear.js'); const s = GQ.G.save; s.name = 'Tess';
    s.stash = [gear.makeItem(10, 'magic'), gear.makeItem(10, 'rare')]; s.vault = [gear.makeItem(10, 'rare')]; s.supplies = { scrap: 5 }; s.potions = { health: 5 };
    s.fish = { total: 3, junk: 0, counts: { perch: 3 }, best: {}, got: [], wall: [], creel: [] }; GQ.showTown(); });
  const look = () => p.evaluate(() => { const q = x => !!document.querySelector(x), t = document.querySelector('#modal')?.innerText || '';
    return { title: document.querySelector('#modal h2')?.innerText, doll: q('.doll'), stash: /in your stash/.test(t), name: q('#yname'), sets: q('#gsetform') || /Gear sets/.test(t), saved: /Saved items ·/.test(t), shelf: /Potion shelf/.test(t), supplies: /Supplies/.test(t), fish: /Fish log|perch/i.test(t), tabs: q('[data-hleft], [data-hright]') }; });
  const res = {};
  for (const k of ['gear', 'bucket', 'look', 'sets', 'saved', 'shelf', 'fish']) { await p.evaluate(k => GQ.openCottage(k), k); await p.waitForTimeout(150); res[k] = await look(); await p.keyboard.press('Escape'); await p.waitForTimeout(100); }
  console.log(JSON.stringify(res));
  const only = (k, keys) => { const r = res[k], on = Object.entries(r).filter(([x, v]) => v === true && x !== 'supplies').map(([x]) => x); ok(JSON.stringify(on.sort()) === JSON.stringify(keys.sort()), `${k} panel shows only ${keys}: ${on}`); };
  only('gear', ['doll', 'stash']); only('bucket', ['stash']); only('look', ['name']); only('sets', ['sets']); only('saved', ['saved']); only('shelf', ['shelf']); only('fish', ['fish']);
  ok(res.shelf.supplies, 'the shelf lists supplies too');
  // the furniture: the stand equips, the bucket sorts and sells, the mirror has the name
  await p.evaluate(() => { const h = GQ.G.town; }); 
  const walk = async (x, y, key) => { await p.evaluate(([x, y]) => { GQ.G.town.p = { x, y }; GQ.drawTown(); }, [x, y]); await p.keyboard.press(key); await p.waitForTimeout(250);
    const r = await look(); await p.keyboard.press('Escape'); await p.waitForTimeout(150); return r; };
  await p.evaluate(async () => { const h = (await import('./js/data.js')).D.town.places.find(x => x.id === 'home'); GQ.G.town.p = { x: h.x + h.w, y: h.y }; GQ.drawTown(); }); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  const inRoom = await p.evaluate(() => GQ.G.town.room);
  const bucket = await walk(3, 5, 'ArrowLeft'), stand = await walk(5, 2, 'ArrowUp'), mirror = await walk(3, 2, 'ArrowUp');
  ok(inRoom === 'home' && !bucket.doll && bucket.stash && stand.doll && stand.stash && !bucket.name, 'the bucket and the gear stand open their own panels: ' + bucket.title + ' / ' + stand.title);
  ok(mirror.name && !mirror.doll, 'the mirror opens just the name and look: ' + mirror.title);
  console.log('ERRORS', errs); await b.close();
})();
