// Random gear: a base item, a rarity, and bonuses ("affixes") from a small
// pool of stats. All numbers live in data/gear.json.
import { D } from './data.js';
import { rint, pick, weighted } from './rng.js';
import { statAt, statsAt, damageAt } from './scale.js';

const RARE_WORDS = ['Grim', 'Bright', 'Old', 'Hollow', 'Bitter', 'Iron', 'Ashen', 'Lucky', 'Storm', 'Quiet',
  'Pale', 'Crooked', 'Weathered', 'Gallows', 'Raven', 'Winter', 'Harrow', 'Stubborn', 'Border', 'Dusk', 'Midnight', 'Sullen', 'Honest',
  'Wayward', 'Moonlit', 'Solemn', 'Patient', 'Proud', 'Restless', 'Nameless', 'Borrowed', 'Faithful', 'Spiteful', 'Harvest', "Widow's", "Hunter's"];
let counter = 0;
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

// With nothing in your weapon slot you fight bare-handed, for the damage in data/items.json.
export const unarmedDamage = () => [...D.items.unarmed.damage];

// Where an item can be equipped. A one-handed weapon also fits the offhand slot
// (dual wielding), and a ring fits either ring slot.
// Rarity as a number: normal 0, magic 1, rare 2, unique 3.
export const rarityRank = it => Object.keys(D.gear.rarity).indexOf(typeof it === 'string' ? it : it.rarity);
// Better than what's equipped in a slot it fits: rarer, or as rare with a higher item level.
// A rough rule, for the sorting hatches and the wager box.
export const betterThanEquipped = (s, it) => slotsFor(it).some(sl => { const e = s.equip[sl];
  return !e || rarityRank(it) > rarityRank(e) || (rarityRank(it) === rarityRank(e) && it.ilvl > (e.ilvl || 0)); });
// Stash pieces worth equipping, the best one for each slot. With a test (gainsFrom in game.js) that's whatever adds up to
// the most over what you've got on, and a unique only gives way to another, as the sum can't see what makes it special.
// Without one it goes by level: as rare or rarer, and well above what's there.
const goesOver = (s, it) => s.equip[it.slot === 'ring' ? weakRing(s.equip) : it.slot]; // a ring is judged against the weaker of your two
export const wellAbove = (s, it) => { const e = goesOver(s, it); return !e || it.ilvl >= (e.ilvl || 0) + 6; };
export function stashUpgrades(s, test = null) {
  const two = twoHanded(s.equip.weapon), out = {};
  for (const it of s.stash) {
    if (it.slot === 'offhand' && two || it.slot === 'weapon' && twoHanded(it) !== !!two && s.equip.weapon) continue;
    const e = goesOver(s, it), o = out[it.slot], gain = test ? test(it, it.slot === 'ring' ? weakRing(s.equip) : it.slot) : 0;
    if (e && (test ? !gain || e.rarity === 'unique' && it.rarity !== 'unique' : rarityRank(it) < rarityRank(e) || !wellAbove(s, it))) continue;
    if (!o || (gain - o.gain || rarityRank(it) - rarityRank(o.it) || it.ilvl - o.it.ilvl) > 0) out[it.slot] = { it, gain };
  }
  return Object.values(out).map(o => o.it).sort((a, b) => b.ilvl - a.ilvl);
}
// What selling everything at once leaves alone until you say otherwise: whatever might be better than what you've got on,
// going by level or by what it adds up to (test, as above), and anything you had the smith make.
export const holdBack = (s, test) => [...new Set([...stashUpgrades(s), ...stashUpgrades(s, test), ...s.stash.filter(it => it.made || forQuest(s, it) || it.hadOn && it.slot === 'weapon' && forQuest(s, s.equip.weapon))])];
// A weapon a quest you're on needs in your hands. While it is in them, whatever you put down for it is worth keeping too.
export const forQuest = (s, it) => !!it?.unique && Object.entries(D.quests).some(([id, q]) => q.goal.wielding === it.unique && s.quests?.[id] === 'active');
export const slotsFor = it => it.slot === 'weapon' && !twoHanded(it) ? ['weapon', 'offhand'] : it.slot === 'ring' ? ['ring', 'ring2'] : [it.slot];
// The weaker of your two rings (as rare counts first, then item level), or whichever finger's bare.
export const weakRing = ({ ring, ring2 }) => !ring ? 'ring' : !ring2 || rarityRank(ring2) < rarityRank(ring) || (rarityRank(ring2) === rarityRank(ring) && (ring2.ilvl || 0) < (ring.ilvl || 0)) ? 'ring2' : 'ring';
// Where something goes when you haven't said: an empty slot it fits, or over the weaker ring.
export const slotFor = (equip, it) => slotsFor(it).find(sl => !equip[sl]) || (it.slot === 'ring' ? weakRing(equip) : it.slot);
// Every equipment slot: the item slots, plus a second ring.
export const equipSlots = () => [...D.gear.slots, 'ring2'];
// A two-handed weapon (a staff) needs the offhand slot empty.
export const twoHanded = it => !!(it && D.gear.bases[it.base]?.twoHanded);

// Put an item on: equip[slot] = it. Returns whatever had to come off to make
// room: the item in that slot, plus the offhand for a two-handed weapon, or a
// two-handed weapon when something goes in the offhand.
// Ask before wear(): a line for when equipping this empties your other hand too.
export const handsNote = (equip, it, slot) => slot === 'weapon' && twoHanded(it) && equip.offhand ? `It needs both hands, so ${equip.offhand.name} has come off.`
  : slot === 'offhand' && twoHanded(equip.weapon) ? `${equip.weapon.name} needs both hands, so it's come off and your main hand's empty.` : '';
export function wear(equip, it, slot) {
  const off = [];
  if (equip[slot]) off.push(equip[slot]);
  if (slot === 'weapon' && twoHanded(it) && equip.offhand) { off.push(equip.offhand); delete equip.offhand; }
  if (slot === 'offhand' && twoHanded(equip.weapon)) { off.push(equip.weapon); delete equip.weapon; }
  for (const o of off) o.hadOn = 1; // so a full stash never sells it (finish)
  equip[slot] = it;
  return off;
}

// luck (from talents) makes every rarity above normal that much more likely: 0.2 = 20%.
// slot, if given, limits the roll to bases for that slot (the smith's one-per-slot stock).
// rares (from a town feast) makes rare and unique gear that much more common, and nothing else: 1 = twice as often.
export function makeItem(ilvl, minRarity = 'normal', luck = 0, slot = null, rares = 0) {
  const g = D.gear, order = Object.keys(g.rarity);
  const weights = Object.fromEntries(order.filter(k => order.indexOf(k) >= order.indexOf(minRarity))
    .map(k => [k, g.rarity[k].weight * (k === 'normal' ? 1 : 1 + luck)]));
  if (rares) {
    const good = Object.keys(weights).filter(k => k === 'rare' || k === 'unique'), sum = ks => ks.reduce((n, k) => n + weights[k], 0), p = sum(good) / sum(Object.keys(weights));
    if (p < 1) { const want = Math.max(p, Math.min(0.9, p * (1 + rares))); for (const k of good) weights[k] *= want * (1 - p) / ((1 - want) * p); }
  }
  let rarity = weighted(weights);
  // A boss's own unique (noRandom) only drops from that boss, and a unique with a minIlvl only drops that deep or deeper.
  const uniques = Object.keys(g.uniques).filter(id => !g.uniques[id].noDrop && !g.uniques[id].noRandom && ilvl >= (g.uniques[id].minIlvl || 0)).filter(id => !slot || g.bases[g.uniques[id].base].slot === slot);
  if (rarity === 'unique' && uniques.length) return makeUnique(pick(uniques), ilvl);
  if (rarity === 'unique') rarity = 'rare'; // no unique for that slot yet
  const baseId = pick(Object.keys(g.bases).filter(id => !g.bases[id].noDrop).filter(id => !slot || g.bases[id].slot === slot)), b = g.bases[baseId];
  // A plain ring or amulet would do nothing at all, so those always roll at least one bonus.
  if (rarity === 'normal' && !b.stats) rarity = 'magic';
  const item = { uid: uid(), base: baseId, slot: b.slot, rarity, ilvl, stats: {}, affixes: [] };
  if (b.damage) item.damage = damageAt(b.damage, ilvl);
  if (b.unarmedDamage) item.damage = unarmedDamage(); // a staff: no better than your fists
  rollAffixes(item);
  return item;
}

// The base's own stats plus a fresh set of bonuses for the item's rarity.
// 'first', if given, is a bonus it has for certain (the smith's commissions).
function rollAffixes(item, first = null) {
  const g = D.gear, b = g.bases[item.base];
  item.stats = statsAt(b.stats, item.ilvl);
  item.affixes = [];
  const pool = Object.entries(g.affixes).filter(([, a]) => (!a.slots || a.slots.includes(b.slot)) && !(b.unarmedDamage && a.stat === 'damage'));
  const [lo, hi] = g.rarity[item.rarity].affixes;
  for (let n = rint(lo, hi); n > 0 && pool.length; n--) {
    const k = first ? pool.findIndex(([id]) => id === first) : rint(0, pool.length - 1);
    const [id, a] = pool.splice(Math.max(0, k), 1)[0]; first = null;
    item.affixes.push(id);
    item.stats[a.stat] = (item.stats[a.stat] || 0) + statAt(a.stat, a.value, item.ilvl);
  }
  item.name = nameFor(item);
}

// A commission: always a rare, of the kind and with the bonus you asked for.
export const commissionKinds = slot => Object.keys(D.gear.bases).filter(id => D.gear.bases[id].slot === slot && !D.gear.bases[id].noDrop);
export const commissionBonuses = kind => { const b = D.gear.bases[kind]; return Object.entries(D.gear.affixes).filter(([, a]) => (!a.slots || a.slots.includes(b.slot)) && !(b.unarmedDamage && a.stat === 'damage')); };
export function makeCommission(ilvl, kind, affix) {
  const b = D.gear.bases[kind], item = { uid: uid(), base: kind, slot: b.slot, rarity: 'rare', ilvl, stats: {}, affixes: [] };
  if (b.damage) item.damage = damageAt(b.damage, ilvl);
  if (b.unarmedDamage) item.damage = unarmedDamage();
  rollAffixes(item, affix);
  return item;
}

// Swap the item's i-th bonus for another its slot can roll and it doesn't
// already have. Returns the new bonus as a line ("+12 Health"), or null.
export function affixLine(item, i) {
  const a = D.gear.affixes[item.affixes?.[i]];
  if (!a) return '';
  const v = statAt(a.stat, a.value, item.ilvl);
  return LINES[a.stat] ? LINES[a.stat](v) : a.stat;
}
export function rerollAffix(item, i) {
  const g = D.gear, b = g.bases[item.base], old = g.affixes[item.affixes?.[i]];
  if (!old || !b) return null;
  const pool = Object.entries(g.affixes).filter(([id, a]) => !item.affixes.includes(id) && (!a.slots || a.slots.includes(b.slot)) && !(b.unarmedDamage && a.stat === 'damage'));
  if (!pool.length) return null;
  const [id, a] = pool[rint(0, pool.length - 1)];
  item.stats[old.stat] = (item.stats[old.stat] || 0) - statAt(old.stat, old.value, item.ilvl);
  if (Math.abs(item.stats[old.stat]) < 1e-9) delete item.stats[old.stat];
  item.affixes[i] = id;
  const v = statAt(a.stat, a.value, item.ilvl);
  item.stats[a.stat] = (item.stats[a.stat] || 0) + v;
  if (item.rarity !== 'rare') item.name = nameFor(item);
  return LINES[a.stat] ? LINES[a.stat](v) : a.stat;
}

// A unique's stats: its own first, then its base's on top of them, so a unique jerkin has a jerkin's Health as well. (Until
// 2026-12-23 its own replaced its base's, and a few of them came out with nothing a plain one didn't have.)
export function uniqueStats(id, ilvl) {
  const u = D.gear.uniques[id], out = statsAt(u.stats, ilvl);
  for (const [k, v] of Object.entries(statsAt(D.gear.bases[u.base].stats, ilvl))) out[k] = Math.round(((out[k] || 0) + v) * 1000) / 1000;
  return out;
}
export function makeUnique(id, ilvl) {
  const u = D.gear.uniques[id], b = D.gear.bases[u.base];
  return { uid: uid(), base: u.base, slot: b.slot, rarity: 'unique', unique: id, ilvl, name: u.name,
    stats: uniqueStats(id, ilvl), affixes: [],
    // A unique's own damage wins (the Emberwood Staff hits like a real weapon, unlike other staves).
    damage: u.damage ? damageAt(u.damage, ilvl) : b.unarmedDamage ? unarmedDamage() : b.damage && damageAt(b.damage, ilvl) };
}

function nameFor(item) {
  const base = D.gear.bases[item.base].name, ax = item.affixes.map(id => D.gear.affixes[id]);
  if (item.rarity === 'rare') return `${pick(RARE_WORDS)} ${base}`;
  const pre = ax.find(a => a.prefix), suf = ax.find(a => !a.prefix);
  return [pre?.name, base, suf?.name].filter(Boolean).join(' ');
}

const pct = v => `${Math.round(v * 100)}%`;
const LINES = {
  maxHp: v => `+${v} Health`, maxMana: v => `+${v} mana`, armor: v => `+${v} armor`,
  crit: v => `+${pct(v)} crit chance`, dodge: v => `+${pct(v)} dodge`, damage: v => `+${v} weapon damage`,
  spell: v => `+${v} spell power`, burningPct: v => `Your hits do ${pct(v)} more damage to Burning enemies`,
  wardOnHurt: v => `Once a turn, gain ${v} Guard when you're hit without any`,
  fireHit: v => `Your weapon hits set enemies Burning for ${v} damage a turn`,
  spellPct: v => `+${pct(v)} spell damage`,
  manaOnKill: v => `+${v} mana each time you kill something`,
  spellblade: () => 'Your weapon hits count as spells, with your spell power and spell boosts',
  healing: v => `Healing is ${pct(v)} stronger`,
  potionPower: v => `Potions do ${pct(v)} more`, rootedPct: v => `Your hits do ${pct(v)} more damage to Rooted enemies`,
  farPct: v => `Your hits do ${pct(v)} more damage from 3 or more tiles away`,
  lifeLeech: v => `Your weapon hits heal you for ${pct(v)} of the damage`,
  thornsHit: v => `Anything that hits you up close takes ${v} damage`,
  cleave: v => `${v >= 1 ? 'Every weapon hit' : `${pct(v)} chance a weapon hit`} carries on into another enemy next to you, for half`,
  executePct: v => `Your hits do ${pct(v)} more damage to enemies under 30% Health`,
  freshPct: v => `Your hits do ${pct(v)} more damage to enemies that haven't been hurt yet`,
  rageLow: v => `Your hits do ${pct(v)} more damage while you're under half Health`,
  critDmg: v => `Crits do ${pct(v)} more damage`,
  rootHit: v => `${pct(v)} chance a weapon hit Roots the enemy for 2 turns`,
  stunHit: v => `${pct(v)} chance a weapon hit stuns the enemy for a turn`,
  healOnKill: v => `Heal ${v} Health each time you kill something`,
  guardOnKill: v => `Gain ${v} Guard each time you kill something`,
  burstOnKill: v => `Whatever you kill bursts, doing ${v} damage to everything next to it`,
  riposte: v => `When you dodge an attack up close, hit back for ${v}`,
  bigPct: v => `Your hits do ${pct(v)} more damage to elites and bosses`,
  duelPct: v => `Your hits do ${pct(v)} more damage while there's no more than one enemy next to you`,
  crowdCut: v => `You take ${pct(v)} less damage for each enemy next to you after the first`,
  dodgeCrit: () => 'When you dodge, your next hit is a critical one',
  critBurn: v => `Your critical hits set enemies Burning for ${v} damage a turn`,
  critSplash: v => `Your critical hits also hit everything next to the enemy, for ${pct(v)}`,
  pierce: () => 'Your weapon hits go straight through armor and plate',
  armorHit: v => `Your weapon hits do extra damage, ${pct(v)} of your armor`,
  hitLeech: v => `Everything you hit, weapon or spell, heals you for ${pct(v)} of the damage`,
  echo: v => `${pct(v)} chance a spell hits a second time`,
  haste: v => `Your abilities come back ${v === 1 ? 'a turn' : `${v} turns`} sooner`,
  lastFeet: v => `${v === 1 ? 'Once' : `${v} times`} a floor, a hit that would have killed you leaves you on 1 Health`,
  floorHeal: v => `Taking the stairs heals you for another ${pct(v)} of your Health`,
  overflow: v => `Healing past full Health becomes Guard, up to ${pct(v)} of your Health`,
  flock: v => `Whatever you summon has ${pct(v)} more Health and hits ${pct(v)} harder`,
  goldFind: v => `+${pct(v)} gold found`, xpFind: v => `+${pct(v)} XP earned`, magicFind: v => `+${pct(v)} chance of magic or better gear`,
};

export function itemLines(item) {
  const out = [];
  if (item.damage) out.push(`${item.damage[0]}–${item.damage[1]} damage${twoHanded(item) ? ', two-handed' : ''}`);
  if (D.gear.bases[item.base]?.range) out.push(`Shoots anything in sight up to ${D.gear.bases[item.base].range} tiles away`);
  for (const [k, v] of Object.entries(item.stats)) out.push(LINES[k] ? LINES[k](v) : `${k} ${v}`);
  if (item.unique) out.push(D.gear.uniques[item.unique].desc);
  return out;
}

// Gear made before 2026-12-08 could regenerate mana (per kill or per hit). Gear
// now only raises max mana, so old bonuses turn into the max-mana one at the
// item's level, and the two uniques that had them get their new stats.
// Staves have mana on kill again (from 2026-12-08), as a stat of their own. It's
// a flat amount from 2026-12-09, so an older staff's is reset to it on load.
const OLD_REGEN = ['manaOnKill', 'manaOnHit', 'manaOnHitBurning'];
export function fixOldGear(it) {
  if (!it) return it;
  if (it.base === 'bow') it.damage = damageAt(D.gear.bases.bow.damage, it.ilvl || 1); // bows hit harder from 2026-12-23
  // A unique always matches its entry in data/gear.json (the Emberwood Staff became a
  // hybrid on 2026-12-09: real weapon damage, and Spellblade).
  const u = it.unique && D.gear.uniques[it.unique];
  if (u) { it.stats = uniqueStats(it.unique, it.ilvl || 1);
    if (u.damage) it.damage = damageAt(u.damage, it.ilvl || 1); return it; }
  const kill = D.gear.bases[it.base]?.stats?.manaOnKill;
  if (kill) { it.stats.manaOnKill = statAt('manaOnKill', kill, it.ilvl || 1); return it; }
  if (!OLD_REGEN.some(k => k in (it.stats || {}))) return it;
  for (const k of OLD_REGEN) delete it.stats[k];
  const mind = D.gear.affixes.mind, had = (it.affixes || []).filter(id => !D.gear.affixes[id]).length;
  it.affixes = (it.affixes || []).filter(id => D.gear.affixes[id]);
  for (let n = 0; n < had; n++) {
    if (!it.affixes.includes('mind')) it.affixes.push('mind');
    it.stats.maxMana = (it.stats.maxMana || 0) + statAt('maxMana', mind.value, it.ilvl || 1);
  }
  if (it.rarity === 'magic') it.name = nameFor(it);
  return it;
}

export const rarityColor = item => D.gear.rarity[item.rarity].color;
// Halved from the first prices (designer request): selling was most of the gold income.
export const sellPrice = item => Math.max(1, Math.round((D.gear.rarity[item.rarity].price + 0.8 * item.ilvl) / 2));

// ---- Saved items, sorting and gear sets: the cottage, as Tobin builds it up ----
// Saved items (s.vault) are gear you mean to keep: never sold, never salvaged,
// and where gear sets keep what they're not wearing. Its size and the number of
// gear sets come from what Tobin has built you (data/town.json, carpenter).
// ?unlockall in the address is a testing switch: everything counts as built.
export const unlockAll = () => !!globalThis.GQ_UNLOCK_ALL;
const ups = s => (unlockAll() ? Object.keys(D.town.carpenter.upgrades) : s.upgrades || []).map(id => D.town.carpenter.upgrades[id]).filter(Boolean);
export const hasUpgrade = (s, id) => unlockAll() || !!s?.upgrades?.includes(id);
export const vaultSize = s => Math.max(0, ...ups(s).map(u => u.holds || 0));
export const setLimit = s => Math.max(0, ...ups(s).map(u => u.sets || 0));
export const vaultRoom = s => vaultSize(s) - (s.vault || []).length;

// Move an item between the stash and Saved items. False if there's no room.
export function toVault(s, uid) {
  const k = s.stash.findIndex(i => i.uid === uid);
  if (k < 0 || vaultRoom(s) <= 0) return false;
  (s.vault ||= []).push(s.stash.splice(k, 1)[0]);
  return true;
}
export function fromVault(s, uid) {
  const k = (s.vault || []).findIndex(i => i.uid === uid);
  if (k < 0) return false;
  s.stash.push(s.vault.splice(k, 1)[0]);
  return true;
}

// Sorting and filtering a list of gear (the loot bucket, Appraiser's lens).
export const SORTS = { new: 'Newest', level: 'Item level', slot: 'Slot', rarity: 'Rarity' };
export function sortGear(list, how) {
  const by = { level: (a, b) => b.ilvl - a.ilvl, rarity: (a, b) => rarityRank(b) - rarityRank(a) || b.ilvl - a.ilvl,
    slot: (a, b) => D.gear.slots.indexOf(a.slot) - D.gear.slots.indexOf(b.slot) || b.ilvl - a.ilvl }[how];
  return by ? [...list].sort(by) : [...list].reverse(); // 'new': most recent first
}
// The same kind of weapon together, best level first, for when the weapon filter's on: a few bows are hard to spot in a hundred maces.
export const byKind = list => { const kinds = Object.keys(D.gear.bases); return [...list].sort((a, b) => kinds.indexOf(a.base) - kinds.indexOf(b.base) || b.ilvl - a.ilvl); };
export const STAT_NAMES = { maxHp: 'Health', maxMana: 'Mana', armor: 'Armor', damage: 'Weapon damage', crit: 'Crit chance', dodge: 'Dodge',
  spell: 'Spell power', spellPct: 'Spell damage %', burningPct: 'Damage to Burning', wardOnHurt: 'Guard when hit', fireHit: 'Burning hits',
  manaOnKill: 'Mana per kill', goldFind: 'Gold found', xpFind: 'XP earned', magicFind: 'Magic find' };
export const statsOn = list => [...new Set(list.flatMap(it => Object.keys(it.stats || {}).filter(k => STAT_NAMES[k])))];

// Gear sets (s.gearSets) remember which item was in each slot, by uid. Equipping
// a set swaps everything at once, taking items from wherever they are; what comes
// off goes back to Saved items if another set uses it and there's room, otherwise
// to the stash. A slot the set left empty is emptied, and an item that's gone
// (sold, or lost in a fall) leaves whatever was in that slot where it is.
export function saveGearSet(s, name, at = -1) {
  const set = { name: name.slice(0, 24), equip: Object.fromEntries(Object.entries(s.equip || {}).filter(([, it]) => it).map(([sl, it]) => [sl, it.uid])) };
  s.gearSets ||= [];
  if (at >= 0 && s.gearSets[at]) s.gearSets[at] = set;
  else if (s.gearSets.length < setLimit(s)) s.gearSets.push(set);
  else return null;
  return set;
}
export function equipGearSet(s, i) {
  const set = s.gearSets?.[i];
  if (!set) return null;
  s.vault ||= [];
  const prev = { ...s.equip }, home = new Map(), equip = {}, missing = [];
  for (const it of s.stash) home.set(it.uid, 'stash');
  for (const it of s.vault) home.set(it.uid, 'vault');
  const pool = [...Object.values(s.equip).filter(Boolean), ...s.stash, ...s.vault];
  const take = uid => { const k = pool.findIndex(it => it.uid === uid); return k >= 0 ? pool.splice(k, 1)[0] : null; };
  for (const sl of equipSlots()) {
    const want = set.equip[sl];
    const it = want ? take(want) : null;
    if (want && !it) { missing.push(sl); if (prev[sl] && pool.includes(prev[sl])) pool.push(...wear(equip, take(prev[sl].uid), sl)); }
    else if (it) pool.push(...wear(equip, it, sl));
  }
  s.equip = equip;
  // Everything left over goes back where it was; what just came off goes to Saved
  // items if a set uses it, room permitting.
  s.stash = []; s.vault = [];
  for (const it of pool.sort((a, b) => (home.get(b.uid) === 'vault') - (home.get(a.uid) === 'vault'))) { // what was saved already gets its place first
    const where = home.get(it.uid) || (inASet(s, it.uid) && s.vault.length < vaultSize(s) ? 'vault' : 'stash');
    (where === 'vault' ? s.vault : s.stash).push(it);
  }
  return { missing };
}
const inASet = (s, uid) => (s.gearSets || []).some(set => Object.values(set.equip).includes(uid));
// The set you're wearing right now, if every item it names is on you.
export const wornSet = s => (s.gearSets || []).findIndex(set => Object.keys(set.equip).length
  && Object.entries(set.equip).every(([sl, uid]) => s.equip[sl]?.uid === uid)
  && Object.keys(s.equip).filter(sl => s.equip[sl]).every(sl => set.equip[sl]));
export const setsWith = (s, uid) => (s.gearSets || []).filter(set => Object.values(set.equip).includes(uid)).map(set => set.name);
// After swapping gear by hand: anything a set uses that ended up in the stash
// goes to Saved items, so a set's gear is never sold by accident.
export function tidySets(s) {
  for (const it of [...s.stash]) if (inASet(s, it.uid) && vaultRoom(s) > 0) toVault(s, it.uid);
}
