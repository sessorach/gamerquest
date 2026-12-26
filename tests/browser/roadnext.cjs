// Waiting on a road: the Next: line walks you through its workshops, then a Handcart, then the supplies.
const { chromium } = require('playwright');
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 });
  const next = f => p.evaluate(f => { const s = GQ.G.save; new Function('s', f)(s); GQ.showTown(); return document.getElementById('bar').innerText; }, f);
  let t = await next("s.name = 'Tess'; s.quests = { warren: 'done' }; for (const d of ['warren', 'briarwood', 'mine', 'grove', 'underways', 'cinderdeep']) s.clears[d] = 3; s.upgrades = ['workshop', 'forge', 'idle', 'repeat', 'ridge']; s.supplies = {}; s.buildings = [];");
  ok('a new act keeps you company while you save up', /Next: there's a new act at the Showground.*Then Siege ladders from Tobin/.test(t), t); t = await next("s.arena = { tries: Object.fromEntries(['forgemaster', 'marshal', 'miremother', 'warden', 'whitestag', 'keeper'].map(k => [k, 1])), wins: {} };");
  ok('no Sawmill: it asks for one, and what it takes', /You need a Sawmill to make Planks, and that takes 15 Timber and 6 Ore/.test(t), t);
  t = await next("s.buildings = [{ uid: 1, id: 'sawmill', x: 1, y: 18, dir: 1 }]; s.supplies = { ore: 20, scrap: 10 };"); ok('then a Smelter, once you can afford it', /You need a Smelter to make Ingots, and you can afford one/.test(t), t);
  t = await next("s.buildings.push({ uid: 2, id: 'smelter', x: 3, y: 18, dir: 1 });"); ok('then a Toolworks', /You need a Toolworks to make Tools/.test(t), t);
  t = await next("s.buildings.push({ uid: 3, id: 'toolworks', x: 5, y: 18, dir: 1 });"); ok('then the farm tools', /Farm tools from Tobin/.test(t), t);
  t = await next("s.upgrades.push('hoe'); s.supplies = { planks: 12, tools: 4 };"); ok('then a Handcart', /A Handcart next to them loads them.*you can afford one/.test(t), t); t = await next("s.supplies = { planks: 2 };"); ok('or what to save for one', /Save 12 Planks and 4 Tools for it/.test(t), t);
  t = await next("s.buildings.push({ uid: 4, id: 'handcart', x: 4, y: 19 }); s.supplies = { cinderstone: 300 };"); const n = +(t.match(/about (\d+) more Timber, from the Briarwood/) || [])[1]; ok('then the Timber, for all of it', n >= 168 && n <= 190, t);
  t = await next("s.buildings[0].out = { planks: 12 }; s.buildings[0].in = { timber: 12 };"); ok('a full Sawmill comes before more Timber', /Your Sawmill's full, so it's stopped.*build a Storehouse/.test(t), t);
  t = await next("s.buildings[0].out = {}; s.supplies = { cinderstone: 300, timber: 400, ore: 200 };"); ok('with everything in hand, it says to clear some floors', /Clear some floors and it'll get made/.test(t), t);
  t = await next("for (const d of ['bastion', 'fen', 'spire']) s.clears[d] = 1; s.upgrades.push('waybastion', 'wayfen', 'wayspire'); s.buildings.push({ uid: 7, id: 'glassblower', x: 7, y: 18, dir: 1 }); s.supplies = { stormglass: 900, bricks: 45 };"); ok('Herbs come from your plots', /more Herbs, from /.test(t), t);
  t = await next("for (const d of ['bastion', 'fen', 'spire']) delete s.clears[d]; s.upgrades = s.upgrades.filter(u => !/^way/.test(u)); s.buildings.pop(); s.supplies = { cinderstone: 300, timber: 400, ore: 200 };"); t = await next("s.claims = Array(30).fill({ xp: 5, gold: 5, name: 'Job' }); s.upgrades.push('board');"); ok('and odd jobs don\'t push it off the end', /Siege ladders/.test(t), t);
  t = await next("s.upgrades.push('waybastion');"); ok('once it\'s built, it\'s on to the Bastion', /clear The Ashen Bastion/.test(t) || !/Siege ladders/.test(t), t);
  t = await next("s.supplies = {}; s.buildings = ['bakery', 'mill', 'sawmill', 'smelter', 'toolworks', 'handcart', 'storehouse', 'icehouse', 'glassblower', 'fitter'].map((id, i) => ({ uid: 20 + i, id, x: i, y: 18, dir: 1 })); s.buildings.push({ uid: 40, id: 'crabpot', x: 12, y: 18, held: { fish: 12 } }); for (const d of ['bastion', 'fen', 'spire', 'frostfang']) s.clears[d] = 1; s.upgrades.push('wayfen', 'wayspire', 'wayfrostfang', 'hoe'); s.supplies = { rime: 2000, bricks: 500, fittings: 500, ingots: 500, planks: 900 }; s.gold = 1e6; s.claims = []; s.bounties = [];"); ok('Crab Pots that are full say so', /Your Crab Pots are full/.test(t), t);
  t = await next("for (const f of GQ.G.town.folk) for (const q of [].concat(f.gives || [])) s.quests[q] ||= 'done'; s.mayor = { ...s.mayor, queue: Array(30).fill({ id: 'x' }) };"); ok('town business that piles up gets a mention', /the town hall has 30 pieces of town business/.test(t), t);
  console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
