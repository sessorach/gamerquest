const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  // an old save: fractional XP, gear that regenerates mana
  await p.evaluate(() => localStorage.setItem('gamerquest-slot-1', JSON.stringify({
    name: 'Old', totalXp: 812.6, xp: { warrior: 300.4, mage: 211.7 }, unlocked: ['warrior', 'mage'], active: ['warrior', 'mage'], clears: { warren: 2, briarwood: 1 }, quests: { warren: 'done' },
    equip: { ring: { uid: 'r1', base: 'ring', slot: 'ring', rarity: 'magic', ilvl: 8, name: 'Ring of Hunger', affixes: ['hunger'], stats: { manaOnKill: 2 } },
      weapon: { uid: 'w1', base: 'axe', slot: 'weapon', rarity: 'unique', unique: 'cleaver', ilvl: 6, name: "Chief's Cleaver", damage: [6, 12], stats: { manaOnKill: 2, maxHp: 5 }, affixes: [] },
      gloves: { uid: 'g1', base: 'gloves', slot: 'gloves', rarity: 'rare', ilvl: 7, name: 'Grim Gloves', affixes: ['fury', 'mind'], stats: { manaOnHit: 0.6, maxMana: 4, armor: 1 } } },
    stash: [{ uid: 'k1', base: 'ring', slot: 'ring', rarity: 'unique', unique: 'kindling', ilvl: 5, name: 'Kindling Band', stats: { manaOnHitBurning: 2, crit: 0.03 }, affixes: [] }] })));
  await p.reload(); await p.waitForSelector('#title [data-play]');
  await p.evaluate(() => document.querySelector('#title [data-play]').click()); await p.waitForFunction(() => window.GQ?.G.save?.equip.ring); await p.waitForTimeout(200);
  console.log(JSON.stringify(await p.evaluate(() => { const s = GQ.G.save; return { totalXp: s.totalXp, xp: s.xp, ring: [s.equip.ring.name, s.equip.ring.stats, s.equip.ring.affixes], cleaver: s.equip.weapon.stats, gloves: [s.equip.gloves.name, s.equip.gloves.stats], kindling: s.stash[0].stats }; })));
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home')); }); await p.waitForTimeout(200);
  await p.locator('.sitem').first().click(); await p.waitForTimeout(150);
  await p.screenshot({ path: `${S}/whole-home.png` });
  await p.keyboard.press('Escape');
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'hall')); }); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('[data-pick="warrior"]')?.click()); await p.waitForTimeout(150);
  console.log('growth:', JSON.stringify(await p.evaluate(() => document.querySelector('.growth')?.innerText)));
  await p.screenshot({ path: `${S}/whole-hall.png` });
  await p.keyboard.press('Escape');
  // XP from kills is whole, split with the leftover to slot 1
  const xp = await p.evaluate(async () => { const g = await import('./js/game.js'); GQ.enterDungeon('warren'); GQ.G.onEnd = () => {};
    const out = []; const r = GQ.G.run;
    for (let i = 0; i < 6; i++) { const m = r.monsters[0]; if (!m) break; const before = { t: GQ.G.save.totalXp, w: GQ.G.save.xp.warrior, m: GQ.G.save.xp.mage };
      m.hp = 1; m.x = r.p.x + 1; m.y = r.p.y; r.map.t[m.y * r.map.w + m.x] = 1; g.move(1, 0);
      out.push(`${m.id}: total +${GQ.G.save.totalXp - before.t}, warrior +${GQ.G.save.xp.warrior - before.w}, mage +${GQ.G.save.xp.mage - before.m}`); }
    return out.concat([`whole: ${[GQ.G.save.totalXp, ...Object.values(GQ.G.save.xp), r.xp, r.mana, r.hp].every(Number.isInteger)}`]); });
  console.log(xp.join('\n'));
  console.log('ERRORS', errs); await b.close();
})();
