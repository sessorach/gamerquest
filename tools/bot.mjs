// Plays a dungeon with a simple bot to check difficulty, from a fresh save
// until the first clear. Usage: node tools/bot.mjs [campaigns]
// The bot always fills every class slot it has (the difficulty curve assumes a player
// does), taking classes in BUILD's order: BUILD=warrior,pyromancer, default
// warrior,mage,priest (the order they're earned). The Adventurer is always there,
// so it's ignored if listed. Slot rules apply: none for the Warren, one more per
// different dungeon cleared. NOGEAR=1 skips wearing found gear.
// DUNGEON=briarwood plays a later dungeon, after first clearing the Warren as an Adventurer.
// Talent points are spent top to bottom down the tree. TESTTALENTS=1 turns on the
// testing switch (the full pool); NOTALENTS=1 spends none.
// SET="monsters.goblin.hp=12;tuning.manaPerKill=1" tries numbers without editing data.
import fs from 'fs';
const ROOT = new URL('../', import.meta.url).pathname;
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { D, FILES } = await import(ROOT + 'js/data.js');
for (const n of FILES) D[n] = JSON.parse(fs.readFileSync(`${ROOT}data/${n}.json`));
(await import(ROOT + 'js/scale.js')).stretchDungeons();
// SET='monsters.goblin.hp=12;tuning.manaPerKill=1' overrides data for one run
for (const kv of (process.env.SET||'').split(';').filter(Boolean)) { const [path, v] = kv.split('='); const ks = path.split('.'); let o = D; for (const k of ks.slice(0,-1)) o = o[k]; o[ks.at(-1)] = JSON.parse(v); }
const g = await import(ROOT + 'js/game.js');
const { newSave } = await import(ROOT + 'js/save.js');
const { slotsFor, wear, makeItem, sellPrice } = await import(ROOT + 'js/gear.js');
const T = await import(ROOT + 'js/talents.js');
const Q = await import(ROOT + 'js/quests.js');
const { supplyOf } = await import(ROOT + 'js/buildings.js');
const { G, DIRS } = g;

function bfs(r, from, goal) { // first step toward nearest tile satisfying goal, over seen walkable tiles
  const m = r.map, idx = (x, y) => y * m.w + x, prev = new Int32Array(m.w * m.h).fill(-1), q = [idx(from.x, from.y)];
  prev[q[0]] = q[0];
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % m.w, y = (i / m.w) | 0;
    if (h > 0 && goal(x, y)) { let j = i; while (prev[j] !== q[0]) j = prev[j]; return [j % m.w - from.x, ((j / m.w) | 0) - from.y]; }
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy, j = idx(nx, ny);
      if (g.walkable(nx, ny) && r.seen[j] && prev[j] < 0 && !g.monAt(nx, ny)) { prev[j] = i; q.push(j); } }
  }
  return null;
}
// One turn of a simple, greedy player: heal when low, use the best ability
// that has a target, otherwise walk to the nearest enemy, then loot, then
// explore, then the stairs. It spends mana whenever it can, so a build that
// runs dry shows up as "starved" turns.
const SKIP = (process.env.SKIP || '').split(',').filter(Boolean); // SKIP=entangle,thornskin: abilities the bot never uses
// The bar holds 5 abilities, and a player can only use those. BAR=iron,mend,...
// picks them; otherwise the Idle list's first five learned, or the game's own default fill.
const BARSIZE = 5;
function barIds(st) {
  const known = id => st.abilities.some(a => a.id === id && !a.locked);
  const want = process.env.BAR || (IDLE && IDLE !== 'none' ? IDLE : '');
  const dflt = g.barAbilities(G.save, st).filter(Boolean).map(a => a.id);
  if (!want) return dflt;
  const pick = want.split(',').filter(known).slice(0, BARSIZE); // the chosen ones, topped up from the default fill
  for (const id of dflt) if (pick.length < BARSIZE && !pick.includes(id)) pick.push(id);
  return pick;
}
function turn() {
  const r = G.run, st = G.stats, p = r.p, bar = barIds(st), abs = st.abilities.filter(a => !a.locked && !SKIP.includes(a.id) && bar.includes(a.id));
  const ready = a => !(r.cds[a.id] > 0) && !(r.kcds[a.id] > 0) && (r.mana >= g.costOf(a) || (g.affordable(a) && r.hp > st.maxHp * 0.6)); // Blood Price only while healthy
  const want = a => { if (!ready(a)) { if (!(r.cds[a.id] > 0)) STARVED++; return false; } return true; };
  const self = (pred) => abs.find(a => a.shape === 'self' && pred(a) && ready(a));
  const low = r.hp < st.maxHp * (abs.some(a => a.cls === 'priest') ? 0.5 : 0.4); // a Priest heals a little earlier
  const vis = r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]);
  const adj = vis.filter(m => Math.abs(m.x - p.x) <= 1 && Math.abs(m.y - p.y) <= 1);
  TURNS++; if (adj.length) ADJ[Math.min(adj.length, 4)]++;
  if (low) { const h = abs.filter(a => a.heal && a.shape === 'self' && ready(a)).sort((a, b) => b.heal - a.heal)[0] || abs.find(a => a.heal && a.shape === 'self'); if (h && want(h)) return g.useAbility(h); if (r.pack.health > 0) return g.usePotion('health'); }
  if (adj.length && !r.ward) { const w = self(a => a.ward); if (w) return g.useAbility(w); }
  // The Priest's survival kit: Guardian Spirit when it's getting close, Radiance to heal when hurt.
  if (r.hp < st.maxHp * 0.5 && vis.length && !r.guardian) { const b = self(a => a.guardian); if (b) return g.useAbility(b); }
  const rad = abs.find(a => a.shape === 'nova' && a.heal && ready(a));
  if (rad && r.hp < st.maxHp * 0.7 && (r.hp < st.maxHp * 0.5 || vis.some(m => Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)) <= rad.radius))) return g.useAbility(rad);
  if (r.mana < st.maxMana * 0.4) { const b = self(a => a.manaGain); if (b) return g.useAbility(b); }
  if (adj.length && !r.brace) { const b = self(a => a.brace); if (b) return g.useAbility(b); }
  if (vis.length && !r.mshield && r.mana > st.maxMana * 0.5) { const b = self(a => a.toggle === 'mshield'); if (b) return g.useAbility(b); }
  if (adj.length && !r.blood) { const b = self(a => a.bloodlust); if (b) return g.useAbility(b); }
  // The Druid: a wolf for a fight, thorns when something's on you, roots to hold
  // what's coming (a caster roots and shoots), brush when archers have you.
  const allies = r.allies || [];
  const room = DIRS.some(([dx, dy]) => g.walkable(p.x + dx, p.y + dy) && !g.monAt(p.x + dx, p.y + dy) && !g.allyAt(p.x + dx, p.y + dy));
  if ((vis.length >= 2 || adj.length) && room) { const w = self(a => a.summon && !allies.some(x => x.from === a.id)); if (w) return g.useAbility(w); }
  // The newer classes. Paladin: the Aura for a fight, Divine Shield when it's going badly.
  if (vis.length && !r.aura) { const a = self(a => a.aura); if (a) return g.useAbility(a); }
  if (adj.length && r.hp < st.maxHp * 0.35 && !r.divine) { const d = self(a => a.divine); if (d) return g.useAbility(d); }
  // Necromancer: raise the dead up to the limit, or everything at once with two or more corpses about.
  if (vis.length) {
    const army = self(a => a.army); if (army && g.corpsesFor({ range: D.tuning.viewRadius }).length >= 2) return g.useAbility(army);
    const raise = abs.find(a => a.shape === 'corpse' && a.summon && ready(a));
    if (raise && allies.filter(x => x.from === raise.id).length < raise.summon.max && g.corpsePick(raise)) return g.useAbility(raise);
  }
  // Rogue: a Killing Spree for a crowd, a Mark on the toughest thing in sight, Shadowstep to close in.
  if (vis.length >= 2 && !r.spree) { const k = self(a => a.spree); if (k) return g.useAbility(k); }
  // (Not something across the room while another enemy is hitting you.)
  { const mk = abs.find(a => a.mark && ready(a)), big = mk && g.targetsFor(mk).filter(m => !m.mark && m.hp > 2.5 * g.avgWeapon(st) && (!adj.length || adj.includes(m))).sort((a, b) => b.hp - a.hp)[0];
    if (big) return g.useAbility(mk, big); }
  // Shadowstep the way a player would: to finish something a Backstab can kill (Cutthroat's mana), not into a crowd.
  { const ss = abs.find(a => a.shape === 'step' && ready(a)), bs = abs.find(a => a.unaware && a.shape === 'melee');
    const kill = m => m.hp <= g.avgWeapon(st) * (bs ? bs.power * bs.unaware : 1.5);
    const crowd = m => r.monsters.filter(o => o !== m && Math.max(Math.abs(o.x - m.x), Math.abs(o.y - m.y)) <= 1).length;
    const t = ss && !adj.length && r.hp > st.maxHp * 0.5 && g.targetsFor(ss).filter(m => Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)) >= 2 && kill(m) && crowd(m) <= 1)[0];
    if (t) return g.useAbility(ss, t); }
  // Ranger: traps on the way in, and a jump back out once something's close.
  if (vis.length && !adj.length && !g.trapAt(p.x, p.y)) { const t = self(a => a.trap); if (t) return g.useAbility(t); }
  if (adj.length) { const d = abs.find(a => a.shape === 'leap' && ready(a)); if (d && g.leapSpot(d)) return g.useAbility(d); }
  // Esotericist: Reprise and Perfect Recall for a fight, Clean Slate once the memory's full.
  if (vis.length && !(r.reprise > 0)) { const rp = self(a => a.reprise); if (rp) return g.useAbility(rp); }
  if (vis.length >= 2 && !r.perfect) { const pr = self(a => a.perfect); if (pr) return g.useAbility(pr); }
  if (vis.length && (r.recent || []).length >= 3) { const cs = self(a => a.forget); if (cs) return g.useAbility(cs); }
  if (adj.length && !r.thorns) { const t = self(a => a.thorns); if (t) return g.useAbility(t); }
  if (adj.length >= 2) { const wg = abs.find(a => a.shape === 'nova' && a.root && ready(a)); if (wg && adj.some(m => !m.root)) return g.useAbility(wg); }
  if (vis.some(m => m.def.range) && r.hp < st.maxHp * 0.6 && !r.growth) { const o = self(a => a.growth); if (o) return g.useAbility(o); }
  { const en = abs.find(a => a.shape === 'line' && a.root && ready(a));
    const d = m => Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)), nearest = vis.slice().sort((a, b) => d(a) - d(b))[0];
    const t = en && vis.length >= 2 && r.mana > st.maxMana * 0.4 && g.targetsFor(en).find(m => m !== nearest && !m.root && d(m) >= 2);
    if (t) return g.useAbility(en, t); }
  const near = vis.filter(m => Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)) <= 3);
  if (near.length && !near.some(m => m.weak)) { const c = abs.find(a => a.shape === 'shout' && ready(a)); if (c) return g.useAbility(c); }
  if (r.hp < st.maxHp * 0.7 && !r.regen) { const rg = self(a => a.regen); if (rg) return g.useAbility(rg); }
  if (r.mana < 3 && r.pack.mana > 0 && vis.length && abs.some(a => a.mana > 0 && a.shape !== 'self')) return g.usePotion('mana');
  if (adj.length >= 2 && !r.ground) { const c = abs.find(a => a.shape === 'ground' && ready(a)); if (c) return g.useAbility(c); }
  const fire = vis.filter(m => m.burn).reduce((t, m) => t + m.burn.dmg * m.burn.turns, 0);
  if (fire >= 10) { const w = abs.find(a => a.shape === 'wildfire' && ready(a)); if (w) return g.useAbility(w); }
  // Score each attack ability by expected damage over enemies it would hit.
  let best = null, bestScore = 0, bestReady = null, bestReadyScore = 0;
  // Keeps both the best attack and the best one there's mana for.
  const offer = (cand, sc) => { if (sc > bestScore) { best = cand; bestScore = sc; } if (ready(cand[0]) && sc > bestReadyScore) { bestReady = cand; bestReadyScore = sc; } };
  const avgDmg0 = a => !a.damage && !a.power ? a.burn.dmg * a.burn.turns : a.damage ? (a.damage[0] + a.damage[1]) / 2 + st.spellAll + (a.burn ? a.burn.dmg * a.burn.turns : 0) : g.avgWeapon(st) * (a.power || 1);
  // Recollection and Forgotten Rite build up; Litany hits once per different ability remembered;
  // the Esotericist leans toward fresh abilities (they pay mana back).
  const avgDmg = a => (avgDmg0(a) + (a.recall ? Math.min(a.recall.max, r.turn - (r.lastUse?.[a.id] ?? -999)) : 0) + (a.rite ? Math.min(a.rite.max, (r.floorUsed || []).length) : 0))
    * (a.litany != null ? Math.max(1, new Set(r.recent || []).size) + a.litany : 1) * (st.freshMind && g.isFresh(a) && a.mana > 0 ? 1.3 : 1);
  for (const a of abs) {
    if (a.shape === 'self' || a.shape === 'step' || a.shape === 'leap') continue;
    if (a.shape === 'corpse') { if (a.damage) { const c = g.corpsePick(a); if (c) offer([a], avgDmg(a) * r.monsters.filter(m => Math.max(Math.abs(m.x - c.x), Math.abs(m.y - c.y)) <= a.radius).length); } continue; }
    if (!a.damage && !a.power && !a.burn) continue; // roots and the like are used above
    if (a.shape === 'sight') { const n = vis.length; if (n) offer([a], avgDmg(a) * n); continue; }
    if (a.shape === 'nova' && !a.damage) continue;
    if (a.shape === 'nova') { const n = vis.filter(m => Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)) <= a.radius).length; if (n) offer([a], avgDmg(a) * n + (a.healPer || 0) * n * (r.hp < st.maxHp * 0.8 ? 1 : 0)); continue; }
    if (a.shape === 'around') { const n = adj.length; if (n && (n >= 2 || a.burn)) offer([a], avgDmg(a) * n); continue; }
    if (g.aimed(a)) {
      for (const t of g.targetsFor(a)) {
        let n = a.shape === 'ball' ? g.blast(a, t).hits.length : 1;
        if (a.shape === 'line' && a.burn && t.burn) n *= 0.5;
        if (n) offer([a, t], avgDmg(a) * n);
      }
      continue;
    }
    for (const d of DIRS) {
      let n = 0;
      if (a.shape === 'blink') continue;
      else if (a.shape === 'pierce') n = g.abilityPath(a, d).tiles.filter(([x, y]) => g.monAt(x, y)).length;
      else { const t = g.abilityPath(a, d).target; n = t ? 1 : 0; if (t && a.burn && t.burn) n *= 0.5;
        if (t && a.unaware && g.unaware(t)) n *= a.unaware; // Backstab on something that isn't looking
        if (t && a.execute && t.hp > t.def.hp * a.execute / 100) n = 0; }
      if (a.shape === 'charge' && adj.length) n = 0;
      if (n) offer([a, d], avgDmg(a) * n);
    }
  }
  const basic = g.avgWeapon(st);
  // The best attack overall; if it can't be afforded, count that and use the best one that can.
  if (best && (bestScore > basic * 1.1 || !adj.length)) { if (want(best[0])) return g.useAbility(best[0], best[1]); }
  if (bestReady && (bestReadyScore > basic * 1.1 || !adj.length)) return g.useAbility(bestReady[0], bestReady[1]);
  // A bow shoots the nearest enemy it can reach rather than closing in.
  if (st.range) { const t = g.bowTargets()[0]; if (t) return g.shootAt(t); }
  if (adj.length) { const t = adj.sort((a, b) => a.hp - b.hp)[0]; return g.move(t.x - p.x, t.y - p.y); }
  // A caster steps to a tile that lines up a shot rather than walking into melee.
  const ranged = abs.filter(a => ['line', 'ball', 'pierce'].includes(a.shape) && ready(a) && a.mana > 0);
  if (vis.length && ranged.length) {
    const home = r.p;
    for (const [dx, dy] of DIRS) {
      const x = home.x + dx, y = home.y + dy;
      if (!g.walkable(x, y) || g.monAt(x, y)) continue;
      r.p = { x, y };
      const lined = ranged.some(a => g.aimed(a) ? g.targetsFor(a, { x, y }).length : DIRS.some(d => g.abilityPath(a, d).target));
      r.p = home;
      if (lined) return g.move(dx, dy);
    }
  }
  if (vis.length) {
    const s = bfs(r, p, (x, y) => vis.some(m => Math.abs(m.x - x) <= 1 && Math.abs(m.y - y) <= 1));
    if (s) return g.move(...s);
    return g.wait();
  }
  if (r.portal) { if (p.x === r.portal.x && p.y === r.portal.y) return g.interact(); const s = bfs(r, p, (x, y) => x === r.portal.x && y === r.portal.y); if (s) return g.move(...s); }
  // Hand a found objective item back to whoever wanted it.
  const on = r.onpc;
  if (on && r.objective?.got && r.seen[on.y * r.map.w + on.x]) {
    if (Math.max(Math.abs(on.x - p.x), Math.abs(on.y - p.y)) <= 1) return g.move(on.x - p.x, on.y - p.y);
    const s = bfs(r, p, (x, y) => Math.max(Math.abs(on.x - x), Math.abs(on.y - y)) <= 1); if (s) return g.move(...s);
  }
  const item = r.items.find(i => r.seen[i.y * r.map.w + i.x]);
  if (item) { const s = bfs(r, p, (x, y) => r.items.some(i => i.x === x && i.y === y)); if (s) return g.move(...s); }
  const m = r.map, frontier = (x, y) => DIRS.some(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < m.w && ny < m.h && !r.seen[ny * m.w + nx]; });
  const s = bfs(r, p, frontier);
  if (s) return g.move(...s);
  if (r.stairs) { if (p.x === r.stairs.x && p.y === r.stairs.y) return g.interact(); const s2 = bfs(r, p, (x, y) => x === r.stairs.x && y === r.stairs.y); if (s2) return g.move(...s2); }
  return g.wait();
}
// IDLE=iron (the abilities on the Auto list, in order; IDLE=none for none) plays every
// run the way Idle mode does in the game, with js/auto.js: potions at POTHP (default 40)
// and POTMP / ESCAPEAT (default off), the list, a bow shot, then a step. Where Idle would
// stop (nothing it knows to do), the bot plays that turn itself and counts it.
const IDLE = process.env.IDLE, A = IDLE ? await import(ROOT + 'js/auto.js') : null;
const IDLESET = { potHp: process.env.POTHP || '40', potMp: process.env.POTMP || 'off', escapeAt: process.env.ESCAPEAT || 'off' };
const IDLECONDS = JSON.parse(process.env.IDLECONDS || '{}'); // IDLECONDS='{"mend":{"hp":50}}': Auto conditions
let IDLESTOPS = 0, IDLEREFUSED = 0, STOPWHY = {}, PLAYIDLE = !!IDLE && !process.env.IDLECMP;
// IDLECMP=3 (with IDLE): the career itself is played normally, but on arriving at each
// dungeon the same character, from the same save, tries it 3 times played normally and
// 3 times on Idle, and tries the dungeon before it 3 times on Idle (farming it).
const IDLECMP = +process.env.IDLECMP || 0, CMP = {};
function idleCompare(d, prev) {
  const snap = JSON.stringify(G.save), lens = [POT, XPR, GOLDR, GEARR, MAGICR, ELITES].map(a => a.length);
  const c = (CMP[d] ||= { active: [0, 0], idle: [0, 0], farm: [0, 0], idleFloor: {}, farmDeaths: {} });
  for (let i = 0; i < IDLECMP; i++) for (const [mode, dun] of [['active', d], ['idle', d], ['farm', prev]]) {
    if (!dun) continue;
    G.save = JSON.parse(snap); fillSlots(); prep(); PLAYIDLE = mode !== 'active';
    const res = run(dun); c[mode][0]++;
    if (res.ended === 'victory') c[mode][1]++;
    else if (mode === 'idle') c.idleFloor[res.floor] = (c.idleFloor[res.floor] || 0) + 1;
  }
  PLAYIDLE = false; G.save = JSON.parse(snap);
  [POT, XPR, GOLDR, GEARR, MAGICR, ELITES].forEach((a, i) => { a.length = lens[i]; });
}
function idleTurn() {
  const ids = IDLE === 'none' ? [] : IDLE.split(','), st = G.stats;
  const bar = barIds(st), c = A.autoChoice(IDLESET, ids.filter(id => bar.includes(id)), IDLECONDS, true);
  if (c.stop) { IDLESTOPS++; STOPWHY[c.stop] = (STOPWHY[c.stop] || 0) + 1; return turn(); }
  TURNS++;
  const ok = c.potion ? g.usePotion(c.potion) : c.ability ? g.useAbility(c.ability, c.dir) : c.shot ? g.shootAt(c.shot) : c.step === 'enter' ? g.interact() : g.move(...c.step);
  if (!ok) IDLEREFUSED++; // in the game this would be Idle trying the same thing forever
  return ok;
}
let STARVED = 0, TURNS = 0;
const ADJ = [0, 0, 0, 0, 0]; // turns in melee, by enemies adjacent (4 = 4+)
const GEAR = { dual: 0, gloves: 0 }, TP = []; // what the bot wears at its first clear
const FL = {}, POT = []; // Health and mana on arriving at each floor; health potions used per run
const SUPR = [], XPR = [], GOLDR = [], GEARR = [], MAGICR = [], ELITES = [], SELLR = []; // SELLR: what the run's gear sells for // per run: XP, gold (kills, quests, bounties), gear picked up, magic or better, elites killed
function run(dungeon) {
  const gold0 = G.save.gold, claims0 = G.save.claims?.length || 0;
  let ended = null; G.onEnd = k => ended = k;
  g.startRun(dungeon);
  let n = 0, lastFloor = -1, picked = new Set(), elites = 0;
  const startPots = G.run.pack.health;
  const cap = 900 * D.dungeons[dungeon].floors.length;
  while (!ended && n++ < cap) {
    for (const it of G.run.bag) picked.add(it);
    const before = G.run.monsters.filter(m => m.elite).length;
    if (G.run.floor !== lastFloor) { lastFloor = G.run.floor; (FL[lastFloor] ||= []).push([G.run.hp / G.stats.maxHp, G.run.mana / G.stats.maxMana]); }
    if (!(PLAYIDLE ? idleTurn() : turn())) g.wait(); // an action that was refused would otherwise be tried forever
    if (G.run && !ended) { const live = G.run.monsters.filter(m => m.elite).length; if (live < before && G.run.floor === lastFloor) elites += before - live; }
  }
  if (process.env.DEBUGRUN && ended !== 'victory') console.log('RUN', dungeon, ended || 'timeout', 'floor', G.run.floor + 1, 'turns', n, '|', G.run.log.slice(-5).map(l => l.msg).join(' / '));
  for (const it of G.run.bag) picked.add(it);
  GEARR.push(picked.size); MAGICR.push([...picked].filter(it => it.rarity !== 'normal').length); ELITES.push(elites);
  SUPR.push(ended === 'death' ? 0 : G.run.supply || 0);
  SELLR.push(ended === 'death' ? 0 : G.run.bag.reduce((t, it) => t + sellPrice(it), 0));
  POT.push(startPots + (G.run.found.health || 0) - G.run.pack.health);
  // Claims are paid at the board later; count this run's here, at their face value.
  const got = (G.save.claims || []).slice(claims0).reduce((t, c) => [t[0] + (c.reward.xp || 0), t[1] + (c.reward.gold || 0)], [0, 0]);
  XPR.push(G.run.xp + got[0]); GOLDR.push(G.save.gold - gold0 + got[1]);
  return { ended: ended || 'timeout', floor: G.run.floor + 1, turns: n, kills: G.run.kills, potionsLeft: G.run.pack.health };
}
const CAMPAIGNS = +process.argv[2] || 200;
const firstRun = { death: 0, victory: 0, timeout: 0 }, deathFloor = {}, runsToWin = [], lvls = [];
// Between runs: wear any upgrades, sell the rest, then buy health potions.
function prep() {
  for (const [id, st] of Object.entries(G.save.quests)) if (st === 'ready') g.handIn(id); // back in town: hand in finished jobs
  while (G.save.claims?.length) g.cashIn(0); // and the finished bounties and objectives at the board
  if (!process.env.NOGEAR) {
    // A caster (Mage, Pyromancer or Priest out) values harder spells: about one average spell's worth per 100%.
    // STAFF=1 makes the bot always take a staff, to compare.
    const caster = G.save.active.some(id => ['mage', 'pyromancer', 'priest', 'necromancer', 'esotericist'].includes(id));
    const score = st => st.maxHp + 0.6 * st.maxMana + 4 * st.armor + 80 * (st.crit + st.dodge) + 3 * g.avgWeapon(st) + 3 * st.spellAll
      + (caster ? 18 * st.spellPct : 0) + (process.env.STAFF && st.spellPct >= 0.2 + (G.save.active.includes('mage') ? 0.15 : 0) ? 1000 : 0)
      + (process.env.BOW && st.range ? 1000 : 0) // BOW=1: always take a bow
      // A Ranger keeps a bow, the way a player would; a Rogue never takes one (its kit and mana are up close).
      + (G.save.active.includes('ranger') && st.range ? 1000 : 0) - (G.save.active.includes('rogue') && st.range ? 1000 : 0);
    const tryOn = (it, slot) => { const equip = { ...G.save.equip }, off = wear(equip, it, slot); return { equip, off }; };
    for (const it of [...G.save.stash]) {
      G.save.stash.splice(G.save.stash.indexOf(it), 1);
      // Try each place the item can go (a weapon fits either hand); keep the best if it beats what's worn.
      const best = slotsFor(it).map(slot => { const t = tryOn(it, slot); return { ...t, sc: score(g.computeStats({ ...G.save, equip: t.equip })) }; })
        .sort((a, b) => b.sc - a.sc)[0];
      if (best.sc > score(g.computeStats(G.save))) { G.save.gold += 5 * best.off.length; G.save.equip = best.equip; }
      else G.save.gold += D.gear.rarity[it.rarity].price + 2 * it.ilvl;
    }
  }
  // Spend talent points: the first talent that can take one, top of the tree down.
  const total = T.pointsTotal(G.save, g.levelFor(G.save.totalXp));
  T.tidyTalents(G.save, total);
  if (PLAN && !process.env.NOTALENTS) {
    // TALENTS=warrior:18,mage:12,priest:3 respecs every time (as a player can in town):
    // each tree in turn gets up to its share, deepest open tier first; what's left goes
    // to the Adventurer. A tree whose class isn't slotted yet waits, and its share
    // goes to the Adventurer meanwhile.
    G.save.talents = {};
    const spendIn = (tree, cap) => { for (let more = true; more && T.spentIn(G.save, tree) < cap;) {
      more = false;
      for (const tier of [...T.tiersOf(tree)].reverse()) for (const t of tier)
        if (!more && T.canAdd(G.save, tree, t.id, total)) { T.addPoint(G.save, tree, t.id); more = true; }
    } };
    for (const [tree, cap] of PLAN) if (T.treeIds(G.save).includes(tree)) spendIn(tree, cap);
    spendIn('adventurer', Infinity);
  } else if (!process.env.NOTALENTS) for (let more = true; more;) {
    more = false;
    // CAREER goes deep: the first class's tree to its capstone, then the next; the Adventurer's last.
    // Within a tree it spends in the deepest open tier first. Otherwise top of the list down.
    const trees = process.env.CAREER ? [...T.treeIds(G.save).filter(t => t !== 'adventurer'), 'adventurer'] : T.treeIds(G.save);
    for (const tree of trees) for (const tier of (process.env.CAREER ? [...T.tiersOf(tree)].reverse() : T.tiersOf(tree))) for (const t of tier)
      if (!more && T.canAdd(G.save, tree, t.id, total)) { T.addPoint(G.save, tree, t.id); more = true; }
  }
  Q.refreshBounties(G.save, g.dungeonOpen);
  for (const b of G.save.bounties) b.taken = true; // the bot takes every job going
  // Own as many health potions as can be carried (POTS=n to try another number).
  const want = +(process.env.POTS || D.tuning.potionCap?.health || 4);
  while (G.save.gold >= 15 && G.save.potions.health < want) { G.save.gold -= 15; G.save.potions.health++; }
}
const DUNGEON = process.env.DUNGEON || 'warren';
const BUILD = [...new Set((process.env.BUILD || 'warrior,mage,priest').split(',').map(c => c.trim()).filter(c => c && c !== 'adventurer'))];
// A class is only yours once you've earned it. The quests that give them finish with
// these dungeons' first clears (near enough: the Mage's comes partway through the Briarwood).
// The later ones come from that dungeon's quest: Wren's crew (the Underways), the Marshal, the Lantern-keeper,
// the Spire climb and the Pale Pack, all counted here at the first clear.
const UNLOCK = { warren: 'warrior', briarwood: 'mage', mine: 'priest', grove: 'druid', underways: 'rogue', cinderdeep: 'pyromancer',
  bastion: 'paladin', fen: 'necromancer', spire: 'esotericist', frostfang: 'ranger' };
// EARLY=rogue,paladin: classes you have from the start, to try one in the early dungeons (and in place of the Warrior).
const EARLY = (process.env.EARLY || '').split(',').map(c => c.trim()).filter(Boolean);
// SWAP=mine:warrior>rogue (with CAREER): play the build as given up to that dungeon's first clear,
// then put the second class in the first one's slot with the same XP, as if you'd levelled it
// just as much. It compares classes at equal investment, wherever they'd really unlock.
const SWAP = process.env.SWAP ? (([at, pair]) => { const [from, to] = pair.split('>'); return { at, from, to }; })(process.env.SWAP.split(':')) : null;
const SWAPPED = [];
const unlocked = () => [...new Set([...EARLY, ...SWAPPED, ...Object.entries(UNLOCK).filter(([d]) => G.save.clears[d] > 0).map(([, c]) => c)])];
// BUILD's classes first, in its order; a slot they can't fill yet takes any other class you have.
const fillSlots = () => { const have = unlocked();
  G.save.active = [...BUILD.filter(c => have.includes(c)), ...have.filter(c => !BUILD.includes(c))].slice(0, g.slotCount(G.save)); };
// TALENTS=warrior:18,mage:12,priest:3 — a talent plan (see prep).
const PLAN = process.env.TALENTS ? process.env.TALENTS.split(',').map(x => { const [t, n] = x.split(':'); return [t.trim(), +n]; }) : null;
// CAREER=1: one character plays every dungeon in order, Warren to Hollow Gate, and
// reports each one: runs to first clear, how the first run ended, and the levels on
// arrival. A dungeon not cleared in 30 runs counts as stuck and is skipped past.
// TRIALS=1 (with CAREER): after each first clear, a class trial is tried the way a
// player would: the new class at level TRIALLVL (default 19) in a slot, with one other
// class beside it ("1 gap") or alone ("2 gaps"), in this dungeon and the ones before
// it. Reports how often each dungeon is cleared and the trial's condition met.
const TR = {}; // TR[cls][config][dungeon] = [tries, clears, conditionMet]
const TRIAL_COND = { warrior: r => !r.potionsUsed, mage: r => r.bossSpell, pyromancer: r => r.bossBurning, priest: r => !r.lowHp, druid: r => r.bossRooted,
  rogue: r => r.bossClose, paladin: r => r.bossGuarded, necromancer: r => (r.bossAllies || 0) >= 3, esotericist: r => !r.manaPotions, ranger: r => r.bossFar };
function trialsAt(cur) {
  const order = []; for (let d = Object.keys(D.dungeons).find(id => !D.dungeons[id].requires); d; d = Object.keys(D.dungeons).find(id => D.dungeons[id].requires === d)) order.push(d);
  const cands = order.slice(0, order.indexOf(cur) + 1).slice(-4), snap = JSON.stringify(G.save), lvl = +(process.env.TRIALLVL || 19);
  for (const cls of unlocked()) for (const gaps of [1, 2]) for (const d of cands) {
    G.save = JSON.parse(snap); fillSlots();
    const other = G.save.active.filter(c => c !== cls).slice(0, 1);
    G.save.xp[cls] = Math.min(G.save.xp[cls] || 0, g.xpFor(lvl));
    G.save.active = gaps === 1 ? [cls, ...other] : [cls];
    prep(); G.save.active = gaps === 1 ? [cls, ...other] : [cls];
    const res = run(d), t = (((TR[cls] ||= {})[gaps] ||= {})[d] ||= [0, 0, 0]);
    t[0]++; if (res.ended === 'victory') { t[1]++; if (TRIAL_COND[cls](G.run)) t[2]++; }
  }
  G.save = JSON.parse(snap);
}
if (process.env.CAREER) {
  const order = []; for (let d = Object.keys(D.dungeons).find(id => !D.dungeons[id].requires); d; d = Object.keys(D.dungeons).find(id => D.dungeons[id].requires === d)) order.push(d);
  const stats = Object.fromEntries(order.map(d => [d, { runs: [], first: { death: 0, victory: 0, timeout: 0 }, deathFloor: {}, lvl: [], cls: [], gold: [], sup: [], stuck: 0, pots: [], killxp: 0, claimxp: 0, questxp: 0, xp0: 0, xp1: 0 }]));
  const BUILDS = process.env.BUILDS ? process.env.BUILDS.split(';') : null;
  // PACE=1: the slower loop. Each new dungeon is tried by hand; after a failed try the
  // character farms the dungeon before it on Idle (FARM runs, default 2) and tries again.
  // Once it's cleared, the character farms it on Idle until it reaches the next
  // dungeon's lowest level, then moves on. Every run counts toward the dungeon being
  // worked on. Needs IDLE (the Auto list).
  if (process.env.PACE) {
    const FARM = +(process.env.FARM || 2), CAP = +(process.env.CAP || 80), PS = {};
    const HANDTPS = +(process.env.HANDTPS || 4), IDLETPS = +(process.env.IDLETPS || 12), TOOLKIT_AT = [], LEDGERT = [];
    // Supplies for the whole Auto/Idle set at Tobin's (workshop and board included).
    const TOOLKIT = {};
    for (const u of ['workshop', 'board'].map(id => D.quests[id === 'board' ? 'jobboard' : id]?.goal).filter(gl => gl?.supply)) TOOLKIT[u.supply] = (TOOLKIT[u.supply] || 0) + u.count;
    for (const u of Object.values(D.town.carpenter.upgrades)) if (u.group === 'adventure') for (const [k, n] of Object.entries(u.cost)) TOOLKIT[k] = (TOOLKIT[k] || 0) + n;
    // PROBE=3: from the same save, try a dungeon on Idle 3 times and count deaths, without
    // the runs counting. Done on arriving at a dungeon (Idle on a new dungeon) and on
    // leaving one (Idle in the two dungeons before it, by then out-levelled).
    const PROBE = +process.env.PROBE || 0, PR = {};
    // HARD=1: each probe of a dungeon past the Bastion is also tried with the Hard switch on
    // (labels end in H), with gold, supplies and kills per run kept for both.
    const probe = (dun, label, hard) => {
      if (!PROBE || !dun) return;
      if (process.env.HARD && !hard && D.dungeons[dun].way) probe(dun, label + 'H', true);
      const snap = JSON.stringify(G.save), lens = [POT, XPR, GOLDR, GEARR, MAGICR, ELITES].map(a => a.length);
      const pr = ((PR[dun] ||= {})[label] ||= { n: 0, dead: 0, over: [] });
      pr.over.push(g.levelFor(G.save.totalXp || 0) - D.dungeons[dun].levels[1]);
      for (let k = 0; k < PROBE; k++) { G.save = JSON.parse(snap); fillSlots(); prep();
        if (hard) { G.save.upgrades = [...new Set([...(G.save.upgrades || []), 'wardrum'])]; G.save.hard = { [dun]: true }; } else delete G.save.hard;
        PLAYIDLE = true; const res = run(dun); PLAYIDLE = false; pr.n++; if (res.ended !== 'victory') pr.dead++;
        pr.gold = (pr.gold || 0) + (G.run?.gold || 0); pr.sup = (pr.sup || 0) + (G.run?.supply || 0); pr.floor = (pr.floor || 0) + (G.run?.floor || 0) + 1; }
      G.save = JSON.parse(snap); [POT, XPR, GOLDR, GEARR, MAGICR, ELITES].forEach((a, j) => { a.length = lens[j]; });
    };
    for (let c = 0; c < CAMPAIGNS; c++) {
      G.save = newSave(); G.save.quests.warren = 'active';
      for (let i = 0; i < order.length; i++) {
        const d = order[i], next = order[i + 1], prev = order.slice(0, i).filter(x => G.save.clears[x]).at(-1);
        const ps = (PS[d] ||= { runs: [], hand: [], farmPrev: [], farmHere: [], idleDeaths: 0, idleRuns: 0, arrive: [], leave: [], stuck: 0, secs: [], toolkit: 0 });
        ps.arrive.push(g.levelFor(G.save.totalXp || 0));
        // DUMP=path/name: the character as they arrive at each dungeon, saved the way the browser saves, to replay a fight from there.
        if (process.env.DUMP) { fillSlots(); prep(); const list = barIds(g.computeStats(G.save)); fs.writeFileSync(`${process.env.DUMP}-${c + 1}-${d}.json`, JSON.stringify({ 'gamerquest-slot-1': JSON.stringify({ ...G.save, bar: list, autoAbilities: list, autoSeen: list, autoConds: IDLECONDS }) })); }
        if (d === process.env.UPTO) break;
        probe(d, 'new');
        let runs = 0, hand = 0, fp = 0, fh = 0, secs = 0;
        // Real time: turns at HANDTPS by hand (holding Auto) or IDLETPS on Idle, plus time in town between runs.
        const go = (dun, idle) => { fillSlots(); prep(); PLAYIDLE = idle; const res = run(dun); PLAYIDLE = false; runs++;
          secs += (G.run?.turn || 0) / (idle ? IDLETPS : HANDTPS) + (idle ? 8 : 45);
          if (!TOOLKIT_AT[c] && Object.entries(TOOLKIT).every(([k, n]) => (G.save.supplies?.[k] || 0) >= n)) { TOOLKIT_AT[c] = true; ps.toolkit++; }
          ps.gold = (ps.gold || 0) + GOLDR.at(-1) + SELLR.at(-1);
          // LEDGER=file: one line per run (character, dungeon worked on, dungeon run, hours so far, gold found and sold, supplies) for economy sims.
          if (process.env.LEDGER) { LEDGERT[c] = (LEDGERT[c] || 0) + (G.run?.turn || 0) / (idle ? IDLETPS : HANDTPS) + (idle ? 8 : 45);
            fs.appendFileSync(process.env.LEDGER, JSON.stringify({ c, stage: d, dun, idle, won: res.ended === 'victory', h: +(LEDGERT[c] / 3600).toFixed(3), found: GOLDR.at(-1), sold: SELLR.at(-1), sup: SUPR.at(-1), supType: supplyOf(dun), lvl: g.levelFor(G.save.totalXp || 0), xp: G.save.totalXp || 0, kxp: G.run?.xp || 0, turns: G.run?.turn || 0, floors: G.run?.floor || 0 }) + '\n'); }
          if (idle) { ps.idleRuns++; if (res.ended !== 'victory') ps.idleDeaths++; } return res; };
        while (!G.save.clears[d] && runs < CAP) {
          hand++; if (go(d, false).ended === 'victory') break;
          for (let k = 0; k < FARM && prev; k++) { fp++; go(prev, true); }
        }
        if (G.save.clears[d]) probe(d, 'clear'); else { ps.stuck++; G.save.clears[d] = 1; }
        const need = next ? D.dungeons[next].levels[0] : 0;
        while (next && g.levelFor(G.save.totalXp || 0) < need && runs < CAP) { fh++; go(d, true); }
        probe(order[i - 1], 'over1'); probe(order[i - 2], 'over2');
        ps.secs.push(secs); ps.runs.push(runs); ps.hand.push(hand); ps.farmPrev.push(fp); ps.farmHere.push(fh); ps.leave.push(g.levelFor(G.save.totalXp || 0));
        for (const [id, st] of Object.entries(G.save.quests)) if (st === 'ready') g.handIn(id);
      }
    }
    const avg = a => a.length ? (a.reduce((s, x) => s + x, 0) / a.length).toFixed(1) : '-';
    console.log(`PACE build ${BUILD.join(',')} · Idle list ${IDLE} · XP curve ${JSON.stringify(D.tuning.xpGrowth)} · ${CAMPAIGNS} characters`);
    console.log(`Auto/Idle set needs ${JSON.stringify(TOOLKIT)}; time at ${HANDTPS} turns/s by hand, ${IDLETPS} on Idle`);
    console.log('dungeon      levels  arrive leave  runs  =hand +farm before +farm here   idle deaths  stuck  hours  total  gold/hr (found+sold)');
    let tot = 0, hrs = 0;
    for (const d of order) { const p = PS[d], L = D.dungeons[d].levels; tot += +avg(p.runs); const h = +avg(p.secs) / 3600; hrs += h;
      console.log(`${d.padEnd(12)} ${(L[0] + '-' + L[1]).padEnd(7)} ${avg(p.arrive).padEnd(6)} ${avg(p.leave).padEnd(6)} ${avg(p.runs).padEnd(5)} ${avg(p.hand).padEnd(5)} ${avg(p.farmPrev).padEnd(12)} ${avg(p.farmHere).padEnd(11)} ${(p.idleRuns ? Math.round(100 * p.idleDeaths / p.idleRuns) + '%' : '-').padEnd(12)} ${String(p.stuck).padEnd(6)} ${h.toFixed(2).padEnd(6)} ${hrs.toFixed(1).padEnd(6)} ${Math.round((p.gold || 0) / Math.max(1e-9, p.secs.reduce((a, b) => a + b, 0) / 3600))}`); }
    console.log('total runs', tot.toFixed(0), '· hours', hrs.toFixed(1));
    if (PROBE) { console.log(`Idle deaths, ${PROBE} tries per character each: on a new dungeon / just cleared / one dungeon later / two later (levels over the dungeon's top level)`);
      const f = p => p ? `${Math.round(100 * p.dead / p.n)}% (${avg(p.over)})`.padEnd(14) : '-'.padEnd(14);
      for (const d of order) { const p = PR[d] || {}; console.log(`  ${d.padEnd(12)} ${f(p.new)} ${f(p.clear)} ${f(p.over1)} ${f(p.over2)}`); }
      if (process.env.HARD) { console.log('Hard vs normal on Idle (deaths, floors reached, gold and supplies per run):');
        const h = p => p ? `${(100 * p.dead / p.n).toFixed(0).padStart(3)}% dead, floor ${(p.floor / p.n).toFixed(1)}, ${(p.gold / p.n).toFixed(0)}g ${(p.sup / p.n).toFixed(1)}s` : '-';
        for (const d of order) for (const lb of ['clear', 'over1', 'over2']) { const p = PR[d] || {}; if (p[lb + 'H']) console.log(`  ${d.padEnd(12)} ${lb.padEnd(6)} normal ${h(p[lb])} | hard ${h(p[lb + 'H'])}`); } } }
    process.exit(0);
  }
  for (let c = 0; c < CAMPAIGNS; c++) {
    G.save = newSave(); G.save.quests.warren = 'active';
    if (SWAP) { SWAPPED.length = 0; const i = BUILD.indexOf(SWAP.to); if (i >= 0) BUILD[i] = SWAP.from; }
    for (const d of order) {
      if (IDLECMP) { fillSlots(); idleCompare(d, order[order.indexOf(d) - 1]); }
      const sd = stats[d]; sd.lvl.push(g.levelFor(G.save.totalXp || 0)); sd.xp0 += G.save.totalXp || 0;
      let k = 1;
      for (; k <= 30; k++) {
        fillSlots(); prep();
        if (k === 1) sd.cls.push(g.classList(G.save).map(id => g.classLevel(G.save, id)).join('/'));
        const p0 = POT.length, x0 = XPR.length, q0 = G.save.totalXp || 0, res = run(d); sd.pots.push(POT[p0]);
        sd.killxp += G.run.xp; sd.claimxp += XPR[x0] - G.run.xp;
        if (k === 1) { sd.first[res.ended]++; if (res.ended !== 'victory') sd.deathFloor[res.floor] = (sd.deathFloor[res.floor] || 0) + 1; }
        // Gold and supplies from a run that clears it: what farming this dungeon pays.
        if (res.ended === 'victory') { sd.gold.push(GOLDR.at(-1)); sd.sup.push(SUPR.at(-1)); (sd.sell ||= []).push(SELLR.at(-1)); break; }
      }
      if (k > 30) { sd.stuck++; G.save.clears[d] = 1; } else sd.runs.push(k);
      if (process.env.TRIALS) trialsAt(d);
      sd.xp1 += G.save.totalXp || 0;
      if (SWAP && d === SWAP.at) { G.save.xp[SWAP.to] = G.save.xp[SWAP.from] || 0; SWAPPED.push(SWAP.to); BUILD[BUILD.indexOf(SWAP.from)] = SWAP.to;
        // A player taking up the Ranger would get a bow: a plain one at their level, from the market.
        if (SWAP.to === 'ranger' && !G.stats?.range) { let it; do it = makeItem(g.levelFor(G.save.totalXp), 'normal', 0, 'weapon'); while (it.base !== 'bow'); it.rarity = 'normal'; G.save.equip.weapon = it; delete G.save.equip.offhand; } }
      if (d === process.env.UPTO) break; // UPTO=mine: stop the career after that dungeon
    }
  }
  const avg = a => a.length ? (a.reduce((s, x) => s + x, 0) / a.length).toFixed(2) : '-';
  if (SWAP) { const i = BUILD.indexOf(SWAP.to); if (i >= 0) BUILD[i] = SWAP.from; }
  console.log(`CAREER build ${BUILD.join(',')}${IDLE ? ` · IDLE ${IDLE} (potions under ${IDLESET.potHp}%)` : ''}${SWAP ? ` · swap ${SWAP.from} for ${SWAP.to} after ${SWAP.at}` : ''}${EARLY.length ? ' · early ' + EARLY.join(',') : ''}${PLAN ? ' · talents ' + process.env.TALENTS : ''} · ${CAMPAIGNS} characters`);
  console.log('dungeon      levels  arrive  runs   first-run wins  stuck  potions/run  class levels on arrival (sample)  first-run losses by floor');
  for (const d of order) { const sd = stats[d], L = D.dungeons[d].levels;
    console.log(`${d.padEnd(12)} ${(L[0] + '-' + L[1]).padEnd(7)} ${avg(sd.lvl).padEnd(7)} ${avg(sd.runs).padEnd(6)} ${String(Math.round(100 * sd.first.victory / CAMPAIGNS) + '%').padEnd(15)} ${String(sd.stuck).padEnd(6)} ${avg(sd.pots).padEnd(12)} ${sd.cls.slice(0, 3).join(' ').padEnd(33)} ${JSON.stringify(sd.deathFloor)}`); }
  console.log('XP earned in each dungeon up to its first clear, per character: total = kills + bounties and objectives (face value) + quests and other');
  for (const d of order) { const sd = stats[d], n = CAMPAIGNS, tot = (sd.xp1 - sd.xp0) / n;
    console.log(`  ${d.padEnd(12)} ${Math.round(tot)} = ${Math.round(sd.killxp / n)} kills + ${Math.round(sd.claimxp / n)} jobs + ${Math.round(tot - sd.killxp / n - sd.claimxp / n)} other`); }
  console.log('A clearing run pays (gold / supplies), per dungeon:', order.map(d => `${d} ${Math.round(avg(stats[d].gold))}+${Math.round(avg(stats[d].sell || []))} sold/${avg(stats[d].sup)}`).join(' · '));
  console.log('final character level', avg(Object.values(stats).at(-1).lvl), '(on arriving at the last dungeon)');
  console.log('turns an ability was wanted but mana was short:', (100 * STARVED / TURNS).toFixed(1) + '%');
  if (IDLECMP) { console.log(`On arrival, ${IDLECMP} tries each per character: played normally / on Idle (${IDLE}) / the dungeon before on Idle; Idle's losses by floor`);
    const pc = ([n, w]) => n ? (Math.round(100 * w / n) + '%').padEnd(6) : '-     ';
    for (const d of order) { const c = CMP[d]; if (c) console.log(`  ${d.padEnd(12)} ${pc(c.active)} ${pc(c.idle)} ${pc(c.farm)} ${JSON.stringify(c.idleFloor)}`); } }
  if (IDLE) console.log(`Idle: stopped on ${IDLESTOPS} turns ${JSON.stringify(STOPWHY)} (the bot played those), refused ${IDLEREFUSED} actions, of ${TURNS} turns`);
  if (process.env.TRIALS) for (const cls in TR) for (const gaps in TR[cls]) {
    console.log(`TRIAL ${cls} L${process.env.TRIALLVL || 19}, ${gaps} gap${gaps > 1 ? 's' : ''}: ` + order.filter(d => TR[cls][gaps][d]).map(d => { const [n, w, c] = TR[cls][gaps][d]; return `${d} ${Math.round(100 * w / n)}%/${Math.round(100 * c / n)}%`; }).join(' · '));
  }
  process.exit(0);
}
for (let c = 0; c < CAMPAIGNS; c++) {
  G.save = newSave();
  G.save.quests.warren = 'active'; // the Guard Captain's job, which opens the gate
  G.save.testTalents = !!process.env.TESTTALENTS;
  // START=bow (or any weapon base): begin with a plain one equipped, to compare weapons fairly.
  if (process.env.START) { let it; do it = makeItem(1, 'normal', 0, 'weapon'); while (it.base !== process.env.START); it.rarity = 'normal'; G.save.equip.weapon = it; }
  // A later dungeon is played the way a player gets there: clear each one before it first
  // (the Warren as an Adventurer, the rest with every slot filled).
  const chain = []; for (let d = D.dungeons[DUNGEON].requires; d; d = D.dungeons[d].requires) chain.unshift(d);
  for (const d of chain) for (let k = 0; k < 30 && !G.save.clears[d]; k++) { fillSlots(); prep(); run(d); }
  for (let k = 1; k <= 30; k++) {
    fillSlots(); prep();
    const res = run(DUNGEON);
    if (k === 1) { firstRun[res.ended]++; if (res.ended === 'death') deathFloor[res.floor] = (deathFloor[res.floor] || 0) + 1; }
    if (res.ended === 'victory') { const e = G.save.equip; if (e.offhand?.damage) GEAR.dual++; if (e.gloves) GEAR.gloves++; runsToWin.push(k); TP.push(T.spentAll(G.save)); lvls.push(g.classList(G.save).map(id => g.classLevel(G.save, id)).join('/')); break; }
  }
}
const avg = a => (a.reduce((s, x) => s + x, 0) / a.length).toFixed(2);
console.log('first run:', firstRun, 'death floor on first run:', deathFloor);
console.log('runs to first clear: avg', avg(runsToWin), 'dist', runsToWin.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}), 'never in 30:', CAMPAIGNS - runsToWin.length);
TP.length && console.log('talent points spent at first clear: avg', avg(TP));
console.log('at first clear: dual wielding', GEAR.dual, '· wearing gloves', GEAR.gloves);
console.log('class levels (Adventurer first) at first clear, sample:', lvls.slice(0, 12).join(' '));
for (const f in FL) console.log('floor', +f + 1, 'arrive hp%', avg(FL[f].map(x => x[0] * 100)), 'mana%', avg(FL[f].map(x => x[1] * 100)));
console.log('health potions used per run', avg(POT));
console.log('per run: XP', Math.round(avg(XPR)), '· gold', Math.round(avg(GOLDR)), '· gear picked up', avg(GEARR), '(magic+', avg(MAGICR) + ') · elites killed', avg(ELITES), '· supplies', avg(SUPR));
const melee = ADJ.reduce((a, b) => a + b);
console.log('turns in melee:', (100 * melee / TURNS).toFixed(0) + '%; of those, enemies adjacent 1/2/3/4+:', ADJ.slice(1).map(n => (100 * n / melee).toFixed(0) + '%').join(' / '));
console.log('turns an ability was wanted but mana was short:', (100 * STARVED / TURNS).toFixed(1) + '%');
