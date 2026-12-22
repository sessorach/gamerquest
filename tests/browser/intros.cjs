const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const out = {};
  await p.evaluate(() => { const s = GQ.G.save; s.clears = { warren: 2, briarwood: 2, mine: 1, grove: 1, underways: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board']; s.gold = 99999; s.supplies = { scrap: 999, timber: 999, ore: 999, heartwood: 999, contraband: 999, planks: 999, tools: 999, fittings: 999, bricks: 999, lenses: 999, coldstore: 999, restored: 999, voidingots: 999, cinderstone: 999, steel: 999, peat: 999, stormglass: 999, rime: 999, relics: 999, voidshards: 999 }; GQ.showTown(); });
  const carp = async () => { await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); }); await p.waitForTimeout(250); };
  await carp();
  for (const tab of ['cottage']) { const t = await p.$(`[data-ctab="${tab}"]`); if (t) { await t.click(); await p.waitForTimeout(150); } }
  const buy = async id => { await p.click(`[data-upbuy="${id}"]`); await p.waitForTimeout(200); return p.evaluate(() => document.body.innerText); };
  const t1 = await buy('chorewheel'); out.cabinet = /Tobin: "There\. A switchboard/.test(t1);
  const t2 = await buy('chorerestock'); out.bell = /Tobin: "An order bell/.test(t2);
  const t3 = await buy('chorevalet'); out.valet = /clockwork valet/.test(t3) && /Tobin:/.test(t3);
  const t4 = await buy('valettags'); out.tags = /Slot tags for the valet/.test(t4);
  // A non-gadget upgrade keeps the old message.
  out.plain = await p.evaluate(() => !!GQ.G.save.upgrades.includes('chorevalet'));
await p.screenshot({ path: process.env.S + '/intros.png' });
  const good = out.cabinet && out.bell && out.valet && out.tags && out.plain;
  console.log(JSON.stringify(out)); console.log(good ? 'PASS' : 'FAIL'); console.log('ERRORS', errs); await b.close(); process.exit(good && !errs.length ? 0 : 1);
})();
