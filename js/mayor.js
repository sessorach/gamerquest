// Being mayor of Millbrook (data/mayor.json). Partway through the game the
// council names you mayor. From then on the town hall has business for you
// every few trips home, which waits for you in a queue: a choice between spending your own gold and supplies
// to keep people happy, or looking after yourself. Townsfolk each have an
// opinion of you, from -100 to 100, and the ones who like you give you
// something back: cheaper potions, more XP, better finds.
import { D } from './data.js';
import { supplyName } from './buildings.js';

const M = () => D.mayor;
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
export const thingName = (k, n = 2) => k === 'gold' ? 'gold' : isPotion(k) ? D.items.consumables[k].name + (n === 1 ? '' : 's') : supplyName(k, n);
export const thingsText = o => Object.entries(o).map(([k, n]) => `${n} ${thingName(k, n)}`).join(', ');

export const opinion = (s, id) => s.mayor?.opinion?.[id] ?? 0;
export function mood(o) {
  const m = M();
  return o >= m.devoted ? 'Devoted' : o >= m.fond ? 'Fond' : o >= 15 ? 'Warm' : o > -15 ? 'Neutral' : o > m.sour ? 'Cool' : 'Sour';
}
// How the whole town feels: the average of everyone's opinion.
export const townMood = s => Math.round(folkIds().reduce((t, id) => t + opinion(s, id), 0) / folkIds().length);

// Widow Fenwick spreads word: when she's Fond, every goodwill you earn with
// someone else counts 1 more; when she's Sour, 1 less.
export function gossip(s, id, n) {
  if (id === 'fenwick' || n <= 0) return n;
  const g = opinion(s, 'fenwick');
  return g >= M().fond ? n + 1 : g <= M().sour ? Math.max(0, n - 1) : n;
}
// Change someone's opinion of you ('all' for everyone), after Fenwick's word.
export function nudge(s, changes) {
  if (!s.mayor) return;
  s.mayor.opinion ||= {};
  for (const [who, n] of Object.entries(changes || {}))
    for (const id of who === 'all' ? folkIds() : [who]) if (M().folk[id]) s.mayor.opinion[id] = Math.max(-100, Math.min(100, opinion(s, id) + gossip(s, id, n)));
}
function shift(s, changes) {
  const out = [];
  for (const [who, n] of Object.entries(changes || {})) {
    for (const id of who === 'all' ? folkIds() : [who]) {
      if (!M().folk[id]) continue;
      s.mayor.opinion[id] = Math.max(-100, Math.min(100, opinion(s, id) + gossip(s, id, n)));
    }
    out.push([who, n]);
  }
  return out;
}

// The council names you mayor on your first trip home after clearing 'after'.
export function nominate(s) {
  if (s.mayor || !(s.clears?.[M().after] > 0)) return null;
  s.mayor = { since: s.trips || 0, opinion: Object.fromEntries(folkIds().map(id => [id, M().folk[id].new ? 0 : M().start])), queue: [], next: (s.trips || 0) + 1, log: [], decided: 0 };
  return 'The council has named you mayor of Millbrook. The town clerk is waiting at the town hall with the first bit of business.';
}

// How likely an event is to turn up next, given the state of the town, and the clerk's
// reason. Sour people make trouble; a glum town brings town-wide business; a full purse
// brings people asking for money and an empty one fewer; a glut of a supply brings people
// who've heard you have it; business you've just dealt with comes round less.
export function eventWeight(s, e) {
  const W = M().weights, my = s.mayor, why = [];
  let w = e.weight ?? 1;
  const people = new Set(), costs = new Set(); let gold = false;
  for (const c of e.choices) { Object.keys(c.opinion || {}).forEach(k => people.add(k)); Object.keys(c.cost || {}).forEach(k => k === 'gold' ? gold = true : costs.add(k)); }
  const sour = [...people].filter(k => k !== 'all' && M().folk[k] && opinion(s, k) <= M().sour);
  if (sour.length) { w *= W.sourPerson ** sour.length; why.push(`${sour.map(k => M().folk[k].name).join(' and ')} ${sour.length > 1 ? 'are' : 'is'} sore with you`); }
  if (people.has('all') && townMood(s) <= M().sour) { w *= W.moodLow; why.push('the whole town is in a mood'); }
  if (gold && s.gold >= W.richGold) { w *= W.rich; why.push('word is your purse is full'); }
  if (gold && s.gold < W.poorGold) w *= W.poor;
  const glut = [...costs].filter(k => (s.supplies?.[k] || 0) >= W.glutAt);
  if (glut.length) { w *= W.glut; why.push(`everyone knows you've ${glut.map(k => supplyName(k)).join(' and ')} to spare`); }
  if ((my?.log || []).slice(-W.recentN).some(l => l.id === e.id)) w *= W.recent;
  return { w, why: why[0] || '' };
}
// Something off the list, weighted by eventWeight: never one that's already waiting, or the one you just decided.
function pickEvent(s, rnd = Math.random) {
  const my = s.mayor, waiting = my.queue.map(q => q.id), last = my.log.at(-1)?.id;
  const random = M().events.filter(e => !e.follow); // follow-ups only come from an earlier choice
  // A story that's still going doesn't start again: nothing whose follow-up is on the desk or on its way.
  const live = [...waiting, ...(my.pending || []).map(f => f.id)];
  const going = (e, seen = []) => live.includes(e.id) || e.choices.some(c => c.next && !seen.includes(c.next) && eventDef(c.next) && going(eventDef(c.next), [...seen, c.next]));
  let pool = random.filter(e => !going(e) && e.id !== last);
  if (!pool.length) pool = random.filter(e => !waiting.includes(e.id));
  if (!pool.length) return null;
  const ws = pool.map(e => eventWeight(s, e).w), total = ws.reduce((a, b) => a + b, 0);
  let r = rnd() * total;
  for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) return pool[i]; }
  return pool.at(-1);
}
export { pickEvent };
export const queueOf = s => s.mayor?.queue || [];

// Each trip home: a new piece of business joins the queue when it's due.
// Opinions don't fade: idling never costs you goodwill. Nothing is ever decided without you,
// unless you've hired a deputy and told them to.
export function mayorTrip(s) {
  const lines = [], n = nominate(s);
  if (n) lines.push(n);
  if (!s.mayor) return lines;
  const t = s.trips || 0, my = s.mayor;
  my.queue ||= [];
  if (my.event) { my.queue.push(my.event); delete my.event; } // saves from before the queue
  // Follow-ups from earlier choices arrive when they're due, as long as there's room on the desk.
  for (const f of [...(my.pending || [])]) {
    if (t < f.at || my.queue.length >= M().queueMax) continue;
    my.pending.splice(my.pending.indexOf(f), 1);
    if (my.queue.some(q => q.id === f.id)) continue;
    my.queue.push({ id: f.id, since: t });
    lines.push(`Town business: ${eventDef(f.id).title}. It follows on from something you decided. The clerk has it at the town hall.`);
  }
  if (t >= my.next) {
    my.next = t + M().every;
    const e = my.queue.length < M().queueMax && pickEvent(s);
    if (e) { my.queue.push({ id: e.id, since: t, why: eventWeight(s, e).why }); lines.push(`Town business: ${e.title}. The clerk has it at the town hall.`); }
  }
  lines.push(...deputyTrip(s));
  const w = my.queue.length;
  if (w && !lines.some(l => l.startsWith('Town business'))) lines.push(`${w} piece${w === 1 ? '' : 's'} of town business waiting at the town hall.`);
  return lines;
}

// Making a choice on a piece of business in the queue: pay its cost, take its
// gain, and everyone involved remembers.
export function decide(s, i, qi = 0, by = null) {
  const my = s.mayor, q = my?.queue?.[qi], e = q && eventDef(q.id), c = e?.choices[i];
  if (!c) return null;
  const cost = costOf(s, c), gain = gainOf(s, c);
  if (!canPay(s, cost)) return null;
  for (const [k, n] of Object.entries(cost)) add(s, k, -n);
  for (const [k, n] of Object.entries(gain)) add(s, k, n);
  shift(s, c.opinion);
  // Some choices have consequences: a follow-up turns up a few trips later.
  if (c.next && eventDef(c.next)) (my.pending ||= []).push({ id: c.next, at: (s.trips || 0) + (c.nextIn || 4) });
  my.log.push({ id: e.id, choice: i, trip: s.trips || 0, ...(by ? { by } : {}) });
  if (my.log.length > 40) my.log.splice(0, my.log.length - 40);
  if (!by) my.decided = (my.decided || 0) + 1;
  my.queue.splice(qi, 1);
  return c.result;
}

// The deputy: hired once you've decided enough business yourself.
const DEP = () => M().deputy;
export function whyNotDeputy(s) {
  if (!s.mayor) return 'You\'re not the mayor.';
  if (s.mayor.deputy) return 'You already have one.';
  const left = DEP().after - (s.mayor.decided || 0);
  if (left > 0) return `The clerk wants to see you decide ${left} more piece${left === 1 ? '' : 's'} of business yourself first.`;
  if (!canPay(s, DEP().cost)) return `You need ${thingsText(DEP().cost)}.`;
  return null;
}
// The deputy's add-ons, bought at the town hall.
export const hasAddon = (s, id) => !!s.mayor?.deputy?.addons?.includes(id);
export function whyNotAddon(s, id) {
  const a = DEP().addons[id];
  if (!a || !s.mayor?.deputy) return 'Hire a deputy first.';
  if (hasAddon(s, id)) return 'You have it.';
  return canPay(s, a.cost) ? null : `You need ${thingsText(a.cost)}.`;
}
export function buyAddon(s, id) {
  if (whyNotAddon(s, id)) return false;
  for (const [k, n] of Object.entries(DEP().addons[id].cost)) add(s, k, -n);
  (s.mayor.deputy.addons ||= []).push(id);
  return true;
}
export const keepGold = s => hasAddon(s, 'purse') ? s.mayor.deputy.keepGold ?? DEP().keep : DEP().keep;
export const reserveOf = (s, k) => hasAddon(s, 'stores') ? s.mayor.deputy.reserve?.[k] || 0 : 0;
// Standing orders give everyone a target; without them, friends are kept Fond and everyone else ignored.
export function targetOf(s, id) {
  const d = s.mayor?.deputy;
  if (hasAddon(s, 'orders') && d.targets?.[id]) return d.targets[id];
  return (d?.friends || DEP().friends).includes(id) ? 'fond' : 'none';
}
// Everything business can ask you to pay with, for the stores add-on.
export const businessThings = () => [...new Set(M().events.flatMap(e => e.choices.flatMap(c => Object.keys(c.cost || {}))))].filter(k => k !== 'gold');
export function setDeputy(s, what, key, value) {
  const d = s.mayor?.deputy;
  if (!d) return;
  if (what === 'keepGold' && hasAddon(s, 'purse')) d.keepGold = +value;
  if (what === 'reserve' && hasAddon(s, 'stores')) (d.reserve ||= {})[key] = +value;
  if (what === 'target' && hasAddon(s, 'orders') && M().folk[key] && DEP().addons.orders.targets[value]) (d.targets ||= {})[key] = value;
}
export function toggleFriend(s, id) {
  const d = s.mayor?.deputy;
  if (!d || !M().folk[id]) return;
  d.friends ||= [...DEP().friends];
  d.friends = d.friends.includes(id) ? d.friends.filter(x => x !== id) : [...d.friends, id];
}
export function hireDeputy(s) {
  if (whyNotDeputy(s)) return false;
  for (const [k, n] of Object.entries(DEP().cost)) add(s, k, -n);
  s.mayor.deputy = { mode: 'off', friends: [...DEP().friends] };
  return true;
}
// What a choice costs, counted in gold: supplies at what the Shipping Bin pays, potions at Peg's price.
const worth = (k, n) => n * (k === 'gold' ? 1 : isPotion(k) ? D.items.consumables[k].price : D.farm?.ship?.[k] ?? 15);
const valueOf = o => Object.entries(o).reduce((t, [k, n]) => t + worth(k, n), 0);
const goodwill = c => Object.entries(c.opinion || {}).reduce((t, [k, n]) => t + n * (k === 'all' ? folkIds().length : 1), 0);
// Which choice the deputy would make on this business, or -1 to leave it for you.
export function deputyPick(s, id, mode = s.mayor?.deputy?.mode) {
  const e = eventDef(id);
  if (!e || !mode || mode === 'off') return -1;
  const opts = e.choices.map((c, i) => {
    const cost = costOf(s, c), net = valueOf(cost) - valueOf(gainOf(s, c));
    // The deputy never spends below what you've told them to keep: gold, and with the stores add-on, each supply.
    const ok = canPay(s, cost) && s.gold - (cost.gold || 0) >= Math.min(keepGold(s), s.gold)
      && Object.entries(cost).every(([k, n]) => k === 'gold' || haveOf(s, k) - n >= reserveOf(s, k));
    return { i, ok, net, good: goodwill(c) };
  }).filter(o => o.ok);
  if (!opts.length) return -1;
  // Keep my friends: goodwill for the people you picked counts while they're short of comfortably Fond,
  // and anything that would cost them goodwill always counts. Everyone else is treated Stingy.
  // Each friend's line: the plain friends list keeps them Fond; standing orders set it per person.
  const lineOf = id => { const t = targetOf(s, id); return t === 'none' ? null : t === 'notsour' ? M().sour : t === 'devoted' ? M().devoted : M().fond; };
  const forFriends = c => Object.entries(c.opinion || {}).reduce((t, [k, n]) => t + (k === 'all' ? folkIds() : [k])
    .reduce((u, id) => { const line = M().folk[id] ? lineOf(id) : null; return u + (line !== null && (n < 0 || opinion(s, id) < line + DEP().comfy) ? n : 0); }, 0), 0);
  opts.forEach(o => { o.friend = forFriends(e.choices[o.i]); });
  const score = { friends: o => o.friend * DEP().opinionGold * DEP().friendWeight * goldScale(s) - o.net, generous: o => o.good * 1e6 - o.net, stingy: o => -o.net * 1e3 + o.good, fair: o => o.good * DEP().opinionGold * goldScale(s) - o.net }[mode];
  return opts.reduce((a, b) => score(b) > score(a) ? b : a).i;
}
function deputyTrip(s) {
  const my = s.mayor, out = [];
  if (!my.deputy || my.deputy.mode === 'off') return out;
  for (let qi = 0; qi < my.queue.length;) {
    const q = my.queue[qi], i = deputyPick(s, q.id);
    if (i < 0) { qi++; continue; }
    const e = eventDef(q.id);
    decide(s, i, qi, 'deputy');
    out.push(`Your deputy dealt with ${e.title.charAt(0).toLowerCase() + e.title.slice(1)}: ${e.choices[i].label.charAt(0).toLowerCase() + e.choices[i].label.slice(1)}.`);
  }
  return out;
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
  if (p.gossip) return 'Fond: goodwill you earn with anyone else counts 1 more. Sour: 1 less.';
  return `Fond: +${pct(p.fond)} ${STAT_WORDS[p.stat]} (+${pct(p.devoted)} if devoted).`;
}
