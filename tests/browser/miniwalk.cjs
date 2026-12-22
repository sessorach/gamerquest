// Clicking an explored spot on the minimap walks you there, unless the Minimap setting is Just a map. Settings from before it was the default change over once.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.name = 'T'; s.minimap = true; GQ.enterDungeon('warren'); GQ.G.onEnd = () => {}; });
  await p.waitForTimeout(1500);
  // a far, explored, walkable tile: mark the whole floor seen and pick the farthest floor tile
  const tgt = await p.evaluate(() => { const r = GQ.G.run, m = r.map; r.monsters.length = 0; r.seen.fill(1); let best = null;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.t[y * m.w + x] === m.t[r.p.y * m.w + r.p.x]) { const d = Math.abs(x - r.p.x) + Math.abs(y - r.p.y); if (!best || d > best.d) best = { x, y, d }; }
    GQ.drawTown && 0; return best; });
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  const click = async () => { const box = await p.$eval('#mini', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; });
    const c = box.w / (await p.evaluate(() => GQ.G.run.map.w)); await p.mouse.click(box.x + (tgt.x + 0.5) * c, box.y + (tgt.y + 0.5) * c); };
  const at = () => p.evaluate(() => ({ ...GQ.G.run.p })), dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const pick = async name => { await p.keyboard.press('o'); await p.waitForTimeout(300); await p.evaluate(() => [...document.querySelectorAll('#modal button')].find(x => /display/i.test(x.textContent))?.click()); await p.waitForTimeout(200);
    const had = await p.evaluate(n => { const b = [...document.querySelectorAll('#modal button')].find(x => x.textContent.trim().startsWith(n)); b?.click(); return !!b; }, name); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(300); return had; };
  const p0 = await at(); ok(await pick('Just a map'), 'the menu has Just a map'); await click(); await p.waitForTimeout(800);
  ok(dist(await at(), p0) === 0, 'Just a map: no walk');
  ok(await pick('Walk there'), 'and Walk there'); await click(); await p.waitForTimeout(6000); const p1 = await at();
  ok(dist(p1, p0) > 3, 'Walk there: walked toward the spot, moved ' + dist(p1, p0));
  // What's stored: 'off' from before the change is only the old default; after it, it's a choice.
  const load = o => p.evaluate(async o => { localStorage.setItem('gamerquest-settings', o ? JSON.stringify(o) : '{}'); const m = await import('./js/save.js'), s = m.loadSettings(); m.writeSettings(s); return [s.miniWalk, m.loadSettings().miniWalk, s.auto].join(); }, o);
  ok(await load(null) === 'on,on,on', 'a new player walks from the minimap'); ok(await load({ miniWalk: 'off', auto: 'idle' }) === 'on,on,idle', 'older settings change over, and the rest stay'); ok(await load({ miniWalk: 'off', miniWalkOn: 1, auto: 'on' }) === 'off,off,on', 'turned off since then, it stays off');
  // A finger on a phone, on a fresh game with nothing set.
  { const c = await b.newContext({ ...devices['iPhone 13'] }), q = await c.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.goto('http://localhost:8123/'); await q.waitForSelector('#title [data-new]'); await q.evaluate(() => document.querySelector('#title [data-new]').click()); await q.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
    await q.evaluate(() => GQ.enterDungeon('warren')); await q.waitForTimeout(1500);
    const t = await q.evaluate(() => { const r = GQ.G.run, m = r.map; r.monsters.length = 0; r.seen.fill(1); let best = null; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.t[y * m.w + x] === m.t[r.p.y * m.w + r.p.x]) { const d = Math.abs(x - r.p.x) + Math.abs(y - r.p.y); if (!best || d > best.d) best = { x, y, d }; }
      const e = document.getElementById('mini').getBoundingClientRect(), k = e.width / m.w; return { px: e.left + (best.x + 0.5) * k, py: e.top + (best.y + 0.5) * k, from: { ...r.p } }; });
    await q.touchscreen.tap(t.px, t.py); await q.waitForTimeout(3000); const now = await q.evaluate(() => ({ ...GQ.G.run.p })); ok(dist(now, t.from) > 3, 'a tap on a phone walks too, moved ' + dist(now, t.from)); await c.close(); }
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
