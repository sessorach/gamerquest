// Spending big gold by hand: the Trader, commissions, a feast, the statue and upstairs. SHOTS=<dir> saves pictures.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 860 } }); const errs = []; let bad = 0; p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); }, shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/g_${n}.png` }); };
  const play = async () => { await p.waitForSelector('#title button'); await p.waitForTimeout(500); await p.evaluate(() => (document.querySelector('#title [data-play]') || document.querySelector('#title button')).click()); await p.waitForFunction(() => window.GQ?.G?.town); await p.waitForTimeout(500); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await play();
  await p.evaluate(async () => { const { D } = await import('./js/data.js'), { writeSave } = await import('./js/save.js'), s = GQ.G.save; s.name = 'Tess'; s.readHelp = true; s.seen = { newsInit: 1, build: 1 };
    s.quests = { warren: 'done', workshop: 'done', jobboard: 'done', captain: 'done' }; s.clears = { warren: 3, briarwood: 3, mine: 3, grove: 3, underways: 1 }; s.upgrades = ['workshop', 'board', 'auto', 'forge', 'tavern', 'shelves']; s.gold = 500;
    s.supplies = { scrap: 3 }; writeSave(s); GQ.showTown(); });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => /Cinderdeep.*Save some gold too: the Siege ladders after it cost 16,000\./.test(document.getElementById('bar').innerText)), 'Next: warns about the ladders');
  ok(await p.evaluate(() => { const s = GQ.G.save.seen; return s.news_trader === 1 && s.news_statue === 1; }), 'banners point at the Trader and the plinth'); await shot('town0');
  const bump = async (x, y) => { await p.evaluate(([x, y]) => { const t = GQ.G.town, d = [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([a, c]) => !t.block[(y + c) * t.w + x + a]); t.p = { x: x + d[0], y: y + d[1] }; window.__k = d[1] === 1 ? 'ArrowUp' : d[1] === -1 ? 'ArrowDown' : d[0] === 1 ? 'ArrowLeft' : 'ArrowRight'; document.getElementById('cv').focus(); }, [x, y]); await p.keyboard.press(await p.evaluate(() => window.__k)); await p.waitForTimeout(250); };
  const text = () => p.evaluate(() => document.getElementById('modal').hidden ? '' : document.getElementById('modal').innerText), click = async sel => { await p.click(sel); await p.waitForTimeout(150); }, gold = () => p.evaluate(() => GQ.G.save.gold), rich = n => p.evaluate(n => { GQ.G.save.gold = n; }, n);
  await p.evaluate(() => { GQ.G.save.gold = 9000; });
  // the Trader, and the marks that point there
  const mark = (x, y) => p.evaluate(([x, y]) => { GQ.showTown(); return GQ.G.town.marks.find(m => Math.floor(m.x) === x && m.y === y)?.m || ''; }, [x, y]); ok(await mark(24, 8) === '!' && await mark(17, 10) === '!', 'a ! over the Trader and the plinth until you\'ve been');
  await bump(24, 8); ok(/On the cart/.test(await text()) && /Hold it for me/.test(await text()), 'walking into the Trader opens her cart'); await shot('cart');
  const item = await p.evaluate(() => GQ.G.save.cart.item.name); await p.reload(); await play(); await bump(24, 8); ok((await text()).includes(item), 'closing the page doesn\'t change what she has');
  await click('[data-carthold]'); ok(/held for you/.test(await text()), 'she\'ll hold it');
  await click('[data-cartbuy]'); ok(/Sold, to you/.test(await text()) && await p.evaluate(n => GQ.G.save.stash.some(i => i.name === n), item), 'bought'); await shot('sold');
  await rich(3000); await click('[data-trtab=crates]'); await click('[data-crate="scrap:5"]'); await click('[data-crate="heartwood:1"]'); ok(/14 of 20/.test(await text()) && await p.evaluate(() => GQ.G.save.supplies.scrap === 8), 'six crates bought, 14 left'); await shot('crates');
  await p.keyboard.press('Escape'); ok(await mark(24, 8) === '', 'and it goes once you have');
  // the smith
  await rich(9000); await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'market')); }); await p.evaluate(() => [...document.querySelectorAll('#modal .tabs button')].find(x => /smith/i.test(x.innerText)).click()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.querySelector('[data-comgo]')), 'orders are on their own tab, away from the one-press tries'); await click('[data-smtab=order]');
  ok(await p.evaluate(() => document.querySelector('[data-comgo]').disabled), 'pick a bonus first'); await click('[data-comslot=ring]'); await click('[data-combonus=precision]'); const y0 = await p.evaluate(() => document.querySelector('[data-comgo]').getBoundingClientRect().top); await click('[data-comgo]');
  ok(await p.evaluate(() => { const it = GQ.G.save.stash.at(-1); return it.slot === 'ring' && it.rarity === 'rare' && it.stats.crit > 0; }), 'a rare ring with crit'); ok(Math.abs(await p.evaluate(() => document.querySelector('[data-comgo]').getBoundingClientRect().top) - y0) < 2, 'the button stays put'); await shot('smith'); await p.keyboard.press('Escape');
  // Next: points at the smith for a slot that's far behind, not for uniques
  const nx = await p.evaluate(async () => { const { makeItem, makeUnique } = await import('./js/gear.js'), { D } = await import('./js/data.js'), s = GQ.G.save, was = [s.stash, s.equip, s.quests.pilgrim, s.supplies]; s.stash = []; s.supplies = {}; s.quests.pilgrim = 'done'; s.gold = 9000; s.equip = {};
    for (const k of [...D.gear.slots, 'ring2']) s.equip[k] = k === 'helmet' ? makeUnique('tricorn', 18) : makeItem(k === 'ring' ? 8 : 40, 'magic', 0, k === 'ring2' ? 'ring' : k); s.equip.ring.name = 'Sad Ring'; const say = () => { GQ.showTown(); return document.getElementById('bar').innerText; }, a = say(); s.gold = 500; const c = say(); s.gold = 9000; s.equip.ring.ilvl = 40; const d = say(); [s.stash, s.equip, s.quests.pilgrim, s.supplies] = was; return [a, c, d]; });
  ok(/your Sad Ring is only item level 8\. The smith makes level 44 gear for 186 gold a try, or 1,488 for a rare with a bonus you pick\./.test(nx[0]), nx[0].slice(0, 150)); ok(!/smith makes/.test(nx[1]) && !/smith makes/.test(nx[2]), 'not when you\'re short of gold, or for a unique');
  // the feast
  await rich(6000); await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'tavern')); }); await click('[data-tvtab=feast]'); ok(/rare and unique gear twice as often on your next 5 runs/.test(await text()), 'it says what you get'); await shot('feast'); await click('[data-feast]'); ok(await gold() === 1000 && /5 more runs/.test(await text()), 'a feast for 5,000'); await p.keyboard.press('Escape');
  // the statue
  await rich(40000); await bump(17, 10); await click('[data-statue]'); await p.fill('#plaque', 'Tess <b>was</b> here'); await click('#plaqueform button'); ok(/Tess <b>was<\/b> here/.test(await text()), 'the plaque says what you wrote'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await shot('statue1');
  await bump(17, 10); await click('[data-statue]'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await shot('statue2'); await bump(17, 10); await click('[data-statue]'); await shot('statuepage'); await p.keyboard.press('Escape'); await p.waitForTimeout(4800); await shot('statue3'); ok(await p.evaluate(() => GQ.G.save.statue.size) === 3 && await gold() === 10000, 'all three sizes');
  // upstairs
  await rich(40000); await bump(3, 11); await p.waitForTimeout(200); ok(await p.evaluate(() => GQ.G.town.room) === 'home', 'in the cottage'); await shot('home');
  await bump(11, 5); ok(/Mend the stairs/.test(await text()), 'the stairs need mending'); await click('[data-upstairs=stairs]'); await p.keyboard.press('Escape'); await bump(11, 5); ok(await p.evaluate(() => GQ.G.town.room) === 'upstairs', 'and then you can go up'); await shot('up0');
  await bump(1, 1); for (const id of ['rug', 'window', 'portrait', 'landscape', 'plant', 'armchair', 'bed', 'bath']) await click(`[data-upstairs=${id}]`); await shot('catalogue'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await bump(11, 4); ok(await p.evaluate(() => GQ.G.town.say?.name) === 'A bath', 'you can use the bath'); await shot('up1');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => GQ.G.town.room) === 'home', 'Esc goes back down'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => !GQ.G.town.room), 'and out');
  await p.reload(); await play(); ok(await p.evaluate(() => { const s = GQ.G.save; return s.statue.size === 3 && s.statue.line && s.upstairs.length === 9 && s.feast.runs === 5; }), 'all of it saved');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close(); process.exit(bad ? 1 : 0);
})();
