const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const out = await p.evaluate(async () => {
    const g = await import('./js/game.js'), res = {};
    const s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1 };
    s.unlocked = ['warrior', 'mage', 'priest', 'rogue']; s.active = ['rogue']; s.xp.rogue = g.xpFor(10); s.totalXp = g.xpFor(12);
    GQ.enterDungeon('mine'); const r = GQ.G.run, st = GQ.G.stats; res.falter = st.falter; res.cut = st.cutthroat;
    const around = []; for (const [dx, dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) { const x = r.p.x + dx, y = r.p.y + dy; if (g.walkable(x, y)) around.push({ x, y, dx, dy }); }
    res.around = around.length;
    const mk = (t, hp, boss) => ({ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 99, armor: 0, dodge: 0, boss }, x: t.x, y: t.y, hp, awake: true, stun: 0, summoned: false, pack: 0 });
    r.monsters = [mk(around[0], 1), mk(around[1], 99), mk(around[2], 99, true)];
    r.mana = 0; g.move(around[0].dx, around[0].dy);
    res.after = r.monsters.map(m => ({ hp: m.hp, stun: m.stun, boss: !!m.def.boss }));
    res.unaware = r.monsters.map(m => g.unaware(m));
    res.hitsOnYou = r.log.filter(l => / hits you /.test(l.msg)).length;
    // Backstab the dazed one: double damage.
    const bs = GQ.G.stats.abilities.find(a => a.id === 'backstab'); r.mana = 20; const dz = r.monsters.find(m => !m.def.boss), h0 = dz.hp;
    g.useAbility(bs, [dz.x - r.p.x, dz.y - r.p.y]); res.backstab = h0 - dz.hp; res.unawareAfter = g.unaware(dz);
    res.mana = r.mana; res.log = r.log.slice(-4).map(l => l.msg);
    res.text = GQ.G.stats.abilities ? (await import('./js/data.js')).D.classes.rogue.passiveText : '';
    return res; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
