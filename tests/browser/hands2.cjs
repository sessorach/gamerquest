const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const ev = (f, a) => p.evaluate(f, a);
  const mk = async (base, slot = 'weapon', ilvl = 8) => ev(async ({ base, ilvl, slot }) => { const gear = await import('/js/gear.js'); let it; do it = gear.makeItem(ilvl, 'normal', 0, slot); while (it.base !== base); return it; }, { base, ilvl, slot });
  const sword = await mk('shortsword'), axe = await mk('axe'), maul = await mk('maul'), ga = await mk('greataxe'), staff = await mk('staff'), tome = await mk('tome', 'offhand');
  console.log('lines:', JSON.stringify(await ev(async (its) => { const gear = await import('/js/gear.js'); return its.map(i => gear.itemLines(i)); }, [maul, staff, tome])));
  const fight = async (equip, mon, ability) => ev(async ({ equip, mon, ability }) => { const g = await import('/js/game.js'); const s = GQ.G.save; s.name = 'T'; s.equip = equip; s.quests.warren = 'active'; s.clears.warren = 1; s.clears.briarwood = 1;
    s.xp.adventurer = 99999; s.totalXp = 99999;
    GQ.enterDungeon('mine'); const r = GQ.G.run; GQ.G.stats.crit = 0;
    const sk = g.monsterAt(mon, 9); r.monsters = [{ id: mon, def: { ...sk, dodge: 0 }, x: r.p.x + 1, y: r.p.y, hp: 999, awake: true, stun: 5, summoned: false, pack: 0 }];
    if (!g.walkable(r.p.x + 1, r.p.y)) r.map.t[r.p.y * r.map.w + r.p.x + 1] = 1;
    r.log.length = 0; let total = 0, n = 20;
    for (let i = 0; i < n; i++) { const before = r.monsters[0].hp;
      if (ability) { r.mana = 99; r.cds = {}; g.useAbility(GQ.G.stats.abilities.find(a => a.id === ability), [1, 0]); }
      else g.move(1, 0);
      total += before - r.monsters[0].hp; r.monsters[0].stun = 5; r.hp = 999; }
    return { perTurn: total / n, armor: sk.armor, hits: r.log.filter(l => /You hit/.test(l.msg)).length, sample: r.log.slice(0, 3).map(l => l.msg) }; }, { equip, mon, ability });
  for (const mon of ['skeleton', 'ghoul']) {
    console.log(mon);
    console.log(' sword alone', JSON.stringify(await fight({ weapon: sword }, mon)));
    console.log(' sword + axe', JSON.stringify(await fight({ weapon: sword, offhand: axe }, mon)));
    console.log(' maul       ', JSON.stringify(await fight({ weapon: maul }, mon)));
    console.log(' greataxe   ', JSON.stringify(await fight({ weapon: ga }, mon)));
  }
  console.log('power strike dual', JSON.stringify(await fight({ weapon: sword, offhand: axe }, 'ghoul', 'power')));
  console.log('power strike one ', JSON.stringify(await fight({ weapon: sword }, 'ghoul', 'power')));
  // staff mana on kill, tome stats
  console.log('staff kill', JSON.stringify(await ev(async staff => { const g = await import('/js/game.js'); const s = GQ.G.save; s.equip = { weapon: staff };
    GQ.enterDungeon('mine'); const r = GQ.G.run; const st = GQ.G.stats;
    const sk = g.monsterAt('ghoul', 9); r.monsters = [{ id: 'ghoul', def: { ...sk, dodge: 0 }, x: r.p.x + 1, y: r.p.y, hp: 1, awake: true, stun: 5, summoned: false, pack: 0 }];
    if (!g.walkable(r.p.x + 1, r.p.y)) r.map.t[r.p.y * r.map.w + r.p.x + 1] = 1;
    r.mana = 0; g.move(1, 0); return { manaOnKill: st.manaOnKill, manaAfter: r.mana, spellPct: st.spellPct }; }, staff)));
  console.log('tome', JSON.stringify(await ev(async (eq) => { const s = GQ.G.save; s.equip = eq; GQ.enterDungeon('mine'); const st = GQ.G.stats; return { spellPct: st.spellPct, spellAll: st.spellAll, offDmg: st.offDmg }; }, { weapon: sword, offhand: tome })));
  // old staff without manaOnKill gets it back on load
  console.log('fix', JSON.stringify(await ev(async staff => { const gear = await import('/js/gear.js'); const it = JSON.parse(JSON.stringify(staff)); delete it.stats.manaOnKill; gear.fixOldGear(it); return it.stats; }, staff)));
  console.log('ERRORS', errs); await b.close();
})();
