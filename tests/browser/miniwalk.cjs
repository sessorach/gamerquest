// Minimap setting "Click to walk": clicking an explored spot walks you there; off by default.
const { chromium } = require('playwright');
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
  const p0 = await p.evaluate(() => ({ ...GQ.G.run.p }));
  await click(); await p.waitForTimeout(800);
  ok(await p.evaluate(p0 => GQ.G.run.p.x === p0.x && GQ.G.run.p.y === p0.y, p0), 'off by default: no walk');
  await p.evaluate(() => { const k = 'gamerquest-settings'; const s = JSON.parse(localStorage.getItem(k) || '{}'); s.miniWalk = 'on'; localStorage.setItem(k, JSON.stringify(s)); });
  await p.evaluate(async () => { const m = await import('./js/save.js'); });
  // the setting is read live from the settings object; flip it there too
  await p.keyboard.press('o'); await p.waitForTimeout(300);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /display/i.test(x.textContent))?.click()); await p.waitForTimeout(200);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim().startsWith('Click to walk'))?.click()); await p.waitForTimeout(200);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await click(); await p.waitForTimeout(6000);
  const moved = await p.evaluate(p0 => { const r = GQ.G.run; return Math.abs(r.p.x - p0.x) + Math.abs(r.p.y - p0.y); }, p0);
  ok(moved > 3, 'on: walked toward the spot, moved ' + moved);
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
