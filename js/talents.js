// Talent trees, classic WoW style. One pool of points from character level,
// spent across the Adventurer's tree and your active classes' trees: which
// classes you bring decides which talents you can reach. A tier opens at a
// level, character level for the Adventurer's tree and the class's own level
// for the rest. Respec in town is free. Data lives in data/talents.json.
import { D } from './data.js';
import { levelFor } from './game.js';

const T = () => D.talents;
const ranksIn = (s, tree) => s.talents?.[tree] || {};
export const tiersOf = tree => T().trees[tree].tiers;

// Trees you can spend in: Adventurer's, plus any active class that has one yet.
export const treeIds = s => ['adventurer', ...s.active].filter(id => T().trees[id]);
// The level a tier opens at, and the level that counts for that tree.
export const tierLevel = (tree, i) => T().trees[tree].levels[i];
export const treeLevel = (s, tree) => levelFor(tree === 'adventurer' ? s.totalXp || 0 : s.xp?.[tree] || 0);
// The testing switch opens every tier as well as handing out the full pool.
export const tierOpen = (s, tree, i) => !!s.testTalents || treeLevel(s, tree) >= tierLevel(tree, i);
export const tierGate = (tree, i) => `Opens at ${tree === 'adventurer' ? 'character' : D.classes[tree].name} level ${tierLevel(tree, i)}`;

export function pointsTotal(s, charLevel) {
  if (s.testTalents) return T().maxPoints;
  return Math.max(0, Math.min(T().maxPoints, charLevel - T().firstLevel + 1));
}

export const spentIn = (s, tree) => Object.values(ranksIn(s, tree)).reduce((a, b) => a + b, 0);
export const spentAll = s => treeIds(s).reduce((n, id) => n + spentIn(s, id), 0);

function find(tree, id) {
  for (const [i, tier] of tiersOf(tree).entries()) { const t = tier.find(t => t.id === id); if (t) return { t, tier: i }; }
  return null;
}

export function canAdd(s, tree, id, total) {
  const f = find(tree, id);
  return !!f && (ranksIn(s, tree)[id] || 0) < f.t.ranks && spentAll(s) < total && tierOpen(s, tree, f.tier);
}

// Tiers don't lean on each other, so any point can come back out.
export const canRemove = (s, tree, id) => !!ranksIn(s, tree)[id];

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
  for (const tree of Object.keys(s.talents)) tiersOf(tree).forEach((tier, i) => {
    if (!tierOpen(s, tree, i)) for (const t of tier) delete s.talents[tree][t.id];
  });
  if (spentAll(s) > total) s.talents = {};
}

// Every talent's effect added up: { gold: 0.2, maxHp: 6, sling: 1, ... }.
export function talentEffects(s) {
  const out = {};
  for (const tree of treeIds(s)) {
    const rk = ranksIn(s, tree);
    for (const tier of tiersOf(tree)) for (const t of tier) {
      if (rk[t.id]) for (const [k, v] of Object.entries(t.per)) out[k] = (out[k] || 0) + v * rk[t.id];
    }
  }
  return out;
}
