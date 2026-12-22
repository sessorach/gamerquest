const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new], #title [data-play]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new], #title [data-play]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  // does a clip decode?
  const dec = await p.evaluate(async () => { const c = new AudioContext(); const b = await (await fetch('assets/kenney-audio/handleCoins.mp3')).arrayBuffer(); const a = await c.decodeAudioData(b); return a.duration.toFixed(2); });
  await p.evaluate(() => { window.heard = []; const real = GQ_SFX; GQ_SFX = (n, d) => { heard.push(n); real(n, d); }; GQ.G.save.name = 'T'; GQ.G.save.quests.warren = 'active'; GQ.enterDungeon('warren'); });
  await p.waitForTimeout(500); await p.mouse.click(5, 5);
  await p.keyboard.down('KeyF'); await p.waitForTimeout(14000); await p.keyboard.up('KeyF');
  const heard = await p.evaluate(() => { const c = {}; for (const n of heard) c[n] = (c[n] || 0) + 1; return { c, floor: GQ.G.run?.floor, kills: GQ.G.run?.kills }; });
  console.log('decoded seconds', dec, JSON.stringify(heard)); console.log('ERRORS', errs); await b.close();
})();
