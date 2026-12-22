const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const kill = async (withTavern) => p.evaluate(async (withTavern) => {
    const { D } = await import('./js/data.js'); D.buildings.ingredientChance = 1;
    const s = GQ.G.save; s.quests = { warren: 'done', captain: 'done' }; s.clears = { warren: 1 }; s.upgrades = withTavern ? ['workshop', 'tavern'] : ['workshop'];
    const g = await import('./js/game.js'); g.startRun('warren'); const r = GQ.G.run; GQ.G.onEnd = () => {};
    const e = r.monsters.find(m => !m.def.boss);
    r.p = { x: e.x, y: e.y + 1 }; if (!g.walkable(r.p.x, r.p.y) || g.monAt(r.p.x, r.p.y)) r.p = { x: e.x - 1, y: e.y };
    e.hp = 1; e.def.dodge = 0; for (const m of r.monsters) m.stun = 99;
    g.move(Math.sign(e.x - r.p.x), Math.sign(e.y - r.p.y));
    const got = { killed: !r.monsters.includes(e), ingred: r.ingred || 0 };
    const before = s.supplies?.pepper || 0; g.endRun('escape'); got.home = (s.supplies?.pepper || 0) - before; return got; }, withTavern);
  const out = { without: await kill(false), with: await kill(true) };
  out.dungeonCard = await p.evaluate(async () => { GQ.G.run = null; GQ.showTown(); const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'dungeons')); return document.querySelector('.dungeon p.muted')?.innerText; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
