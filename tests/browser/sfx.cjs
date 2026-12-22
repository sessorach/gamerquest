const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = [], bad = [], got = new Set();
  p.on('pageerror', e => errs.push(e.message));
  p.on('response', r => { if (r.url().includes('kenney-audio')) { got.add(r.url().split('/').pop()); if (r.status() !== 200) bad.push(r.url()); } });
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.mouse.click(5, 5); // a click, which browsers want before sound
  const names = ['hit', 'crit', 'hurt', 'kill', 'throw', 'spell', 'burst', 'heal', 'loot', 'coins', 'stairs', 'level', 'good', 'fall', 'doorIn', 'doorOut', 'donate', 'build', 'takeDown', 'bite', 'catch', 'error', 'chime'];
  for (const n of names) { await p.evaluate(n => GQ_SFX(n), n); await p.waitForTimeout(90); }
  await p.waitForTimeout(800);
  const out = { files: got.size, bad };
  out.ctx = await p.evaluate(async () => (await import('./js/sound.js')) && typeof AudioContext);
  // the setting
  await p.evaluate(() => document.getElementById('tosettings')?.click()); await p.waitForTimeout(300);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /Display and sound/.test(b.textContent))?.click()); await p.waitForTimeout(300);
  out.row = await p.evaluate(() => [...document.querySelectorAll('[data-setting="sound"]')].map(b => b.textContent.trim() + (b.classList.contains('on') ? '*' : '')).join(' '));
  await p.evaluate(() => document.querySelector('[data-setting="sound"][data-value="off"]')?.click()); await p.waitForTimeout(200);
  out.saved = await p.evaluate(() => JSON.parse(localStorage.getItem('gamerquest-settings') || '{}').sound);
  await p.screenshot({ path: process.env.S + '/sfx_menu.png' });
  // a quick dungeon: walk into a fight so the hooks fire
  const before = got.size;
  await p.evaluate(() => { localStorage.removeItem('gamerquest-settings'); });
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
