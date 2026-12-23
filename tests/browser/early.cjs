const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  // Reload and press Play, and wait for the town itself: a fixed wait isn't enough on a busy machine.
  const back = async () => { await p.reload(); await p.waitForSelector('#title [data-play]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-play]').click()); await p.waitForFunction(() => GQ.G.town?.folk, null, { timeout: 15000 }); await p.waitForTimeout(300); };
  const setQ = async (q, clears, unlocked) => { await p.evaluate(async ([q, clears, unlocked]) => { const sv = await import('./js/save.js'); const s = GQ.G.save;
    s.name = 'T'; s.quests = q; s.clears = clears; s.unlocked = unlocked; s.active = unlocked.slice(0, 3); sv.writeSave(s); }, [q, clears, unlocked]);
    await back(); };
  const fight = (dun, boss) => p.evaluate(async ([dun, boss]) => { const g = await import('./js/game.js'); GQ.enterDungeon(dun); const r = GQ.G.run;
    const def = g.monsterAt(boss, 10); const m = { id: boss, def, x: r.p.x + 1, y: r.p.y, hp: 1, awake: true, stun: 0, summoned: false, pack: 0 }; r.monsters = [m];
    r.vis = new Uint8Array(r.map.w * r.map.h).fill(1);
    for (let i = 0; i < 8 && r.monsters.includes(m); i++) { m.hp = 1; g.move(1, 0); }
    const dropped = r.items.find(i => i.quest); if (dropped) { r.p.x = dropped.x - 1; r.p.y = dropped.y; g.move(1, 0); }
    const out = { dropped: !!dropped, picked: !!Object.keys(r.qitems).length, q: JSON.stringify(GQ.G.save.quests), log: r.log.slice(-4).map(l => l.msg) };
    g.endRun('victory'); return out; }, [dun, boss]);
  const mark = name => p.evaluate(async name => { const t = await import('./js/town.js'); const f = GQ.G.town.folk.find(f => f.name === name); return f ? t.folkMark(f, GQ.G.save) : 'absent'; }, name);
  const talk = name => p.evaluate(name => { const T = GQ.G.town, f = T.folk.find(f => f.name === name); T.p = { x: f.x + 1, y: f.y };
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true })); }, name);
  const reHome = async () => { await p.evaluate(async () => { const sv = await import('./js/save.js'); sv.writeSave(GQ.G.save); }); await back(); };

  // 1. Briarwood cleared without ever meeting the Scholar
  await setQ({ warren: 'done', captain: 'active' }, { warren: 1 }, ['warrior']);
  console.log('scholar before:', await mark('Wandering Scholar'));
  console.log('captain fight:', JSON.stringify(await fight('briarwood', 'captain')));
  await reHome();
  console.log('scholar after:', await mark('Wandering Scholar'), '| state', await p.evaluate(() => GQ.G.save.quests.scholar));
  await talk('Wandering Scholar'); await p.waitForTimeout(500);
  console.log('mage unlocked:', await p.evaluate(() => GQ.G.save.unlocked.join(',')));

  // 2. Greyvein cleared without taking the Pilgrim's quest
  await setQ({ warren: 'done', captain: 'done', scholar: 'done' }, { warren: 1, briarwood: 1 }, ['warrior', 'mage']);
  console.log('pilgrim before:', await mark('Pilgrim'));
  console.log('abbot fight:', JSON.stringify(await fight('mine', 'abbot')));
  await reHome();
  console.log('pilgrim after:', await mark('Pilgrim'), '| state', await p.evaluate(() => GQ.G.save.quests.pilgrim));
  await talk('Pilgrim'); await p.waitForTimeout(500);
  console.log('priest unlocked:', await p.evaluate(() => GQ.G.save.unlocked.join(',')), '| say', (await p.evaluate(() => GQ.G.town.say?.text || '')).slice(0, 60));

  // 3. Already handed in: the boss does nothing extra
  await setQ({ warren: 'done', captain: 'done', scholar: 'done', pilgrim: 'done' }, { warren: 1, briarwood: 1 }, ['warrior', 'mage', 'priest']);
  console.log('abbot again:', JSON.stringify(await fight('mine', 'abbot')));
  await setQ({ warren: 'done', captain: 'active', scholar: 'done' }, { warren: 1 }, ['warrior', 'mage']);
  console.log('captain again:', JSON.stringify(await fight('briarwood', 'captain')));
  console.log('ERRORS', errs); await b.close();
})();
