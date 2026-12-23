const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const setQ = async q => { await p.evaluate(async q => { const sv = await import('./js/save.js'); const s = GQ.G.save;
    s.name = 'T'; s.quests = q; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest']; s.active = ['warrior', 'mage', 'priest'];
    sv.writeSave(s); }, q);
    await p.reload(); await p.waitForSelector('#title [data-play]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-play]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town?.folk, null, { timeout: 15000 }); await p.waitForTimeout(900); };
  const warden = () => p.evaluate(async () => { const t = await import('./js/town.js'); const f = GQ.G.town?.folk?.find(f => f.name === 'Grove Warden'); return f ? { x: f.x, y: f.y, mark: t.folkMark(f, GQ.G.save) } : null; });
  await setQ({ warren: 'done', captain: 'done' });
  console.log('before greyvein', JSON.stringify(await warden()));
  await setQ({ warren: 'done', captain: 'done', greyvein: 'done' });
  console.log('after greyvein', JSON.stringify(await warden()));
  // walk into her: put the player next to her and bump
  const talk = async () => p.evaluate(async () => { const T = GQ.G.town, f = T.folk.find(f => f.name === 'Grove Warden'); T.p = { x: f.x + 1, y: f.y };
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true })); });
  await talk(); await p.waitForTimeout(500);
  console.log('quest', await p.evaluate(() => GQ.G.save.quests.warden), '| say:', (await p.evaluate(() => GQ.G.town.say?.text || '')).slice(0, 60), '| msg:', await p.evaluate(() => GQ.G.town.msg));
  console.log('mark now', JSON.stringify(await warden()));
  await p.screenshot({ path: `${process.env.S}/warden3_offer.png` });
  // kill the Heartrot in the Grove
  const res = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save;
    GQ.enterDungeon('grove'); const r = GQ.G.run;
    const def = g.monsterAt('heartrot', 15); const m = { id: 'heartrot', def, x: r.p.x + 1, y: r.p.y, hp: 1, awake: true, stun: 0, summoned: false, pack: 0 }; r.monsters = [m];
    r.vis = new Uint8Array(r.map.w * r.map.h).fill(1);
    for (let i = 0; i < 6 && r.monsters.includes(m); i++) { m.hp = 1; g.move(1, 0); }
    return { noNpc: !(r.npcs || []).length, quest: s.quests.warden, left: r.monsters.length, log: r.log.slice(-4).map(l => l.msg) }; });
  console.log('dungeon', JSON.stringify(res));
  await p.evaluate(async () => { const g = await import('./js/game.js'); g.endRun('portal'); });
  await p.reload(); await p.waitForSelector('#title [data-play]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-play]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town?.folk, null, { timeout: 15000 }); await p.waitForTimeout(900);
  console.log('ready mark', JSON.stringify(await warden()));
  const xp0 = await p.evaluate(() => GQ.G.save.totalXp);
  await talk(); await p.waitForTimeout(700);
  console.log('after hand-in', await p.evaluate(() => JSON.stringify({ q: GQ.G.save.quests.warden, druid: GQ.G.save.unlocked.includes('druid'), xp: GQ.G.save.totalXp })), 'xp0', xp0,
    '| say:', (await p.evaluate(() => GQ.G.town.say?.text || '')).slice(0, 50));
  await p.screenshot({ path: `${process.env.S}/warden3_handin.png` });
  console.log('after mark', JSON.stringify(await warden()), await p.evaluate(async () => { const t = await import('./js/town.js'); const f = GQ.G.town.folk.find(f => f.name === 'Grove Warden'); return t.nextLine(GQ.G.town, f, GQ.G.save); }));
  console.log('ERRORS', errs); await b.close();
})();
