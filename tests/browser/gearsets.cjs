const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const out = {};
  out.made = await p.evaluate(async () => {
    const gear = await import('/js/gear.js'), s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.name = 'Tess'; s.upgrades = ['workshop', 'chest', 'rack', 'rack2'];
    const mk = (slot, aff) => { const it = gear.makeItem(30, 'magic', 0, slot); it.stats = {}; it.affixes = [aff]; it.stats[{ gilded: 'goldFind', scholar: 'xpFind', fortune: 'magicFind' }[aff]] = 0.2; it.name = slot + ' ' + aff; return it; };
    // fighting set: whatever's equipped plus a helmet; farming set: gold ring and gloves
    s.stash.push(gear.makeItem(30, 'rare', 0, 'helmet'), mk('ring', 'gilded'), mk('gloves', 'gilded'), mk('amulet', 'scholar'), mk('boots', 'fortune'));
    return s.stash.map(i => i.slot + ':' + JSON.stringify(i.stats));
  });
  await p.evaluate(async () => { const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home')); }); await p.waitForTimeout(200);
  out.emptyNote = await p.evaluate(() => document.body.innerText.includes('None yet.'));
  // equip helmet and save as Fighting
  const click = sel => p.evaluate(sel => document.querySelector(sel).click(), sel);
  const pick = async slot => { await p.evaluate(slot => { if (GQ.G.save && !document.querySelector(".place.home .hstash")) GQ.openCottage("gear"); const it = GQ.G.save.stash.find(i => i.slot === slot); document.querySelector(`[data-hsel="${it.uid}"]`).click(); }, slot); await p.waitForTimeout(300); await click('[data-equip]'); await p.waitForTimeout(80); };
  await pick('helmet');
  await p.evaluate(() => GQ.openCottage('sets')); await p.waitForTimeout(100); await p.fill('#gsetname', 'Fighting'); await p.evaluate(() => document.querySelector('#gsetform button').click()); await p.waitForTimeout(150);
  // now equip gold gear and save as Gold farming
  for (const sl of ['ring', 'gloves', 'amulet', 'boots']) await pick(sl);
  await p.evaluate(() => GQ.openCottage('sets')); await p.waitForTimeout(100); await p.fill('#gsetname', 'Gold farming'); await p.evaluate(() => document.querySelector('#gsetform button').click()); await p.waitForTimeout(150);
  out.sets = await p.evaluate(() => GQ.G.save.gearSets.map(s => s.name + ':' + Object.keys(s.equip).join(',')));
  out.facts = await p.evaluate(() => [...document.querySelectorAll('.facts2 dt')].map(d => d.textContent + '=' + d.nextElementSibling.textContent).filter(t => /Gold|XP earned|Magic/.test(t)));
  out.vaultCount = await p.evaluate(() => (GQ.G.save.vault || []).length);
  // swap back to Fighting
  await p.evaluate(() => document.querySelector('[data-gsetwear="0"]').click()); await p.waitForTimeout(150);
  out.afterFight = await p.evaluate(() => ({ equip: Object.keys(GQ.G.save.equip).filter(k => GQ.G.save.equip[k]), note: document.querySelector('.place .note')?.textContent, on: document.querySelector('.gset.on b')?.textContent }));
  await p.evaluate(() => document.querySelector('[data-gsetwear="1"]').click()); await p.waitForTimeout(150);
  out.afterGold = await p.evaluate(() => ({ equip: Object.keys(GQ.G.save.equip).filter(k => GQ.G.save.equip[k]), on: document.querySelector('.gset.on b')?.textContent }));
  // sell all should skip set items
  out.sellAll = await p.evaluate(() => document.querySelector('#sellarm')?.textContent || 'nothing to sell');
  await p.screenshot({ path: `${S}/gearsets.png` });
  // the stats work in a run
  out.run = await p.evaluate(async () => { GQ.enterDungeon('warren'); await new Promise(r => setTimeout(r, 1500)); return { goldFind: GQ.G.stats.goldFind, xpFind: GQ.G.stats.xpFind, magicFind: GQ.G.stats.magicFind }; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
