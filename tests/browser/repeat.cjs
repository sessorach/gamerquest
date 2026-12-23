const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ auto: 'idle', autoAb: 'on', potHp: '40', repeat: 'on' })); });
  await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.unlocked = ['warrior']; s.active = ['warrior'];
    s.xp.warrior = g.xpFor(25); s.totalXp = g.xpFor(25); s.autoAbilities = ['payback']; });
  await p.evaluate(() => GQ.enterDungeon('warren')); await p.waitForTimeout(600);
  await p.keyboard.press('KeyF');
  const seen = []; let shot = false, sum = null, first = null, mine = -1;
  for (let i = 0; i < 400; i++) { await p.waitForTimeout(500);
    const st = await p.evaluate(() => ({ run: !!GQ.G.run, over: GQ.G.run?.over, acts: GQ.G.run?.acts || 0, auto: GQ.G.run?.autoActs || 0, floor: GQ.G.run?.floor, on: !!document.querySelector('#bar [data-auto].on'),
      note: document.getElementById('rptnote')?.textContent || [...document.querySelectorAll('#modal:not([hidden]) .note')].map(n => n.textContent).join(' / '), stash: GQ.G.save.stash.length }));
    const key = `${st.run ? 'run f' + st.floor + (st.over ? ' over' : '') + (st.on ? ' idle' : '') : 'town'} ${st.note || ''}`;
    if (seen.at(-1) !== key) seen.push(key);
    if (st.over && st.acts) mine = Math.max(mine, st.acts - st.auto);
    if (st.note?.includes('run 1.')) first ??= await p.evaluate(() => !!document.querySelector('#modal .away'));
    if (st.note && st.note.includes('run 2') && !shot) { sum = await p.evaluate(() => document.querySelector('#modal .away')?.innerText || ''); await p.screenshot({ path: `${process.env.S}/repeat.png` }); shot = true; }
    if (st.note && st.note.includes('run 3')) { await p.click('#stoprepeat'); await p.waitForTimeout(4000);
      seen.push('after stop: ' + JSON.stringify(await p.evaluate(() => ({ run: !!GQ.G.run, over: GQ.G.run?.over, modal: !document.getElementById('modal').hidden, btn: !document.getElementById('stoprepeat').disabled })))); break; }
  }
  console.log(seen.join('\n')); console.log(first === false ? 'ok' : 'FAIL', 'no totals after one run'); console.log(mine >= 0 && mine < 5 ? 'ok' : 'FAIL', `Idle's turns count as Idle's, so there's no hand-play bonus: ${mine} by hand`); console.log(/^2 runs of The Goblin Warren\s+2 cleared\. [\d,]+ gold, [\d,]+ XP/.test(sum || '') ? 'ok' : 'FAIL', 'totals from the second:', (sum || '').replace(/\s+/g, ' ')); console.log('ERRORS', errs); await b.close();
})();
