// Idle leaves a dungeon's boss to you the first time: it stops on that floor, says so, and doesn't start again until you've won. SHOTS=<dir> saves a picture.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ auto: 'idle', repeat: 'on' })); }); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  const enter = clears => p.evaluate(async clears => { const { D } = await import('./js/data.js'), g = await import('./js/game.js'), s = GQ.G.save, ks = Object.keys(D.dungeons); s.name = 'T'; s.quests = { warren: 'done', workshop: 'done', jobboard: 'done' };
    s.upgrades = ['workshop', 'jobboard', 'map', 'forge', 'auto', 'idle', 'repeat', ...ks.map(k => D.dungeons[k].way).filter(Boolean)]; s.totalXp = g.xpFor(100); s.clears = Object.fromEntries(ks.map(k => [k, 1])); s.clears.gate = clears;
    GQ.enterDungeon('gate'); const r = GQ.G.run; while (r.floor < r.dungeon.floors.length - 2) { r.p = { ...r.stairs }; g.interact(); }
    r.monsters.length = 0; r.items.length = 0; r.seen.fill?.(1); r.p = { ...r.stairs }; }, clears);
  const st = () => p.evaluate(() => { const r = GQ.G.run, a = document.querySelector('#bar [data-auto]'); return { floor: r.floor + 1, of: r.dungeon.floors.length, turn: r.turn || 0, on: a?.classList.contains('on'), label: a?.innerText, log: document.getElementById('log')?.innerText || r.log.slice(-4).map(l => l.msg).join('\n'), over: r.over, boss: r.monsters.some(m => m.id === 'patron') }; });
  await enter(0); await p.waitForTimeout(900); await p.keyboard.press('Shift'); await p.keyboard.press('KeyF');
  await p.waitForFunction(() => GQ.G.run.floor === GQ.G.run.dungeon.floors.length - 1, null, { timeout: 15000 }); await p.waitForTimeout(900);
  let a = await st(); ok(a.floor === a.of && a.boss, `Idle took the stairs to floor ${a.floor} of ${a.of}`); ok(!a.on, 'and switched itself off'); ok(/The Patron is on this floor, and Idle won't fight this one for you/.test(a.log), 'and said why');
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/lastfight.png` });
  await p.keyboard.press('KeyF'); await p.waitForTimeout(500); let c = await st(); ok(!c.on && c.turn === a.turn, 'F on Idle takes no turn there');
  await p.evaluate(() => document.querySelector('#bar [data-qset="auto"][data-value="on"]').click()); await p.keyboard.down('KeyF'); await p.waitForTimeout(700); await p.keyboard.up('KeyF'); c = await st(); ok(c.turn > a.turn || c.over, 'holding F with Mode on On does');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
