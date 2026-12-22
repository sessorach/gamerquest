const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  await p.evaluate(() => { const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', 'auto', 'chorewheel', 'forge']; s.gold = 5000; s.supplies = { scrap: 50, timber: 50, ore: 50 }; GQ.showTown(); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); }); await p.waitForTimeout(250);
  const read = () => p.evaluate(() => { const vis = [...document.querySelectorAll('.tabbody:not([hidden])')][0];
    return { text: vis?.innerText || '', cards: [...(vis?.querySelectorAll('.quest b') || [])].map(x => x.innerText), tabs: [...document.querySelectorAll('[data-ctab]')].map(x => x.innerText) }; });
  await p.click('[data-ctab="cottage"]'); await p.waitForTimeout(150); out.cottage = await read();
  await p.click('[data-ctab="adventure"]').catch(() => {}); await p.waitForTimeout(150); out.adv = await read();
  await p.click('[data-ctab="built"]'); await p.waitForTimeout(150); out.built = await read();
  await p.screenshot({ path: process.env.S + '/tobinmenu_built.png' });
  await p.click('[data-ctab="cottage"]'); await p.waitForTimeout(150); await p.screenshot({ path: process.env.S + '/tobinmenu_cottage.png' });
  // Build bar: no greyed later tiles.
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  out.bar = await p.evaluate(() => { const t = GQ.G.town; t.build = {}; GQ.showTown ? 0 : 0; return 1; });
  const c = out.cottage, a = out.adv, bt = out.built;
  const good = !c.cards.some(x => /Switchboard/.test(x)) && /Switchboard/.test(bt.text) && /Auto/.test(bt.text) && /Forge/.test(bt.text) && /more idea/.test(c.text) && !c.cards.some(x => /Wager box|Curio cart|Dumbwaiter/.test(x))
    && c.tabs.some(x => /^Built/.test(x)) && !a.cards.some(x => /✓/.test(x));
  console.log(JSON.stringify({ cottage: c.cards, adv: a.cards, tabs: c.tabs, builtText: bt.text.slice(0, 300), note: (c.text.match(/Tobin has[^.]*\./) || [])[0] }, null, 1));
  console.log(good ? 'PASS' : 'FAIL'); console.log('ERRORS', errs); await b.close(); process.exit(good && !errs.length ? 0 : 1);
})();
