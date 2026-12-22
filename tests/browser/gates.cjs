const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  await p.evaluate(() => { const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 2, grove: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', 'hoe']; s.gold = 5000; s.supplies = { scrap: 50, timber: 50, ore: 50, heartwood: 40, planks: 20 }; GQ.showTown(); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); }); await p.waitForTimeout(250);
  await p.click('[data-ctab="town"]'); await p.waitForTimeout(150);
  const txt = await p.evaluate(() => [...document.querySelectorAll('.tabbody:not([hidden])')][0]?.innerText || '');
  const cards = await p.evaluate(() => [...[...document.querySelectorAll('.tabbody:not([hidden])')][0].querySelectorAll('.quest b')].map(x => x.innerText));
  ok(cards.some(c => /Footbridge/.test(c)), 'the footbridge (Grove deed) is on offer after the Grove: ' + cards.join(' | ').slice(0, 200));
  ok(!cards.some(c => /hedgerow/i.test(c)), 'the hedgerow (Cinderdeep deed) waits for later');
  ok(/Planks/.test(txt), 'Grove-tier work shows Planks in its cost');
  // dungeon list says how far under a dungeon you are
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'gate' || x.id === 'road' || x.id === 'dungeons') || { id: 'gate' }); }); await p.waitForTimeout(250);
  const dl = await p.evaluate(() => document.getElementById('modal')?.innerText || '');
  ok(/levels? under it/.test(dl), 'dungeon list says how many levels under a dungeon you are');
  // the late dungeons need a road from Tobin
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.evaluate(() => { const s = GQ.G.save; Object.assign(s.clears, { underways: 1, cinderdeep: 1 }); s.gold = 99999;
    Object.assign(s.supplies, { cinderstone: 400, tools: 50, planks: 100 }); GQ.showTown(); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'gate' || x.id === 'road' || x.id === 'dungeons') || { id: 'gate' }); }); await p.waitForTimeout(250);
  const dl2 = await p.evaluate(() => document.getElementById('modal')?.innerText || '');
  ok(/Tobin needs to build the siege ladders/.test(dl2), 'Bastion waits on the siege ladders');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); }); await p.waitForTimeout(250);
  await p.click('[data-ctab="town"]'); await p.waitForTimeout(150);
  await p.click('[data-upbuy="waybastion"]'); await p.waitForTimeout(250);
  const msg = await p.evaluate(() => document.body.innerText + (GQ.G.save.upgrades.includes('waybastion') ? ' BOUGHT' : ''));
  ok(/The Ashen Bastion is open/.test(msg) && /BOUGHT/.test(msg), 'buying the ladders opens the Bastion');
  console.log('ERRORS', errs); await b.close();
})();
