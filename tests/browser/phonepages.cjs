// On a phone, no page in town prints something over its title, runs off the side, or is taller than the screen.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (x, m) => { if (!x) bad++; console.log(x ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/?unlockall'); await p.waitForSelector('#title [data-new]'); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  await p.addStyleTag({ content: '#modal { bottom: 110px !important; }' }); // the browser's toolbar
  // Not every place has a page: some are walked into, and some are only there to look at.
  const ids = await p.evaluate(async () => { const { D } = await import('./js/data.js'), { makeItem } = await import('./js/gear.js'), s = GQ.G.save; s.gold = 123456; s.clears = { warren: 1, briarwood: 1, mine: 1 }; for (let i = 0; i < 30; i++) s.stash.push(makeItem(5, 'magic', 0)); return D.town.places.map(x => x.id); });
  const look = () => p.evaluate(() => { const m = document.getElementById('modal'), h = m.querySelector('.place-head'), k = m.querySelector('.card'); if (m.hidden || !h) return null; const t = h.querySelector('h2'), g = document.createRange(); g.selectNodeContents(t); const a = g.getBoundingClientRect(), f = k.getBoundingClientRect(), o = m.getBoundingClientRect();
    const over = [...h.children].filter(e => e !== t && e.offsetWidth).filter(e => { const r = e.getBoundingClientRect(); return r.left < a.right - 1 && r.right > a.left + 1 && r.top < a.bottom - 6 && r.bottom > a.top + 6; }).map(e => e.id || e.className); return { over, wide: k.scrollWidth - k.clientWidth, tall: Math.max(0, Math.round(f.bottom - o.bottom)) }; });
  const close = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(50); }; let seen = 0;
  const check = async (name, r) => { if (!r) return; seen++; ok(!r.over.length && r.wide <= 1 && !r.tall, `${name} fits${r.over.length || r.wide > 1 || r.tall ? ' ' + JSON.stringify(r) : ''}`); };
  for (const id of ids) { const up = await p.evaluate(async id => { const { D } = await import('./js/data.js'); try { GQ.openPlace(D.town.places.find(x => x.id === id)); return true; } catch (e) { document.getElementById('modal').hidden = true; return false; } }, id); await p.waitForTimeout(80); if (up) await check(id, await look()); await close(); }
  for (const k of ['gear', 'bucket', 'look', 'sets', 'saved', 'shelf', 'fish']) { await p.evaluate(k => GQ.openCottage(k), k); await p.waitForTimeout(80); await check('cottage: ' + k, await look()); await close(); }
  ok(seen >= 15, `${seen} pages looked at`); ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
