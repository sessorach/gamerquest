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
    const spots = r => { const open = []; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = r.p.x + dx, y = r.p.y + dy; if ((dx || dy) && g.walkable(x, y)) open.push({ x, y, d: Math.max(Math.abs(dx), Math.abs(dy)) }); } return open; };
    const mk = (r, t, id = 'goblin') => { const def = g.monsterAt(id, 13); const m = { id, def, x: t.x, y: t.y, hp: def.hp, awake: true, stun: 0, summoned: false, pack: 0 }; r.monsters.push(m); return m; };
    const dirTo = (r, m) => [Math.sign(m.x - r.p.x), Math.sign(m.y - r.p.y)];
    // ---- Rogue ----
    let r = setup(['rogue', 'warrior']); let o = spots(r);
    res.rogueDescs = ['backstab', 'shadowstep', 'markdeath', 'backstab', 'spree'].map(id => `${ab(id).name}: ${ab(id).desc}`);
    let m = mk(r, o.find(t => t.d === 1)); m.hp = m.def.hp = 999;
    g.useAbility(ab('backstab'), dirTo(r, m)); const hitAware = 999 - m.hp;
    m.hp = 999; m.stun = 2; r.cds = {}; g.useAbility(ab('backstab'), dirTo(r, m)); const hitStun = 999 - m.hp;
    res.backstab = `aware ${hitAware}, stunned ${hitStun}`;
    r.monsters = []; const far = mk(r, o.find(t => t.d === 4 && g.targetsFor(ab('shadowstep'), r.p).length === 0 || t.d === 4)); far.hp = far.def.hp = 999;
    r.cds = {}; r.mana = 99; res.step = g.useAbility(ab('shadowstep'), far); res.stepDist = Math.max(Math.abs(far.x - r.p.x), Math.abs(far.y - r.p.y)); res.exposed = far.exposed;
    r.cds = {}; far.stun = 0; g.useAbility(ab('backstab'), dirTo(r, far)); res.afterStep = 999 - far.hp; res.exposedAfter = far.exposed;
    // mark + cutthroat at range
    r.monsters = []; o = spots(r); const mm = mk(r, o.find(t => t.d === 3)); r.cds = {}; r.mana = 50;
    res.mark = g.useAbility(ab('markdeath'), mm); res.markOn = JSON.stringify(mm.mark);
    const mana0 = r.mana; mm.hp = 1; r.cds = {}; g.useAbility(ab('missile') || ab('throw'), mm); res.cutthroatRanged = `${mana0} -> ${r.mana} alive=${r.monsters.includes(mm)}`;
    // adjacent kill gives mana
    r.monsters = []; o = spots(r); const am = mk(r, o.find(t => t.d === 1)); am.hp = 1; r.mana = 10; g.move(...dirTo(r, am)); res.cutthroatAdj = `10 -> ${r.mana}`;
    // backstab of knives & spree
    r.monsters = []; o = spots(r); o.filter(t => t.d <= 2).slice(0, 3).forEach(t => mk(r, t)); r.mana = 99; r.cds = {};
    res.backstab = g.useAbility(ab('backstab')); res.fanHits = r.monsters.map(x => x.def.hp - x.hp).join(',');
    r.cds = {}; res.spree = g.useAbility(ab('spree')); res.spreeOn = JSON.stringify(r.spree);
    // ---- Paladin ----
    r = setup(['paladin', 'priest']); o = spots(r);
    res.palDescs = ['holystrike', 'layonhands', 'layonhands', 'shieldslam', 'wrath'].map(id => `${ab(id).name}: ${ab(id).desc}`);
    r.hp = GQ.G.stats.maxHp; r.ward = 0; g.useAbility(ab('mend')); res.overflow = `ward after Mend at full: ${r.ward} (cap ${Math.round(GQ.G.stats.maxHp * GQ.G.stats.overflow)})`;
    r.hp = 10; r.ward = 0; r.cds = {}; g.useAbility(ab('layonhands')); res.lay = `hp 10 -> ${r.hp}/${GQ.G.stats.maxHp}`;
    r.cds = {}; g.useAbility(ab('layonhands')); res.layonhands = JSON.stringify(r.layonhands);
    m = mk(r, o.find(t => t.d === 1)); m.hp = m.def.hp = 999; r.hp = 20; r.ward = 10; r.cds = {}; r.mana = 99;
    g.useAbility(ab('shieldslam'), dirTo(r, m)); res.slam = `hit ${999 - m.hp}, ward 10 -> ${r.ward}, stun ${m.stun}`;
    r.monsters = []; o = spots(r); o.filter(t => t.d <= 2).slice(0, 3).forEach(t => mk(r, t)); r.cds = {}; r.hp = 20;
    g.useAbility(ab('wrath')); res.wrath = `hits ${r.monsters.map(x => x.def.hp - x.hp).join(',')} hp 20 -> ${r.hp}`;
    // divine shield (quest ability): grant and test
    s.qabilities.push('divine'); GQ.G.stats = g.computeStats(s); r.cds = {}; r.mana = 99; const hpD = r.hp; g.useAbility(ab('divine')); g.wait(); g.wait(); res.divine = `hp ${hpD} -> ${r.hp} (${JSON.stringify(r.divine)})`;
    // ---- Necromancer ----
    r = setup(['necromancer', 'warrior']); o = spots(r);
    res.necDescs = ['raise', 'bonespear', 'explode', 'raise', 'army'].map(id => `${ab(id).name}: ${ab(id).desc}`);
    const k1 = mk(r, o.find(t => t.d === 1)); k1.hp = 1; g.move(...dirTo(r, k1)); res.corpse = JSON.stringify(r.corpses);
    r.mana = 99; res.raise = g.useAbility(ab('raise')); res.allies = JSON.stringify((r.allies || []).map(a => [a.name, a.hp, a.turns]));
    // explode: corpse with enemies around
    r.monsters = []; o = spots(r); const c0 = o.find(t => t.d === 3); r.corpses = [{ x: c0.x, y: c0.y, turns: 10 }];
    const near = [[1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => ({ x: c0.x + dx, y: c0.y + dy })).filter(t => g.walkable(t.x, t.y)); near.forEach(t => mk(r, t));
    r.cds = {}; r.mana = 99; res.explode = g.useAbility(ab('explode')); res.explodeHits = r.monsters.map(x => x.def.hp - x.hp).join(',');
    r.cds = {}; r.ward = 0; g.useAbility(ab('raise')); res.raise = `ward ${r.ward} with ${r.allies.length} allies`;
    r.corpses = o.filter(t => t.d === 2 && !g.monAt(t.x, t.y)).slice(0, 3).map(t => ({ x: t.x, y: t.y, turns: 10 })); r.cds = {}; r.mana = 99;
    res.army = g.useAbility(ab('army')); res.armyAllies = (r.allies || []).length;
    for (let i = 0; i < 3; i++) g.wait();
    // ---- Esotericist ----
    r = setup(['esotericist', 'mage']); o = spots(r);
    res.esoDescs = ['recollection', 'reprise', 'reprise', 'litany', 'rite'].map(id => `${ab(id).name}: ${ab(id).desc}`);
    m = mk(r, o.find(t => t.d === 3)); m.hp = m.def.hp = 999; r.mana = 20;
    g.useAbility(ab('missile'), m); const afterFresh = r.mana; r.cds = {};
    g.useAbility(ab('missile'), m); const afterStale = r.mana;
    res.fresh = `20 -> ${afterFresh} (fresh missile) -> ${afterStale} (repeat)`;
    r.mana = 50; r.cds = {}; g.useAbility(ab('recollection'), m); const rec1 = 999 - m.hp; m.hp = 999; g.useAbility(ab('recollection'), m); const rec2 = 999 - m.hp;
    res.recollection = `first ${rec1}, again ${rec2}`;
    r.cds = {}; m.hp = 999; res.recentBefore = r.recent.join(','); g.useAbility(ab('litany'), m); res.litany = 999 - m.hp;
    r.cds = {}; g.useAbility(ab('reprise')); const mr = r.mana; g.useAbility(ab('arcaneblast'), m); res.reprise = `mana ${mr} -> ${r.mana}, blast cd ${r.cds.arcaneblast || 0}, reprise left ${r.reprise}`;
    r.cds = {}; g.useAbility(ab('reprise')); res.slate = `recent after: ${r.recent.join(',') || '(none)'}`;
    r.cds = {}; m.hp = 999; g.useAbility(ab('rite')); res.rite = `${999 - m.hp} with ${r.floorUsed.length} used this floor`;
    res.staleClass = document.querySelector('#bar .ab.stale') ? 'some stale' : 'none stale';
    // ---- Ranger ----
    r = setup(['ranger', 'warrior']); o = spots(r);
    res.rngDescs = ['aimed', 'snare', 'volley', 'disengage', 'aimed'].map(id => `${ab(id).name}: ${ab(id).desc}`);
    m = mk(r, o.find(t => t.d === 4)); m.hp = m.def.hp = 999; g.useAbility(ab('aimed'), m); const farHit = 999 - m.hp;
    r.monsters = []; o = spots(r); m = mk(r, o.find(t => t.d === 1)); m.hp = m.def.hp = 999; r.cds = {}; g.useAbility(ab('aimed'), m); res.aimed = `far ${farHit}, close ${999 - m.hp}`;
    r.monsters = []; r.cds = {}; r.mana = 99; res.trap = g.useAbility(ab('snare')); res.traps = JSON.stringify(r.traps);
    // walk away one step and let a goblin walk into the trap
    const tr = r.traps[0]; const step = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => g.walkable(r.p.x + dx, r.p.y + dy)); g.move(...step);
    const other = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([dx, dy]) => ({ x: tr.x + dx, y: tr.y + dy })).find(t => g.walkable(t.x, t.y) && !(t.x === r.p.x && t.y === r.p.y) && Math.max(Math.abs(t.x - r.p.x), Math.abs(t.y - r.p.y)) >= 2);
    const tg = mk(r, other); tg.hp = tg.def.hp = 999; let walked = 0; for (let i = 0; i < 4 && r.traps.length; i++) { g.wait(); walked++; }
    res.sprung = `traps left ${r.traps.length}, goblin root ${tg.root}, hurt ${999 - tg.hp}`;
    r.monsters = []; o = spots(r); const adj1 = mk(r, o.find(t => t.d === 1)); r.cds = {}; r.mana = 99;
    const p0 = { ...r.p }; res.disengage = g.useAbility(ab('disengage')); res.leap = `moved ${Math.max(Math.abs(r.p.x - p0.x), Math.abs(r.p.y - p0.y))}, foe stun ${adj1.stun}`;
    // auto picks for every class's new shapes shouldn't throw
    res.auto = ['aimed', 'snare', 'volley', 'disengage', 'aimed'].map(id => g.autoAbilityPick([id], {})?.a.id || '-').join(',');
    return res; });
  console.log(JSON.stringify(out, null, 1));
  await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.S}/newcls.png` });
  console.log('ERRORS', errs); await b.close();
})();
