const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'done', pilgrim: 'active' }; s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'mage']; s.active = ['warrior', 'mage'];
    s.xp.warrior = g.xpFor(12); s.xp.mage = g.xpFor(12); s.totalXp = g.xpFor(14); s.potions = { health: 3 }; });
  await p.click('#tosettings'); await p.click('[data-setting="auto"][data-value="idle"]'); await p.click('#closesettings');
  const setup = await p.evaluate(async () => {
    const g = await import('./js/game.js'); GQ.enterDungeon('mine'); const r = GQ.G.run;
    r.monsters = []; r.items = []; r.seen.fill(1); r.hp = Math.floor(GQ.G.stats.maxHp * 0.5);
    // A shrine and the Wandering Scholar somewhere on this floor, away from you and the stairs.
    const tiles = []; for (let y = 0; y < r.map.h; y++) for (let x = 0; x < r.map.w; x++) { const d = Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y)); if (g.walkable(x, y) && d >= 4 && d <= 10 && !(r.stairs && r.stairs.x === x && r.stairs.y === y)) tiles.push({ x, y }); }
    r.shrine = { ...tiles[0], id: 'pilgrim' };
    const t2 = tiles.find(t => Math.abs(t.x - tiles[0].x) + Math.abs(t.y - tiles[0].y) > 4) || tiles[5];
    r.npc = { ...t2, id: 'scholar', name: 'Wandering Scholar', glyph: 's', color: '#7a9cff' };
    return { tiles: tiles.length, shrine: r.shrine, npc: [r.npc.x, r.npc.y], stairs: r.stairs, floor: r.floor };
  });
  await p.waitForTimeout(300);
  await p.keyboard.down('KeyF'); await p.keyboard.up('KeyF');
  let st;
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(500);
    st = await p.evaluate(() => ({ floor: GQ.G.run?.floor, shrine: !!GQ.G.run?.shrine, npc: !!GQ.G.run?.npc, pilgrim: GQ.G.save.quests.pilgrim, scholar: GQ.G.save.quests.scholar }));
    if (st.floor > 0) break; }
  const log = await p.evaluate(() => GQ.G.run.log.slice(-12).map(l => l.msg));
  console.log('setup', JSON.stringify(setup)); console.log('end', JSON.stringify(st));
  const order = ['Wandering Scholar:', 'You kneel at the shrine', 'Floor 2.'].map(k => log.findIndex(l => l.includes(k)));
  console.log('order (scholar, shrine, stairs):', order.join(' '));
  console.log('ERRORS', errs); await b.close();
})();
