// How the game grows from level 1 to 100. One power curve scales monster
// Health and damage, weapon damage and most gear bonuses; mana grows on a
// gentler half curve. Both are 1.0 at level 11, where base numbers in the data
// files are written. Numbers live in data/tuning.json under "power".
import { D } from './data.js';

// P(11) ≈ 1, P(100) ≈ 3.9 with [19.3, 30.5]. (Levels went from 40 to 100 on
// 2026-12-10, with this curve stretched to match: level 100 is as strong as 40 was.)
export const P = L => { const [a, b] = D.tuning.power; return (L + a) / b; };
export const H = L => (1 + P(L)) / 2;

// Long dungeons (2026-12-11). A dungeon with "length" plays that many floors:
// its written floors are spread out to fill them, boss floor last. Its 'thin'
// (written floors / played floors) scales what each ordinary floor and kill pays,
// so a run pays about what the short version did: kill XP, gold piles, gear,
// potions, and how often an elite or a fishing spot turns up. Elites and bosses pay in full.
// Supplies aren't thinned: a longer run pays more of them, so farming a lot's
// upgrades takes about as long as it did. Quest floors are moved to match.
// Which fishing spots (fishing.json) a kind of map can have.
export const SPOT_OF = { glades: 'grove', sewers: 'sewer', marsh: 'fen' };
export function stretchDungeons() {
  for (const [id, d] of Object.entries(D.dungeons)) {
    if (!d.length || d.thin) continue;
    const base = d.floors.filter(f => !f.boss), boss = d.floors.filter(f => f.boss), n = d.length - boss.length;
    d.thin = base.length / n;
    d.floors = [...Array.from({ length: n }, (_, i) => base[Math.floor(i * base.length / n)]), ...boss];
    if (D.elites?.dungeons?.[id]) D.elites.dungeons[id].chance *= d.thin;
    const spot = D.fishing?.spots[SPOT_OF[d.map]]; if (spot) spot.chance *= d.thin;
    for (const q of Object.values(D.quests || {})) for (const g of [q, q.goal]) if (g?.dungeon === id && g.floors) g.floors = g.floors.map(f => Math.round(f / d.thin));
  }
  // Text that names the floors gets the real ones, whatever length the dungeon ended up.
  for (const q of Object.values(D.quests || {})) { const f = q.goal?.floors || q.floors; if (f && q.text.includes('{floors}')) q.text = q.text.replace('{floors}', `${f[0] + 1} to ${f[1] + 1}`); }
  // Story quests pay XP to match the curve: written as what a quest paid when a run in its
  // dungeon was worth the old amount, scaled by the dungeon's 'questXp' (tools/xpcal.py).
  for (const q of Object.values(D.quests || {})) {
    if (!q.reward?.xp || q.xpScaled) continue;
    const g = q.goal || {}, id = g.dungeon || q.dungeon || Object.keys(D.dungeons).find(k => D.dungeons[k].floors.some(f => f.boss === g.monster));
    const x = q.reward.xp * (D.dungeons[id]?.questXp ?? 1);
    q.reward = { ...q.reward, xp: x < 1000 ? Math.max(5, Math.round(x / 5) * 5) : Math.round(x / 50) * 50 }; q.xpScaled = true;
  }
}

// Round halves down, so 2.5 → 2 and 7.75 → 8.
const roundDown = x => Math.ceil(x - 0.5);

// A dungeon's floors spread evenly across its level range: [1, 4] over three floors is 1, 2, 4.
export function floorLevel(dungeon, f) {
  const [lo, hi] = dungeon.levels, n = dungeon.floors.length;
  return n < 2 ? hi : roundDown(lo + (hi - lo) * f / (n - 1));
}

// A stat value at an item level, from its spec in data/gear.json:
//   a number       stays the same at every level
//   { p: 6 }       6 × P(ilvl)
//   { h: 3 }       3 × H(ilvl)
//   { base, per }  base + per × ilvl
//   { base, every } base + 1 for every `every` item levels
const WHOLE = new Set(['maxHp', 'maxMana', 'armor', 'damage', 'spell', 'wardOnHurt', 'fireHit', 'manaOnKill', 'thornsHit', 'riposte', 'healOnKill', 'guardOnKill', 'burstOnKill', 'critBurn']);
export function statAt(stat, spec, ilvl) {
  let v;
  if (typeof spec === 'number') v = spec;
  else if (spec.p != null) v = spec.p * P(ilvl);
  else if (spec.h != null) v = spec.h * H(ilvl);
  else if (spec.every != null) v = spec.base + Math.floor(ilvl / spec.every);
  else v = spec.base + spec.per * ilvl;
  return WHOLE.has(stat) ? Math.max(1, Math.round(v)) : Math.round(v * 1000) / 1000;
}
export const statsAt = (specs, ilvl) => Object.fromEntries(Object.entries(specs || {}).map(([k, s]) => [k, statAt(k, s, ilvl)]));

// Weapon damage: the base range (written at level 11) times P, at least 1.
export const damageAt = (d, L) => [Math.max(1, Math.round(d[0] * P(L))), Math.max(1, Math.round(d[1] * P(L)))];

// Armor turns away a share of each hit, smaller against higher-level monsters.
export function armorCut(armor, mlvl) {
  const t = D.tuning;
  return Math.min(t.armorCap, armor / (armor + t.armorK * P(mlvl)));
}
