const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {};
  for (const [dun, rod] of [['grove', false], ['underways', true], ['fen', true], ['grove', true]]) {
    out[dun + (rod ? '' : '-norod')] = await p.evaluate(async ([dun, rod]) => {
      const { D } = await import('./js/data.js'); for (const s of Object.values(D.fishing.spots)) s.chance = 1;
      const s = GQ.G.save; s.quests = { warren: 'done', captain: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1, cinderdeep: 1, bastion: 1 }; s.upgrades = rod ? ['workshop', 'rod'] : ['workshop'];
      s.fish = { total: 29, junk: 0, counts: {}, best: {}, wall: [], got: ['stool', 'bait'], creel: [] }; s.supplies = {};
      const g = await import('./js/game.js'), a = await import('./js/auto.js'); g.startRun(dun); const r = GQ.G.run; GQ.G.onEnd = () => {};
      const sp = r.fishSpot; if (!sp) return 'no spot';
      r.monsters = []; // nothing to fight
      // Auto: from a few tiles off, it walks to the spot and casts until it's empty.
      const land = [[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx,dy]) => ({ x: sp.x + dx * 2, y: sp.y + dy * 2 })).find(t => g.walkable(t.x, t.y)) || [[0,1],[1,0],[0,-1],[-1,0]].map(([dx,dy]) => ({ x: sp.x + dx, y: sp.y + dy })).find(t => g.walkable(t.x, t.y));
      r.p = land || r.p; for (let i = 0; i < r.seen.length; i++) r.seen[i] = 1;
      const steps = [];
      for (let i = 0; i < 20 && r.fishSpot; i++) { const st = a.autoStep(false); steps.push(Array.isArray(st) ? 'step' : JSON.stringify(st)); if (!Array.isArray(st)) break; g.move(...st); }
      const caught = (r.catches || []).map(c => c.id), log = r.log.slice(-3).map(l => l.msg);
      const left = r.fishSpot?.left;
      g.endRun('escape');
      return { steps: steps.length, caught, spotGone: !r.fishSpot, left, log, home: { fish: s.supplies.fish || 0, creel: s.fish.creel.map(x => x.id), total: s.fish.total, got: s.fish.got, quest: r.questLog } };
    }, [dun, rod]);
  }
  // Rendering: a spot on screen.
  await p.evaluate(async () => { GQ.G.save.upgrades.push('rod'); GQ.G.run = null; GQ.enterDungeon('fen'); });
  await p.waitForTimeout(1500);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const r = GQ.G.run; const sp = r.fishSpot; r.p = [[0,1],[1,0],[0,-1],[-1,0]].map(([dx,dy]) => ({ x: sp.x + dx, y: sp.y + dy })).find(t => g.walkable(t.x, t.y)) || r.p; r.monsters = []; });
  await p.keyboard.press('Period'); await p.waitForTimeout(300);
  await p.waitForTimeout(400);
  await p.screenshot({ path: process.env.S + '/dfish.png' });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
