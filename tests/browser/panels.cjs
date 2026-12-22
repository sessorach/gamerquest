const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {}, shot = n => p.screenshot({ path: `${process.env.S}/panel_${n}.png` });
  await p.evaluate(async () => { const gear = await import('./js/gear.js'), s = GQ.G.save; s.name = 'Tess'; s.gold = 500;
    s.upgrades = ['workshop', 'rod', 'museum', 'chest', 'shelves', 'rack', 'forge']; s.clears = { warren: 1, briarwood: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    for (let i = 0; i < 9; i++) s.stash.push(gear.makeUnique(['cleaver', 'kindling', 'martyr'][i % 3], 5));
    s.vault = s.stash.splice(0, 4); s.smithLast = s.stash[0].uid;
    s.potions = { health: 5, mana: 3, escape: 1 }; s.supplies = { scrap: 20, timber: 12, fish: 30 };
    s.fish = { total: 40, junk: 3, counts: { perch: 4, boot: 2, goldcarp: 1 }, best: { perch: 1.2 }, got: ['stool', 'bait', 'wall'], wall: [{ id: 'goldcarp', lb: 5, uid: 'w' }], creel: [{ id: 'mayor', lb: 20, uid: 'm' }] };
    globalThis.GQ_FOCUS_PANELS = true;
    GQ.showTown(); const h = (await import('./js/data.js')).D.town.places.find(x => x.id === 'home'); GQ.G.town.p = { x: h.x + h.w, y: h.y }; GQ.drawTown(); });
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  const bump = async (x, y, dx, dy, name) => { await p.evaluate(([x, y]) => { GQ.G.town.p = { x, y }; GQ.drawTown(); }, [x, y]); await p.keyboard.press(dx ? (dx < 0 ? 'ArrowLeft' : 'ArrowRight') : dy < 0 ? 'ArrowUp' : 'ArrowDown'); await p.waitForTimeout(400); await shot(name); await p.keyboard.press('Escape'); await p.waitForTimeout(200); };
  await bump(4, 6, 0, -1, 'chest');     // chest at (4,5)
  await bump(3, 2, 0, -1, 'mirror');    // mirror (3,1)
  await bump(11, 4, 0, -1, 'shelf_x');  // (11,3) shelf from below
  await bump(7, 2, 0, -1, 'rack');      // rack (7,1)
  await bump(11, 2, 0, -1, 'creel');    // creel (11,1)
  await bump(2, 6, 0, -1, 'bucket');    // full page, for comparison
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // the market
  await p.evaluate(async () => { const m = (await import('./js/data.js')).D.town.places.find(x => x.id === 'market'); GQ.G.town.p = { x: m.x, y: m.y + m.h }; GQ.drawTown(); });
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.market = await p.evaluate(() => ({ room: GQ.G.town.room, objs: GQ.G.town.objs.map(o => o.name), folk: GQ.G.town.folk.map(f => f.name) }));
  await p.evaluate(() => { GQ.G.town.p = { x: 2, y: 2 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.bought = await p.evaluate(() => ({ say: GQ.G.town.say?.text, gold: GQ.G.save.gold, hp: GQ.G.save.potions.health }));
  await shot('market');
  await p.evaluate(() => { GQ.G.town.p = { x: 10, y: 3 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.smith = await p.evaluate(() => ({ page: !!document.querySelector('.place.market'), tab: document.querySelector('[data-mktab].on')?.dataset.mktab }));
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
