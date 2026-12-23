const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save, res = {};
    s.name = 'T'; s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.unlocked = ['warrior', 'mage', 'priest', 'druid'];
    s.active = ['druid', 'warrior']; s.xp.druid = g.xpFor(44); s.xp.warrior = g.xpFor(14); s.totalXp = g.xpFor(46);
    GQ.enterDungeon('grove'); const r = GQ.G.run, st = GQ.G.stats, ab = id => st.abilities.find(a => a.id === id);
    res.descs = ['callcrow', 'entangle', 'callwolf', 'thornskin', 'guardian_treant'].map(id => `${ab(id).name} L${ab(id).level}${ab(id).locked ? ' locked' : ''}: ${ab(id).desc}`);
    // clear the floor, place enemies
    r.monsters = []; r.vis = new Uint8Array(r.map.w * r.map.h).fill(1);
    const open = []; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = r.p.x + dx, y = r.p.y + dy; if ((dx || dy) && g.walkable(x, y)) open.push({ x, y, d: Math.max(Math.abs(dx), Math.abs(dy)) }); }
    const mk = (t, id = 'goblin') => { const def = g.monsterAt(id, 13); const m = { id, def, x: t.x, y: t.y, hp: def.hp, awake: true, stun: 0, summoned: false, pack: 0 }; r.monsters.push(m); return m; };
    const far = open.find(t => t.d === 3), adj = open.filter(t => t.d === 1);
    const fm = mk(far); r.mana = 99;
    res.entangle = g.useAbility(ab('entangle'), fm); res.root = fm.root; const fx0 = fm.x + ',' + fm.y;
    g.wait(); res.rootHeld = (fm.x + ',' + fm.y) === fx0; res.rootLeft = fm.root;
    // wolf
    r.mana = 99; r.cds = {}; res.wolf = g.useAbility(ab('callwolf')); res.allies = JSON.stringify(r.allies.map(a => ({ hp: a.hp, dmg: a.dmg, t: a.turns })));
    res.taunted = fm.taunt === r.allies[0]?.uid;
    for (let i = 0; i < 6; i++) g.wait();
    res.afterFight = `foe hp ${fm.hp}/${fm.def.hp} alive=${r.monsters.includes(fm)} wolf=${r.allies[0]?.hp}`;
    // thornskin
    r.monsters = []; const a1 = mk(adj[0]); r.mana = 99; r.cds = {}; g.useAbility(ab('thornskin')); const h0 = a1.hp; g.wait(); res.thorns = `${h0} -> ${a1.hp} (thorns ${r.thorns?.dmg})`;
    // the crow, over the archer, with a wolf out too and two goblins on the way
    r.monsters = []; r.thorns = null; const f3 = open.filter(t => t.d === 2 || t.d === 3), two = [mk(f3[0]), mk(f3.at(-1))], bow = mk(open.filter(t => t.d === 4).at(-1) || f3[1], 'archer'); for (const m of r.monsters) m.def = { ...m.def, hp: 999, damage: [1, 1] }, m.hp = 999;
    r.cds = {}; r.mana = 99; res.crow = g.useAbility(ab('callcrow')); r.cds = {}; r.mana = 99; g.useAbility(ab('callwolf')); const c = r.allies.find(a => a.fly); res.onArcher = c.x === bow.x && c.y === bow.y && bow.hp < 999 && two.every(m => !m.weak); r.hp = GQ.G.stats.maxHp;
    // auto pick
    r.cds = {}; r.mana = 99; const was = r.allies; r.allies = []; res.auto = g.autoAbilityPick(['callcrow', 'callwolf'], {})?.a.id; r.allies = was;
    res.status = document.querySelector('#hud')?.innerText.match(/Wolf[^\n]*/)?.[0];
    return res; });
  console.log(JSON.stringify(out, null, 1));
  if (!out.crow || !out.onArcher || out.auto !== 'callcrow') console.log('FAIL the crow', out.crow, out.onArcher, out.auto);
  await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.S}/druid.png` });
  console.log('ERRORS', errs); await b.close();
})();
