const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 850 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'mage']; s.active = ['warrior', 'mage'];
    for (const c of s.active) s.xp[c] = g.classXpFor(c, 12); s.totalXp = g.xpFor(12); });
  // menu -> auto abilities: turn on, choose Magic Missile then Catch Breath
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.G.save.autoSeen = Object.values(D.classes).flatMap(c => c.abilities.map(a => a.id)); }); // start from an empty Auto list
  await p.click('#tosettings'); await p.click('[data-setting="autoAb"][data-value="on"]'); await p.click('#openautoabs'); await p.waitForTimeout(100);
  await p.click('[data-abtoggle="breath"]'); await p.click('[data-abtoggle="missile"]'); await p.waitForTimeout(100);
  await p.screenshot({ path: `${process.env.S}/autoabs.png` });
  console.log('list', await p.evaluate(() => JSON.stringify(GQ.G.save.autoAbilities)));
  await p.click('#closesettings');
  await p.evaluate(() => GQ.enterDungeon('briarwood')); await p.waitForTimeout(400);
  // a monster 4 tiles away in plain sight
  const placed = await p.evaluate(async () => { const g = await import('./js/game.js'); const r = GQ.G.run;
    for (const [dx, dy] of [[4,0],[-4,0],[0,4],[0,-4],[3,0],[-3,0],[0,3],[0,-3]]) { const x = r.p.x + dx, y = r.p.y + dy;
      if (g.walkable(x, y) && r.vis[y * r.map.w + x] && g.targetsFor({ range: 7 }).length >= 0) { r.monsters = [{ id: 'goblin', def: { ...g.monsterAt('goblin', 3), hp: 200 }, x, y, hp: 200, awake: false, stun: 0, summoned: false, pack: 0 }]; return [dx, dy]; } }
    return null; });
  const m0 = await p.evaluate(() => GQ.G.run.mana);
  await p.keyboard.down('KeyF'); await p.waitForTimeout(700); await p.keyboard.up('KeyF'); await p.waitForTimeout(300);
  console.log('placed', placed, 'mana', m0, '->', await p.evaluate(() => GQ.G.run.mana), 'goblin hp', await p.evaluate(() => GQ.G.run.monsters[0]?.hp));
  console.log('log', await p.evaluate(() => GQ.G.run.log.slice(-6).map(l => l.msg)));
  console.log('ERRORS', errs); await b.close();
})();
