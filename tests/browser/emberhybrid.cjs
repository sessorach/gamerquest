const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const out = await p.evaluate(async () => {
    const g = await import('./js/game.js'), gear = await import('./js/gear.js'), res = {};
    const s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 };
    s.unlocked = ['warrior', 'mage', 'priest']; s.active = ['warrior', 'mage']; s.xp.warrior = g.xpFor(10); s.xp.mage = g.xpFor(8); s.totalXp = g.xpFor(12);
    const st0 = g.computeStats(s); res.spellAll = st0.spellAll;
    const staff = gear.makeUnique('emberstaff', 9); res.damage = staff.damage; res.lines = gear.itemLines(staff);
    // An Emberwood Staff from before today: bare-fist damage, no Spellblade.
    const old = JSON.parse(JSON.stringify(staff)); old.damage = [3, 5]; delete old.stats.spellblade;
    gear.fixOldGear(old); res.fixed = { damage: old.damage, blade: old.stats.spellblade };
    s.equip.weapon = staff; delete s.equip.offhand;
    const st = g.computeStats(s); res.blade = st.spellblade; res.dmg = st.dmg; res.spellAllWorn = st.spellAll; res.spellPct = st.spellPct;
    // Hit a big dummy with plain attacks and check every hit includes spell damage (min possible = (dmg0 + spellAll) * (1 + spellPct) - armor).
    GQ.enterDungeon('mine'); const r = GQ.G.run;
    const spot = [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy, dx, dy })).find(t => g.walkable(t.x, t.y));
    r.monsters = [{ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 9999, armor: 0, dodge: 0 }, x: spot.x, y: spot.y, hp: 9999, awake: true, stun: 0, summoned: false, pack: 0 }];
    const hits = [];
    for (let i = 0; i < 30; i++) { const m = r.monsters[0]; if (!m) break; const h0 = m.hp; r.hp = GQ.G.stats.maxHp; g.move(spot.dx, spot.dy); const m2 = r.monsters[0]; if (m2) { hits.push(h0 - m2.hp); m2.hp = 9999; m2.burn = null; m2.x = spot.x; m2.y = spot.y; } }
    res.hits = [Math.min(...hits), Math.max(...hits)];
    res.expectMin = Math.round(Math.round(st.dmg[0] + st.spellAll) * (1 + st.spellPct));
    res.log = r.log.slice(-3).map(l => l.msg);
    return res; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
