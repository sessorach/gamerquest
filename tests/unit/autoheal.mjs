// Auto's ability list fills itself from the bar, and healing never keeps a fight going for ever.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), au = await import(R + 'js/auto.js');
const ok = (c, m) => console.log(c ? 'ok' : 'FAIL', m);
const s = sv.newSave(); s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'priest']; s.active = ['warrior', 'priest'];
for (const c of s.active) s.xp[c] = g.classXpFor(c, 30); s.totalXp = g.xpFor(30); s.bar = ['payback', 'mend', 'bandage', 'warcry']; g.G.save = s; g.G.stats = g.computeStats(s);
const all = g.G.stats.abilities, bar = () => g.barAbilities(s, g.G.stats);
let l = au.autoList(s, bar(), all);
ok(['payback', 'mend', 'bandage', 'warcry'].every(x => l.includes(x)) && l.indexOf('mend') < l.indexOf('payback') && l.indexOf('warcry') < l.indexOf('payback'), 'an empty list fills from the bar, heals first: ' + l);
l.splice(l.indexOf('mend'), 1); ok(!au.autoList(s, bar(), all).includes('mend'), 'an ability switched off stays off');
s.bar = ['payback', 'mend', 'bandage', 'warcry', 'throw']; ok(au.autoList(s, bar(), all).at(-1) === 'throw', 'an ability put on the bar later joins the list');
const mine = { autoAbilities: ['payback'] }; ok(au.autoList(mine, bar(), all).join() === 'payback', "a list you'd already made is left alone");

// Beside a weak enemy, hurt, with mana that never runs out: Auto still gets its hits in.
g.startRun('warren'); const r = g.G.run, [dx, dy] = g.DIRS.find(([a, b]) => g.walkable(r.p.x + a, r.p.y + b));
const mon = extra => { r.monsters = [{ id: 'rat', def: { ...g.monsterAt('rat', 1), hp: 500, ...extra }, x: r.p.x + dx, y: r.p.y + dy, hp: 400, awake: true, stun: 0, summoned: false, pack: 0 }]; };
for (const [label, share] of [['hurt', 0.7], ['badly hurt', 0.3]]) {
  mon({}); let hits = 0; r.selfRun = 0;
  for (let i = 0; i < 40; i++) { r.hp = Math.ceil(g.G.stats.maxHp * share); r.mana = g.G.stats.maxMana; r.cds = {}; const c = au.autoChoice({}, ['mend', 'bandage', 'warcry', 'payback'], {}, true); if (c.ability?.shape !== 'self') hits++; }
  ok(hits >= 10, `${label}, it attacks ${hits} turns in 40`);
}
// An elite that heals itself gives out in the end.
mon({ regen: 0.05 }); const m = r.monsters[0]; for (let i = 0; i < 60; i++) { r.hp = g.G.stats.maxHp; m.hp = 400; g.wait(); }
const h = m.hp; g.wait(); ok(m.hp === h, 'after a long fight, a Regenerating elite stops healing');

// Nor does rooting one enemy after another between heals (Entangle and Mend, turn about, used to go on for ever).
s.unlocked = ['warrior', 'priest', 'druid']; s.active = ['warrior', 'priest', 'druid']; for (const c of s.active) s.xp[c] = g.classXpFor(c, 30); s.bar = ['payback', 'mend', 'entangle']; g.G.stats = g.computeStats(s);
{ mon({}); r.monsters.push({ ...r.monsters[0] }); const two = r.monsters[1], ent = g.G.stats.abilities.find(a => a.id === 'entangle'), dist = (x, y) => Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y));
  find: for (let y = r.p.y - 5; y <= r.p.y + 5; y++) for (let x = r.p.x - 5; x <= r.p.x + 5; x++) if (dist(x, y) > 1 && g.walkable(x, y) && r.vis[y * r.map.w + x]) { two.x = x; two.y = y; if (g.targetsFor(ent).includes(two)) break find; }
  for (const share of [0.7, 1]) { let hits = 0, roots = 0; r.selfRun = 0;
    for (let i = 0; i < 40; i++) { r.hp = Math.ceil(g.G.stats.maxHp * share); r.mana = g.G.stats.maxMana; r.cds = {}; r.kcds = {}; two.root = 0; const c = au.autoChoice({}, ['mend', 'entangle', 'payback'], {}, true); if (c.ability?.id === 'entangle') roots++; if (!c.ability || !['mend', 'entangle'].includes(c.ability.id)) hits++; }
    ok(hits >= 10 && (share < 1 || roots > 0), `with two enemies, Entangle and ${share * 100}% Health, it still attacks ${hits} turns in 40 (${roots} roots)`); } }

// An enemy that slips out of view: Auto carries on to where it was, instead of turning back to explore and seeing it again for ever.
{ mon({}); const m = r.monsters[0], w = r.map.w, i = (x, y) => y * w + x; r.onpc = r.chest = r.shrine = r.npc = r.fishSpot = null; r.items = [];
  let far = null; for (let y = 0; y < r.map.h && !far; y++) for (let x = 0; x < w; x++) if (g.walkable(x, y) && r.vis[i(x, y)] && Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y)) >= 3) { far = [x, y]; break; }
  [m.x, m.y] = far; const a = au.autoStep(true); r.vis[i(...far)] = 0; const b = au.autoStep(true);
  ok(Array.isArray(a) && String(a) === String(b), `it keeps going the same way once the enemy is out of view (${a} then ${b})`);
  r.monsters = []; r.vis[i(...far)] = 1; au.autoStep(true); ok(!r.lastFoe, 'and lets it go once it can see nobody is there'); }
