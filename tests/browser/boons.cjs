const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m); };
  const hp0 = await p.evaluate(async () => { const g = await import('./js/game.js'); g.startRun('warren'); const r = g.G.run; r.altar = { x: r.p.x, y: r.p.y, offer: ['stone', 'coin', 'lore'] }; GQ.draw?.(); return g.G.stats.maxHp; });
  await p.waitForTimeout(300);
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.getElementById('modal').hidden && /wayside shrine/i.test(document.getElementById('modal').innerText)), 'Enter on a shrine offers three blessings');
  await p.screenshot({ path: process.env.S + '/boons.png' });
  await p.keyboard.press('1'); await p.waitForTimeout(300);
  const after = await p.evaluate(async () => { const g = await import('./js/game.js'); return { boons: g.G.run.boons, hp: g.G.stats.maxHp, altar: g.G.run.altar, hidden: document.getElementById('modal').hidden }; });
  ok(after.boons?.[0] === 'stone' && after.hp > hp0 && !after.altar && after.hidden, `picked Stone: max Health ${hp0} -> ${after.hp}`);
  ok(await p.evaluate(async () => { const g = await import('./js/game.js'); const r = g.G.run; r.acts = 100; r.autoActs = 10; const a = g.handPlayed(); r.autoActs = 50; return a && !g.handPlayed(); }), 'hand-played check: 10% Auto counts, 50% does not');
  ok(await p.evaluate(async () => { const g = await import('./js/game.js'); const r = g.G.run; r.acts = 100; r.autoActs = 5; g.endRun('escape'); return r.questLog.some(m => m.startsWith('Played by hand')); }), 'summary says played by hand');
  console.log('ERRORS', errs); await b.close(); process.exit(bad ? 1 : 0);
})();
