// Talent trees, classic WoW style. One pool of points from character level,
// spent across the Adventurer's tree and your active classes' trees. A tier
// opens once enough points are spent in that tree. Respec in town is free.
// Data lives in data/talents.json.
import { D } from './data.js';

const T = () => D.talents;
const ranksIn = (s, tree) => s.talents?.[tree] || {};
const tierPoints = (tier, rk) => tier.reduce((n, t) => n + (rk[t.id] || 0), 0);

// Trees you can spend in: Adventurer's, plus any active class that has one yet.
export const treeIds = s => ['adventurer', ...s.active].filter(id => T().trees[id]);
export const tierNeeds = i => i * T().tierStep;

// The testing switch hands out the full pool.
export function pointsTotal(s, charLevel) {
  if (s.testTalents) return T().maxPoints;
  return Math.max(0, Math.min(T().maxPoints, charLevel - T().firstLevel + 1));
}

export const spentIn = (s, tree) => Object.values(ranksIn(s, tree)).reduce((a, b) => a + b, 0);
export const spentAll = s => treeIds(s).reduce((n, id) => n + spentIn(s, id), 0);

function find(tree, id) {
  for (const [i, tier] of T().trees[tree].entries()) { const t = tier.find(t => t.id === id); if (t) return { t, tier: i }; }
  return null;
}

// Legal when every tier with points has enough points spent in the tiers above it.
function valid(tree, rk) {
  let above = 0;
  for (const [i, tier] of T().trees[tree].entries()) {
    const here = tierPoints(tier, rk);
    if (here && above < tierNeeds(i)) return false;
    above += here;
  }
  return true;
}

export function canAdd(s, tree, id, total) {
  const f = find(tree, id);
  return !!f && (ranksIn(s, tree)[id] || 0) < f.t.ranks && spentAll(s) < total && spentIn(s, tree) >= tierNeeds(f.tier);
}

// You can take a point back unless a deeper tier is relying on it.
export function canRemove(s, tree, id) {
  const rk = { ...ranksIn(s, tree) };
  if (!rk[id]) return false;
  rk[id]--;
  return valid(tree, rk);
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

// Keep spent points legal: benched classes' trees are refunded, and if the
// pool shrank (the testing switch turned off), everything is.
export function tidyTalents(s, total) {
  s.talents ||= {};
  for (const id of Object.keys(s.talents)) if (!treeIds(s).includes(id)) delete s.talents[id];
  if (spentAll(s) > total) s.talents = {};
}

// Every talent's effect added up: { gold: 0.2, maxHp: 6, sling: 1, ... }.
export function talentEffects(s) {
  const out = {};
  for (const tree of treeIds(s)) {
    const rk = ranksIn(s, tree);
    for (const tier of T().trees[tree]) for (const t of tier) {
      if (rk[t.id]) for (const [k, v] of Object.entries(t.per)) out[k] = (out[k] || 0) + v * rk[t.id];
    }
  }
  return out;
}
