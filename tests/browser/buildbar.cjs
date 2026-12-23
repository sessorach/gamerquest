// The Ability bar tab says what Auto will do with your build: its order, an on and off for each, Sort it for me, and what the build's missing.
// And the gear stand's Uniques chip. On a PC and a phone.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = []; const ok = (c, m, x = '') => console.log(c ? 'ok' : 'FAIL', m, c ? '' : x);
  const shot = async (p, n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/buildbar-${n}.png`, fullPage: false });
  for (const [name, opts] of [['pc', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(opts), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ wipes: 'off', motion: 'calm', autoAb: 'on' })); }); await p.reload(); await p.waitForSelector('#title [data-new]');
    await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save);
    await p.evaluate(async () => { const { D } = await import('./js/data.js'), g = await import('./js/game.js'), gear = await import('./js/gear.js'), s = GQ.G.save; s.name = 'Tester'; s.unlocked = Object.keys(D.classes); s.active = ['mage', 'pyromancer', 'druid']; s.totalXp = g.xpFor(60);
      for (const c of s.unlocked) s.xp[c] = g.classXpFor(c, 60); s.quests.warren = 'done'; for (const d of ['warren', 'briarwood', 'mine', 'grove']) s.clears[d] = 1; s.upgrades = ['auto', 'autoab', 'autocond', 'idle']; s.bar = ['missile', 'arcaneblast', 'fireball', null, null]; s.autoAbilities = ['missile', 'arcaneblast']; s.autoSeen = ['missile', 'arcaneblast', 'fireball'];
      while (s.stash.length < 14) { const it = gear.makeItem(50, 'magic', 0); if (it.rarity !== 'unique') s.stash.push(it); } s.stash.push(gear.makeUnique('cinderlash', 55)); GQ.showTown(''); });
    const below = () => p.evaluate(() => document.querySelector('.autoorder h3').getBoundingClientRect().y - document.querySelector('.hbar h3').getBoundingClientRect().y);
    const open = async id => { await p.evaluate(async id => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === id) || { ...D.town.places.find(x => x.id === 'home'), only: 'gear', name: 'Your gear' }); }, id); await p.waitForTimeout(150); };
    await open(await p.evaluate(async () => { const { D } = await import('./js/data.js'); return D.town.places.find(x => /Training hall/i.test(x.name)).id; })); await p.click('[data-htab="bar"]');
    const list = () => p.evaluate(() => [...document.querySelectorAll('.autoorder .abrow b')].map(x => x.textContent).join()), auto = () => p.evaluate(() => GQ.G.save.autoAbilities.join());
    ok(await list() === 'Magic Missile,Arcane Blast,Fireball', `${name}: what Auto uses in order, then what's off`, await list()); await shot(p, name);
    ok(/Nothing on your bar heals you\. Bandage or Overgrowth would/.test(await p.innerText('.missing')) && /makes mana.*Catch Breath would help/.test(await p.innerText('.missing')), "it says what's missing, and what would do it", await p.innerText('.missing'));
    const y0 = await below();
    await p.click('.autoorder [data-abtoggle="fireball"]'); ok(await auto() === 'missile,arcaneblast,fireball' || await auto() === 'arcaneblast,fireball,missile' || (await auto()).includes('fireball'), 'Fireball on', await auto());
    await p.click('.autoorder [data-absort]'); const l = (await auto()).split(','); ok(l.at(-1) === 'missile' && l.length === 3, 'sorted: Magic Missile, which is always ready, goes last', l.join());
    ok(await p.locator('.autoorder [data-absort]').isDisabled(), 'nothing left to sort'); ok(await list() === (await p.evaluate(async () => { const { D } = await import('./js/data.js'); return GQ.G.save.autoAbilities.map(id => D.classes.mage.abilities.concat(D.classes.pyromancer.abilities).find(a => a.id === id).name).join(); })), 'the page says the same');
    await p.click('.autoorder [data-abup="missile"]'); ok((await auto()).split(',')[1] === 'missile', 'and you can still move one yourself', await auto());
    await p.click('.autoorder [data-abwhen="missile"]'); await p.selectOption('.autoorder select[data-cond="missile"] >> nth=0', { index: 1 }); ok(await p.evaluate(() => Object.keys(GQ.G.save.autoConds.missile || {}).length === 1), 'conditions work here too');
    await p.click('[data-bar-add="bandage"]'); await p.click('[data-bar-add="breath"]'); ok((await p.innerText('.missing')).trim() === '', 'with a heal and some mana, nothing to say', await p.innerText('.missing'));
    const y1 = await below(); ok(name === 'phone' || Math.abs(y0 - y1) < 2, "and nothing under it moved", `${y0} ${y1}`); await shot(p, name + '-after');
    await open('gearstand'); const chip = p.locator('[data-hfilter="unique"]'); ok(await chip.count() === 1, 'a Uniques chip at the gear stand'); await chip.click(); ok(await p.locator('.sitem[data-hsel]').count() === 1, 'and only the unique shows', await p.locator('.sitem[data-hsel]').count()); await shot(p, name + '-uniques');
    await c.close();
  }
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
