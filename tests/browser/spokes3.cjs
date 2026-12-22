const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = await p.evaluate(async () => {
    const s = GQ.G.save; s.quests = { warren: 'done', captain: 'done', workshop: 'done' }; s.clears = { warren: 2, briarwood: 2, mine: 1 };
    s.upgrades = ['workshop', 'board', 'rod', 'chorewheel', 'chorerestock', 'choreclerk', 'chorepond', 'chorevalet']; const gear = await import('./js/gear.js'); s.equip.ring2 = undefined; delete s.equip.ring2; s.stash.push(gear.makeItem(5, 'magic', 0, 'ring')); s.gold = 5000; s.potions = { health: 0, mana: 0, escape: 0 };
    s.claims = [{ name: 'Old job', reward: { gold: 40, xp: 30 } }];
    const g = await import('./js/game.js'); g.startRun('warren'); GQ.G.onEnd = () => {};
    const r = GQ.G.run; g.endRun('escape');
    return { ring2: s.equip.ring2?.name, lines: r.townLines.filter(l => /order bell|clockwork|pigeon post|pot winch|harvester|sorting hatch|curio cart|wager box|dumbwaiter/.test(l)), potions: s.potions, claims: s.claims.length, taken: s.bounties.every(b => b.taken), n: s.bounties.length };
  });
  await p.evaluate(() => GQ.openPlace({ id: 'chores', name: 'Chore wheel', blurb: '' })); await p.waitForTimeout(300);
  out.rows = await p.evaluate(() => [...document.querySelectorAll('[data-chore][data-v="1"]')].map(b => b.dataset.chore));
  await p.screenshot({ path: process.env.S + '/spokes3.png', fullPage: true });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
