const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(async () => { const b = await import('./js/buildings.js'); const s = GQ.G.save; s.name = 'Tess';
    s.clears = Object.fromEntries(Object.keys(GQ.G.save.clears || {}).concat(['warren','briarwood','mine','grove','underways','cinderdeep','bastion','fen','spire']).map(k => [k, 1]));
    b.townTrip(s); GQ.showTown(); });
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const t = GQ.G.town, W = t.w, H = t.h, seen = new Uint8Array(W * H), q = [[t.p.x, t.p.y]]; seen[t.p.y * W + t.p.x] = 1;
    const folkAt = new Set(t.folk.map(f => f.y * W + f.x));
    while (q.length) { const [x, y] = q.shift(); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const nx = x + dx, ny = y + dy, i = ny * W + nx; if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[i] || t.block[i] || folkAt.has(i)) continue; seen[i] = 1; q.push([nx, ny]); } }
    const near = (x, y) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (seen[(y + dy) * W + x + dx]) return true; return false; };
    const places = [...new Set(t.place.filter(Boolean))].filter(p => !(p.id === 'dungeons' && t.gate));
    const pl = places.map(p => { let r = false; for (let dy = 0; dy < p.h; dy++) for (let dx = 0; dx < p.w; dx++) r ||= near(p.x + dx, p.y + dy); return [p.id, r]; });
    const fk = t.folk.map(f => [f.name, near(f.x, f.y)]);
    return { bad: pl.filter(x => !x[1]).concat(fk.filter(x => !x[1])), n: places.length, folk: t.folk.length };
  });
  ok(!r.bad.length, `every place (${r.n}) and person (${r.folk}) can be reached: ${JSON.stringify(r.bad)}`);
  await p.screenshot({ path: process.env.S + '/townlay.png' });
  console.log('ERRORS', errs); await b.close();
})();
