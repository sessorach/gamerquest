// Big things to spend gold on, once the early buying is done (data/gold.json):
// the Trader's cart and crates, the smith's commissions, a town feast, your
// statue in the square, and the room upstairs in your cottage. None of them is
// ever needed to get further, and none of them runs out on you while you're away
// (Sabine holds an item if you ask).
// Saves keep s.cart: { item, until, held, sold }, s.crates: { at, n } (n sold as of 'at' on the floors clock),
// s.feast: { n, runs }, s.statue: { size, line } and s.upstairs: ['stairs', ...].
import { D } from './data.js';
import { makeUnique, makeCommission, commissionKinds, commissionBonuses } from './gear.js';
import { smithIlvl, gamblePrice } from './smith.js';
import { nudge } from './mayor.js';

const B = () => D.gold;
const cleared = (s, id) => (s.clears?.[id] || 0) > 0 || !!globalThis.GQ_UNLOCK_ALL;
const trips = s => s.trips || 0;
const pay = (s, n) => { if (s.gold < n) return false; s.gold -= n; return true; };

// ---- the Trader's cart ----
export const traderOpen = s => cleared(s, B().cart.after);
const cartPool = ilvl => Object.entries(D.gear.uniques).filter(([, u]) => !u.noDrop && !u.noRandom && ilvl >= (u.minIlvl || 0)).map(([id]) => id);
export const cartPrice = it => Math.max(B().cart.min, Math.min(B().cart.max, Math.round((B().cart.base + B().cart.perIlvl * it.ilvl) / 100) * 100));
// What's on it now. A new item once its time's up, one you don't have if there is one.
export function cart(s) {
  if (!traderOpen(s)) return null;
  const c = s.cart;
  if (c && (c.held || trips(s) < c.until)) return c;
  const ilvl = smithIlvl(s), pool = cartPool(ilvl), last = c?.last;
  const mine = new Set([...(s.stash || []), ...(s.vault || []), ...Object.values(s.equip || {})].map(it => it?.unique).filter(Boolean));
  const fresh = pool.filter(id => id !== last && !mine.has(id)), from = fresh.length ? fresh : pool;
  const id = from[Math.floor(Math.random() * from.length)];
  s.cart = { item: makeUnique(id, ilvl), until: trips(s) + B().cart.every, last: id, line: Math.floor(Math.random() * B().cart.lines.length) };
  return s.cart;
}
export const cartLeft = s => Math.max(0, (s.cart?.until || 0) - trips(s));
export function holdCart(s) {
  const c = cart(s); if (!c || c.sold) return;
  c.held = !c.held;
  if (!c.held) c.until = Math.max(c.until, trips(s) + 1); // letting go never makes it vanish on the spot
}
export function buyCart(s) {
  const c = cart(s);
  if (!c || c.sold || !pay(s, cartPrice(c.item))) return null;
  const it = c.item;
  s.stash.push(it); c.sold = true; c.held = false; c.until = trips(s) + B().cart.every;
  return it;
}

// ---- her crates ----
const road = () => Object.keys(D.dungeons);
export const crateKinds = s => Object.entries(D.buildings.supplies).filter(([, v]) => v.dungeon && !v.ingredient && cleared(s, v.dungeon)).map(([id]) => id);
export const cratePrice = id => B().crates.base + B().crates.step * Math.max(0, road().indexOf(D.buildings.supplies[id].dungeon));
// More come in with every floor you clear, up to a full load.
const cratesSold = s => s.crates?.at == null ? 0 : Math.max(0, s.crates.n - B().crates.perFloor * Math.max(0, (s.clock || 0) - s.crates.at));
export const cratesLeft = s => B().crates.most - cratesSold(s);
export function buyCrate(s, id, n = 1) {
  if (!traderOpen(s) || !crateKinds(s).includes(id)) return 0;
  n = Math.min(n, cratesLeft(s), Math.floor(s.gold / cratePrice(id)));
  if (n <= 0) return 0;
  pay(s, n * cratePrice(id));
  s.crates = { at: s.clock || 0, n: cratesSold(s) + n };
  (s.supplies ||= {})[id] = (s.supplies[id] || 0) + n;
  return n;
}

// ---- the smith's commissions ----
export const commissionPrice = s => gamblePrice(s) * B().commission.mult;
export { commissionKinds, commissionBonuses };
export function commission(s, kind, affix) {
  if (!commissionBonuses(kind).some(([id]) => id === affix) || !pay(s, commissionPrice(s))) return null;
  const it = makeCommission(smithIlvl(s), kind, affix);
  it.made = true; if (s.name) it.name = `${s.name}'s ${D.gear.bases[it.base].name}`; // selling everything at once leaves these alone
  s.stash.push(it); s.smithLast = it.uid;
  return it;
}

// ---- the town feast ----
export const feastPrice = s => Math.min(B().feast.max, Math.round(B().feast.price * B().feast.growth ** (s.feast?.n || 0) / 100) * 100);
export const feastRuns = s => s.feast?.runs || 0;
export function holdFeast(s) {
  if (feastRuns(s) > 0 || !pay(s, feastPrice(s))) return null;
  const F = B().feast, n = s.feast?.n || 0;
  s.feast = { n: n + 1, runs: F.runs };
  nudge(s, { all: F.opinion }); // only once you're mayor
  return F.toasts[n % F.toasts.length];
}
export const feastEffects = s => feastRuns(s) > 0 ? { rareFind: B().feast.rareFind } : {};
// Coming home: one run fewer. Returns lines for the summary.
export function feastTrip(s) {
  if (!feastRuns(s)) return [];
  s.feast.runs--;
  return s.feast.runs ? [] : ['People have stopped talking about your feast. You\'re back to finding the usual amount of rare gear.'];
}

// ---- your statue ----
export const statueSize = s => s.statue?.size || 0; // 0: just the plinth
export const nextStatue = s => B().statue.sizes[statueSize(s)] || null;
export function buyStatue(s) {
  const n = nextStatue(s);
  if (!n || !cleared(s, B().statue.after) || !pay(s, n.gold)) return null;
  s.statue = { line: '', ...s.statue, size: statueSize(s) + 1 };
  return n;
}
export const carve = (s, line) => { if (statueSize(s)) s.statue.line = String(line).trim().slice(0, B().statue.maxLine); };
// What someone in town makes of it, or null.
export const statueLine = (s, name) => B().statue.says[name]?.[statueSize(s) - 1] || null;

// ---- upstairs ----
export const hasUp = (s, id) => !!s.upstairs?.includes(id);
export const upstairsItem = id => id === 'stairs' ? B().upstairs.stairs : B().upstairs.rooms.find(r => r.id === id);
export function buyUpstairs(s, id) {
  const it = upstairsItem(id);
  if (!it || hasUp(s, id) || (id !== 'stairs' && !hasUp(s, 'stairs')) || !pay(s, it.gold)) return null;
  (s.upstairs ||= []).push(id);
  return it;
}
