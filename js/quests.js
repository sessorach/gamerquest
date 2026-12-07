// Quest bookkeeping on the save: what's on the board, accepting, and handing
// out rewards. The dungeon hooks that complete quests live in game.js.
import { D } from './data.js';

// s.quests: id -> 'active' | 'done'.
export const questState = (s, id) => s.quests[id] || null;
const lvl = (s, id, levelFor) => levelFor(id === 'adventurer' ? s.totalXp || 0 : s.xp[id] || 0);

// Board quests you can see: their prerequisite is done and, for class trials,
// you have the class. `ready` says whether you meet the level to take it.
export function boardQuests(s, levelFor) {
  return Object.entries(D.quests).filter(([id, q]) => q.source === 'board' && !s.quests[id]
    && (!q.after || s.quests[q.after] === 'done') && (!q.needs || s.unlocked.includes(q.needs.class)))
    .map(([id, q]) => ({ id, q, ready: !q.needs || lvl(s, q.needs.class, levelFor) >= q.needs.level }));
}

export function accept(s, id) { if (!s.quests[id]) s.quests[id] = 'active'; }

// Mark a quest done and give its reward. Returns a line saying what you got.
export function complete(s, id, slotCount) {
  const q = D.quests[id], rw = q.reward, got = [];
  s.quests[id] = 'done';
  for (const c of rw.classes || []) if (!s.unlocked.includes(c)) {
    s.unlocked.push(c);
    if (s.active.length < slotCount(s)) s.active.push(c);
    got.push(`new class: ${D.classes[c].name}`);
  }
  if (rw.gold) { s.gold += rw.gold; got.push(`${rw.gold} gold`); }
  if (rw.ability && !s.qabilities.includes(rw.ability)) {
    s.qabilities.push(rw.ability);
    const a = Object.values(D.classes).flatMap(c => c.abilities).find(a => a.id === rw.ability);
    got.push(`new ability: ${a.name}`);
  }
  return got.length ? `${q.name} done: ${got.join(', ')}.` : `${q.name} done.`;
}

export function rewardText(q) {
  const rw = q.reward;
  return [...(rw.classes || []).map(c => `the ${D.classes[c].name} class`), rw.gold ? `${rw.gold} gold` : '',
    rw.ability ? Object.values(D.classes).flatMap(c => c.abilities).find(a => a.id === rw.ability).name : ''].filter(Boolean).join(', ');
}
