const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = await p.evaluate(async () => {
    const { D } = await import('./js/data.js'), g = await import('./js/game.js'), a = await import('./js/auto.js');
    const keep = ['giant', 'slinger', 'rallying', 'warband'], all = D.elites.powers;
    D.elites.powers = Object.fromEntries(keep.map(k => [k, all[k]])); D.elites.dungeons.underways = { chance: 1, powers: 4 };
    const s = GQ.G.save; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.totalXp = 3e5;
    g.startRun('underways'); GQ.G.onEnd = () => {}; const r = GQ.G.run;
    // floor 2 has elites
    const res = [];
    for (let f = 0; f < 4; f++) {
      const el = r.monsters.filter(m => m.elite);
      for (const m of el) { const base = D.monsters[m.id]; res.push({ f: r.floor, name: m.elite.name, powers: m.elite.powers, hp: m.def.hp, baseHp: base.hp, range: m.def.range, summon: m.def.summon, pack: r.monsters.filter(o => o.pack === m.pack).length }); }
      // hurt one elite below half to see the call
      const e = el[0]; if (e) { const n0 = r.monsters.length; e.awake = true; e.hp = Math.floor(e.def.hp * 0.5) + 1; r.p = { x: e.x + 1, y: e.y }; g.strike ? 0 : 0; e.hp = Math.floor(e.def.hp * 0.5); const st = e.def.summon; if (st && e.hp <= e.def.hp * st.at) res.push({ wouldCall: st }); res.push({ called: r.monsters.length - n0 }); }
      if (r.stairs) { r.p = { x: r.stairs.x, y: r.stairs.y }; g.interact(); }
    }
    D.elites.powers = all;
    return res;
  });
  console.log(JSON.stringify(out, null, 0)); console.log('ERRORS', errs); await b.close();
})();
