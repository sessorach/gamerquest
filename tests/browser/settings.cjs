const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1300, height: 850 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  await p.click('#tosettings'); await p.waitForTimeout(200);
  await p.screenshot({ path: `${S}/set-town.png` });
  await p.click('[data-value="careful"]'); await p.waitForTimeout(100);
  console.log('stored', await p.evaluate(() => localStorage.getItem('gamerquest-settings')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  console.log('closed', await p.evaluate(() => document.getElementById('modal').hidden));
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; GQ.enterDungeon('briarwood'); });
  await p.waitForTimeout(300);
  // put a monster in sight, a few tiles away
  const n = await p.evaluate(() => { const r = GQ.G.run; const m = r.monsters[0]; let best = null;
    for (let y = 0; y < r.map.h; y++) for (let x = 0; x < r.map.w; x++) { const d = Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y)); if (d >= 3 && d <= 4 && r.vis[y * r.map.w + x] && r.map.t[y * r.map.w + x] !== undefined) { best = [x, y]; } }
    return best; });
  console.log('spot', n, await p.evaluate(() => !!document.querySelector('[data-auto]')));
  await p.evaluate(() => { window.__moves = 0; let last = ''; window.__iv = setInterval(() => { const r = GQ.G.run, k = r.p.x + ',' + r.p.y + ',' + r.monsters.map(m => m.hp).join('/'); if (k !== last) { window.__moves++; last = k; (window.__seen ||= []).push(r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]).length); } }, 10); });
  const turns0 = 0;
  await p.keyboard.down('KeyF'); await p.waitForTimeout(1500); await p.keyboard.up('KeyF');
  console.log('changes while held', await p.evaluate(() => window.__moves - 1), await p.evaluate(() => window.__seen.join(' ')));
  const after = await p.evaluate(() => ({ beat: GQ.G.run.beat, foes: GQ.G.run.monsters.filter(m => GQ.G.run.vis[m.y * GQ.G.run.map.w + m.x]).length }));
  console.log('careful hold 1.5s: turns', turns0, '->', after);
  await p.keyboard.press('KeyO'); await p.waitForTimeout(150);
  await p.screenshot({ path: `${S}/set-run.png` });
  await p.click('#modal [data-value="off"]'); await p.click('#closesettings'); await p.waitForTimeout(150);
  const t1 = await p.evaluate(() => GQ.G.run.beat);
  await p.keyboard.down('KeyF'); await p.waitForTimeout(500); await p.keyboard.up('KeyF');
  console.log('off: auto btn', await p.evaluate(() => !!document.querySelector('[data-auto]')), 'turns moved', (await p.evaluate(() => GQ.G.run.beat)) - t1);
  await p.screenshot({ path: `${S}/set-off.png` });
  console.log('ERRORS', errs); await b.close();
})();
