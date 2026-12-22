const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 800 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const ev = (f, a) => p.evaluate(f, a);
  console.log(JSON.stringify(await ev(async () => { const gear = await import('/js/gear.js'); const out = { n: 0, dmg: new Set(), sharp: 0, pct: new Set() };
    for (let i = 0; i < 4000; i++) { const it = gear.makeItem(1 + (i % 30), 'normal', 0, 'weapon'); if (it.base !== 'staff') continue; out.n++; out.dmg.add(it.damage.join('-')); if (it.affixes.includes('sharp')) out.sharp++; out.pct.add(it.stats.spellPct); }
    const e = gear.makeUnique('emberstaff', 20);
    return { staves: out.n, dmg: [...out.dmg], sharp: out.sharp, pct: [...out.pct], ember: { dmg: e.damage, stats: e.stats, lines: gear.itemLines(e) } }; })));
  // spell damage with staff vs without (Mage, Magic Missile)
  console.log(await ev(async () => { const g = await import('/js/game.js'), gear = await import('/js/gear.js'); const s = GQ.G.save;
    s.unlocked.push('mage'); s.active = ['mage']; const a = g.computeStats(s).spellPct; s.equip.weapon = gear.makeUnique('emberstaff', 5); const b2 = g.computeStats(s);
    return `spellPct no staff ${a}, with staff ${b2.spellPct}, dmg ${b2.dmg}`; }));
  // cottage compare text for a staff while wearing sword + buckler
  await ev(async () => { const gear = await import('/js/gear.js'); const { D } = await import('/js/data.js'); const s = GQ.G.save; s.name = 'T';
    s.equip = { weapon: gear.makeItem(5, 'normal', 0, 'weapon'), offhand: gear.makeItem(5, 'magic', 0, 'offhand') }; while (s.equip.weapon.base === 'staff') s.equip.weapon = gear.makeItem(5, 'normal', 0, 'weapon');
    let st; do st = gear.makeItem(5, 'magic', 0, 'weapon'); while (st.base !== 'staff'); s.stash = [st];
    GQ.openPlace(D.town.places.find(x => x.id === 'home')); });
  await p.waitForTimeout(300);
  await ev(() => document.querySelector('.sitem').click()); await p.waitForTimeout(350);
  console.log('detail:', await ev(() => document.querySelector('.hdetail').innerText.replace(/\s+/g, ' ').slice(0, 400)));
  await p.screenshot({ path: process.env.S + '/staff.png' });
  console.log('ERRORS', errs); await b.close();
})();
