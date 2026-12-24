// The Guild Hall's later classes on a phone-sized screen: each teacher's card, learning the class, and every ability used once with enemies about.
const { chromium } = require('playwright');
const S = process.env.SHOTS || process.env.S;
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
// The enemies to put out for each class, as [x, y, kind], and who or where each ability goes: an enemy's number, a direction, or nothing.
const KITS = {
  gambler: { foes: [[1, 0], [3, 2], [2, -3]], use: { bones: null, loadeddice: 0, doubledown: 'next', cutlosses: null, hotstreak: null }, chips: ['Hot Streak'], prep: 'r.lost = [[r.turn || 0, 60]]' },
  hexbow: { foes: [[4, 0], [5, 2], [4, -3]], use: { sparkarrow: 0, pinrune: 0, ricochet: 0, looseall: 0, twinstring: null }, chips: ['Twin String'] },
  mason: { foes: [[1, 0], [3, 2], [2, -2]], use: { brick: 0, mortar: null, buttress: null, keystone: null, bringdown: null }, chips: ['Buttress', 'Keystone'], prep: 'r.ward = 20' },
  fieldhand: { foes: [[1, 0], [4, 2], [3, -3]], use: { pitchfork: 'next', sow: 1, muck: 1, harvest: null, bumper: null }, prep: 'for (const m of r.monsters) m.root = 3' },
  paymaster: { foes: [[2, 0], [3, 2], [2, -3]], use: { smallchange: 0, hiredhand: null, bribe: 1, hazardpay: null, company: null }, chips: ['Purse', 'Hazard Pay'], prep: 'r.coins = 40' },
  beekeeper: { foes: [[2, 0], [3, 2], [2, -3]], use: { smoker: null, honey: null, swarm: 1, royaljelly: null, kickhive: null }, chips: ['Royal Jelly', 'Kick the Hive'], prep: 'r.hp = 20' },
  bard: { foes: [[2, 0], [3, 2], [2, -3]], use: { marching: null, lullaby: null, drinkingsong: null, worksong: null, finale: null }, chips: ['Grand Finale'] },
  beastmaster: { foes: [[2, 0], [3, 2], [2, -3]], use: { sicem: 0, tame: 1, treat: null, heel: null, alpha: null }, chips: ['Heel', 'Alpha'], prep: 'if (r.monsters[1]) r.monsters[1].hp = Math.min(r.monsters[1].hp, 3)' },
  clockmaker: { foes: [[2, 0], [3, 2], [2, -3]], use: { springshot: 0, stopclock: 1, overwind: null, rewind: null, midnight: null }, chips: ['Clock'] },
  angler: { foes: [[5, 0], [-3, 2], [2, -3]], use: { cast: 0, castnet: 1, chum: null, gaff: 'next', bigone: 'next' } },
};
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 });
  // Everything a teacher could ask for, so each one's ready.
  const learned = await p.evaluate(async ids => { const { D } = await import('/js/data.js'), s = GQ.G.save, T = D.buildings.townClasses; s.quests = { warren: 'done' }; for (const d of Object.keys(D.dungeons)) s.clears[d] = 1;
    s.unlocked = ['warrior', 'mage', 'priest', 'rogue', 'ranger', 'esotericist']; s.active = ['warrior']; s.gold = 1e7; s.totalXp = 1e9; s.name = 'Tess'; s.upgrades = [...(s.upgrades || []), 'guildhall', 'tavern']; s.supplies = Object.fromEntries(Object.keys(D.buildings.supplies).map(k => [k, 999]));
    for (const id of Object.keys(T)) (s.seen ||= {})['news_' + id] = 1; s.farm = { ...(s.farm || {}), harvests: 500 }; s.pets = [...Array(3)].map(() => ({ kind: 'ratling', name: 'Moss', joy: 50 })); s.upgrades.push('chorewheel', 'chorecook', 'chorepets', 'choreclerk', 'chorevalet', 'choreridge'); s.arena = { wins: { a: 1, b: 1, c: 1, d: 1, e: 1 }, tries: {}, tall: {}, purse: {} }; s.fish = { total: 500, junk: 0, counts: {}, best: {}, wall: [], got: [] }; s.lifetime = new Proxy({}, { get: (o, k) => k in o ? o[k] : typeof k === 'string' && k !== 'toJSON' ? 999 : undefined }); s.buildings = Object.values(T).flatMap(t => t.needs.filter(n => n.building)).map((n, i) => ({ uid: i + 1, id: n.building, x: 4 + 3 * i, y: 4, prog: 0 }));
    const town = await import('/js/buildings.js'); return ids.map(id => [id, town.classNeeds(s, id).filter(n => !n.ok).map(n => n.text)]); }, Object.keys(KITS));
  for (const [id, left] of learned) ok(`${id}: ready to be taught`, !left.length, left);
  await p.evaluate(() => { GQ.G.save.lifetime = {}; GQ.G.town.p = { x: 23, y: 2 }; GQ.drawTown(); });
  for (const [cls, k] of Object.entries(KITS)) {
    await p.evaluate(({ cls, bar }) => { const s = GQ.G.save; s.unlocked.push(cls); s.active = [cls, 'mage', 'warrior'].filter((c, i, l) => l.indexOf(c) === i); for (const c of s.active) (s.xp ||= {})[c] = 1e9; s.qabilities = [...bar]; s.bar = [...bar]; s.testTalents = false; GQ.enterDungeon('briarwood'); }, { cls, bar: Object.keys(k.use) }); await p.waitForTimeout(1500);
    const chips = new Set(); let n = 0;
    for (const [id, to] of Object.entries(k.use)) {
      const did = await p.evaluate(async ({ id, to, foes, prep }) => { const g = await import('/js/game.js'), r = GQ.G.run, st = GQ.G.stats; r.monsters = []; r.hp = Math.round(st.maxHp * 0.6); r.fx = [];
        for (let y = r.p.y - 5; y <= r.p.y + 5; y++) for (let x = r.p.x - 6; x <= r.p.x + 6; x++) if (x > 0 && y > 0 && x < r.map.w - 1 && y < r.map.h - 1) r.map.t[y * r.map.w + x] = r.map.t[r.p.y * r.map.w + r.p.x];
        for (const [dx, dy, kind] of to === 'next' ? [[1, 0], ...foes.slice(1)] : foes) { const def = g.foeFor(kind || 'goblin', 20); r.monsters.push({ id: kind || 'goblin', def: { ...def, hp: 9999 }, x: r.p.x + dx, y: r.p.y + dy, hp: 9999, awake: true, stun: 0, cd: 0 }); }
        g.updateFov(); GQ.draw(); const a = st.abilities.find(a => a.id === id); r.mana = st.maxMana; r.cds = {}; r.kcds = {}; r.once = {}; if (prep) new Function('r', prep)(r); const did = g.useAbility(a, to === 'next' ? [1, 0] : Array.isArray(to) ? to : to == null ? undefined : r.monsters[to]); GQ.draw(); return did; }, { id, to, foes: k.foes, prep: k.prep });
      ok(`${cls}: ${id} works`, did, did); await p.waitForTimeout(140); await p.screenshot({ path: `${S}/h2_${cls}_${++n}_${id}.png` }); await p.waitForTimeout(500);
      for (const c of await p.evaluate(() => [...document.querySelectorAll('#hud .status')].map(e => e.textContent))) chips.add(c.replace(/[ :+-]*\d+%?$/, ''));
    }
    for (const c of k.chips || []) ok(`${cls}: a chip for ${c}`, [...chips].some(x => x.includes(c)), [...chips]);
    await p.evaluate(async () => { const g = await import('/js/game.js'), was = GQ.G.onEnd; GQ.G.run.monsters = []; GQ.G.onEnd = () => {}; g.endRun('escape'); GQ.G.onEnd = was; GQ.G.run = null; GQ.showTown(); });
  }
  console.log('ERRORS', errs); await b.close();
})();
