// The tavern: Hilde cooks meals from fish, Vegetables, Eggs, Honey and the odd
// dungeon supply. A meal gives its bonus for a few trips (runs), then runs out;
// with 'Keep it coming' she cooks it again on your way home, if you've got the
// ingredients. One meal at a time, two once Tobin builds the kitchen.
// Saves keep s.meals: [{ id, runs }], and s.mealKeep: { id: true }.
import { D } from './data.js';
import { mealBonus } from './mayor.js';

const C = () => D.cooking;
const has = (s, id) => !!s.upgrades?.includes(id);
export const mealOf = id => C().meals[id];
export const tavernOpen = s => has(s, 'tavern');
export const mealSlots = s => !tavernOpen(s) ? 0 : has(s, 'tavern2') ? C().kitchenSlots : C().slots;
export const menu = s => Object.entries(C().meals).filter(([, m]) => !m.needs || has(s, m.needs));
// A meal on your table: a menu meal by id, or Hilde's special, which carries its own name and bonus.
const defOf = x => x.run ? x : mealOf(x.id);
export const activeMeals = s => (s.meals || []).filter(m => m.runs > 0 && defOf(m));
// The Smokehouse makes every meal last longer.
export const extraRuns = s => (s.buildings || []).reduce((n, b) => n + (D.buildings.buildings[b.id]?.mealRuns || 0), 0) + mealBonus(s);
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

// Keep it coming works through the dumbwaiter gadget (chorecook, switched on).
export const keeps = s => (s.upgrades?.includes('chorecook') || globalThis.GQ_UNLOCK_ALL) && s.chores?.chorecook !== false;
// Coming home: each meal has one run fewer. One that runs out is cooked again
// if you asked for that and have the ingredients. Returns lines for the summary.
export function mealTrip(s) {
  const lines = [];
  for (const m of s.meals || []) {
    m.runs--;
    if (m.runs > 0) continue;
    const def = defOf(m);
    if (!m.run && s.mealKeep?.[m.id] && keeps(s) && def && canPay(s, def.cost)) { pay(s, def.cost); m.runs = def.runs + extraRuns(s); lines.push(`Hilde cooked another ${def.name} for you.`); }
    else if (def) lines.push(`Your ${def.name} has worn off.${s.mealKeep?.[m.id] && keeps(s) ? ' You were short of ingredients for another.' : ''}`);
  }
  s.meals = activeMeals(s);
  return lines;
}

// What your meals add to your runs, keyed like a building's 'run'.
export function mealEffects(s) {
  const e = {};
  for (const m of activeMeals(s)) for (const [k, v] of Object.entries(defOf(m).run)) e[k] = (e[k] || 0) + v;
  return e;
}

// ---- Hilde's special ----
// Every few trips home she picks a meal from the menu and a rare fish to make
// it with. Bring her that fish from your creel and she makes it at twice the
// bonus for a couple more runs; or she'll buy the fish off you, at twice what
// the Fisher pays. Saves keep s.special: { base, rare, until, done }.
const SP = () => C().special;
export function special(s) {
  const trips = s.trips || 0;
  if (!tavernOpen(s)) return null;
  if (!s.special || trips >= s.special.until || !mealOf(s.special.base)) {
    const meals = menu(s).filter(([id]) => id !== 'feast').map(([id]) => id);
    const rares = Object.entries(D.fishing.catches).filter(([, c]) => c.kind === 'rare' && !c.after).map(([id]) => id);
    const caught = rares.filter(id => s.fish?.counts?.[id]);
    const pickOne = l => l[Math.floor(Math.random() * l.length)];
    s.special = { base: pickOne(meals), rare: pickOne(caught.length && Math.random() < 0.7 ? caught : rares), until: trips + SP().every };
  }
  return s.special;
}
export const specialLeft = s => Math.max(0, (s.special?.until || 0) - (s.trips || 0));
const creelHas = (s, id) => (s.fish?.creel || []).findIndex(x => x.id === id);
export function specialMeal(s) {
  const sp = special(s), base = mealOf(sp.base), rare = D.fishing.catches[sp.rare];
  return { name: `${base.name} with ${rare.name}`, cost: base.cost, runs: base.runs + SP().extraRuns,
    run: Object.fromEntries(Object.entries(base.run).map(([k, v]) => [k, v * SP().bonus])) };
}
export function whyNotSpecial(s) {
  const sp = special(s);
  if (!sp) return 'The tavern is shut.';
  if (sp.done) return 'You\'ve had this one. Hilde will think of something new.';
  if (creelHas(s, sp.rare) < 0) { const c = D.fishing.catches[sp.rare]; return `You need ${c.proper ? c.name : `a ${c.name}`} in your creel.`; }
  if (activeMeals(s).length >= mealSlots(s)) return 'Your table is full. Wait for a meal to run out.';
  if (!canPay(s, mealOf(sp.base).cost)) return 'You don\'t have the ingredients.';
  return null;
}
export function cookSpecial(s) {
  if (whyNotSpecial(s)) return false;
  const sp = s.special, m = specialMeal(s);
  pay(s, m.cost); s.fish.creel.splice(creelHas(s, sp.rare), 1);
  s.meals = activeMeals(s);
  s.meals.push({ id: 'special', name: m.name, run: m.run, runs: m.runs + extraRuns(s) });
  sp.done = true;
  return true;
}
// She buys the special's fish instead, once per special.
export function sellSpecial(s) {
  const sp = special(s), k = creelHas(s, sp?.rare);
  if (!sp || sp.done || k < 0) return 0;
  s.fish.creel.splice(k, 1); sp.done = true;
  const gold = D.fishing.catches[sp.rare].sell * SP().buyMult;
  s.gold += gold; return gold;
}
