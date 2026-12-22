const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const ev = f => p.evaluate(f);
  await ev(() => { const s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done', workshop: 'done' }; s.clears = { warren: 3, briarwood: 1 };
    s.unlocked = ['warrior']; s.active = ['warrior']; s.upgrades = ['workshop', 'board', 'barracks'];
    s.gold = 9000; s.supplies = { scrap: 400, relics: 40, voidshards: 40, coldstore: 99, restored: 99, voidingots: 99, planks: 99, tools: 99 }; GQ.drawTown(); });
  await ev(async () => { const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); });
  await p.waitForTimeout(300);
  const lots = () => ev(() => [...document.querySelectorAll('.qgrid')][0].innerText.split('\n').filter(l => /level|Barracks/.test(l)).slice(0, 6));
  console.log('lots before', JSON.stringify(await lots()));
  await ev(() => document.querySelector('[data-upbuy="barracks2"]').click()); await p.waitForTimeout(200);
  await ev(() => document.querySelector('[data-upbuy="barracks3"]').click()); await p.waitForTimeout(200);
  console.log('after', JSON.stringify(await ev(() => ({ ups: GQ.G.save.upgrades, gold: GQ.G.save.gold, scrap: GQ.G.save.supplies.scrap }))));
  await p.screenshot({ path: process.env.S + '/caps_tobin.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  console.log('captain mark', await ev(() => JSON.stringify(GQ.G.town.marks.filter(m => Math.abs(m.x - 17.5) < 0.6))));
  // talk to the Captain
  await ev(() => { GQ.G.town.p = { x: 17, y: 7 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  console.log('offer', await ev(() => JSON.stringify({ say: GQ.G.town.say?.text?.slice(0, 80), q: GQ.G.save.quests.warcap })));
  // bump the barracks
  await ev(() => { GQ.G.town.p = { x: 20, y: 8 }; GQ.G.town.say = null; GQ.drawTown(); }); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(300);
  console.log('barracks says', await ev(() => JSON.stringify({ say: GQ.G.town.say?.text, p: GQ.G.town.p, modal: document.getElementById('modal').hidden, place: GQ.G.town.places?.find(q => q.id === 'barracks') })));
  await p.screenshot({ path: process.env.S + '/caps_town.png' });
  console.log('ERRORS', errs); await b.close();
})();
