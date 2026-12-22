// The Captain's stamp: bought from Tobin, it adds Hand in all to the job board. SHOTS=<dir> saves pictures.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  const shot = n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  const open = async id => { await p.evaluate(async id => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === id)); }, id); await p.waitForTimeout(150); };
  const st = () => p.evaluate(() => { const s = GQ.G.save, m = document.getElementById('modal'), a = m.querySelector('[data-handall]'); return { gold: s.gold, xp: s.totalXp, claims: s.claims.length, quest: s.quests.captain, all: a && !a.disabled ? a.innerText : a ? `(${a.innerText})` : '', text: m.innerText,
    ys: [...m.querySelectorAll('.hgrid .quest, .board h3')].map(x => Math.round(x.getBoundingClientRect().top)).join() }; });
  const jobs = n => p.evaluate(n => { GQ.G.save.claims = Array.from({ length: n }, (_, i) => ({ uid: 'j' + i, name: `Job number ${i + 1}`, reward: { xp: 100, gold: 20 }, dungeon: 'briarwood' })); }, n);
  await p.evaluate(() => { const s = GQ.G.save; Object.assign(s.quests, { warren: 'done', workshop: 'done', jobboard: 'done', captain: 'ready' }); s.clears = { warren: 3, briarwood: 2, mine: 1 }; s.upgrades = ['workshop', 'board', 'auto', 'forge']; s.gold = 500; s.supplies = { ore: 8 }; GQ.showTown(); });
  // Without it: one click each, and a pointer to Tobin once there's a pile.
  await jobs(4); await open('board'); let a = await st(); ok(!a.all && !/stamp/.test(a.text), 'four jobs: no button, no hint'); await p.keyboard.press('Escape');
  await jobs(23); await open('board'); a = await st(); ok(!a.all && /Tobin can make you a stamp/.test(a.text), 'a pile of jobs points you to Tobin'); await shot('stamphint'); await p.keyboard.press('Escape');
  // Buying it.
  await open('carpenter'); await p.evaluate(() => [...document.querySelectorAll('[data-ctab]')].find(x => x.dataset.ctab === 'town').click()); await p.waitForTimeout(100); await shot('stampbuy');
  await p.evaluate(() => document.querySelector('[data-upbuy="stamp"]').click()); await p.waitForTimeout(150); ok(await p.evaluate(() => GQ.G.save.upgrades.includes('stamp') && GQ.G.save.gold === 0 && !GQ.G.save.supplies.ore), 'Tobin makes one for 500 gold and 8 Ore'); await p.keyboard.press('Escape');
  // Using it.
  await open('board'); a = await st(); ok(a.all === 'Hand in all (23)', a.all || 'no button'); await shot('stampall');
  await p.click('[data-handall]'); await p.waitForTimeout(150); const z = await st(); await shot('stampdone');
  ok(z.claims === 0 && z.gold - a.gold === 460 && z.xp - a.xp >= 2300, `every job paid: ${z.gold - a.gold} gold, ${z.xp - a.xp} XP`); ok(/23 jobs stamped DONE\. That's 460 gold and 2,300 XP\./.test(z.text), 'and it says so once');
  ok(z.all === '(All stamped)' && z.ys === a.ys, 'nothing on the board moves' + (z.ys === a.ys ? '' : `\n${a.ys}\n${z.ys}`)); ok(z.quest === 'ready' && await p.evaluate(() => !!document.querySelector('[data-handin="q:captain"]')), 'a quest still gets its own click');
  await p.click('[data-handin="q:captain"]'); await p.waitForTimeout(100); ok((await st()).quest === 'done', 'which works');
  await p.reload(); await p.waitForSelector('#title [data-play]'); ok(await p.evaluate(() => Object.values(localStorage).some(v => /"stamp"/.test(v) && /"claims":\[\]/.test(v))), 'and it is all saved');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
