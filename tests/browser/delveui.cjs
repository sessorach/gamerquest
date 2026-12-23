// The Delve on the page: the well opens after the Underways, you pick a floor and climb down, the HUD counts by depth, a landing sends
// everything up, the end card says how far you got, the ladder gets built and the list of builds fills in. On a PC and a phone.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = []; let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  const shot = async (p, n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/delve-${n}.png` });
  for (const [name, opts] of [['pc', { viewport: { width: 1280, height: 800 } }], ['phone', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(opts), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ wipes: 'off', motion: 'calm', autoAb: 'on' })); }); await p.reload(); await p.waitForSelector('#title [data-new]');
    await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save);
    await p.evaluate(async () => { const { D } = await import('./js/data.js'), g = await import('./js/game.js'), s = GQ.G.save; s.name = 'Tester'; const ids = Object.keys(D.dungeons);
      s.unlocked = Object.keys(D.classes); s.active = ['warrior', 'priest', 'mage']; s.totalXp = g.xpFor(45); s.quests.warren = 'done'; s.upgrades = ['auto', 'idle', 'repeat']; for (const d of ids.slice(0, 4)) s.clears[d] = 1;
      Object.assign(s.supplies ||= {}, { timber: 40, ore: 40, heartwood: 40 }); s.gold = 2500; GQ.showTown(''); });
    ok(await p.evaluate(async () => { const { placeBuilt } = await import('./js/town.js'), { D } = await import('./js/data.js'); return !placeBuilt(D.town.places.find(x => x.id === 'delve'), GQ.G.save); }), `${name}: the well's shut before the Underways`);
    await p.evaluate(() => { GQ.G.save.clears.underways = 1; GQ.showTown(''); }); await p.waitForTimeout(300); if (process.env.SHOTS) { await p.waitForTimeout(6000); await shot(p, name + '-town'); }
    const open = () => p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'delve')); });
    await open(); await p.waitForSelector('[data-enter="delve"]'); ok(await p.locator('[data-dvfrom]').count() === 0, 'one place to start from at first'); await shot(p, name + '-down');
    await p.click('[data-dvtab="ladder"]'); ok(await p.locator('[data-dvladder]').isDisabled(), 'no ladder yet'); await p.click('[data-dvtab="log"]'); ok(/haven't been down/.test(await p.innerText('#modal')), 'and nothing in the list');
    await p.click('[data-dvtab="down"]'); await p.click('[data-enter="delve"]'); await p.waitForFunction(() => GQ.G.run?.delve);
    ok(/The Delve · floor 1, level 1\b/.test(await p.textContent('#hud .where')), 'the bar says floor 1, and its level'); ok(await p.evaluate(() => GQ.G.run.delve.src) === 'warren', 'and it looks like the Warren');
    // Straight to floor 10 and past its boss.
    const left = await p.evaluate(async () => { const g = await import('./js/game.js'), { makeItem } = await import('./js/gear.js'), r = GQ.G.run; r.floor = 8; r.stairs = { x: r.p.x, y: r.p.y }; r.items = []; g.interact(); const boss = GQ.G.run.monsters.find(m => m.def.boss);
      GQ.G.run.bag.push(makeItem(10, 'rare', 0)); GQ.G.run.gold = 120; const was = GQ.G.save.gold; const lvl = boss.def.lvl; GQ.G.run.monsters = GQ.G.run.monsters.filter(m => m === boss); boss.hp = 1; boss.x = GQ.G.run.p.x + 1; boss.y = GQ.G.run.p.y; GQ.G.run.map.t[boss.y * GQ.G.run.map.w + boss.x] = GQ.G.run.map.t[GQ.G.run.p.y * GQ.G.run.map.w + GQ.G.run.p.x];
      for (let i = 0; i < 60 && !GQ.G.run.portal; i++) { GQ.G.run.hp = 9999; g.move(1, 0); } const q = GQ.G.run; if (!q.portal) return null; const out = { lvl, stairs: !!q.stairs, portal: !!q.portal, cleared: GQ.G.save.delve.cleared };
      q.p.x = q.stairs.x; q.p.y = q.stairs.y; q.monsters = []; const bag = q.bag.length; g.interact(); return { ...out, gold: GQ.G.save.gold - was, bag: q.bag.length, sent: q.delve.sent.length, had: bag, depth: q.floor + 1 }; });
    ok(left && left.lvl === 5 && left.stairs && left.portal && left.cleared === 10, 'floor 10 has a level 5 boss, and beating it opens the stairs and a way home ' + JSON.stringify(left));
    ok(left && left.gold >= 120 && left.bag === 0 && left.sent === left.had && left.depth === 11, 'the landing sends the lot up, and you go on down');
    await p.waitForTimeout(400); await shot(p, name + '-floor');
    await p.evaluate(async () => { const g = await import('./js/game.js'), { makeItem } = await import('./js/gear.js'); GQ.G.run.bag.push(makeItem(11, 'magic', 0), makeItem(11, 'normal', 0)); GQ.G.run.gold = 30; GQ.G.run.killer = 'A Slag Golem'; GQ.G.run.delve.bosses = [[5, 'The Goblin Chief', 88], [10, 'The Fence', 12]]; const prize = makeItem(12, 'rare', 0); prize.name = 'Test Prize'; (GQ.G.run.delve.prizes ||= []).push({ n: 10, gear: prize }); GQ.G.run.delve.sent.push(prize); g.endRun('death'); });
    await p.waitForSelector('#home', { timeout: 8000 }); await p.waitForTimeout(200); const end = await p.innerText('#modal'); await shot(p, name + '-end');
    ok(/You fell/.test(end) && /floor 11/.test(end) && /Already up in the bucket/.test(end) && /15 of 30 gold/.test(end), 'the end card says how deep, what you kept and what was already safe'); ok(/Waiting for you past floor 10: Test Prize/.test(end), 'and what was waiting at the landing'); ok(/2 bosses beaten, and the Health you had left: The Goblin Chief on 5, 88% · The Fence on 10, 12%/.test(end), 'and the bosses, with how close they were'); ok(!/of 1\b|undefined|NaN/.test(end), 'and nothing odd');
    await p.click('#home'); await p.waitForFunction(() => GQ.G.town); await p.evaluate(() => { GQ.G.save.delve.cleared = 60; }); await open(); ok(/You've got what Tobin needs to take the ladder down to floor 60/.test(await p.innerText('#modal')), 'the well says when the ladder could go further'); await p.click('[data-dvtab="ladder"]'); await shot(p, name + '-ladder'); await p.click('[data-dvladder]');
    ok(await p.evaluate(() => GQ.G.save.delve.ladder) === 60, 'Tobin builds the ladder, the first sixty floors in one'); await p.click('[data-dvtab="down"]'); ok(await p.locator('[data-dvfrom]').count() === 4 && /to floor 61\. It's level 31/.test(await p.innerText('#modal')), 'and you can start from floor 61, which it says is level 31');
    const y = async () => (await p.locator('[data-enter="delve"]').boundingBox()).y, y0 = await y(); await p.click('[data-dvfrom="1"]'); ok(await y() === y0 && /to floor 1\. It's level 1,/.test(await p.innerText('#modal')), 'or floor 1, and the button stays put'); await shot(p, name + '-starts');
    await p.click('[data-dvtab="log"]'); ok(/11/.test(await p.innerText('.delvelog')) && /Warrior, Priest, Mage/.test(await p.innerText('.delvelog')) && /A Slag Golem got you/.test(await p.innerText('.delvelog')), "and the list has this build's floor, and what got you"); await shot(p, name + '-log');
    // Idle hands it back near your deepest: a line in the log, and it's switched off, with nothing over the game.
    const menu = async () => { await p.keyboard.press('o'); await p.waitForSelector('#tabauto'); await p.click('#tabauto'); }, set = (k, v) => p.click(`[data-setting="${k}"][data-value="${v}"]`);
    await p.keyboard.press('Escape'); await menu(); ok(/Down the well/.test(await p.innerText('#modal')), "where Idle stops is in the Menu"); await set('auto', 'idle'); await set('delveStop', 'near'); await shot(p, name + '-menu'); await p.click('#closesettings');
    await p.evaluate(() => { GQ.G.save.delve.best = 75; GQ.G.save.delve.from = 61; GQ.enterDungeon('delve'); }); await p.waitForFunction(() => GQ.G.run?.delve && !GQ.G.run.over);
    await p.evaluate(async () => { const g = await import('./js/game.js'), r = GQ.G.run; r.floor = 3; r.stairs = { x: r.p.x, y: r.p.y }; r.items = []; r.altar = r.shrine = null; g.interact(); GQ.G.run.monsters = []; }); await p.waitForTimeout(600);
    await p.keyboard.press('f'); await p.waitForTimeout(900); ok(await p.evaluate(() => GQ.G.run.floor === 4 && !document.querySelector('#bar [data-auto].on')) && /Floor 65\. The deepest you've been is 75, so Idle's giving it back/.test(await p.innerText('body')), 'Idle gives it back to you near your deepest'); await shot(p, name + '-yours');
    await menu(); await set('auto', 'on'); await set('delveStop', 'off'); await p.click('#closesettings'); await p.evaluate(() => { GQ.G.run = null; GQ.showTown(''); });
    // No classes on: it says so before you go. And an ability you've switched off for Auto is marked on the bar.
    await p.evaluate(() => { const s = GQ.G.save; s.kept = s.active; s.active = []; }); await p.keyboard.press('Escape'); await open(); await p.click('[data-dvtab="down"]'); ok(/You've got no classes on/.test(await p.innerText('#modal')), 'with no classes on, it says so');
    await p.evaluate(async () => { const s = GQ.G.save; s.active = s.kept; s.upgrades.push('auto', 'autoab'); s.autoAbilities = ['payback']; s.bar = ['payback', 'mend', 'missile']; s.autoSeen = ['payback', 'mend']; document.getElementById('modal').hidden = true; const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(p => p.id === 'hall')); });
    await p.click('[data-htab="bar"]'); const bar = await p.innerText('.hotbar'); ok((bar.match(/Auto off/g) || []).length === 1, "an ability Auto won't use is marked on the bar", bar); await shot(p, name + '-bar');
    await c.close();
  }
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
