// The smithy in town: one piece of gear for each slot, new every time you
// come back from a dungeon. Rerolling the whole stock costs gold, more each
// time, and the price resets when you next head into a dungeon. Numbers live
// in data/town.json under "smith".
import { D } from './data.js';
import { makeItem, sellPrice } from './gear.js';

const S = () => D.town.smith;

// How good the smith's wares are: the top of the furthest cleared dungeon's
// level range, or the middle of the first dungeon's before any clear.
export function smithIlvl(s) {
  const [lo, hi] = Object.values(D.dungeons)[0].levels;
  let best = Math.floor((lo + hi) / 2);
  for (const [id, d] of Object.entries(D.dungeons)) if (s.clears[id]) best = Math.max(best, d.levels[1]);
  return best;
}

// One item for each slot, rarity rolled the usual way.
export function restock(s, rerolls = 0) {
  const ilvl = smithIlvl(s);
  s.smith = { stock: D.gear.slots.map(slot => makeItem(ilvl, 'normal', 0, slot)), rerolls };
}

export const buyPrice = it => Math.round(sellPrice(it) * S().priceMult);
export const rerollPrice = s => Math.round((S().reroll.base + S().reroll.perIlvl * smithIlvl(s)) * S().reroll.growth ** (s.smith?.rerolls || 0));

// Each returns a message for the player, or null if it couldn't be done.
export function buy(s, uid) {
  const i = s.smith.stock.findIndex(it => it.uid === uid), it = s.smith.stock[i];
  if (!it || s.gold < buyPrice(it)) return null;
  s.gold -= buyPrice(it);
  s.smith.stock.splice(i, 1);
  s.stash.push(it);
  return `You buy ${it.name}. It's in your cottage.`;
}

export function reroll(s) {
  const price = rerollPrice(s);
  if (s.gold < price) return null;
  s.gold -= price;
  restock(s, (s.smith?.rerolls || 0) + 1);
  return `The smith clears the shelves and brings out a new lot for ${price}g.`;
}
