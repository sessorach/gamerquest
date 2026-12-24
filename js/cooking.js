// The tavern: Hilde cooks meals from fish, Vegetables, Eggs, Honey and the odd
// dungeon supply. A meal gives its bonus for a few trips (runs), then runs out;
// with 'Keep it coming' she cooks it again on your way home, if you've got the
// ingredients. One meal at a time, two once Tobin builds the kitchen.
// Saves keep s.meals: [{ id, runs }], and s.mealKeep: { id: true }.
import { D, an } from './data.js';
import { mealBonus, nudge, reserveOf } from './mayor.js';
import { talentEffects } from './talents.js';

const ate = s => { (s.lifetime ||= {}).meals = (s.lifetime.meals || 0) + 1; }; // Hilde counts them, before she'll teach you anything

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
export const smokeRuns = s => extraRuns(s) - mealBonus(s);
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
  const m = mealOf(id); pay(s, m.cost); ate(s);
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
    if (!m.run && s.mealKeep?.[m.id] && keeps(s) && def && canPay(s, def.cost)) { pay(s, def.cost); ate(s); m.runs = def.runs + extraRuns(s); lines.push(`Hilde cooked another ${def.name} for you.`); }
    else if (def) lines.push(`Your ${def.name} has worn off.${s.mealKeep?.[m.id] && keeps(s) ? ' You were short of ingredients for another.' : ''}`);
  }
  s.meals = activeMeals(s);
  return lines;
}

// What your meals add to your runs, keyed like a building's 'run'.
export function mealEffects(s) {
  const e = {}, more = 1 + (talentEffects(s).wellFed || 0); // the Publican's Well Fed
  for (const m of activeMeals(s)) for (const [k, v] of Object.entries(defOf(m).run)) e[k] = (e[k] || 0) + v * more;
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
  if (creelHas(s, sp.rare) < 0) { const c = D.fishing.catches[sp.rare]; return `You need ${c.proper ? c.name : an(c.name)} in your creel.`; }
  if (activeMeals(s).length >= mealSlots(s)) return 'Your table is full. Wait for a meal to run out.';
  if (!canPay(s, mealOf(sp.base).cost)) return 'You don\'t have the ingredients.';
  return null;
}
export function cookSpecial(s) {
  if (whyNotSpecial(s)) return false;
  const sp = s.special, m = specialMeal(s);
  pay(s, m.cost); ate(s); s.fish.creel.splice(creelHas(s, sp.rare), 1);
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

// ---- Hilde's order board ----
// Townsfolk order meals: "2 Crab Boils for the night watch, within 5 trips".
// Hilde cooks them from your supplies and sends them out; you get gold, and
// goodwill with whoever ordered once you're mayor. A missed order just goes
// away, so it's never a loss. Saves keep s.orders: [{ meal, n, until, gold, who }],
// s.orderNext (trip when the next one comes in) and s.ordersDone.
const OR = () => C().orders;
const shipValue = cost => Object.entries(cost).reduce((t, [k, n]) => t + n * (D.farm.ship?.[k] ?? OR().unknownPrice), 0);
export const orderPay = (id, n) => n * Math.max(OR().minGold, Math.round(shipValue(mealOf(id).cost) * OR().payMult / 5) * 5);
export const orderCost = o => Object.fromEntries(Object.entries(mealOf(o.meal).cost).map(([k, v]) => [k, v * o.n]));
const roll = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
function newOrder(s) {
  const trips = s.trips || 0, taken = (s.orders || []).map(o => o.meal);
  const meals = menu(s).map(([id]) => id).filter(id => id !== 'feast' && !taken.includes(id));
  const folk = Object.keys(OR().for).filter(id => id !== 'hilde' || Math.random() < 0.3);
  if (!meals.length) return null;
  const meal = meals[Math.floor(Math.random() * meals.length)], n = roll(OR().count);
  return { meal, n, until: trips + roll(OR().deadline), gold: orderPay(meal, n), who: folk[Math.floor(Math.random() * folk.length)] };
}
// Drops missed orders and takes new ones. Returns the list.
export function orders(s) {
  if (!tavernOpen(s)) return [];
  const trips = s.trips || 0;
  s.orders = (s.orders || []).filter(o => o.until > trips && mealOf(o.meal));
  // The first look fills the board; after that one comes in every few trips, catching up if you've been away.
  if (s.orderNext == null) s.orderNext = trips - OR().every * (OR().max - 1);
  while (s.orders.length < OR().max && trips >= s.orderNext) {
    const o = newOrder(s); if (!o) break;
    s.orders.push(o); s.orderNext += OR().every;
  }
  if (s.orderNext <= trips) s.orderNext = trips + OR().every;
  return s.orders;
}
export const orderLeft = (s, o) => Math.max(0, o.until - (s.trips || 0));
export const whoName = id => D.mayor?.folk?.[id]?.name || id;
export function whyNotOrder(s, i) {
  const o = orders(s)[i];
  if (!o) return 'That order is gone.';
  if (!canPay(s, orderCost(o))) return 'You don\'t have the ingredients.';
  return null;
}
export function fillOrder(s, i) {
  if (whyNotOrder(s, i)) return null;
  const o = s.orders[i];
  pay(s, orderCost(o)); s.gold += o.gold;
  let goodwill = 0;
  if (s.mayor && D.mayor?.folk?.[o.who]) {
    const before = s.mayor.opinion?.[o.who] || 0;
    nudge(s, { [o.who]: OR().goodwill }); goodwill = (s.mayor.opinion[o.who] || 0) - before;
  }
  s.orders.splice(i, 1); s.ordersDone = (s.ordersDone || 0) + 1;
  return { ...o, goodwill };
}

// The order spike: each trip home, send out every order you can fill that pays at
// least s.orderMin gold, never cooking below your deputy's reserves.
export const ORDER_MINS = [0, 50, 100, 200, 400];
export function runOrders(s) {
  const out = [];
  for (let i = orders(s).length - 1; i >= 0; i--) {
    const o = s.orders[i], cost = orderCost(o);
    if (o.gold < (s.orderMin || 0)) continue;
    if (!Object.entries(cost).every(([k, n]) => (s.supplies?.[k] || 0) - n >= reserveOf(s, k))) continue;
    const r = fillOrder(s, i); if (r) out.push(r);
  }
  return out;
}
