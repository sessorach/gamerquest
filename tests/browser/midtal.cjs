const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const T = await import('./js/talents.js'); const s = GQ.G.save, res = {};
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1, cinderdeep: 1 }; s.unlocked = ['warrior', 'mage', 'priest', 'pyromancer'];
    const setup = (active, tals) => {
      s.active = active; for (const c of active) s.xp[c] = g.xpFor(90); s.totalXp = g.xpFor(95);
      // open tiers 1-6 in each tree: spend 15 points down the ranked talents
      s.talents = {};
      for (const tree of active) for (let i = 0; i < 15; i++) { let done = false; for (const tier of T.tiersOf(tree)) for (const t of tier) if (!done && T.canAdd(s, tree, t.id, 99)) { T.addPoint(s, tree, t.id); done = true; } }
      g.startRun('mine'); GQ.G.onEnd = () => {}; const r = GQ.G.run;
      const spots = [[1,0],[0,1],[-1,0]].map(([dx,dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => g.walkable(t.x, t.y));
      r.monsters = spots.map(t => ({ id: 'skeleton', def: { ...g.monsterAt('skeleton', 9), hp: 400 }, x: t.x, y: t.y, hp: 400, awake: true, stun: 0, summoned: false, pack: 0 }));
      r.vis = new Uint8Array(r.map.w * r.map.h).fill(1);
      return r;
    };
    const ab = id => GQ.G.stats.abilities.find(a => a.id === id);
    // Warrior + Pyromancer: Blood Price, Berserker, Fire Eater, Firebrand
    let r = setup(['warrior', 'pyromancer'], {}); const tal = GQ.G.stats.tal;
    res.wp = ['bloodPrice', 'berserk', 'fireEater', 'firebrand'].map(k => `${k}=${tal[k]}`).join(' ');
    r.mana = 0; r.hp = 50; r.cds = {}; const m0 = r.monsters[0];
    res.affordFirebolt = g.affordable(ab('firebolt')); const hp0 = r.hp; g.useAbility(ab('payback'), [m0.x - r.p.x, m0.y - r.p.y]);
    res.ironPaidHp = hp0 - r.hp + ' (iron costs ' + ab('payback').mana + ')'; res.firebrandBurn = JSON.stringify(m0.burn);
    for (const m of r.monsters) m.burn = { dmg: 1, turns: 5 }; r.mana = 0; g.wait(); res.fireEaterMana = r.mana;
    // Berserker: compare hits at full and 10% Health
    const avgHit = hpFrac => { let t = 0; for (let i = 0; i < 200; i++) { const m = r.monsters[1] || r.monsters[0]; m.hp = 400; r.hp = Math.round(GQ.G.stats.maxHp * hpFrac); const h = m.hp; GQ.strikeTest ? 0 : 0; g.move(m.x - r.p.x, m.y - r.p.y); t += h - m.hp; } return Math.round(t / 2) / 100; };
    res.berserkFull = avgHit(1); res.berserkLow = avgHit(0.1);
    // Mage + Priest: Mana Shield, Spellblade, Lifebond, Judgment
    r = setup(['mage', 'priest'], {}); const t2 = GQ.G.stats.tal;
    res.mp = ['manaShield', 'spellblade', 'spellLeech', 'judgment'].map(k => `${k}=${t2[k]}`).join(' ');
    r.mana = 30; r.hp = GQ.G.stats.maxHp; r.ward = 0; const hpB = r.hp; for (let i = 0; i < 3; i++) g.wait(); res.manaShield = `hp lost ${hpB - r.hp}, mana ${r.mana}`;
    r.mana = 5; const m1 = r.monsters[0]; m1.hp = 400; g.move(m1.x - r.p.x, m1.y - r.p.y); res.spellbladeHit = 400 - m1.hp; res.spellbladeMana = r.mana;
    r.hp = 10; r.mana = 100; r.cds = {}; const others = r.monsters.map(m => m.hp); g.useAbility(ab('mend')); res.judgment = r.monsters.map((m, i) => others[i] - m.hp).join('/'); res.mendHp = r.hp;
    res.log = r.log.slice(-6).map(l => l.msg);
    return res; });
  console.log(JSON.stringify(out, null, 1)); const ok = (c, m) => console.log(c ? 'ok' : 'FAIL', m);
  ok(/bloodPrice=2 berserk=0.5 fireEater=1 firebrand=2/.test(out.wp) && /spellblade=1 spellLeech=0.2 judgment=0.5/.test(out.mp), 'the milestones are switched on');
  ok(out.affordFirebolt && +out.ironPaidHp.split(' ')[0] >= 8, 'Blood Price pays with Health'); ok(out.berserkLow > out.berserkFull, 'Berserker hits harder when you are hurt'); ok(out.spellbladeHit > 5, 'Spellblade');
  ok(+out.judgment.split('/')[0] > 5 && /^\d+\/0/.test(out.judgment), 'Judgment lands on one enemy'); ok(out.fireEaterMana > 0 && /dmg/.test(out.firebrandBurn), 'Fire Eater and Firebrand');
  console.log('ERRORS', errs); await b.close();
})();
