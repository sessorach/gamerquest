// How far down the Delve does each kind of build get on Idle, and what does it bring back?
//
//   node tools/delve.mjs [runs] [levels, like 50,70,100] [levels under yours to start from, 10]     BUILDS=grinder,blaster
//
// Prints the level each build falls at (lowest, middle, highest; there are data/delve.json's 'perLevel' floors to one), and what a thousand turns pay next to Idling a dungeon of that level.
//
//   node tools/delve.mjs pay [runs] [dungeon,dungeon,...]
//
// What the same floors pay in a dungeon and in the Delve, for builds that get through both: XP and gold with the dungeon's own jobs
// handed in (the one you find there, the hunt and the clear), and gear. The Delve should come to about two thirds of it. They're the dungeon's
// top level, or OVER=4 for four past it. (Kills of things five or more levels under you pay less and jobs don't, so the further over you go the better the Delve looks.)
// SET='delve.past=[1.03,1.03]' tries numbers without editing data/. WHAT=1 lists what killed them.
import { BUILDS, character } from './walls.mjs';
import { idleRun } from './idlerun.mjs';
import * as g from '../js/game.js';
import { D } from '../js/data.js';
import { levelAt, bossFloor } from '../js/delve.js';
if (process.argv[2] === 'pay') { await pays(+process.argv[3] || 4, process.argv[4]?.split(',')); process.exit(); }
const E = process.env, N = +process.argv[2] || 6, lvls = (process.argv[3] || '50,70,85,100').split(',').map(Number), up = +(process.argv[4] ?? 10), ids = E.BUILDS ? E.BUILDS.split(',') : Object.keys(BUILDS), order = Object.keys(D.dungeons);
const mid = a => a.sort((x, y) => x - y)[a.length >> 1];
const add = (t, r, s, was) => { t.turns += r.turn; t.xp += r.xp; t.gold += s.gold - was; t.gear += (r.delve?.sent.length || 0) + (r.kept?.length || r.bag.length); t.floors += r.floor; t.runs++; };
const pay = t => { const k = 1000 / t.turns; return `${(t.floors * k).toFixed(1)} floors, ${Math.round(t.xp * k).toLocaleString('en')} XP, ${Math.round(t.gold * k)} gold, ${(t.gear * k).toFixed(1)} gear · ${Math.round(t.turns / t.runs)} turns a run`; };
for (const L of lvls) {
  const at = order.filter(d => D.dungeons[d].levels[0] <= L).at(-1), from = Math.max(0, Math.floor((L - up) / 10) * 10) * D.delve.perLevel + 1, D0 = () => ({ turns: 0, xp: 0, gold: 0, gear: 0, floors: 0, runs: 0 }), delve = D0(), dungeon = D0(), by = {}, src = {}; let falls = 0, onBoss = 0;
  console.log(`\nLevel ${L}, from floor ${from}, which is level ${levelAt(from)}`);
  for (const id of ids) {
    const deep = [];
    for (let i = 0; i < N; i++) {
      const c = character(id, at, L, i % 4), s = c.s; s.delve = { best: 0, cleared: 0, ladder: from - 1, from, runs: 0, log: [] };
      const was = s.gold, { r } = idleRun(s, 'delve', { potHp: '40', potMp: '20' }, { cap: 80000 }); deep.push(levelAt(from + r.floor)); add(delve, r, s, was); by[r.killer] = (by[r.killer] || 0) + 1; falls++; if (bossFloor(from + r.floor)) onBoss++; src[r.delve.src] = (src[r.delve.src] || 0) + 1;
      if (!r.over) console.log(id, 'still going on floor', from + r.floor);
      if (i < 2 && !E.QUICK) { const c2 = character(id, at, L, i), w2 = c2.s.gold, o = idleRun(c2.s, at, { potHp: '40', potMp: '20' }).r; add(dungeon, o, c2.s, w2); }
    }
    console.log(`  ${id.padEnd(11)} ${String(Math.min(...deep)).padStart(4)} ${String(mid(deep)).padStart(4)} ${String(Math.max(...deep)).padStart(4)}`);
  }
  console.log(`  a thousand turns here:  ${pay(delve)}`); if (dungeon.runs) console.log(`  and in ${D.dungeons[at].name}:  ${pay(dungeon)}`);
  if (E.WHAT) console.log(`  ${Math.round(100 * onBoss / falls)}% of falls on a boss floor, which is one floor in ${D.delve.bossEvery}`), console.log('  fell to', Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `${k} ${n}`).join(', '), '\n  on floors like', Object.entries(src).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
}

async function pays(n, only) {
  const { bountyReward, refreshBounties } = await import('../js/quests.js'), { sellPrice } = await import('../js/gear.js'), G = g.G, list = only || Object.keys(D.dungeons), all = {};
  const set = { potHp: '40', potMp: '20' }, tot = (r, s, was) => ({ t: r.turn, xp: r.xp, gold: s.gold + (r.over ? 0 : r.gold) - was, gear: (r.delve?.sent.length || 0) + r.bag.length, worth: [...(r.delve?.sent || []), ...r.bag].reduce((a, it) => a + sellPrice(it), 0) });
  const sum = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; };
  for (const d of list) {
    const [lo, hi] = D.dungeons[d].levels, L = Math.min(100, hi + (+process.env.OVER || 0)), there = {}, here = {}, kills = {}; let done = 0, down = 0;
    for (const id of ['grinder', 'blaster', 'nightblade', 'shield']) for (let i = 0; i < n; i++) {
      const s = character(id, d, L, i % 4).s; refreshBounties(s, g.dungeonOpen); for (const b of s.bounties) b.taken = true;
      const mine = s.bounties.filter(b => b.dungeon === d), was = s.gold, { r } = idleRun(s, d, set);
      if (r.over && r.hp > 0) {
        done++; const t = tot(r, s, was); sum(kills, t); // a hunt that isn't finished counts for as far as it got
        for (const c of s.claims || []) if (!mine.some(b => b.name === c.name && b.kind === 'hunt')) { t.xp += c.reward.xp || 0; t.gold += c.reward.gold || 0; }
        for (const b of mine) if (b.kind === 'hunt') { const k = Math.min(1, (r.hunt[b.uid] || 0) / b.count), rw = bountyReward(b); t.xp += k * rw.xp; t.gold += k * (rw.gold || 0); }
        sum(there, t);
      }
      const v = character(id, d, L, i % 4).s; v.delve = { best: 0, cleared: 0, ladder: 999, from: (lo - 1) * D.delve.perLevel + 1, runs: 0, log: [] };
      const w = v.gold, o = idleRun(v, 'delve', set, { until: r => r.floor >= (hi - lo + 1) * D.delve.perLevel }).r; if (o.hp > 0) { down++; sum(here, tot(o, v, w)); }
    }
    const per = (o, k) => o[k] * 1000 / o.t, line = o => ['xp', 'gold', 'gear', 'worth'].map(k => per(o, k) < 20 ? per(o, k).toFixed(1) : Math.round(per(o, k)).toLocaleString('en')).join(' / ');
    all[d] = ['xp', 'gold', 'gear', 'worth'].map(k => per(here, k) / per(there, k));
    console.log(`${d.padEnd(11)} ${lo}-${hi} at ${L} (${done}/${4 * n} cleared, ${down} in the Delve) a thousand turns, XP / gold / gear / its price:  kills ${line(kills)} · with jobs ${line(there)} · Delve ${line(here)} · share ${all[d].map(x => Math.round(100 * x) + '%').join(' ')}`);
  }
}
