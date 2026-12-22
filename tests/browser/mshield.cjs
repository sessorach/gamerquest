const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 850 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const T = await import('./js/talents.js'); const s = GQ.G.save, res = {};
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest'];
    s.active = ['mage']; s.xp.mage = g.xpFor(23); s.totalXp = g.xpFor(40); s.talents = {};
    for (let i = 0; i < 18; i++) { let done = false; for (const tier of T.tiersOf('mage')) for (const t of tier) if (!done && T.canAdd(s, 'mage', t.id, 99)) { T.addPoint(s, 'mage', t.id); done = true; } }
    GQ.enterDungeon('mine'); const r = GQ.G.run, st = GQ.G.stats; res.tal = ['echo', 'shieldPer', 'arcaneblast.stun'].map(k => k + '=' + st.tal[k]).join(' ');
    const ms = st.abilities.find(a => a.id === 'manashield'); res.desc = ms.desc;
    const spots = [[1,0],[0,1],[-1,0]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => g.walkable(t.x, t.y));
    r.monsters = spots.map(t => ({ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 400 }, x: t.x, y: t.y, hp: 400, awake: true, stun: 0, summoned: false, pack: 0 }));
    r.vis = new Uint8Array(r.map.w * r.map.h).fill(1);
    r.mana = 40; r.hp = st.maxHp; g.useAbility(ms); res.up = JSON.stringify(r.mshield);
    const hp0 = r.hp, m0 = r.mana; g.wait(); g.wait(); res.after2 = `hp -${hp0 - r.hp}, mana -${m0 - r.mana}`;
    g.useAbility(ms); res.lowered = r.mshield; const m1 = r.mana; res.lowerCost = m1 - r.mana;
    g.useAbility(ms); r.mana = 2; g.wait(); res.fail = r.mshield; 
    // echo: missile many times
    let echoes = 0; const mi = st.abilities.find(a => a.id === 'missile');
    for (let i = 0; i < 300; i++) { r.mana = 50; r.cds = {}; for (const m of r.monsters) m.hp = 400; r.hp = st.maxHp; r.log.length = 0; const n0 = 0; g.useAbility(mi, r.monsters[0]); echoes += r.log.slice(n0).filter(l => l.msg.startsWith('Echo')).length; }
    res.echoRate = echoes / 300; res.mlog = r.log.slice(-12).map(l => l.msg);
    res.log = r.log.slice(-4).map(l => l.msg); return res; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
