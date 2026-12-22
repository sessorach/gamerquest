const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  await p.evaluate(async () => { const { xpFor } = await import('./js/game.js'); const s = GQ.G.save; s.name = 'Tess';
    s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1, cinderdeep: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', 'museum', 'waybastion', 'wardrum', 'challenges']; s.totalXp = xpFor(70); s.gold = 99999; GQ.showTown(); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'gate' || x.id === 'road' || x.id === 'dungeons') || { id: 'gate' }); }); await p.waitForTimeout(250);
  const boxes = await p.evaluate(() => [...document.querySelectorAll('[data-mode]')].map(x => x.dataset.mode));
  ok(['hard', 'dry', 'dark', 'swarm'].every(k => boxes.includes('bastion|' + k)) && !boxes.some(x => x.startsWith('cinderdeep')), 'four challenge switches on the Bastion only: ' + boxes.join(' '));
  await p.check('[data-mode="bastion|dry"]'); await p.check('[data-mode="bastion|dark"]'); await p.check('[data-mode="bastion|swarm"]'); await p.waitForTimeout(150);
  await p.click('[data-enter="bastion"]'); await p.waitForFunction(() => GQ.G.run, null, { timeout: 8000 }); await p.waitForTimeout(300);
  const r = await p.evaluate(async () => { const g = await import('./js/game.js'), { D } = await import('./js/data.js'); const r = GQ.G.run;
    const vis = r.vis.reduce((a, v) => a + v, 0); const n0 = r.monsters.length;
    r.pack.health = 2; const used = g.usePotion('health');
    return { modes: r.modes, vis, used, pots: r.pack.health, mons: n0, plan: r.dungeon.floors[0].monsters, hud: document.body.innerText.includes('Lights out') }; });
  ok(r.modes.join() === 'dry,dark,swarm' && r.hud, 'run carries the three modes, shown on the info bar: ' + r.modes.join());
  ok(r.used === false && r.pots === 2, 'no potions on a dry run');
  ok(r.vis <= 49, 'lights out: sees at most a 7x7 square (' + r.vis + ' tiles)');
  ok(r.mons >= r.plan * 1.8, `swarm: ${r.mons} monsters for a floor planned with ${r.plan}`);
  // a clear earns the trophies; the museum takes them
  const after = await p.evaluate(async () => { const g = await import('./js/game.js'), M = await import('./js/museum.js'); const r = GQ.G.run;
    r.monsters = []; r.floor = r.dungeon.floors.length - 1; g.endRun?.('victory'); return { feats: GQ.G.save.feats, can: M.progress(GQ.G.save, 'feats') }; });
  ok((after.feats || []).length === 3, 'three trophies won: ' + JSON.stringify(after));
  // donate them in the museum room and screenshot the Feats wing
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(async () => { const s = GQ.G.save; s.feats.push('hard:fen', 'swarm:gate'); GQ.G.run = null; GQ.showTown(); const m = (await import('./js/data.js')).D.town.places.find(x => x.id === 'museum'); GQ.G.town.p = { x: m.x, y: m.y + 1 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400);
  const mu = await p.evaluate(async () => { const M = await import('./js/museum.js'); const t = GQ.G.town; const res = M.donateAll(GQ.G.save, 'feats');
    GQ.drawTown(); return { room: t.room, feats: t.cases.filter(c => c.wing === 'feats').length, labels: t.labels.map(l => l.text), donated: res.length, fx: M.museumEffects(GQ.G.save),
      clash: t.cases.some((c, i) => t.cases.some((d, j) => j > i && d.x === c.x && d.y === c.y)), maxY: Math.max(...t.cases.map(c => c.y)) }; });
  ok(mu.room === 'museum' && mu.feats === 24 && mu.labels.includes('Feats') && !mu.clash, 'Feats wing has 24 cases, no overlaps: ' + JSON.stringify(mu));
  ok(mu.donated === 5 && Math.abs(mu.fx.crit - 0.005) < 1e-9 && Math.abs(mu.fx.hpPct - 0.01) < 1e-9 && Math.abs(mu.fx.xpFind - 0.02) < 1e-9, 'each trophy adds its bonus');
  await p.screenshot({ path: process.env.S + '/feats.png' });
  console.log('ERRORS', errs); await b.close();
})();
