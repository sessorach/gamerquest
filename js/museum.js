// The museum: Curator Ottilie's five wings, filled one donation at a time.
// Fish and junk count once you've caught them (a rare fish also costs one from
// your creel). Beasts need kills, kept in s.slain as you fight. Relics are
// droppable uniques, given up for good. Curios take a heap of one supply.
// Each wing pays a run bonus at half full and more when it's done; every wing
// done gives the Curator's Monocle. Saves keep s.museum: { wing: [ids] }.
import { D } from './data.js';
import { makeUnique } from './gear.js';

const M = () => D.museum;
export const museumOpen = s => !!s.upgrades?.includes('museum');
const given = (s, wing) => ((s.museum ||= {})[wing] ||= []);
export const donated = (s, wing, id) => given(s, wing).includes(id);

// Monsters you can meet in a dungeon (summons and quest-only foes don't count).
let beastIds = null;
function beasts() {
  if (beastIds) return beastIds;
  const seen = new Map();
  for (const [did, d] of Object.entries(D.dungeons)) for (const f of d.floors || []) {
    for (const id of Object.keys(f.spawn || {})) if (!seen.has(id)) seen.set(id, did);
    if (f.boss && !seen.has(f.boss)) seen.set(f.boss, did);
  }
  return (beastIds = [...seen].filter(([id]) => D.monsters[id]));
}
const killsFor = id => D.monsters[id].boss ? M().bossKills : M().kills;
const curioFor = id => { const v = D.buildings.supplies[id]; return M().curio[v.ingredient ? 'ingredient' : v.dungeon ? 'dungeon' : 'from']; };

// Every entry in a wing: { id, name, known, can, why, hint, ... }.
// 'known' is whether you've met it (an unknown one shows as ???).
export function entries(s, wing) {
  const f = s.fish || { counts: {}, creel: [] }, have = id => donated(s, wing, id);
  if (wing === 'fish' || wing === 'junk') {
    const kinds = wing === 'fish' ? ['fish', 'rare'] : ['junk'];
    return Object.entries(D.fishing.catches).filter(([, c]) => kinds.includes(c.kind)).map(([id, c]) => {
      const known = (f.counts?.[id] || 0) > 0, inCreel = (f.creel || []).some(x => x.id === id);
      const why = have(id) ? null : !known ? 'Not caught yet.' : c.kind === 'rare' && !inCreel ? 'Bring one in your creel.' : null;
      const where = c.spot ? `Bites in ${D.dungeons[{ grove: 'grove', sewer: 'underways', fen: 'fen' }[c.spot]]?.name}.` : c.after ? 'Bites in the town pond, once the Fisher says so.' : 'Bites in the town pond.';
      return { id, name: c.name, known, done: have(id), can: !have(id) && !why, why, hint: where, rare: c.kind === 'rare', color: c.color };
    });
  }
  if (wing === 'beasts') return beasts().map(([id, did]) => {
    const m = D.monsters[id], n = s.slain?.[id] || 0, need = killsFor(id);
    return { id, name: m.name, known: n > 0, done: have(id), can: !have(id) && n >= need, why: n >= need ? null : `${n} of ${need} kills.`, hint: `Lives in ${D.dungeons[did].name}.`, boss: !!m.boss, kills: n, need };
  });
  if (wing === 'relics') return Object.entries(D.gear.uniques).filter(([, u]) => !u.noDrop).map(([id, u]) => {
    const item = ownedUnique(s, id);
    return { id, name: u.name, known: !!item || have(id), done: have(id), can: !have(id) && !!item, why: item ? null : 'Find one in a dungeon.', hint: u.desc || '' };
  });
  if (wing === 'curios') return Object.entries(D.buildings.supplies).map(([id, v]) => {
    const need = curioFor(id), n = s.supplies?.[id] || 0;
    return { id, name: `A heap of ${v.name}`, known: n > 0 || have(id), done: have(id), can: !have(id) && n >= need, why: `${n} of ${need} ${v.name}.`, hint: v.dungeon ? `${v.name} comes from ${D.dungeons[v.dungeon]?.name}.` : '', need };
  });
  return [];
}
// A unique you own that isn't equipped: stash first, then saved items.
function ownedUnique(s, id) { return [...(s.stash || []), ...(s.vault || [])].find(i => i.unique === id); }

export function progress(s, wing) { const e = entries(s, wing); return { done: e.filter(x => x.done).length, of: e.length, can: e.filter(x => x.can).length }; }
export const anyToDonate = s => museumOpen(s) && Object.keys(M().wings).some(w => progress(s, w).can > 0);

export function donate(s, wing, id, ilvl = 1) {
  const e = entries(s, wing).find(x => x.id === id);
  if (!e?.can) return null;
  if (wing === 'fish' && e.rare) { const k = s.fish.creel.findIndex(x => x.id === id); s.fish.creel.splice(k, 1); }
  if (wing === 'relics') {
    const item = ownedUnique(s, id);
    for (const list of [s.stash, s.vault]) { const k = (list || []).indexOf(item); if (k >= 0) list.splice(k, 1); }
  }
  if (wing === 'curios') s.supplies[id] -= e.need;
  const before = progress(s, wing);
  given(s, wing).push(id);
  const after = progress(s, wing), out = { name: e.name };
  if (before.done * 2 < before.of && after.done * 2 >= after.of) out.half = wing;
  if (after.done === after.of) out.full = wing;
  if (out.full && complete(s) && !s.museumDone) { s.museumDone = true; out.item = makeUnique(M().complete, ilvl); s.stash.push(out.item); }
  return out;
}
// Everything a wing will take without giving up an item or a heap: fish, junk and trophies.
export function donateAll(s, wing, ilvl = 1) {
  const res = [];
  for (const e of entries(s, wing)) if (e.can && wing !== 'relics' && wing !== 'curios') res.push(donate(s, wing, e.id, ilvl));
  return res;
}
export const complete = s => Object.keys(M().wings).every(w => { const p = progress(s, w); return p.of && p.done === p.of; });

// The run bonuses your wings give.
export function museumEffects(s) {
  const run = {};
  if (!museumOpen(s)) return run;
  const add = o => { for (const [k, v] of Object.entries(o || {})) run[k] = (run[k] || 0) + v; };
  for (const [w, def] of Object.entries(M().wings)) {
    const p = progress(s, w);
    if (p.of && p.done * 2 >= p.of) add(def.half);
    if (p.of && p.done === p.of) add(def.full);
  }
  return run;
}
