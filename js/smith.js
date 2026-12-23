// The smith at the market gambles: pick a slot, pay, and get whatever he
// brings out for it, rolled at his item level, always magic or better, with
// slightly better odds of a rare than a drop. A fixed price per item level, so it's a steady way to burn gold on the
// slot you care about. Numbers live in data/town.json under "smith".
import { D } from './data.js';
import { priceMult } from './mayor.js';
import { makeItem, rerollAffix, affixLine } from './gear.js';

const S = () => D.town.smith;

// How good the smith's wares are: the top of the furthest cleared dungeon's
// level range, or the middle of the first dungeon's before any clear.
export function smithIlvl(s) {
  const [lo, hi] = Object.values(D.dungeons)[0].levels;
  let best = Math.floor((lo + hi) / 2);
  for (const [id, d] of Object.entries(D.dungeons)) if (s.clears[id]) best = Math.max(best, d.levels[1]);
  return best;
}

export const gamblePrice = s => Math.round((S().base + S().perIlvl * smithIlvl(s)) * priceMult(s, 'gamble'));

// A message for the player, or null if it couldn't be done. What you got goes
// to your cottage, and s.smithLast remembers it so the market can show it.
export function gamble(s, slot) {
  const price = gamblePrice(s);
  if (!D.gear.slots.includes(slot) || s.gold < price) return null;
  s.gold -= price; (s.lifetime ||= {}).gambles = (s.lifetime.gambles || 0) + 1; // the Gambler's teacher counts these
  let it = makeItem(smithIlvl(s), 'normal', S().luck, slot);
  while (it.rarity === 'normal') { const m = makeItem(smithIlvl(s), 'magic', 0, slot); if (m.rarity === 'magic') it = m; } // what would have been plain comes out magic
  s.stash.push(it);
  s.smithLast = it.uid;
  return `You pay ${price}g and the smith brings out ${it.name}. It's in your cottage.`;
}

// The enchanter's bench (a Tobin upgrade): the smith swaps one bonus on an item
// for another the slot can roll, at a price that climbs by half each time that
// item is reworked. Meant as the long-run gold sink next to gambling.
export const enchantPrice = it => Math.round((S().enchantBase + S().enchantPerIlvl * (it.ilvl || 1)) * S().enchantGrowth ** (it.enchants || 0));

export function enchant(s, it, i) {
  const price = enchantPrice(it), was = affixLine(it, i);
  if (!was || s.gold < price) return null;
  const now = rerollAffix(it, i);
  if (!now) return null;
  s.gold -= price;
  it.enchants = (it.enchants || 0) + 1;
  return `You pay ${price}g. The smith works ${it.name} over. ${was} is gone, and it has ${now} instead.`;
}
