// Every save kept from Biscuit's games still opens in today's game: town, menus and a dungeon, with nothing lost and no errors.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const top = path.join(__dirname, '../../tools/petgamer/playthroughs'), files = fs.readdirSync(top).flatMap(n => { const d = path.join(top, n, 'saves'); return fs.existsSync(d) ? fs.readdirSync(d).sort().map(f => path.join(d, f)) : []; });
  const b = await chromium.launch(); let bad = 0; const all = [], ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  ok(files.length >= 20, `${files.length} saves to open`);
  const queue = [...files], one = async () => { for (let f; (f = queue.shift());) {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 860 } }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    const store = JSON.parse(fs.readFileSync(f, 'utf8')), was = JSON.parse(store['gamerquest-slot-1']), name = path.relative(top, f);
    await p.goto('http://localhost:8123/'); await p.evaluate(o => { localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]); }, store); await p.reload();
    await p.waitForSelector('#title [data-play]'); await p.evaluate(() => document.querySelector('#title [data-play]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town, null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300); const far = Object.keys(was.clears).at(-1);
    const now = await p.evaluate(async far => { const s = GQ.G.save; if (!s) return null; const g = await import('./js/game.js'), o = { gold: s.gold, xp: s.totalXp, trips: s.trips, active: s.active, bld: (s.buildings || []).length, ups: s.upgrades.length, stash: s.stash.length };
      GQ.enterDungeon(far); const r = GQ.G.run; o.in = r?.dungeonId === far && r.hp > 0; for (let i = 0; i < 5 && r && !r.over; i++) g.wait(); return o; }, far);
    await p.waitForTimeout(200);
    const same = now && now.gold >= was.gold && now.xp === was.totalXp && now.trips === was.trips && now.active.join() === was.active.join() && now.bld === (was.buildings || []).length && now.ups >= was.upgrades.length && now.stash === was.stash.length;
    ok(same && now.in && !errs.length, `${name}: ${now ? `${now.trips} runs, ${now.gold} gold, ${now.stash} in the stash, then into ${far}` : "didn't open"}${errs.length ? ' ' + errs[0] : ''}`); all.push(...errs); await ctx.close(); } };
  await Promise.all([one(), one(), one()]);
  console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(all)); await b.close();
})();
