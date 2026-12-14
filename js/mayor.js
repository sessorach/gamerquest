// Being mayor of Millbrook (data/mayor.json). Partway through the game the
// council names you mayor. From then on the town hall has business for you
// every few trips home: a choice between spending your own gold and supplies
// to keep people happy, or looking after yourself. Townsfolk each have an
// opinion of you, from -100 to 100, and the ones who like you give you
// something back: cheaper potions, more XP, better finds.
import { D } from './data.js';
import { supplyName } from './buildings.js';

const M = () => D.mayor;
export const isMayor = s => !!s?.mayor;
export const folkIds = () => Object.keys(M().folk);

// Gold grows with how far you've got, so the choices still matter late on.
export const goldScale = s => 1 + M().goldScale * Object.values(s.clears || {}).filter(n => n > 0).length;
const scaled = (s, o = {}) => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, k === 'gold' ? Math.round(n * goldScale(s)) : n]));
export const eventDef = id => M().events.find(e => e.id === id);
export const costOf = (s, choice) => scaled(s, choice.cost);
export const gainOf = (s, choice) => scaled(s, choice.gain);

// What you'd pay with: gold, potions from your shelf, or supplies.
const isPotion = k => !!D.items.consumables[k];
const haveOf = (s, k) => k === 'gold' ? s.gold : isPotion(k) ? s.potions?.[k] || 0 : s.supplies?.[k] || 0;
export const canPay = (s, cost) => Object.entries(cost).every(([k, n]) => haveOf(s, k) >= n);
function add(s, k, n) {
  if (k === 'gold') s.gold += n;
  else if (isPotion(k)) s.potions[k] = (s.potions[k] || 0) + n;
  else s.supplies[k] = (s.supplies[k] || 0) + n;
}
export const thingName = k => k === 'gold' ? 'gold' : isPotion(k) ? D.items.consumables[k].name + 's' : supplyName(k);
export const thingsText = o => Object.entries(o).map(([k, n]) => `${n} ${thingName(k)}`).join(', ');

export const opinion = (s, id) => s.mayor?.opinion?.[id] ?? 0;
export function mood(o) {
  const m = M();
  return o >= m.devoted ? 'Devoted' : o >= m.fond ? 'Fond' : o >= 15 ? 'Warm' : o > -15 ? 'Neutral' : o > m.sour ? 'Cool' : 'Sour';
}
// How the whole town feels: the average of everyone's opinion.
export const townMood = s => Math.round(folkIds().reduce((t, id) => t + opinion(s, id), 0) / folkIds().length);

function shift(s, changes) {
  const out = [];
  for (const [who, n] of Object.entries(changes || {})) {
    for (const id of who === 'all' ? folkIds() : [who]) {
      if (!M().folk[id]) continue;
      s.mayor.opinion[id] = Math.max(-100, Math.min(100, opinion(s, id) + n));
    }
    out.push([who, n]);
  }
  return out;
}

// The council names you mayor on your first trip home after clearing 'after'.
export function nominate(s) {
  if (s.mayor || !(s.clears?.[M().after] > 0)) return null;
  s.mayor = { since: s.trips || 0, opinion: Object.fromEntries(folkIds().map(id => [id, M().folk[id].new ? 0 : M().start])), event: null, next: (s.trips || 0) + 1, seen: [], log: [] };
  return 'The council has named you mayor of Millbrook. The town clerk is waiting at the town hall with the first bit of business.';
}

function pickEvent(s) {
  const seen = s.mayor.seen || [], all = M().events;
  // Everything once before anything comes round again.
  let pool = all.filter(e => !seen.includes(e.id));
  if (!pool.length) { s.mayor.seen = []; pool = all.filter(e => e.id !== s.mayor.log.at(-1)?.id); }
  return pool[Math.floor(Math.random() * pool.length)];
}

// Each trip home: opinions drift back towards nothing, a new piece of business
// turns up when it's due, and business left too long gets decided without you.
export function mayorTrip(s) {
  const lines = [], n = nominate(s);
  if (n) lines.push(n);
  if (!s.mayor) return lines;
  const t = s.trips || 0, my = s.mayor, gossip = opinion(s, 'fenwick');
  // Widow Fenwick sets the tone: when she likes you, opinions fade half as fast; when she's sour, twice as fast.
  const drift = gossip >= M().fond ? (t % 2 ? M().drift : 0) : gossip <= M().sour ? M().drift * 2 : M().drift;
  if (!n) for (const id of folkIds()) { const o = opinion(s, id); if (o) my.opinion[id] = o > 0 ? Math.max(0, o - drift) : Math.min(0, o + drift); }
  if (my.event && t - my.event.since >= M().expires) {
    const e = eventDef(my.event.id);
    shift(s, e.ignore.opinion);
    my.log.push({ id: e.id, choice: -1, trip: t });
    lines.push(`Town business: ${e.ignore.result}`);
    my.event = null; my.next = t + M().every;
  }
  if (!my.event && t >= my.next) {
    const e = pickEvent(s);
    my.event = { id: e.id, since: t };
    (my.seen ||= []).push(e.id);
    lines.push(`Town business: ${e.title}. The clerk has it at the town hall.`);
  }
  return lines;
}

// Making a choice: pay its cost, take its gain, and everyone involved remembers.
export function decide(s, i) {
  const my = s.mayor, e = my?.event && eventDef(my.event.id), c = e?.choices[i];
  if (!c) return null;
  const cost = costOf(s, c), gain = gainOf(s, c);
  if (!canPay(s, cost)) return null;
  for (const [k, n] of Object.entries(cost)) add(s, k, -n);
  for (const [k, n] of Object.entries(gain)) add(s, k, n);
  shift(s, c.opinion);
  my.log.push({ id: e.id, choice: i, trip: s.trips || 0 });
  if (my.log.length > 40) my.log.splice(0, my.log.length - 40);
  my.event = null; my.next = (s.trips || 0) + M().every;
  return c.result;
}

// What someone's opinion of you is worth right now: the perk's size, or 0.
// A price perk turns into a markup (negative) when they're sour on you.
export function perkValue(s, id) {
  const f = M().folk[id], p = f?.perk, o = opinion(s, id);
  if (!s?.mayor || !p || p.gossip) return 0;
  if (o >= M().devoted) return p.devoted;
  if (o >= M().fond) return p.fond;
  if (o <= M().sour && p.sour) return -p.sour;
  return 0;
}
// Run bonuses from townsfolk who like you, added to your stats like a town passive.
export function mayorStats(s) {
  const out = {};
  if (!s?.mayor) return out;
  for (const id of folkIds()) { const p = M().folk[id].perk; if (p?.stat) { const v = perkValue(s, id); if (v) out[p.stat] = (out[p.stat] || 0) + v; } }
  return out;
}
// Prices: 'potions' at Peg's, 'gamble' at the smith's. 1 is full price.
export function priceMult(s, kind) {
  const id = folkIds().find(k => M().folk[k].perk?.price === kind);
  return id ? 1 - perkValue(s, id) : 1;
}
export const potionPrice = (s, id) => Math.max(1, Math.round(D.items.consumables[id].price * priceMult(s, 'potions')));
export const mealBonus = s => { const id = folkIds().find(k => M().folk[k].perk?.mealRuns); return id ? perkValue(s, id) : 0; };
export const tokenBonus = s => { const id = folkIds().find(k => M().folk[k].perk?.tokens); return id ? perkValue(s, id) : 0; };

// The perk in words, for the town hall's Townsfolk tab.
const STAT_WORDS = { supplyFind: 'supplies', hpPct: 'Health', xpFind: 'XP earned', goldFind: 'gold found', magicFind: 'magic find', crit: 'crit chance', dodge: 'dodge' };
const pct = v => `${Math.round(v * 100)}%`;
export function perkText(id) {
  const p = M().folk[id].perk;
  if (p.price === 'potions') return `Fond: potions ${pct(p.fond)} cheaper (${pct(p.devoted)} if devoted). Sour: ${pct(p.sour)} dearer.`;
  if (p.price === 'gamble') return `Fond: the smith's tries ${pct(p.fond)} cheaper (${pct(p.devoted)} if devoted). Sour: ${pct(p.sour)} dearer.`;
  if (p.mealRuns) return `Fond: meals last ${p.fond} more run (${p.devoted} if devoted).`;
  if (p.tokens) return `Fond: ${p.fond} more Fisher's Token for each challenge (${p.devoted} if devoted).`;
  if (p.gossip) return 'Fond: everyone\'s opinion of you fades half as fast. Sour: twice as fast.';
  return `Fond: +${pct(p.fond)} ${STAT_WORDS[p.stat]} (+${pct(p.devoted)} if devoted).`;
}
