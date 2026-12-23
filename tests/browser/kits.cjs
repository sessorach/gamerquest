const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save;
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest'];
    s.active = ['warrior', 'mage', 'priest']; for (const c of s.active) s.xp[c] = g.xpFor(23); s.totalXp = g.xpFor(40); s.testTalents = true;
    s.talents = { warrior: { laststand: 1, concussive: 1, retaliate: 3, warlord: 1 }, mage: { attunement: 2 }, priest: { miracle: 1 } };
    g.startRun('mine'); GQ.G.onEnd = () => {}; const r = GQ.G.run, st = GQ.G.stats, res = {};
    const ab = id => st.abilities.find(a => a.id === id);
    res.descs = ['payback', 'warcry', 'cleave', 'manashield', 'blink', 'radiance', 'guardian'].map(id => `${id} L${ab(id)?.level}: ${ab(id)?.desc}`);
    const spots = [[1,0],[0,1],[-1,0],[1,1]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => g.walkable(t.x, t.y));
    r.monsters = spots.map(t => ({ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 400 }, x: t.x, y: t.y, hp: 400, awake: true, stun: 0, summoned: false, pack: 0 }));
    const use = (id, d) => { r.mana = 200; r.cds = {}; return g.useAbility(ab(id), d); };
    const m0 = r.monsters[0]; use('payback', [m0.x - r.p.x, m0.y - r.p.y]); res.ironStun = m0.stun;
    use('cleave'); res.nova = r.monsters.map(m => m.stun);
    r.hp = 10; use('radiance'); res.radHp = r.hp;

    use('warcry'); r.hp = 1; r.ward = 0; g.wait(); res.braceHp = r.hp;
    r.warcry = null; r.hp = 1; r.ward = 0; r.mana = 0; for (let i = 0; i < 3 && !r.over; i++) g.wait(); res.miracleHp = r.hp; res.over = !!r.over;
    res.ironStunField = ab('payback').stun; res.log = GQ.G.run.log.slice(-8).map(l => l.msg); return res; });
  console.log(JSON.stringify(out, null, 1));
  // training hall renders
  await p.evaluate(() => GQ.openPlace && GQ.openPlace({ id: 'hall' })); await p.waitForTimeout(300);
  console.log('ERRORS', errs); await b.close();
})();
