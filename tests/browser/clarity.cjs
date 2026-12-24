// Things the game does without being asked, said out loud: armor, free milestones, what Hilde can make now. SHOTS=<dir> saves pictures.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  const shot = n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  // Armor: said when it stops at least half the hit, and not otherwise.
  await p.evaluate(() => { GQ.G.save.quests.warren = 'active'; GQ.enterDungeon('warren'); }); await p.waitForFunction(() => GQ.G.run && !GQ.G.run.over); await p.waitForTimeout(900);
  const hits = await p.evaluate(async () => { const g = await import('./js/game.js'), { D } = await import('./js/data.js'), r = GQ.G.run, m = r.monsters[0]; r.monsters = [m]; GQ.G.stats.dodge = 0; GQ.G.stats.crit = 0; GQ.G.stats.offDmg = null;
    const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([x, y]) => g.walkable ? g.walkable(r.p.x + x, r.p.y + y) : true); const out = [];
    for (const armor of [50, 0]) { m.def = { ...D.monsters.slaggolem, name: 'Slag Golem', lvl: 1, hp: 9999, damage: [1, 1], armor }; m.hp = 9999; m.x = r.p.x + dx; m.y = r.p.y + dy; r.hp = GQ.G.stats.maxHp; const n = r.log.length; g.move(dx, dy); out.push(r.log.slice(n).map(l => l.msg).find(x => /You hit/.test(x))); }
    return out; });
  ok(/^You hit the Slag Golem for 1\. Its armor stopped \d+\.$/.test(hits[0]), hits[0]); ok(/^You hit the Slag Golem for \d+\.$/.test(hits[1]), hits[1]);
  // A fall says nothing about mucking out the pet house; coming home does.
  const ends = await p.evaluate(async () => { const pt = await import('./js/pets.js'), s = GQ.G.save; s.upgrades.push('pethouse'); pt.adopt(s, ['ratling']); s.petMess = 100; const a = pt.petTick(s, 1), z = pt.petTick(s, 1, false); s.upgrades.pop(); s.petMess = 0; s.pets = []; return [a.join(' '), z.join(' ')]; });
  ok(/filthy/.test(ends[0]) && !/filthy/.test(ends[1]), 'no chores on the death screen');
  // A milestone says so when it arrives, and when it goes.
  await p.evaluate(async () => { const { showTown } = GQ, s = GQ.G.save, { D } = await import('./js/data.js'); GQ.G.run.over = true; GQ.G.run = null; document.getElementById('modal').hidden = true;
    Object.assign(s, { unlocked: ['warrior'], active: ['warrior'], clears: { warren: 3, briarwood: 1 }, gold: 5000 }); s.totalXp = s.xp.adventurer = s.xp.warrior = 60000; s.talents = { warrior: { thickskin: 3, heavyblows: 3, ironskin: 2 } }; showTown(); GQ.openPlace(D.town.places.find(x => x.id === 'hall')); });
  await p.evaluate(() => [...document.querySelectorAll('#modal button')].find(x => /^Talents/.test(x.innerText)).click()); await p.waitForTimeout(150); await p.evaluate(() => [...document.querySelectorAll('.talents .tabs [data-pick]')].find(x => x.dataset.pick === 'warrior')?.click()); await p.waitForTimeout(150);
  const y = () => p.evaluate(() => document.querySelector('[data-tadd="warrior:ironskin"], [data-tsub="warrior:ironskin"]').getBoundingClientRect().top), y0 = await y();
  await p.click('[data-tadd="warrior:ironskin"]'); await p.waitForTimeout(150); let t = await p.evaluate(() => document.body.innerText);
  ok(/That opens a new tier, and Blood Price comes free with it: ./.test(t), (t.match(/That opens a new tier.*/) || ['nothing said'])[0]); ok(await y() === y0, 'and nothing moves'); await shot('milestone');
  await p.click('[data-tsub="warrior:ironskin"]'); await p.waitForTimeout(150); t = await p.evaluate(() => document.body.innerText); ok(/That shuts a tier, so you lose Blood Price\./.test(t), 'and when you lose it');
  // Swapping a class out gives its talent points back, and the hall says so before you do it.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save; s.unlocked = ['warrior', 'mage']; document.querySelector('#modal') && GQ.openPlace(D.town.places.find(x => x.id === 'hall')); }); await p.waitForTimeout(150);
  await p.evaluate(() => [...document.querySelectorAll('#modal button')].find(x => /^Classes/.test(x.innerText))?.click()); await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('#modal [data-hall="warrior"], #modal [data-cls="warrior"], #modal [data-hsel="warrior"]')?.click()); await p.waitForTimeout(150);
  t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/Take Warrior out[\s\S]{0,20}Its talent points come back to you/.test(t), 'taking a class out says its points come back'); await shot('swapout');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // Hilde's menu: what you can make first, and it stays put while you order.
  const menu = () => p.evaluate(() => [...document.querySelectorAll('#modal [data-cook]')].map(x => ({ id: x.dataset.cook, off: x.disabled, y: Math.round(x.getBoundingClientRect().top) })));
  await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save; s.upgrades.push('tavern'); s.supplies = {}; const ids = Object.keys(D.cooking.meals).filter(id => !D.cooking.meals[id].needs), last = D.cooking.meals[ids.at(-1)]; for (const [k, n] of Object.entries(last.cost)) if (k !== 'gold') s.supplies[k] = n; window.lastMeal = ids.at(-1); GQ.openPlace(D.town.places.find(x => x.id === 'tavern')); }); await p.waitForTimeout(200);
  const m0 = await menu(), want = await p.evaluate(() => window.lastMeal), cut = m0.findIndex(x => x.off); ok(m0.length > 3 && m0.some(x => x.id === want) && !m0[0].off && m0.slice(cut).every(x => x.off), `what you can make comes first: ${m0.map(x => x.id + (x.off ? '-' : '+')).join(' ')}`); ok(await p.evaluate(() => /You're short of something for these/i.test(document.getElementById('modal').innerText)), 'and the rest is set apart'); await shot('menu');
  await p.click(`[data-cook="${want}"]`); await p.waitForTimeout(200); const m1 = await menu(); ok(m1.map(x => x.id).join() === m0.map(x => x.id).join() && m1[0].off, 'the order holds after you order one');
  // A road at the workshop says about how many more clears it is, and a workshop facing something that can't use its goods says so.
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.evaluate(async () => { const { D } = await import('./js/data.js'), bm = await import('./js/buildings.js'), s = GQ.G.save; s.clears = { warren: 3, briarwood: 3, mine: 3, grove: 3, underways: 3, cinderdeep: 3, bastion: 2 }; s.hauls = { cinderdeep: 20, bastion: 16 }; s.upgrades.push('workshop'); s.supplies = { cinderstone: 100, timber: 99, ore: 99, scrap: 99 }; s.buildings = []; bm.build(s, 'sawmill', 4, 21, 1); bm.build(s, 'smelter', 5, 21, 1);
    GQ.showTown(); GQ.openPlace(D.town.places.find(x => x.id === 'carpenter')); }); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('#modal [data-ctab="town"]').click()); await p.waitForTimeout(150); await p.evaluate(() => [...document.querySelectorAll('#modal .quest')].find(x => /Siege ladders/.test(x.innerText)).scrollIntoView({ block: 'center' })); await shot('road');
  t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/300 Steel to go: about 19 more clears of the Ashen Bastion, going by your last few\. With Tobin's War drum it's about 13, if you can clear it on Hard/.test(t), (t.match(/300 Steel to go.*/) || ['no hint'])[0]); ok(/200 Cinderstone to go: about 10 more clears of Cinderdeep, going by your last few/.test(t), (t.match(/200 Cinderstone to go.*/) || ['no count'])[0]); ok(/Tools come from|Planks come from/.test(t) && !/s comes from/.test(t.replace(/ss comes from/g, '')), 'and "Tools come from"');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.evaluate(() => { const s = GQ.G.save, t = GQ.G.town, b = s.buildings[0]; t.p.x = b.x; t.p.y = b.y + 1; document.getElementById('cv').focus(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400);
  t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/It faces the Smelter, which has no use for Planks, so what it makes waits here/.test(t), (t.match(/It faces.*/) || [t.slice(0, 120)])[0]);
  // What a workshop's missing: where to get it, and how to keep it fed on a long Idle.
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save, b = s.buildings[0]; s.clears = Object.fromEntries(Object.keys(D.dungeons).map(k => [k, 2])); if (!s.upgrades.includes('hoe')) s.upgrades.push('hoe'); s.supplies = { stormglass: 10 }; s.buildings = [{ uid: 'gb', id: 'glassblower', x: b.x, y: b.y, dir: 1 }]; GQ.showTown(); GQ.G.town.p.x = b.x; GQ.G.town.p.y = b.y + 1; GQ.drawTown(); });
  await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400); t = await p.evaluate(() => document.getElementById('modal').innerText); await shot('glass');
  ok(/you have 0, from Wild Herbs in Crop Plots/.test(t) && !/you have 10, from/.test(t), (t.match(/you have 0.*/) || [t.slice(0, 120)])[0]); ok(/put a Handcart next to it/.test(t), 'and how to keep it going');
  await p.keyboard.press('Escape'); await p.evaluate(() => { delete GQ.G.save.clears.underways; }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400); t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/put a Hopper behind it with a Storage Crate/.test(t), 'with a Hopper and crates, until you can build a cart');
  // Thirty finished jobs shouldn't look like one.
  await p.keyboard.press('Escape'); t = await p.evaluate(() => { const s = GQ.G.save; s.active = [...s.unlocked].slice(0, 3); s.bar = null; const none = (s.claims = Array(28).fill({ xp: 5, gold: 5, name: 'Job' }), GQ.showTown(), document.getElementById('bar').innerText); s.upgrades.push('board'); s.quests.pilgrim = 'done'; s.claims = Array.from({ length: 28 }, (_, i) => ({ xp: 5, gold: 5, name: `Job ${i}` })); GQ.showTown(); const many = document.getElementById('bar').innerText; s.claims.length = 3; GQ.showTown(); return [many, document.getElementById('bar').innerText, none]; });
  ok(!/finished jobs/.test(t[2]), 'not before there is a board to hand them in at');
  ok(/hand in your 28 finished jobs at the job board/.test(t[0]) && !/finished jobs/.test(t[1]), (t[0].match(/Next:.*/) || [''])[0].slice(0, 160));
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
