// The Showground's short versions, played by the ten builds in tools/walls.mjs with Auto's rules in a fight. How often does each win?
//   node tools/short.mjs [runs] [warren,frostfang,...]     BUILDS=grinder,blaster  LV=0 (levels over the act's own)  FIRST=near|worst
// The bot walks to the nearest ringleader and fights whatever wakes up. A person picks who goes first and which way round to walk,
// and pulls packs apart, so should do better than this.
import { readFileSync } from 'fs';
const { BUILDS, character } = await import('./walls.mjs');
const g = await import('../js/game.js'), { D } = await import('../js/data.js'), { autoChoice, autoList } = await import('../js/auto.js'), { startAct, actLevel } = await import('../js/arena.js');
const { G } = g, E = process.env, N = +process.argv[2] || 10, ids = (process.argv[3] ? process.argv[3].split(',') : Object.keys(D.arena.shorts).map(k => k.slice(2))).map(k => 's_' + k);
export function shortRun(s, id, cap = 1500) {
  s.potions = {}; G.save = s; G.stats = g.computeStats(s); G.onEnd = () => {}; startAct(id);
  const r = G.run, sh = r.arena, bar = g.barAbilities(s, G.stats).filter(Boolean), on = bar.map(a => a.id), list = autoList(s, bar, G.stats.abilities).filter(k => on.includes(k)); let bad = 0;
  while (!r.over && sh.turns < cap && bad < 40) {
    let ok = false; const near = r.monsters.some(m => m.awake && r.vis[m.y * r.map.w + m.x]);
    if (near) { const c = autoChoice({ potHp: 'off' }, list, s.autoConds || {}, true); if (!c.stop) { ok = c.ability ? g.useAbility(c.ability, c.dir) : c.shot ? g.shootAt(c.shot) : Array.isArray(c.step) && g.move(c.step[0], c.step[1]); } }
    if (!ok && !r.over) { const d = g.distMap(), up = sh.leaders.filter(l => !l.down && r.monsters.includes(l.m)).map(l => l.m).sort((a, b) => d[a.y * r.map.w + a.x] - d[b.y * r.map.w + b.x])[0]; if (!up) break;
      // Rest up first if a heal would help: nothing's awake.
      const heal = bar.find(a => ['mend', 'layonhands', 'renew'].includes(a.id)); if (!near && r.hp < G.stats.maxHp * 0.7 && heal && g.useAbility(heal)) { r.fx = []; continue; }
      // Back along the shortest way from it to you.
      let c = up, k = d[up.y * r.map.w + up.x]; if (k < 0) { ok = g.wait(); } else { while (k > 1) { const n = g.DIRS.map(([x, y]) => ({ x: c.x + x, y: c.y + y })).find(t => d[t.y * r.map.w + t.x] === k - 1); if (!n) break; c = n; k--; } ok = g.move(Math.sign(c.x - r.p.x), Math.sign(c.y - r.p.y)) || g.wait(); } }
    bad = ok ? 0 : bad + 1; r.fx = [];
  }
  return { won: r.over && !!sh.won, r, sh };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const id of ids) { const a = D.arena.shorts[id], L = actLevel(id), out = []; let all = 0;
    for (const b of E.BUILDS ? E.BUILDS.split(',') : Object.keys(BUILDS)) { let w = 0, t = 0, dn = 0, k = 0;
      for (let i = 0; i < N; i++) { const { s } = character(b, a.dungeon, Math.min(100, L + +(E.LV || 0)), i), { won, sh, r } = shortRun(s, id); w += won; t += sh.turns; k += r.kills; dn += sh.leaders.filter(l => l.down).length; }
      all += w / N; out.push(`${b} ${Math.round(100 * w / N)}% (${(dn / N).toFixed(1)}/3, ${Math.round(t / N)}t, ${Math.round(k / N)}k)`); }
    console.log(`${id.slice(2)} L${L}: ${Math.round(100 * all / out.length)}% | ${out.join(' · ')}`); }
}
