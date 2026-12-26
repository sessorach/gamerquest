// Auto and Idle: what to do with this turn. No DOM here, so the test bot
// (tools/bot.mjs, IDLE=...) plays exactly the way Idle does in the game.
import { G, DIRS, walkable, monAt, autoAbilityPick, autoCondsOk, affordable, quiet, areaAttack, reaches, bowTargets } from './game.js';
import { D } from './data.js';
import { route } from './kits.js';
import { straightPath } from './path.js';
import { bossFloor, depthOf, handOver } from './delve.js';

const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export const enemyInSight = () => { const r = G.run; return r.monsters.some(m => r.vis[m.y * r.map.w + m.x]); };

// Auto's ability list starts out with everything on your bar switched on, in a sensible
// order: heals, then help in a fight, mana, attacks, and Throw last. (An attack that has to recharge goes before
// one that doesn't, which would always be ready first and never leave it a turn.) An ability you put
// on the bar later joins it once, so switching one off sticks. A list you'd already made
// by hand is left alone.
// An attack with something extra on it is still an attack: Pin Down Roots what Aimed Shot hits, and counting that as help put it ahead of Volley for good.
const HELP = new Set(['bones', 'cutlosses', 'hotstreak', 'twinstring', 'mortar', 'buttress', 'keystone', 'sow', 'muck', 'bumper', 'harvest', 'hazardpay', 'smoker', 'honey', 'royaljelly', 'kickhive', 'marching', 'lullaby', 'drinkingsong', 'worksong', 'finale', 'treat', 'heel', 'alpha', 'stopclock', 'overwind', 'rewind', 'midnight']); // js/kits2.js and js/kits3.js
export const autoKind = a => a.id === 'throw' ? 4 : a.heal || a.regen || a.healPct || a.guardian || a.ward || a.pot || a.settle || a.lockin ? 0 : a.summon || a.ground || a.goosed || a.bread || a.flock || a.terrain || a.chum || HELP.has(a.id) || (a.weaken || a.root) && !a.power && !a.damage ? 1 : a.manaGain || a.survey || a.dig ? 2 : a.execute ? 2.9 : a.cooldown || a.killRecharge ? 3 + 0.4 * (1 - Math.min(1, (a.cooldown || 0) / 40)) : a.shape === 'melee' ? 3.5 : 3.55; // one that only works on the nearly dead goes before every other attack, since it mostly pays for itself. Then the slower one is to come back, the sooner it goes. Of the ones that are always ready, the ones that need somebody next to you go first
// Going somewhere is up to you, and so is who comes home with you. (Shortcut only takes you along the way Auto was going anyway.)
export const byHand = a => a.shape === 'blink' || a.id === 'tame';
export function autoList(s, onBar, all) {
  const list = (s.autoAbilities ||= []), seen = (s.autoSeen ||= list.length ? all.map(a => a.id) : []);
  for (const a of onBar) {
    if (!a || a.locked || byHand(a) || seen.includes(a.id)) continue;
    seen.push(a.id); if (!list.includes(a.id)) autoPut(s, a.id, all);
  }
  return list;
}
const known = (id, all) => all.find(x => x.id === id) || Object.values(D.classes).flatMap(c => c.abilities).find(x => x.id === id);
// Put one on the list where it'd go in that order. Classes on the bench count too, or an attack you add now ends up behind
// one that's always ready as soon as its class is back.
export function autoPut(s, id, all) {
  const list = (s.autoAbilities ||= []), a = known(id, all), at = list.findIndex(id => { const b = known(id, all); return a && b && autoKind(b) > autoKind(a); });
  list.splice(at < 0 ? list.length : at, 0, id);
}
// Sort the ones you've got into that order. The rest of the list, for classes you haven't got on, stays where it is.
// With the Tactics board (conds), an area attack that waits until it'd hit two or more goes ahead of the ones that hit one.
const placeOf = (s, a) => autoKind(a) - (areaAttack(a) && s.autoConds?.[a.id]?.hits ? 0.5 : 0);
const sorted = (s, all) => { const kind = Object.fromEntries(all.map(a => [a.id, placeOf(s, a)])), mine = (s.autoAbilities || []).filter(id => id in kind).map((id, i) => [kind[id], i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); return s.autoAbilities.map(id => id in kind ? mine.shift() : id); };
const crowds = a => areaAttack(a) || reaches(a) && autoKind(a) === 1; // Muck and War Cry want a crowd as much as an attack does
const bigSummon = a => !!a.summon && a.mana >= 10; // the treant and the golem: on Auto they'd eat the mana your heals need, so they wait till there's plenty
const bare = (s, all) => all.filter(a => (crowds(a) || bigSummon(a)) && s.autoAbilities.includes(a.id) && !Object.values(s.autoConds?.[a.id] || {}).some(Boolean));
export function autoSort(s, all, conds = false) { s.autoAbilities ||= []; if (conds) for (const a of bare(s, all)) (s.autoConds ||= {})[a.id] = bigSummon(a) ? { manaOver: 75 } : { hits: 2 }; s.autoAbilities = sorted(s, all); }
export const autoSorted = (s, all, conds = false) => { s.autoAbilities ||= []; return !(conds && bare(s, all).length) && sorted(s, all).join() === s.autoAbilities.join(); };

// Potions and the Escape Scroll, at the thresholds set in the Menu.
// o: the settings (potHp, potMp, escapeAt as percentages, or 'off'; potSave: how many of each to keep for the bottom floor).
export function autoPotion(o) {
  const r = G.run, st = G.stats, hp = 100 * r.hp / st.maxHp, mp = 100 * r.mana / st.maxMana, fight = enemyInSight();
  const esc = +o.escapeAt || 0, ph = +o.potHp || 0, pm = +o.potMp || 0;
  if (esc && hp < esc && r.pack.escape > 0 && !fight) return 'escape';
  const last = r.delve ? bossFloor(depthOf(r)) : r.floor >= r.dungeon.floors.length - 1, keep = last ? 0 : +o.potSave || 0; // in the Delve, every boss floor counts as the bottom
  if ((ph && hp < ph || esc && hp < esc) && r.pack.health > keep) return 'health';
  if (pm && mp < pm && fight && r.pack.mana > keep) return 'mana';
  return null;
}

// The next step: [dx, dy], 'enter' (on the shrine, or on the stairs or the
// way home in Idle), or { stop } when there's nothing to do: 'explored' (on
// the stairs or the way home outside Idle; portal says which), 'nothing' (no
// stairs found and nowhere left to look) or 'blocked'.
//
// Only the monsters you can see right now block a path. One you saw earlier
// and walked away from (asleep in a doorway, say) isn't known to be there any
// more, so Auto heads that way and fights it once it comes into view, instead
// of deciding the rest of the floor can't be reached.
let way = null; // the way autoStep was going, for a Shortcut
export function autoStep(idle) {
  const r = G.run, m = r.map, idx = (x, y) => y * m.w + x;
  const seen = (x, y) => r.seen[idx(x, y)], from = [r.p.x, r.p.y];
  // (One on your own tile can't be hit: step off it first.)
  const foes = r.monsters.filter(o => r.vis[idx(o.x, o.y)] && cheb(o, r.p) > 0);
  const occ = new Uint8Array(m.w * m.h); for (const o of foes) occ[idx(o.x, o.y)] = 1; // the monsters in view, by tile
  const inView = (x, y) => occ[idx(x, y)] === 1;
  const open = (x, y) => walkable(x, y) && seen(x, y) && !inView(x, y);
  let path; way = null;
  // One that's just slipped out of view: carry on to where it was until you can see that spot.
  // (Going back to exploring could take you to a tile where you see it again, and round and round.)
  const h0 = r.lastFoe; if (h0 && (foes.length || r.vis[idx(h0.x, h0.y)] || h0.floor !== r.floor)) r.lastFoe = null;
  if (!foes.length && r.lastFoe) path = straightPath(m.w, m.h, open, from, [[r.lastFoe.x, r.lastFoe.y]]);
  if (!foes.length && !path?.length) r.lastFoe = null;
  if (foes.length) {
    const next = foes.find(o => cheb(o, r.p) === 1);
    if (next) return [next.x - r.p.x, next.y - r.p.y];
    // Every monster in view is a goal, so none of them is in the way of another.
    path = straightPath(m.w, m.h, (x, y) => walkable(x, y) && seen(x, y), from, foes.map(o => [o.x, o.y]));
    if (path?.length) { const [x, y] = path.at(-1); r.lastFoe = { x, y, floor: r.floor }; }
  }
  // Nothing to fight, or only something you can't get to (seen across a chasm, say). The second
  // counts too: skipping the errands there and not a step later had Idle walking back and forth for ever.
  if (!path?.length) {
    // Quest errands on this floor come before exploring on, and so before the stairs:
    // hand what you've found to whoever's waiting on it (their '?'), pray at the
    // Pilgrim's shrine, and meet anyone with a quest to give. Walking into someone
    // talks to them; standing on the shrine, Enter prays.
    // A found job: meet whoever's asking (their '!'), take back what they wanted
    // (their '?'), and open a cache once you hold its key.
    const o = r.objective;
    const errand = r.onpc && (o?.got || !o?.met) && seen(r.onpc.x, r.onpc.y) ? { at: r.onpc, talk: true }
      : r.chest && (o?.hasKey || o?.key === true) && seen(r.chest.x, r.chest.y) ? { at: r.chest, step: true }
      : r.shrine && seen(r.shrine.x, r.shrine.y) ? { at: r.shrine }
      : r.npc && seen(r.npc.x, r.npc.y) ? { at: r.npc, talk: true }
      // A fishing spot, if you've got a rod: walking into the water casts.
      : r.fishSpot && G.save.upgrades?.includes('rod') && seen(r.fishSpot.x, r.fishSpot.y) ? { at: r.fishSpot, talk: true } : null;
    const n = errand?.at;
    if (errand?.talk) {
      if (cheb(n, r.p) === 1) return [n.x - r.p.x, n.y - r.p.y];
      path = straightPath(m.w, m.h, open, from, DIRS.map(([dx, dy]) => [n.x + dx, n.y + dy]).filter(([x, y]) => open(x, y)));
    } else if (errand?.step) {
      path = straightPath(m.w, m.h, open, from, [[n.x, n.y]]);
    } else if (errand) {
      if (r.p.x === n.x && r.p.y === n.y) return 'enter';
      path = straightPath(m.w, m.h, open, from, [[n.x, n.y]]);
    }
  }
  // Nothing to fight that can be reached, and no errand: explore. Loot you've
  // seen, and the edge of what you've seen (seen, walkable tiles with an unseen
  // neighbour): head for whichever is nearest.
  if (!path?.length) {
    // Never where you stand: a goal there is a path of no steps, which would read as
    // nothing left to explore.
    const here = (x, y) => x === r.p.x && y === r.p.y;
    const edge = r.items.filter(o => seen(o.x, o.y) && !here(o.x, o.y)).map(o => [o.x, o.y]);
    const sn = r.seen, w = m.w, h = m.h; // (2 is ground a Survey drew in: it's on the map, but it still wants looking at)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!sn[i]) continue;
      // An unseen neighbour first (cheap, and rarely true), then whether you can stand here.
      let fringe = sn[i] === 2;
      for (let k = 0; k < 8 && !fringe; k++) { const nx = x + DIRS[k][0], ny = y + DIRS[k][1]; fringe = nx >= 0 && ny >= 0 && nx < w && ny < h && sn[ny * w + nx] !== 1; }
      if (fringe && !here(x, y) && walkable(x, y)) edge.push([x, y]);
    }
    if (edge.length) path = straightPath(m.w, m.h, open, from, edge);
    // Explored and picked clean (or the rest is out of reach): head for the
    // stairs, or the portal home, and stop on them. Going down is your call,
    // except in Idle, which takes them itself.
    if (!path?.length) {
      const goal = r.stairs && seen(r.stairs.x, r.stairs.y) ? r.stairs : r.portal;
      if (!goal) return foes.length ? { stop: 'blocked' } : { stop: 'nothing' };
      if (r.p.x === goal.x && r.p.y === goal.y) return idle ? 'enter' : { stop: 'explored', portal: goal === r.portal };
      path = straightPath(m.w, m.h, open, from, [[goal.x, goal.y]]);
    }
  }
  if (!path?.length) return { stop: 'blocked' };
  way = path;
  return [path[0][0] - r.p.x, path[0][1] - r.p.y];
}

// One turn of Auto: { potion }, { ability, dir }, { shot }, { step } or { stop }.
// o: the settings; ids: the abilities on the Auto list (null when abilities are
// off for Auto); conds: their conditions; idle: Idle mode.
// A boss is the player's own fight the first time: until a dungeon's been cleared once, Idle goes
// as far as the boss's floor and stops. Auto (held down) still helps. This is the boss it stopped for.
// The Delve and the Showground have bosses too, but aren't dungeons you clear.
export const bossIsYours = () => { const r = G.run; return D.dungeons[r.dungeonId] && !r.arena && !(G.save.clears?.[r.dungeonId] > 0) && r.monsters.find(m => m.def.boss); };
// Why something on your bar hasn't been used yet this run, a count for each reason while there's a fight on. The end of the run gives the
// usual one (js/tally.js): it isn't on the list, there's never the mana, your conditions, or something ahead of it's always ready first.
function noteMissed(ids, conds, pick) {
  const r = G.run, foes = r.did && enemyInSight() ? r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]).length : 0; if (!foes) return;
  for (const id of G.save.bar || []) {
    if (!id || r.did.uses?.[id]) continue;
    const a = G.stats.abilities.find(x => x.id === id); if (!a || a.locked || a.shape === 'route') continue;
    const need = !(a.heal > 0 && r.hp > G.stats.maxHp - a.heal || a.guardian && r.hp >= G.stats.maxHp * D.tuning.autoGuardian);
    const why = byHand(a) ? 'hand' : !ids.includes(id) ? 'off' : !need ? 'fine' : !autoCondsOk(conds?.[id], foes) || conds?.[id]?.hits && affordable(a) && pick?.a.id !== id ? 'cond' : !affordable(a) ? 'mana' : pick && ids.indexOf(pick.a.id) < ids.indexOf(id) ? `after ${pick.a.id}` : '';
    if (why) { const m = ((r.did.missed ||= {})[id] ||= {}); m[why] = (m[why] || 0) + 1; }
  }
}
export function autoChoice(o, ids, conds, idle) {
  G.run.autoTurn = G.run.turn || 0; // whoever's with you can tell it's not you playing
  if (idle && bossIsYours()) return { stop: 'boss' };
  const yours = how => idle && G.run.delve && o.delveStop === how && handOver(G.run, how);
  if (yours('near')) return { stop: 'yours' };
  const potion = autoPotion(o);
  if (potion) return { potion };
  const pick = ids ? autoAbilityPick(ids, conds) : null, r = G.run;
  if (ids) noteMissed(ids, conds, pick);
  r.selfRun = pick && quiet(pick.a) && enemyInSight() ? (r.selfRun || 0) + 1 : 0; // see autoAbilityPick
  if (pick) return { ability: pick.a, dir: pick.dir };
  // With a bow, shoot the nearest enemy in reach instead of walking up to it.
  const shot = bowTargets()[0];
  if (shot) return { shot };
  const step = autoStep(idle);
  if (step === 'enter' && yours('land')) return { stop: 'yours' };
  if (step?.stop) return step;
  const cut = ids && Array.isArray(step) && shortcut(ids, conds || {});
  return cut ? { ability: cut.a, dir: cut.dir } : { step };
}
// Shortcut, with nobody about and mana to spare: whichever direction ends farthest along the way you were already going, if it saves a few turns.
function shortcut(ids, conds) {
  const r = G.run, st = G.stats, a = st.abilities.find(a => a.shape === 'route' && ids.includes(a.id)); let best = null;
  if (!a || a.locked || !(way?.length > 3) || r.cds[a.id] > 0 || enemyInSight() || !autoCondsOk(conds[a.id], 0)) return null;
  if (r.mana - a.mana < st.maxMana / 2) { if (r.did && !r.did.uses?.[a.id]) { const m = ((r.did.missed ||= {})[a.id] ||= {}); m.mana = (m.mana || 0) + 1; } return null; }
  for (const dir of DIRS) {
    const end = route(a, dir).at(-1), k = end ? way.findIndex(([x, y]) => x === end[0] && y === end[1]) : -1;
    if (k > 2 && !(best?.k >= k)) best = { a, dir, k };
  }
  return best;
}
