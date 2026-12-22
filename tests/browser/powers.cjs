const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  await p.evaluate(async () => { const { xpFor } = await import('./js/game.js'); const s = GQ.G.save; s.name = 'Tess'; s.totalXp = xpFor(20); GQ.showTown(); GQ.enterDungeon('warren'); });
  await p.waitForFunction(() => GQ.G.run, null, { timeout: 8000 }); await p.waitForTimeout(300);
  // Each case: put two rats next to you (east and north-east), set one power, bump east, report.
  const res = await p.evaluate(async () => { const g = await import('./js/game.js'); const out = {};
    const r = GQ.G.run, G = GQ.G, base = { ...G.stats };
    const setup = (stats, n = 2, hp = 999, bite = 0) => { for (const k of ['lifeLeech','cleave','executePct','burstOnKill','healOnKill','guardOnKill','stunHit','rootHit','thornsHit','riposte']) delete G.stats[k]; Object.assign(G.stats, base, { crit: 0, dodge: 0, dmg: [10, 10] }, stats); r.monsters.length = 0; r.hp = Math.round(G.stats.maxHp * 0.9); r.ward = 0;
      const free = [[1, 0], [1, -1], [0, -1], [-1, 0], [1, 1]].map(([dx, dy]) => [r.p.x + dx, r.p.y + dy]);
      for (let i = 0; i < n; i++) { const [x, y] = free[i]; r.map.t[y * r.map.w + x] = r.map.t[r.p.y * r.map.w + r.p.x]; const m = { id: 'rat', def: { ...g.foeFor ? {} : {}, ...(r.monsters[0]?.def || {}) }, x, y, hp: hp, awake: true, stun: 0, summoned: false };
        m.def = { name: 'rat', hp, damage: [bite, bite], armor: 0, xp: 1, lvl: 1 }; if (!bite) m.stun = 9; r.monsters.push(m); }
      return r.monsters; };
    let [a, c] = setup({ lifeLeech: 0.5 }); const h0 = r.hp; g.move(1, 0); out.leech = [h0, r.hp];
    [a, c] = setup({ cleave: 1 }); g.move(1, 0); out.cleave = [a.hp, c.hp];
    [a] = setup({ executePct: 1 }, 1, 999); a.hp = 100; const e0 = a.hp; g.move(1, 0); const ex = e0 - a.hp;
    [a] = setup({}, 1, 999); a.hp = 100; g.move(1, 0); out.execute = [ex, 100 - a.hp];
    [a, c] = setup({ burstOnKill: 7 }, 2, 999); a.hp = 1; g.move(1, 0); out.burst = [r.monsters.includes(a), c.hp];
    [a] = setup({ healOnKill: 9, guardOnKill: 6 }, 1, 999); a.hp = 1; const k0 = r.hp; g.move(1, 0); out.kill = [r.hp - k0, r.ward];
    [a] = setup({ stunHit: 1 }, 1, 999, 20); const s0 = r.hp; g.move(1, 0); const s1 = r.hp; [a] = setup({}, 1, 999, 20); const n0 = r.hp; g.move(1, 0); out.stun = [s0 - s1, n0 - r.hp];
    [a] = setup({ rootHit: 1 }, 1); g.move(1, 0); out.root = a.root;
    [a] = setup({ thornsHit: 5 }, 1, 999, 5); const t0 = a.hp; g.wait?.(); out.thorns = t0 - a.hp;
    [a] = setup({ riposte: 4, dodge: 1 }, 1, 999, 5); const q0 = a.hp; g.wait?.(); out.riposte = q0 - a.hp;
    return out; });
  console.log(JSON.stringify(res));
  ok(res.leech[1] > res.leech[0], 'life leech heals on a weapon hit: ' + res.leech);
  ok(res.cleave[0] < 999 && res.cleave[1] < 999, 'cleave carries on into the second rat: ' + res.cleave);
  ok(res.execute[0] > res.execute[1] * 1.5, 'execute hits harder under 30%: ' + res.execute);
  ok(!res.burst[0] && res.burst[1] === 992, 'a kill bursts for 7 on its neighbour: ' + res.burst);
  ok(res.kill[0] > 0 && res.kill[1] >= 6, 'heal and Guard on a kill: ' + res.kill);
  ok(res.stun[0] === 0 && res.stun[1] > 0, 'a stunned rat loses its turn: ' + res.stun); ok(res.root >= 1, 'root on hit');
  ok(res.thorns === 5, 'thorns hurt an attacker for 5: ' + res.thorns);
  ok(res.riposte === 4, 'riposte on a dodge for 4: ' + res.riposte);
  console.log('ERRORS', errs); await b.close();
})();
