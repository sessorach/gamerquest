// The tavern: Hilde cooks meals from fish, Vegetables, Eggs, Honey and the odd
// dungeon supply. A meal gives its bonus for a few trips (runs), then runs out;
// with 'Keep it coming' she cooks it again on your way home, if you've got the
// ingredients. One meal at a time, two once Tobin builds the kitchen.
// Saves keep s.meals: [{ id, runs }], and s.mealKeep: { id: true }.
import { D } from './data.js';

const C = () => D.cooking;
const has = (s, id) => !!s.upgrades?.includes(id);
export const mealOf = id => C().meals[id];
export const tavernOpen = s => has(s, 'tavern');
export const mealSlots = s => !tavernOpen(s) ? 0 : has(s, 'tavern2') ? C().kitchenSlots : C().slots;
export const menu = s => Object.entries(C().meals).filter(([, m]) => !m.needs || has(s, m.needs));
export const activeMeals = s => (s.meals || []).filter(m => m.runs > 0 && mealOf(m.id));
// The Smokehouse makes every meal last longer.
export const extraRuns = s => (s.buildings || []).reduce((n, b) => n + (D.buildings.buildings[b.id]?.mealRuns || 0), 0);
export const canPay = (s, cost) => Object.entries(cost).every(([k, n]) => k === 'gold' ? s.gold >= n : (s.supplies?.[k] || 0) >= n);
const pay = (s, cost) => { for (const [k, n] of Object.entries(cost)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; } };

// Why you can't order a meal right now, or null if you can.
export function whyNotCook(s, id) {
  const m = mealOf(id);
  if (!m || (m.needs && !has(s, m.needs))) return 'Hilde can\'t make that yet.';
  const on = activeMeals(s);
  if (!on.some(x => x.id === id) && on.length >= mealSlots(s)) return 'Your table is full. Wait for a meal to run out.';
  if (!canPay(s, m.cost)) return 'You don\'t have the ingredients.';
  return null;
}

// Order a meal. Ordering one that's already going tops it up.
export function cook(s, id) {
  if (whyNotCook(s, id)) return false;
  const m = mealOf(id); pay(s, m.cost);
  s.meals = activeMeals(s);
  const on = s.meals.find(x => x.id === id);
  if (on) on.runs += m.runs + extraRuns(s); else s.meals.push({ id, runs: m.runs + extraRuns(s) });
  return true;
}

// Coming home: each meal has one run fewer. One that runs out is cooked again
// if you asked for that and have the ingredients. Returns lines for the summary.
export function mealTrip(s) {
  const lines = [];
  for (const m of s.meals || []) {
    m.runs--;
    if (m.runs > 0) continue;
    const def = mealOf(m.id);
    if (s.mealKeep?.[m.id] && def && canPay(s, def.cost)) { pay(s, def.cost); m.runs = def.runs + extraRuns(s); lines.push(`Hilde cooked another ${def.name} for you.`); }
    else if (def) lines.push(`Your ${def.name} has worn off.${s.mealKeep?.[m.id] ? ' You were short of ingredients for another.' : ''}`);
  }
  s.meals = activeMeals(s);
  return lines;
}

// What your meals add to your runs, keyed like a building's 'run'.
export function mealEffects(s) {
  const e = {};
  for (const m of activeMeals(s)) for (const [k, v] of Object.entries(mealOf(m.id).run)) e[k] = (e[k] || 0) + v;
  return e;
}
