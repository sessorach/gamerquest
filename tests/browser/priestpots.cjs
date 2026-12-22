const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save, res = {};
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest'];
    s.active = ['priest']; s.xp.priest = g.xpFor(15); s.totalXp = g.xpFor(20); s.potions = { health: 7, mana: 1, escape: 3 };
    g.startRun('mine'); GQ.G.onEnd = () => {}; const r = GQ.G.run, st = GQ.G.stats;
    res.pack = r.pack; res.home = r.home;
    const ab = id => st.abilities.find(a => a.id === id);
    res.kit = st.abilities.filter(a => a.cls === 'priest').map(a => `${a.name} L${a.level}${a.locked ? ' (locked)' : ''}: ${a.desc}`);
    // Radiance with no enemies heals
    r.monsters = []; r.hp = 10; r.mana = 99; res.radAlone = g.useAbility(ab('radiance')); res.hpAfter = r.hp;
    // with enemies next to you: heals more and dazes
    const spots = [[1,0],[0,1],[-1,0]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => g.walkable(t.x, t.y));
    r.monsters = spots.map(t => ({ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 400 }, x: t.x, y: t.y, hp: 400, awake: true, stun: 0, summoned: false, pack: 0 }));
    r.hp = 10; r.mana = 99; r.cds = {}; g.useAbility(ab('radiance')); res.hpWith3 = r.hp; res.dazed = r.monsters.map(m => m.stun);
    r.mana = 99; r.cds = {}; g.useAbility(ab('guardian')); r.hp = 1; r.ward = 0; g.wait(); res.guardianLog = r.log.slice(-5).map(l => l.msg);
    // use one health potion, then go home
    r.hp = 5; g.usePotion('health'); g.endRun('victory'); res.after = { ...s.potions };
    return res; });
  console.log(JSON.stringify(out, null, 1));
  await p.evaluate(() => GQ.openPlace && GQ.openPlace({ id: 'home' })); await p.waitForTimeout(300);
  console.log('shelf:', await p.evaluate(() => [...document.querySelectorAll('h3')].find(h => h.textContent.includes('Potion shelf'))?.nextElementSibling?.textContent));
  console.log('ERRORS', errs); await b.close();
})();
