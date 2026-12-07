// Random gear: a base item, a rarity, and bonuses ("affixes") from a small
// pool of stats. All numbers live in data/gear.json.
import { D } from './data.js';
import { rint, pick, weighted } from './rng.js';

const WHOLE = new Set(['maxHp', 'maxMana', 'armor', 'damage', 'spell', 'manaOnKill']);
const RARE_WORDS = ['Grim', 'Bright', 'Old', 'Hollow', 'Bitter', 'Iron', 'Ashen', 'Lucky', 'Storm', 'Quiet'];
let counter = 0;
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const scaled = (stat, [base, per], ilvl) => {
  const v = base + per * (ilvl - 1);
  return WHOLE.has(stat) ? Math.round(v) : Math.round(v * 1000) / 1000;
};

export const startingWeapon = () => ({ uid: 'start', base: 'shortsword', slot: 'weapon', rarity: 'normal', ilvl: 0,
  name: D.items.startWeapon.name, damage: [...D.items.startWeapon.damage], stats: {}, affixes: [] });

// Where an item can be worn. A one-handed weapon also fits the offhand slot
// (dual wielding); the starting sword is the default main hand, so it stays there.
export const slotsFor = it => it.slot === 'weapon' && it.uid !== 'start' ? ['weapon', 'offhand'] : [it.slot];

// luck (from talents) makes every rarity above normal that much more likely: 0.2 = 20%.
// slot, if given, limits the roll to bases for that slot (the smith's gambling).
export function makeItem(ilvl, minRarity = 'normal', luck = 0, slot = null) {
  const g = D.gear, order = Object.keys(g.rarity);
  const weights = Object.fromEntries(order.filter(k => order.indexOf(k) >= order.indexOf(minRarity))
    .map(k => [k, g.rarity[k].weight * (k === 'normal' ? 1 : 1 + luck)]));
  let rarity = weighted(weights);
  const uniques = Object.keys(g.uniques).filter(id => !slot || g.bases[g.uniques[id].base].slot === slot);
  if (rarity === 'unique' && uniques.length) return makeUnique(pick(uniques), ilvl);
  if (rarity === 'unique') rarity = 'rare'; // no unique for that slot yet
  const baseId = pick(Object.keys(g.bases).filter(id => !slot || g.bases[id].slot === slot)), b = g.bases[baseId];
  // A plain ring or amulet would do nothing at all, so those always roll at least one bonus.
  if (rarity === 'normal' && !b.stats) rarity = 'magic';
  const item = { uid: uid(), base: baseId, slot: b.slot, rarity, ilvl, stats: {}, affixes: [] };
  if (b.damage) { const k = Math.floor((ilvl - 1) / 2); item.damage = [b.damage[0] + k, b.damage[1] + k]; }
  rollAffixes(item);
  return item;
}

// The base's own stats plus a fresh set of bonuses for the item's rarity.
function rollAffixes(item) {
  const g = D.gear, b = g.bases[item.base];
  item.stats = { ...(b.stats || {}) };
  item.affixes = [];
  const pool = Object.entries(g.affixes).filter(([, a]) => !a.slots || a.slots.includes(b.slot));
  const [lo, hi] = g.rarity[item.rarity].affixes;
  for (let n = rint(lo, hi); n > 0 && pool.length; n--) {
    const [id, a] = pool.splice(rint(0, pool.length - 1), 1)[0];
    item.affixes.push(id);
    item.stats[a.stat] = (item.stats[a.stat] || 0) + scaled(a.stat, a.value, item.ilvl);
  }
  item.name = nameFor(item);
}

// Reforging: same base, rarity and item level, new bonuses. Uniques and plain
// items have nothing to reroll.
export const canReforge = it => it.uid !== 'start' && (it.rarity === 'magic' || it.rarity === 'rare');
export function reforge(it) { if (canReforge(it)) rollAffixes(it); return it; }

export function makeUnique(id, ilvl) {
  const u = D.gear.uniques[id], b = D.gear.bases[u.base];
  return { uid: uid(), base: u.base, slot: b.slot, rarity: 'unique', unique: id, ilvl, name: u.name,
    stats: { ...(b.stats || {}), ...u.stats }, damage: u.damage || b.damage, affixes: [] };
}

function nameFor(item) {
  const base = D.gear.bases[item.base].name, ax = item.affixes.map(id => D.gear.affixes[id]);
  if (item.rarity === 'rare') return `${pick(RARE_WORDS)} ${base}`;
  const pre = ax.find(a => a.prefix), suf = ax.find(a => !a.prefix);
  return [pre?.name, base, suf?.name].filter(Boolean).join(' ');
}

const pct = v => `${Math.round(v * 100)}%`;
const LINES = {
  maxHp: v => `+${v} Health`, maxMana: v => `+${v} mana`, armor: v => `+${v} armor`,
  crit: v => `+${pct(v)} crit chance`, dodge: v => `+${pct(v)} dodge`, damage: v => `+${v} weapon damage`,
  spell: v => `+${v} spell damage`, manaOnKill: v => `+${v} mana per kill`, manaOnHit: v => `+${v} mana per basic hit`,
  manaOnHitBurning: v => `+${v} mana per basic hit on a Burning enemy`, wardOnHurt: v => `When hit without Guard, gain ${v} Guard`,
};

export function itemLines(item) {
  const out = [];
  if (item.damage) out.push(`${item.damage[0]}–${item.damage[1]} damage`);
  // A unique's special effect is described in its own words, so skip its plain-stat line.
  const special = new Set(item.unique ? ['manaOnHitBurning', 'wardOnHurt'] : []);
  for (const [k, v] of Object.entries(item.stats)) if (!special.has(k)) out.push(LINES[k] ? LINES[k](v) : `${k} ${v}`);
  if (item.unique) out.push(D.gear.uniques[item.unique].desc);
  return out;
}

export const rarityColor = item => D.gear.rarity[item.rarity].color;
export const sellPrice = item => D.gear.rarity[item.rarity].price + 2 * item.ilvl;
