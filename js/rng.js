// Luck. In a lesson at the Practical (js/practical.js) there isn't any: a roll lands in the middle, a chance under a sure thing
// doesn't come off, and anything that throws dice gets the lesson's own list of throws.
let fair = null; // gives back false, or the next throw as 0 to 1
export const fairDice = f => { fair = f; };
export const rnd = () => { const v = fair?.(true); return v == null || v === false ? Math.random() : v; };
const level = () => fair?.(false) ?? false;
export const rint = (a, b) => level() ? Math.round((a + b) / 2) : a + Math.floor(Math.random() * (b - a + 1));
export const pick = a => a[level() ? 0 : Math.floor(Math.random() * a.length)];
export const chance = p => level() ? p >= 1 : Math.random() < p;

// Pick a key from { key: weight, ... }.
export function weighted(table) {
  const entries = Object.entries(table);
  let roll = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) if ((roll -= w) < 0) return k;
  return entries[entries.length - 1][0];
}
