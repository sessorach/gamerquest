// A workshop that runs dry during a run is named on the results card, and build mode says which of Tobin's jobs opens more.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]', { timeout: 15000 });
  await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town, null, { timeout: 15000 });
  await p.evaluate(() => { const s = GQ.G.save; Object.assign(s, { clears: { warren: 4, briarwood: 3, mine: 2 }, upgrades: ['workshop', 'board', 'auto', 'forge'], gold: 5000, supplies: { timber: 40, scrap: 20, ore: 9 } });
    s.buildings = [{ uid: 1, id: 'sawmill', x: 5, y: 20, dir: 1, in: { timber: 4 }, out: {}, prog: 0 }, { uid: 2, id: 'smelter', x: 7, y: 20, dir: 1, in: {}, out: {}, prog: 0 }]; });
  const run = async (ends = 'victory') => { await p.evaluate(async k => { const { endRun } = await import('./js/game.js'); GQ.enterDungeon('warren'); await new Promise(r => setTimeout(r, 900)); const r = GQ.G.run; r.floor = r.dungeon.floors.length - 1; endRun(k); }, ends);
    await p.waitForSelector('#home', { timeout: 6000 }); await p.waitForTimeout(200); return p.evaluate(() => document.getElementById('stoppednote')?.innerText || ''); };
  const back = async () => { await p.click('#home'); await p.waitForFunction(() => GQ.G.town && document.getElementById('modal').hidden); };
  let t = await run(); ok(t === 'Your workshops need you: Sawmill (out of Timber).', 'the Sawmill ran dry, and the Smelter was empty already: ' + t); if (process.env.S) await p.screenshot({ path: process.env.S + '/stopped.png' }); await back();
  t = await run(); ok(t === '', 'said once, not after every run: ' + t); await back();
  // Build mode: what the hoe would open, from the workshop, and gone once you have it.
  const tab = async n => { await p.evaluate(async () => { GQ.showTown(); }); await p.keyboard.press('b'); await p.waitForSelector('[data-bldtab]'); await p.evaluate(x => document.querySelector(`[data-bldtab="${x}"]`).click(), n); return p.evaluate(() => [...document.querySelectorAll('.bldmore')].map(x => x.innerText.replace(/\s+/g, ' ')).join(' / ')); };
  const move = await p.evaluate(async () => { const r = await fetch('js/ui.js').then(x => x.text()); return r.match(/BLD_GROUPS = \{[^}]*?(\w+): 'Moving and storage'/)?.[1]; });
  t = await tab(move); ok(/Shipping Bin.* after Farm tools from Tobin's workshop \(Around town tab\): 4 Timber, 3 Scrap, 60 gold/.test(t) && /\+\d+ more later/.test(t), t); await p.keyboard.press('b');
  await p.evaluate(() => GQ.G.save.upgrades.push('hoe')); t = await tab(move); ok(!/Farm tools/.test(t) && /\+\d+ more later/.test(t), 'with the hoe: ' + t); await p.keyboard.press('b');
  // A workshop you've walled in still opens when you tap it, and from build mode.
  const click = async (x, y) => { const at = await p.evaluate(([x, y]) => { const r = document.getElementById('cv').getBoundingClientRect(), v = GQ.view; return { x: r.left + (x + 0.5) * v.ts - v.ox, y: r.top + (y + 0.5) * v.ts - v.oy }; }, [x, y]); await p.mouse.click(at.x, at.y); await p.waitForTimeout(400); };
  const mill = await p.evaluate(() => { const s = GQ.G.save, t0 = GQ.G.town, g = (x, y) => t0.rows[y]?.[x] === '.'; for (let y = 17; y < t0.h - 1; y++) for (let x = 2; x < t0.w - 2; x++) if ([-1, 0, 1].every(i => [-1, 0, 1].every(j => g(x + i, y + j)))) { let uid = 9; s.buildings = [{ uid: 8, id: 'sawmill', x, y, dir: 1, in: {}, out: {}, prog: 0 }]; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (i || j) s.buildings.push({ uid: uid++, id: 'lantern', x: x + i, y: y + j }); GQ.showTown(); GQ.G.town.p = { x, y: y - 2 }; GQ.drawTown(); return { x, y }; } });
  await click(mill.x, mill.y); ok(/^Sawmill/.test(await p.innerText('#modal')), 'a walled-in Sawmill opens from outside'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.keyboard.press('b'); await p.waitForTimeout(300); await click(mill.x, mill.y); if (process.env.S) await p.screenshot({ path: process.env.S + '/walled.png' }); await p.click('[data-bldopen]'); await p.waitForTimeout(200); ok(/^Sawmill/.test(await p.innerText('#modal')) && !await p.evaluate(() => GQ.G.town.build), 'and with Open in build mode'); await p.keyboard.press('Escape');
  // Build a ring round yourself and leave build mode: you climb out.
  await p.waitForTimeout(200); await p.evaluate(({ x, y }) => { const s = GQ.G.save; s.buildings = s.buildings.filter(b => b.uid !== 8); GQ.showTown(); GQ.G.town.p = { x, y }; GQ.drawTown(); }, mill); await p.waitForTimeout(300);
  await p.keyboard.press('b'); await p.waitForTimeout(150); const on = await p.evaluate(() => !!GQ.G.town.build); await p.keyboard.press('b'); await p.waitForTimeout(150);
  const out = await p.evaluate(async () => { const t = GQ.G.town, { wayOut } = await import('./js/buildings.js'); return { build: !!t.build, p: t.p, stuck: wayOut(GQ.G.save, t.p.x, t.p.y), msg: t.msg }; });
  ok(on && !out.build && !out.stuck && (out.p.x !== mill.x || out.p.y !== mill.y) && /climbed out/.test(out.msg), `built in, you climb out: ${out.msg}`);
  // What you drank, by name.
  await p.evaluate(async () => { const { endRun } = await import('./js/game.js'); GQ.enterDungeon('warren'); await new Promise(r => setTimeout(r, 900)); const r = GQ.G.run; r.potionsUsed = 6; r.manaPotions = 5; r.catches = [{ id: 'wisppike', lb: 9 }, { id: 'boggar', lb: 5 }]; endRun('victory'); }); await p.waitForSelector('#home'); t = await p.innerText('.endbody'); ok(/Never got hit · 1 Health Potion and 5 Mana Potions used/.test(t), t.split('\n').find(x => /used/.test(x))); ok(/2 catches from the water \(1 for your creel\)/.test(t), 'and what you caught'); await back();
  // One of something is one of it.
  t = await p.evaluate(async () => { const { listText } = await import('./js/factory.js'), { supplyName } = await import('./js/buildings.js'), { thingsText } = await import('./js/mayor.js'), { D } = await import('./js/data.js');
    return [listText({ ingots: 1, planks: 2 }), thingsText({ tools: 1, gold: 1 }), ...Object.keys(D.buildings.supplies).map(k => supplyName(k, 1))]; });
  ok(t[0] === '1 Ingot, 2 Planks' && t[1] === '1 Tool, 1 gold', t[0] + ' and ' + t[1]); ok(['Lens', 'Stormglass', 'Thornberry', 'Pie', 'Cold Store', 'Restored Relic', 'Cave Crab'].every(x => t.includes(x)), t.slice(2).join(', '));
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
