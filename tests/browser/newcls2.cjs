const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save, res = {};
    s.name = 'T'; s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 };
    s.unlocked = ['warrior', 'mage', 'priest', 'rogue', 'paladin', 'necromancer', 'esotericist', 'ranger'];
    const setup = (active) => { s.active = active; for (const c of active) s.xp[c] = g.xpFor(14); s.totalXp = g.xpFor(16); s.bar = null; GQ.enterDungeon('mine');
      const r = GQ.G.run; r.monsters = []; r.vis = new Uint8Array(r.map.w * r.map.h).fill(1); r.mana = 99; return r; };
    const ab = id => GQ.G.stats.abilities.find(a => a.id === id);
    const mk = (r, t, id = 'goblin') => { const def = g.monsterAt(id, 13); const m = { id, def, x: t.x, y: t.y, hp: def.hp, awake: true, stun: 0, summoned: false, pack: 0 }; r.monsters.push(m); return m; };
    const dirTo = (r, m) => [Math.sign(m.x - r.p.x), Math.sign(m.y - r.p.y)];
    // a straight run of 3 open tiles from the player: p, p+d, p+2d, p+3d
    // moves you to a spot with a straight run of open floor on both sides (the caves are twisty)
    const lineFrom = r => { for (let y = 1; y < r.map.h - 1; y++) for (let x = 1; x < r.map.w - 1; x++) for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]])
      if ([-1, 0, 1, 2, 3].every(k => g.walkable(x + dx * k, y + dy * k) && !g.monAt(x + dx * k, y + dy * k))) { r.p.x = x; r.p.y = y; return [dx, dy]; } };
    // ---- Shield Slam: stunned target skips its power, so the Guard left after the slam stays put ----
    let r = setup(['paladin', 'warrior']); let d = lineFrom(r);
    let m = mk(r, { x: r.p.x + d[0], y: r.p.y + d[1] }); m.hp = m.def.hp = 999; r.ward = 10; const hp0 = r.hp;
    g.useAbility(ab('shieldslam'), d); res.slam = `hit ${999 - m.hp} (5 of it Guard), ward 10 -> ${r.ward}, hp ${hp0} -> ${r.hp}`;
    g.wait(); res.slamNext = `after a wait: ward ${r.ward}, hp ${r.hp} (the goblin swings again)`;
    // ---- Bone Armor with no enemies around ----
    r = setup(['necromancer', 'warrior']); d = lineFrom(r);
    r.corpses = [{ x: r.p.x + d[0] * 2, y: r.p.y + d[1] * 2, turns: 10 }]; r.cds = {}; g.useAbility(ab('raise'));
    r.cds = {}; r.ward = 0; g.useAbility(ab('raise')); res.raise = `ward ${r.ward} with ${r.allies.length} allies (expect ${4 + GQ.G.stats.spellAll + 3 * r.allies.length})`;
    // ---- Trap: monster walks straight at you over it ----
    r = setup(['ranger', 'warrior']); d = lineFrom(r); r.cds = {};
    res.trap = g.useAbility(ab('snare')); const tr = r.traps[0];
    g.move(-d[0], -d[1]); // step back off the trap, if possible
    if (r.p.x === tr.x && r.p.y === tr.y) { res.trapNote = 'could not step back'; }
    const tg = mk(r, { x: tr.x + d[0] * 2, y: tr.y + d[1] * 2 }); tg.hp = tg.def.hp = 999;
    let n = 0; for (; n < 4 && r.traps.length; n++) g.wait();
    res.sprung = `after ${n} waits: traps left ${r.traps.length}, goblin root ${tg.root}, hurt ${999 - tg.hp}, at ${tg.x - tr.x},${tg.y - tr.y} from trap`;
    // ---- Esotericist: stale abilities on the bar ----
    r = setup(['esotericist', 'mage']); d = lineFrom(r);
    m = mk(r, { x: r.p.x + d[0] * 3, y: r.p.y + d[1] * 3 }); m.hp = m.def.hp = 999; r.cds = {};
    g.useAbility(ab('missile'), m);
    return res; });
  // a real key press redraws the bar
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  out.stale = await p.evaluate(() => [...document.querySelectorAll('#bar .ab.stale b')].map(b => b.textContent).join(', ') || 'none');
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
