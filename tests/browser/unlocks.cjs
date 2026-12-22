const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const out = {};
  const open = id => p.evaluate(async id => { const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === id)); }, id);
  await open('market'); await p.waitForTimeout(100);
  out.forgeCold = await p.evaluate(() => document.body.innerText.includes('Cold, and has been') && !document.querySelector('[data-gamble]'));
  await open('hall'); await p.waitForTimeout(100);
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await p.keyboard.press('KeyO'); await p.waitForTimeout(150);
  out.menuEmpty = await p.evaluate(() => document.body.innerText.includes('Nothing here yet') && !document.querySelector('[data-setting="auto"]'));
  await p.keyboard.press('KeyO'); await p.waitForTimeout(100);
  await p.evaluate(() => { const s = GQ.G.save; s.upgrades = ['workshop']; s.supplies = { scrap: 20, timber: 20 }; });
  await open('carpenter'); await p.waitForTimeout(100);
  out.groups = await p.evaluate(() => [...document.querySelectorAll('.place h3')].map(h => h.textContent).join('|'));
  for (const id of ['auto', 'forge']) { await p.evaluate(id => document.querySelector(`[data-upbuy="${id}"]`).click(), id); await p.waitForTimeout(80); }
  out.ups = await p.evaluate(() => GQ.G.save.upgrades.join(','));
  await p.screenshot({ path: `${S}/unlocks_shop.png` });
  await open('market'); await p.waitForTimeout(100);
  out.forgeLit = await p.evaluate(() => document.querySelectorAll('[data-gamble]').length);
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await p.keyboard.press('KeyO'); await p.waitForTimeout(150);
  out.menu = await p.evaluate(() => ({ mode: [...document.querySelectorAll('[data-setting="auto"]')].map(b => b.dataset.value).join(','), repeat: !!document.querySelector('[data-setting="repeat"]'), next: document.querySelector('.menubox p:last-child')?.textContent.slice(0, 120) }));
  await p.screenshot({ path: `${S}/unlocks_menu.png` });
  await p.keyboard.press('KeyO');
  // into the Warren: no Auto button, F does nothing
  await p.evaluate(() => { GQ.G.save.quests.warren = 'active'; GQ.G.save.upgrades = ['workshop']; GQ.enterDungeon('warren'); }); await p.waitForTimeout(1500);
  out.autoBtn = await p.evaluate(() => !!document.querySelector('#bar [data-auto]'));
  const t0 = await p.evaluate(() => GQ.G.run.turn); await p.keyboard.down('KeyF'); await p.waitForTimeout(600); await p.keyboard.up('KeyF');
  out.fMoved = (await p.evaluate(() => GQ.G.run.turn)) !== t0;
  // an old save: no upgrades key, past the Briarwood
  out.old = await p.evaluate(async () => { const sv = await import('/js/save.js'); const s = sv.newSave(); delete s.upgrades; s.quests = { warren: 'done', captain: 'done' }; s.clears = { warren: 1, briarwood: 1 };
    s.stash = [{ uid: 'x1', slot: 'ring', name: 'Ring', rarity: 'magic', ilvl: 5, stats: {}, locked: true }];
    localStorage.setItem('gamerquest-slot-3', JSON.stringify(s)); const m = sv.loadSave(3); return { ups: m.upgrades.join(','), q: JSON.stringify(m.quests), vault: m.vault.length, stash: m.stash.length, locked: !!m.vault[0]?.locked }; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
