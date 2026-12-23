// What did the work: on the end card after a run, and in the Training hall for the last one.
const { chromium } = require('playwright'); const S = process.env.S || '/tmp', ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, name] of [[390, 760, 'ph'], [1280, 800, 'pc']]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700, reducedMotion: 'reduce' })).newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
    await p.waitForSelector('#title [data-play], #title [data-new]'); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save);
    const ev = (f, a) => p.evaluate(f, a), settle = () => p.waitForTimeout(500), hall = () => ev(async () => { document.getElementById('modal').hidden = true; const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(p => p.id === 'hall')); });
    await ev(() => { const s = GQ.G.save; s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'mage']; s.active = ['warrior', 'mage']; s.totalXp = 4e5; s.xp = { warrior: 2e5, mage: 2e5 }; s.bar = ['payback', 'missile', 'breath', 'warcry', 'throw']; }); await hall(); await settle();
    ok(`${name}: no Last run tab before there's been one`, await ev(() => document.querySelectorAll('[data-htab]').length === 3 && !document.querySelector('[data-htab=last]')));
    await ev(() => GQ.enterDungeon('briarwood')); await settle();
    await ev(async () => { const g = await import('./js/game.js'), r = GQ.G.run; r.did = { damage: { payback: 5400, missile: 3100, attack: 900, Burning: 400, Wolf: 150, Judgment: 50 }, healing: { mend: 820, Stairs: 240, Potions: 120 }, mana: { 'Getting hit': 400, breath: 90 }, stopped: { You: 700, Guard: 1300 }, hurt: { Goblin: 400, 'Dire Wolf': 200, Crow: 90, Rat: 10 }, uses: { payback: 50, missile: 40, breath: 6 } }; g.endRun('escape'); }); await p.waitForSelector('.card.end .tally', { timeout: 8000 });
    const t = await ev(() => document.querySelector('.tally').innerText.replace(/\s+/g, ' ')); ok(`${name}: what did what, and what never got used`, /Damage Payback 54%, Magic Missile 31%, Your weapon 9%, Burning 4%/.test(t) && /Healing Mend 69%/.test(t) && /Mana Getting hit 82%, Catch Breath 18%/.test(t) && /Hits taken by Guard 65%, you 35%/.test(t) && /Hurt most by Goblin 57%, Dire Wolf 29%, Crow 13%(?!,)/.test(t) && /Never used .*Throw Rock/.test(t), t);
    ok(`${name}: it fits`, await ev(() => { const e = document.querySelector('.endbody'); return e.scrollWidth <= e.clientWidth + 1; })); ok(`${name}: Back to town is still in reach`, await ev(() => { const r = document.getElementById('home').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
    await p.screenshot({ path: `${S}/tally_end_${name}.png` }); await p.click('#home'); await settle(); await hall(); await settle(); const top = await ev(() => document.querySelector('[data-htab=classes]').getBoundingClientRect().top); await p.click('[data-htab=last]'); await settle();
    ok(`${name}: the same in the Training hall, with numbers`, await ev(() => document.querySelectorAll('.tallybox').length === 5 && /5,400 · 54%/.test(document.querySelector('.tallies').textContent) && /came home early/.test(document.querySelector('.card.place').textContent)));
    ok(`${name}: the tabs stay put`, await ev(t => Math.abs(document.querySelector('[data-htab=classes]').getBoundingClientRect().top - t) < 1, top)); ok(`${name}: no sideways scroll`, await ev(() => { const m = document.querySelector('.card.place'); return m.scrollWidth <= m.clientWidth + 1; }));
    await p.screenshot({ path: `${S}/tally_hall_${name}.png` });
  }
  console.log('ERRORS', errs.length ? errs : '[]'); await b.close();
})();
