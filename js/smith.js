// The smith at the market gambles: pick a slot, pay, and get whatever he
// brings out for it, rolled at his item level with slightly better odds than a
// drop. A fixed price per item level, so it's a steady way to burn gold on the
// slot you care about. Numbers live in data/town.json under "smith".
import { D } from './data.js';
import { makeItem } from './gear.js';

const S = () => D.town.smith;

// How good the smith's wares are: the top of the furthest cleared dungeon's
// level range, or the middle of the first dungeon's before any clear.
export function smithIlvl(s) {
  const [lo, hi] = Object.values(D.dungeons)[0].levels;
  let best = Math.floor((lo + hi) / 2);
  for (const [id, d] of Object.entries(D.dungeons)) if (s.clears[id]) best = Math.max(best, d.levels[1]);
  return best;
}

export const gamblePrice = s => Math.round(S().base + S().perIlvl * smithIlvl(s));

// A message for the player, or null if it couldn't be done. What you got goes
// to your cottage, and s.smithLast remembers it so the market can show it.
export function gamble(s, slot) {
  const price = gamblePrice(s);
  if (!D.gear.slots.includes(slot) || s.gold < price) return null;
  s.gold -= price;
  const it = makeItem(smithIlvl(s), 'normal', S().luck, slot);
  s.stash.push(it);
  s.smithLast = it.uid;
  return `You pay ${price}g and the smith brings out ${it.name}. It's in your cottage.`;
}
