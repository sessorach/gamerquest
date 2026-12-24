// What the Rogue and the Esotericist say on screen: the Auto list (one row per ability on a phone, and a line on
// how it plays each of them), the Recent chip, and the mana you'd get back next to the costs on the bar.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = []; let bad = 0; const ok = (x, m) => { if (!x) bad++; console.log(x ? 'ok' : 'FAIL', m); };
  for (const [name, opt] of [['desktop', { viewport: { width: 1300, height: 900 } }], ['phone', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(opt), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/?unlockall'); await p.waitForSelector('#title [data-new]'); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
    const run = async classes => { await p.evaluate(async classes => { const g = await import('./js/game.js'), s = GQ.G.save; s.tutorial = false; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest', 'rogue', 'esotericist']; s.active = classes;
      for (const k of classes) s.xp[k] = g.classXpFor(k, 60); s.totalXp = g.xpFor(60); s.upgrades = [...new Set([...(s.upgrades || []), 'auto', 'autoab', 'autocond', 'idle'])];
      GQ.G.stats = g.computeStats(s); s.bar = GQ.G.stats.abilities.filter(a => !a.locked && a.cls !== 'adventurer').slice(0, 5).map(a => a.id); s.autoAbilities = [...s.bar]; GQ.enterDungeon('mine'); }, classes); await p.waitForTimeout(250); };
    const list = async () => { await p.keyboard.press('o'); await p.waitForSelector('#tabauto'); await p.evaluate(() => document.getElementById('tabauto').click()); await p.waitForSelector('#openautoabs'); await p.evaluate(() => document.getElementById('openautoabs').click()); await p.waitForSelector('.settings .abrow');
      const r = await p.evaluate(() => ({ text: document.querySelector('#modal .card').innerText, rows: [...document.querySelectorAll('.settings .abrow')].map(x => { const kids = [...x.children].map(e => e.getBoundingClientRect()).filter(q => q.width); return { h: Math.round(x.getBoundingClientRect().height), line: kids.every((q, i) => !i || q.left >= kids[i - 1].right - 1), wide: x.scrollWidth - x.clientWidth }; }) }));
      await p.keyboard.press('Escape'); await p.waitForTimeout(80); await p.evaluate(() => { document.getElementById('modal').hidden = true; }); return r; };
    await run(['rogue', 'esotericist', 'mage']); const both = await list();
    ok(both.rows.length > 5 && both.rows.every(r => r.line && r.h < 70 && r.wide <= 1), `${name}: every ability in the Auto list is on one row (tallest ${Math.max(...both.rows.map(r => r.h))}px)`);
    ok(/With a Rogue, it finishes off/.test(both.text) && /With an Esotericist, it goes for/.test(both.text), `${name}: it says how it plays a Rogue and an Esotericist`);
    const chip = await p.evaluate(() => { const r = GQ.G.run, ids = GQ.G.save.bar.slice(0, 3); r.recent = [...ids]; return ids.map(id => GQ.G.stats.abilities.find(a => a.id === id).name); });
    await p.keyboard.press(' '); await p.waitForTimeout(150); const seen = await p.evaluate(() => ({ chip: document.querySelector('.status.mind')?.textContent || '', stale: document.querySelectorAll('#bar .ab.stale').length, marked: document.querySelectorAll('#bar .ab.stale .fresh:not(.off)').length, fresh: [...document.querySelectorAll('#bar .fresh:not(.off)')].map(e => e.textContent).join(), want: GQ.G.stats.abilities.filter(a => GQ.G.save.bar.slice(3).includes(a.id) && a.mana > 0).length }));
    ok(seen.chip === `Recent: ${chip.join(', ')}` && seen.stale === 3 && !seen.marked && seen.fresh.split(',').filter(Boolean).length === seen.want && /\+\d/.test(seen.fresh), `${name}: ${seen.chip}, and ${seen.fresh} on the ones you haven't used lately`);
    await p.evaluate(() => { GQ.G.run = null; }); await run(['warrior', 'mage', 'priest']); const none = await list();
    ok(!/With a Rogue|With an Esotericist/.test(none.text), `${name}: and nothing about either without them`); await c.close(); }
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
