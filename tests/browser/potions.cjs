// Potions: drinking doesn't take a turn, a full bar refuses, and Peg buys spares.
const { chromium } = require('playwright'), S = process.env.S;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = []; let bad = 0; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title button');
  await p.evaluate(() => (document.querySelector('#title [data-play]') || document.querySelector('#title button')).click()); await p.waitForFunction(() => window.GQ?.G?.save && GQ.G.town); await p.waitForTimeout(300);
  const m = await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save; Object.assign(s, { name: 'T', gold: 10, potions: { health: 23, mana: 2, escape: 4 } }); s.quests = { warren: 'active' };
    GQ.openPlace(D.town.places.find(x => x.id === 'market')); const btn = q => document.querySelector(q);
    const r = { manaOff: btn('[data-sellpot=mana]')?.disabled, scroll: !!btn('[data-sellpot=escape]'), box: () => 0 };
    btn('[data-sellpot=health]').click(); r.one = [s.potions.health, s.gold]; btn('[data-sellpot=health][data-all]').click(); r.asked = s.potions.health; btn('[data-sellpot=health][data-all]').click(); r.all = [s.potions.health, s.gold]; r.off = btn('[data-sellpot=health]').disabled; delete r.box; return r; });
  ok(m.one[0] === 22 && m.one[1] === 15, `sell one: ${m.one}`); ok(m.asked === 22, 'selling a pile asks twice'); ok(m.all[0] === 3 && m.all[1] === 110, `sell spares, keep three: ${m.all}`); ok(m.off && m.manaOff && !m.scroll, 'nothing spare, nothing to sell; scrolls aren\'t bought back');
  await p.evaluate(() => { GQ.G.save.potions.health = 23; }); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(() => GQ.enterDungeon('warren')); await p.waitForTimeout(700);
  const d = await p.evaluate(async () => { const g = await import('./js/game.js'), r = GQ.G.run, st = GQ.G.stats, foe = r.monsters[0]; foe.x = r.p.x + 1; foe.y = r.p.y; r.monsters = [foe];
    const full = [g.usePotion('health'), r.pack.health]; r.hp = 1; const t = r.turn, at = [foe.x, foe.y].join(); const used = g.usePotion('health');
    return { full, used, left: r.pack.health, hp: r.hp, turns: r.turn - t, still: [foe.x, foe.y].join() === at, max: st.maxHp }; });
  ok(d.full[0] === false && d.full[1] === 3, 'no wasting one at full Health'); ok(d.used && d.left === 2 && d.turns === 0 && d.still && d.hp > 1, `a drink next to an enemy costs no turn and no Health: ${JSON.stringify(d)}`);
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
