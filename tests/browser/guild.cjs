const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  await p.evaluate(() => { const s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1 };
    s.unlocked = ['warrior', 'mage', 'priest']; s.active = ['warrior'];
    s.gold = 4600; s.supplies = { scrap: 60, timber: 60, ore: 60, heartwood: 60, contraband: 4 }; s.name = 'Tess'; s.lifetime = { potions: 12 };
    s.buildings = [{ uid: 1, id: 'herbalist', x: 10, y: 4, prog: 0 }]; GQ.drawTown(); });
  const out = {};
  out.guildChip = 'landmark';
  // walk into it: put the player next to it and bump
  await p.evaluate(() => { GQ.G.town.p = { x: 23, y: 2 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300);
  out.page = await p.evaluate(() => document.querySelector('.card.place.guild h2')?.textContent);
  out.learnDisabled = await p.evaluate(() => document.querySelector('[data-learn]')?.disabled);
  out.needs = await p.evaluate(() => [...document.querySelectorAll('.needs li')].map(l => l.className + ':' + l.textContent.trim()));
  await p.screenshot({ path: `${S}/guild1.png` });
  console.log(JSON.stringify(out)); // meet the needs, then learn
  await p.evaluate(() => { const s = GQ.G.save; s.lifetime.potions = 30; s.supplies.contraband = 70; document.querySelector('[data-gpick="apothecary"]').click(); });
  await p.waitForTimeout(100);
  out.learnEnabled = await p.evaluate(() => !document.querySelector('[data-learn]')?.disabled);
  await p.evaluate(() => document.querySelector('[data-learn]').click()); await p.waitForTimeout(300);
  out.after = await p.evaluate(() => ({ unlocked: GQ.G.save.unlocked, gold: GQ.G.save.gold, contraband: GQ.G.save.supplies.contraband, note: document.querySelector('.place .note')?.textContent, banner: document.getElementById('banner').textContent }));
  await p.screenshot({ path: `${S}/guild2.png` });
  await p.keyboard.press('Escape');
  // now try the kit in a run
  await p.evaluate(() => { const s = GQ.G.save; s.active = ['apothecary', 'warrior']; s.xp = { ...(s.xp || {}), apothecary: 1e7 }; s.classXp = { ...(s.classXp || {}), apothecary: 1e7 }; s.potions.health = 3; });
  await p.evaluate(() => GQ.enterDungeon('warren')); await p.waitForTimeout(1500);
  out.run = await p.evaluate(async () => {
    const g = await import('/js/game.js'), r = GQ.G.run, ab = id => GQ.G.stats.abilities.find(a => a.id === id);
    const res = { have: ['salve', 'fieldbrew', 'acid', 'fieldbrew', 'panacea'].map(id => id + ':' + (ab(id) ? (ab(id).locked ? 'locked' : 'ok') : 'missing')) };
    r.mana = 999; const p0 = r.pack.health;
    res.brew = g.useAbility(ab('fieldbrew')); res.potsAfterBrew = r.pack.health - p0;
    res.brewAgain = g.useAbility(ab('fieldbrew'));
    r.hp = 5; const t0 = r.turn; res.quaff = g.useAbility(ab('fieldbrew')); res.hpAfterQuaff = r.hp; res.turnSpent = r.turn !== t0; res.potsAfterQuaff = r.pack.health - p0;
    r.hp = 5; res.salve = g.useAbility(ab('salve')); res.regen = JSON.stringify(r.regen);
    r.hp = 5; res.panacea = g.useAbility(ab('panacea')); res.hpAfterPanacea = r.hp; res.maxHp = GQ.G.stats.maxHp;
    res.potionPower = GQ.G.stats.potionPower;
    res.log = r.log.slice(-6).map(l => l.msg);
    return res; });
  await p.waitForTimeout(400); await p.screenshot({ path: `${S}/guild3.png` });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
