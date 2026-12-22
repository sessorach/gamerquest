// Buying from Tobin is saved straight away, and Repeat comes switched on.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = []; let bad = 0; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  const play = async () => { await p.waitForTimeout(700); await p.evaluate(() => (document.querySelector('#title [data-play]') || document.querySelector('#title button')).click()); await p.waitForTimeout(800); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await play();
  const cost = await p.evaluate(async () => { const { D } = await import('./js/data.js'), { writeSave } = await import('./js/save.js'), s = GQ.G.save, U = D.town.carpenter.upgrades; s.name = 'T';
    s.quests = { warren: 'done', workshop: 'done', jobboard: 'done' }; s.clears = { warren: 3, briarwood: 3, mine: 3, grove: 3 }; s.upgrades = ['workshop', 'board', 'auto', 'autoab', 'potrules', 'idle', 'journal']; s.gold = 1e5; s.supplies = Object.fromEntries(Object.keys(D.buildings.supplies).map(k => [k, 500])); writeSave(s);
    GQ.openPlace(D.town.places.find(x => x.id === 'carpenter' || x.id === 'workshop')); return U.repeat.cost.gold; });
  await p.waitForTimeout(200); await p.evaluate(() => [...document.querySelectorAll('#modal .tabs button')].find(x => /Adventuring/.test(x.innerText))?.click()); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('[data-upbuy=repeat]').click()); await p.reload(); await play();
  const r = await p.evaluate(() => ({ has: GQ.G.save.upgrades.includes('repeat'), gold: GQ.G.save.gold, set: JSON.parse(localStorage.getItem('gamerquest-settings')).repeat }));
  ok(r.has && r.gold === 1e5 - cost, `still built and paid for after closing the page: ${JSON.stringify(r)}`); ok(r.set === 'on', 'Repeat is on');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
