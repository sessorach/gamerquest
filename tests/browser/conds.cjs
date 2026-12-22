const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest']; s.active = ['mage', 'priest'];
    for (const c of s.active) s.xp[c] = g.xpFor(14); s.totalXp = g.xpFor(16); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.G.save.autoSeen = Object.values(D.classes).flatMap(c => c.abilities.map(a => a.id)); }); // start from an empty Auto list
  await p.click('#tosettings'); await p.click('[data-setting="autoAb"][data-value="on"]'); await p.click('#openautoabs'); await p.waitForTimeout(100);
  const ids = await p.evaluate(() => [...document.querySelectorAll('[data-abtoggle]')].map(b => b.dataset.abtoggle));
  await p.click('[data-abtoggle="mend"]'); await p.click('[data-abtoggle="missile"]');
  await p.click('[data-abwhen="mend"]'); await p.selectOption('select[data-cond="mend"][data-key="hp"]', '50');
  await p.waitForTimeout(100); await p.screenshot({ path: `${process.env.S}/conds.png` });
  const label = await p.textContent('[data-abwhen="mend"]');
  await p.click('#closesettings');
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save, res = { conds: JSON.stringify(s.autoConds) };
    GQ.enterDungeon('mine'); const r = GQ.G.run, st = GQ.G.stats;
    const spots = [[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => g.walkable(t.x, t.y));
    r.monsters = spots.slice(0, 3).map(t => ({ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 4 }, x: t.x, y: t.y, hp: 4, awake: true, stun: 0, summoned: false, pack: 0 }));
    r.vis = new Uint8Array(r.map.w * r.map.h).fill(1);
    r.hp = st.maxHp; r.mana = 50; res.full = g.autoAbilityPick(['mend', 'missile'], s.autoConds)?.a.id;
    r.hp = Math.floor(st.maxHp * 0.4); res.low = g.autoAbilityPick(['mend', 'missile'], s.autoConds)?.a.id;
    res.passive = st.spellPct; res.mos = st.manaOnSpellHit;
    // Arcane Feedback: blast that kills 2+
    s.testTalents = true; const T = await import('./js/talents.js'); 
    const ab = st.abilities.find(a => a.id === 'arcaneblast'); res.ab = !!ab;
    return res; });
  console.log('label', label, JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
