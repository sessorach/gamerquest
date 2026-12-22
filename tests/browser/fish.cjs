const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  // No rod: a line about Tobin.
  await p.evaluate(async () => { const s = GQ.G.save; s.clears = { warren: 1 }; s.quests = { warren: 'done', workshop: 'done' }; s.upgrades = ['workshop'];
    const { D } = await import('./js/data.js'); D.fishing.wait = [0.2, 0.3]; D.fishing.baitWait = [0.1, 0.2]; GQ.showTown(); GQ.G.town.p = { x: 16, y: 12 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150); // (16,13) is the Fisher
  out.fisherNoRod = await p.evaluate(() => GQ.G.town.say?.text);
  await p.evaluate(() => { GQ.G.town.p = { x: 17, y: 12 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150);
  out.noRod = await p.evaluate(() => document.getElementById('log').innerText);
  // Rod: one cast, one catch, then it stops.
  await p.evaluate(() => { GQ.G.save.upgrades.push('rod'); GQ.drawTown(); });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100);
  out.casting = await p.evaluate(() => !!GQ.G.town.fishing);
  await p.screenshot({ path: process.env.S + '/fish_cast.png' });
  await p.waitForTimeout(1400);
  out.first = await p.evaluate(() => ({ log: document.getElementById('log').innerText, fishing: !!GQ.G.town.fishing, fish: GQ.G.save.fish }));
  // Four more fish -> the stool; then it keeps casting.
  await p.evaluate(() => { const f = GQ.G.save.fish; f.total = 4; });
  for (let i = 0; i < 12 && !(await p.evaluate(() => GQ.G.save.fish.got.includes('stool'))); i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(1300); }
  out.stool = await p.evaluate(() => ({ got: GQ.G.save.fish.got, say: GQ.G.town.say?.text, banner: document.querySelector('.banner')?.innerText }));
  await p.evaluate(() => { GQ.G.town.fishing = null; GQ.G.town.p = { x: 17, y: 12 }; GQ.drawTown(); });
  const n0 = await p.evaluate(() => GQ.G.save.fish.total + GQ.G.save.fish.junk);
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(5000);
  out.autoCatches = await p.evaluate(n0 => GQ.G.save.fish.total + GQ.G.save.fish.junk - n0, n0);
  out.auto = await p.evaluate(() => ({ fishing: !!GQ.G.town.fishing, total: GQ.G.save.fish.total, junk: GQ.G.save.fish.junk }));
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100);
  out.stopped = await p.evaluate(() => !GQ.G.town.fishing);
  // Jump to 59, catch to the hat and the wall.
  await p.evaluate(() => { const f = GQ.G.save.fish; f.total = 59; f.got = ['stool', 'bait', 'wall']; GQ.G.town.p = { x: 17, y: 12 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100);
  for (let i = 0; i < 30 && !(await p.evaluate(() => GQ.G.save.fish.got.includes('hat'))); i++) await p.waitForTimeout(400);
  out.hat = await p.evaluate(() => ({ got: GQ.G.save.fish.got, hat: GQ.G.save.stash.find(i => i.unique === 'fishhat') }));
  await p.keyboard.press('ArrowLeft');
  out.talk = await p.evaluate(() => { GQ.G.town.p = { x: 16, y: 12 }; return 1; });
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100);
  out.fisherRod = await p.evaluate(() => GQ.G.town.say?.text);
  // Cottage fish tab: mount the best fish.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home')); });
  await p.waitForTimeout(300);
  await p.evaluate(() => GQ.openCottage('fish')); await p.waitForTimeout(200);
  const m = await p.$('[data-fmount]'); if (m) await m.click(); await p.waitForTimeout(200);
  out.wall = await p.evaluate(() => GQ.G.save.fish.wall);
  await p.screenshot({ path: process.env.S + '/fish_log.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => { GQ.G.town.p = { x: 4, y: 13 }; GQ.drawTown(); }); await p.waitForTimeout(200);
  await p.screenshot({ path: process.env.S + '/fish_home.png' });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
