const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 860 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  // an old-style packed bar from before gaps
  await p.evaluate(async () => { const g = await import('/js/game.js'); const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; s.clears.briarwood = 1; s.xp.warrior = 5000; s.totalXp = 5000; s.active = ['warrior']; s.unlocked = [...new Set([...(s.unlocked || []), 'warrior'])];
    s.bar = ['payback', 'throw', 'power']; s.barSeen = ['payback', 'throw', 'power', 'bandage', 'swing', 'breath', 'warcry', 'brace', 'charge', 'bloodlust']; GQ.G.stats = g.computeStats(s); });
  const open = () => p.evaluate(async () => { const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(p => p.id === 'hall')); });
  await open(); await p.waitForTimeout(300); await p.click('[data-htab="bar"]'); await p.waitForTimeout(150);
  const bar = () => p.evaluate(() => GQ.G.save.bar.map(x => x || '_').join(','));
  console.log('start', await bar());
  const center = async sel => { const r = await p.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const dragTo = async (from, to) => { const [x, y] = await center(from); const [x2, y2] = Array.isArray(to) ? to : await center(to);
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 10, y + 5, { steps: 3 }); await p.mouse.move(x2, y2, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(150); };
  await dragTo('.hab[data-slot="1"]', '.hab[data-slot="4"]'); console.log('slot2 -> empty slot5 (gap)', await bar());
  await dragTo('.chip[data-bar-add="charge"]', '.hab[data-slot="3"]'); console.log('charge onto 4', await bar());
  await p.locator('.chip[data-bar-add="bandage"]').click(); await p.waitForTimeout(100); console.log('click bandage adds after last', await bar());
  await p.locator('.chip[data-bar-remove="payback"]').click(); await p.waitForTimeout(100); console.log('click on-bar chip takes off', await bar());
  await dragTo('.chip[data-bar-remove="charge"]', '.hab[data-slot="0"]'); console.log('on-bar chip moves', await bar());
  console.log('rows', await p.evaluate(() => [...document.querySelectorAll('.abrow .abcls')].map(e => e.textContent.trim()).join(' / ')));
  await p.screenshot({ path: process.env.S + '/hall-gaps.png' });
  // a newly unlocked ability goes after the last used slot, not into the gap
  await p.evaluate(async () => { const g = await import('/js/game.js'); const s = GQ.G.save; s.barSeen = s.barSeen.filter(x => x !== 'warcry'); s.bar = s.bar.map(x => x === 'warcry' ? null : x); GQ.G.stats = g.computeStats(s); g.barAbilities(s, GQ.G.stats); });
  console.log('new unlock', await bar());
  await p.evaluate(() => { document.querySelector('#closeplace')?.click(); GQ.enterDungeon('warren'); }); await p.waitForTimeout(400);
  console.log('dungeon bar', await p.evaluate(() => [...document.querySelectorAll('#bar .ab')].slice(0, 9).map(e => e.classList.contains('gap') ? '_' : e.querySelector('b')?.textContent).join(',')));
  await p.keyboard.press('Digit2'); await p.waitForTimeout(100);
  await p.screenshot({ path: process.env.S + '/dungeon-gaps.png' });
  console.log('ERRORS', errs); await b.close();
})();
