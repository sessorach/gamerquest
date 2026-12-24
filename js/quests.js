// Quest bookkeeping on the save: what's on the board, accepting, and handing
// out rewards. The dungeon hooks that complete quests live in game.js.
import { D } from './data.js';

// s.quests: id -> 'active' | 'ready' | 'done'. A finished quest waits as 'ready'
// until you hand it in, to whoever gave it or at the job board.
const lvl = (s, id, levelFor) => levelFor(id === 'adventurer' ? s.totalXp || 0 : (s.xp[id] || 0) / (D.tuning.classXpScale || 1));

// Board quests you can see: their prerequisite is done, you can reach the dungeon
// it sends you to, and, for class trials, you have the class. `ready` says whether
// you meet the level to take it.
const reachable = (s, d) => !d || ((!D.dungeons[d]?.requires || !!s.clears?.[D.dungeons[d].requires]) && (!D.dungeons[d]?.way || (s.upgrades || []).includes(D.dungeons[d].way)));
export function boardQuests(s, levelFor) {
  return Object.entries(D.quests).filter(([id, q]) => q.source === 'board' && !s.quests[id]
    && (!q.after || s.quests[q.after] === 'done') && (!q.needs || s.unlocked.includes(q.needs.class))
    && reachable(s, q.goal?.dungeon))
    .map(([id, q]) => ({ id, q, ready: !q.needs || lvl(s, q.needs.class, levelFor) >= q.needs.level }));
}

// Some quests cost you something up front: Wren lifts 20 gold, and gives it back with interest.
export function accept(s, id) {
  if (s.quests[id]) return;
  s.quests[id] = 'active';
  const q = D.quests[id];
  if (q?.takeGold) s.gold = Math.max(0, (s.gold || 0) - q.takeGold);
}

// Mark a quest done and give its reward. Returns a line saying what you got.
export function complete(s, id, slotCount) {
  const q = D.quests[id], rw = q.reward, got = [];
  s.quests[id] = 'done';
  for (const c of rw.classes || []) if (!s.unlocked.includes(c)) {
    s.unlocked.push(c);
    if (s.active.length < slotCount(s)) s.active.push(c);
    got.push(`the ${D.classes[c].name} class`);
  }
  // A supply job takes what it asked for (Tobin's Scrap and Timber).
  if (q.goal?.type === 'supply') s.supplies[q.goal.supply] = Math.max(0, (s.supplies[q.goal.supply] || 0) - q.goal.count);
  if (rw.upgrade && !s.upgrades.includes(rw.upgrade)) {
    s.upgrades.push(rw.upgrade);
    got.push(rw.upgrade === 'board' ? 'a job board in town' : rw.upgrade === 'workshop' ? 'Tobin\'s workshop' : rw.upgrade);
  }
  if (rw.gold) { s.gold += rw.gold; got.push(`${rw.gold} gold`); }
  if (rw.xp) got.push(`${rw.xp} XP`); // granted by the caller, which knows about levels
  if (rw.capstone && !(s.capstones ||= []).includes(rw.capstone)) {
    s.capstones.push(rw.capstone);
    got.push(`the ${D.classes[rw.capstone].name}'s last talent tier`);
  }
  if (rw.ability && !s.qabilities.includes(rw.ability)) {
    s.qabilities.push(rw.ability);
    const a = Object.values(D.classes).flatMap(c => c.abilities).find(a => a.id === rw.ability);
    got.push(`the ${a.name} ability`);
  }
  return got.length ? `${q.name} done. Reward: ${got.join(', ')}.` : `${q.name} done.`;
}

// Supply jobs are ready as soon as you have enough at home, and go back to
// waiting if you spend it on something else first.
export function checkSupplyQuests(s) {
  for (const [id, st] of Object.entries(s.quests || {})) {
    const g = D.quests[id]?.goal;
    if (g?.type !== 'supply' || (st !== 'active' && st !== 'ready')) continue;
    s.quests[id] = (s.supplies?.[g.supply] || 0) >= g.count ? 'ready' : 'active';
  }
}

export function rewardText(q) {
  const rw = q.reward;
  return [...(rw.classes || []).map(c => `the ${D.classes[c].name} class`), rw.upgrade === 'board' ? 'a job board' : rw.upgrade === 'workshop' ? 'Tobin\'s workshop' : '',
    rw.gold ? `${rw.gold} gold` : '', rw.xp ? `${rw.xp} XP` : '',
    rw.ability ? Object.values(D.classes).flatMap(c => c.abilities).find(a => a.id === rw.ability).name : ''].filter(Boolean).join(', ');
}

// ---- bounties: repeatable work for each open dungeon ----

const B = () => D.bounties;
let bcount = 0;

// Top the board up to its quota for every dungeon you can go to. Finished ones
// were already taken off; hunts already posted aren't posted twice.
// Each open dungeon keeps two jobs on the board: a quick one (a hunt, likely
// done even on a run you lose) and a big one (clear the whole dungeon again,
// so only once you've cleared it). They go up untaken: you take them at the board.
export const JOB_KINDS = ['hunt', 'clear'];
export function refreshBounties(s, isOpen) {
  // Older saves could have two hunts for one dungeon: keep the first of each kind.
  s.bounties = (s.bounties || []).filter((b, i, all) => all.findIndex(x => x.dungeon === b.dungeon && x.kind === b.kind) === i);
  for (const b of s.bounties) b.taken ??= b.progress > 0; // from before jobs had to be taken
  for (const [id, b] of Object.entries(B().dungeons)) {
    if (!D.dungeons[id] || !isOpen(s, id)) continue;
    for (const kind of JOB_KINDS) {
      if (s.bounties.some(x => x.dungeon === id && x.kind === kind) || (kind === 'clear' && !s.clears?.[id])) continue;
      const o = kind === 'hunt' ? b.hunts[Math.floor(Math.random() * b.hunts.length)] : b.clear;
      if (!o) continue;
      s.bounties.push({ uid: `${Date.now().toString(36)}-${bcount++}`, dungeon: id, kind, name: o.name, monster: o.monster,
        count: o.count ? o.count[0] + Math.floor(Math.random() * (o.count[1] - o.count[0] + 1)) : 1, progress: 0, taken: false });
    }
  }
}

// A dungeon's 'jobXp' (dungeons.json, set by tools/xpcal.py) scales the XP its jobs pay.
const round5 = x => x < 1000 ? Math.max(5, Math.round(x / 5) * 5) : Math.round(x / 50) * 50;
const scaled = (rw, id) => rw && { ...rw, xp: round5(rw.xp * (D.dungeons[id]?.jobXp ?? 1)) };
export const bountyReward = b => scaled(B().dungeons[b.dungeon].rewards[b.kind], b.dungeon);
// Where a quest is done: its goal's dungeon, its own, or wherever its target is the boss.
export function questDungeon(q) {
  const g = q.goal || {};
  return g.dungeon || q.dungeon || Object.keys(D.dungeons).find(id => D.dungeons[id].floors.some(f => f.boss === g.monster)) || null;
}

// The task alone, without the board's reason line: for the tracker in dungeons.
// A monster's name for a count of them: 'Goblins', or its own 'plural' (Wolves).
export const many = (id, n) => { const m = D.monsters[id]; return n === 1 ? m.name : m.plural || `${m.name}s`; };

export function bountyTask(b) {
  return `Bounty: ${b.kind === 'hunt' ? `kill ${b.count} ${many(b.monster, b.count)}` : `clear ${D.dungeons[b.dungeon].name.replace(/^The /, 'the ')} again`}`;
}

export function bountyText(b) {
  const d = D.dungeons[b.dungeon].name.replace(/^The /, 'the '), src = B().dungeons[b.dungeon] || {};
  const def = b.kind === 'hunt' ? (src.hunts || []).find(h => h.monster === b.monster) : src.clear;
  const task = b.kind === 'hunt' ? `Kill ${b.count} ${many(b.monster, b.count)} in ${d}.` : `Clear ${d}.`;
  return def && def.why ? `${def.why} ${task}` : task;
}

// One objective per run, on the middle floor.
// The job found inside a dungeon. One you've already picked up there (met the
// traveller, or found the thing to bring home) comes back until it's done;
// otherwise a new one is rolled, and it's yours once you pick it up.
export function pickObjective(dungeonId, s) {
  const d = D.dungeons[dungeonId], all = B().objectives;
  if (!B().dungeons[dungeonId] || d.floors.length < 2) return null;
  const kept = s?.found?.[dungeonId];
  // The pool: the shared jobs plus this dungeon's own, which turn up twice as often.
  const own = B().dungeons[dungeonId].objectives || [], pool = [...all, ...own, ...own];
  const floor = Math.floor((d.floors.length - 1) / 2), spawn = Object.keys(d.floors[floor].spawn || {}).filter(id => !D.monsters[id]?.boss);
  let o = kept;
  if (!o) {
    o = { ...pool[Math.floor(Math.random() * pool.length)], floor };
    const fill = t => t?.replace(/\{monster\}/g, D.monsters[o.monster]?.name || '').replace(/\{monsters\}/g, o.monster ? many(o.monster, 2) : "").replace(/\{count\}/g, o.count);
    if ((o.kind === 'slay' || o.kind === 'hunt') && !o.monster) o.monster = spawn[Math.floor(Math.random() * spawn.length)] || Object.keys(d.floors[0].spawn)[0];
    if (o.kind === 'hunt') o.count = o.count || 4 + Math.floor(Math.random() * 4);
    if (o.kind === 'slay') o.elite = fill(o.elite) || `${o.monster}`;
    for (const k of ['offer', 'thanks', 'text', 'item']) if (o[k]) o[k] = fill(o[k]);
  }
  const base = scaled(B().dungeons[dungeonId].rewards.objective, dungeonId), mul = o.pay || 1;
  return { ...o, got: false, done: false, have: 0, hasKey: false, met: kept ? o.met : false, reward: { xp: Math.round(base.xp * mul), gold: Math.round(base.gold * mul) } };
}

// What a found job's called on the board: whoever asked, or else the thing (or the monster) it's about.
export const foundName = o => o.npc ? `The ${o.npc.name}` : o.item ? `The ${o.item}` : o.elite.replace(/^./, c => c.toUpperCase());

// A found job in words, for the board and the objectives list.
export function foundText(o) {
  const fl = `floor ${o.floor + 1}`, n = o.count > 1 ? `all ${o.count} ${o.item}s` : `the ${o.item}`;
  return o.kind === 'return' ? `Find ${o.count > 1 ? n : `the ${o.npc.name}'s ${o.item}`} on ${fl} and give ${o.count > 1 ? 'them' : 'it'} back to the ${o.npc.name}.`
    : o.kind === 'slay' ? `Kill ${o.elite} on ${fl}${o.npc ? ` for the ${o.npc.name}` : ''}.`
    : o.kind === 'hunt' ? `Kill ${o.count} ${many(o.monster, o.count)} for the ${o.npc.name} on ${fl}.`
    : o.kind === 'cache' ? `Find the key to the ${o.item} on ${fl} and open it.`
    : `Find ${n} on ${fl} and bring ${o.count > 1 ? 'them' : 'it'} back to town.`;
}
