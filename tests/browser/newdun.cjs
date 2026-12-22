const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const ids = ['grove','underways','cinderdeep','bastion','fen','spire','frostfang','deepvault','gate'];
  for (const id of ids) {
    const res = await p.evaluate(async id => { const g = await import('./js/game.js'); const { D } = await import('./js/data.js'); const s = GQ.G.save;
      s.quests = { warren: 'done', captain: 'done', greyvein: 'done' }; for (const k of Object.keys(D.dungeons)) s.clears[k] = 1;
      g.startRun(id); const r = GQ.G.run; GQ.G.onEnd = () => {}; const out = [];
      for (let f = 0; f < D.dungeons[id].floors.length; f++) {
        if (f) { r.p = { ...r.stairs }; g.interact(); }
        const R = GQ.G.run; out.push(`${R.map.forest ? 'F' : R.map.cave ? 'C' : 'R'}${R.map.style ? ':' + R.map.style : ''} n${R.monsters.length}${R.monsters.some(m => m.def.boss) ? ' BOSS ' + R.monsters.find(m => m.def.boss).def.name + ' L' + R.monsters.find(m => m.def.boss).def.lvl + ' hp' + R.monsters.find(m => m.def.boss).def.hp : ''}${R.monsters.some(m => m.def.elite) ? ' elite' : ''}`);
      }
      return out.join(' | '); }, id);
    console.log(id, res);
    await p.keyboard.press('Space'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${S}/nd-${id}.png` });
  }
  console.log('ERRORS', errs); await b.close();
})();
