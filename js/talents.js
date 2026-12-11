// Talent trees, classic WoW style. One pool of points from character level,
// spent across the Adventurer's tree and your active classes' trees: which
// classes you bring decides which talents you can reach. A tier opens once
// you've put enough points into the tiers above it (3 per tier), and at a
// level: character level for the Adventurer's tree, the class's own level for
// the rest. Each tier past the first has a milestone talent you get for free
// when it opens. The pool fills about one tree to its capstone and another
// four tiers deep. Respec in town is free. Data lives in data/talents.json.
import { D } from './data.js';
import { levelFor } from './game.js';

const T = () => D.talents;
const ranksIn = (s, tree) => s.talents?.[tree] || {};
export const tiersOf = tree => T().trees[tree].tiers;

// Trees you can spend in: Adventurer's, plus any active class that has one yet.
export const treeIds = s => ['adventurer', ...s.active].filter(id => T().trees[id]);
// The level a tier opens at, and the level that counts for that tree.
export const tierLevel = (tree, i) => T().trees[tree].levels[i];
export const treeLevel = (s, tree) => levelFor(tree === 'adventurer' ? s.totalXp || 0 : (s.xp?.[tree] || 0) / (D.tuning.classXpScale || 1));
// Points a tier needs in the tiers above it: 0, 3, 6 ... 18.
export const tierNeed = i => i * (T().perTier ?? 3);
const spentAbove = (rk, tree, i) => tiersOf(tree).slice(0, i).flat().reduce((n, t) => n + (t.milestone ? 0 : rk[t.id] || 0), 0);
// The testing switch opens every tier as well as handing out the full pool.
// A class's last tier also needs its capstone trial, from the teacher at that class's lot.
const capShut = (s, tree, i) => tree !== 'adventurer' && i === tiersOf(tree).length - 1 && !globalThis.GQ_UNLOCK_ALL && !s.capstones?.includes(tree);
// s.testTalents is for the test scripts and the balance bot only: the full pool, every tier open. Nothing in the game sets it.
export const tierOpen = (s, tree, i) => !!s.testTalents
  || (treeLevel(s, tree) >= tierLevel(tree, i) && spentAbove(ranksIn(s, tree), tree, i) >= tierNeed(i) && !capShut(s, tree, i));
// Why a shut tier is shut: the points still to spend above it, and the level, whichever apply.
export function tierGate(s, tree, i) {
  const need = tierNeed(i) - spentAbove(ranksIn(s, tree), tree, i), lvl = tierLevel(tree, i);
  return [need > 0 && `Spend ${need} more point${need === 1 ? '' : 's'} above`,
    treeLevel(s, tree) < lvl && `${tree === 'adventurer' ? 'character' : D.classes[tree].name} level ${lvl}`,
    capShut(s, tree, i) && `the ${D.classes[tree].name}'s capstone trial`].filter(Boolean).join(', and ')
    .replace(/^c/, 'C') || 'Open';
}

// Points come at a steady rate from firstLevel to the level cap, reaching maxPoints there.
export function pointsTotal(s, charLevel) {
  if (s.testTalents) return T().maxPoints;
  const f = T().firstLevel, span = D.tuning.maxLevel - f + 1;
  return Math.max(0, Math.min(T().maxPoints, Math.ceil((charLevel - f + 1) * T().maxPoints / span)));
}
// The character level a given number of points arrives at.
export function levelForPoints(n) { for (let L = 1; L <= D.tuning.maxLevel; L++) if (pointsTotal({}, L) >= n) return L; return null; }

// Milestones aren't spent on, so they don't count.
export const spentIn = (s, tree) => tiersOf(tree).flat().reduce((n, t) => n + (t.milestone ? 0 : ranksIn(s, tree)[t.id] || 0), 0);
export const spentAll = s => treeIds(s).reduce((n, id) => n + spentIn(s, id), 0);

function find(tree, id) {
  for (const [i, tier] of tiersOf(tree).entries()) { const t = tier.find(t => t.id === id); if (t) return { t, tier: i }; }
  return null;
}

export function canAdd(s, tree, id, total) {
  const f = find(tree, id);
  return !!f && !f.t.milestone && (ranksIn(s, tree)[id] || 0) < f.t.ranks && spentAll(s) < total && tierOpen(s, tree, f.tier);
}

// A point can come back out unless a deeper tier you've spent in would shut.
export function canRemove(s, tree, id) {
  const rk = ranksIn(s, tree);
  if (!rk[id]) return false;
  const after = { ...rk, [id]: rk[id] - 1 };
  return tiersOf(tree).every((tier, i) => !tier.some(t => after[t.id]) || spentAbove(after, tree, i) >= tierNeed(i));
}

export function addPoint(s, tree, id) {
  const rk = ((s.talents ||= {})[tree] ||= {});
  rk[id] = (rk[id] || 0) + 1;
}

export function removePoint(s, tree, id) {
  const rk = s.talents[tree];
  if (--rk[id] <= 0) delete rk[id];
}

export function resetTree(s, tree) { delete s.talents[tree]; }

// Keep spent points legal: benched classes' trees are refunded, so are points
// in a tier that's shut (the testing switch turned off, or an older save), and
// if the pool shrank, everything is.
export function tidyTalents(s, total) {
  s.talents ||= {};
  for (const id of Object.keys(s.talents)) if (!treeIds(s).includes(id)) delete s.talents[id];
  // A talent that's been taken out of its tree (moved to the idea queue) is refunded.
  for (const tree of Object.keys(s.talents)) for (const id of Object.keys(s.talents[tree])) if (!tiersOf(tree).flat().some(t => t.id === id)) delete s.talents[tree][id];
  // Shutting one tier can shut the next, so go top down; milestones are never stored.
  for (const tree of Object.keys(s.talents)) tiersOf(tree).forEach((tier, i) => {
    for (const t of tier) if (t.milestone || !tierOpen(s, tree, i)) delete s.talents[tree][t.id];
  });
  if (spentAll(s) > total) s.talents = {};
}

// Every talent's effect added up: { gold: 0.2, maxHp: 6, sling: 1, ... }.
export function talentEffects(s) {
  const out = {};
  for (const tree of treeIds(s)) {
    const rk = ranksIn(s, tree);
    tiersOf(tree).forEach((tier, i) => {
      for (const t of tier) {
        const n = t.milestone ? (tierOpen(s, tree, i) ? 1 : 0) : rk[t.id] || 0; // a milestone comes with its tier
        if (n) for (const [k, v] of Object.entries(t.per)) out[k] = (out[k] || 0) + v * n;
      }
    });
  }
  return out;
}
