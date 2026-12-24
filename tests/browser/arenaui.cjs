// The Showground on a phone: the road out of town, the posters, the boss's card, a mark on the floor, winning, losing and going again.
const { chromium } = require('playwright'); const S = process.env.S || '/tmp', ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })).newPage();
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save);
  const ev = (f, a) => p.evaluate(f, a), settle = () => p.waitForTimeout(500);
  // The road's there from the start, with nothing at the end of it until the Grove's cleared.
  await ev(() => { GQ.G.save.clears = { warren: 1, briarwood: 1 }; GQ.showTown(''); GQ.G.town.p = { x: 1, y: 9 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowLeft'); await settle(); ok('shut at first, with a word about why', await ev(() => !document.querySelector('.card.place') && /ring/.test(GQ.G.town.say?.text || '')), await ev(() => JSON.stringify(GQ.G.town.say)));
  await ev(() => { GQ.G.town.p = { x: 28, y: 11 }; GQ.G.town.say = null; GQ.drawTown(); }); await p.keyboard.press('ArrowRight'); await settle(); ok('the east road has a word too', await ev(() => /ridge/.test(GQ.G.town.say?.text || '')));
  await ev(() => { const s = GQ.G.save; Object.assign(s.clears, { mine: 1, grove: 1 }); s.totalXp = GQ.totalFor ? GQ.totalFor(38) : 4e5; GQ.showTown(''); GQ.G.town.p = { x: 1, y: 9 }; GQ.drawTown(); });
  await p.keyboard.press('ArrowLeft'); await settle();
  ok('the posters', await ev(() => document.querySelectorAll('.poster:not(.shut)').length >= 4)); ok('the newest act is picked', await ev(() => document.querySelector('.poster.on')?.dataset.poster === 'heartrot'));
  const box = () => ev(() => [...document.querySelectorAll('.poster, .actgo button')].map(b => { const r = b.getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round); }).join(' ')); const h1 = await box();
  await p.tap('[data-poster=captain]'); await settle(); ok('picking another one moves none of the buttons', await box() === h1, `${h1} ${await box()}`);
  ok('no sideways scroll', await ev(() => { const m = document.querySelector('.card.place'); return m.scrollWidth <= m.clientWidth + 1; }));
  await p.screenshot({ path: `${S}/arena_posters.png` });
  await p.tap('[data-poster=chief]'); await settle(); await p.tap('.actgo [data-act]'); await settle();
  ok('into the ring', await ev(() => GQ.G.run?.arena?.id === 'chief' && document.getElementById('game').classList.contains('act')));
  ok('the card', await ev(() => { const c = document.getElementById('actcard').getBoundingClientRect(); return c.height > 40 && c.width > 300 && document.querySelector('.bosshp span').textContent.includes('/'); }));
  ok('no potions, no Auto, no bag', await ev(() => !document.querySelector('[data-potion], .autorow, [data-auto]') && document.querySelectorAll('#bar [data-wait], #bar [data-leave]').length === 2));
  ok('the whole ring fits', await ev(() => { const v = GQ.view, g = GQ.G.run.map.ring, c = document.getElementById('cv'); return g.x * v.ts - v.ox >= 0 && (g.x + g.w) * v.ts - v.ox <= c.clientWidth && g.y * v.ts - v.oy >= v.top && (g.y + g.h) * v.ts - v.oy <= c.clientHeight; }));
  await p.keyboard.press('KeyB'); await p.keyboard.press('KeyF'); await settle(); ok('B and F do nothing', await ev(() => document.getElementById('modal').hidden && !GQ.G.run.over));
  // A tap across the ring is one step.
  const was = await ev(() => ({ ...GQ.G.run.p })); await ev(() => { const v = GQ.view, g = GQ.G.run.map.ring, r = document.getElementById('cv').getBoundingClientRect(); window.__tap = [r.left + (g.x + 0.5) * v.ts - v.ox, r.top + (g.y + 0.5) * v.ts - v.oy]; });
  const t = await ev(() => window.__tap); await p.touchscreen.tap(t[0], t[1]); await p.waitForTimeout(700); const now = await ev(() => ({ ...GQ.G.run.p })); ok('a far tap is one step', Math.max(Math.abs(now.x - was.x), Math.abs(now.y - was.y)) === 1, JSON.stringify([was, now]));
  await ev(() => { const r = GQ.G.run, b = r.arena.boss; b.x = 8; b.y = 8; b.n = 9; r.p.x = 8; r.p.y = 9; }); await p.keyboard.press('Space'); await settle(); ok('the swing is marked', await ev(() => GQ.G.run.warn.length === 1)); await p.screenshot({ path: `${S}/arena_mark.png` });
  await ev(() => { GQ.G.run.p.x = 9; GQ.G.run.p.y = 8; }); await p.keyboard.press('Space'); await settle(); ok('and he is off balance', await ev(() => !!GQ.G.run.arena.boss.open && /Off balance/.test(document.getElementById('actcard').textContent)));
  const gold = await ev(() => GQ.G.save.gold); await ev(() => { GQ.G.run.arena.boss.hp = 1; }); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1300);
  ok('you win', await ev(() => /You won/.test(document.querySelector('.card.end')?.textContent || ''))); ok('and get paid', await ev(g => GQ.G.save.gold > g && GQ.G.save.supplies.scrap > 0, gold)); await p.screenshot({ path: `${S}/arena_won.png` });
  await p.tap('[data-again]'); await settle(); ok('go again', await ev(() => GQ.G.run?.arena?.id === 'chief' && !GQ.G.run.over && GQ.G.run.arena.turns === 0));
  await ev(() => { const r = GQ.G.run; r.hp = 1; r.arena.boss.def.damage = [999, 999]; r.p.x = r.arena.boss.x + 1; r.p.y = r.arena.boss.y; }); for (let i = 0; i < 9 && await ev(() => !GQ.G.run.over); i++) { await p.keyboard.press('Space'); await p.waitForTimeout(400); } await p.waitForTimeout(900);
  ok('you lose, and he says why', await ev(() => /You lost/.test(document.querySelector('.card.end')?.textContent || '') && /Ambrose Pike/.test(document.querySelector('.card.end').textContent)));
  await p.tap('#showback'); await settle(); ok('back at the posters, by the road', await ev(() => !!document.querySelector('.card.place.showground') && GQ.G.town.p.x === 1 && GQ.G.town.p.y === 9));
  ok('the purse is empty', await ev(() => /Purse 0%/.test(document.querySelector('[data-poster=chief]').textContent)));
  await p.tap('.actgo [data-act]'); await settle(); await p.tap('[data-leave]'); await settle(); ok('walking out goes back too', await ev(() => !!document.querySelector('.card.place.showground')));
  // Every act starts, plays a few turns and says what's going on without running off its card. The bar can't be tapped while one's animating.
  for (const id of await ev(async () => Object.keys((await import('./js/data.js')).D.arena.acts))) {
    await ev(id => { document.getElementById('modal').hidden = true; GQ.enterAct(id); }, id); let cut = '';
    for (let i = 0; i < 7; i++) { await ev(() => { const r = GQ.G.run; if (r?.arena && !r.over) { r.hp = GQ.G.stats.maxHp; r.arena.boss.n++; } }); await p.keyboard.press('Space'); await p.waitForTimeout(60); cut ||= await ev(() => { const c = document.getElementById('actcard'); return c.scrollHeight > c.clientHeight + 2 ? c.textContent : ''; }); }
    ok(`${id} plays, and its card fits`, !cut && await ev(id => GQ.G.run?.arena?.id === id, id), cut); await ev(() => document.querySelector('[data-leave]')?.click()); await p.waitForTimeout(80);
  }
  // The short versions: their own tab, a dungeon floor with the ringleaders' card over it, and the way back to the same tab.
  await ev(async () => { document.getElementById('modal').hidden = true; GQ.showTown(''); const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(p => p.id === 'showground')); }); await settle();
  await p.tap('[data-showtab=short]'); await settle(); ok('the short versions have a tab', await ev(() => document.querySelectorAll('.poster[data-poster^=s_]:not(.shut)').length === 4 && document.querySelectorAll('ul.edges li').length === 3)); await p.screenshot({ path: `${S}/short_posters.png` });
  const h2 = await box(); await p.tap('[data-poster=s_warren]'); await settle(); ok('picking one moves none of the buttons', await box() === h2); await p.tap('[data-poster=s_mine]'); await settle();
  await p.tap('.actgo [data-act]'); await settle(); ok('in you go', await ev(() => GQ.G.run?.arena?.id === 's_mine' && document.getElementById('game').classList.contains('short') && document.querySelectorAll('.leaders div').length === 3));
  ok('the minimap is there, clear of the card', await ev(() => { const c = document.getElementById('actcard').getBoundingClientRect(), m = document.getElementById('side').getBoundingClientRect(); return m.height > 10 && m.top >= c.bottom; }));
  ok('and the card fits', await ev(() => { const c = document.getElementById('actcard'); return c.scrollHeight <= c.clientHeight + 1; })); await p.screenshot({ path: `${S}/short_floor.png` });
  await ev(() => { const r = GQ.G.run; r.arena.leaders[0].down = true; }); await p.keyboard.press('Space'); await settle(); ok('one crossed off', await ev(() => document.querySelectorAll('.leaders .down').length === 1));
  await ev(async () => { const g = await import('./js/game.js'), r = GQ.G.run; r.arena.leaders.slice(1).forEach(l => { l.m.hp = 1; g.hurt(l.m, 999); }); }); await p.keyboard.press('Space'); await p.waitForTimeout(1300);
  ok('that is a win', await ev(() => /You won/.test(document.querySelector('.card.end')?.textContent || ''))); await p.tap('#showback'); await settle(); ok('back on the same tab', await ev(() => document.querySelector('[data-showtab=short]').classList.contains('on') && /Purse 0%/.test(document.querySelector('[data-poster=s_mine]').textContent)));
  await ev(async () => { document.getElementById('modal').hidden = true; const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(p => p.id === 'hall')); }); await settle(); await ev(() => document.querySelector('[data-htab=last]').click()); await settle();
  ok('the Training hall has it down as your last run', await ev(() => /at the Showground\. You won\./.test(document.getElementById('modal').innerText) && /did the work|Damage/i.test(document.getElementById('modal').innerText)), await ev(() => document.getElementById('modal').innerText.slice(0, 900)));
  // And a dungeon still looks like a dungeon after.
  await ev(() => { document.getElementById('modal').hidden = true; GQ.enterDungeon('warren'); }); await settle(); ok('a dungeon has its panels back', await ev(() => !document.getElementById('game').classList.contains('act') && GQ.view.top === 0 && getComputedStyle(document.getElementById('side')).display !== 'none'));
  console.log('ERRORS', errs.length ? errs : '[]'); await b.close();
})();
