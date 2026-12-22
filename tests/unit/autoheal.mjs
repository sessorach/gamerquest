// Auto's ability list fills itself from the bar, and healing never keeps a fight going for ever.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), au = await import(R + 'js/auto.js');
const ok = (c, m) => console.log(c ? 'ok' : 'FAIL', m);
const s = sv.newSave(); s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'priest']; s.active = ['warrior', 'priest'];
for (const c of s.active) s.xp[c] = g.classXpFor(c, 30); s.totalXp = g.xpFor(30); s.bar = ['iron', 'mend', 'bandage', 'warcry']; g.G.save = s; g.G.stats = g.computeStats(s);
const all = g.G.stats.abilities, bar = () => g.barAbilities(s, g.G.stats);
let l = au.autoList(s, bar(), all);
ok(['iron', 'mend', 'bandage', 'warcry'].every(x => l.includes(x)) && l.indexOf('mend') < l.indexOf('iron') && l.indexOf('warcry') < l.indexOf('iron'), 'an empty list fills from the bar, heals first: ' + l);
l.splice(l.indexOf('mend'), 1); ok(!au.autoList(s, bar(), all).includes('mend'), 'an ability switched off stays off');
s.bar = ['iron', 'mend', 'bandage', 'warcry', 'throw']; ok(au.autoList(s, bar(), all).at(-1) === 'throw', 'an ability put on the bar later joins the list');
const mine = { autoAbilities: ['iron'] }; ok(au.autoList(mine, bar(), all).join() === 'iron', "a list you'd already made is left alone");

// Beside a weak enemy, hurt, with mana that never runs out: Auto still gets its hits in.
g.startRun('warren'); const r = g.G.run, [dx, dy] = g.DIRS.find(([a, b]) => g.walkable(r.p.x + a, r.p.y + b));
const mon = extra => { r.monsters = [{ id: 'rat', def: { ...g.monsterAt('rat', 1), hp: 500, ...extra }, x: r.p.x + dx, y: r.p.y + dy, hp: 400, awake: true, stun: 0, summoned: false, pack: 0 }]; };
for (const [label, share] of [['hurt', 0.7], ['badly hurt', 0.3]]) {
  mon({}); let hits = 0; r.selfRun = 0;
  for (let i = 0; i < 40; i++) { r.hp = Math.ceil(g.G.stats.maxHp * share); r.mana = g.G.stats.maxMana; r.cds = {}; const c = au.autoChoice({}, ['mend', 'bandage', 'warcry', 'iron'], {}, true); if (c.ability?.shape !== 'self') hits++; }
  ok(hits >= 10, `${label}, it attacks ${hits} turns in 40`);
}
// An elite that heals itself gives out in the end.
mon({ regen: 0.05 }); const m = r.monsters[0]; for (let i = 0; i < 60; i++) { r.hp = g.G.stats.maxHp; m.hp = 400; g.wait(); }
const h = m.hp; g.wait(); ok(m.hp === h, 'after a long fight, a Regenerating elite stops healing');
