const { chromium } = require('playwright');
// The five new unlock quests, end to end: who's in town when, taking the quest,
// the elite pack on its floor, the kill, going home, handing in, the class banner.
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => window.GQ?.G.save); await p.waitForTimeout(400);
  const play = async (setup) => {
    await p.evaluate(async (setup) => { const { writeSave } = await import('/js/save.js'); const s = GQ.G.save; s.run = null; Object.assign(s, setup); writeSave(s); }, setup);
    await p.reload(); await p.waitForSelector('#title [data-play]'); await p.evaluate(() => document.querySelector('#title [data-play]').click()); await p.waitForFunction(() => window.GQ?.G.town?.folk); await p.waitForTimeout(400);
  };
  // walk into someone in town
  const talk = async (who) => {
    const dir = await p.evaluate(async (who) => { const { townWalkable } = await import('/js/town.js'); const t = GQ.G.town, f = t.folk.find(f => f.name === who);
      for (const [dx, dy, key] of [[1, 0, 'ArrowLeft'], [-1, 0, 'ArrowRight'], [0, 1, 'ArrowUp'], [0, -1, 'ArrowDown']]) if (townWalkable(t, f.x + dx, f.y + dy)) { t.p = { x: f.x + dx, y: f.y + dy }; return key; } }, who);
    await p.keyboard.press(dir); await p.waitForTimeout(400);
    return p.evaluate(() => ({ say: GQ.G.town.say?.text?.slice(0, 70), msg: GQ.G.town.msg, banner: document.querySelector('#banner b')?.textContent || '' }));
  };
  const res = {};
  const base = { name: 'T', gold: 100, unlocked: ['warrior', 'mage', 'priest', 'druid'], active: ['warrior', 'mage', 'priest'],
    quests: { warren: 'done', scholar: 'done', pilgrim: 'done', warden: 'done' } };
  const order = ['warren', 'briarwood', 'mine', 'grove', 'underways', 'cinderdeep', 'bastion', 'fen', 'spire', 'frostfang'];
  const clearsTo = d => Object.fromEntries(order.slice(0, order.indexOf(d) + 1).map(x => [x, 1]));
  // Who's in town after each clear
  res.present = {};
  for (const d of ['mine', 'grove', 'cinderdeep', 'bastion', 'fen', 'spire']) {
    await play({ ...base, clears: clearsTo(d) });
    res.present[d] = await p.evaluate(() => GQ.G.town.folk.filter(f => ['Wren', 'Brother Aldric', 'Orrin Gale', 'Ilse', 'Brenna'].includes(f.name)).map(f => f.name).join(', ') || '-');
  }
  // Wren: the dare costs 20 gold
  await play({ ...base, gold: 100, clears: clearsTo('grove') });
  res.wrenOffer = await talk('Wren'); res.wrenGold = await p.evaluate(() => `${GQ.G.save.gold} gold, quest ${GQ.G.save.quests.wren}`);
  // The elite quests: go to the floor, find the named elite and its escort, kill it
  const hunt = async (qid, dungeon) => p.evaluate(async ([qid, dungeon]) => { const g = await import('/js/game.js'); const out = {};
    GQ.enterDungeon(dungeon); let r = GQ.G.run; out.floor = r.questFloor[qid];
    for (let i = 0; i < 60 && r.floor < r.questFloor[qid]; i++) { r.monsters = []; r.p.x = r.stairs.x; r.p.y = r.stairs.y; g.interact(); r = GQ.G.run; }
    const m = r.monsters.find(m => m.questElite === qid); out.onFloor = r.floor;
    if (!m) { out.elite = 'missing'; return out; }
    out.elite = m.def.name; out.escort = r.monsters.filter(o => o !== m && o.pack === m.pack).length;
    r.monsters = r.monsters.filter(o => o === m);
    const spot = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].find(([dx, dy]) => g.walkable(m.x + dx, m.y + dy));
    r.p.x = m.x + spot[0]; r.p.y = m.y + spot[1]; r.vis[m.y * r.map.w + m.x] = 1;
    for (let i = 0; i < 30 && r.monsters.includes(m); i++) { m.hp = 1; m.stun = 5; g.move(-spot[0], -spot[1]); }
    out.dead = !r.monsters.includes(m); out.log = r.log.slice(-4).map(l => l.msg).join(' | ').slice(0, 300);
    out.readied = r.readied.join(','); out.items = r.items.filter(i => i.quest).map(i => i.name).join(',');
    // pick up a dropped quest item (the Lantern)
    const qi = r.items.find(i => i.quest); if (qi) { r.monsters = [];
      const st = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].find(([dx, dy]) => g.walkable(qi.x + dx, qi.y + dy));
      r.p.x = qi.x + st[0]; r.p.y = qi.y + st[1]; g.move(-st[0], -st[1]); out.carrying = Object.keys(r.qitems).join(','); out.pickLog = r.log.slice(-1).map(l => l.msg).join(''); }
    g.endRun('home'); out.after = GQ.G.save.quests[qid];
    return out; }, [qid, dungeon]);
  res.wrenHunt = await hunt('wren', 'underways');
  await play({}); res.wrenHandIn = await talk('Wren'); res.wrenAfter = await p.evaluate(() => `${GQ.G.save.gold} gold, rogue unlocked: ${GQ.G.save.unlocked.includes('rogue')}`);
  // Orrin: the Lantern
  await play({ ...base, clears: clearsTo('bastion') });
  res.orrinOffer = await talk('Orrin Gale');
  res.orrinHunt = await hunt('orrin', 'fen');
  await play({}); res.orrinHandIn = await talk('Orrin Gale');
  // Brenna: Palefang
  await play({ ...base, clears: clearsTo('spire') });
  res.brennaOffer = await talk('Brenna');
  res.brennaHunt = await hunt('brenna', 'frostfang');
  await play({}); res.brennaHandIn = await talk('Brenna');
  // Aldric: kill the Marshal; Ilse: clear the Spire without repeats
  await play({ ...base, clears: clearsTo('cinderdeep') });
  res.aldricOffer = await talk('Brother Aldric');
  await play({ quests: { ...(await p.evaluate(() => GQ.G.save.quests)), aldric: 'ready' } }); res.aldricHandIn = await talk('Brother Aldric');
  await play({ ...base, clears: clearsTo('fen') });
  res.ilseOffer = await talk('Ilse');
  res.ilseRepeat = await p.evaluate(async () => { const g = await import('/js/game.js'); GQ.enterDungeon('spire'); const r = GQ.G.run; r.repeated = true; g.endRun('victory'); return GQ.G.save.quests.ilse; });
  res.ilseClean = await p.evaluate(async () => { const g = await import('/js/game.js'); GQ.enterDungeon('spire'); const r = GQ.G.run; r.repeated = false; g.endRun('victory'); return GQ.G.save.quests.ilse; });
  await play({}); res.ilseHandIn = await talk('Ilse');
  res.unlocked = await p.evaluate(() => GQ.G.save.unlocked.join(','));
  console.log(JSON.stringify(res, null, 1)); console.log('ERRORS', errs); await b.close();
})();
