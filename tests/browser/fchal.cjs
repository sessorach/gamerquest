const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  const out = {};
  // Node-level checks of every challenge type.
  out.types = await p.evaluate(async () => {
    const F = await import('./js/fishing.js'), { D } = await import('./js/data.js'), s = GQ.G.save;
    s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1 }; s.upgrades = ['workshop', 'rod', 'tavern']; s.supplies = { pepper: 20 };
    const res = {}, seen = new Set();
    for (let i = 0; i < 200; i++) { delete F.fishOf(s).challenge; seen.add(F.challenge(s).type); }
    res.seen = [...seen].sort();
    // count: feed catches of the right fish
    const set = c => { F.fishOf(s).challenge = { ...c, have: 0, until: 99, tokens: 1, gold: 60, fish: 5 }; };
    const rec = o => F.record(s, { c: D.fishing.catches[o.id], lb: 2, ...o });
    set({ type: 'count', need: 2, fish_id: 'perch' }); rec({ id: 'roach' }); rec({ id: 'perch', spot: 'grove' }); rec({ id: 'perch', spot: null }); rec({ id: 'perch', spot: null });
    res.count = F.fishOf(s).challenge.done === true && F.fishOf(s).challenge.have === 2;
    set({ type: 'heavy', need: 1, fish_id: 'carp', over: 9 }); rec({ id: 'carp', lb: 5 }); const h1 = F.fishOf(s).challenge.done; rec({ id: 'carp', lb: 10 });
    res.heavy = !h1 && F.fishOf(s).challenge.done === true;
    set({ type: 'spot', need: 2, spot: 'sewer' }); rec({ id: 'gutterpike', spot: 'grove' }); rec({ id: 'gutterpike', spot: 'sewer', double: true });
    res.spotDouble = F.fishOf(s).challenge.done === true;
    set({ type: 'junk', need: 1 }); rec({ id: 'boot' }); res.junk = F.fishOf(s).challenge.done === true;
    set({ type: 'bait', need: 1 }); rec({ id: 'perch', bait: 'worms' }); const b1 = F.fishOf(s).challenge.done; rec({ id: 'perch', bait: 'pepper' }); res.bait = !b1 && F.fishOf(s).challenge.done;
    set({ type: 'strike', need: 1 }); rec({ id: 'perch', strike: true, spot: 'fen' }); const s1 = F.fishOf(s).challenge.done; rec({ id: 'perch', strike: true }); res.strike = !s1 && F.fishOf(s).challenge.done;
    set({ type: 'rare', need: 1 }); rec({ id: 'goldcarp' }); res.rare = F.fishOf(s).challenge.done;
    text: res.texts = D.fishing.challenge.types.map(t => F.challengeText({ type: t.type, need: 3, fish_id: 'perch', over: 1.2, spot: 'fen' }));
    // rotation if left alone
    delete F.fishOf(s).challenge; s.trips = 0; const c0 = F.challenge(s); s.trips = 3; const c1 = F.challenge(s); res.rotates = c0 !== c1;
    // a done challenge doesn't rotate away
    c1.done = true; s.trips = 50; res.keepsDone = F.challenge(s) === c1;
    return res;
  });
  // UI: walk into the Fisher, claim, buy.
  await p.evaluate(async () => { const F = await import('./js/fishing.js'), s = GQ.G.save; s.gold = 0; s.quests = { warren: 'done', workshop: 'done' };
    F.fishOf(s).total = 40; F.fishOf(s).got = ['stool', 'bait', 'wall'];
    F.fishOf(s).challenge = { type: 'count', fish_id: 'perch', need: 3, have: 3, done: true, until: 99, tokens: 45, gold: 60, fish: 5 };
    GQ.showTown(); const f = GQ.G.town.folk.find(x => x.fisher); GQ.G.town.p = { x: f.x, y: f.y - 1 }; GQ.drawTown(); });
  out.mark = await p.evaluate(() => GQ.G.town.marks.some(m => m.m === '?' && Math.floor(m.x) === GQ.G.town.folk.find(x => x.fisher).x));
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300);
  out.page = await p.evaluate(() => !!document.querySelector('.place.fisher'));
  await p.screenshot({ path: process.env.S + '/fchal_page.png' });
  await p.click('[data-fclaim]'); await p.waitForTimeout(200);
  out.claimed = await p.evaluate(() => ({ tokens: GQ.G.save.fish.tokens, gold: GQ.G.save.gold, fish: GQ.G.save.supplies.fish, next: GQ.G.save.fish.challenge.done, done: GQ.G.save.fish.challenges }));
  for (const id of ['crate', 'baitbox', 'float', 'plaque', 'plaque', 'plaque', 'lure']) { await p.click(`[data-ftoken="${id}"]`); await p.waitForTimeout(120); }
  out.bought = await p.evaluate(async () => { const F = await import('./js/fishing.js'), s = GQ.G.save, f = F.fishOf(s);
    return { tokens: f.tokens, luck: f.luck, plaques: f.plaques, slots: F.wallSlots(s), ring: s.stash.some(i => i.unique === 'luckylure' || /Lucky Lure/.test(i.name)), lureGone: !document.querySelector('[data-ftoken="lure"]'), plaqueOff: document.querySelector('[data-ftoken="plaque"]')?.disabled, fish: s.supplies.fish }; });
  await p.screenshot({ path: process.env.S + '/fchal_shop.png' });
  // lucky float is used per cast
  out.luck = await p.evaluate(async () => { const F = await import('./js/fishing.js'), s = GQ.G.save; const a = F.fishOf(s).luck; F.roll(s, null); return [a, F.fishOf(s).luck]; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
