// The first gear you find points at the bag, a fall keeps it short, and no job board is mentioned before there is one.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  await p.evaluate(async () => { window.g = await import('./js/game.js'); window.gear = await import('./js/gear.js'); GQ.G.save.quests.warren = 'active'; GQ.enterDungeon('warren'); });
  await p.waitForTimeout(900);
  const find = () => p.evaluate(() => { const r = GQ.G.run; for (const m of r.monsters) m.hp = 9999; r.bag.push(gear.makeItem(2)); r.hp = 30; }).then(() => p.keyboard.press('Space')).then(() => p.waitForTimeout(500));
  ok(!await p.evaluate(() => document.querySelector('[data-bag].nudge')), 'no nudge with an empty bag');
  await find();
  ok(/open your bag and equip/.test(await p.evaluate(() => document.getElementById('banner').innerText)), 'the first gear gets a banner');
  ok(await p.evaluate(() => !!document.querySelector('[data-bag].nudge')), 'the Bag button glows');
  await p.screenshot({ path: process.env.S + '/firstgear.png' });
  await p.keyboard.press('KeyB'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150); await find();
  ok(!await p.evaluate(() => document.querySelector('[data-bag].nudge')), 'and stops once the bag has been opened');
  const line = await p.evaluate(() => { const a = [g.handInLine(null, false), g.handInLine(null, true)]; GQ.G.save.upgrades.push('board'); a.push(g.handInLine(null, false)); GQ.G.save.upgrades.pop(); return a; });
  ok(/paid once Millbrook has a job board/.test(line[0]) && /^Get home and you'll/.test(line[1]) && /Hand it in at the job board/.test(line[2]), line.join(' / '));
  await p.evaluate(() => { GQ.G.run.hp = 0; g.endRun ? g.endRun('death') : 0; }); await p.waitForTimeout(2500);
  const fell = await p.evaluate(() => document.getElementById('modal').innerText);
  ok(/On floor 1 of 3\s+Kept \d+ experience( and \d+ of \d+ gold)?\s+Kept your best find: \S.*\s+Lost everything else you found/.test(fell) && !await p.evaluate(() => document.querySelector('#modal .found')), 'a fall is short, with no list of what was lost');
  await p.screenshot({ path: process.env.S + '/fell.png' });
  // What got you: a regular monster, a boss, and an elite by its own name.
  for (const [id, kind, want] of [['cultist', '', /^An Ash Cultist got you$/m], ['wolf', '', /^A Wolf got you$/m], ['forgemaster', '', /^The Forgemaster got you$/m], ['goblin', 'elite', /^Rotmaw the Goblin got you$/m]]) {
    await p.evaluate(() => { document.getElementById('home')?.click(); GQ.enterDungeon('warren'); }); await p.waitForFunction(() => GQ.G.run && !GQ.G.run.over); await p.waitForTimeout(900);
    await p.evaluate(async ([id, kind]) => { const { D } = await import('./js/data.js'), r = GQ.G.run, m = r.monsters[0]; r.monsters = [m]; m.id = id; m.def = { ...D.monsters[id], lvl: 5, hp: 999, damage: [500, 500], speed: 1 }; if (kind) { m.def.elite = true; m.def.name = 'Rotmaw the Goblin'; }
      m.hp = 999; m.awake = true; GQ.G.stats.dodge = 0; const [x, y] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [r.p.x + a, r.p.y + b]).find(([x, y]) => g.walkable ? g.walkable(x, y) : true); m.x = x; m.y = y; r.hp = 1; if (id === 'wolf') r.portal = { x: 0, y: 0 }; g.wait(); }, [id, kind]);
    await p.waitForSelector('#home', { timeout: 8000 }).catch(() => {}); const t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/The boss was dead, but/.test(t) === (id === 'wolf'), 'falling after the boss says so, and only then'); ok(want.test(t) && /On floor 1 of 3/.test(t), t.replace(/\s*\n\s*/g, ' / ').slice(0, 120)); if (id === 'cultist') await p.screenshot({ path: process.env.S + '/killer.png' });
  }
  console.log('ERRORS', errs); await b.close();
})();
