// Gear on a phone, with real touches: hold and drag it onto a slot, take it off, sell it, in the bag on a run and at the gear stand.
// Also the gear stand's Sell all, which asks first and doesn't take a double tap for an answer.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (x, m) => { if (!x) bad++; console.log(x ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.waitForSelector('#title [data-new]'); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  const cdp = await c.newCDPSession(p), touch = (type, pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [pt] : [] }), wait = ms => p.waitForTimeout(ms);
  const mid = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  const show = sel => p.evaluate(sel => document.querySelector(sel).scrollIntoView({ block: 'center' }), sel);
  // Hold `from`, then drag to wherever `to` is once the tray is up.
  const drag = async (from, to, shot) => { await show(from); await wait(80); const a = await mid(from); await touch('touchStart', a); await wait(300); const t = to && await mid(to), z = t || { x: a.x + 60, y: a.y - 20 };
    for (let i = 1; i <= 8; i++) { await touch('touchMove', { x: a.x + (z.x - a.x) * i / 8, y: a.y + (z.y - a.y) * i / 8 }); await wait(16); } if (shot && process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${shot}.png` }); await touch('touchEnd'); await wait(450); return !!t; };
  const swipe = async sel => { await show(sel); await wait(80); const a = await mid(sel), y0 = await p.evaluate(() => document.querySelector('#modal .card').scrollTop); await touch('touchStart', a); for (let i = 1; i <= 10; i++) { await touch('touchMove', { x: a.x, y: a.y + 15 * i }); await wait(12); } await touch('touchEnd'); await wait(400); return await p.evaluate(y => document.querySelector('#modal .card').scrollTop - y, y0); };

  // The bag, in a dungeon.
  await p.evaluate(async () => { const { makeItem } = await import('./js/gear.js'), s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.name = 'T'; GQ.enterDungeon('warren'); await new Promise(r => setTimeout(r, 1300)); GQ.G.run.monsters.length = 0;
    for (const sl of ['helmet', 'boots', 'ring', 'chest']) GQ.G.run.bag.push(makeItem(5, 'magic', 0, sl)); for (let i = 0; i < 20; i++) GQ.G.run.bag.push(makeItem(5, 'normal', 0, 'gloves')); });
  await p.tap('#bar [data-bag], #bar .ab:has-text("Bag")'); await p.waitForSelector('.card.bag'); await wait(200);
  const uid = sl => p.evaluate(sl => GQ.G.run.bag.find(i => i.slot === sl)?.uid, sl), on = sl => p.evaluate(sl => !!GQ.G.save.equip[sl], sl);
  ok(await p.evaluate(() => { const g = document.querySelector('.sgrid').getBoundingClientRect(); return g.top < innerHeight - 60; }), 'bag: what you found is on screen as soon as it opens');
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/bagopen.png` });
  ok(await drag(`.sitem[data-bsel="${await uid('helmet')}"]`, '#droptray [data-bsel="slot:helmet"]', 'bagdrag') && await on('helmet'), 'bag: hold a helmet, drop it on Helmet, and it\'s equipped');
  ok(!await p.$('#droptray') && !await p.$('.ghost'), 'bag: the tray goes away');
  ok(await drag(`.sitem[data-bsel="${await uid('ring')}"]`, '#droptray [data-bsel="slot:ring2"]') && await on('ring2') && !await on('ring'), 'bag: a ring goes on the hand you pick');
  const open = () => p.evaluate(() => document.querySelector('.hdetail')?.innerText || ''), was = await open(); await drag(`.sitem[data-bsel="${await uid('boots')}"]`, null); ok(!await on('boots'), 'bag: let go over nothing, and nothing happens');
  ok(await open() === was, 'bag: and it doesn\'t count as a tap');
  ok(await drag('.dslot[data-bsel="slot:helmet"]', '#droptray [data-off]') && !await on('helmet') && !!await uid('helmet'), 'bag: drag it off again');
  const far = await swipe('.dslot[data-bsel="slot:ring2"]'); ok(Math.abs(far) > 40 && await on('ring2') && !await p.$('#droptray'), 'bag: a swipe that starts on an item still scrolls, by ' + Math.round(far));
  const bt = await uid('boots'); await show(`.sitem[data-bsel="${bt}"]`); await p.tap(`.sitem[data-bsel="${bt}"]`); await p.tap(`.sitem[data-bsel="${bt}"]`); await wait(450); ok(await on('boots'), 'bag: two quick taps equip');
  const ch = await uid('chest'); await p.tap(`.sitem[data-bsel="${ch}"]`); await wait(900); ok(await p.evaluate(() => { const r = document.querySelector('.hdetail')?.getBoundingClientRect(); return r && r.top >= -4 && r.top < innerHeight * 0.6; }), 'bag: one tap opens it, on screen');

  // The gear stand, before the loot bucket.
  await p.evaluate(async () => { const g = await import('./js/game.js'); GQ.G.run.over = true; GQ.G.run.bag = []; g.G.onEnd('escape'); }); await p.waitForSelector('#home', { timeout: 8000 }); await wait(300); await p.tap('#home'); await p.waitForFunction(() => GQ.G.town && document.getElementById('modal').hidden, null, { timeout: 8000 });
  await p.evaluate(async () => { const { makeItem } = await import('./js/gear.js'), s = GQ.G.save;
    s.stash = [makeItem(8, 'magic', 0, 'helmet'), makeItem(8, 'magic', 0, 'amulet'), ...Array.from({ length: 25 }, () => makeItem(3, 'normal', 0, 'gloves'))]; s.stash[5].rarity = 'unique'; s.stash[6] = makeItem(3, 'normal', 0, 'chest'); s.gold = 0; s.upgrades = []; GQ.openCottage('gear'); }); await wait(300);
  const st = () => p.evaluate(async () => { const { sellPrice } = await import('./js/gear.js'), s = GQ.G.save; return { n: s.stash.length, gold: s.gold, worth: s.stash.reduce((t, i) => t + sellPrice(i), 0), h: s.stash.find(i => i.slot === 'helmet')?.uid, a: s.stash.find(i => i.slot === 'amulet')?.uid, on: Object.keys(s.equip).filter(k => s.equip[k]) }; });
  let s0 = await st(); ok(await drag(`.sitem[data-hsel="${s0.h}"]`, '#droptray [data-hsel="slot:helmet"]', 'standdrag') && (await st()).on.includes('helmet'), 'stand: hold and drag equips');
  s0 = await st(); ok(await drag(`.sitem[data-hsel="${s0.a}"]`, '#droptray .sellbox') && (await st()).n === s0.n - 1 && (await st()).gold > s0.gold && !(await st()).a, 'stand: drop one on Sell it, and it\'s sold');
  const tops = () => p.evaluate(() => ['.sgrid', '.doll'].map(q => Math.round(document.querySelector(q).getBoundingClientRect().top + document.querySelector('#modal .card').scrollTop)).join());
  await p.evaluate(() => { document.querySelector('#modal .card').scrollTop = 0; }); await wait(100); s0 = await st(); const t0 = await tops(); ok(/Sell all 25 unequipped/.test(await p.innerText('#standsell')), 'stand: ' + await p.innerText('#standsell')); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/standsell.png` });
  const k = await mid('#standsell'); await p.touchscreen.tap(k.x, k.y); await p.touchscreen.tap(k.x, k.y); await wait(200); ok((await st()).n === 25 && !!await p.$('#standyes'), 'stand: a double tap only asks'); ok(/^Careful: \d+ might beat what you've got on, and \d+ (is|are) unique\.$/.test(await p.innerText('.standline')), 'stand: ' + await p.innerText('.standline')); ok(await tops() === t0, `and nothing moves: ${t0} then ${await tops()}`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/standsure.png` });
  await p.tap('#sellcancel'); await wait(150); ok((await st()).n === 25 && !!await p.$('#standsell'), 'stand: Cancel sells nothing');
  await p.tap('#standsell'); await wait(450); await p.tap('#standyes'); await wait(200); const s1 = await st(); ok(s1.n === 0 && s1.gold === s0.gold + s0.worth && s1.on.includes('helmet') && s1.on.includes('ring2'), `stand: yes sells the lot for ${s0.worth}g and keeps what's equipped`);
  ok(await p.evaluate(() => document.getElementById('standsell')?.disabled ?? true), 'stand: nothing left to sell');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
