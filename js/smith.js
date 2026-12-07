// The smithy in town: a few pieces of gear for sale that change after every
// run, gambling on an unknown item for a slot, and reforging an item's
// bonuses. Numbers live in data/town.json under "smith".
import { D } from './data.js';
import { chance } from './rng.js';
import { makeItem, reforge, canReforge, sellPrice } from './gear.js';

const S = () => D.town.smith;

// How good the smith's wares are: the top of the furthest cleared dungeon's
// level range, or the middle of the first dungeon's before any clear.
export function smithIlvl(s) {
  const [lo, hi] = Object.values(D.dungeons)[0].levels;
  let best = Math.floor((lo + hi) / 2);
  for (const [id, d] of Object.entries(D.dungeons)) if (s.clears[id]) best = Math.max(best, d.levels[1]);
  return best;
}

export function restock(s) {
  const ilvl = smithIlvl(s);
  s.smith = { stock: Array.from({ length: S().stock }, () => makeItem(ilvl, chance(S().rareChance) ? 'rare' : 'magic')) };
}

export const buyPrice = it => Math.round(sellPrice(it) * S().priceMult);
export const gamblePrice = s => S().gamble.base + S().gamble.perIlvl * smithIlvl(s);
export const reforgePrice = it => Math.round((S().reforge.base + S().reforge.perIlvl * it.ilvl) * (it.rarity === 'rare' ? S().reforge.rareMult : 1));

// Each returns a message for the player, or null if it couldn't be done.
export function buy(s, uid) {
  const i = s.smith.stock.findIndex(it => it.uid === uid), it = s.smith.stock[i];
  if (!it || s.gold < buyPrice(it)) return null;
  s.gold -= buyPrice(it);
  s.smith.stock.splice(i, 1);
  s.stash.push(it);
  return `You buy ${it.name}. It's in your cottage.`;
}

// Gambling: magic or better, with the usual odds of rare and unique above that.
export function gamble(s, slot) {
  const price = gamblePrice(s);
  if (s.gold < price) return null;
  s.gold -= price;
  const it = makeItem(smithIlvl(s), 'magic', 0, slot);
  s.stash.push(it);
  return { it, msg: `You get ${it.name} (${it.rarity}). It's in your cottage.` };
}

export function reforgeItem(s, it) {
  if (!canReforge(it) || s.gold < reforgePrice(it)) return null;
  s.gold -= reforgePrice(it);
  const old = it.name;
  reforge(it);
  return `${old} is now ${it.name}.`;
}
