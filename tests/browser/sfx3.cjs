const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const errs = [], out = {};
  const run = async (idleSound) => {
    const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.played = 0; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.played++; return st.apply(this, a); }; });
    await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ auto: 'idle', idleSound: s, sound: 'quiet' })); }, idleSound); await p.reload(); await p.waitForTimeout(800);
    await p.waitForSelector('#title [data-new], #title [data-play]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new], #title [data-play]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
    await p.mouse.click(5, 5);
    await p.evaluate(() => { GQ.G.save.name = 'T'; GQ.G.save.quests.warren = 'active'; GQ.enterDungeon('warren'); }); await p.waitForTimeout(1500);
    const p0 = await p.evaluate(() => window.played);
    await p.keyboard.press('KeyF'); await p.waitForTimeout(9000);
    const fight = await p.evaluate(() => ({ played: window.played, kills: GQ.G.run.kills, saved: JSON.parse(localStorage.getItem('gamerquest-settings')).sound }));
    await p.evaluate(async () => (await import('./js/game.js')).endRun('escape')); await p.waitForTimeout(2500);
    const end = await p.evaluate(() => window.played);
    out[idleSound] = { beforeIdle: p0, duringIdle: fight.played - p0, kills: fight.kills, atEnd: end - fight.played };
    await p.close();
  };
  for (const s of ['chime', 'all', 'none']) await run(s);
  console.log(JSON.stringify(out)); console.log('ERRORS', errs); await b.close();
})();
