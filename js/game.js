// Game rules: a run through a dungeon, turn by turn. No DOM here, so the same
// code can be driven by a test bot.
import { D, An, an } from './data.js';
import { rint, pick, chance, weighted } from './rng.js';
import { makeFloor, makeForest, makeCaves, makeGlades, makeMarsh, makeSewers, makeFortress, makeTower, makeVoid, fov, WALL, BUSH, FLOOR, WATER } from './map.js';
import { writeSave } from './save.js';
import { makeItem, makeUnique, unarmedDamage, slotsFor, wear, setsWith, handsNote, twoHanded, hasUpgrade, sellPrice, betterThanEquipped, rarityRank } from './gear.js';
import { farmTick, runChores, clerk } from './farm.js';
import { ridgeTick } from './ridge.js';
import { strayFor, adopt, petTick } from './pets.js';
import { complete, bountyReward, pickObjective, foundText, refreshBounties } from './quests.js';
import { talentEffects } from './talents.js';
import { P, floorLevel, damageAt, armorCut, SPOT_OF } from './scale.js';
import { roll as fishRoll, record as fishRecord, rodMods } from './fishing.js';
import { supplyOf, ingredientOf, supplyName, townTrip, townEffects, salvageBag } from './buildings.js';
import { edge, shortWake } from './short.js';
import { delveOf, delveStart, delveDungeon, nextDepth, depthOf, levelAt, landingAt, bossFloor, noteRun, paidTo, gearTo } from './delve.js';
import { lessonCheck } from './practical.js';
import { showTick, actMarks, actTurn, actRole, actHurt, actDown, actEnd, arenaTick } from './arena.js';
import * as K from './kits.js'; // the Cartographer's map, the Publican's tab and the Goose Herder's goose
import * as K2 from './kits2.js';
import * as K3 from './kits3.js'; // and the classes after those

export const G = { save: null, run: null, stats: null, onEnd: () => {} };
export const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];

// ---- levels and stats ----

// Each level needs 'need' times the XP of the one before (tuning.xpGrowth), so the
// numbers climb fast: early levels come in a run or two, the last ones take hours.
// Worked out once per curve (the bot and tests can change it) and looked up after that.
let xpTable = null, xpKey = '';
export const xpFor = L => {
  const { base, need } = D.tuning.xpGrowth, key = `${base}/${need}`;
  if (key !== xpKey) { xpKey = key; xpTable = []; }
  return xpTable[L] ??= Math.round(base * (need ** (L - 1) - 1) / (need - 1));
};
// What killing a monster pays once you've out-levelled it: full XP up to 'grace' levels
// below you, then 'gap' less for each level past that.
export const xpFalloff = (mlvl, plvl) => { const { gap, grace } = D.tuning.xpGrowth; return gap ** Math.max(0, plvl - mlvl - grace); };
export function levelFor(xp) { let L = 1; while (L < D.tuning.maxLevel && xp >= xpFor(L + 1)) L++; return L; }
// The Adventurer is always first and never counted twice.
export const classList = s => ['adventurer', ...s.active.filter(id => id !== 'adventurer')];
// Adventurer's level is your character level: all the XP you've earned.
export const classXp = (s, id) => id === 'adventurer' ? s.totalXp || 0 : s.xp[id] || 0;
// Classes run on their own, cheaper curve (classXpScale of the character's),
// and keep levelling past the character cap: a class at 100 is a long-term goal.
const cScale = id => id === 'adventurer' ? 1 : D.tuning.classXpScale || 1;
export const classLevel = (s, id) => levelFor(classXp(s, id) / cScale(id));
export const classXpFor = (id, L) => Math.round(xpFor(L) * cScale(id));

// Class slots: one per different dungeon cleared, up to three. The first run is Adventurer only.
export const slotCount = s => Math.min(3, Object.values(s.clears).filter(n => n > 0).length);
// A dungeon opens once the one it requires has been cleared.
// A dungeon opens when the one before it is cleared and, for the late ones, Tobin has built the way in.
export const dungeonOpen = (s, id) => { const d = D.dungeons[id];
  return (!d.requires || s.clears[d.requires] > 0) && (!d.way || (s.upgrades || []).includes(d.way)); };
export const BAR_SIZE = 5;

// The ability bar: BAR_SIZE slots, kept in the save as a list of ability ids
// with null for an empty slot, so you can leave gaps on purpose. Its order is
// never shuffled: an ability you gain (a level, a quest) only goes into an
// empty slot (see freeSlot). s.barSeen lists every ability the bar has
// already been offered, so one you took off the bar yourself doesn't come back.
export const padBar = bar => Array.from({ length: BAR_SIZE }, (_, i) => bar?.[i] || null);
// Where a new ability goes: the first empty slot after the last one in use,
// so gaps you left in the middle stay empty unless there's nowhere else.
export function freeSlot(bar) {
  const after = bar.findLastIndex(Boolean) + 1;
  return after < bar.length ? after : bar.indexOf(null);
}
export function barAbilities(s, st) {
  // Only abilities you've learned go on the bar; one still locked (a level or
  // a quest away) is offered when it unlocks, like any new ability.
  const known = id => id && st.abilities.some(a => a.id === id && !a.locked);
  const learned = st.abilities.filter(a => !a.locked);
  if (!s.bar) {
    // The first bar: class abilities before Adventurer's weaker ones.
    s.bar = [...learned].sort((a, b) => (a.cls === 'adventurer') - (b.cls === 'adventurer')).slice(0, BAR_SIZE).map(a => a.id);
    s.barSeen = learned.map(a => a.id);
  }
  s.barSeen ??= learned.map(a => a.id); // saves from before barSeen: nothing counts as new
  // Saves that offered locked abilities early: forget those, so they arrive when learned.
  s.barSeen = s.barSeen.filter(id => !st.abilities.some(a => a.id === id && a.locked));
  // Saves from before gaps were packed lists; abilities that are gone (a class
  // swapped out) or not learned yet leave their slot empty.
  s.bar = padBar(s.bar).map(id => known(id) ? id : null);
  for (const a of learned) if (!s.barSeen.includes(a.id)) {
    s.barSeen.push(a.id);
    const i = freeSlot(s.bar);
    if (i >= 0 && !s.bar.includes(a.id)) s.bar[i] = a.id;
  }
  return s.bar.map(id => id && st.abilities.find(a => a.id === id) || null);
}

const GEAR_ONLY = new Set(['healOnKill', 'freshPct', 'echo']); // names a talent and a unique both use, for different things
export function computeStats(s) {
  const t = D.tuning;
  const weapon = s.equip?.weapon || { damage: unarmedDamage() }; // bare hands
  const off = s.equip?.offhand?.damage ? s.equip.offhand : null; // a second weapon, if dual wielding
  const st = { maxHp: t.baseHp, maxMana: t.baseMana, dmg: [...weapon.damage], offDmg: off ? [...off.damage] : null, armor: 0,
    crit: t.baseCrit, dodge: t.baseDodge, manaOnHurt: 0, manaOnSpellHit: 0, spellAll: 0,
    wardOnHurt: 0, potionPower: 0, burningPct: 0, rootedPct: 0, healing: 0, spellPct: 0, fireHit: 0, manaOnKill: 0, abilities: [],
    // The newer classes' passives: Cutthroat (and the Rogue's mana for a critical hit), Overflow, Gravecaller, Fresh Mind, Steady Aim and Regrowth.
    cutthroat: 0, critMana: 0, falter: 0, overflow: 0, crowdCut: 0, gravecaller: 0, freshMind: 0, farPct: 0, farCut: 0, regrowth: 0,
    // Uncharted (mana for so many new tiles), the tab, and how often the goose has a go (js/kits.js).
    mapMana: 0, mapTiles: 0, tab: 0, goose: 0,
    // And what an enemy turning up next to you is worth (js/kits2.js).
    hookMana: 0, house: 0, hexbow: 0, brickwork: 0, wallCap: 0, scare: 0, scareEvery: 0, purse: 0, coinHit: 0, coinKill: 0, bees: 0, beeRange: 0, songs: 0, beast: 0, clock: 0,
    range: D.gear.bases[s.equip?.weapon?.base]?.range || 0 }; // a bow's reach for basic attacks
  let armor = 0, spell = 0;
  // Gear: every bonus on every equipped item adds straight onto the matching stat.
  // Weapon damage bonuses stay with their own weapon.
  // Buildings in town give small passives (data/town.json, carpenter: 'passive'), counted like gear without a slot.
  const town = { stats: {} };
  for (const id of s.upgrades || []) for (const [k, v] of Object.entries(D.town.carpenter.upgrades[id]?.passive || {})) town.stats[k] = (town.stats[k] || 0) + v;
  for (const item of [...Object.values(s.equip || {}), town]) for (const [k, v] of Object.entries(item?.stats || {})) {
    if (k === 'armor') armor += v;
    else if (k === 'damage' && item === off) st.offDmg = [st.offDmg[0] + v, st.offDmg[1] + v];
    else if (k === 'damage') st.dmg = [st.dmg[0] + v, st.dmg[1] + v];
    else if (k === 'spell') st.spellAll += v;
    else st[k] = (st[k] || 0) + v;
  }
  // Every class adds its full per-level stats, so adding a class never costs
  // you anything. Adventurer grows with character level, the others with their own.
  const charL = levelFor(s.totalXp || 0);
  for (const id of classList(s)) {
    const c = D.classes[id], L = id === 'adventurer' ? charL : classLevel(s, id), p = c.perLevel;
    st.maxHp += Math.round((p.hp || 0) * L);
    st.maxMana += Math.round((p.mana || 0) * L);
    const bonus = Math.floor((p.damage || 0) * L);
    st.dmg = [st.dmg[0] + bonus, st.dmg[1] + bonus];
    st.crit += (p.crit || 0) * L;
    st.dodge += (p.dodge || 0) * L;
    armor += (p.armor || 0) * L;
    // Spell power from any class powers every spell, so casters can stack classes.
    spell += (p.spell || 0) * L;
    // A class's passive adds straight onto the stat of the same name (manaOnHurt, healing, cutthroat ...).
    for (const [k, v] of Object.entries(c.passive || {})) st[k] = (st[k] || 0) + v;
    // Adventurer's abilities come with character level, the rest with class level.
    const gateL = L;
    for (const a of c.abilities) st.abilities.push({ ...a, cls: id,
      locked: a.quest ? !s.qabilities.includes(a.id) : gateL < a.level,
      gate: a.quest ? 'Earned at the Practical, in the Training hall' : `Unlocks at ${id === 'adventurer' ? 'character' : c.name} level ${a.level}` });
  }
  // Talents: stat ones add straight on, ability ones ('iron.power') change that
  // ability, and the rest are read where they act (G.stats.tal).
  const lent = () => { if (s.lent) for (const k of ['maxHp', 'maxMana', 'crit', 'dodge', 'spellAll', 'armor']) st[k] = s.lent[k] ?? 0; if (s.lent) st.dmg = [s.lent.damage, s.lent.damage]; }; // a lesson's numbers (practical.js)
  lent();
  const tal = st.tal = talentEffects(s);
  for (const [k, v] of Object.entries(tal)) {
    if (GEAR_ONLY.has(k)) continue; // the talent's read from tal, and the unique's power is its own thing
    if (k === 'armor') armor += v;
    else if (k === 'damage') st.dmg = [st.dmg[0] + v, st.dmg[1] + v];
    else if (typeof st[k] === 'number' && k !== 'range') st[k] += v;
  }
  for (const a of st.abilities) {
    // Bandage grows with character level, like the monsters it's patching you up after.
    if (a.id === 'bandage') a.heal = Math.round(a.heal * P(charL));
    talentAbility(a, tal);
    if (st.haste && a.cooldown) a.cooldown = Math.max(1, a.cooldown - st.haste);
    if (a.healPct) a.heal = Math.round(st.maxHp * a.healPct / 100); // Lay on Hands: a share of your max Health
    a.desc = abilityDesc(a);
  }
  st.armor = Math.floor(armor);
  st.spellAll += Math.floor(spell);
  st.crit = Math.min(t.critCap, st.crit);
  st.dodge = Math.min(t.dodgeCap, st.dodge);
  // Town buildings that change your runs.
  const tfx = townEffects(s).run;
  for (const k of ['goldFind', 'xpFind', 'magicFind', 'rareFind']) if (tfx[k]) st[k] = (st[k] || 0) + tfx[k];
  st.supplyFind = tfx.supplyFind || 0; st.crowd = tfx.crowd || 0; st.eliteMore = tfx.elite || 0;
  if (tfx.hpPct) st.maxHp = Math.round(st.maxHp * (1 + tfx.hpPct));
  if (tfx.crit) st.crit = Math.min(t.critCap, st.crit + tfx.crit);
  if (tfx.dodge) st.dodge = Math.min(t.dodgeCap, st.dodge + tfx.dodge);
  // Shrine blessings on this run.
  const bfx = boonFx();
  for (const k of ['goldFind', 'xpFind', 'magicFind', 'supplyFind']) if (bfx[k]) st[k] = (st[k] || 0) + bfx[k];
  if (bfx.hpPct) st.maxHp = Math.round(st.maxHp * (1 + bfx.hpPct));
  if (bfx.crit) st.crit = Math.min(t.critCap, st.crit + bfx.crit);
  if (bfx.dodge) st.dodge = Math.min(t.dodgeCap, st.dodge + bfx.dodge);
  if (bfx.armor) st.armor += bfx.armor;
  if (bfx.spell) st.spellAll += bfx.spell;
  lent();
  return st;
}

// Wayside shrines: blessings for the rest of a run (data/boons.json).
function boonFx() {
  const fx = {};
  for (const id of G.run?.boons || []) for (const [k, v] of Object.entries(D.boons?.boons[id]?.fx || {})) fx[k] = (fx[k] || 0) + v;
  return fx;
}
// Played mostly by hand so far? Then supplies come in a little faster.
export function handPlayed(r = G.run) {
  const H = D.boons?.hand; if (!H || !r) return false;
  const acts = r.acts || 0; return acts < H.minActs || (r.autoActs || 0) / acts <= H.handShare;
}
const handMult = () => handPlayed() ? 1 + D.boons.hand.bonus : 1;
// Pick one of the shrine's blessings. Returns its name, or null.
export function chooseBoon(i) {
  const r = G.run, a = r?.altar; if (!a || !a.offer[i]) return null;
  const id = a.offer[i], b = D.boons.boons[id];
  (r.boons ||= []).push(id); r.altar = null; r.boonPick = null;
  G.stats = computeStats(G.save);
  if (b.heal) { r.hp = G.stats.maxHp; r.mana = G.stats.maxMana; }
  ring(r.p, 3, '#ffe680'); emit(null, b.name, '#ffe680');
  log(`You pray at the wayside shrine. ${b.name}: ${b.desc} for the rest of this run.`, 'big');
  return b.name;
}

// Talents that change an ability. Abilities here are copies, so editing is safe
// (nested parts like burn are copied before they change).
function talentAbility(a, tal) {
  for (const [k, v] of Object.entries(tal)) {
    const path = k.split('.');
    if (path.length < 2 || path[0] !== a.id) continue;
    let o = a;
    for (const p of path.slice(1, -1)) o = o[p] = Array.isArray(o[p]) ? [...o[p]] : { ...o[p] };
    const f = path.at(-1);
    o[f] = Array.isArray(o[f]) ? o[f].map(x => x + v) : Math.max(0, Math.round(((o[f] || 0) + v) * 100) / 100);
  }
  if (a.id === 'throw' && tal.sling) { a.range += 2; a.stun = 1; a.desc = a.desc.replace(" It's a rock.", " It dazes whatever it hits for 1 turn. It's still a rock."); }
  if (a.id === 'bandage' && tal.bandageHeal) a.heal += tal.bandageHeal;
  if (a.id === 'power' && tal.powerStrike) a.power = Math.round(a.power * (1 + tal.powerStrike) * 100) / 100;
  if (a.id === 'breath' && tal.breath) a.manaGain += tal.breath;
  if (a.id === 'acid' && a.burn) a.desc = a.desc.replace(' gets hit.', ' gets hit and starts Burning.');
  if (a.id === 'fieldbrew' && !a.fallow) a.desc = a.desc.replace('Every other floor', 'Once a floor');
  if (a.id === 'fieldbrew' && tal.bottledMana) a.desc = a.desc.replace(' It goes', ', and a Mana Potion. They go');
  // The Druid's Pack Bond: the wolf stays until it dies, and the crow for good.
  if (a.summon && a.summon.turns > 500) { a.summon = { ...a.summon, forever: true }; a.desc = a.desc.replace(' for {summon.turns} turns, or until it dies', ' until it dies, even down the stairs').replace(' for {summon.turns} turns', ' for the rest of the run'); }
  // Two by Two: a second crow, and a second wolf.
  if (a.id === 'callwolf' && tal.pairs) a.desc = a.desc.replace('A wolf comes', 'Two wolves come').replace(' until it dies', ' until they die').replace(' of it, and anything it bites, go after it', ' of them, and anything they bite, go after them').replace("It's quick", "They're quick").replace("It's as strong", "They're as strong");
  if (a.id === 'callcrow' && tal.pairs) a.desc = a.desc.replace('A crow comes and bothers', 'Two crows come and bother').replace('It goes for', 'They go for').replace("whatever it's pecking hits", 'whatever they peck hits').replace('hit it.', 'hit them.');
  if (a.summon && a.cooldown && tal.callCd) a.cooldown = Math.max(3, a.cooldown - tal.callCd); // Quick Call
}

// The Esotericist's memory: how many of your last abilities count as recent. Three, so that four buttons in
// turn are always fresh on a bar of five (Short Memory makes it 2). recentAbilities() is which ones those are.
export const memorySize = (t = G.stats?.tal || {}) => D.tuning.freshMemory + (t.memory || 0);
export const recentAbilities = () => (R().recent || []).slice(-memorySize());

// An ability's description with its numbers filled in: {range}, {heal} and the
// like are read from the ability, and {more} is how much harder than a normal hit.
export function abilityDesc(a) {
  // {pct}: the hit as a share of weapon damage (130 for power 1.3); {more}: how much over 100.
  const pct = a.power ? Math.round(a.power * 100) : 0;
  // {burn.dmg} reads a nested number; {size} is an area's width (3 for radius 1);
  // {stun:turn} is the word for {stun}'s number ("turn" or "turns").
  const get = k => k.split('.').reduce((o, p) => o?.[p], a);
  // A heal that's a share of your Health has no number until the class is yours to use: then it's just the share.
  const text = a.healPct && !a.heal ? a.desc.replace('{heal} Health ({healPct}% of your max Health)', '{healPct}% of your max Health') : a.desc;
  return text.replace(/\{([\w.]+)(?::(\w+))?\}/g, (_, k, word) => {
    if (word) return get(k) === 1 ? word : `${word}s`;
    return k === 'pct' ? pct : k === 'more' ? pct - 100 : k === 'size' ? 2 * a.radius + 1 : get(k) ?? `{${k}}`;
  });
}

// ---- helpers ----

const R = () => G.run;
export const log = (msg, cls = '') => { const l = R().log; l.push({ msg, cls }); if (l.length > 80) l.shift(); if (cls === 'loot') globalThis.GQ_SFX?.('loot'); };
const at = (x, y) => y * R().map.w + x;
// A quest character stands on a tile like a wall: you bump into it to talk.
export const walkable = (x, y) => { const r = R(), m = r.map; return x >= 0 && y >= 0 && x < m.w && y < m.h && m.t[y * m.w + x] !== WALL && m.t[y * m.w + x] !== WATER && !(r.npc && r.npc.x === x && r.npc.y === y) && !(r.onpc && r.onpc.x === x && r.onpc.y === y) && !(r.extras && r.extras.some(e => !e.off && e.x === x && e.y === y)); };
export const monAt = (x, y) => R().monsters.find(m => m.x === x && m.y === y);
// Your summons (the Druid's wolf): plain data in r.allies, with their own turn. A crow's up in the air, over whatever it's
// pecking or over you: it doesn't take up a tile, and nothing can hit it. onFoot() is the rest of them.
export const onFoot = (r = R()) => (r.allies || []).filter(a => !a.fly);
export const allyAt = (x, y) => (R().allies || []).find(a => !a.fly && a.x === x && a.y === y);
export const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export const itemAt = (x, y) => R().items.find(i => i.x === x && i.y === y);
const name = m => m.def.name;
// How a log line names a monster: "the Kobold", or an elite's own name ("Rotmaw the Kobold").
export const the = m => m.def.elite ? m.def.name : `the ${m.def.name}`;
export const The = m => m.def.elite ? m.def.name : `The ${m.def.name}`;
// The boss on this floor, for the line when you get there.
const bossHere = r => { const m = r.monsters.find(m => m.def.boss); return m ? The(m) : 'Something big'; };
const A = m => { const s = an(m.def.name); return s[0].toUpperCase() + s.slice(1); };
const tal = () => G.stats.tal;
// Gear found on a run, with the Treasure Hunter and Keen Eye talents applied.
export const floorLvl = () => R().delve ? levelAt(depthOf(R())) : floorLevel(R().dungeon, R().floor);
// Whose monsters, supplies and strays these are: the dungeon you're in, or in the Delve the one this floor's built like.
const homeOf = r => r.delve?.src || r.dungeonId;
// Hard (the war drum): monsters keep their level (and their XP and loot), but every floor
// is at least as tough as a monster a level above you. r.hard is that level, set when the
// run starts.
export const hardOK = (s, id) => !!(D.dungeons[id]?.way && s.upgrades?.includes('wardrum'));
// Challenge modes (data/museum.json 'challenges'): which you can switch on for a dungeon,
// and which are on. Hard's switch lives in s.hard, the others in s.modes[dungeon].
export const modesFor = (s, id) => !D.dungeons[id]?.way ? [] : Object.entries(D.museum.challenges || {}).filter(([k, c]) => k !== 'note' && s.upgrades?.includes(c.needs)).map(([k]) => k);
export const modeOn = (s, id, k) => k === 'hard' ? !!s.hard?.[id] : !!s.modes?.[id]?.[k];
export const modesOn = (s, id) => modesFor(s, id).filter(k => modeOn(s, id, k));
const statLvl = (r, lvl) => r?.hard ? Math.max(lvl, Math.min(D.tuning.hard.cap, r.hard)) : lvl;
export function foeFor(id, lvl, r = G.run, plain = false) {
  const sl = statLvl(r, lvl), f = sl === lvl ? foeAt(id, lvl) : { ...foeAt(id, sl), lvl, xp: monsterAt(id, lvl).xp }, t = r?.dungeon?.tough;
  // A dungeon's 'tough' ([Health, damage]) is for the late ones, where gear and talents have outgrown the levels.
  // Its 'few' (the Deepvault) is for one with fewer, bigger monsters: { count: 0.4, hp: 2.4, damage: 1, regen: 0.04 }. Not its boss, or its elites, which are big enough ('plain').
  // 'quick' ([Health, damage] again) is a Showground short version's: they go down faster and hit a bit harder.
  // The Delve's bosses get data/delve.json's 'boss' (Health, damage) on top.
  const w = !f.boss && !plain && r?.dungeon?.few, q = !plain && r?.dungeon?.quick, big = f.boss && r?.delve ? D.delve.boss : null, kh = (t?.[0] ?? 1) * (w ? w.hp : 1) * (q ? q[0] : 1) * (big?.[0] ?? 1), kd = (t?.[1] ?? 1) * (w ? w.damage : 1) * (q ? q[1] : 1) * (big?.[1] ?? 1);
  const ease = r?.dungeon?.plate; // the Delve's: armor plate stops less there, because you can't see it coming
  return t || w || q || ease || big ? { ...f, ...(ease && f.plate ? { plate: f.plate * ease } : {}), hp: Math.round(f.hp * kh), damage: f.damage.map(d => Math.round(d * kd)), ...(w?.regen ? { regen: Math.max(f.regen || 0, w.regen) } : {}) } : f;
}
// How much of an ordinary monster this one counts for when it pays out (XP, supplies, drops). One of a
// big swarm has a small 'share', and one of a few giants a large one, so a run pays the same either way.
export const shareOf = (def, d) => (def.share ?? 1) * (!def.boss && !def.elite && d?.few ? 1 / d.few.count : 1);
export const findGear = (ilvl, minRarity) => makeItem(Math.min(ilvl, G.run?.delve ? gearTo(G.save) : ilvl) + (tal().ilvl || 0), minRarity, (tal().luck || 0) + (G.stats.magicFind || 0), null, G.stats.rareFind || 0);
// What one pile of gold is worth on this floor. Long dungeons spread the same gold thinner.
export function pileGold() {
  const r = R(), dn = r.dungeon, gp = D.items.goldPile, thin = dn.thin ?? 1, depth = r.delve ? Math.min(floorLvl(), paidTo(G.save, r)) * D.delve.goldPerLevel : Math.floor(r.floor * thin);
  return Math.max(1, Math.round((rint(gp[0], gp[1]) + D.items.goldPerFloor * depth) * (dn.goldRate ?? 1) * (r.delve ? 1 : thin)));
}
// Gold in the hand, with whatever helps you find more of it.
export function gainGold(n) { const r = R(), g = Math.round(n * (1 + (tal().gold || 0) + (G.stats.goldFind || 0)) * (r.hard ? D.tuning.hard.gold : 1)); r.gold += g; return g; }
export const needsDir = a => ['melee', 'line', 'charge', 'ball', 'blink', 'pierce', 'step', 'route'].includes(a.shape);

// Visual feedback for the UI to animate: floating text and hit flashes on a
// tile. Rules never read these.
// who: the monster it happened to, or null for the player; the text follows them as they move.
// Each turn is played back in beats: your action, then each enemy that attacks,
// one after another. Everything emitted in the same beat plays together, with
// hits landing when a projectile arrives or a lunge connects.
export function emit(who, text, color, flash = '') { R().fx.push({ who, text, color, flash, t0: 0, beat: R().beat }); }
// A projectile (arrow, rock, fire, magic, holy) flying from one tile to another.
export const shot = (kind, from, to) => R().fx.push({ shot: kind, from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y }, t0: 0, beat: R().beat });
// A melee attacker leaning into its target.
export const lunge = (who, to) => R().fx.push({ lunge: [Math.sign(to.x - who.x), Math.sign(to.y - who.y)], who: who === R().p ? null : who, t0: 0, beat: R().beat });
// A ring spreading out from a tile (explosions, shouts), or a beam along a line.
export const ring = (at, radius, color) => R().fx.push({ ring: radius, at: { x: at.x, y: at.y }, color, t0: 0, beat: R().beat });
export const beam = (from, to, color) => R().fx.push({ beam: color, from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y }, t0: 0, beat: R().beat });

// Mana gained during one turn is shown once, at the end of the turn, as one number.
// While an ability goes off, its cost (r.owed) hasn't come out yet. It counts as spent, or what a kill
// gives you from full mana would be lost.
export function gainMana(n, who) { const r = R(), before = r.mana; r.mana = Math.min(G.stats.maxMana + (r.owed || 0), r.mana + Math.round(n)); r.manaThisTurn += r.mana - before; did('mana', r.mana - before, who); }
// What did the work this run, for the end card: r.did.damage, .healing, .mana and .stopped, each by an ability's id or by a name that says it
// ('Getting hit', 'Potions'). Whatever you're using gets the credit unless 'who' says otherwise. js/tally.js reads it out.
// who can be a name, or shares between a few, like { 'Porcupine Targe': 0.6, 'Hedgehog Hauberk': 0.4 }.
export function did(kind, n, who) { const r = R(); if (!r.did || !(n > 0)) return; const o = (r.did[kind] ||= {}); who ||= r.using || 'Talents and gear';
  for (const [k, part] of typeof who === 'string' ? [[who, 1]] : Object.entries(who)) o[k] = (o[k] || 0) + n * part; }
// Which of the uniques you have equipped a stat comes from, for the count above. Anything that isn't a unique is just 'Gear'.
function from(stat) {
  const by = {}; let all = 0;
  for (const it of Object.values(G.save.equip || {})) { const v = it?.stats?.[stat]; if (v > 0) { const k = D.gear.uniques[it.unique]?.name || 'Gear'; by[k] = (by[k] || 0) + v; all += v; } }
  if (!all) return 'Gear'; for (const k in by) by[k] /= all; return by;
}
// Potions: what you own splits into what you carry (up to the cap for each kind)
// and what stays at home in the cottage. Deep Pockets' free ones come on top.
// Peg buys back any potions past the ones you carry. (Always for less than she sells them.)
export const spareOf = (s, id) => D.items.consumables[id].sell ? Math.max(0, (s.potions[id] || 0) - potionCap(id)) : 0;
export function sellSpares(s, id, n = Infinity) {
  const k = Math.min(n, spareOf(s, id)), gold = k * D.items.consumables[id].sell;
  if (!k) return 0;
  s.potions[id] -= k; s.gold += gold;
  return gold;
}
export const potionCap = id => D.tuning.potionCap?.[id] ?? Infinity;
function carryPotions(owned, free) {
  const pack = {}, home = {};
  for (const k of Object.keys(D.items.consumables)) { const n = owned[k] || 0; pack[k] = Math.min(n, potionCap(k)); home[k] = n - pack[k]; }
  pack.health += free;
  return { pack, home };
}

// Heals are flat numbers, capped at full Health. Heals from abilities (not potions or the stairs) grow with the Priest's passive.
// Guard gained, with any talent that adds to it.
export const guardOf = n => Math.round(n * (1 + (tal().guardPct || 0)));
export function healAbility(n, who) {
  n = Math.round(n * (1 + G.stats.healing));
  heal(n, true, who);
  // The Priest's Judgment: a share of the heal also lands on the nearest enemy in sight.
  if (tal().judgment && n > 0) {
    const r = R(), seen = r.monsters.filter(m => m.hp > 0 && r.vis[m.y * r.map.w + m.x]); // not the one you're just finishing off
    const m = seen.sort((a, b) => Math.max(Math.abs(a.x - r.p.x), Math.abs(a.y - r.p.y)) - Math.max(Math.abs(b.x - r.p.x), Math.abs(b.y - r.p.y)))[0];
    if (m) hurt(m, Math.max(1, Math.round(n * tal().judgment)), '#ffe680', 'Judgment');
  }
}
export function heal(n, spill = true, who, quiet = false) {
  const r = R(), before = r.hp, max = G.stats.maxHp;
  if (r.curse && n > 0) n = Math.max(1, Math.round(n * (1 - D.tuning.curseCut))); // Cursed (Sallow Fen)
  if (r.arena?.short && n > 0 && edge('hexer')) n = Math.max(1, Math.round(n * edge('hexer').k));
  r.hp = Math.min(max, r.hp + n);
  if (r.hp > before && !quiet) emit(null, `+${r.hp - before}`, '#7ee07a');
  did('healing', r.hp - before, who);
  // The Paladin's Overflow: healing past full Health becomes Guard, up to a share of max Health (all of it with Unbreakable).
  const over = before + n - max;
  if (spill && over > 0 && G.stats.overflow) did('healing', pileGuard(over), who);
}
// Guard that adds up, where most only tops you up to its own size: as far as the Paladin's Overflow goes. Returns how much of it fitted.
export const guardCap = () => Math.round(G.stats.maxHp * (tal().unbreakable ? 1 : Math.max(G.stats.overflow, G.stats.wallCap)) * (G.run?.keystone ? 2 : 1));
export function pileGuard(n, quiet) {
  const r = R(), was = r.ward; if (was >= guardCap()) return 0;
  r.ward = Math.min(guardCap(), was + guardOf(n)); if (!quiet) emit(null, `guard ${r.ward}`, '#bfe0ff'); return r.ward - was;
}

// ---- starting a run and building floors ----

// A fresh run, before there's a floor under it. 'more' is what an act at the Showground does differently (arena.js).
export function beginRun(dungeonId, dungeon = D.dungeons[dungeonId], more = {}) {
  const s = G.save;
  G.stats = computeStats(s);
  G.run = {
    dungeonId, dungeon, floor: 0, over: false, log: [], fx: [],
    // Hard: the level the first floor starts at (a level above you), or 0.
    hard: s.hard?.[dungeonId] && hardOK(s, dungeonId) ? levelFor(s.totalXp) + D.tuning.hard.above : 0,
    modes: modesOn(s, dungeonId), // challenge modes on for this run (Hard included)
    hp: G.stats.maxHp, mana: G.stats.maxMana, manaThisTurn: 0, cds: {}, kcds: {},
    ward: 0, regen: null, ground: null, brace: null, blood: null, // your active effects
    // You carry at most tuning.potionCap of each potion; the rest wait in the cottage ('home').
    ...carryPotions(s.potions, G.stats.tal.freePotions || 0), freePots: G.stats.tal.freePotions || 0, found: {}, gold: 0, supply: 0, bag: [], startEquip: { ...s.equip }, xp: 0, kills: 0, did: {},
    // Quest bookkeeping: items carried, where quest things appear, and how the run went (for trials).
    beat: 0, objective: pickObjective(dungeonId, s), onpc: null, qitems: {},
    // Work finished on this run, saved when it ends. A death keeps it, except
    // the run's objective (that one needs you to get home).
    claims: [], readied: [], hunt: {}, questFloor: questFloors(dungeonId), questLog: [], potionsUsed: 0, lowHp: false, bossBurning: false,
    // The newer classes: corpses and traps on this floor, and what you've used lately (the Esotericist's memory).
    turn: 0, corpses: [], traps: [], recent: [], lastUse: {}, floorUsed: [], lastAbility: null, repeated: false, manaPotions: 0, farHits: 0,
    ...more,
  };
}

export function startRun(dungeonId) {
  const s = G.save;
  if (dungeonId === 'delve') { startDelve(); return; }
  beginRun(dungeonId);
  log(`You enter ${G.run.dungeon.name}.${G.run.hard ? ' You beat the war drum, and something deep inside answers.' : ''}`, 'big');
  if (G.run.dungeon.trouble && !s.clears?.[dungeonId]) log(G.run.dungeon.trouble);
  const others = G.run.modes.filter(k => k !== 'hard').map(k => D.museum.challenges[k].name);
  if (others.length) log(`Challenge: ${others.join(', ')}.`, 'big');
  newFloor();
}

// Down the old well (delve.js). It has no jobs, quests or challenges in it, only floors.
function startDelve() {
  const d = delveStart(G.save);
  beginRun('delve', {}, { delve: d, objective: null, questFloor: {}, hard: 0, modes: [] });
  log(d.from > 1 ? `You climb down the ladder to floor ${d.from}.` : 'You climb down the old well.', 'big');
  newFloor();
}

// A run in progress, as plain data for the save, so a reload or a crash picks
// up on the same turn. It's written after every action, and a death is
// written the moment it happens, so reloading can't undo one.
const packStr = a => Array.from(a).join(''), unpack = str => Uint8Array.from(str, Number);
export function runSnapshot() {
  const r = R(), { dungeon, fx, say, vis, map, seen, monsters, ...rest } = r;
  return { ...rest, log: r.log.slice(-30), equip: { ...G.save.equip },
    map: { ...map, t: packStr(map.t) }, seen: packStr(seen),
    monsters: monsters.map(({ def, ...m }) => ({ ...m, lvl: def.lvl })) };
}

// The save keeps the gear you came in with (a death puts it back); the run carries what you wear now.
// The game saves when a run ends. Mid-run saves (each floor, and when you close
// the game) come with Tobin's travel journal; without it, a closed tab loses the run. An act at the Showground
// is a minute long and costs nothing to lose, so it's never saved.
export function saveRun() { if (G.run && !G.run.over && !G.run.arena && hasUpgrade(G.save, 'journal')) writeSave({ ...G.save, equip: G.run.startEquip, run: runSnapshot() }); }

export function resumeRun(snap) {
  const { equip, map, seen, monsters, ...rest } = snap;
  G.save.equip = equip;
  G.stats = computeStats(G.save);
  const dungeon = snap.delve ? delveDungeon(snap) : D.dungeons[snap.dungeonId];
  G.run = { ...rest, dungeon, fx: [], say: null,
    map: { ...map, t: unpack(map.t) }, seen: unpack(seen), vis: new Uint8Array(map.w * map.h),
    monsters: monsters.map(({ lvl, ...m }) => { const f = foeFor(m.id, lvl, { hard: rest.hard, dungeon }, !!m.elite); return { ...m, def: m.elite ? eliteDef(f, m.elite) : f }; }) };
  packIds = Math.max(packIds, ...G.run.monsters.map(m => m.pack || 0));
  allyIds = Math.max(allyIds, ...(G.run.allies || []).map(a => a.uid));
  updateFov();
  log('You pick up where you left off.', 'big');
}

// Which floor each dungeon-placed quest thing (a character, a shrine) shows up on this run.
function questFloors(dungeonId) {
  const out = {};
  for (const [id, q] of Object.entries(D.quests)) {
    const f = (q.dungeon || q.goal.dungeon) === dungeonId && (q.goal.floors || q.floors);
    if (f) out[id] = rint(f[0], f[1]);
  }
  return out;
}

// Who takes a finished quest back: the person who gave it, or the one who's
// waiting for it (the Scholar). Nobody means the job board.
export const handInTo = id => D.town.folk.find(f => [].concat(f.gives || []).includes(id) || f.takes === id) || null;

// Handing a finished quest in, in town: its reward, XP included. Returns what you got.
export function handIn(id) {
  // The XP is for the classes that finished it, not whoever's on when you talk. If nobody
  // was (your first dungeon), the class the quest teaches can have it.
  const s = G.save, rw = D.quests[id].reward, did = s.questBy?.[id];
  const msg = complete(s, id, slotCount);
  const ups = rw.xp ? addXp(s, rw.xp, did?.length || (did && !rw.classes) ? did : s.active) : [];
  if (did) delete s.questBy[id];
  G.stats = computeStats(s); writeSave(s);
  return [msg, ...ups.map(u => u[0])].join(' ');
}

// Cashing in a finished bounty or run objective at the job board.
export function cashIn(i) {
  const s = G.save, c = s.claims[i], bits = [];
  s.claims.splice(i, 1);
  if (c.reward.gold) { s.gold += c.reward.gold; bits.push(`${c.reward.gold} gold`); }
  const ups = c.reward.xp ? payJobs(s, [c]) : [];
  if (c.reward.xp) bits.push(`${c.reward.xp} XP`);
  G.stats = computeStats(s); writeSave(s);
  return [`${c.name}: ${bits.join(', ')}.`, ...ups.map(u => u[0])].join(' ');
}

// XP for finished jobs: one lump for each set of classes that did the work, and a hunt
// that took more than one set is split by how much each of them did.
function payJobs(s, cs) {
  const sets = new Map(), give = (by, xp) => { const k = by.join(); sets.set(k, { by, xp: (sets.get(k)?.xp || 0) + xp }); };
  for (const c of cs) {
    if (!c.reward.xp) continue;
    if (!c.did) { give(c.by || s.active, c.reward.xp); continue; }
    const teams = Object.entries(c.did), sum = teams.reduce((a, [, n]) => a + n, 0); let left = c.reward.xp;
    teams.forEach(([k, n], i) => { const xp = i === teams.length - 1 ? left : Math.floor(c.reward.xp * n / sum); left -= xp; give(k ? k.split(',') : [], xp); });
  }
  const all = [...sets.values()].flatMap(x => addXp(s, x.xp, x.by)), key = u => u[0].replace(/\d+!$/, '');
  return all.filter((u, i) => !all.slice(i + 1).some(v => key(v) === key(u))); // each level up said once
}

// Every finished job at once, paid as one lump: the Captain's stamp and the pigeon post.
export function cashAll() {
  const s = G.save, cs = s.claims || [], sum = k => cs.reduce((a, c) => a + (c.reward[k] || 0), 0), gold = sum('gold'), xp = sum('xp');
  s.claims = []; s.gold += gold;
  const ups = xp ? payJobs(s, cs) : [];
  G.stats = computeStats(s); writeSave(s);
  return { n: cs.length, paid: [gold && `${gold.toLocaleString('en')} gold`, xp && `${xp.toLocaleString('en')} XP`].filter(Boolean).join(' and '), ups: ups.map(u => u[0]) };
}

// Where a finished job goes, and, for the run's objective, that you have to get home first.
// How a line names someone in town: "the Guard Captain", but just "Wren".
export const folkName = f => f.proper ? f.name : `the ${f.name}`;
export const handInLine = (who, getHome) => who?.needs && !globalThis.GQ_UNLOCK_ALL && !G.save.upgrades?.includes(who.needs)
  ? `${folkName(who)[0].toUpperCase() + folkName(who).slice(1)} won't come to Millbrook until there's ${an(D.town.carpenter.upgrades[who.needs]?.name.toLowerCase() || who.needs)} to work at. Tobin can build one.`
  : !who && !globalThis.GQ_UNLOCK_ALL && !G.save.upgrades?.includes('board') ? `${getHome ? "Get home and you'll" : "You'll"} be paid once Millbrook has a job board.`
  : `${getHome ? 'Get home, then ' : ''}${who ? `report back to ${folkName(who)} in Millbrook` : 'hand it in at the job board'}.`
  .replace(/^./, c => c.toUpperCase());

// A quest finished on a run. It turns 'ready' (to hand in) once you're home.
function questDone(id) {
  const r = R(), q = D.quests[id];
  if (r.readied.includes(id)) return;
  r.readied.push(id);
  const msg = `${q.name} done. ${handInLine(handInTo(id))}`;
  r.questLog.push(msg);
  log(msg, 'big');
  emit(null, `${q.name} done!`, '#e0a83a');
}

// What your classes bring to a new floor, or into the ring: Guard for the Paladin's Watchful and the Mason's Foundations, a beast, a song, coins.
export function kitFloor() { const r = R(); if (tal().floorGuard) r.ward = Math.max(r.ward, guardOf(G.stats.maxHp * tal().floorGuard)); K2.newFloor(); K3.newFloor(); }
export function newFloor() {
  if (R().delve) nextDepth(G.save, R());
  const r = R(), dn = r.dungeon, f = dn.floors[r.floor], [w, h] = dn.size;
  // The map can change floor by floor (Greyvein's mine tunnels give way to its catacombs).
  const kind = f.map || dn.map;
  const SHAPES = { glades: makeGlades, marsh: makeMarsh, sewers: makeSewers, fortress: makeFortress, tower: makeTower, void: makeVoid };
  const m = kind === 'forest' ? makeForest(w, h, dn.forest) : kind === 'caves' ? makeCaves(w, h, dn.caves) : SHAPES[kind] ? SHAPES[kind](w, h) : makeFloor(w, h, dn.rooms);
  if (f.style) m.style = f.style; // how the floor is drawn: 'crypt' is cold grey stone
  Object.assign(r, { map: m, seen: new Uint8Array(w * h), vis: new Uint8Array(w * h),
    monsters: [], items: [], stairs: null, portal: null, npc: null, onpc: null, chest: null, altar: null, shrine: null, fishSpot: null });
  r.p = { ...m.start };
  r.thorns = null; r.curse = null;
  r.corpses = []; r.traps = []; r.floorUsed = []; r.once = {};
  r.pot = null; r.finished = false; r.trail = null; r.goose = G.stats.goose ? { ...r.p } : null;
  // Summons come down the stairs with you, onto the tiles around you.
  if (r.allies?.length) {
    const spots = DIRS.map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => walkable(t.x, t.y));
    let i = 0; r.allies = r.allies.filter(al => al.fly ? Object.assign(al, { x: r.p.x, y: r.p.y }) : spots[i] && Object.assign(al, spots[i++]));
  }
  if (f.boss) spawnGroup(f.boss, m.end.x, m.end.y);
  else r.stairs = { ...m.end };

  const free = () => {
    for (let i = 0; i < 200; i++) {
      const room = pick(m.rooms.slice(1));
      const x = rint(room.x, room.x + room.w - 1), y = rint(room.y, room.y + room.h - 1);
      if (walkable(x, y) && !(x === r.p.x && y === r.p.y) && !allyAt(x, y) && !monAt(x, y) && !itemAt(x, y) && !(r.stairs && r.stairs.x === x && r.stairs.y === y)) return { x, y };
    }
  };
  // Someone who stands there all floor can't be walked through, so never in a gap that's the only way past:
  // the open tiles around them have to join up without theirs.
  const freeToStand = () => {
    for (let i = 0; i < 60; i++) {
      const t = free(); if (!t) return null;
      const near = DIRS.map(([dx, dy]) => ({ x: t.x + dx, y: t.y + dy })).filter(n => walkable(n.x, n.y)), seen = near.slice(0, 1);
      for (const a of seen) for (const b of near) if (!seen.includes(b) && cheb(a, b) === 1) seen.push(b);
      if (near.length && seen.length === near.length) return t;
    }
    return null;
  };
  // A Bait Pit in town crowds every floor.
  const crowd = f.monsters * ((G.stats.crowd || 0) + (r.modes?.includes('swarm') ? 1 : 0)), all = (f.monsters + crowd) * (f.boss ? 1 : dn.few?.count ?? 1), mons = Math.floor(all) + (chance(all % 1) ? 1 : 0);
  for (let i = 0; i < mons; i++) { const p = free(); if (p) spawnGroup(weighted(f.spawn), p.x, p.y); }
  if (r.arena) { r.stairs = null; return free; } // the Showground puts the rest of its own floor together
  // Maybe an elite and its escort (never on the first floor or a boss floor).
  const ec = r.delve ? { ...D.elites.dungeons[r.delve.src], chance: D.delve.elites } : D.elites.dungeons[r.dungeonId];
  if (ec && r.floor > 0 && !f.boss && chance(Math.min(1, ec.chance * (1 + (G.stats.eliteMore || 0))))) { const p = free(); if (p) spawnElite(weighted(f.spawn), p.x, p.y, ec.powers); }
  huntTopUp(free);
  const thin = dn.thin ?? 1;
  for (let i = 0; i < f.gold; i++) { const p = free(); if (p) r.items.push({ ...p, gold: pileGold() }); }
  // A floor's potions, scrolls and gear are carried by its monsters and drop when
  // they die, rather than lying about. A dungeon's 'potionRate' thins out the
  // potions and scrolls (and the ones monsters drop at random too).
  const stock = [];
  for (let i = 0; i < f.items; i++) if (chance((dn.potionRate ?? 1) * thin)) stock.push({ id: weighted(D.items.drops) });
  if (chance(tal().forager || 0)) stock.push({ id: weighted({ health: 1, mana: 1 }) });
  for (let i = 0; i < D.gear.floorItems; i++) if (chance(thin)) stock.push({ gear: findGear(floorLvl()) });
  const carriers = r.monsters.filter(mo => !mo.ally && !mo.def.boss);
  for (const it of stock) {
    if (carriers.length) (pick(carriers).carry ||= []).push(it);
    else { const p = free(); if (p) r.items.push({ ...p, ...it }); }
  }
  // This run's objective: its item somewhere on the middle floor, and for a
  // 'return' one, the character who wants it back.
  const o = r.objective;
  if (o && o.floor === r.floor && !o.done) {
    // Whoever asks: a 'return', 'slay' or 'hunt' job has someone waiting on this floor.
    if (o.npc) { const pn = freeToStand(); if (pn) r.onpc = { ...pn, ...o.npc }; }
    if (o.kind === 'return' || o.kind === 'home') { // one thing to find, or several pieces ('count')
      for (let i = (o.have || 0); i < (o.count || 1); i++) { const pi = free(); if (pi) r.items.push({ ...pi, objective: true, name: o.item }); }
    } else if (o.kind === 'slay' && !o.got) { // a named elite and its pack
      const pe = free(); if (pe) spawnElite(o.monster, pe.x, pe.y, o.powers || 1, o.elite).objElite = true;
    } else if (o.kind === 'cache' && !o.got) { // a locked chest, and a monster on the floor carrying its key
      const pc = free(), holders = r.monsters.filter(mo => !mo.ally && !mo.def.boss);
      if (pc) r.chest = { ...pc, name: o.item };
      if (holders.length) (pick(holders).carry ||= []).push({ objective: true, name: typeof o.key === 'string' ? o.key : 'Key' });
    }
  }
  // Now and then a stray, once there's a pet house to bring it home to.
  if (Math.random() < (D.pets?.chance || 0)) { const kind = strayFor(G.save, homeOf(r)), ps = kind && free(); if (ps) r.items.push({ ...ps, pet: kind }); }
  // A fishing spot: on a floor with water, now and then a rippling patch by the shore.
  const spotKey = SPOT_OF[kind], sp = spotKey && D.fishing?.spots[spotKey];
  if (sp && chance(sp.chance)) {
    const shore = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (m.t[y * w + x] === WATER && DIRS.some(([dx, dy]) => walkable(x + dx, y + dy))) shore.push({ x, y });
    if (shore.length) r.fishSpot = { ...pick(shore), key: spotKey, left: sp.casts + rodMods(G.save).casts };
  }
  // Quest things: a character to meet (until their quest is done), or a shrine for an accepted quest.
  const qs = G.save.quests;
  for (const [id, fl] of Object.entries(r.questFloor)) {
    if (fl !== r.floor) continue;
    const q = D.quests[id], p = q.npc ? freeToStand() : free();
    if (!p) continue;
    if (q.npc && !qs[id]) r.npc = { ...p, id, ...q.npc };
    if (q.goal.type === 'shrine' && qs[id] === 'active') {
      r.shrine = { ...p, id };
      // The dead standing around the Pilgrim's shrine: a fight to get to it, all waking together.
      const g = q.goal.guards;
      if (g) placeAround(r.shrine, g.id, g.count, ++packIds);
    }
    // Something to find that starts a quest (the Emberwood Staff). It turns up
    // again if you lose it before the quest's done.
    if (q.find && (!q.findNeeds || globalThis.GQ_UNLOCK_ALL || G.save.upgrades?.includes(q.findNeeds)) && qs[id] !== 'ready' && qs[id] !== 'done' && !ownsUnique(q.find)) r.items.push({ ...p, gear: makeUnique(q.find, floorLvl()), starts: id });
    // A named elite and its pack, while its quest is on (Wren and her crew): beat it, or take what it carries home.
    const e = q.goal.elite;
    if (e && qs[id] === 'active' && !r.readied.includes(id) && !(q.goal.item && r.qitems[q.goal.item]))
      spawnElite(e.monster, p.x, p.y, e.powers, e.name, e.escort).questElite = id;
  }
  // A wayside shrine, now and then: a pick of blessings for the rest of the run.
  r.altar = null;
  if (D.boons && !r.shrine && Math.random() < D.boons.chance) { const p = free();
    if (p) { const ids = Object.keys(D.boons.boons).sort(() => Math.random() - 0.5).slice(0, D.boons.offer); r.altar = { ...p, offer: ids }; } }
  K.gooseFinds(); kitFloor();
  updateFov();
  if (tal().scout && r.stairs) { r.seen[at(r.stairs.x, r.stairs.y)] = 1; log('You know where the stairs are.'); }
  r.sense = !!tal().treasureSense;
  if (tal().treasureSense) for (const mo of r.monsters) if (mo.carry?.some(it => it.gear)) r.seen[at(mo.x, mo.y)] = 1; // Treasure Sense
}

// Whether you have a unique anywhere: worn, in the stash, or in the bag.
const ownsUnique = id => [...Object.values(G.save.equip || {}), ...G.save.stash, ...(R()?.bag || [])].some(i => i?.unique === id);

// A monster's stats are written where the power curve is 1 (level 11) and grow with the floor's level.
export function monsterAt(id, lvl) {
  // tuning.monsterHp and monsterDamage scale every monster at once (floors are
  // dense, so each one is a little softer).
  // Past the early game, monsters gain on you a little each level ('monsterRamp':
  // [from level, extra per level]), to keep pace with talents and class abilities.
  const b = D.monsters[id], k = P(lvl), t = D.tuning, [r0, rk] = t.monsterRamp || [0, 0], ramp = 1 + Math.max(0, lvl - r0) * rk;
  return { ...b, lvl, hp: Math.max(1, Math.round(b.hp * k * ramp * (t.monsterHp ?? 1))), damage: damageAt(b.damage, lvl).map(d => Math.max(1, Math.round(d * ramp * (t.monsterDamage ?? 1)))),
    armor: Math.round((b.armor || 0) * k), xp: Math.max(1, Math.round(b.xp * D.tuning.xpGrowth.monster ** (lvl - 1))) };
}

// A monster above your character level hits harder and takes longer to kill; one
// below you is softer ('levelGap': [Health, damage] per level of difference, never
// below half, counting at most `cap` levels). Being a few levels over a dungeon is
// what makes it safe to idle.
export function levelEdge(lvl) {
  const [kh, kd, cap = 20] = D.tuning.levelGap || [0, 0], gap = Math.max(-cap, Math.min(cap, lvl - levelFor(G.save?.totalXp || 0)));
  return { gap, hp: Math.max(0.5, 1 + kh * gap), damage: Math.max(0.5, 1 + kd * gap) };
}
export function foeAt(id, lvl) {
  const def = monsterAt(id, lvl), e = levelEdge(lvl);
  if (!e.gap) return def;
  return { ...def, hp: Math.max(1, Math.round(def.hp * e.hp)), damage: def.damage.map(d => Math.max(1, Math.round(d * e.damage))) };
}

export function spawnMonster(id, x, y, pack = 0) {
  const def = foeFor(id, floorLvl()), m = { id, def, x, y, hp: def.hp, awake: false, stun: 0, summoned: false, pack };
  R().monsters.push(m);
  return m;
}

// A monster plus whatever comes with it: a pack (several of the same kind) or
// a boss's escort. A group shares a pack id, so they all wake together.
let packIds = 0;
// ---- elites ----
// A named, tougher monster with powers from data/elites.json. Its def is a
// copy with the powers folded in, so the rest of the game reads it as usual.
export function eliteDef(def, e) {
  const E = D.elites, st = E.stats;
  const d = { ...def, name: e.name, elite: true, hp: Math.round(def.hp * st.hp), xp: Math.round(def.xp * st.xp), damage: def.damage.map(x => Math.round(x * st.damage)) };
  for (const id of e.powers) {
    const p = E.powers[id];
    if (p.damage) d.damage = d.damage.map(x => Math.round(x * p.damage));
    if (p.armor) d.armor = (d.armor || 0) + p.armor + Math.floor((p.armorPerLevel || 0) * def.lvl);
    if (p.dodge) d.dodge = Math.max(d.dodge || 0, p.dodge);
    if (p.hp) d.hp = Math.round(d.hp * p.hp);
    if (p.range && !d.range) { d.range = p.range; d.shot = p.shot || 'arrow'; }
    for (const k of ['lifesteal', 'manaBurn', 'regen', 'thorns', 'swift']) if (p[k]) d[k] = p[k];
  }
  return d;
}
export const elitePowers = m => m.elite.powers.map(id => D.elites.powers[id]);
// A quest's elite has its own name and escort size; the rest are random.
export function spawnElite(id, x, y, n, name = null, escort = null) {
  const E = D.elites, pack = ++packIds, ids = Object.keys(E.powers), powers = [];
  while (powers.length < Math.min(n, ids.length)) { const p = pick(ids); if (!powers.includes(p)) powers.push(p); }
  const m = spawnMonster(id, x, y, pack);
  m.elite = { name: name || `${pick(E.names.first)}${pick(E.names.second)} the ${D.monsters[id].name}`, powers };
  m.def = eliteDef(foeFor(id, m.def.lvl, R(), true), m.elite); m.hp = m.def.hp;
  const ps = powers.map(p => E.powers[p]), call = ps.find(p => p.calls);
  // Rallying: calls more of its own kind when it's hurt (as a boss does).
  if (call && !m.def.summon) m.def.summon = { at: 0.5, id, count: call.calls };
  placeAround(m, id, Math.round((escort ?? rint(E.escort[0], E.escort[1])) * Math.max(1, ...ps.map(p => p.escort || 1)) * (R().dungeon.few ? 0.5 : 1)), pack);
  return m;
}

// A taken hunt can always be finished in one full run: across the floors its
// monster lives on, enough of them spawn for about 130% of what's left to kill.
// They stand in for other monsters on the floor rather than adding to them, so
// a floor holds as many as usual (and gives as much XP).
const HUNT_SPARE = 1.3;
function huntTopUp(free) {
  const r = R(), floors = r.dungeon.floors;
  for (const b of G.save.bounties || []) {
    if (!b.taken || b.kind !== 'hunt' || b.dungeon !== r.dungeonId || b.progress >= b.count) continue;
    const plan = (r.huntPlan ||= {})[b.uid] ||= { target: Math.ceil(HUNT_SPARE * (b.count - b.progress)), spawned: 0 };
    const home = floors.map((f, i) => f.spawn?.[b.monster] ? i : -1).filter(i => i >= 0);
    plan.spawned += r.monsters.filter(m => m.id === b.monster).length;
    const k = home.indexOf(r.floor);
    if (k < 0) continue;
    const due = Math.ceil(plan.target * (k + 1) / home.length);
    for (let tries = 0; plan.spawned < due && tries < 30; tries++) {
      const p = free(); if (!p) break;
      const before = r.monsters.length;
      spawnGroup(b.monster, p.x, p.y);
      const added = r.monsters.length - before;
      plan.spawned += added;
      // Make room: take out as many plain monsters of other kinds (not the boss, an elite or its escort).
      for (let i = 0; i < added; i++) {
        const spare = r.monsters.filter(m => m.id !== b.monster && !m.def.boss && !m.def.escort && !r.monsters.some(o => o.elite && o.pack && o.pack === m.pack));
        if (!spare.length) break;
        r.monsters.splice(r.monsters.indexOf(pick(spare)), 1);
      }
    }
  }
}

function spawnGroup(id, x, y) {
  const def = D.monsters[id], few = !def.boss && R().dungeon.few, pack = (def.pack && !few) || def.escort ? ++packIds : 0;
  const lead = spawnMonster(id, x, y, pack);
  const extra = def.escort && R().dungeon.few ? { ...def.escort, count: Math.max(1, Math.round(def.escort.count / 2)) } : def.escort || (def.pack && !few ? { id, count: def.pack - 1 } : null);
  if (extra) placeAround(lead, extra.id, extra.count, pack);
}

// Put up to n monsters on free tiles near m, spreading outward.
export function placeAround(m, id, n, pack = 0) {
  const r = R(), out = [];
  for (let rad = 1; rad <= 3 && out.length < n; rad++)
    for (let dy = -rad; dy <= rad && out.length < n; dy++) for (let dx = -rad; dx <= rad && out.length < n; dx++) {
      const x = m.x + dx, y = m.y + dy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) === rad && walkable(x, y) && !monAt(x, y) && !allyAt(x, y) && !(x === r.p.x && y === r.p.y)) out.push(spawnMonster(id, x, y, pack));
    }
  return out;
}

export function wake(m) {
  if (m.awake) return;
  for (const o of R().monsters) if (o === m || (m.pack && o.pack === m.pack)) o.awake = true;
  if (R().arena?.short) shortWake(m);
}

export function updateFov() {
  const r = R();
  // A ring at the Showground is lit from end to end.
  if (r.map.ring && !r.arena.fog) { r.vis.fill(1); for (const m of r.monsters) wake(m); return; }
  const rad = r.modes?.includes('dark') ? D.museum.challengeView : D.tuning.viewRadius, w = r.map.w;
  r.vis = fov(r.map, r.p.x, r.p.y, rad); let fresh = 0; // tiles you'd never seen before
  // Only the square around you can be in view.
  for (let y = Math.max(0, r.p.y - rad); y <= Math.min(r.map.h - 1, r.p.y + rad); y++)
    for (let i = y * w + Math.max(0, r.p.x - rad), e = y * w + Math.min(w - 1, r.p.x + rad); i <= e; i++) if (r.vis[i]) { if (!r.seen[i]) fresh++; r.seen[i] = 1; }
  K.charted(fresh);
  // An elite says who it is the first time you see it.
  for (const mo of r.monsters) if (mo.elite && !mo.met && r.vis[at(mo.x, mo.y)]) {
    mo.met = true;
    log(`${mo.def.name} is here. ${elitePowers(mo).map(p => `${p.name}: ${p.desc}.`).join(' ')}`, 'bad');
  }
  // Whatever can see you comes for you. In one of the Showground's short versions you have to get close first (short.js).
  const near = r.arena?.short ? D.arena.short.notice : 99;
  for (const m of r.monsters) if (r.vis[at(m.x, m.y)] && cheb(m, r.p) <= near) wake(m);
}

// ---- player actions; each returns true if it took a turn ----

export function move(dx, dy) {
  const r = R(), nx = r.p.x + dx, ny = r.p.y + dy;
  const m = monAt(nx, ny);
  if (m) { basicAttack(m); return endTurn(); }
  const al = allyAt(nx, ny);
  // Know the Ground: every other step's free.
  const stepped = () => { if (r.terrain && !r.halfStep) { r.halfStep = true; updateFov(); return true; } return endTurn(); };
  if (al?.block) r.allies.splice(r.allies.indexOf(al), 1); // through your own wall: that block's gone
  else if (al) { [al.x, al.y] = [r.p.x, r.p.y]; stepTo(nx, ny); return stepped(); } // trade places with your summon
  if (r.npc && r.npc.x === nx && r.npc.y === ny) return talk(r.npc);
  if (r.onpc && r.onpc.x === nx && r.onpc.y === ny) return talkObjective();
  if (r.fishSpot && r.fishSpot.x === nx && r.fishSpot.y === ny) return castSpot();
  if (!walkable(nx, ny)) { const e = r.extras?.find(e => !e.off && e.x === nx && e.y === ny); if (e?.say) log(e.say); return false; }
  stepTo(nx, ny);
  return stepped();
}

export function stepTo(x, y) {
  const r = R();
  r.trail = r.p; r.moved = true; r.p = { x, y }; // (the goose walks where you've just been)
  const it = itemAt(x, y);
  if (it) pickUp(it);
  // Magpie: gold and potions you can see nearby come to you.
  const reach = tal().magpie;
  if (reach) for (const o of r.items.filter(o => (o.gold || o.id) && r.vis[at(o.x, o.y)] && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) <= reach)) pickUp(o);
  if (r.chest && r.chest.x === x && r.chest.y === y) openChest();
  if (r.stairs && r.stairs.x === x && r.stairs.y === y) log('Stairs down. Press Enter to take them.', 'big');
  if (r.shrine && r.shrine.x === x && r.shrine.y === y) log("The Pilgrim's shrine. Press Enter to pray.", 'big');
  if (r.altar && r.altar.x === x && r.altar.y === y) log('A wayside shrine. Press Enter to pray, and pick a blessing for the rest of this run.', 'big');
  if (r.portal && r.portal.x === x && r.portal.y === y) log('The way home. Press Enter to leave with your loot.', 'big');
}

// A fishing spot in a dungeon: walk into it with a rod to cast. Each cast is a
// turn, so mind what's around. The catch comes home with you, or not at all.
function castSpot() {
  const r = R(), sp = r.fishSpot, s = G.save;
  if (!s.upgrades?.includes('rod')) { log('Fish are rising in the water here. With a rod from Tobin, you could fish.'); return false; }
  const c = fishRoll(s, sp.key), k = c.c.kind;
  (r.catches ||= []).push({ id: c.id, lb: c.lb, double: c.double, spot: sp.key, bait: c.bait });
  const name = c.c.proper || /^(The|A|An|Somebody's) /.test(c.c.name) ? c.c.name.replace(/^(A|An) /, w => w.toLowerCase()) : `${/^[AEIOU]/.test(c.c.name) ? 'an' : 'a'} ${c.c.name}`;
  if (k === 'rare') { log(`Something odd on the line! You land ${name}, ${c.lb} lb. It comes home with you.`, 'big'); emit(null, c.c.name, c.c.color); }
  else log(k === 'junk' ? `You pull up ${name}. ${c.c.desc}` : c.double ? `Two on one line! You catch a pair of ${c.c.name}, the bigger one ${c.lb} lb.` : `You catch a ${c.lb} lb ${c.c.name}.`, 'loot');
  if (--sp.left <= 0) { r.fishSpot = null; log('The fish here have scattered.'); }
  return endTurn();
}

// A found job's locked cache: with its key, stepping on it opens it for gold and a piece of gear.
function openChest() {
  const r = R(), o = r.objective, c = r.chest;
  if (!(o?.hasKey || o?.key === true)) { if (!o.seenChest) { o.seenChest = true; log(`${o.text} It's locked. Something on this floor must have the key.`, 'big'); } else log(`The ${c.name} is locked.`); return; }
  r.chest = null; o.got = o.done = true;
  const g = Math.round(o.reward.gold * 2 * (1 + (tal().gold || 0) + (G.stats.goldFind || 0))), gear = findGear(floorLvl(), 'magic');
  r.gold += g; r.bag.push(gear);
  log(`You open the ${c.name}: ${g} gold and ${gear.name} (${gear.rarity}).`, 'loot'); emit(null, c.name, '#e0a83a');
  claim({ xp: o.reward.xp, gold: 0 }, `Opened the ${c.name}`);
}

function pickUp(it) {
  const r = R();
  r.items.splice(r.items.indexOf(it), 1);
  if (it.pet) { (r.strays ||= []).push(it.pet); emit(null, '♥', '#f090b0'); log(`${An(D.pets.species[it.pet].name.toLowerCase())} sniffs your hand and decides to follow you. Get it home and it'll move into the pet house.`, 'loot'); return; }
  if (it.quest) {
    r.qitems[it.quest] = 1; emit(null, it.name, '#ff9a4a');
    const [id] = Object.entries(D.quests).find(([, q]) => q.goal.item === it.quest), who = handInTo(id);
    if (!G.save.quests[id]) { // found before you met its owner (the Captain's notebook): the quest starts here
      G.save.quests[id] = 'active';
      log(`You pick up the ${it.name}. It belongs to ${folkName(who)}, who's waiting in Millbrook.`, 'loot');
      log(`New quest: ${D.quests[id].name}.`, 'loot');
    } else log(`You pick up the ${it.name}. Bring it back to ${who ? folkName(who) : 'the job board'}.`, 'loot');
  }
  else if (it.objective && r.objective.kind === 'cache') {
    r.objective.hasKey = true; emit(null, it.name, '#ff9a4a');
    log(`You pick up the ${it.name}. ${r.chest ? `It'll open the ${r.chest.name}.` : 'It must open something on this floor.'}`, 'loot');
  }
  else if (it.objective && (r.objective.count || 1) > 1 && (r.objective.have = (r.objective.have || 0) + 1) < r.objective.count) {
    const o = r.objective; emit(null, `${it.name} ${o.have}/${o.count}`, '#ff9a4a');
    log(`You pick up ${an(it.name)}: ${o.have} of ${o.count}.`, 'loot');
    if (o.kind === 'home' && o.have === 1 && !G.save.found?.[r.dungeonId]) { log(o.text, 'loot'); takeJob(o); }
  }
  else if (it.objective) {
    const o = r.objective, first = !G.save.found?.[r.dungeonId];
    o.got = true; emit(null, it.name, '#ff9a4a');
    log(o.kind === 'home' ? `You pick up the ${it.name}. ${first ? o.text : 'Bring it back to town this time.'}` : `You pick up the ${it.name}.`, 'loot');
    if (o.kind === 'home' && first) takeJob(o);
  }
  else if (it.gold) {
    log(`You pick up ${gainGold(it.gold)} gold.`, 'loot');
  }
  else if (it.dig) K.digUp(it);
  else if (it.gear) {
    r.bag.push(it.gear);
    log(`You find ${it.gear.name} (${it.gear.rarity}).`, 'loot'); emit(null, it.gear.name, D.gear.rarity[it.gear.rarity].color);
    const q = it.starts && D.quests[it.starts];
    if (q && !G.save.quests[it.starts]) { G.save.quests[it.starts] = 'active'; log(q.offer, 'big'); log(`New quest: ${q.name}.`, 'loot'); }
  }
  else {
    r.pack[it.id] = (r.pack[it.id] || 0) + 1;
    r.found[it.id] = (r.found[it.id] || 0) + 1;
    log(`You pick up ${an(D.items.consumables[it.id].name)}.`, 'loot');
  }
}

export function wait() { return endTurn(); }

// Meeting someone takes no turn. Bumping into them again after that swaps
// places (a turn), so they can never block a narrow gap.
// A finished bounty or run objective. Its XP and gold wait at the job board;
// the objective's only if you get home.
// A hunt can take a few trips. Who did how much of it so far, by the classes on at the time: { 'warrior,mage': 15 }.
const huntTeams = (b, n) => { const k = G.save.active.join(), did = { ...b.did }, rest = b.progress - Object.values(did).reduce((a, x) => a + x, 0); did[k] = (did[k] || 0) + n + Math.max(0, rest); return did; };
function claim(rw, label, objective = false, did = null) {
  const r = R(), by = did ? [...new Set(Object.keys(did).flatMap(k => k ? k.split(',') : []))] : [...G.save.active], split = did && Object.keys(did).length > 1;
  r.claims.push({ name: label, reward: { ...rw }, dungeon: r.dungeonId, objective, by, ...(split && { did }) });
  const msg = `${label} done. ${handInLine(null, objective && !r.over)}`;
  r.questLog.push(msg);
  log(msg, 'big');
  emit(null, `${label}!`, '#e0a83a');
}

// Picking up the job found in this dungeon: it's yours until it's done, even
// if you fall (only what you were carrying for it is lost).
function takeJob(o) {
  const r = R(), s = G.save, { got, done, reward, ...job } = o;
  (s.found ||= {})[r.dungeonId] = { ...job, met: true };
  log(`New job: ${foundText(o).replace(/^./, c => c.toLowerCase()).replace(/\.$/, '')}.`, 'loot');
  saveRun();
}

// Someone talking: it goes in the log, and over their head until your next move.
function say(npc, text) { R().say = { who: npc, name: npc.name, text: text.replace(/^"|"$/g, '') }; }

function talkObjective() {
  const r = R(), o = r.objective, npc = r.onpc;
  if (o.got) {
    log(`${o.kind === 'return' ? `You hand over the ${o.item}. ` : ''}${npc.name}: ${o.thanks}`, 'good'); say(npc, o.thanks);
    o.done = true; r.onpc = null;
    // Handed over in person, so it's done even if you fall on the way out.
    claim(o.reward, `Helped the ${npc.name}`);
    return endTurn();
  }
  if (!o.met) { o.met = true; log(`${npc.name}: ${o.offer}`, 'big'); say(npc, o.offer); takeJob(o); return true; }
  const ask = o.kind === 'slay' ? `${o.elite} is still out there.` : o.kind === 'hunt' ? `${o.have || 0} of ${o.count} so far. Keep going.` : `Any luck with my ${o.item}?`;
  log(`${npc.name}: "${ask}"`); say(npc, ask);
  const { x, y } = npc;
  [npc.x, npc.y] = [r.p.x, r.p.y];
  stepTo(x, y);
  return endTurn();
}

// Someone with a story quest: taking it sends them back to Millbrook to wait
// for you, and there's no dropping it.
function talk(npc) {
  const s = G.save, r = R(), q = D.quests[npc.id];
  s.quests[npc.id] = 'active';
  log(`${npc.name}: ${q.offer}`, 'big'); say(npc, q.offer);
  log(`New quest: ${q.name}. The ${npc.name} heads back to Millbrook.`, 'loot');
  r.npc = null; // drawn where they stood while their bubble's up
  saveRun();
  return true;
}

// A basic attack. Dual wielding makes it two hits, main hand then off hand,
// each with its own crit, dodge and armor, and each counts for on-hit effects.
function basicAttack(m) {
  R().using = 'attack';
  lunge(R().p, m);
  strike(m, 1, null, {}, true); K2.acted();
}

// With a bow, your basic attack is a shot: anyone a shot could reach, nearest first.
export const bowTargets = () => G.stats.range ? targetsFor({ range: G.stats.range }) : [];
export function shootAt(m) {
  if (!bowTargets().includes(m)) return false;
  R().using = 'attack';
  shot('arrow', R().p, m);
  strike(m, 1, null, {}, true); K2.acted();
  return endTurn();
}

// One hit's roll of weapon damage: the main hand, or with hand 'off' the off
// hand at its share (offhandWeaponShare).
export function rollWeapon(st, hand) {
  if (hand === 'off') return Math.max(1, Math.round(D.gear.offhandWeaponShare * rint(st.offDmg[0], st.offDmg[1])));
  return rint(st.dmg[0], st.dmg[1]);
}
// Average damage of one basic attack, both hands, before armor: for the bot and estimates.
// Would putting this on leave you better off? For the "better gear" marks, the sorter and the valet. A higher level boot can
// still cost you Health and armor for bonuses you don't use, so it's not about rarity or item level.
// It scores your stats as they are and with the piece swapped in, and the gain is the difference, in points of Health.
// Staying up and hitting hard both count for less the more of them you've got, and damage counts for whatever's on your bar:
// your weapon, your spells, or some of each. The weights come from a few thousand Idle runs (BALANCE_BASELINE.md).
// Because it's one score for the lot, swapping can only ever climb: two pieces can't each look better than the other.
const POWERS = ['executePct', 'freshPct', 'rageLow', 'bigPct', 'duelPct', 'farPct', 'burningPct', 'rootedPct', 'critDmg', 'fireHit', 'critBurn', 'armorHit', 'burstOnKill', 'cleave', 'pierce', 'critSplash', 'lifeLeech', 'hitLeech',
  'healOnKill', 'guardOnKill', 'wardOnHurt', 'thornsHit', 'riposte', 'echo', 'lastFeet', 'crowdCut', 'stunHit', 'rootHit', 'haste', 'healing', 'overflow', 'potionPower', 'floorHeal', 'flock', 'dodgeCrit'];
export function gearWorth(s) {
  const t = D.tuning, c = computeStats(s), L = Math.max(1, levelFor(s.totalXp || 0)), on = c.abilities.filter(a => s.bar?.includes(a.id));
  const mid = d => (d[0] + d[1]) / 2, mean = (l, f) => l.length ? l.reduce((n, a) => n + f(a), 0) / l.length : 0, ln = Math.log;
  const spells = on.filter(a => a.damage), heals = on.filter(a => a.heal);
  const lean = spells.length / (spells.length + on.filter(a => a.power).length + 0.5); // 0 is all weapon, near 1 is all spells
  const cast = mean(spells, a => mid(a.damage)), mend = mean(heals, a => a.heal);
  // A unique's powers, put into the same terms: a share more damage, damage on top of each weapon hit, or Health back. Only for what's on your bar
  // (Burning's no use to somebody with nothing that burns). They're estimates, on the careful side.
  const fire = on.some(a => a.burn), roots = on.some(a => a.root), calls = on.some(a => a.summon), short = on.filter(a => a.cooldown > 1 && a.cooldown < 9).length;
  const hits = x => (1 + 0.25 * x.executePct + 0.1 * x.freshPct + 0.25 * x.rageLow + 0.25 * x.bigPct + 0.4 * x.duelPct + (c.range || lean > 0.6 ? 0.5 : 0.1) * x.farPct)
    * (1 + (fire || x.fireHit || x.critBurn ? 0.6 : 0) * x.burningPct) * (1 + (roots ? 0.4 : x.rootHit) * x.rootedPct) * (1 + 0.5 * Math.min(t.critCap, x.crit) * x.critDmg);
  const swing = x => (x.damage + 0.8 * x.fireHit + x.armorHit * x.armor + 0.25 * x.burstOnKill) * (1 + (c.range ? 0 : 0.2 * Math.min(1, x.cleave)) + 0.12 * x.pierce + 0.4 * Math.min(t.critCap, x.crit) * x.critSplash);
  const back = x => (x.lifeLeech * x.damage * (1 - lean) + x.hitLeech * Math.max(x.damage, cast) + 0.3 * (x.healOnKill + x.guardOnKill) + 0.4 * x.wardOnHurt + 0.25 * x.thornsHit + 0.2 * x.riposte) / Math.max(1, x.maxHp);
  const extras = x => 0.8 * ln(hits(x)) + 0.8 * lean * ln(1 + x.echo) + 1.2 * back(x) + 0.12 * Math.min(2, x.lastFeet) + 0.5 * x.crowdCut + 0.6 * x.stunHit + 0.2 * x.rootHit + 0.02 * short * x.haste
    + (mend ? 0.3 * ln(1 + x.healing) + 0.3 * x.overflow : 0) + 0.1 * x.potionPower + 0.15 * x.floorHeal + (calls ? 0.4 * x.flock : 0) + (x.dodgeCrit ? 0.3 * Math.min(t.dodgeCap, x.dodge) : 0);
  const score = x => extras(x) + ln(Math.max(1, x.maxHp)) + 0.12 * ln(Math.max(5, x.maxMana)) - 1.5 * ln(1 - armorCut(Math.max(0, x.armor), L))
    + 1.5 * Math.min(t.dodgeCap, x.dodge) + 0.6 * Math.min(t.critCap, x.crit) + 0.8 * (1 - lean) * ln(Math.max(1, swing(x)))
    + (lean && 0.8 * lean * ln(Math.max(1, cast + x.spell) * (1 + x.spellPct))) + (mend && 0.3 * ln(Math.max(1, mend + x.spell)));
  const now = { maxHp: c.maxHp, maxMana: c.maxMana, armor: c.armor, crit: c.crit, dodge: c.dodge, damage: avgWeapon(c), spell: c.spellAll, spellPct: c.spellPct, ...Object.fromEntries(POWERS.map(k => [k, c[k] || 0])) }, was = score(now);
  // Put a piece on (by = 1) or take it off (by = -1). An empty weapon slot is your bare hands.
  const move = (x, it, slot, by) => {
    const hand = slot === 'offhand' && it?.damage ? D.gear.offhandWeaponShare : 1, dmg = it?.damage || (slot === 'weapon' ? unarmedDamage() : null);
    for (const [k, v] of Object.entries(it?.stats || {})) if (k in x) x[k] += by * v * (k === 'damage' ? hand : 1);
    if (dmg) x.damage += by * mid(dmg) * hand; };
  const gain = (it, slot = it.slot) => {
    const x = { ...now }, swap = (sl, to) => { move(x, s.equip[sl], sl, -1); move(x, to, sl, 1); };
    swap(slot, it);
    if (slot === 'weapon' && twoHanded(it)) swap('offhand', null); else if (slot === 'offhand' && twoHanded(s.equip.weapon)) swap('weapon', null);
    return c.maxHp * (score(x) - was); };
  return { gain, hp: c.maxHp, least: Math.max(3, c.maxHp * 0.04) }; // least: a smaller gain than this is a toss-up
}
// How much better off an item would leave you, or 0 if it's no better or a toss-up.
export function gainsFrom(s) {
  const { gain, least } = gearWorth(s);
  return (it, slot) => { const n = gain(it, slot); return n > least ? n : 0; };
}
// How hard an ability hits right now. The Warrior's Payback goes up with every hit you've taken since the last one (r.grudge).
export const hitPower = a => a.power + (a.payback ? a.payback.per / 100 * Math.min(a.payback.max, R()?.grudge || 0) : 0);
// Which one an 'either' ability uses.
export const asSpell = st => st.spellAll > avgWeapon(st);
export const avgWeapon = st => (st.dmg[0] + st.dmg[1]) / 2 + (st.offDmg ? D.gear.offhandWeaponShare * (st.offDmg[0] + st.offDmg[1]) / 2 : 0);

// Every hit on a monster goes through here. Attacks always hit unless the
// monster has dodge. Weapon attacks scale by power; spells have a fixed range
// plus their class's spell bonus (fx.bonus). No bonuses by monster type, by design.
// A weapon hit while dual wielding is two hits, main hand then off hand; the
// second only lands if the first left the monster standing. Spells are one hit.
export function strike(m, power, fixed, fx = {}, lungeOff = false) {
  const hit = strikeAll(m, power, fixed, fx, lungeOff), r = R();
  if (r.stray) K2.stray(m, power, fixed, fx);
  if (r.twin && !fx.again && !r.over && r.monsters.includes(m)) { r.beat++; strikeAll(m, power, fixed, { ...fx, again: true, jumped: true, mult: (fx.mult || 1) * 0.5 }); } // the Hexbow's Twin String
  return hit;
}
function strikeAll(m, power, fixed, fx, lungeOff) {
  if (fixed || !G.stats.offDmg) return strikeOnce(m, power, fixed, fx);
  const hit = strikeOnce(m, power, null, { ...fx, hand: 'main' });
  if (m.hp <= 0 || !R().monsters.includes(m)) return hit;
  R().beat++;
  if (lungeOff) lunge(R().p, m);
  return strikeOnce(m, power, null, { ...fx, hand: 'off' }) || hit;
}

const beside = () => R().monsters.filter(o => cheb(o, R().p) <= 1).length; // how many are next to you
// An enemy that isn't paying attention to you: asleep, stunned, Rooted, busy
// with a goose or one of your summons, or just Shadowstepped behind. Backstab doubles on it.
export const unaware = m => !m.awake || m.stun > 0 || m.root > 0 || m.goosed > 0 || !!m.exposed || !!m.open || (m.taunt != null && (R().allies || []).some(a => a.uid === m.taunt));
// At the Showground a boss can be wide open ('open'), behind something ('take' is the share that gets through),
// or ready for what you did last ('ready').
// (and in a short version, the Armorer's edge is on all of them).
const takes = (m, d) => { const k = (m.open ? m.open.take : m.take ?? 1) * (m.ready && m.ready === R().using ? D.arena.ready : 1) * (R().arena?.short ? edge('armorer')?.k ?? 1 : 1); return k === 1 ? d : Math.max(1, Math.round(d * k)); };
// Stun something. A Showground boss shrugs off the next one for a few turns, so nobody's held still for a whole act.
export function daze(m, n, word = 'dazed') {
  if (m.act && m.steady > 0) { emit(m, 'shrugs it off', '#c8c0b0'); return; }
  m.stun = Math.max(m.stun || 0, n); wake(m); emit(m, word, '#ffe680');
  if (m.act) m.steady = n + D.arena.steady;
}
// Burning and Bleeding, a turn at a time.
const tick = (m, d, color, who) => { d = takes(m, d); did('damage', Math.min(d, m.hp), who); m.hp -= d; emit(m, `${d}`, color); if (m.act) actHurt(m, d); };
const FAR = 3; // tiles off that count as far, for the Ranger's Steady Aim and Deadeye
function strikeOnce(m, power, fixed, fx = {}) {
  const r = R();
  if (m.def.dodge && chance(m.def.dodge)) { log(`${The(m)} dodges.`); emit(m, 'dodge', '#c8c0b0'); return false; }
  // The Mage's Spellblade (a talent, or carried by the Emberwood Staff): weapon hits count as spells.
  const blade = !!(tal().spellblade || G.stats.spellblade), weapon = fixed && !G.stats.hexbow ? 0 : rollWeapon(G.stats, fx.hand);
  const mix = K2.mixed(weapon, fx.hand === 'off'), spell = !!fixed || blade || !!mix?.spell; // the Hexbow: whichever's bigger, and some of the other
  // fx.extra: flat damage on top (Shield Slam's spent Guard).
  let d = (fixed ? rint(fixed[0], fixed[1]) + (fx.bonus || 0) + (mix && fx.ability && fx.bonus >= G.stats.spellAll ? Math.round((mix.d - G.stats.spellAll) * (fx.share || 1)) : 0) : Math.round((mix ? mix.d : weapon) * power) + (blade && !mix?.spell ? G.stats.spellAll : 0) + Math.round((G.stats.armorHit || 0) * G.stats.armor)) + (fx.extra || 0);
  if (spell && G.stats.spellPct) d = Math.round(d * (1 + G.stats.spellPct));
  // The Warrior's Berserker: harder hits the more Health you're missing.
  if (tal().berserk) d = Math.round(d * (1 + tal().berserk * Math.max(0, 1 - r.hp / G.stats.maxHp)));
  // The Rogue: Backstab (fx.unaware) and Exploit on an enemy that isn't paying attention; Mark for Death; Killing Spree.
  if (unaware(m) && (fx.unaware || tal().unawarePct)) d = Math.round(d * (fx.unaware || 1) * (1 + (tal().unawarePct || 0)));
  m.exposed = false;
  const helped = []; // [what, how much harder], for the end card
  if (m.mark) { d = Math.round(d * (1 + m.mark.pct / 100)); helped.push([m.mark.map ? 'herebe' : 'markdeath', m.mark.pct / 100]); }
  if (r.spree) { d = Math.round(d * (1 + r.spree.pct / 100)); helped.push(['spree', r.spree.pct / 100]); }
  // The Guild Hall's classes: High Ground, Finished Map, Last Orders (softer), Bar Fight, and the goose's Bad Influence and Deeply Offended.
  const kit = (r.terrain && tal().highGround || 0) + (r.finished && tal().finishedMap || 0) - (r.wobble ? r.wobble.soft / 100 : 0) + (tal().barFight && K.tabOwed() >= 1 ? tal().barFight : 0) + (m.goosed > 0 ? tal().busyPct || 0 : tal().offended || 0) + K2.harder(m) + K3.harder(m);
  if (kit) d = Math.round(d * (1 + kit));
  helped.push(...K3.behind(m, kit));
  if (fx.mult) d = Math.round(d * fx.mult); // the Esotericist's bonus for a fresh ability, and a jump's share
  if (!fx.jumped) d *= K2.lucky7();
  // The Ranger's Steady Aim: harder hits on anything far off (and softer ones back, in monsterAttack).
  const far = cheb(m, r.p) >= FAR;
  if (far && G.stats.farPct) d = Math.round(d * (1 + G.stats.farPct));
  // Unique powers: more against the nearly dead, the untouched, and while you're badly hurt yourself.
  if (G.stats.executePct && m.hp < m.def.hp * 0.3) d = Math.round(d * (1 + G.stats.executePct));
  if (G.stats.freshPct && m.hp >= m.def.hp) d = Math.round(d * (1 + G.stats.freshPct));
  if (G.stats.rageLow && r.hp < G.stats.maxHp / 2) d = Math.round(d * (1 + G.stats.rageLow));
  if (G.stats.bigPct && (m.def.elite || m.def.boss)) d = Math.round(d * (1 + G.stats.bigPct));
  if (G.stats.duelPct && beside() <= 1) d = Math.round(d * (1 + G.stats.duelPct));
  m.lastSpell = spell;
  let crit = chance(G.stats.crit);
  if (fx.sureCrit) crit = true; // Loaded Dice
  if (r.sureCrit) { crit = true; r.sureCrit = false; } // Assassin: the first hit after a Shadowstep
  if (far && tal().deadeye && (r.farHits = (r.farHits || 0) + 1) % 3 === 0) crit = true; // Deadeye: every third far hit
  if (crit) d = Math.round(d * D.tuning.critMult * (1 + (G.stats.critDmg || 0)));
  m.lastCrit = crit; if (crit) K2.critted(m, fx);
  K3.hitPays(crit);
  if (crit) gainMana(G.stats.critMana, 'Critical hits'); // the Rogue's other half: a critical hit pays, from any distance
  if (m.burn && G.stats.burningPct) d = Math.round(d * (1 + G.stats.burningPct));
  if (m.root && G.stats.rootedPct) d = Math.round(d * (1 + G.stats.rootedPct)); // the Druid's Creeping Roots, and a few uniques
  const raw = d;
  // Plate (the Bastion's knights): weapon hits lose a share, and magic goes through as if no armor were there.
  const through = fx.ignoreArmor || (!fixed && G.stats.pierce), plate = m.def.plate && !through;
  if (plate && !spell) d = Math.round(d * (1 - m.def.plate));
  d = Math.max(1, d - (through || (plate && spell) ? 0 : (m.def.armor || 0))); // Aimed Shot finds the gaps in armor
  const took = raw - d; // said in the log when armor ate at least half the hit
  d = takes(m, d);
  did('damage', Math.min(d, m.hp));
  for (const [who, k] of helped) did('extra', Math.min(d, m.hp) * k / (1 + k), who);
  m.hp -= d;
  if (m.act) actHurt(m, d);
  if (fx.guard) { const r = R(); r.ward = Math.max(r.ward, guardOf(d * fx.guard)); emit(null, `guard ${r.ward}`, '#bfe0ff'); }
  if (fx.pile) pileGuard(d * fx.pile); // Holy Strike
  if (fx.drain) healAbility(Math.round(d * fx.drain)); // and with Zealot
  if (spell && tal().spellLeech) healAbility(Math.round(d * tal().spellLeech), 'Lifebond'); // the Priest's Lifebond
  const bl = R().blood;
  if (bl) { healAbility(bl.heal, 'bloodlust'); gainMana(bl.mana, 'bloodlust'); }
  if (r.aura) healAbility(r.aura.heal, 'Aura of Devotion'); // the Paladin's Aura of Devotion
  if (!fixed && G.stats.lifeLeech) { const h = Math.round(d * G.stats.lifeLeech); if (h > 0) heal(h, true, from('lifeLeech')); } // a unique's life leech
  if (G.stats.hitLeech) { const h = Math.round(d * G.stats.hitLeech); if (h > 0) heal(h, true, from('hitLeech')); }
  wake(m);
  emit(m, crit ? `${d}!` : `${d}`, crit ? '#ffb347' : '#ffffff', 'hit');
  log(`${crit ? 'Critical! ' : ''}You hit ${the(m)} for ${d}.${took >= 2 && took >= d ? ` Its armor stopped ${took}.` : ''}`, crit ? 'crit' : '');
  // The Mage's passive: mana back from every spell hit, paid once the spell's cost is.
  // A Thorns elite hurts you back for a weapon hit up close (it can't finish you off).
  if (!fixed && m.def.thorns && Math.max(Math.abs(m.x - R().p.x), Math.abs(m.y - R().p.y)) <= 1) {
    const r = R(), t = Math.min(m.def.thorns, r.hp - 1);
    if (t > 0) { r.hp -= t; emit(null, `-${t}`, '#ff5a4a'); }
  }
  if (fixed) R().refund = (R().refund || 0) + G.stats.manaOnSpellHit;
  else if (spell) gainMana(G.stats.manaOnSpellHit, 'Spell hits'); // Spellblade
  // The Mage's Spell Echo: a spell hit may land again, once.
  const again = (tal().echo || 0) + (G.stats.echo || 0);
  if (spell && m.hp > 0 && again && chance(again)) {
    const e = Math.max(1, Math.min(m.hp, d)); did('damage', e, 'Spell Echo'); m.hp -= e; emit(m, `echo ${e}`, '#b49cff', 'hit'); log(`Echo! ${The(m)} takes ${e} more.`);
  }
  else if (tal().manaOnWeaponHit) gainMana(tal().manaOnWeaponHit, 'Weapon hits'); // the Priest's Zeal
  if (crit && G.stats.critSplash) for (const o of r.monsters.filter(o => o !== m && cheb(o, m) <= 1)) hurt(o, Math.max(1, Math.round(d * G.stats.critSplash)), '#ffb347', from('critSplash'));
  if (m.hp <= 0) { if (fx.burn) m.burnedDown = true; kill(m); return true; } // a fire ability's killing blow counts as Burning
  if (fx.stun) daze(m, fx.stun, 'stunned');
  if (fx.root) root(m, fx.root); // Pin Down, Bone Prison
  if (fx.bleed) { m.bleed = { dmg: Math.max(m.bleed?.dmg || 0, fx.bleed), turns: 4 }; emit(m, 'bleeding', '#e05050'); } // the Rogue's Serrated
  if (fx.burn) ignite(m, burnWith(fx));
  if (fx.ability && tal().firebrand) ignite(m, { dmg: tal().firebrand, turns: 3 }); // the Pyromancer's Firebrand
  // A fire weapon (the Emberwood Staff) sets whatever it hits Burning.
  if (!fixed && G.stats.fireHit) ignite(m, { dmg: G.stats.fireHit, turns: 3 });
  if (crit && G.stats.critBurn) ignite(m, { dmg: G.stats.critBurn, turns: 3 });
  // Unique powers on a weapon hit: a chance to Root or stun it, and a chance to cleave into a second enemy next to you.
  if (!fixed && G.stats.rootHit && chance(G.stats.rootHit)) root(m, 2);
  if (!fixed && G.stats.stunHit && chance(G.stats.stunHit)) daze(m, 1, 'stunned');
  if (!fixed && !G.stats.range && G.stats.cleave && chance(G.stats.cleave)) {
    const o = r.monsters.find(o => o !== m && cheb(o, r.p) <= 1);
    if (o) { log(`Your swing carries on into ${the(o)}.`); hurt(o, Math.max(1, Math.round(d / 2)), '#e8e0d0'); }
  }
  const s = m.def.summon;
  if (s && !m.summoned && m.hp <= m.def.hp * s.at) {
    m.summoned = true;
    log(`${The(m)} calls for help!`, 'bad');
    for (const o of placeAround(m, s.id, r.dungeon.few ? Math.max(1, Math.round(s.count / 2)) : s.count, m.pack)) o.awake = true;
  }
  return true;
}

// Burn ticks carry a third of the caster's spell bonus.
const burnWith = fx => ({ ...fx.burn, dmg: fx.burn.dmg + Math.round((fx.bonus || 0) / 3) });

function ignite(m, burn) {
  if (tal().burnTurns) burn = { ...burn, turns: burn.turns + tal().burnTurns }; // the Pyromancer's Smolder
  m.burn = { dmg: Math.max(m.burn?.dmg || 0, burn.dmg), turns: Math.max(m.burn?.turns || 0, burn.turns) };
}

// Damage that skips crits and bonuses (Wildfire's burst, for example).
export function hurt(m, d, color, who) {
  d = takes(m, d);
  did('damage', Math.min(d, m.hp), who);
  m.hp -= d;
  if (m.act) actHurt(m, d);
  wake(m);
  emit(m, `${d}`, color, 'hit');
  if (m.hp <= 0) kill(m);
}

// What your classes get out of a kill, once whatever it was carrying is dealt with.
function onKill(m) {
  const r = R();
  // The Rogue's Cutthroat: mana when something dies next to you (or marked, Bleeding with Bloodletting, or on a Killing Spree).
  if (G.stats.cutthroat && (cheb(m, r.p) <= 1 || m.mark || r.spree || (m.bleed && tal().bleedCounts))) gainMana(G.stats.cutthroat * (tal().assassin ? 2 : 1), 'Kills');
  if (r.spree && r.cds.shadowstep) r.cds.shadowstep = 0; // Killing Spree brings Shadowstep back
  // The Rogue's Falter: a kill up close leaves the other enemies next to you dazed for a turn,
  // and they lose track of you until your next hit (a Backstab on one does double).
  if (G.stats.falter && cheb(m, r.p) <= 1) for (const o of r.monsters) if (cheb(o, r.p) <= 1 && !o.def.boss) { o.stun = Math.max(o.stun || 0, G.stats.falter); o.exposed = true; emit(o, 'dazed', '#ffe680'); }
  // The Necromancer's Gravecaller: what dies near you leaves a corpse for a while.
  if (G.stats.gravecaller && cheb(m, r.p) <= 4) {
    r.corpses = (r.corpses || []).filter(c => c.x !== m.x || c.y !== m.y);
    r.corpses.push({ x: m.x, y: m.y, turns: G.stats.gravecaller + (tal().corpseTurns || 0) });
  }
  // Kills give no mana by themselves (tuning.manaPerKill is 0): that's for
  // classes and staves to add.
  gainMana(D.tuning.manaPerKill + (m.burn ? tal().manaOnBurnKill || 0 : 0), 'Kills'); if (G.stats.manaOnKill) gainMana(G.stats.manaOnKill, from('manaOnKill'));
  if (tal().healOnKill) heal(tal().healOnKill, true, 'Kills');
  K2.landed(m); K3.killed();
}

export function kill(m) {
  // Once each: a heal or a burst set off by the killing blow can hit the same monster again on its way down.
  const r = R(), i = r.monsters.indexOf(m);
  if (i < 0) return;
  r.monsters.splice(i, 1);
  // It stays on screen until the hit that killed it lands.
  if (!m.tamed) r.fx.push({ dying: true, who: m, t0: 0, beat: r.beat });
  r.kills++;
  if (m.id && D.monsters[m.id] && !r.arena) { const sl = (G.save.slain ||= {}); sl[m.id] = (sl[m.id] || 0) + 1; } // for the museum's Beasts wing
  for (const k in r.kcds) if (r.kcds[k] > 0) r.kcds[k]--;
  if (tal().tabKill && r.tab?.length && cheb(m, r.p) <= 1) K.easeTab(tal().tabKill, 'Put It on His');
  // Unique powers on a kill: Health back, Guard, and a burst that hurts everything next to the body (it can chain).
  if (G.stats.healOnKill && r.hp > 0) heal(G.stats.healOnKill, true, from('healOnKill'));
  if (G.stats.guardOnKill && r.hp > 0) { r.ward = Math.max(r.ward || 0, guardOf(G.stats.guardOnKill)); }
  if (G.stats.burstOnKill) { emit(m, 'burst', '#ff9a5a');
    for (const o of r.monsters.filter(o => cheb(o, m) <= 1)) hurt(o, G.stats.burstOnKill, '#ff9a5a', from('burstOnKill')); }
  // Living Flame: a Burning enemy's fire jumps to whatever's next to it when it dies.
  if (m.burn && tal().spreadOnDeath) for (const o of r.monsters) if (!o.burn && Math.max(Math.abs(o.x - m.x), Math.abs(o.y - m.y)) <= 1) { ignite(o, m.burn); wake(o); emit(o, 'burning', '#ff8a3a'); }
  // The Showground pays when the act's over, not by the kill.
  if (r.arena) { log(`${The(m)} is down.`, 'good'); onKill(m); actDown(m); return; }
  // A long dungeon's 'thin' scales what ordinary kills pay (see stretchDungeons in scale.js).
  const share = shareOf(m.def, r.dungeon), thin = (m.def.boss || m.def.elite ? 1 : (r.dungeon.thin ?? 1)) * share;
  const xp = Math.max(1, Math.round(m.def.xp * D.tuning.killXp * (r.dungeon.xp ?? 1) * (r.delve ? share : thin) * xpFalloff(m.def.lvl, levelFor(G.save.totalXp || 0)))); // a dungeon's 'xp' evens out its kills (tools/xpcal.py), and the Delve's has the thinning in it, bosses and all
  // Supplies: every dungeon drops its own, for building in town. Picked up as it falls.
  const sup = !m.summoned && !r.delve && supplyOf(r.dungeonId), Bd = D.buildings;
  if (sup) {
    // A dungeon's 'supplyRate' thins its drops, so the late dungeons pay about as much per run as the early ones.
    const rate = (r.dungeon.supplyRate ?? 1) * (1 + (G.stats.supplyFind || 0)) * handMult() * share * (r.hard ? D.tuning.hard.supply : 1), base = m.def.boss ? Bd.supplyBoss : m.def.elite ? Bd.supplyElite : Bd.supplyChance;
    const n = Math.floor(base * rate) + (chance(base * rate % 1) ? 1 : 0);
    if (n) { r.supply = (r.supply || 0) + n; emit(m, `+${n} ${supplyName(sup)}`, Bd.supplies[sup].color); }
  }
  // Cooking ingredients, once the tavern's open: the dungeon's own, thinned like supplies.
  const ing = !m.summoned && G.save.upgrades?.includes('tavern') && !r.delve && ingredientOf(r.dungeonId);
  if (ing) {
    const rate = (r.dungeon.supplyRate ?? 1) * (1 + (G.stats.supplyFind || 0)) * share, base = m.def.boss ? Bd.ingredientBoss : m.def.elite ? Bd.ingredientElite : Bd.ingredientChance;
    const n = Math.floor(base * rate) + (chance(base * rate % 1) ? 1 : 0);
    if (n) { r.ingred = (r.ingred || 0) + n; emit(m, `+${n} ${supplyName(ing)}`, Bd.supplies[ing].color); }
  }
  // A found job: its named elite down, or one more of the kind you were asked to hunt.
  const ob = r.objective;
  if (ob && !ob.got && !ob.done) {
    if (ob.kind === 'slay' && m.objElite) {
      ob.got = true; const who = ob.elite.replace(/^./, c => c.toUpperCase());
      log(ob.npc ? `${who} is dead. Tell the ${ob.npc.name}.` : `${ob.text} ${who} won't be any more trouble.`, 'big');
      if (!ob.npc) { ob.done = true; claim(ob.reward, `Put down ${ob.elite}`); }
    }
    if (ob.kind === 'hunt' && m.id === ob.monster && (ob.have = (ob.have || 0) + 1) >= ob.count) { ob.got = true; log(`That's ${ob.count}. Back to the ${ob.npc.name}.`, 'big'); }
  }
  const qe = m.questElite && D.quests[m.questElite]?.goal.elite; // a quest's named elite has its own last words
  log(qe?.doneLog ? `${qe.doneLog} (+${xp} XP)` : `${The(m)} ${m.tamed ? 'stops fighting' : 'dies'}. (+${xp} XP)`, qe ? 'big' : 'good');
  onKill(m);
  gainXp(xp);
  for (const b of [...(G.save.bounties || [])]) {
    if (!b.taken || b.kind !== 'hunt' || b.dungeon !== r.dungeonId || b.monster !== m.id) continue;
    const n = r.hunt[b.uid] = (r.hunt[b.uid] || 0) + 1; // counted for good once you're home
    if (b.progress + n === b.count) claim(bountyReward(b), b.name, false, huntTeams(b, n));
  }
  const qs = G.save.quests; // none of them are about the Delve, even when it's the same boss
  if (!r.delve) for (const [id, q] of Object.entries(D.quests)) {
    const g = q.goal, open = !qs[id] || qs[id] === 'active';
    // The early class quests can't be missed: the boss of the dungeon that opens their
    // class slot finishes them (the Pilgrim's) or carries their item (the Scholar's), met or not.
    if (g.orKill === m.id && open && !r.readied.includes(id)) { if (!qs[id]) (G.save.unmet ||= {})[id] = true; qs[id] = 'active'; log(g.orKillLog, 'big'); questDone(id); continue; }
    if (g.always === m.id && open && !r.qitems[g.item] && !r.items.some(i => i.quest === g.item)) { r.items.push({ x: m.x, y: m.y, quest: g.item, name: g.itemName }); continue; }
    if (qs[id] !== 'active') continue;
    // A quest's named elite: beating it is the job (Wren), or it drops what you came for (the Grave Lantern).
    if (m.questElite === id) {
      if (g.type === 'elite') questDone(id);
      else if (g.type === 'bring' && !r.qitems[g.item]) r.items.push({ x: m.x, y: m.y, quest: g.item, name: g.itemName });
    }
    if (g.type === 'kill' && g.monster === m.id && (!g.wielding || G.save.equip.weapon?.unique === g.wielding)) questDone(id);
    // A quest item drops from its carrier, once, while you don't have it.
    if (g.type === 'bring' && g.from === m.id && !r.qitems[g.item] && !r.items.some(i => i.quest === g.item) && chance(g.chance))
      r.items.push({ x: m.x, y: m.y, quest: g.item, name: g.itemName });
  }
  if (m.def.boss) {
    if (r.delve) (r.delve.bosses ||= []).push([depthOf(r), The(m), Math.max(1, Math.round(100 * r.hp / G.stats.maxHp))]); // for the end card
    r.bossName = the(m); r.bossBurning = !!(m.burn || m.burnedDown);
    r.bossSpell = !!m.lastSpell;
    r.bossRooted = !!m.root; r.bossCrit = !!m.lastCrit; r.bossBy = r.using; K3.bossDown(m); r.bossMarked = !!m.mark?.map; r.bossPaid = K.tabOwed() < 1;
    // How the newer classes' trials check the boss's last moment.
    r.bossClose = cheb(m, r.p) <= 1; r.bossFar = cheb(m, r.p) >= 3; r.bossGuarded = r.ward > 0; r.bossAllies = (r.allies || []).length;
    // Never on top of a shrine: Enter there means pray, and Idle would stand praying instead of going home.
    const taken = (x, y) => [r.altar, r.shrine].some(o => o && o.x === x && o.y === y);
    const at0 = !taken(m.x, m.y) ? [0, 0] : DIRS.find(([dx, dy]) => walkable(m.x + dx, m.y + dy) && !taken(m.x + dx, m.y + dy) && !(m.x + dx === r.p.x && m.y + dy === r.p.y)) || [0, 0];
    r.portal = { x: m.x + at0[0], y: m.y + at0[1] };
    // The boss drops its share of loot around where it fell: better than usual, sometimes its own unique.
    const spots = [[0, 0], ...DIRS].map(([dx, dy]) => [m.x + dx, m.y + dy]).filter(([x, y]) => walkable(x, y) && !itemAt(x, y) && !(x === r.portal.x && y === r.portal.y) && !(x === r.p.x && y === r.p.y));
    const loot = Array.from({ length: D.gear.bossDrops }, () => findGear(m.def.lvl + 2, 'magic'));
    if (tal().fortune) loot.push(findGear(m.def.lvl + 2, 'rare'));
    if (r.delve && floorLvl() >= D.delve.rareBoss) loot.push(findGear(m.def.lvl + 2, 'rare')); // that deep, always a good one
    const u = m.def.unique;
    if (u && chance(r.delve ? D.delve.bossUnique : u.chance)) loot.push(makeUnique(u.id, Math.min(m.def.lvl + 2, r.delve ? gearTo(G.save) : Infinity) + (tal().ilvl || 0)));
    loot.forEach((g, i) => spots[i] && r.items.push({ x: spots[i][0], y: spots[i][1], gear: g }));
    if (r.delve) delveLanding(r); else log(`A way home opens where ${the(m)} fell. It's cleared once you're through it.`, 'big');
  } else if (m.def.elite) {
    // An elite drops its stash around where it fell: gear and a fat pile of gold.
    const L = D.elites.loot, gp = D.items.goldPile;
    // Never on your own tile: you pick things up by stepping onto them.
    const spots = [[0, 0], ...DIRS].map(([dx, dy]) => [m.x + dx, m.y + dy]).filter(([x, y]) => walkable(x, y) && !itemAt(x, y) && !(x === r.p.x && y === r.p.y));
    const loot = [...Array.from({ length: L.gear }, () => ({ gear: findGear(m.def.lvl + 2, L.minRarity) })),
      { gold: Math.round(L.gold * (rint(gp[0], gp[1]) + D.items.goldPerFloor * (r.delve ? Math.min(floorLvl(), paidTo(G.save, r)) * D.delve.goldPerLevel : Math.floor(r.floor * (r.dungeon.thin ?? 1)))) * (r.dungeon.goldRate ?? 1)) }];
    // Now and then an elite carries a unique, any one that can drop at its level.
    if (L.uniqueChance && chance(L.uniqueChance)) loot.unshift({ gear: findGear(m.def.lvl + 2, 'unique') });
    loot.forEach((it, i) => spots[i] && r.items.push({ x: spots[i][0], y: spots[i][1], ...it }));
  } else if (!itemAt(m.x, m.y)) {
    if (chance(D.gear.dropChance * thin)) r.items.push({ x: m.x, y: m.y, gear: findGear(m.def.lvl) });
    else if (chance(D.tuning.dropChance * (r.dungeon.potionRate ?? 1) * thin)) r.items.push({ x: m.x, y: m.y, id: weighted(D.items.drops) });
  }
  // Whatever it was carrying for this floor (see newFloor), spread around where it fell.
  if (m.carry?.length) {
    const spots = [[0, 0], ...DIRS, [2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [m.x + dx, m.y + dy])
      .filter(([x, y]) => walkable(x, y) && !itemAt(x, y) && !(x === r.p.x && y === r.p.y) && !(r.portal && x === r.portal.x && y === r.portal.y));
    m.carry.forEach((it, i) => spots[i] && r.items.push({ x: spots[i][0], y: spots[i][1], ...it }));
    m.carry = null;
  }
}

// XP is split evenly between the active classes. Adventurer's level is your
// character level, which gets the whole amount, so bringing a class along
// is the fastest way to level it.
// XP into your character and each active class, split between the classes.
// Returns what went up, as [line, floating text or null].
// XP is always a whole number. When a split doesn't divide evenly the leftover
// points take turns (s.xpTurn), so 1 XP kills reach every class and not just the first slot.
const boosted = xp => Math.round(xp * (1 + (G.stats?.tal?.xp || 0) + (G.stats?.xpFind || 0)));
// 'by' is who earned it: the classes you've got on, or for a finished job the ones you had on when you finished it.
function addXp(s, xp, by = s.active) {
  xp = boosted(xp);
  const ups = [], n = Math.max(1, by.length), share = Math.floor(xp / n), extra = xp - share * n;
  const first = (s.xpTurn || 0) % n; if (extra) s.xpTurn = (first + extra) % n;
  for (const id of ['adventurer', ...by]) {
    const old = classLevel(s, id);
    if (id !== 'adventurer') s.xp[id] = (s.xp[id] || 0) + share + ((by.indexOf(id) - first + n) % n < extra ? 1 : 0);
    const now = id === 'adventurer' ? levelFor((s.totalXp || 0) + xp) : classLevel(s, id);
    if (now > old) {
      ups.push([`${D.classes[id].name} reaches level ${now}!`, `${D.classes[id].name} ${now}!`]);
      if (id !== 'adventurer') for (const a of D.classes[id].abilities) if (!a.quest && a.level > old && a.level <= now) ups.push([`New ability: ${a.name}.`, null]);
      (D.practical?.classes[id]?.lessons || []).forEach((l, n) => { const at = D.practical.levels[n]; if (at > old && at <= now && !s.practical?.[id]?.[n]) ups.push([`There's a new ${D.classes[id].name} lesson in the Training hall.`, null]); });
    }
  }
  // The Training Yard: classes on the bench learn a share of it too.
  const bench = townEffects(s).benchXp, benched = (s.unlocked || []).filter(id => id !== 'adventurer' && !by.includes(id));
  if (bench && benched.length) {
    s.benchCarry = (s.benchCarry || 0) + xp * bench;
    const give = Math.floor(s.benchCarry);
    s.benchCarry -= give;
    for (const id of benched) s.xp[id] = (s.xp[id] || 0) + give;
  }
  const oldChar = levelFor(s.totalXp || 0);
  s.totalXp = (s.totalXp || 0) + xp;
  const nowChar = levelFor(s.totalXp);
  for (const a of D.classes.adventurer.abilities) if (a.level > oldChar && a.level <= nowChar) ups.push([`New ability: ${a.name}.`, null]);
  return ups;
}

function gainXp(xp) {
  const s = G.save, r = R(), before = G.stats;
  r.xp += boosted(xp);
  const ups = addXp(s, xp);
  for (const [line, float] of ups) { log(line, 'big'); if (float) emit(null, float, '#e0a83a'); }
  if (!ups.length) return; // nothing about you changes between levels
  globalThis.GQ_SFX?.('level', 250);
  G.stats = computeStats(s);
  r.hp += G.stats.maxHp - before.maxHp;
  r.mana += G.stats.maxMana - before.maxMana;
}

// The tiles an aimed ability passes over in one direction, stopping at a wall
// or at the first enemy (the target). Shared by the rules and the aiming preview.
// Shots and balls aim at an enemy, not a direction: anyone you can see within
// range, with no wall or bush on the line between you.
export const aimed = a => a.shape === 'line' || a.shape === 'ball' || a.shape === 'step';
// The tiles a shot crosses from (x0, y0) to (x1, y1), both ends left out.
export function shotLine(x0, y0, x1, y1) {
  const tiles = [], dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
  let err = dx - dy, x = x0, y = y0;
  for (;;) {
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
    if (x === x1 && y === y1) return tiles;
    tiles.push([x, y]);
  }
}
export const clearShot = (from, to) => shotLine(from.x, from.y, to.x, to.y).every(([x, y]) => { const t = R().map.t[y * R().map.w + x]; return t !== WALL && t !== BUSH; });
// Everyone an aimed ability could hit, nearest first. from: where you'd stand
// (the bot tries tiles); away from where you are, sight is the clear line alone.
export function targetsFor(a, from = R().p) {
  const r = R(), here = from === r.p, dist = m => Math.max(Math.abs(m.x - from.x), Math.abs(m.y - from.y));
  return r.monsters.filter(m => dist(m) <= a.range && (!here || r.vis[m.y * r.map.w + m.x]) && clearShot(from, m))
    .sort((m, n) => dist(m) - dist(n) || m.hp - n.hp);
}
// The target a direction key points at: the nearest within 45 degrees of it.
export function targetToward(a, [dx, dy]) {
  const r = R(), want = Math.atan2(dy, dx);
  const off = m => { const d = Math.abs(Math.atan2(m.y - r.p.y, m.x - r.p.x) - want); return Math.min(d, 2 * Math.PI - d); };
  return targetsFor(a).filter(m => off(m) <= Math.PI / 4 + 1e-9).sort((m, n) => off(m) - off(n) > 0.3 ? 1 : off(n) - off(m) > 0.3 ? -1 : 0)[0] || null;
}
// A ball explodes on its target, hitting everything within its radius.
export function blast(a, target) {
  if (!target) return { center: null, hits: [] };
  const c = { x: target.x, y: target.y };
  return { center: c, hits: R().monsters.filter(m => Math.abs(m.x - c.x) <= a.radius && Math.abs(m.y - c.y) <= a.radius) };
}

export function abilityPath(a, [dx, dy]) {
  const r = R(), range = a.shape === 'melee' ? 1 : a.range, tiles = [];
  if (a.shape === 'route') return { tiles: K.route(a, [dx, dy]), target: null };
  let x = r.p.x, y = r.p.y, target = null;
  for (let i = 1; i <= range; i++) {
    x += dx; y += dy;
    if (!walkable(x, y)) break;
    tiles.push([x, y]);
    const cover = r.map.t[y * r.map.w + x] === BUSH; // a shot goes into a bush, not through it
    // Blink and piercing beams carry on past enemies; the rest stop at the first one.
    if (a.shape === 'blink' || a.shape === 'pierce') { if (!target) target = monAt(x, y) || null; if (cover) break; continue; }
    target = monAt(x, y) || null;
    if (target || cover) break;
  }
  return { tiles, target };
}

// Auto's ability picks: the first ability in ids (your priority list) that's
// ready and has something to do, as { a, dir } for useAbility, or null.
// Blink-type moves are never used this way.
// Conditions the player can set on an ability in the Auto list (all must hold):
// hp / mana: use it only below that % of max; manaOver: only above that %;
// foes: only with at least that many enemies in sight, or (-1) only with none in sight,
// say for a heal between fights; hits: only when it'd catch that many, or a boss or an elite, for the ones that reach more than one (see caught).
// 0 or missing means any. `say` is the summary line's wording.
export const AUTO_CONDS = {
  hp: { label: 'Health under', opts: [100, 75, 50, 25], fmt: v => `${v}%` },
  mana: { label: 'Mana under', opts: [100, 75, 50, 25], fmt: v => `${v}%` },
  manaOver: { label: 'Mana over', opts: [25, 50, 75], fmt: v => `${v}%` },
  hits: { label: 'Would hit', opts: [2, 3, 4], fmt: v => `${v}+, or a boss`, say: v => `Would hit ${v}+, or a boss`, only: a => reaches(a) },
  foes: { label: 'Enemies in sight', opts: [-1, 2, 3, 4], fmt: v => v < 0 ? 'none' : `${v}+`, say: v => v < 0 ? 'No enemies in sight' : `${v}+ enemies in sight` },
};
// Abilities that can reach more than one enemy at a time, and the ones out of those that hurt.
export const reaches = a => ['ball', 'around', 'nova', 'shout', 'sight', 'pierce', 'ground', 'wildfire'].includes(a.shape) || a.shape === 'corpse' && !a.summon || a.jump > 0;
export const areaAttack = a => reaches(a) && !!(a.damage || a.power || a.ground?.dmg || a.downPct || a.shape === 'wildfire');
// Who it'd reach if Auto used it like this (o is what autoAbilityPick would hand back).
export function caught(a, o) {
  const r = R(), seen = r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]), within = (c, d) => seen.filter(m => cheb(m, c) <= d);
  if (a.shape === 'ball') return o.dir ? blast(a, o.dir).hits : [];
  if (a.jump > 0) return o.dir ? [o.dir, ...within(o.dir, a.jumpRange).filter(m => m !== o.dir).slice(0, a.jump)] : [];
  if (a.shape === 'corpse') { const c = corpsePick(a); return c ? within(c, a.radius) : []; }
  if (a.shape === 'pierce') return o.dir ? abilityPath(a, o.dir).tiles.map(([x, y]) => monAt(x, y)).filter(Boolean) : [];
  if (a.shape === 'sight') return a.reap ? seen.filter(m => m.root > 0) : seen;
  if (a.shape === 'wildfire') return seen.filter(m => m.burn);
  return within(r.p, a.radius || 1);
}
export function autoCondsOk(c, foes) {
  if (!c) return true;
  const r = R(), st = G.stats, hp = 100 * r.hp / st.maxHp, mp = 100 * r.mana / st.maxMana;
  return !((c.hp && hp >= c.hp) || (c.mana && mp >= c.mana) || (c.manaOver && mp <= c.manaOver) || (c.foes && (c.foes < 0 ? foes > 0 : foes < c.foes)));
}
// Abilities that don't move a fight along: heals and the like, and a root on its own (Entangle).
export const quiet = a => a.shape === 'self' || !!(a.root && !a.damage && !a.power);
export function autoAbilityPick(ids, conds = {}) {
  const r = R(), st = G.stats, vis = m => r.vis[m.y * r.map.w + m.x];
  // With enemies about, only so many turns in a row on heals and the like before it has to fight
  // (autoChoice counts them). Else a heal your mana keeps up with would go on for ever.
  const spent = (r.selfRun || 0) >= (r.hp < st.maxHp / 2 ? 3 : 1);
  // Shadowstep lands you behind its target, so it's for something on its own: never into the middle of a pack.
  const lone = m => { const s = behind(m); return !!s && foes.filter(o => o !== m && cheb(o, s) <= 2).length <= 1; };
  const foes = r.monsters.filter(vis), near = d => foes.filter(m => Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)) <= d);
  const big1 = m => m.def.boss || m.def.elite;
  // What an ability up close can hit, and whether it'd be the end of it.
  const beside = a => DIRS.map(d => ({ d, m: abilityPath(a, d).target })).filter(o => o.m && (!a.execute || o.m.hp <= o.m.def.hp * a.execute / 100));
  const dies = (a, m) => avgWeapon(st) * hitPower(a) * (a.unaware && unaware(m) ? a.unaware : 1) * (1 - (m.def.plate || 0)) - (m.def.armor || 0) >= m.hp;
  const rested = a => a && !a.locked && !(a.coins && K3.saving(a)) && !(r.cds[a.id] > 0) && !(r.kcds[a.id] > 0) && autoCondsOk(conds[a.id], foes.length), ready = a => rested(a) && affordable(a);
  let list = (ids || []).map(id => st.abilities.find(x => x.id === id)).filter(Boolean);
  // Two classes play differently enough that your order bends for them. An Esotericist lives on variety, so
  // attacks it's used lately wait behind the ones it hasn't (heals and Guard keep their place). A Rogue's kill
  // dazes everything else next to it, which is worth more than a heal, so finishing something off comes first.
  if (st.freshMind) { const stale = a => a.mana > 0 && !quiet(a) && !isFresh(a); list = [...list.filter(a => !stale(a)), ...list.filter(stale)]; }
  const finish = st.falter && list.find(a => a.shape === 'melee' && a.power && ready(a) && beside(a).some(o => dies(a, o.m)));
  if (finish) list = [finish, ...list.filter(a => a !== finish)];
  // An area attack that's only going to catch one enemy waits, if there's something else ready that would hit that one harder.
  const one = a => a.either && asSpell(st) ? st.spellAll * a.power * (1 + st.spellPct) : a.power ? avgWeapon(st) * hitPower(a) : a.damage ? ((a.damage[0] + a.damage[1]) / 2 + st.spellAll * (a.spellTimes || 1)) * (1 + st.spellPct) : 0;
  const gets = (b, t) => b.shape === 'line' ? targetsFor(b).includes(t) : b.shape === 'melee' && b.power > 0 && beside(b).some(o => o.m === t);
  const wasted = (a, t) => a.shape === 'ball' && blast(a, t).hits.length < 2 && list.some(b => b !== a && one(b) > one(a) && ready(b) && r.mana >= b.mana && gets(b, t));
  // The goose goes at a boss first of all, or the mana's gone on something else by the time you think of it.
  const goose = !r.bossThrown && foes.some(m => m.def.boss) && list.find(a => a.thrown && ready(a)), big = goose && targetsFor(goose).find(m => m.def.boss);
  if (big) return { a: goose, dir: big };
  // Reprise pays for the next one, and so does the Gambler's house, so the dearest attack goes first.
  if (r.reprise > 0 || r.house && !r.streak) list = [...list.filter(quiet), ...list.filter(a => !quiet(a)).sort((a, b) => b.mana - a.mana)];
  // What it'd do with this one right now, or null if now's not the time.
  const want = a => { const o = wants(a), n = conds[a.id]?.hits; if (!o || !n) return o; const l = caught(a, o); return l.length >= n || l.some(big1) ? o : null; };
  const wants = a => {
    if (a.kit) { const o = K2.auto(a, { beside, targets: targetsFor, blast }); return o ? { a, ...o } : null; }
    if (a.perMana && !foes.some(big1) && r.mana < st.maxMana * 0.85) return null; // Loose Everything's for something big, or for mana you've nowhere to put
    if (a.jump > 2 && foes.length < 2 && list.some(b => b !== a && b.shape === 'line' && ready(b))) return null; // and Ricochet wants somebody to bounce off
    switch (a.shape) {
      case 'line': case 'ball': case 'step': {
        // A root on its own (Entangle) holds back the second enemy coming, never the nearest: that one you fight.
        const nearest = foes.slice().sort((m, n) => cheb(m, r.p) - cheb(n, r.p))[0], rootOnly = a.root && !a.damage && !a.power;
        // Bread for a crowd, where the most of them would go for it. A Pinch for whatever hits hardest and isn't in one already.
        const crowd = m => blast(a, m).hits.filter(K.minds).length, sore = m => m.def.damage[0] + m.def.damage[1];
        if (a.bread) { const b = targetsFor(a).sort((m, n) => crowd(n) - crowd(m))[0]; if (b && crowd(b) >= 3) return { a, dir: b }; break; }
        if (a.weaken && !a.power) { const p = targetsFor(a).filter(m => !(m.weak && m.weak.mult <= a.weaken.mult) && (foes.length > 1 || m.def.boss || m.def.elite || m.hp > 2 * avgWeapon(st))).sort((m, n) => sore(n) - sore(m))[0]; if (p) return { a, dir: p }; break; }
        if (a.hook) { const t = K2.castAt(a, targetsFor(a)); if (t) return { a, dir: t }; break; }
        if (a.net) { const loose = m => blast(a, m).hits.filter(o => !(o.root > 0)), t = targetsFor(a).sort((m, n) => loose(n).length - loose(m).length)[0]; if (t && (loose(t).length >= 2 || loose(t).some(big1))) return { a, dir: t }; break; }
        const most = a.shape === 'ball' && (a.power || a.damage) ? new Map(targetsFor(a).map(m => [m, blast(a, m).hits.length])) : null; // aim it where it catches the most
        const t = targetsFor(a).sort((m, n) => most ? most.get(n) - most.get(m) : 0).filter(m => (!rootOnly || (foes.length >= 2 && m !== nearest && !m.root && cheb(m, r.p) > 1))
          && (!a.mark || a.power || !m.mark) && (a.shape !== 'step' || (cheb(m, r.p) >= 2 && lone(m))))[0]; // a mark on something unmarked; Shadowstep to close a gap
        if (t && !wasted(a, t)) return { a, dir: t }; break; }
      case 'melee': case 'charge': case 'pierce': {
        const at1 = beside(a);
        // A Rogue goes for something it'll finish off (that's what feeds it), then for a Backstab whatever isn't looking, then the weakest.
        if ((a.unaware || st.cutthroat) && at1.length > 1)
          at1.sort((o, p) => dies(a, p.m) - dies(a, o.m) || (a.unaware ? unaware(p.m) - unaware(o.m) : 0) || o.m.hp - p.m.hp);
        if (a.shape === 'pierce' && at1.length > 1) { const along = new Map(at1.map(o => [o, caught(a, { dir: o.d }).length])); at1.sort((o, p) => along.get(p) - along.get(o)); }
        if (at1.length) return { a, dir: at1[0].d };
        break; }
      case 'corpse': // Raise Dead up to its limit; Corpse Explosion where enemies stand around a corpse
        if (a.summon && list.some(b => { const c = b.shape === 'corpse' && !b.summon && ready(b) && corpsePick(b); return c && foes.filter(m => cheb(m, c) <= b.radius).length >= 2; })) break; // that corpse is worth more in pieces
        if (foes.length && corpsePick(a) && (!a.summon || (r.allies || []).filter(x => x.from === a.id).length < (a.summon.max || 1))) return { a };
        break;
      case 'leap': if (near(1).length && leapSpot(a)) return { a }; break;
      case 'self':
        if (a.heal) { if (r.hp <= st.maxHp - a.heal) return { a }; }
        else if (a.survey) { const n = K.surveyMana(a); if (n >= 4 && st.maxMana - r.mana >= Math.min(n, st.maxMana / 2)) return { a }; } // when it'd pay, and there's room for it
        else if (a.dig) { if (!foes.length && !r.arena) return { a }; }
        else if (a.chum) { if (K2.hungry().length >= 2 && r.hp >= st.maxHp / 2) return { a }; }
        else if (a.settle) { const owed = K.tabOwed(); if (owed >= r.hp * 0.6 || (owed >= st.maxHp * 0.2 && near(1).length)) return { a }; }
        else if (a.lockin) { if (r.hp < st.maxHp * 0.6 && near(1).length && !r.lockin) return { a }; }
        else if (a.pot) { if (foes.length && !r.pot && r.hp < st.maxHp * 0.85) return { a }; }
        else if (a.flock) { const n = near(5).filter(K.minds).length; if (!r.flock && (n >= 3 || (n && r.hp < st.maxHp / 2))) return { a }; }
        else if (a.terrain) { if (!r.terrain && near(3).length) return { a }; }
        else if (a.manaGain) { if (r.mana <= st.maxMana - a.manaGain) return { a }; }
        else if (a.summon) { // the slow one waits until there's a crowd close enough for it to draw in, or something big
          const close = a.summon.slow ? near(a.summon.taunt) : foes;
          if (close.length && (!a.summon.slow || close.length > 1 || close.some(m => m.def.boss || m.def.elite)) && !(r.allies || []).some(x => x.from === a.id)) return { a }; }
        else if (a.thorns) { if (near(1).length && !r.thorns) return { a }; }
        else if (a.toggle) { if (!r[a.toggle] && foes.length) return { a }; } // raise Mana Shield for a fight, never lower it
        else if (a.trap) { if (!near(1).length && near(4).some(m => !m.def.range && m.awake) && !(r.traps || []).some(t => cheb(t, r.p) <= 1)) return { a }; } // set traps before they arrive
        else if (a.divine) { if (r.hp < st.maxHp / 2 && near(1).length) return { a }; } // Divine Shield when it's going badly
        else if (a.army) { if (foes.length && corpsesFor({ range: D.tuning.viewRadius }).length >= 2) return { a }; }
        else if (a.forget) { if (foes.length && (r.recent || []).length >= 2) return { a }; }
        else if (a.spree) { // Killing Spree for a pack, a boss or an elite, and only with mana left over for an attack
          const next = Math.min(...list.filter(b => b.mana > 0 && (b.damage || b.power)).map(b => b.mana));
          if (!r.spree && (foes.length >= 2 || foes.some(m => m.def.boss || m.def.elite)) && (next === Infinity || r.mana - a.mana >= next)) return { a }; }
        else if (a.reprise) { if (foes.length && !(r.reprise > 0) && list.some(b => b !== a && !quiet(b) && b.mana > a.mana && rested(b) && want(b))) return { a }; } // for something dearer than it is
        else if (a.guardian) { if (foes.length && !r.guardian && r.hp < st.maxHp * D.tuning.autoGuardian) return { a }; } // it only catches a fall, so not before there's one coming
        else if (a.aura || a.perfect) { if (foes.length && !r[a.aura ? 'aura' : 'perfect'] && (a.aura || foes.length >= 3 || foes.some(big1))) return { a }; }
        else if (foes.length) return { a }; // Guard, Brace, Renew and the like: once a fight's on
        break;
      case 'shout': case 'around': case 'nova': case 'ground':
        if (a.goosed) { const n = near(a.radius).filter(K.minds).length; if (n >= 2 || (n && r.hp < st.maxHp / 2)) return { a }; break; } // Honk
        // The Big One's a long time coming back, so it waits for a crowd or something big.
        if (a.anim === 'gnash') { const l = near(a.radius); if (l.length >= 3 || l.some(big1)) return { a }; break; }
        if (a.shape === 'around' && a.power && near(1).length < 2 && list.some(b => b !== a && b.shape === 'melee' && ready(b))) break;
        if (near(a.radius || 1).length) return { a };
        if (a.shape === 'nova' && a.heal && r.hp <= st.maxHp - a.heal) return { a };
        break;
      case 'sight': if (foes.length) return { a }; break;
      case 'wildfire': if (foes.some(m => m.burn)) return { a }; break;
    }
    return null;
  };
  // A cheap attack that's always ready would never leave the mana for a big one, so when there's something dearer that's rested and
  // wanted, and you're at least half way to paying for it, the cheap ones wait. Not for more than a few turns, or nothing would get done.
  const SAVE = D.tuning.autoSave; let save = 0; const cheap = a => !quiet(a) && a.mana > 0 && a.mana <= 4 && (a.cooldown || 0) <= 2 && a.mana * 2 <= save;
  for (const a of list) {
    if (!rested(a) || (quiet(a) && foes.length && spent) || cheap(a) && r.mana - costOf(a) < save) continue;
    // Blood Price: pay Health only in a fight, never below half, and never for a heal
    // (paying Health to get it back would go round forever).
    const pays = affordable(a) && !(r.mana < costOf(a) && (a.heal || !foes.length || r.hp - Math.ceil(a.mana - r.mana) * (tal().bloodPrice || 0) < st.maxHp / 2));
    if (!pays && (a.coins || !foes.length || !(a.cooldown > 2) || costOf(a) > st.maxMana || r.mana < costOf(a) * SAVE.from || (r.held || 0) >= SAVE.turns)) continue;
    const o = want(a); if (!o) continue;
    if (pays) { if (a.cooldown > 2) r.held = 0; return o; }
    save = Math.max(save, costOf(a));
  }
  r.held = save ? (r.held || 0) + 1 : foes.length ? r.held : 0;
  return null;
}

// dir: a direction [dx, dy], or for an aimed ability, the enemy to aim at
// (a direction then picks the nearest target that way).
// Whether you can pay for an ability now: in mana, or with Blood Price in Health for what you're short.
// What an ability costs right now: nothing under the Esotericist's Reprise.
const blessed = a => a.id === 'mend' && R().blessed;
export const costOf = a => (R().reprise > 0 && a.id !== 'reprise') || onDraft(a) || blessed(a) || K2.free(a) ? 0 : a.all ? Math.max(a.mana, Math.min(a.all, Math.floor(R().mana))) : a.mana; // (Loose Everything takes whatever you've got)
// The Cartographer's First Draft: the first couple of abilities you use on a floor are free.
const onDraft = a => a.mana > 0 && (tal().firstFree || 0) > (R().once?.draft || 0);
// Some work once a floor. The Apothecary's Field Brew takes the next floor off as well, unless you've got Steady Pour.
const resting = a => a.fallow > 0 && R().usedOn?.[a.id] != null && R().floor - R().usedOn[a.id] <= a.fallow;
export const onceLeft = a => !a.floorOnce ? Infinity : resting(a) || (R().once || {})[a.id] ? 0 : 1;
export function affordable(a) {
  if (onceLeft(a) <= 0 || (a.quaff && !(R().pack[a.quaff] > 0))) return false;
  if (a.coins) return K2.free(a) || (R().coins || 0) >= K3.price(a); // the Paymaster's come out of the purse
  const r = R(), short = Math.max(0, Math.ceil(costOf(a) - r.mana)), blood = short * (tal().bloodPrice || 0);
  return !short || (blood > 0 && r.hp - blood >= 1);
}
// The Esotericist: an ability you haven't used lately (not one of your last few) is fresh.
export const isFresh = a => !recentAbilities().includes(a.id) || R().perfect?.turns > 0;

// ---- the newer classes' helpers ----
const freeTile = (x, y) => walkable(x, y) && !monAt(x, y) && !allyAt(x, y) && !(x === R().p.x && y === R().p.y);
// Shadowstep: the open tile next to the target that's farthest from you (behind it).
function behind(m) {
  const r = R(), opts = DIRS.map(([dx, dy]) => ({ x: m.x + dx, y: m.y + dy })).filter(t => freeTile(t.x, t.y));
  return opts.sort((a, b) => cheb(b, r.p) - cheb(a, r.p) || (Math.hypot(b.x - r.p.x, b.y - r.p.y) - Math.hypot(a.x - r.p.x, a.y - r.p.y)))[0] || null;
}
// Disengage: the open tile within reach (in a clear line) farthest from what you can see.
export function leapSpot(a) {
  const r = R(), foes = r.monsters.filter(m => r.vis[at(m.x, m.y)]);
  if (!foes.length) return null;
  const gap = t => Math.min(...foes.map(m => cheb(m, t)));
  let best = null, bestGap = gap(r.p);
  for (let dy = -a.range; dy <= a.range; dy++) for (let dx = -a.range; dx <= a.range; dx++) {
    const t = { x: r.p.x + dx, y: r.p.y + dy };
    if (!(dx || dy) || !freeTile(t.x, t.y) || !shotLine(r.p.x, r.p.y, t.x, t.y).every(([x, y]) => walkable(x, y))) continue;
    const g = gap(t);
    if (g > bestGap) { best = t; bestGap = g; }
  }
  return best;
}
// Corpses you can see within an ability's range.
export const corpsesFor = a => (R().corpses || []).filter(c => R().vis[at(c.x, c.y)] && cheb(c, R().p) <= a.range);
// Where a summon can stand: on the corpse if it's free, else next to it.
const roomAt = c => freeTile(c.x, c.y) ? { x: c.x, y: c.y } : DIRS.map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy })).find(t => freeTile(t.x, t.y)) || null;
// Which corpse a corpse ability goes for: Raise Dead, the one nearest the fight; Corpse Explosion, the one with the most enemies around it.
export function corpsePick(a) {
  const r = R(), cs = corpsesFor(a), foes = r.monsters.filter(m => r.vis[at(m.x, m.y)]);
  if (a.summon) {
    const near = c => foes.length ? Math.min(...foes.map(m => cheb(m, c))) : cheb(c, r.p);
    return cs.filter(roomAt).sort((c, d) => near(c) - near(d))[0] || null;
  }
  const around = c => r.monsters.filter(m => Math.max(Math.abs(m.x - c.x), Math.abs(m.y - c.y)) <= a.radius).length;
  return cs.filter(around).sort((c, d) => around(d) - around(c) || cheb(c, r.p) - cheb(d, r.p))[0] || null;
}
const useCorpse = c => { const r = R(); r.corpses = r.corpses.filter(x => x !== c); };
export const trapAt = (x, y) => (R().traps || []).find(t => t.x === x && t.y === y);
// A monster stepping onto one of your Snare Traps.
export function sprung(m) {
  const r = R(), t = trapAt(m.x, m.y);
  if (!t) return r.zones?.length ? K2.tread(m) : false; // the Fieldhand's brambles
  r.traps.splice(r.traps.indexOf(t), 1);
  r.beat++;
  log(`${The(m)} steps in your trap.`, 'good');
  const hits = [m, ...(t.blast ? r.monsters.filter(o => o !== m && cheb(o, m) <= 1) : [])];
  const was = r.using; r.using = 'snare';
  for (const o of hits) if (r.monsters.includes(o)) { strike(o, t.power, null, {}); if (r.monsters.includes(o)) root(o, t.root); }
  r.using = was;
  return true;
}
// Mark for Death.
function markIt(m, mk, map) {
  m.mark = { pct: mk.pct, turns: mk.turns, map: !!map }; wake(m);
  if (map) { emit(m, 'on the map', '#d8c08a'); return; }
  emit(m, 'marked', '#c06ad8');
  log(`${The(m)} is marked for death.`);
}

export function useAbility(a, dir) { R().using = a.id; const ok = castAbility(a, dir); if (G.run) G.run.owed = 0; return ok; }
function castAbility(a, dir) {
  const r = R();
  let aim = null;
  if (aimed(a) && dir) aim = Array.isArray(dir) ? targetToward(a, dir) : targetsFor(a).includes(dir) ? dir : null;
  if (a.locked) { log(`${a.name}: ${a.gate.toLowerCase()}.`); return false; }
  if (r.cds[a.id] > 0) { log(`${a.name} is recharging (${r.cds[a.id]} turns).`); return false; }
  if (onceLeft(a) <= 0) { log(a.fallow ? `${a.name} works every other floor.` : `${a.name} works once a floor. It's back on the next one.`); return false; }
  if (a.quaff && !(r.pack[a.quaff] > 0)) { log(`No ${D.items.consumables[a.quaff].name}s left.`); return false; }
  if (a.quaff) { (r.once ||= {})[a.id] = (r.once[a.id] || 0) + 1; uncork(a.quaff); r.potionsUsed++; if (a.quaff === 'mana') r.manaPotions = (r.manaPotions || 0) + 1;
    did('uses', 1, a.id); drink(a.quaff); log(`You knock back ${an(D.items.consumables[a.quaff].name)} without missing a step.`, 'good'); updateFov(); return true; }
  if (r.kcds[a.id] > 0) { log(`${a.name} recharges after ${r.kcds[a.id]} more kill${r.kcds[a.id] > 1 ? 's' : ''}.`); return false; }
  // The Esotericist's Reprise: this one's free, and doesn't go on cooldown.
  const free = r.reprise > 0 && a.id !== 'reprise', draft = !free && onDraft(a), gratis = !free && !draft && K2.free(a), cost = costOf(a);
  // The Warrior's Blood Price: Health for the mana you're short.
  const short = Math.max(0, Math.ceil(cost - r.mana)), blood = short * (tal().bloodPrice || 0);
  // Mana Shield and the like: using it again lowers it, for free.
  if (a.toggle && r[a.toggle]) { r[a.toggle] = null; log(`You lower your ${a.name}.`); emit(null, 'shield down', '#7fa8ff'); return endTurn(); }
  if (!affordable(a)) { log(a.coins ? `Not enough in the purse for ${a.name}.` : `Not enough mana for ${a.name}.`, 'bad'); return false; }
  const fresh = isFresh(a);
  r.owed = cost;
  const fx = { stun: a.stun, burn: a.burn, guard: a.guard, pile: a.pile, drain: a.drain, root: a.root, unaware: a.unaware, ignoreArmor: a.ignoreArmor, sureCrit: a.sureCrit, bonus: Math.round(G.stats.spellAll * (a.spellTimes || 1)), share: a.spellTimes, ability: true }, kills0 = r.kills;
  // Works with your weapon damage or your spell power, whichever's bigger. On spell power it's a spell.
  if (a.tails && chance(0.5)) { a = { ...a, power: a.tails / 100 }; emit(null, 'tails', '#c8c0b0'); } else if (a.tails) emit(null, 'heads', '#e0a83a'); // Double or Nothing
  if (a.perMana) a = { ...a, power: a.perMana / 100 * (cost || Math.max(a.mana, Math.min(a.all, Math.floor(r.mana)))) };
  if (a.brickPct) fx.extra = Math.round(r.ward * a.brickPct / 100);
  if (a.either && asSpell(G.stats) && !G.stats.hexbow) { fx.bonus = Math.round(G.stats.spellAll * a.power); a = { ...a, power: 0, damage: [0, 0] }; }
  // The Esotericist: Novelty and The Unrepeated make a fresh ability hit harder; Recollection and Forgotten Rite build up.
  if (fresh && (tal().freshPct || tal().unrepeated)) fx.mult = 1 + (tal().freshPct || 0) + (tal().unrepeated ? 0.2 : 0);
  if (a.recall) fx.bonus += Math.min(a.recall.max, (r.turn || 0) - (r.lastUse?.[a.id] ?? -999));
  if (a.rite) fx.bonus += Math.min(a.rite.max, (r.floorUsed || []).length);
  // The Rogue's Serrated: Backstab and Fan of Knives make what they hit Bleed.
  if (tal().bleed && (a.id === 'backstab' || a.id === 'fan')) fx.bleed = tal().bleed;
  const [dx, dy] = Array.isArray(dir) ? dir : [0, 0];
  let done = false, executed = false;
  if (a.kit) { if (!K2.use(a, { aim, dx, dy, fx, blast: a.shape === 'ball' && aim ? blast(a, aim) : null })) return false; done = true; }
  else if (a.shape === 'self') {
    if (a.trap && trapAt(r.p.x, r.p.y)) { log("There's already a trap here."); return false; }
    if (a.army && !corpsesFor({ range: D.tuning.viewRadius }).some(roomAt)) { log('No corpses in sight to raise.'); return false; }
    if (a.survey && !K.survey(a)) return false;
    if (a.dig && !K.bury(a)) return false;
    if (a.settle && !K.settleUp(a, fx)) return false;
    if (a.chum && !K2.chum(a)) return false;
    if (a.heal) healAbility(a.heal + fx.bonus);
    if (a.allHeal) { K.healAll((a.heal + fx.bonus) * (1 + G.stats.healing)); if (a.easeTab) K.easeTab(a.easeTab / 100, a.id); }
    if (a.id === 'layonhands' && tal().layMana) gainMana(G.stats.maxMana * tal().layMana); // the Paladin's Beacon
    if (a.ward) { r.ward = Math.max(r.ward, guardOf(a.ward + fx.bonus + (a.wardPer || 0) * (r.allies || []).length)); emit(null, `guard ${r.ward}`, '#bfe0ff'); }
    if (a.id === 'blessing') r.blessed = true; else if (a.id === 'mend') r.blessed = false;
    if (a.regen) { r.regen = { ...a.regen, who: a.id, amount: a.regen.amount + Math.round(fx.bonus / a.regen.turns) }; emit(null, 'renew', '#7ee07a'); }
    if (a.manaGain) gainMana(a.manaGain);
    if (a.manaPct) gainMana(Math.round(G.stats.maxMana * a.manaPct / 100));
    // Brewed potions count as found: a fall loses them, like ones picked up.
    if (a.brew) { r.pack.health = (r.pack.health || 0) + a.brew; r.found.health = (r.found.health || 0) + a.brew;
      if (tal().bottledMana) { r.pack.mana = (r.pack.mana || 0) + 1; r.found.mana = (r.found.mana || 0) + 1; }
      emit(null, `+${a.brew} potion${a.brew > 1 ? 's' : ''}`, '#7ed8a8'); log(`You brew ${a.brew > 1 ? `${a.brew} Health Potions` : 'a Health Potion'}${tal().bottledMana ? ' and a Mana Potion' : ''}.`, 'good'); }
    if (a.brace) { r.brace = { ...a.brace }; emit(null, 'brace', '#d8c8a8'); }
    if (a.bloodlust) { r.blood = { ...a.bloodlust, turns: a.bloodlust.turns + 1 }; emit(null, 'bloodlust', '#ff6a5a'); }
    if (a.toggle === 'mshield') { r.mshield = { per: a.shield + (tal().shieldPer || 0), turns: 1e9 }; emit(null, 'mana shield', '#7fa8ff'); log(`You raise your ${a.name}.`, 'good'); }
    if (a.guardian) { r.guardian = { ...a.guardian, turns: a.guardian.turns + 1 }; emit(null, 'guardian', '#ffe680'); }
    if (a.summon && !summon(a)) return false;
    if (a.thorns) { r.thorns = { dmg: a.thorns.dmg + fx.bonus, turns: a.thorns.turns + 1 }; emit(null, 'thornskin', '#7ec850'); }
    // The Paladin's auras and shield, the Rogue's spree, the Esotericist's tricks.
    if (a.aura) { r.aura = { heal: a.aura.heal, turns: a.aura.turns + 1 }; emit(null, 'aura', '#e8c050'); }
    if (a.divine) { r.divine = { turns: a.divine.turns + 1 }; emit(null, 'divine shield', '#ffe680'); }
    if (a.spree) { r.spree = { pct: a.spree.pct, turns: a.spree.turns + 1 }; r.cds.shadowstep = 0; emit(null, 'killing spree', '#c06ad8'); }
    if (a.perfect) { r.perfect = { turns: a.perfect.turns }; emit(null, 'perfect recall', '#e888c8'); }
    if (a.reprise) { r.reprise = a.reprise; emit(null, 'reprise', '#e888c8'); if (tal().slateCd) for (const k in r.cds) if (k !== a.id) r.cds[k] = Math.max(0, r.cds[k] - tal().slateCd); } // Tabula Rasa
    if (a.forget) {
      r.recent = [];
      if (tal().slateCd) for (const k in r.cds) r.cds[k] = Math.max(0, r.cds[k] - tal().slateCd); // Tabula Rasa
      emit(null, 'clean slate', '#e888c8');
    }
    // The Guild Hall's classes (js/kits.js reads these).
    if (a.terrain) { r.terrain = { ...a.terrain, turns: a.terrain.turns + 1 }; emit(null, 'know the ground', '#d8c08a'); }
    if (a.pot) K.putPot(a);
    if (a.wobble) r.wobble = { ...a.wobble, turns: a.wobble.turns + 1 };
    if (a.lockin) { r.lockin = { turns: a.lockin.turns }; emit(null, 'lock-in', '#e0a860'); }
    if (a.flock) { r.flock = { ...a.flock }; emit(null, 'HONK', '#f4f0e0'); }
    // The Ranger's Snare Trap, set where you stand. The oldest goes if you're at the limit.
    if (a.trap) {
      r.traps ||= [];
      if (r.traps.length >= a.trap.max) r.traps.shift();
      r.traps.push({ x: r.p.x, y: r.p.y, root: a.trap.root, power: a.power, blast: !!tal().trapBlast });
      emit(null, 'trap set', '#5cc8c0');
    }
    // Army of the Dead: every corpse in sight gets up, on top of Raise Dead's limit.
    if (a.army) raiseArmy(a);
    log(`${a.name}.`, 'good');
    done = true;
  } else if (a.shape === 'corpse') {
    const c = corpsePick(a);
    if (!c) { log(corpsesFor(a).length ? (a.summon ? 'No room to raise anything.' : 'No enemies near a corpse.') : 'No corpse close enough.'); return false; }
    useCorpse(c);
    if (a.summon) { if (!summon(a, roomAt(c) || c)) return false; }
    else {
      const hits = r.monsters.filter(m => Math.max(Math.abs(m.x - c.x), Math.abs(m.y - c.y)) <= a.radius);
      log(`${a.name}!`, 'good');
      ring(c, a.radius, '#a0e0c0');
      for (const m of hits) strike(m, a.power, a.damage, fx);
      if (a.healPer && hits.length) healAbility(a.healPer * hits.length); // Grim Harvest
    }
    done = true;
  } else if (a.shape === 'shout' && a.goosed) {
    if (!K.honk(a)) return false;
    done = true;
  } else if (a.shape === 'shout') {
    const hits = r.monsters.filter(m => r.vis[at(m.x, m.y)] && Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)) <= a.radius);
    if (!hits.length) { log('No enemies in earshot.'); return false; }
    log(`${a.name}!`, 'good');
    ring(r.p, a.radius, '#c8a0ff');
    for (const m of hits) { m.weak = { ...a.weaken, who: a.id }; wake(m); emit(m, 'weakened', '#c8a0ff'); }
    // Warlord: mana for each enemy the cry reaches, and Payback's ready to go.
    if (tal().cryMana) { gainMana(tal().cryMana * hits.length); r.grudge = 5; }
    done = true;
  } else if (a.shape === 'nova') {
    // A burst around you: every enemy you can see within the radius (Radiance).
    const hits = r.monsters.filter(m => r.vis[at(m.x, m.y)] && Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)) <= a.radius);
    if (!hits.length && !a.heal) { log('No enemies close enough.'); return false; }
    log(`${a.name}!`, 'good');
    if (a.anim === 'gnash') shot('gnash', { x: r.p.x, y: r.p.y + 2 }, r.p);
    ring(r.p, a.radius, a.anim === 'gnash' ? '#5aa8d8' : a.anim === 'holy' ? '#ffe680' : a.anim === 'vine' ? '#7ec850' : a.anim === 'knife' ? '#e0d8f0' : a.anim === 'fire' ? '#ff8a3a' : '#a8e0ff');
    // Radiance only heals and dazes; a nova with damage hits as well.
    for (const m of [...hits]) if (a.damage || a.power) strike(m, a.power, a.damage, fx); else {
      if (fx.stun) daze(m, fx.stun);
      if (a.root) root(m, a.root);
    }
    if (a.heal || a.healPer) healAbility((a.heal ? a.heal + fx.bonus : 0) + (a.healPer || 0) * hits.length);
    done = true;
  } else if (a.shape === 'ground') {
    r.ground = { who: a.id, x: r.p.x, y: r.p.y, radius: a.radius, dmg: a.ground.dmg + fx.bonus, turns: a.ground.turns };
    ring(r.p, a.radius, '#ffe680');
    log(`${a.name}.`, 'good');
    done = true;
  } else if (a.shape === 'wildfire') {
    const lit = r.monsters.filter(m => m.burn && r.vis[at(m.x, m.y)]);
    if (!lit.length) { log('Nothing you can see is Burning.'); return false; }
    log(`${a.name}!`, 'good');
    // Spread first, from where the fires are now, then burst them.
    for (const m of lit) for (const o of r.monsters) if (!o.burn && Math.max(Math.abs(o.x - m.x), Math.abs(o.y - m.y)) <= 1) { ignite(o, a.spread); wake(o); }
    for (const m of lit) { const d = m.burn.dmg * m.burn.turns * (a.flare || 1); m.burn = null; hurt(m, d, '#ff8a3a'); }
    done = true;
  } else if (a.shape === 'ball') {
    const { hits, center } = blast(a, aim);
    if (!aim) { log(dir && !Array.isArray(dir) ? 'No clear shot at that.' : 'No target that way.'); return false; }
    if (a.bread) { if (!K.throwBread(a, center, hits)) return false; }
    else if (a.net) K2.castNet(a, center, hits);
    else {
    log(`${a.name} explodes!`);
    shot(a.anim || 'magic', r.p, center);
    ring(center, a.radius, a.anim === 'fire' ? '#ff8a3a' : a.anim === 'arrow' ? '#d8c8a0' : a.anim === 'poison' ? '#9ee050' : '#a8c0ff');
    for (const m of hits) strike(m, a.power, a.damage, fx);
    }
    done = true;
  } else if (a.shape === 'around') {
    const hits = r.monsters.filter(m => Math.abs(m.x - r.p.x) <= 1 && Math.abs(m.y - r.p.y) <= 1);
    if (!hits.length) { log('No enemies next to you.'); return false; }
    ring(r.p, 1, '#e8e0d0');
    for (const m of hits) strike(m, a.power, a.damage, fx);
    if (a.manaPer) gainMana(a.manaPer * hits.length); // Cleave
    done = true;
  } else if (a.shape === 'sight') {
    const hits = r.monsters.filter(m => r.vis[at(m.x, m.y)]);
    if (!hits.length) { log('Nobody in sight to hit.'); return false; }
    log(`${a.name}!`, 'good');
    for (const m of hits) shot(a.anim || 'magic', r.p, m);
    for (const m of [...hits]) strike(m, a.power, a.damage, fx);
    done = true;
  } else if (a.shape === 'pierce') {
    const { tiles } = abilityPath(a, dir), hits = tiles.map(([x, y]) => monAt(x, y)).filter(Boolean);
    if (!hits.length) { log('No target that way.'); return false; }
    beam(r.p, { x: tiles.at(-1)[0], y: tiles.at(-1)[1] }, a.anim === 'arrow' ? '#d8c8a0' : a.anim === 'bone' ? '#e8e4d0' : '#a8c0ff');
    log(`${a.name}!`, 'good');
    for (const m of hits) strike(m, a.power, a.damage, fx);
    done = true;
  } else if (a.shape === 'blink') {
    const land = abilityPath(a, dir).tiles.filter(([x, y]) => !monAt(x, y)).at(-1);
    if (!land) { log('No room that way.'); return false; }
    const tone = a.cls === 'mage' ? '#a8c0ff' : '#e8e0d0';
    ring(r.p, 0, tone);
    stepTo(land[0], land[1]);
    updateFov();
    emit(null, a.name.toLowerCase(), tone);
    log(`${a.name}.`, 'good');
    done = true;
  } else if (a.shape === 'route') {
    // Shortcut: over the ground on your map, round whatever's in the way.
    const land = abilityPath(a, dir).tiles.at(-1);
    if (!land) { log("There's nowhere on your map to go that way."); return false; }
    ring(r.p, 0, '#d8c08a');
    stepTo(land[0], land[1]);
    updateFov();
    emit(null, a.name.toLowerCase(), '#d8c08a');
    log(`${a.name}.`, 'good');
    done = true;
  } else if (a.shape === 'step') {
    // Shadowstep: behind the target, and your next hit on it is a surprise (it can still hit you, unless you've got Ambush).
    if (!aim) { log(dir && !Array.isArray(dir) ? 'No clear way to that.' : 'No target that way.'); return false; }
    const spot = behind(aim);
    if (!spot) { log(`There's no room behind ${the(aim)}.`); return false; }
    ring(r.p, 0, '#c06ad8');
    stepTo(spot.x, spot.y);
    updateFov();
    aim.exposed = true;
    if (a.stun) daze(aim, a.stun); // Ambush
    if (tal().assassin) r.sureCrit = true;
    emit(null, 'shadowstep', '#c06ad8');
    log(`You step out of the shadows behind ${the(aim)}.`, 'good');
    done = true;
  } else if (a.shape === 'leap') {
    // Disengage: away from the nearest enemy, dazing whatever was next to you.
    const spot = leapSpot(a);
    if (!spot) { log(r.monsters.some(m => r.vis[at(m.x, m.y)]) ? 'Nowhere farther away to jump to.' : 'Nothing to get away from.'); return false; }
    for (const m of r.monsters.filter(m => cheb(m, r.p) <= 1)) if (a.stun) daze(m, a.stun);
    ring(r.p, 0, '#5cc8c0');
    stepTo(spot.x, spot.y);
    updateFov();
    emit(null, a.name.toLowerCase(), '#5cc8c0');
    log(`${a.name}.`, 'good');
    done = true;
  } else if (a.shape === 'melee') {
    const m = monAt(r.p.x + dx, r.p.y + dy);
    if (!m) { log("Nobody's next to you that way."); return false; }
    // Execute only works on what's nearly dead.
    if (a.execute && m.hp > m.def.hp * a.execute / 100) { log(`${The(m)} isn't weak enough for that yet.`); return false; }
    // Shield Slam spends some of your Guard and hits with it.
    if (a.slam) { const spend = Math.floor(r.ward * a.slam / 100); r.ward -= spend; fx.extra = spend; if (spend) emit(null, `-${spend} guard`, '#bfe0ff'); }
    if (a.landed && (m.landed || m.root > 0)) fx.mult = (fx.mult || 1) * a.landed; // Gaff
    lunge(r.p, m);
    strike(m, hitPower(a), a.damage, fx);
    if (a.sweep) for (const o of r.monsters.filter(o => o !== m && cheb(o, r.p) <= 1)) strike(o, hitPower(a) * a.sweep, null, fx); // Wide Arc
    if (a.payback) r.grudge = 0;
    executed = !!a.execute && !r.monsters.includes(m);
    done = true;
  } else if (a.shape === 'line' || a.shape === 'charge') {
    const { tiles, target } = a.shape === 'charge' ? abilityPath(a, dir) : { tiles: [], target: aim };
    if (!target) { log(a.shape === 'line' && dir && !Array.isArray(dir) ? 'No clear shot at that.' : 'No target that way.'); return false; }
    if (a.shape === 'charge') { for (let i = 0; i < tiles.length - 1; i++) stepTo(r.p.x + dx, r.p.y + dy); lunge(r.p, target); }
    else if (!a.hook) shot(a.anim || 'magic', r.p, target);
    // An ability with no hit only roots (Entangle), marks (Mark for Death) or sets its target alight (Immolate).
    if (a.hook) K2.cast(a, target, fx);
    else if (!a.damage && !a.power && a.weaken) K.pinch(target, a);
    else if (!a.damage && !a.power && a.root) root(target, a.root);
    else if (!a.damage && !a.power && a.mark) markIt(target, a.mark);
    else if (!a.damage && !a.power) { ignite(target, burnWith(fx)); wake(target); emit(target, 'burning', '#ff8a3a'); log(`${The(target)} catches fire.`); }
    else {
      // Litany hits once for each different ability you remember using (and once more with Antiphon).
      const n = a.litany != null ? Math.max(1, new Set((r.recent || []).slice(-a.memory)).size) + a.litany : 1;
      for (let i = 0; i < n && r.monsters.includes(target); i++) { if (i) { r.beat++; shot(a.anim || 'magic', r.p, target); } strike(target, a.power, a.damage, fx); }
      if (a.mark && target.hp > 0) markIt(target, a.mark, true); // Here Be Monsters
      if (a.thrown) K.thrownAt(target);
      if (a.jump) K2.bounce(a, target, fx);
      for (const m of K3.splashed(a, target)) strike(m, a.power, a.damage, { ...fx, jumped: true, mult: (fx.mult || 1) * tal().scatter });
      if (a.slowFor && target.hp > 0) { target.slowed = Math.max(target.slowed || 0, a.slowFor); emit(target, 'slowed', '#8ac0b8'); }
    }
    done = true;
  }
  if (!done) return false;
  r.mana = Math.max(0, r.mana - cost); r.owed = 0;
  if (short) { r.hp -= blood; emit(null, `-${blood}`, '#ff5a4a', 'hurt'); log(`${a.name} costs you ${blood} Health.`); }
  if (r.refund) { gainMana(r.refund, 'Spell hits'); r.refund = 0; }
  if (executed && cost) gainMana(cost);
  // The Mage's Arcane Feedback: a spell that kills 2 or more at once gives half its cost back.
  if (a.damage && tal().killRefund && r.kills - kills0 >= 2) { const back = Math.floor(cost * tal().killRefund); if (back) { gainMana(back, 'Arcane Feedback'); log(`Arcane Feedback: ${back} mana back.`, 'good'); } }
  // The Esotericist's Fresh Mind (and Mnemonic Ward): a fresh ability you paid mana for pays you back.
  // Not Clean Slate itself, and not an ability Reprise made free.
  if (fresh && cost > 0 && !a.forget && G.stats.freshMind) {
    gainMana(G.stats.freshMind * (tal().unrepeated ? 2 : 1), 'Not repeating yourself');
    const cap = Math.round(G.stats.maxHp / 4);
    if (tal().freshWard && r.ward < cap) { r.ward = Math.min(cap, r.ward + guardOf(tal().freshWard)); emit(null, `guard ${r.ward}`, '#bfe0ff'); }
  }
  // What you've used: the last three (as far back as Litany and Fresh Mind look), the last one (the Spire trial),
  // this floor's, and when (Recollection).
  if (!a.forget) { r.recent = [...(r.recent || []), a.id].slice(-3); }
  did('uses', 1, a.id);
  if (a.coins && !gratis) K3.pay(K3.price(a));
  if (r.owing) K3.repaid();
  K2.acted(a, gratis);
  if (r.lastAbility === a.id) r.repeated = true;
  r.casts = (r.casts || 0) + 1;
  r.lastAbility = a.id;
  if (!(r.floorUsed ||= []).includes(a.id)) r.floorUsed.push(a.id);
  if (a.floorOnce) { (r.once ||= {})[a.id] = 1; (r.usedOn ||= {})[a.id] = r.floor; }
  (r.lastUse ||= {})[a.id] = r.turn || 0;
  if (draft) (r.once ||= {}).draft = (r.once.draft || 0) + 1;
  if (free) r.reprise--;
  else {
    if (a.cooldown && !(a.again && r.kills > kills0)) r.cds[a.id] = Math.max(1, a.cooldown + 1 - (fresh ? tal().freshCd || 0 : 0)); // Flow. (again: a kill and it's ready right away)
    if (a.killRecharge) r.kcds[a.id] = a.killRecharge;
  }
  // The Bard's songs, and whatever the Clockmaker's wound up.
  if (K3.unhurried(a)) { updateFov(); return true; }
  // Ghost Step: a Shadowstep that takes no turn.
  if (a.shape === 'step' && tal().freeStep) { updateFov(); return true; }
  // Nor does an Execute that kills.
  if (executed) { emit(null, 'go again', '#f0d890'); updateFov(); return true; }
  // Nor do these, with No Detours and True North.
  if (a.shape === 'route' && tal().freeRoute || a.survey && tal().freeSurvey) { updateFov(); return true; }
  return endTurn();
}

// Wear something found on this run. Takes a turn; what you take off goes in the bag.
// Swapping gear in the bag is free: the dungeon waits while the bag is open.
// Health and mana keep the same share of the new maximum, rounded down, so
// swapping back and forth can never refill either.
function restat(change) {
  const r = R(), before = G.stats;
  change();
  G.stats = computeStats(G.save);
  r.hp = Math.max(1, Math.floor(G.stats.maxHp * r.hp / before.maxHp));
  r.mana = before.maxMana ? Math.floor(G.stats.maxMana * r.mana / before.maxMana) : Math.min(r.mana, G.stats.maxMana);
}

export function equipFromBag(uid, slot) {
  const r = R(), s = G.save, i = r.bag.findIndex(it => it.uid === uid);
  if (i < 0) return false;
  const it = r.bag[i];
  slot = slotsFor(it).includes(slot) ? slot : it.slot; let both = '';
  restat(() => {
    r.bag.splice(i, 1);
    both = handsNote(s.equip, it, slot); r.bag.push(...wear(s.equip, it, slot));
  });
  log(`You equip ${it.name}.${both ? ' ' + both : ''}`, 'loot');
  return true;
}

// Into the bag. Take off your weapon and you fight bare-handed.
export function unequipToBag(slot) {
  const r = R(), s = G.save, it = s.equip[slot];
  if (!it) return false;
  restat(() => { delete s.equip[slot]; r.bag.push(it); });
  log(`You unequip ${it.name}.`);
  return true;
}

// Any enemy you can see. An escape scroll needs a quiet moment to read.
export const enemyInSight = () => R().monsters.some(m => R().vis[at(m.x, m.y)]);

export function usePotion(id) {
  const r = R(), c = D.items.consumables[id];
  if (r.arena && !(r.arena.lesson && r.pack[id])) { log('No potions or scrolls in the ring.'); return false; }
  if (!(r.pack[id] > 0)) { log(`No ${c.name}s left.`); return false; }
  if (!c.escape && r.modes?.includes('dry')) { log("Not on a dry run. You left the potions at home on purpose."); return false; }
  if (c.escape && enemyInSight() && !tal().escapeArtist) { log("You can't read the scroll with enemies in sight. Lose them first."); return false; }
  if (!c.escape && !wouldHelp(id)) { log(`You don't need ${an(c.name)} right now.`); return false; }
  if (c.escape) r.pack[id]--; else uncork(id);
  r.potionsUsed++;
  if (id === 'mana') r.manaPotions = (r.manaPotions || 0) + 1;
  if (c.escape) { log('You read the scroll and fade back to town.', 'big'); endRun('escape'); return true; }
  // Drinking is free: nobody else gets a go.
  drink(id);
  log(`You drink ${an(c.name)}. It doesn't take a turn.`, 'good');
  updateFov();
  return true;
}
// One out of the pack: Deep Pockets' go first, and the Publican's first on each floor is On the House.
function uncork(id) {
  const r = R(); if (tal().onTheHouse && !r.once?.house) { (r.once ||= {}).house = 1; emit(null, 'on the house', '#e0a860'); return; }
  r.pack[id]--; if (id === 'health' && r.freePots > 0) r.freePots--;
}
// What a potion does: Pack Mule's talent and the Apothecary's passive make it stronger,
// and Philosopher's Draught fills the other bar by the same share.
// Drinking is instant, so a second tap on the key mustn't pour one away on a full bar.
function wouldHelp(id) {
  const r = R(), c = D.items.consumables[id], both = tal().philosopher;
  return ((c.heal || both) && r.hp < G.stats.maxHp) || ((c.mana || both) && r.mana < G.stats.maxMana);
}
function drink(id) {
  const r = R(), c = D.items.consumables[id], boost = 1 + (tal().potion || 0) + (G.stats.potionPower || 0);
  const hp = (c.heal || 0) + (tal().philosopher ? c.mana || 0 : 0), mp = (c.mana || 0) + (tal().philosopher ? c.heal || 0 : 0);
  if (hp && r.curse) { r.curse = null; log('The potion lifts the curse.', 'good'); }
  if (hp) heal(Math.round(G.stats.maxHp * hp * boost), true, 'Potions');
  if (mp) gainMana(Math.round(G.stats.maxMana * mp * boost), 'Potions');
}

// A boss in the Delve: the stairs were behind it. Past every second one there's a landing, with the bucket, and a way back up if you've had enough.
function delveLanding(r) {
  const d = delveOf(G.save), n = depthOf(r), land = landingAt(n), first = n > d.cleared, spots = [r.map.end, ...DIRS.map(([dx, dy]) => ({ x: r.map.end.x + dx, y: r.map.end.y + dy }))];
  const free = p => walkable(p.x, p.y) && !itemAt(p.x, p.y) && !(p.x === r.portal?.x && p.y === r.portal?.y) && !(p.x === r.stairs?.x && p.y === r.stairs?.y);
  if (!land) r.portal = null;
  r.stairs = null; r.stairs = { ...(spots.find(free) || r.map.end) }; r.seen[at(r.stairs.x, r.stairs.y)] = 1;
  if (!land) { log(`The stairs were behind it. There's a landing past the next one.`, 'big'); return; }
  d.cleared = Math.max(d.cleared, n);
  // The first time you get to a landing there's something waiting: a rare, and every so often a unique.
  const at0 = first && n >= D.delve.prize.from && spots.find(free);
  if (at0) { const gear = findGear(floorLvl() + 2, n % D.delve.prize.uniqueEvery ? 'rare' : 'unique'); r.items.push({ ...at0, gear }); (r.delve.prizes ||= []).push({ n, gear }); r.seen[at(at0.x, at0.y)] = 1; log("You've never been this deep. There's something shiny by the stairs.", 'good'); }
  r.seen[at(r.portal.x, r.portal.y)] = 1;
  log("There's a landing past here. Take the stairs and what you've found goes up in the bucket, or the way up takes you home.", 'big');
}
// After a landing, what you came down in might be up in your stash. You wake up in it all the same, and what you had on goes up there instead.
function backInYourOwn(s, came) {
  const all = new Map([...s.stash, ...Object.values(s.equip)].filter(Boolean).map(it => [it.uid, it])), own = {};
  for (const sl in came) own[sl] = came[sl] && all.get(came[sl].uid) || null;
  const on = new Set(Object.values(own).filter(Boolean).map(it => it.uid));
  s.equip = own; s.stash = [...all.values()].filter(it => !on.has(it.uid));
}
// Everything you've found so far goes up to town, where a fall can't touch it.
function sendUp() {
  const s = G.save, r = R(), v = r.delve;
  s.stash.push(...r.bag); s.gold += r.gold;
  v.sent.push(...r.bag); v.sentGold += r.gold;
  r.cameIn ||= { ...r.startEquip };
  Object.assign(r, { bag: [], gold: 0, startEquip: { ...s.equip } }); // finds you've got on are yours now too
  writeSave(s);
}

// Enter on the stairs or the portal.
export function interact() {
  const r = R();
  if (r.stairs && r.p.x === r.stairs.x && r.p.y === r.stairs.y) {
    const up = r.delve && landingAt(depthOf(r)); if (up) sendUp();
    K.floorDone(); r.floor++; r.miracle = false; globalThis.GQ_SFX?.('stairs'); // Miracle comes back each floor
    const hp = r.hp, mana = r.mana;
    const extra = tal().stairs || 0;
    heal(Math.round(G.stats.maxHp * (D.tuning.stairsHeal + extra + (G.stats.floorHeal || 0))), true, 'Stairs');
    gainMana(Math.round(G.stats.maxMana * (D.tuning.stairsMana + extra)), 'Stairs');
    newFloor();
    // Feedback belongs on the new floor, at the new spot.
    r.fx = []; r.manaThisTurn = 0;
    if (r.hp > hp) emit(null, `+${r.hp - hp}`, '#7ee07a');
    if (r.mana - mana >= 1) emit(null, `+${Math.floor(r.mana - mana)} mana`, '#7fa8ff');
    log(r.delve ? `Floor ${depthOf(r)}, and it looks like ${D.dungeons[r.delve.src].name.replace(/^The /, 'the ')} down here.${depthOf(r) % D.delve.perLevel === 1 ? ` Everything's level ${floorLvl()} now.` : ''}${bossFloor(depthOf(r)) ? ` ${bossHere(r)} has this floor to itself.` : ''}` : `Floor ${r.floor + 1}. You catch your breath.`, 'big');
    if (up) log("The bucket's gone up with everything you'd found.", 'good');
    if (r.delve && depthOf(r) === r.delve.was + 1 && r.delve.was) log("You've never been this deep.", 'good');
    saveRun();
    return true;
  }
  if (r.shrine && r.p.x === r.shrine.x && r.p.y === r.shrine.y) {
    // A real moment: light spreads out from the shrine and patches you up completely.
    log('You kneel at the shrine and pray. Warm light pours out of it and fills the catacomb, and every wound you have closes.', 'big');
    ring(r.shrine, 4, '#ffe680');
    const hp = r.hp; r.hp = G.stats.maxHp; r.mana = G.stats.maxMana;
    emit(null, r.hp > hp ? `+${r.hp - hp}` : 'blessed', '#ffe680');
    questDone(r.shrine.id);
    r.shrine = null;
    return endTurn();
  }
  if (r.altar && r.p.x === r.altar.x && r.p.y === r.altar.y) { r.boonPick = r.altar.offer; return true; }
  if (r.portal && r.p.x === r.portal.x && r.p.y === r.portal.y) { endRun(r.delve ? 'climb' : 'victory'); return true; }
  return false;
}

// ---- the world's turn ----

function endTurn() {
  const r = R();
  if (r.arena?.lesson) r.arena.turns++; // every turn you take, the winning one too
  if (r.arena?.won || r.arena?.lesson && lessonCheck()) { endRun('victory'); return true; }
  r.last = r.using; r.using = null;
  r.beat++; // what happens from here on (ground, regen, monsters) plays after your action
  r.turn = (r.turn || 0) + 1;
  for (const k in r.cds) if (r.cds[k] > 0) r.cds[k]--;
  r.halfStep = false;
  K.payTab();
  if (r.regen) { healAbility(r.regen.amount, r.regen.who); if (--r.regen.turns <= 0) r.regen = null; }
  regrow();
  const gr = r.ground;
  if (gr) {
    for (const m of [...r.monsters]) if (Math.max(Math.abs(m.x - gr.x), Math.abs(m.y - gr.y)) <= gr.radius) hurt(m, gr.dmg, '#ffe680', gr.who);
    if (--gr.turns <= 0) r.ground = null;
  }
  K.potTurn();
  alliesAct();
  if (!r.arena?.won) { K2.myTurn(); K3.myTurn(); K.gooseTurn(); if (!r.over && !K3.mine()) monstersAct(); K.gooseFollow(); K2.pokes(); K2.turnDone(); K3.turnDone(); }
  r.moved = false;
  for (const al of r.allies || []) if (al.fly) perch(al); // over whatever it's on, wherever that's got to
  if (r.arena && !r.over) { if (r.arena.won) { endRun('victory'); return true; } showTick(); if (r.over) return true; }
  // After the monsters, so Brace covers 3 of their turns and Bloodlust 6 of yours.
  if (r.brace && --r.brace.turns <= 0) r.brace = null;
  if (r.blood && --r.blood.turns <= 0) r.blood = null;
  for (const k of ['mshield', 'guardian', 'thorns', 'aura', 'divine', 'spree', 'perfect', 'curse', 'terrain', 'wobble', 'lockin', 'flock']) if (r[k] && --r[k].turns <= 0) r[k] = null;
  if (r.corpses?.length) r.corpses = r.corpses.filter(c => --c.turns > 0);
  // Unbreakable: holding Guard, you heal 1 Health a turn (it doesn't spill into more Guard).
  if (tal().unbreakable && r.ward > 0 && !r.over) heal(1, false, 'Unbreakable');
  // The Pyromancer's Fire Eater: mana from the fires around you.
  if (tal().fireEater && !r.over) gainMana(tal().fireEater * r.monsters.filter(m => m.burn && Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)) <= 3).length, 'Fire Eater');
  if (!r.over) { updateFov(); K.forgetTab(); } // (before the mana goes up, since seeing somewhere new can pay)
  if (r.manaThisTurn >= 1) emit(null, `+${Math.floor(r.manaThisTurn)} mana`, '#7fa8ff');
  r.manaThisTurn = 0;
  return true;
}

// Why a clear doesn't count for a trial, or '' if it does.
const TRIALS = [
  ['noPotions', r => !r.potionsUsed, () => 'you drank a potion'], ['noManaPotions', r => !r.manaPotions, () => 'you drank a Mana Potion'],
  ['aboveHalf', r => !r.lowHp, () => 'you dropped below half Health'], ['noRepeat', r => !r.repeated, () => 'you used the same ability twice in a row'],
  ['uses', (r, n) => (r.casts || 0) >= n, (b, r, n) => `you only used ${r.casts || 0} of ${n} abilities`],
  ['bossBurning', r => r.bossBurning, b => `${b} wasn't Burning at the end`], ['bossRooted', r => r.bossRooted, b => `${b} wasn't Rooted at the end`],
  ['bossSpell', r => r.bossSpell, b => `it wasn't a spell that finished off ${b}`], ['bossClose', r => r.bossClose, b => `you weren't next to ${b} at the end`],
  ['bossFar', r => r.bossFar, b => `you were too close to ${b} at the end`], ['bossGuarded', r => r.bossGuarded, () => 'you had no Guard left at the end'],
  ['bossAllies', (r, n) => (r.bossAllies || 0) >= n, (b, r, n) => `you had ${r.bossAllies || 0} of ${n} summons standing at the end`],
  ['bossMarked', r => r.bossMarked, b => `${b} wasn't on your map at the end. Hit it with Here Be Monsters first`], ['bossPaid', r => r.bossPaid, () => 'you still had a tab at the end'],
  ['bossThrown', r => r.bossThrown, b => `you never threw the goose at ${b}`], ['gooseTurns', (r, n) => (r.gooseTurns || 0) >= n, (b, r, n) => `your goose wasted ${r.gooseTurns || 0} of ${n} turns`],
  ['mapAll', r => !r.unmapped, () => 'you left a floor before you\'d mapped it'],
  ['dragged', (r, n) => (r.dragged || 0) >= n, (b, r, n) => `you only dragged in ${r.dragged || 0} of ${n}`], ['bossHooked', r => r.bossHooked, b => `you never got a hook in ${b}`],
  ['onHouse', (r, n) => (r.onHouse || 0) >= n, (b, r, n) => `only ${r.onHouse || 0} of ${n} were on the house`], ['bossCrit', r => r.bossCrit, b => `it wasn't a critical hit that finished off ${b}`],
  ['jumps', (r, n) => (r.jumps || 0) >= n, (b, r, n) => `only ${r.jumps || 0} of ${n} arrows jumped`], ['soaks', (r, n) => (r.soaks || 0) >= n, (b, r, n) => `your Guard took ${r.soaks || 0} of ${n} hits`],
  ['bossBy', (r, id) => r.bossBy === id, (b, r, id) => `${b} wasn't finished off with ${Object.values(D.classes).flatMap(c => c.abilities).find(a => a.id === id)?.name || 'the right thing'}`],
  ['strawHits', (r, n) => (r.strawHits || 0) >= n, (b, r, n) => `your scarecrows took ${r.strawHits || 0} of ${n} hits`], ['bossStraw', r => r.bossStraw, b => `${b} never went for a scarecrow`],
  ['spent', (r, n) => (r.spent || 0) >= n, (b, r, n) => `you only spent ${r.spent || 0} of ${n} coins`], ['bossPurse', (r, n) => (r.bossPurse || 0) >= n, (b, r, n) => `you had ${r.bossPurse || 0} coins left, and it wanted ${n}`],
  ['stings', (r, n) => (r.stings || 0) >= n, (b, r, n) => `your bees only managed ${r.stings || 0} of ${n} stings`], ['bossSwarm', r => r.bossSwarm, b => `there wasn't a Swarm on ${b} at the end`],
  ['played', (r, n) => (r.played || 0) >= n, (b, r, n) => `you only started ${r.played || 0} of ${n} songs`], ['bossSong', (r, id) => r.bossSong === id, (b, r, id) => `it wasn't ${K3.SONGS[id]} that was playing at the end`],
  ['tamed', (r, n) => (r.tamed || 0) >= n, (b, r, n) => `you only tamed ${r.tamed || 0} of ${n}`], ['bossBeast', r => r.bossBeast, () => 'your beast wasn\'t standing at the end'],
  ['ownTurns', (r, n) => (r.ownTurns || 0) >= n, (b, r, n) => `you only had ${r.ownTurns || 0} of ${n} turns to yourself`], ['bossSlowed', r => r.bossSlowed, b => `${b} wasn't Slowed or stopped at the end`]];
export function trialMiss(r, q) {
  const t = TRIALS.find(([k, met]) => q.goal[k] && !met(r, q.goal[k]));
  return t ? t[2](r.bossName || 'the boss', r, q.goal[t[0]]) : '';
}

// ---- the Druid: roots, summons, thorns and brush ----
export function root(m, n) {
  if (m.act && m.steady > 0) { emit(m, 'shrugs it off', '#c8c0b0'); return; }
  if (m.act) m.steady = n + D.arena.steady;
  m.root = Math.max(m.root || 0, n); wake(m);
  emit(m, 'rooted', '#7ec850');
  log(`${The(m)} is Rooted.`);
}
let allyIds = 0;
export function newAlly(o) { const r = R(), al = { uid: ++allyIds, ...o }; (r.allies ||= []).push(al); return al; }
// Summon an ally (a.summon) next to you. Its Health and bite are a monster of
// that kind at the floor's level (or your level in the class, if that's higher),
// times the summon's multipliers. A class you picked up late still calls
// something that can stand up to what's around it.
export const summonLevel = a => Math.max(1, classLevel(G.save, a.cls), G.run && !G.run.over ? floorLvl() : 0);
// spot: where it appears (a corpse, for Raise Dead), else next to you. sm.count
// calls several (Brenna's hounds); sm.max keeps that many from one ability,
// letting the oldest go, where most summons replace the last one.
// What makes your summons tougher and what makes them hit harder: the Shepherd's Bell, and the Druid's talents.
export const summonMore = (st = G.stats) => ({ hp: 1 + (st.flock || 0) + (st.tal?.summonHp || 0), dmg: 1 + (st.flock || 0) + (st.tal?.summonDmg || 0) });
function summon(a, spot = null, opts = {}) {
  const r = R(), sm = a.summon, L = summonLevel(a);
  const n = sm.count || (['callwolf', 'callcrow'].includes(a.id) && tal().pairs ? 2 : 1);
  const from = opts.from || a.id;
  const spots = spot ? [spot] : sm.fly ? Array(n).fill(r.p) : DIRS.map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => freeTile(t.x, t.y));
  if (!spots.length) { log('There\'s no room for it next to you.'); return false; }
  const base = monsterAt(sm.id, L);
  r.allies ||= [];
  if (sm.max) { const mine = r.allies.filter(x => x.from === from); while (mine.length >= sm.max) { const old = mine.shift(); r.allies.splice(r.allies.indexOf(old), 1); allyGone(old); } }
  else if (!opts.keep) r.allies = r.allies.filter(x => x.from !== from); // calling again replaces the old ones
  for (let i = 0; i < n && spots[i]; i++) {
    const more = summonMore(), hp = Math.round(base.hp * sm.hp * more.hp);
    const al = { uid: ++allyIds, id: sm.id, name: sm.name, from, x: spots[i].x, y: spots[i].y, hp, max: hp,
      dmg: base.damage.map(d => Math.max(1, Math.round(d * sm.dmg * more.dmg))), armor: base.armor || 0,
      turns: opts.turns ?? (sm.forever || sm.id === 'thug' && tal().retainer ? null : sm.turns), slow: !!sm.slow, ...(sm.quick ? { quick: true } : {}), ...(sm.sweep ? { sweep: true, pull: sm.taunt } : {}), ...(sm.fly ? { fly: true, soften: sm.soften } : {}),
      range: sm.id === 'skeleton' ? tal().boneArchers || 0 : 0 }; // the Necromancer's Bone Archers
    r.allies.push(al);
    if (!sm.fly) for (const m of r.monsters) if (cheb(m, al) <= sm.taunt) { m.taunt = al.uid; wake(m); }
    emit(al, sm.name.toLowerCase(), a.cls === 'necromancer' ? '#a0e0c0' : '#7ec850');
  }
  if (!opts.quiet) log(a.shape === 'corpse' ? `The corpse gets up as ${an(sm.name)}.` : n > 1 ? `${n === 2 ? 'Two' : 'Three'} ${D.monsters[sm.id]?.plural || `${sm.name}s`} answer your call.` : `${An(sm.name)} answers your call.`, 'good');
  return true;
}
// Army of the Dead: a Skeleton (as Raise Dead makes them) on every corpse in sight.
function raiseArmy(a) {
  const raise = G.stats.abilities.find(x => x.id === 'raise') || { cls: 'necromancer', summon: { id: 'skeleton', name: 'Skeleton', hp: 1.5, dmg: 0.8, taunt: 1 } };
  let n = 0;
  for (const c of corpsesFor({ range: D.tuning.viewRadius })) {
    const spot = roomAt(c);
    if (!spot) continue;
    useCorpse(c);
    summon({ ...raise, summon: { ...raise.summon, max: 0 } }, spot, { from: 'army', turns: a.army.turns, keep: true, quiet: true });
    n++;
  }
  log(`${n} ${n === 1 ? 'corpse gets' : 'corpses get'} up to fight for you.`, 'good');
  return n;
}
// A summon leaving: the Necromancer's Final Gift bursts a Skeleton on the enemies around it.
function allyGone(al) {
  K3.allyFell(al);
  const r = R();
  if (al.id !== 'skeleton' || !tal().finalGift) return;
  const d = tal().finalGift + G.stats.spellAll;
  ring(al, 1, '#a0e0c0');
  for (const m of r.monsters.filter(m => cheb(m, al) <= 1)) hurt(m, d, '#a0e0c0', al.name);
}
// One step for whoever is at 'from' toward the nearest tile where goal(x, y) holds.
export function stepToward(from, goal, blocked) {
  const r = R(), m = r.map, prev = new Int32Array(m.w * m.h).fill(-1), q = [at(from.x, from.y)];
  prev[q[0]] = q[0];
  for (let h = 0; h < q.length && h < 600; h++) {
    const i = q[h], x = i % m.w, y = (i / m.w) | 0;
    if (h > 0 && goal(x, y)) { let j = i; while (prev[j] !== q[0]) j = prev[j]; return [j % m.w, (j / m.w) | 0]; }
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy;
      if (!walkable(nx, ny)) continue;
      const j = at(nx, ny);
      if (prev[j] >= 0 || (blocked(nx, ny) && !goal(nx, ny))) continue;
      prev[j] = i; q.push(j); }
  }
  return null;
}
// Heart of the Grove (and the Necromancer's): your spell power on every hit a summon makes. A crow gets a quarter, since it never misses a turn.
export const summonSpell = (fly, st = G.stats) => st.tal?.summonSpell ? Math.round(st.spellAll * (fly ? 0.25 : 1)) : 0;
const allyHit = (al, m) => Math.max(1, Math.round((al.bite ? K3.biteOf(al) : rint(al.dmg[0], al.dmg[1])) * K3.allyHarder()) + summonSpell(al.fly) - (m.def.armor || 0));
function alliesAct() {
  const r = R();
  for (const al of [...(r.allies || [])]) {
    if (r.over || !r.allies.includes(al)) continue;
    if (al.turns != null && --al.turns < 0) { r.allies.splice(r.allies.indexOf(al), 1); emit(al, 'gone', '#7ec850'); log(al.block ? 'A block of your Buttress crumbles.' : al.id === 'skeleton' ? `Your ${al.name} falls apart.` : al.fly ? 'Your Crow flies off.' : `Your ${al.name} slips away.`); allyGone(al); continue; }
    if (r.arena?.hoods?.pick) continue; // three hoods, and only you were watching: they leave the choosing to you
    if (al.fly) { peck(al); continue; }
    // A wolf's quick: it gets two goes at moving, and bites if that gets it there.
    for (let n = al.quick ? 2 : 1; n > 0 && allyStep(al); n--);
  }
}
// One thing a summon does. True if all it did was move.
function allyStep(al) {
  const r = R();
  if (al.still) { for (const m of r.monsters) if (m.awake && cheb(m, al) <= al.pull) m.taunt = al.uid; return false; } // a scarecrow only stands there
  // The treant goes on drawing them in for as long as it stands there, not only when it comes up.
  if (al.pull) for (const m of r.monsters) if (m.awake && cheb(m, al) <= al.pull) m.taunt = al.uid;
  const near = r.monsters.filter(m => cheb(m, al) <= 1 && !K3.holdsOff(al, m)).sort((m, n) => (n.taunt === al.uid) - (m.taunt === al.uid) || m.hp - n.hp);
  if (near.length) {
    r.beat++; lunge(al, near[0]);
    // The treant's arms reach all the way round: everything next to it gets hit.
    for (const m of al.sweep ? near : near.slice(0, 1)) { if (m.hp <= 0) continue; const d = allyHit(al, m); m.taunt = al.uid; hurt(m, d, '#7ec850', al.name); K3.allyDid(al, d); }
    return false;
  }
  // Bone Archers: with nothing next to it, a Skeleton shoots what it can see.
  const mark = al.range && r.monsters.filter(m => r.vis[at(m.x, m.y)] && cheb(m, al) <= al.range && clearShot(al, m) && !K3.holdsOff(al, m)).sort((m, n) => cheb(m, al) - cheb(n, al))[0];
  if (mark) {
    const d = allyHit(al, mark);
    r.beat++; shot('bone', al, mark); mark.taunt = al.uid;
    hurt(mark, d, '#a0e0c0', al.name); K3.allyDid(al, d);
    return false;
  }
  if (al.slow && (al.rest = !al.rest)) return false; // a treant moves every other turn
  const busy = (x, y) => !!monAt(x, y) || !!allyAt(x, y) || (x === r.p.x && y === r.p.y);
  const foe = r.monsters.filter(m => r.vis[at(m.x, m.y)] && cheb(m, al) <= 8 && !K3.holdsOff(al, m)).sort((m, n) => cheb(m, al) - cheb(n, al))[0];
  const step = foe ? stepToward(al, (x, y) => Math.max(Math.abs(x - foe.x), Math.abs(y - foe.y)) <= 1 && !busy(x, y), busy)
    : cheb(al, r.p) > 2 ? stepToward(al, (x, y) => Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y)) <= 1 && !busy(x, y), busy) : null;
  if (!step) return false;
  [al.x, al.y] = step; return true;
}
// A War Cry and the like: how much softer it hits, and who to thank for it.
function softer(m, dmg) { if (!m.weak) return dmg; const d = Math.round(dmg * m.weak.mult); did('kept', dmg - d, m.weak.who || 'Talents and gear'); return d; }
// A monster's hit on one of your summons.
export function hitAlly(m, al, shot, least = 1) {
  const r = R();
  let dmg = rint(m.def.damage[0], m.def.damage[1]);
  dmg = softer(m, dmg);
  allyHurt(m, al, Math.max(least, dmg - al.armor), shot);
}
export function allyHurt(m, al, dmg, shot) {
  const r = R();
  dmg = K3.allyTakes(al, dmg); did('stopped', Math.min(dmg, al.hp), al.name);
  al.hp -= dmg;
  emit(al, `-${dmg}`, '#ff5a4a', 'hit'); K2.allyHitBy(m, al, al.hp <= 0);
  if (al.hp <= 0) { r.allies.splice(r.allies.indexOf(al), 1); log(al.block ? `${The(m)} knocks a block out of your Buttress.` : `${The(m)} ${shot ? 'shoots' : 'kills'} your ${al.name}.`, 'bad'); allyGone(al); }
}
// The Druid's Regrowth: a share of your max Health every turn, twice as much with company (Good Company). It's too little to say so
// each time, so it goes up without a number, and it doesn't spill into Guard.
function regrow() {
  const r = R(); if (!G.stats.regrowth || r.over || r.hp <= 0) return;
  if (r.hp >= G.stats.maxHp) { r.sap = 0; return; }
  r.sap = (r.sap || 0) + G.stats.maxHp * G.stats.regrowth * (tal().goodCompany && r.allies?.length ? 2 : 1);
  const n = Math.floor(r.sap + 1e-6); if (n > 0) { r.sap -= n; heal(n, false, 'Regrowth', true); }
}
// What each crow's pecking. Not kept on the crow, or a saved run would come back with its own copy of the monster.
const marks = new WeakMap();
// Where a crow is: over its mark, or over you.
function perch(al) { const r = R(), m = marks.get(al), on = r.monsters.includes(m) ? m : r.p; [al.x, al.y] = [on.x, on.y]; }
// The crow's turn: it goes for something with a bow first, then whatever's nearest to you, and a second crow finds its own. Whatever it's
// pecking hits softer until its next turn. It never wakes anything up, and it doesn't draw anyone off you.
function peck(al) {
  const r = R(), taken = new Set(r.allies.filter(o => o !== al && o.fly).map(o => marks.get(o)));
  const m = r.monsters.filter(m => m.awake && m.hp > 0 && r.vis[at(m.x, m.y)] && cheb(m, r.p) <= 8)
    .sort((m, n) => taken.has(m) - taken.has(n) || !!n.def.range - !!m.def.range || cheb(m, r.p) - cheb(n, r.p))[0];
  marks.set(al, m); perch(al);
  if (!m) return;
  if (!m.weak || m.weak.mult >= al.soften) m.weak = { mult: al.soften, turns: 1, who: al.name };
  hurt(m, allyHit(al, m), '#b0b8d8', al.name);
}

// Distance from the player to every reachable tile, for monsters to path by.
// Only reaches 30 steps out: nothing further away moves by it anyway.
export function distMap() {
  const r = R(), m = r.map, w = m.w, d = new Int16Array(w * m.h).fill(-1), q = new Int32Array(w * m.h);
  let tail = 0; q[tail++] = at(r.p.x, r.p.y); d[q[0]] = 0;
  for (let h = 0; h < tail; h++) {
    const i = q[h], x = i % w, y = (i / w) | 0, v = d[i];
    if (v > 30) continue;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy, j = ny * w + nx;
      if (d[j] < 0 && walkable(nx, ny)) { d[j] = v + 1; q[tail++] = j; }
    }
  }
  return d;
}

// Which tiles might hold a monster, so 'is anything standing here?' doesn't search
// the whole list for every tile a path looks at. A marked tile is checked properly.
function occupancy() {
  const r = R(), occ = new Uint8Array(r.map.w * r.map.h);
  for (const o of r.monsters) occ[at(o.x, o.y)] = 1;
  return occ;
}

const HEAL_TIRES = 50; // hurt turns before an elite's own healing gives out
// Where a caster blinks to when you get next to it (the Spire): 3 or 4 tiles off, still able to see you.
function blinkSpot(m, free) {
  const r = R(), out = [];
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const t = { x: r.p.x + dx, y: r.p.y + dy };
    if (cheb(t, r.p) >= 3 && free(t.x, t.y) && r.vis[at(t.x, t.y)] && clearShot(t, r.p)) out.push(t);
  }
  return out.length ? pick(out) : null;
}
function monstersAct() {
  const r = R();
  // At the Showground, whatever got marked goes off before anyone moves.
  if (r.arena) actMarks();
  let d = null; // built the first time a monster needs it: you don't move during their turn
  let occ = occupancy(), occN = r.monsters.length;
  const monHere = (x, y) => { if (r.monsters.length !== occN) { occ = occupancy(); occN = r.monsters.length; } return occ[at(x, y)] && monAt(x, y); };
  for (const m of [...r.monsters]) {
    if (r.over || r.arena?.won) return;
    if (!r.monsters.includes(m)) continue;
    if (m.steady > 0) m.steady--;
    if (m.burn) {
      tick(m, m.burn.dmg, '#ff8a3a', 'Burning');
      if (--m.burn.turns <= 0) m.burn = null;
      if (m.hp <= 0) { log(`${The(m)} burns up.`); kill(m); continue; }
    }
    // The Rogue's Serrated: Bleeding, which (with Bloodletting) still counts for Cutthroat when it finishes something off.
    if (m.bleed) {
      tick(m, m.bleed.dmg, '#e05050', 'Bleeding');
      if (m.hp <= 0) { log(`${The(m)} bleeds out.`); kill(m); continue; }
      if (--m.bleed.turns <= 0) m.bleed = null;
    }
    if (m.weak && --m.weak.turns < 0) m.weak = null;
    if (m.mark && --m.mark.turns < 0) m.mark = null;
    // The Druid's Strangling Roots: a Rooted enemy loses Health, and you get it.
    if (m.root && tal().strangle) { const n = tal().strangle + Math.round(G.stats.spellAll / 10); hurt(m, n, '#7ec850', 'Strangling Roots'); heal(n, true, 'Strangling Roots'); if (m.hp <= 0) continue; }
    // An elite that heals itself can only keep it up so long, or a fight with someone who heals as fast never ends.
    if ((m.def.regen || m.def.lifesteal) && m.awake && m.hp < m.def.hp && (m.healT = (m.healT || 0) + 1) === HEAL_TIRES) log(`${name(m)} is worn out, and stops healing.`, 'good');
    if (m.def.regen && m.hp < m.def.hp && !(m.healT >= HEAL_TIRES)) m.hp = Math.min(m.def.hp, m.hp + Math.max(1, Math.round(m.def.hp * m.def.regen)));
    if (!m.awake) continue;
    if (m.stun > 0) { m.stun--; continue; }
    if (K3.drags(m)) continue; // Slowed
    if (m.goosed > 0) { if (K.goosedTurn(m)) { occ[at(m.x, m.y)] = 1; sprung(m); } continue; } // busy with a goose
    const free = (x, y) => walkable(x, y) && !monHere(x, y) && !allyAt(x, y) && !(x === r.p.x && y === r.p.y);
    const rooted = m.root > 0;
    if (rooted) m.root--;
    // A Showground boss follows its script, and so does anything with a part in it (js/arena.js).
    if (m.act || m.role) { (m.act ? actTurn : actRole)(m, rooted); if (r.monsters.includes(m)) occ[at(m.x, m.y)] = 1; continue; }
    // Who it's after: a summon that's drawn it (and is still around), then you if
    // you're next to it, then a summon in its way, then you.
    const al = r.allies?.length ? onFoot().find(a => a.uid === m.taunt) || (cheb(m, r.p) > 1 && onFoot().find(a => cheb(a, m) <= 1)) : null;
    if (al) {
      if (cheb(m, al) <= 1) { r.beat++; lunge(m, al); hitAlly(m, al); continue; }
      if (m.def.range && cheb(m, al) <= m.def.range && r.vis[at(al.x, al.y)] && clearShot(m, al)) { r.beat++; shot(m.def.shot || 'arrow', m, al); hitAlly(m, al, true); continue; }
      if (rooted) continue;
      const st = stepToward(m, (x, y) => Math.max(Math.abs(x - al.x), Math.abs(y - al.y)) <= 1 && free(x, y), (x, y) => !free(x, y));
      if (st) { [m.x, m.y] = st; occ[at(m.x, m.y)] = 1; sprung(m); }
      continue;
    }
    if (m.def.erratic && !rooted && chance(m.def.erratic)) {
      const opts = DIRS.map(([dx, dy]) => [m.x + dx, m.y + dy]).filter(([x, y]) => free(x, y));
      if (opts.length) { [m.x, m.y] = pick(opts); occ[at(m.x, m.y)] = 1; sprung(m); }
      continue;
    }
    const dist = Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y));
    if (m.blinkT > 0) m.blinkT--;
    if (dist <= 1 && m.def.blinks && !m.blinkT && !rooted) { const to = blinkSpot(m, free); if (to) { r.beat++; emit({ x: m.x, y: m.y }, 'blink', '#a8c0ff'); [m.x, m.y] = [to.x, to.y]; m.blinkT = m.def.blinks; occ[at(m.x, m.y)] = 1; log(`${The(m)} blinks away.`); sprung(m); continue; } }
    if (dist <= 1) { r.beat++; lunge(m, r.p); monsterAttack(m); continue; }
    // Archers shoot whenever they can see you (sight is symmetric here) and you're in range.
    if (m.def.range && dist <= m.def.range && r.vis[at(m.x, m.y)] && !K2.walled(m, r.p)) { r.beat++; shot(m.def.shot || 'arrow', m, r.p); monsterAttack(m, true); continue; }
    if (rooted) continue;
    // A Swift elite takes a second step, unless the first brought it next to you.
    for (let step = 0; step < (m.def.swift ? 2 : 1); step++) {
      if (step && Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)) <= 1) break;
      d ||= distMap();
      // The straightest of the shortest ways, so it comes through your brambles and traps, and doesn't wander off to one side.
      let best = null, bestD = d[at(m.x, m.y)], bestF = 0;
      for (const [dx, dy] of DIRS) {
        const x = m.x + dx, y = m.y + dy, v = d[at(x, y)]; if (!(v >= 0) || (bestD >= 0 && v > bestD) || !free(x, y)) continue;
        const f = (x - r.p.x) ** 2 + (y - r.p.y) ** 2;
        if (bestD < 0 || v < bestD || (best && f < bestF)) { best = [x, y]; bestD = v; bestF = f; }
      }
      if (!best) break;
      [m.x, m.y] = best; occ[at(m.x, m.y)] = 1;
      if (sprung(m)) break; // a Snare Trap stops it where it stands
    }
  }
}

// What a ranged monster's attack is called: what you dodge, and what it does to you.
const SHOT_WORDS = { arrow: ['arrow', 'shoots'], rock: ['stone', 'pelts'], magic: ['bolt', 'blasts'], fire: ['fire', 'scorches'] };
// What the Warrior gets for being hit: mana, and a harder Payback. Battle Rhythm adds to every other hit: on all of them, it kept your mana full by itself.
function hitMana() {
  const r = R(), more = tal().rhythm || 0; r.grudge = Math.min(5, (r.grudge || 0) + 1);
  if (more) r.rhythm = !r.rhythm;
  gainMana(G.stats.manaOnHurt + (r.rhythm ? more : 0), 'Getting hit');
}
// o is for the Showground's big moves: { dmg: [lo, hi], noun, hits: the words for the log, sure: no dodging it by luck }.
export function monsterAttack(m, shot = false, o = {}) {
  const r = R(), noun = o.noun || (shot ? SHOT_WORDS[m.def.shot || 'arrow'][0] : 'attack');
  if (!o.sure && chance(G.stats.dodge + (r.terrain?.dodge || 0) + (r.wobble?.dodge || 0))) { log(`You dodge ${the(m)}'s ${noun}.`, 'good'); emit(null, 'dodge', '#c8c0b0');
    if (G.stats.dodgeCrit) r.sureCrit = true;
    if (!shot && G.stats.riposte) hurt(m, G.stats.riposte, '#e8e0d0', from('riposte')); // a unique's riposte
    return; }
  if (!o.sure && (K2.misses(m, noun) || shot && K3.lostInSmoke(m))) return; // The House Always Wins, and the Beekeeper's smoke
  // The Paladin's Divine Shield: nothing gets through.
  if (r.divine) { emit(null, 'shielded', '#ffe680'); log(`${The(m)}'s ${noun} can't touch you.`, 'good'); return; }
  // The Paladin's Retribution: while the Aura's up, a hit up close costs the attacker.
  if (!shot && r.ward > 0 && tal().retribution) { hurt(m, tal().retribution + Math.round(G.stats.spellAll / 2), '#ffe680', 'Retribution'); if (m.hp <= 0) return; }
  // Aura of Devotion heals on every hit you take, Guard-soaked or not.
  const aura = () => { if (r.aura && r.hp > 0) healAbility(r.aura.heal, 'Aura of Devotion'); };
  // The Druid's Thornskin: a hit up close costs the attacker first.
  if (!shot && r.thorns) { hurt(m, r.thorns.dmg, '#7ec850', 'thornskin'); if (m.hp <= 0) return; }
  if (!shot && G.stats.thornsHit) { hurt(m, G.stats.thornsHit, '#c8a070', from('thornsHit')); if (m.hp <= 0) return; } // a unique's thorns
  let dmg = o.dmg ? rint(o.dmg[0], o.dmg[1]) : rint(m.def.damage[0], m.def.damage[1]);
  dmg = softer(m, dmg);
  if (G.stats.farCut && cheb(m, r.p) >= FAR) dmg = Math.round(dmg * (1 - G.stats.farCut)); // the other half of the Ranger's Steady Aim
  if (r.arena?.short && edge('drummer')) dmg = Math.round(dmg * edge('drummer').k);
  dmg = Math.max(1, Math.round(dmg * (1 - armorCut(G.stats.armor, m.def.lvl))));
  if (G.stats.crowdCut) dmg = Math.max(1, Math.round(dmg * (1 - Math.min(0.5, G.stats.crowdCut * Math.max(0, beside() - 1)))));
  // The Druid's Shared Hide: whichever summon's nearest takes a share of it.
  if (tal().loyal) dmg = K3.shared(m, dmg);
  if (tal().sharedHide && dmg > 3) { const al = onFoot().sort((a, b) => cheb(a, r.p) - cheb(b, r.p))[0], n = al ? Math.round(dmg * tal().sharedHide) : 0; if (n) { dmg -= n; allyHurt(m, al, n, shot); } }
  if (r.brace) { dmg = Math.max(1, Math.round(dmg * r.brace.mult)); gainMana(r.brace.mana, 'Getting hit'); }
  if (r.ward) {
    const soak = Math.min(r.ward, dmg);
    r.ward -= K2.soaked(m, soak, shot); dmg -= soak; did('stopped', soak, 'Guard');
    emit(null, `guarded ${soak}`, '#bfe0ff');
    // A hit your Guard soaks still counts as a hit for the Warrior's mana.
    if (!dmg) { hitMana(); log(`Your Guard soaks up ${the(m)}'s hit.`, 'good'); aura(); K2.afterHit(); return; }
  }
  // Mana Shield: mana soaks the hit first, 1 mana for every 'per' damage.
  const msPer = r.mshield?.per;
  if (msPer && r.mana >= 1) {
    const soak = Math.min(dmg, Math.floor(Math.floor(r.mana) * msPer));
    r.mana = Math.max(0, r.mana - Math.ceil(soak / msPer)); dmg -= soak; did('stopped', soak, 'manashield');
    if (r.mana < 1) { r.mshield = null; log('Your Mana Shield fails.', 'bad'); }
    emit(null, `shield ${soak}`, '#7fa8ff');
    if (!dmg) { log(`Your Mana Shield soaks up ${the(m)}'s hit.`, 'good'); return; }
  }
  // The Publican: part of it goes on the tab, for later.
  const whole = dmg; dmg = K.onTheTab(dmg, D.monsters[m.id]?.name || m.def.name);
  const tabbed = whole - dmg; if (tabbed && !dmg) emit(null, `${tabbed} on the tab`, '#e0a860'); // the chip and your Health bar show the usual half
  if (!dmg) { log(`${The(m)} ${shot ? SHOT_WORDS[m.def.shot || 'arrow'][1] : 'hits'} you for ${whole}, and it all goes on the tab.`, 'bad'); hitMana(); aura(); return; }
  r.hp -= dmg; K2.lostHealth(dmg); did('stopped', dmg, 'You'); did('hurt', dmg, D.monsters[m.id]?.name || m.def.name);
  if (r.arena) (r.arena.took ||= []).push([r.arena.turns, m.def.elite ? m.def.name : D.monsters[m.id]?.name || m.def.name, dmg]); // for the end card
  // The Fen's dead curse you when they get through to your Health: healing does less for a while. Guard keeps it off.
  if (m.def.curse && r.hp > 0) { if (!r.curse) { log(`${The(m)}'s ${shot ? 'bolt' : 'touch'} curses you. Your healing won't do as much for a while.`, 'bad'); emit(null, 'cursed', '#b070d0'); } r.curse = { turns: m.def.curse + 1 }; }
  // The Warrior's Last Stand: once a floor, a killing hit leaves you on 1 Health.
  if (tal().braceStand && r.hp < 1 && !r.once?.laststand) { r.hp = 1; (r.once ||= {}).laststand = 1; log('Last Stand: you stay on your feet with 1 Health.', 'big'); emit(null, 'Last Stand', '#e0a83a'); }
  if (r.hp < 1 && G.stats.lastFeet > (r.once?.feet || 0)) { r.hp = 1; (r.once ||= {}).feet = (r.once.feet || 0) + 1; log("That should have finished you, but you're still on your feet.", 'big'); emit(null, 'still standing', '#e0a83a'); }
  if (r.hp < 1 && !(r.guardian || tal().miracle && !r.miracle)) K2.saved();
  if (r.hp < G.stats.maxHp / 2) r.lowHp = true;
  r.minHp = Math.min(r.minHp ?? r.hp, Math.max(1, r.hp)); // for the run's summary: if something's about to save you, 1 is as low as you went
  // Elite powers that act on a hit.
  if (m.def.lifesteal && !(m.healT >= HEAL_TIRES)) { const h = Math.min(m.def.hp - m.hp, Math.ceil(dmg * m.def.lifesteal)); if (h > 0) { m.hp += h; emit(m, `+${h}`, '#7ee07a'); } }
  if (m.def.manaBurn && r.mana >= 1) { const b = Math.min(Math.floor(r.mana), m.def.manaBurn); r.mana -= b; emit(null, `-${b} mana`, '#7fa8ff'); }
  emit(null, `-${dmg}`, '#ff5a4a', 'hurt');
  // Martyr, once a turn: paying out on every hit, it was worth the most to whoever had the most enemies on them.
  if (G.stats.wardOnHurt && !r.ward && r.hp > 0 && r.martyrT !== r.turn) { r.martyrT = r.turn; r.ward = guardOf(G.stats.wardOnHurt); emit(null, `guard ${r.ward}`, '#bfe0ff'); }
  hitMana();
  aura(); K2.afterHit();
  if (!shot && tal().retaliate && r.hp > 0) hurt(m, tal().retaliate, '#e8e0d0', 'Retaliate'); // Retaliate
  if (!shot && tal().burnOnHurt) ignite(m, { dmg: tal().burnOnHurt, turns: 3 }); // Heat Shield
  log(`${o.hits || `${The(m)} ${shot ? SHOT_WORDS[m.def.shot || 'arrow'][1] : 'hits'} you`} for ${dmg}${tabbed ? `, and ${tabbed} more on the tab` : ''}.`, 'bad');
  // Guardian Spirit: while it lasts, a killing hit heals you to half instead (once).
  if (r.hp <= 0 && r.guardian) { r.hp = Math.max(1, Math.round(G.stats.maxHp * r.guardian.heal)); did('healing', r.hp, 'guardian'); r.guardian = null; log('Your Guardian Spirit catches you.', 'good'); emit(null, 'saved', '#ffe680'); }
  // Miracle: once per floor (it's reset on the stairs), a killing hit leaves you at 30% Health.
  if (r.hp <= 0 && tal().miracle && !r.miracle) { r.miracle = true; r.hp = Math.max(1, Math.round(G.stats.maxHp * tal().miracle)); log('A miracle! You get back up.', 'good'); emit(null, 'miracle', '#ffe680'); }
  if (r.hp <= 0) { r.hp = 0; r.killer = m.def.elite ? m.def.name : m.def.boss ? The(m) : A(m); log('You fall...', 'bad'); endRun('death'); }
}

// Death loses what you found this run (gold, gear, quest items) and the run's
// objective. XP is already banked, and quests and bounties keep their progress.
// What a fall leaves you with: your rarest finds (between two as rare, the higher level) and part of the gold. Tobin's pockets raise both.
export const fallKeeps = s => D.tuning.fall.findLast(f => !f.needs || hasUpgrade(s, f.needs));
function bestFinds(r, n) {
  const own = new Set(Object.values(r.startEquip).filter(Boolean).map(it => it.uid)), found = [...r.bag, ...Object.values(G.save.equip)].filter(it => it && !own.has(it.uid));
  return found.sort((a, b) => rarityRank(b) - rarityRank(a) || (b.ilvl || 0) - (a.ilvl || 0)).slice(0, n);
}
export function endRun(kind) {
  const r = R(), s = G.save;
  r.over = true;
  if (r.arena) { if (r.arena.turns > 0 && !r.sim && !r.arena.lesson) s.lastRun = { id: 'act', act: r.arena.id, tall: !!r.arena.tall, kind, did: r.did, bar: [...(s.bar || [])] }; actEnd(kind); return; }
  const deep = r.delve, floors = r.floor + (kind === 'victory' || kind === 'climb' ? 1 : 0); // how many you cleared
  if (kind !== 'death') K.floorDone(true);
  if (deep) r.deep = noteRun(s, r, kind === 'death' ? r.killer : null);
  s.lastRun = { id: r.dungeonId, kind, floor: deep ? depthOf(r) : r.floor + 1, did: r.did, bar: [...(s.bar || [])] }; // for the Training hall
  if (kind !== 'death' && (r.acts || 0) >= (D.boons?.hand?.minActs || 0) && handPlayed(r)) r.questLog.push(`Played by hand: monsters dropped supplies ${Math.round(D.boons.hand.bonus * 100)}% more often this run.`);
  r.pack.health = Math.max(0, (r.pack.health || 0) - r.freePots); // Deep Pockets' potions stay behind
  if (kind === 'death') {
    // You're back in what you came with, and what you'd found is lost, all but the best of it and some of the gold.
    const keep = fallKeeps(s);
    r.kept = bestFinds(r, keep.items); r.keptGold = Math.floor(r.gold * keep.gold);
    s.equip = r.startEquip; s.stash.push(...r.kept); if (r.cameIn) backInYourOwn(s, r.cameIn); s.gold += r.keptGold;
    for (const k in r.pack) s.potions[k] = (r.home?.[k] || 0) + Math.max(0, r.pack[k] - (r.found[k] || 0));
    const lost = [...r.claims.filter(c => c.objective).map(c => c.name),
      ...Object.keys(r.qitems).map(k => `the ${Object.values(D.quests).find(q => q.goal.item === k).goal.itemName}`)];
    r.claims = r.claims.filter(c => !c.objective);
    r.questLog = r.questLog.filter(m => !lost.some(l => m.startsWith(l)));
    if (lost.length) r.questLog.push(`Lost with you: ${lost.join(', ')}. That'll need doing again.`);
    if (r.objective?.done) delete s.found?.[r.dungeonId]; // handed over in the dungeon: nothing left to do
  } else {
    for (const k in r.pack) s.potions[k] = (r.home?.[k] || 0) + r.pack[k];
    r.questLog = r.questLog.map(m => m.replace('Get home, then hand', 'Hand').replace("Get home and you'll", "You'll")); // you're home now
    if (deep) sendUp();
    s.gold += r.gold;
    // On Idle, the Salvager breaks the gear you chose into supplies on the way in.
    if (r.salvage) { const [kept, n] = salvageBag(s, r.bag, r.salvage, r.dungeonId); r.salvaged = r.bag.length - kept.length; r.bag = kept; r.supply = (r.supply || 0) + n; }
    const sup = supplyOf(r.dungeonId);
    if (sup && r.supply) (s.supplies ||= {})[sup] = (s.supplies[sup] || 0) + r.supply;
    // What a clear brings home lately, for "about 12 more clears" at the workshop.
    // (Hard runs count for what they'd have been on Normal.)
    if (sup && kind === 'victory') { const h = (s.hauls ||= {}), was = h[r.dungeonId], n = (r.supply || 0) / (r.hard ? D.tuning.hard.supply : 1); h[r.dungeonId] = Math.round((was ? was * 0.7 + n * 0.3 : n) * 10) / 10; }
    const ing = ingredientOf(r.dungeonId);
    if (ing && r.ingred) (s.supplies ||= {})[ing] = (s.supplies[ing] || 0) + r.ingred;
    // What you caught at a fishing spot: Fish, rare fish for the creel, and maybe a gift from the Fisher.
    for (const c of r.catches || []) {
      const out = fishRecord(s, { id: c.id, c: D.fishing.catches[c.id], lb: c.lb, double: c.double, spot: c.spot, bait: c.bait }, floorLvl());
      if (out.milestone) r.questLog.push(`The Fisher has heard about your catch: ${out.milestone.name}. ${out.milestone.gives}`);
      if (out.challenge) r.questLog.push("That's the Fisher's challenge done. He'll want to hear about it.");
    }
    s.stash.push(...r.bag);
    if (r.strays?.length) r.petLines = adopt(s, r.strays);
    // Quest items brought home finish their quest.
    for (const [id, q] of Object.entries(D.quests)) if (q.goal.type === 'bring' && r.qitems[q.goal.item] && s.quests[id] === 'active') questDone(id);
    const o = r.objective;
    if (o && o.kind === 'home' && o.got) claim(o.reward, `Brought home the ${o.item}`, true);
    if (o && (o.done || (o.kind === 'home' && o.got))) delete s.found?.[r.dungeonId]; // the job's finished
    if (kind === 'victory') {
      s.clears[r.dungeonId] = (s.clears[r.dungeonId] || 0) + 1;
      // The late dungeons need a way in: say so the first time the one before is cleared.
      const onward = Object.entries(D.dungeons).find(([, d]) => d.requires === r.dungeonId && d.way && !(s.upgrades || []).includes(d.way));
      // Challenge trophies: one per mode that was on, the first time.
      for (const k of r.modes || []) { const id = `${k}:${r.dungeonId}`; if ((s.feats ||= []).includes(id)) continue;
        s.feats.push(id); (r.featLines ||= []).push(`New trophy: the ${D.monsters[r.dungeon.floors.at(-1).boss].name}'s ${D.museum.challenges[k].trophy}, for clearing it on ${D.museum.challenges[k].name}. Ottilie has a case waiting in the Feats wing.`); }
      if (onward && s.clears[r.dungeonId] === 1) r.wayLine = (`The road on to ${onward[1].name.replace(/^The /, 'the ')} is blocked. Tobin can build the ${D.town.carpenter.upgrades[onward[1].way].name.replace(/^./, c => c.toLowerCase())} to get you through.`);
      // Clear quests, with a trial's conditions checked against how the run went.
      for (const [id, q] of Object.entries(D.quests)) {
        const g = q.goal;
        if (s.quests[id] !== 'active' || r.readied.includes(id) || g.type !== 'clear' || g.dungeon !== r.dungeonId) continue;
        if (q.needs && !s.active.includes(q.needs.class)) continue;
        const miss = trialMiss(r, q);
        if (miss) (r.missed ||= []).push(`${q.name} doesn't count this time: ${miss}.`); else questDone(id);
      }
      for (const b of s.bounties || []) if (b.taken && b.kind === 'clear' && b.dungeon === r.dungeonId) claim(bountyReward(b), b.name);
    }
  }
  // The town gets on with things while you're away: one 'trip' a run, however it ended.
  (s.lifetime ||= {}).potions = (s.lifetime.potions || 0) + r.potionsUsed; // the Apothecary's teacher counts these
  r.townLines = townTrip(s, floors);
  if (r.wayLine) r.townLines.unshift(r.wayLine);
  if (r.featLines) r.townLines.unshift(...r.featLines);
  if (r.missed) r.townLines.unshift(...r.missed);
  if (r.petLines) r.townLines.unshift(...r.petLines);
  else if (kind === 'death' && r.strays?.length) r.townLines.unshift(`The stray${r.strays.length > 1 ? 's' : ''} following you bolted when you fell.`);
  // Time in town is counted in floors: every floor you cleared, even on a run that ended badly.
  r.townLines.push(...farmTick(s, floors));
  r.townLines.push(...ridgeTick(s, floors), ...arenaTick(s, floors));
  r.townLines.push(...petTick(s, floors, kind !== 'death' || !!deep));
  // Nothing that might be better than what you've got on is sold for you, whether it's by rarity and level or by what it adds up to.
  const gains = gainsFrom(s), better = it => betterThanEquipped(s, it) || slotsFor(it).some(sl => gains(it, sl));
  r.townLines.push(...runChores(s, { bag: [...(deep?.sent || []), ...(kind === 'death' ? r.kept : r.bag)], charLevel: levelFor(s.totalXp), price: sellPrice, better, worth: () => gearWorth(s) }));
  // This run's work is saved; finished bounties come off the board.
  for (const id of r.readied) { s.quests[id] = 'ready'; (s.questBy ||= {})[id] = [...s.active]; }
  (s.claims ||= []).push(...r.claims);
  for (const b of s.bounties || []) { const n = r.hunt[b.uid] || 0; if (n) { b.did = huntTeams(b, n); b.progress += n; } }
  s.bounties = (s.bounties || []).filter(b => !(b.progress >= b.count || (b.taken && b.kind === 'clear' && kind === 'victory' && b.dungeon === r.dungeonId)));
  r.townLines.push(...clerk(s, { isOpen: dungeonOpen, cashAll, refresh: refreshBounties }));
  // A full stash: Peg buys whatever's worth least to make room. Never a unique, something you had made, something you took off yourself, or part of a set.
  const over = s.stash.length - (D.tuning.stashMax || Infinity);
  if (over > 0) {
    const cheap = s.stash.filter(it => it.rarity !== 'unique' && !it.made && !it.hadOn && !setsWith(s, it.uid).length).sort((a, b) => sellPrice(a) - sellPrice(b)).slice(0, over), ids = new Set(cheap.map(it => it.uid));
    const gold = cheap.reduce((a, it) => a + sellPrice(it), 0);
    s.stash = s.stash.filter(it => !ids.has(it.uid)); s.gold += gold;
    r.townLines.push(`There's room for ${D.tuning.stashMax} pieces in your stash, so Peg bought the ${cheap.length} worth least for ${gold.toLocaleString('en')} gold.`);
  }
  writeSave(s);
  G.onEnd(kind);
}
