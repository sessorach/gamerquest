const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const Q = await import('./js/quests.js'); const s = GQ.G.save, res = {};
    s.quests = { warren: 'done' }; s.unlocked = ['warrior', 'mage', 'priest', 'pyromancer']; for (const c of s.unlocked) s.xp[c] = g.xpFor(9); s.totalXp = g.xpFor(20);
    s.clears = { warren: 1, briarwood: 1, mine: 1 };
    res.early = Q.boardQuests(s, g.levelFor).map(x => x.id);
    s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1, cinderdeep: 1 };
    res.late = Q.boardQuests(s, g.levelFor).map(x => x.id);
    // a fire ability's killing blow on the boss counts as Burning
    s.active = ['pyromancer']; s.quests.trialfire = 'active'; s.clears.bastion = 1;
    g.startRun('bastion'); GQ.G.onEnd = () => {}; const r = GQ.G.run;
    const fb = GQ.G.stats.abilities.find(a => a.burn && a.shape !== 'self'); res.ab = fb?.id;
    const sp = [[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).find(t => g.walkable(t.x, t.y));
    const def = { ...g.monsterAt('marshal', 25) }; r.monsters = [{ id: 'marshal', def, x: sp.x, y: sp.y, hp: 1, awake: true, stun: 0, summoned: false, pack: 0 }];
    r.vis = new Uint8Array(r.map.w * r.map.h).fill(1); r.mana = 99; r.cds = {};
    g.useAbility(fb, [sp.x - r.p.x, sp.y - r.p.y]); res.dead = !r.monsters.length; res.bossBurning = r.bossBurning;
    res.t7 = ['warrior', 'mage'].map(t => GQ.G.save && JSON.stringify(Object.keys(s.talents)));
    return res; });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
