const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const G2 = await import('./js/gear.js'); const s = GQ.G.save, res = {};
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'mage']; s.active = ['mage'];
    s.xp.mage = g.xpFor(10); s.totalXp = g.xpFor(12);
    for (const L of [5, 40]) { let it; do it = G2.makeItem(L, 'normal', 0, 'weapon'); while (it.base !== 'staff'); res['staff' + L] = it.stats.manaOnKill; }
    GQ.enterDungeon('briarwood'); const r = GQ.G.run, st = GQ.G.stats;
    const spot = [[2,0],[0,2],[-2,0],[0,-2]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).find(t => g.walkable(t.x, t.y));
    r.monsters = [{ id: 'goblin', def: { ...g.monsterAt('goblin', 5), hp: 999 }, x: spot.x, y: spot.y, hp: 999, awake: false, stun: 0, summoned: false, pack: 0 }];
    r.vis = new Uint8Array(r.map.w * r.map.h).fill(1); r.mana = 0; r.kcds = {};
    res.pick = g.autoAbilityPick(['missile', 'breath'], {})?.a.id; // no mana for missile: breath next
    r.mana = 50; res.pick2 = g.autoAbilityPick(['missile', 'breath'], {})?.a.id;
    r.monsters = []; r.mana = 0; res.pickNoFoes = g.autoAbilityPick(['missile', 'breath'], {})?.a.id;
    return res; });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
