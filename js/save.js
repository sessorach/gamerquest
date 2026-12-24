// Three save slots in localStorage. The game reads and writes whichever slot
// you picked on the title screen.
import { fixOldGear } from './gear.js';
import { D } from './data.js';

const LEGACY = 'gamerquest-save-v1', key = n => `gamerquest-slot-${n}`;
export const SLOTS = 3;
// How far the XP curve (tuning.xpCurve) has been stretched since saves began:
// 5.5 since the slower pacing (2026-12-10), when every level came to need 5.5 times
// the XP. A save from before has its XP stretched the same way on load, so it
// keeps its levels.
const XP_SCALE = 5.5;
// The level cap saves were made under. It went from 40 to 100 on 2026-12-10, with
// the XP curve and the power curve stretched to match, so XP needs no change, but
// item levels (and the monster levels in a run in progress) are stretched too.
const LEVEL_CAP = 100, stretchLevel = L => Math.round(1 + (L - 1) * 99 / 39);
// The XP curve went exponential on 2026-12-12 (tuning.xpGrowth). A save from before
// keeps each level and how far it was towards the next; xpCurve 2 marks the new one.
// Classes level on half the character's XP (tuning.classXpScale), so their XP is
// converted through that.
const XP_CURVE = 2;
const oldXpFor = L => { const n = L - 1; return Math.round(6.83 * n * n + 26 * n); };
const newXpFor = L => { const { base = 50, need = 1.10 } = D.tuning?.xpGrowth || {}; return Math.round(base * (need ** (L - 1) - 1) / (need - 1)); };
function recurve(xp, scale = 1) {
  const x = xp / scale; let L = 1;
  while (L < LEVEL_CAP && x >= oldXpFor(L + 1)) L++;
  const frac = L >= LEVEL_CAP ? 0 : (x - oldXpFor(L)) / (oldXpFor(L + 1) - oldXpFor(L));
  return Math.round((newXpFor(L) + frac * (L >= LEVEL_CAP ? 0 : newXpFor(L + 1) - newXpFor(L))) * scale);
}
let slot = 1;
export const useSlot = n => { slot = n; };

// Settings belong to whoever's playing, not to a character, so there's one
// set for every save slot. auto: 'on' (hold to play), 'careful' (one turn
// per press once an enemy is in sight), 'idle' (tap to start and stop; it takes
// the stairs and the way home itself) or 'off' (no Auto button). potHp, potMp,
// escapeAt: the Health or mana % under which Auto drinks or reads ('off': never). potSave:
// how many of each potion it leaves alone until the bottom floor. arrow:
// 'on' marks the enemy Auto would go for next. repeat: 'on' sends Idle back into the
// same dungeon after a clear or an Escape Scroll, until you stop it or fall. delveStop: where Idle hands the Delve
// back to you, 'near' the deepest you've been, at every landing ('land') or 'off'.
const SETTINGS_KEY = 'gamerquest-settings', SETTINGS_DEFAULT = { auto: 'on', arrow: 'off', miniWalk: 'on', autoAb: 'off', potHp: '40', potMp: 'off', potSave: 'off', escapeAt: 'off', repeat: 'off', delveStop: 'off', salvage: 'off', sound: 'on', idleSound: 'chime' };
export function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    // Walking from the minimap became the default on 2026-12-22. Settings saved before that hold 'off' whether or not anyone picked it.
    if (!s.miniWalkOn) delete s.miniWalk;
    return { ...SETTINGS_DEFAULT, ...s, miniWalkOn: 1 };
  } catch (e) { return { ...SETTINGS_DEFAULT, miniWalkOn: 1 }; }
}
export function writeSettings(s) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* no storage */ } }

export function newSave() {
  return {
    roads: 1, // saves from before the roads to the late dungeons get them free when they load
    name: '', // picked at your cottage, which has a ! until you have one
    look: 0, // which of the sprites in sprites.looks is you
    gold: 0,
    townLayout: 3, // 2: the fields are south of town, not east; 3: split into four parcels
    potions: { health: 4, mana: 1, escape: 0 }, // no gold to start, so the potions the old 30 gold bought come with you
    xp: { adventurer: 0 },
    totalXp: 0,
    xpScale: XP_SCALE, // see XP_SCALE
    xpCurve: XP_CURVE, // see XP_CURVE
    supplies: {}, // building supplies by id (data/buildings.json)
    buildings: [], lifetime: {}, gearSets: [], vault: [], upgrades: [], // vault: Saved items (Tobin's chest); upgrades: what Tobin has built you // what you've put up in town: { uid, id, x, y, prog } (js/buildings.js)
    trips: 0, // runs come home from, however they ended: the town works once a trip
    levelCap: LEVEL_CAP, // see LEVEL_CAP
    // You start as only an Adventurer; dungeon clears unlock classes.
    unlocked: [],
    active: [],
    bar: null, // ability ids in bar order; null means "first five"
    equip: {}, // slot -> item; no weapon means bare hands
    stash: [], // gear brought home, not equipped
    clears: {},
    quests: {}, // id -> 'active' | 'ready' (finished, not handed in) | 'done'; the Guard Captain gives the first one
    found: {}, // dungeon id -> the job you picked up inside it, until it's done
    claims: [], // finished bounties and run objectives waiting at the job board: { name, reward, dungeon }
    bounties: [], // repeatable work on the board: { uid, dungeon, kind, monster, count, progress }
    qabilities: [], // quest abilities earned
    talents: {}, // tree id -> { talent id: rank }
    smithLast: null, // uid of the last thing the smith brought out, shown at the market
    minimap: true, // shown in dungeons; N toggles it
    builds: [], // saved builds: { name, active, talents, bar }
    readHelp: false, // the signpost keeps its ! until you've read it
    showTracker: null, // the objectives list in dungeons; J toggles it. null: shown on wide screens, hidden on phones
  };
}

// Before slots there was one save; it becomes slot 1.
export function migrateSaves() {
  try {
    const old = localStorage.getItem(LEGACY);
    if (old && !localStorage.getItem(key(1))) localStorage.setItem(key(1), old);
    localStorage.removeItem(LEGACY);
  } catch (e) { /* no storage */ }
}

// What's in a slot, for the title screen: the save, or null if it's empty.
export function peekSlot(n) {
  try { return localStorage.getItem(key(n)) ? loadSave(n) : null; } catch (e) { return null; }
}

export function deleteSlot(n) { try { localStorage.removeItem(key(n)); } catch (e) { /* no storage */ } }

// localStorage can be missing or throw (sandboxed frames), so fall back quietly.
export function loadSave(n = slot) {
  try {
    // Fighter was renamed Warrior; old saves still say "fighter". And the Warrior's first ability used to be Iron Strike.
    const s = JSON.parse((localStorage.getItem(key(n)) || 'null').replaceAll('"fighter"', '"warrior"').replaceAll('"iron"', '"payback"'));
    if (s) {
      const n = newSave();
      const m = { ...n, ...s, unlocked: [...new Set([...n.unlocked, ...(s.unlocked || [])])] };
      // Saves from before quests: a Warren clear means its quest is done.
      if (m.clears.warren && !s.quests) m.quests = { ...m.quests, warren: 'done' };
      // Before Tobin the carpenter: the job board and building were there from the start.
      // A save that already used them keeps them, and his first jobs count as done.
      if (!s.upgrades) {
        m.upgrades = [];
        if (m.quests.warren === 'done') { m.upgrades.push('workshop'); m.quests = { ...m.quests, workshop: 'done' }; }
        if (m.quests.captain || m.clears.briarwood) { m.upgrades.push('board'); m.quests = { ...m.quests, jobboard: 'done' }; }
        // Locked gear moves to a free chest; saved gear sets get a free rack.
        const locked = (m.stash || []).filter(i => i.locked);
        if (locked.length || m.gearSets?.length) { m.upgrades.push('chest'); m.vault = [...(m.vault || []), ...locked]; m.stash = m.stash.filter(i => !i.locked); }
        if (m.gearSets?.length) m.upgrades.push('rack', 'rack2');
        // Auto, Idle, the smith and saved builds were free before; a save past the Warren keeps them.
        if (m.quests.warren === 'done') m.upgrades.push('auto', 'autoab', 'potrules', 'autocond', 'idle', 'repeat', 'forge', 'ledger');
        for (const it of [...Object.values(m.equip || {}), ...(m.vault || [])]) if (it) delete it.locked;
      }
      // Class buildings now stand on lots in town. A save already on a teacher's quest gets
      // their building, and a Guild Hall put up in the fields moves onto its lot.
      const lots = { forge: ['cinder', 'embers'], grove: ['warden'], den: ['wren'], chapterhouse: ['aldric'], observatory: ['ilse'], graveyard: ['orrin'], kennel: ['brenna'] };
      m.upgrades ||= [];
      for (const [u, qs] of Object.entries(lots)) if (!m.upgrades.includes(u) && qs.some(q => m.quests?.[q])) m.upgrades.push(u);
      if (m.buildings?.some(b => b.id === 'guildhall')) { m.buildings = m.buildings.filter(b => b.id !== 'guildhall'); if (!m.upgrades.includes('guildhall')) m.upgrades.push('guildhall'); }
      // The fields moved from east of town to below it. Old fields were 11 wide (x 30-40):
      // their top half (rows 1-7) goes to the left of the new fields, the bottom half
      // (rows 8-15) to the right, so neighbours mostly stay neighbours. Anything that
      // lands somewhere it can't stand is moved by fixOverlaps when the town loads.
      if ((s.townLayout || 1) < 2) {
        for (const b of m.buildings || []) {
          if (b.x >= 30 && b.x <= 40) { if (b.y <= 7) { b.x -= 29; b.y += 16; } else { b.x -= 16; b.y += 9; } }
          else if (b.x > 40) { b.x = 1; b.y = 24; }
        }
        m.townLayout = 2;
      }
      // The fields were split into four parcels (one open at the start; a footbridge, a
      // hedgerow and drains open the rest). A save with more buildings than its open
      // field can hold gets enough parcels opened free; fixOverlaps then moves strays.
      if ((s.townLayout || 1) < 3) {
        const n = (m.buildings || []).length, need = n > 220 ? 3 : n > 140 ? 2 : n > 60 ? 1 : 0;
        for (let i = 1; i <= need; i++) if (!m.upgrades.includes('deed' + i)) m.upgrades.push('deed' + i);
        m.townLayout = 3;
      }
      // The farm gadgets (harvester, seed drill, pot winch) gave way to Threshers and Hoppers.
      // Anyone who bought one gets its price back.
      const RETIRED = { choreharvest: { heartwood: 30, gold: 1200 }, chorereplant: { contraband: 60, gold: 2000 }, chorepots: { contraband: 40, gold: 1500 } };
      for (const [id, cost] of Object.entries(RETIRED)) {
        if (!m.upgrades?.includes(id)) continue;
        m.upgrades = m.upgrades.filter(u => u !== id);
        for (const [k, n] of Object.entries(cost)) { if (k === 'gold') m.gold = (m.gold || 0) + n; else (m.supplies ||= {})[k] = (m.supplies[k] || 0) + n; }
        if (m.chores) delete m.chores[id];
      }
      // Threshers and Hoppers now face a way. Ones built before that get aimed at the
      // neighbour most likely to take their goods, so a working chain keeps working.
      const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]], bAt = (x, y) => (m.buildings || []).find(o => o.x === x && o.y === y);
      // Workshops and makers face a way too now: they put what they make into the building in front.
      const bdefs = D.buildings?.buildings || {};
      const takes = o => { const t = o && bdefs[o.id]; return !t ? 0 : t.converts || t.hopper ? 3 : t.crate || t.store ? 2 : t.bin ? 1 : 0; };
      const gives = o => o && !bdefs[o.id]?.plot && (bdefs[o.id]?.makes || bdefs[o.id]?.converts || bdefs[o.id]?.thresher || bdefs[o.id]?.pot || bdefs[o.id]?.crate);
      for (const o of m.buildings || []) {
        const d = bdefs[o.id]; if (!d || o.dir != null || !(d.thresher || d.hopper || d.converts || d.makes)) continue;
        const score = k => { const [dx, dy] = STEP[k], f = bAt(o.x + dx, o.y + dy), bk = bAt(o.x - dx, o.y - dy);
          return takes(f) * (d.hopper ? 1 : 2) + (d.hopper && gives(bk) ? 4 : 0) - (bdefs[f?.id]?.plot ? 1 : 0); };
        o.dir = [1, 2, 3, 0].reduce((best, k) => score(k) > score(best) ? k : best, 1);
      }
      // The late dungeons need a road from Tobin now. A save from before that gets the road
      // to any dungeon it could already enter, so nobody is shut out of a dungeon they had.
      if (!s.roads) {
        for (const d of Object.values(D.dungeons || {})) if (d.way && d.requires && m.clears?.[d.requires] > 0 && !m.upgrades.includes(d.way)) m.upgrades.push(d.way);
        m.roads = 1;
      }
      // The Delve went from a level a floor to two floors a level (2026-12-23). How deep you've been is worth the same level it was.
      if (m.delve && !m.delve.v) {
        const d = m.delve, end = n => 2 * n, start = n => 2 * (n || 1) - 1; m.delve = { ...d, v: 2, best: end(d.best || 0), cleared: end(d.cleared || 0), ladder: end(d.ladder || 0), from: start(d.from),
          log: (d.log || []).map(e => ({ ...e, floor: end(e.floor), from: start(e.from), ...(e.sum ? { sum: end(e.sum) } : {}) })) };
        const r = m.run?.delve; if (r) { const n = r.from + m.run.floor; r.from = (n % 10 ? start(n) : end(n)) - m.run.floor; r.was = end(r.was || 0); for (const p of r.prizes || []) p.n = end(p.n); }
      }
      // The ability quests gave way to the Practical (2026-12-24). One that was finished still counts, and the rest just come off the list.
      const LESSONED = { scholartest: 'starfall', ironwill: 'bloodlust', trialfire: 'firestorm', vigil: 'consecrate', wardentest: 'guardian_treant', uptrial: 'execute', oathtrial: 'divine', gravetrial: 'bonegolem', mindtrial: 'perfectrecall', longshot: 'hounds', wagon: 'lockin', blankspots: 'xmarks', nuisance: 'restofthem', bycatch: 'bigone', hotstreakq: 'hotstreak', twinstringq: 'twinstring', keystoneq: 'keystone', bumperq: 'bumper', companyq: 'company', kickhiveq: 'kickhive', finaleq: 'finale', alphaq: 'alpha', midnightq: 'midnight' };
      for (const [id, a] of Object.entries(LESSONED)) if (m.quests?.[id]) { if ((m.quests[id] === 'ready' || m.quests[id] === 'done') && !m.qabilities.includes(a)) m.qabilities = [...m.qabilities, a]; delete m.quests[id]; }
      delete m.testTalents; // the old testing switch for a full pool of talent points; extra points spent are trimmed when the town loads
      // Quest items used to be kept in the save; one brought home means its quest is finished.
      if (s.qitems?.notebook && m.quests.scholar === 'active') m.quests = { ...m.quests, scholar: 'ready' };
      delete m.qitems;
      delete m.tracker; // was always on; now it starts hidden on phones
      // XP is whole numbers now; older saves could hold fractions.
      const k = XP_SCALE / (s.xpScale || 1); // s: the save as stored (m already has newSave's values)
      m.xpScale = XP_SCALE;
      m.totalXp = Math.round((m.totalXp || 0) * k);
      for (const id in m.xp) m.xp[id] = Math.round(m.xp[id] * k);
      if ((s.xpCurve || 1) < XP_CURVE) {
        m.totalXp = recurve(m.totalXp);
        for (const id in m.xp) m.xp[id] = recurve(m.xp[id], id === 'adventurer' ? 1 : (D.tuning?.classXpScale || 0.5));
        m.xpCurve = XP_CURVE;
      }
      // Gear that regenerated mana becomes max-mana gear (see fixOldGear).
      const r = m.run;
      const gear = [...Object.values(m.equip || {}), ...(m.stash || []), ...(m.vault || []), ...(m.smith?.stock || []), m.smithLast,
        ...(r ? [...Object.values(r.equip || {}), ...Object.values(r.startEquip || {}), ...(r.bag || []), ...(r.items || []).map(i => i.gear)] : [])].filter(Boolean);
      if ((s.levelCap || 40) !== LEVEL_CAP) {
        for (const it of new Set(gear)) if (it.ilvl) it.ilvl = stretchLevel(it.ilvl);
        for (const mo of r?.monsters || []) if (mo.lvl) mo.lvl = stretchLevel(mo.lvl);
        m.levelCap = LEVEL_CAP;
      }
      gear.forEach(fixOldGear);
      if (r) r.xp = Math.round(r.xp || 0);
      return m;
    }
  } catch (e) { /* no storage */ }
  return newSave();
}

export function writeSave(s) {
  if (s.lent) return true; // a lesson's lent class (practical.js): never yours to keep
  try { localStorage.setItem(key(slot), JSON.stringify({ ...s, savedAt: Date.now() })); return true; }
  catch (e) { if (/quota/i.test(e?.name || '')) globalThis.GQ_SAVE_FAILED?.(e); return false; } // a full store says so (ui.js); no storage at all is quiet
}
