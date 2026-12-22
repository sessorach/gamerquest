// Everything dies once. A heal or a burst set off by the killing blow used to kill the same monster again,
// which paid twice and took some other monster off the floor: the boss, often, and the way home with it.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import(R + 'js/game.js'), sv = await import(R + 'js/save.js');
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const G = g.G, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];
// On the Briarwood's last floor: a weak wolf next to you, a second one near, and the Bandit Captain last in the list.
const setup = extra => {
  const s = sv.newSave(); s.unlocked = ['priest', 'warrior']; s.active = ['priest', 'warrior']; s.totalXp = g.xpFor(60); s.xp = { priest: g.classXpFor('priest', 60), warrior: g.classXpFor('warrior', 60) }; s.clears = { warren: 1, briarwood: 1 };
  G.save = s; G.stats = g.computeStats(s); g.startRun('briarwood'); const r = G.run;
  while (r.floor < r.dungeon.floors.length - 1) { r.monsters.length = 0; r.p.x = r.stairs.x; r.p.y = r.stairs.y; g.interact(); }
  const boss = r.monsters.find(m => m.def.boss), others = r.monsters.filter(m => m !== boss && !m.elite), [near, far] = others;
  const free = DIRS.map(([x, y]) => [r.p.x + x, r.p.y + y]).filter(([x, y]) => g.walkable(x, y));
  if (!boss || !near || !far || free.length < 2) return setup(extra);
  [near.x, near.y] = free[0]; [far.x, far.y] = free[1]; near.hp = 1; far.hp = 500; near.def = { ...near.def, dodge: 0 }; r.monsters = [near, far, boss]; r.hp = 20; G.stats = { ...G.stats, ...extra }; r.vis.fill(1);
  return { r, near, far, boss, dir: [near.x - r.p.x, near.y - r.p.y] };
};
// Judgment, with a heal on every hit.
{ const { r, near, far, boss, dir } = setup({}); G.stats.tal = { ...G.stats.tal, judgment: 1 }; const k0 = r.kills; r.blood = { turns: 6, heal: 5, mana: 1 };
  g.move(dir[0], dir[1]);
  ok(!r.monsters.includes(near) && r.kills === k0 + 1, `one hit, one kill: ${r.kills - k0}`); ok(r.monsters.includes(boss), 'the boss is still there'); ok(r.monsters.includes(far) && far.hp < 500, 'and the heal went into the one still standing'); }
// A burst on kill, with two next to each other that both go.
{ const { r, near, far, boss, dir } = setup({ burstOnKill: 9 }); far.hp = 3; far.x = near.x; far.y = near.y; const spot = DIRS.map(([x, y]) => [near.x + x, near.y + y]).find(([x, y]) => g.walkable(x, y) && !(x === r.p.x && y === r.p.y)); [far.x, far.y] = spot; const k0 = r.kills;
  g.move(dir[0], dir[1]); ok(r.kills === k0 + 2 && r.monsters.length === 1 && r.monsters[0] === boss, `a burst chain kills each once: ${r.kills - k0}, ${r.monsters.length} left`); }
