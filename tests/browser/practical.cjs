// The Practical on a phone: the tab in the hall, a lesson, taking a turn back, running out, passing all three, and the certificate at home.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const S = process.env.S || '/tmp', ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
const ways = JSON.parse(fs.readFileSync(path.join(__dirname, '../lib/practical_ways.json')));
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })).newPage();
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save);
  const ev = (f, a) => p.evaluate(f, a), settle = (n = 500) => p.waitForTimeout(n);
  await ev(async () => { const g = await import('./js/game.js'), { D } = await import('./js/data.js'), s = GQ.G.save; Object.assign(s, { clears: { warren: 1 }, quests: { warren: 'done' }, unlocked: ['warrior'], active: ['warrior'], gold: 50 }); s.xp.warrior = g.classXpFor('warrior', 9);
    window.__g = g; window.__D = D; GQ.showTown(''); GQ.openPlace(D.town.places.find(p => p.id === 'hall')); }); await settle();
  await p.tap('[data-htab=practical]'); await settle(200);
  ok('one lesson to start with', await ev(() => document.querySelectorAll('[data-lesson]').length === 1)); ok('and a level for the others', await ev(() => /level 10[\s\S]*level 20/.test(document.querySelector('.card.place').textContent)));
  ok('and the passive', await ev(() => /Passive: Gain 2 mana/.test(document.querySelector('.card.place').textContent)));
  ok('no sideways scroll', await ev(() => { const m = document.querySelector('.card.place'); return m.scrollWidth <= m.clientWidth + 1; })); await p.screenshot({ path: `${S}/practical_tab.png` });
  await ev(() => { GQ.G.save.xp.warrior = __g.classXpFor('warrior', 20); window.__mine = GQ.G.save; });
  await p.tap('[data-lesson="warrior:0"]'); await settle(900);
  ok('in the room', await ev(() => GQ.G.run?.arena?.lesson && GQ.G.save.lent)); const bar = await ev(() => [...document.querySelectorAll('#bar .ab')].map(b => b.textContent.trim()).join('|'));
  ok('holding a button says what it does', await ev(async () => { const q = document.querySelector('#bar [data-ab]'), k = { bubbles: true, pointerType: 'touch', pointerId: 5 }; q.dispatchEvent(new PointerEvent('pointerdown', k)); await new Promise(r => setTimeout(r, 550)); const t = document.getElementById('tip'), on = !t.hidden && t.textContent.length > 40 && /Passive:/.test(t.textContent); document.querySelector('#bar').dispatchEvent(new PointerEvent('pointerup', k)); return on; }));
  ok('only the lesson\'s abilities on the bar', await ev(() => [...document.querySelectorAll('#bar [data-ability], #bar [data-ab]')].length <= __D.practical.classes.warrior.lessons[0].bar.length) && !/Throw Rock|Bandage|Auto/.test(bar), bar);
  ok('no banner over the room', await ev(() => document.getElementById('banner').hidden));
  ok('every kind of ability says its reach', await ev(async () => { const src = await (await fetch('./js/ui.js')).text(), body = src.slice(src.indexOf('function reach(a)')), fn = body.slice(0, body.indexOf('}[a.shape]')); return Object.values(__D.classes).flatMap(c => c.abilities).every(a => new RegExp('\\b' + a.shape + ':').test(fn)); }));
  ok('nothing to take back yet', await ev(() => document.querySelector('[data-undo]').disabled)); await p.screenshot({ path: `${S}/practical_room.png` });
  ok('the card fits', await ev(() => { const c = document.getElementById('actcard').getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth + 1 && c.height > 40; }));
  const at = await ev(() => JSON.stringify([GQ.G.run.p.x, GQ.G.run.p.y, GQ.G.run.hp, GQ.G.run.monsters.map(m => [m.x, m.y, m.hp])]));
  await p.keyboard.press('Space'); await settle(700); ok('a turn', await ev(() => GQ.G.run.arena.turns === 1)); await p.tap('[data-undo]'); await settle();
  ok('and back again', await ev(() => JSON.stringify([GQ.G.run.p.x, GQ.G.run.p.y, GQ.G.run.hp, GQ.G.run.monsters.map(m => [m.x, m.y, m.hp])])) === at && await ev(() => GQ.G.run.arena.turns === 0));
  for (let i = 0; i < 12 && await ev(() => !GQ.G.run.over); i++) { await p.keyboard.press('Space'); await settle(500); } await settle(1200);
  ok('waiting about fails it', await ev(() => /Out of turns|You fell/.test(document.querySelector('.card.end')?.textContent || '') && !__mine.practical?.warrior?.[0])); await p.screenshot({ path: `${S}/practical_failed.png` });
  await p.tap('.card.end [data-undo]'); await settle(); ok('take back a turn from there', await ev(() => !GQ.G.run.over && document.getElementById('modal').hidden));
  await p.tap('#bar [data-restart]'); await settle(700); ok('start again', await ev(() => GQ.G.run.arena.turns === 0));
  for (let n = 0; n < 3; n++) {
    await ev(w => { for (const o of w) { const g = __g, r = GQ.G.run, a = o.id && GQ.G.stats.abilities.find(a => a.id === o.id); o.wait ? g.wait() : o.step ? g.move(...o.step) : g.useAbility(a, o.to != null ? r.monsters[o.to] : o.d); } }, ways[`warrior ${n + 1}`]); await settle(1800);
    ok(`lesson ${n + 1} passed`, await ev(n => /Passed/.test(document.querySelector('.card.end')?.textContent || '') && __mine.practical.warrior[n] === 1, n)); if (n < 2) { await p.tap(`.card.end [data-lesson="warrior:${n + 1}"]`); await settle(900); }
  }
  ok('and Bloodlust with the last', await ev(() => /Bloodlust/.test(document.querySelector('.card.end').textContent) && __mine.qabilities.includes('bloodlust'))); await p.screenshot({ path: `${S}/practical_passed.png` });
  await p.tap('#hallback'); await settle(); ok('back in the hall with your own save', await ev(() => GQ.G.save === __mine && __mine.gold === 50 && !!document.querySelector('[data-htab=practical]')));
  ok('it survives a reload', await ev(() => Object.keys(localStorage).some(k => /"practical":\{"warrior":\[1,1,1\]/.test(localStorage[k]))));
  ok('a certificate at home', await ev(async () => { const { makeRoom } = await import('./js/rooms.js'); return JSON.stringify(makeRoom('home', GQ.G.save, null).objs.map(o => o.name)).includes('Certificate'); }));
  await b.close(); console.log('ERRORS', JSON.stringify(errs));
})();
