// Screens, HUD, ability bar and input.
import { D, an, loadData } from './data.js';
import { boardQuests, accept, rewardText, refreshBounties, bountyReward, bountyText, bountyTask, questDungeon, foundText, foundName, checkSupplyQuests, many } from './quests.js';
import { treeIds, tiersOf, tierOpen, tierGate, pointsTotal, spentIn, spentAll, canAdd, canRemove, addPoint, removePoint, resetTree, tidyTalents } from './talents.js';
import { G, DIRS, gainsFrom, asSpell, computeStats, levelFor, xpFor, classList, startRun, move, wait, useAbility, affordable, onceLeft, costOf, isFresh, recentAbilities, autoAbilityPick, AUTO_CONDS, usePotion, monsterAt, summonLevel, summonMore, summonSpell,
  interact, xpFalloff, fallKeeps, abilityDesc, aimed, targetsFor, bowTargets, shootAt, spareOf, sellSpares, emit, equipFromBag, unequipToBag, saveRun, resumeRun, needsDir, handIn, cashIn, cashAll, handInTo, handInLine, folkName, dungeonOpen, hardOK, modesFor, modeOn, potionCap, chooseBoon, walkable, monAt, log, slotCount, barAbilities, BAR_SIZE, padBar, freeSlot, classXp, classLevel, classXpFor, avgWeapon } from './game.js';
import { loadSave, writeSave, newSave, SLOTS, useSlot, peekSlot, deleteSlot, migrateSaves, loadSettings, writeSettings } from './save.js';

import { sfx, setVolume, unlockOnInput } from './sound.js';
import { front as factoryFront, takes, tend, collect, putIn, takeBack, inputCap, workshopState, ship, mark as factoryMark, storeText, itemName, listText, shipPrice, canHold, heldBack, nextRoad, autoKeep, keepOf, setKeep, cartShops, cartGoods, roadPart } from './factory.js';
import { markAway, tallyAway, awayLines, stuckShops } from './away.js';
import { crops, cropOf, ripe, ticksLeft, canSow, sow, harvest, emptyPot, potCount, givesText, choreOn, routeNext, valetSettings, gearRules, ruleLive, ruleNeeds, RULE_RARITIES } from './farm.js';

// Your settings (save.js), shared by every save slot.
const settings = loadSettings();
if (settings.sound !== 'off') settings.sound = 'on'; // it used to have volume levels
setVolume(settings.sound); unlockOnInput();
// While Idle plays by itself, its fights stay quiet unless you ask for them (the "While Idle" setting).
const idleQuiet = () => idling() && (autoOn || repeatNext || repeatRuns > 0) && settings.idleSound !== 'all';
globalThis.GQ_SFX = (name, delay) => { if (!idleQuiet()) sfx(name, delay); };
if (new URLSearchParams(location.search).has('unlockall')) globalThis.GQ_UNLOCK_ALL = true; // testing: everything Tobin builds counts as built
// Features Tobin builds (data/town.json, carpenter). The Menu's settings are
// shared by every save slot, so one this character hasn't got reads as off.
const can = id => hasUpgrade(G.save, id);
function opt(key) {
  const v = settings[key];
  if (key === 'auto') return !can('auto') ? 'off' : v === 'idle' && !can('idle') ? 'on' : v;
  if (key === 'arrow') return can('auto') ? v : 'off';
  if (key === 'autoAb') return can('autoab') ? v : 'off';
  if (key === 'repeat') return can('repeat') ? v : 'off';
  if (key === 'potHp' || key === 'potMp' || key === 'potSave' || key === 'escapeAt') return can('potrules') ? v : 'off';
  return v;
}
const opts = () => Object.fromEntries(Object.keys(settings).map(k => [k, opt(k)]));
let settingsOpen = false;
import { ROOMS, makeRoom, objAt, caseAt } from './rooms.js';
import { museumOpen, entries as museumEntries, progress as museumProgress, anyToDonate, donate, donateAll, bundles as museumBundles, bundleProgress } from './museum.js';
import { fishOf, hasRod, reached, wallSlots, nextMilestone, autoCast, waitFor, catchOne, mount, unmount, sellRare, rodMods, baitOf, setBait, challenge, challengeLeft, challengeText, claimChallenge, whyNotToken, buyToken } from './fishing.js';
import { tavernOpen, mealSlots, menu, activeMeals, mealOf, whyNotCook, cook, extraRuns, smokeRuns, special, specialLeft, specialMeal, whyNotSpecial, cookSpecial, sellSpecial, keeps, ORDER_MINS, orders, orderCost, orderLeft, whoName, whyNotOrder, fillOrder } from './cooking.js';
import { queueOf as settlerQueue, residentsOf, applicant, claimsOf, canAsk, askAround, admit, turnAway, askToLeave, roomFor } from './settlers.js';
import { postsOf, postDef, nameOf as postBy, moderate, canAfford as canModerate, WARDEN_MODES } from './board.js';
import { MAX_BLUEPRINTS, canDraft, saveBlueprint, deleteBlueprint, planBlueprint, useBlueprint, shortText, production, stuck } from './blueprints.js';
import { render, renderTown, view, loadSprites, anim, iconURL, playerCell, drawMinimap, startWipe, clearWipe, wiping } from './render.js';
import { delveOf, depthOf, buildLadder, whereName } from './delve.js';
import { delveHtml, delveTrack, delveEnd } from './delveui.js';
import { makeTown, townWalkable, placeAt, folkAt, buildingAt, spawnFor, nextLine, gateShut, folkMark, placeMark, takesNow, givesNow, placeBuilt, wander, lastDungeon } from './town.js';
import { available, atMax, canAfford, costText, countOf, defOf, has as hasBuilding, whyNot, wayOut, workAt, givesAt, worksItself, build as putUp, moveBuilding, takeDown, refundOf, floorsLeft, aimed as faces, dirOf, reachOf, DIR_NAMES, townEffects, supplyOf, ingredientOf, supplyName, townClassIds, townClassOf, classNeeds, canPayFor, canLearn, learnClass, fixOverlaps, runText, costFor } from './buildings.js';
import { smithIlvl, gamblePrice, gamble, enchantPrice, enchant } from './smith.js';
import { traderOpen, cart, cartPrice, cartLeft, holdCart, buyCart, crateKinds, cratePrice, cratesLeft, buyCrate, commissionPrice, commissionKinds, commissionBonuses, commission, feastPrice, feastRuns, holdFeast, statueSize, nextStatue, buyStatue, carve, hasUp, buyUpstairs } from './gold.js';
import { petsOf, speciesOf, capacity as petRoom, canFeed as petCanFeed, feed as petFeed, play as petPlay, groom as petGroom, release as petRelease, rename as petRename, petName, petColor, rareOf as petRare, messOf as petMess, muckOut as petMuck } from './pets.js';
import { byKind, itemLines, affixLine, rarityColor, rarityRank, sellPrice, slotsFor, slotFor, stashUpgrades, holdBack, forQuest, wellAbove, equipSlots, wear, handsNote, twoHanded, saveGearSet, equipGearSet, wornSet, setsWith, hasUpgrade, vaultSize, setLimit, toVault, fromVault, sortGear, SORTS, STAT_NAMES, statsOn, tidySets } from './gear.js';
import { armorCut } from './scale.js';
import { ridgeOf as rgOf, mapDef as rgMapDef, gridOf as rgGridOf, mapOpen as rgMapOpen, levelOpen as rgLevelOpen, whyShut as rgWhyShut, towerOpen as rgTowerOpen, owned as rgOwned, buyCost as rgBuyCost, buyTower as rgBuy, upCost as rgUpCost, gateOpen as rgGateOpen, gateText as rgGateText, upgrade as rgUpgrade, statsOf as rgStats, newFight as rgNewFight, limitOf as rgLimitOf, prevHeld as rgPrevHeld, mapBought as rgMapBought, canBuyMap as rgCanBuyMap, buyMap as rgBuyMap, livesOf as rgLivesOf, step as rgStep, settle as rgSettle, watchOn as rgWatchOn, watchPays as rgWatchPays, setPath as rgSetPath, towerPath as rgPath } from './ridge.js';
import { eventDef, costOf as mayorCost, gainOf as mayorGain, canPay as mayorCanPay, thingsText, opinion as mayorOpinion, mood, townMood, decide as mayorDecide, perkValue, perkText, potionPrice, queueOf, deputyPick, whyNotDeputy, hireDeputy, toggleFriend, hasAddon, whyNotAddon, buyAddon, keepGold, reserveOf, targetOf, businessThings, setDeputy, thingName as mayorThing } from './mayor.js';
import { straightPath } from './path.js';
import { tabOwed, mapShare, potHeal, nipDamage } from './kits.js';
import { free as isFree } from './kits2.js';
import { price, playing as onSong, SONGS, beastOf } from './kits3.js';
import { autoKind, byHand, autoChoice, bossIsYours, autoStep, autoList, autoPut, autoSort, autoSorted, enemyInSight } from './auto.js';
import { esc } from './html.js';
import { startAct, leaveAct, actDef, actIds, actOpen, triesOf } from './arena.js';
import { tally, tallyLines, tallyTable } from './tally.js';
import { startLesson, inLesson, handBack, ownSave, preview, keepTurn, undo, lessonsDue, lessonsOf, lessonLevel, passed } from './practical.js';
import { landing, practicalHtml, lessonCard, lessonButtons, lessonOver, starRow } from './practicalui.js';
import { showgroundHtml, firstAct, firstShort, actCard, actOver } from './arenaui.js';

const $ = id => document.getElementById(id);
let targeting = null, aimAt = null, hoverDir = null, walking = null, raf = 0, lastHp = null;

const KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
  KeyQ: [-1, -1], KeyE: [1, -1], KeyZ: [-1, 1], KeyC: [1, 1],
  Numpad8: [0, -1], Numpad2: [0, 1], Numpad4: [-1, 0], Numpad6: [1, 0],
  Numpad7: [-1, -1], Numpad9: [1, -1], Numpad1: [-1, 1], Numpad3: [1, 1],
};

// ---- town ----

// The town is a little map you walk around; each building, sign, person and
// the road out opens what it offers in a pop-up (a "place").
let menuOrder = null; // Hilde's menu, what you can afford first: sorted once a visit, so ordering never moves a button
let potArmed = ''; // which potion's 'sell all' has been pressed once
let place = null, placeNote = '', placeNoteAt = 0;

function showTown(note = '', spawn = null) {
  G.run = null; handBack();
  clearWipe(); // town brings its own fade-in
  const s = G.save;
  s.active = s.active.slice(0, slotCount(s)); // older saves may have more classes out than slots
  tidyTalents(s, pointsTotal(s, levelFor(s.totalXp)));
  delete s.smith; // the old shelf of stock, from before the smith gambled
  checkSupplyQuests(s); // a supply job can change size (Tobin's first two got smaller), so check what you carry against it
  refreshBounties(s, (s, id) => !gateShut(s) && dungeonOpen(s, id)); writeSave(s);
  G.stats = computeStats(s);
  fixOverlaps(s);
  G.town = makeTown(spawn || G.town?.p, s);
  G.town.msg = [climbOut(), note].filter(Boolean).join(' ');
  // Someone waiting to meet you (Tobin, after the Warren) says so every time you're home until you go and see them.
  const greeter = G.town.folk.find(f => f.greet && folkMark(f, s) === '!'), by = greeter && G.town.folk.find(f => f !== greeter && Math.abs(f.x - greeter.x) + Math.abs(f.y - greeter.y) === 1);
  if (greeter) G.town.msg = `${note ? note + ' ' : ''}${greeter.name} is waiting${by ? ` next to the ${by.name}` : ''}, with a job for you.`;
  // Fade in (see fadeIn in render.js), unless the device asks for less motion.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) G.town.fading = true;
  $('title').hidden = true;
  $('game').hidden = false;
  $('cv').focus();
  drawTown();
}

function drawTown() {
  $('game').classList.remove('run', 'act');
  if (G.town?.room) refreshRoom(G.town);
  const s = G.save, t = G.town, L = levelFor(s.totalXp), left = pointsTotal(s, L) - spentAll(s);
  checkSupplyQuests(s);
  newsCheck(s);
  $('hud').innerHTML = `<div class="facts"><span class="town-name">${esc(D.town.name)}</span>${s.name ? `<span>${esc(s.name)}</span>` : ''}
    <span><b class="gold">${s.gold}</b> gold</span><span>Character level ${L}</span>
    ${left > 0 ? `<span class="good">${left} talent point${left > 1 ? 's' : ''} to spend at the Training hall</span>` : ''}
    <span class="hlinks">${canBuild() && !t.room ? `<button class="menubtn ${t.build ? 'on' : ''} ${s.seen?.build ? '' : 'nudge'}" id="tobuild">${t.build ? 'Done building' : 'Build'}${touchy ? '' : ' <kbd>B</kbd>'}</button>` : ''}<button class="menubtn" id="tosettings">Menu${touchy ? '' : ' <kbd>O</kbd>'}</button><button class="link toslots" id="toslots">Save slots</button></span></div>`;
  $('bar').innerHTML = t.build ? buildBarHtml() : t.room ? `<p class="hint">${t.room === 'museum' ? 'Walk into a case to see what goes there, or to donate. Ottilie has the full list.' : 'Walk into something to use it.'} The door's at the bottom${touchy ? '' : ', or press Esc to go out'}.</p>`
    : `<p class="hint">${nextUp(G.save) ? `<b>Next:</b> ${esc(nextUp(G.save))} · ` : ''}Walk into a building to go in, or into a person to talk. The dungeons are up the road out the top of town${placeBuilt(D.town.places.find(q => q.id === 'ridge') || {}, G.save) ? ', and the Old Ridge is off the east road' : ''}.${placeBuilt(placeOf('showground'), G.save) ? ' The Showground is out west.' : ''}</p>`;
  $('bar').classList.toggle('building', !!t.build);
  $('game').classList.toggle('bmode', !!t.build);
  // Build mode: the panel sits across the top of the map at a fixed height, and the map
  // below it shows just the fields.
  t.buildTop = t.build ? $('bar').offsetHeight : 0;
  // The bar sits over the bottom of the map; keep the message above it, even when the bar wraps onto a second line.
  $('game').style.setProperty('--barup', (t.build ? 0 : Math.max(0, $('bar').offsetHeight - 50)) + 'px');
  t.buildView = t.build ? buildView() : null;
  $('prompt').hidden = true; $('track').hidden = true;
  // Until you've opened build mode once, the town reminds you it's there.
  const buildTip = canBuild() && !s.seen?.build && !t.build && !t.room ? `Press Build${touchy ? '' : ' (B)'} to put things up in the fields. For Auto and the forge, walk into Tobin's workshop, above the tavern.` : '';
  $('log').innerHTML = t.msg || buildTip || farmTip(s) ? `<div class="big">${esc(t.msg || buildTip || farmTip(s))}</div>` : '';
  t.trophies = (s.fish?.wall || []).map(x => D.fishing.catches[x.id]).filter(Boolean);
  t.gadgets = t.room ? [] : gadgetsInTown(s);
  // Quest markers: a ! over whoever or whatever has something for you.
  t.marks = [];
  for (const f of t.folk) { const m = folkMark(f, s) || (f.fisher && fishOf(s).challenge?.done ? '?' : '') || (f.curator && anyToDonate(s) ? '?' : '') || (f.name === 'Trader' && traderOpen(s) && !s.seen?.trader ? '!' : ''); if (m) t.marks.push({ x: f.x + 0.5, y: f.y, m }); }
  // Crop Plots: ! when something's ripe, + when one's empty. Farm buildings: ! goods to take, ? a workshop with nothing loaded.
  if (!t.room) for (const b of s.buildings || []) if (D.buildings.buildings[b.id]?.plot) {
    const m = b.crop ? (ripe(b) ? '!' : '') : '+';
    if (m) t.marks.push({ x: b.x + 0.5, y: b.y, m });
  }
  if (!t.room) for (const b of s.buildings || []) if (!D.buildings.buildings[b.id]?.plot) {
    const m = factoryMark(s, b);
    if (m) t.marks.push({ x: b.x + 0.5, y: b.y, m });
  }
  for (const p of t.room ? [] : D.town.places) {
    if (!placeBuilt(p, s)) continue;
    const m = placeMark(p, s) || (p.id === 'board' ? boardMark(s) : '');
    if (m) t.marks.push({ x: p.x + p.w / 2, y: p.y, m });
  }
  paint();
}

// Tobin's gadgets you own, standing in town where they do their jobs (data/farm.json 'at').
// One that's switched off is drawn faint. Gadgets sharing a spot draw once.
function gadgetsInTown(s) {
  const spots = new Map();
  if (!hasUpgrade(s, 'chorewheel')) return [];
  for (const [id, c] of Object.entries(D.farm.chores)) {
    if (!c.at || !hasUpgrade(s, id)) continue;
    const a = c.at, p = a.place && D.town.places.find(x => x.id === a.place), b = a.near && (s.buildings || []).find(x => x.id === a.near);
    const xy = a.tile ? a.tile : p ? [p.x + a.dx, p.y + a.dy] : b ? [b.x + (a.dx || 0), b.y + (a.dy || 0)] : null;
    if (!xy || (p && !placeBuilt(p, s))) continue; // no gadget by a building that isn't up yet
    const key = xy.join(','), on = choreOn(s, id), was = spots.get(key);
    spots.set(key, { x: xy[0], y: xy[1], icon: c.icon, color: c.color, dim: !(on || was && !was.dim) });
  }
  return [...spots.values()];
}

// ---- rooms you walk into (js/rooms.js): your cottage and the museum ----
const COTTAGE_PANELS = { gear: 'Your gear', bucket: 'Loot bucket', look: 'Name and look', sets: 'Gear sets', saved: 'Saved items', shelf: 'Potions and supplies', fish: 'Creel and trophies' };
globalThis.GQ_MUSEUM_READY = anyToDonate; // the ? over the museum, from town.js
const ROOM_HELLO = { home: 'Home. Your gear is on the stand by the back wall.', museum: 'The museum. It smells of polish and pond water.', market: 'The market. Walk into a shelf to buy one.', tavern: 'The Leaky Kettle. It smells of fish stew and woodsmoke.', upstairs: 'Upstairs. The catalogue by the wall has things to put in here.' };
function enterRoom(id) {
  const out = G.town; out.msg = ''; out.say = null; townWalking = null;
  G.town = makeRoom(id, G.save, out);
  G.town.msg = ROOM_HELLO[id]; sfx('doorIn');
  drawTown();
}
function leaveRoom() {
  const out = G.town.outside;
  if (!out) return;
  townWalking = null; G.town = out; out.msg = ''; out.say = null; sfx('doorOut');
  drawTown();
}
// What's in a room changes as you use it (the bucket fills, cases fill up): rebuild its contents, not where you stand.
function refreshRoom(t) {
  const n = makeRoom(t.room, G.save, t.outside);
  Object.assign(t, { objs: n.objs, cases: n.cases, labels: n.labels, block: n.block, folk: n.folk, rug: n.rug });
}
function roomMove(t, x, y) {
  const o = objAt(t, x, y), c = caseAt(t, x, y), f = folkAt(t, x, y), confirm = t.confirm;
  t.msg = ''; t.say = null; t.confirm = null;
  if (t.rows[y]?.[x] === 'D') { leaveRoom(); return; }
  const market = tab => { marketTab = tab; openPlace(D.town.places.find(p => p.id === 'market')); };
  if (f) {
    t.say = { x: f.x, y: f.y, name: f.name, text: nextLine(t, f, G.save) };
    if (f.curator) openPlace(D.town.places.find(p => p.id === 'museum'));
    if (t.room === 'tavern') openPlace(D.town.places.find(p => p.id === 'tavern'));
    if (t.room === 'market' && f.needs === 'forge') market('smith');
  } else if (o) {
    if (o.ghost) t.say = { x, y, name: o.name, text: o.ghost };
    else if (o.buy) t.say = { x, y, name: o.name, text: buyOne(o.buy) };
    else if (o.mtab) market(o.mtab);
    else if (o.says) t.say = { x, y, name: o.name, text: o.says };
    else if (o.picks) t.say = { x, y, name: o.name, text: o.picks[(t.said[o.name] = (t.said[o.name] || 0) + 1) % o.picks.length] };
    else if (o.room) { enterRoom(o.room); return; }
    else if (o.page) openPlace(D.town.places.find(p => p.id === (o.page === true ? 'museum' : o.page)) || { id: o.page, name: o.name, blurb: '' });
    else if (o.tab) {
      // Each piece of furniture opens its own panel, and no two show the same thing.
      const home = D.town.places.find(p => p.id === 'home'), only = o.tab;
      openPlace({ ...home, name: COTTAGE_PANELS[only] || o.name, blurb: '', only });
    }
  } else if (c) roomCase(t, c, confirm);
  else if (!t.block[y * t.w + x] && x >= 0 && y >= 0 && x < t.w && y < t.h) t.p = { x, y };
  drawTown();
}
// A museum case: what goes there, or donate it. Anything that costs you
// something (a rare fish, a relic, a heap of supplies) asks twice.
function roomCase(t, c, confirm) {
  const key = `${c.wing}:${c.id}`, name = c.known || c.done ? c.name : '???';
  if (c.done) { t.say = { x: c.x, y: c.y, name, text: `On display. ${c.hint}` }; return; }
  if (!c.can) { t.say = { x: c.x, y: c.y, name, text: `${c.why} ${c.hint}` }; return; }
  const costs = c.rare ? 'one from your creel' : c.wing === 'relics' ? 'the item itself, for good' : c.wing === 'curios' ? `${c.need} ${supplyName(c.id)}` : '';
  if (costs && confirm !== key) { t.confirm = key; t.say = { x: c.x, y: c.y, name, text: `This one costs ${costs}. Walk into the case again to donate it.` }; return; }
  const s = G.save, res = donate(s, c.wing, c.id, Math.max(1, levelFor(s.totalXp)));
  if (res) { donated([res]); t.say = { x: c.x, y: c.y, name: c.name, text: 'Ottilie hurries over with a label.' }; }
}
// Peg's shelves: walking into one buys one.
function buyOne(id) {
  const s = G.save, pr = potionPrice(s, id), have = s.potions[id] || 0;
  if (s.gold < pr) { sfx('error'); return `${pr} gold each, and you've got ${s.gold}. You have ${have}.`; }
  s.gold -= pr; s.potions[id] = have + 1; writeSave(s); sfx('coins');
  return have >= potionCap(id) ? `Bought one for ${pr} gold. You have ${have + 1} now, but you only carry ${potionCap(id)} into a dungeon. The rest wait at home for later runs.` : `Bought one for ${pr} gold. You have ${have + 1}, and you carry ${potionCap(id)} into a dungeon.`;
}

// Banners and a save after donating, from the museum page or a case.
function donated(res) {
  const s = G.save, W = D.museum.wings, half = res.find(x => x.half), full = res.find(x => x.full), item = res.find(x => x.item);
  if (full) banner(`The ${W[full.full].name} wing is full`, 'Ottilie is beside herself. Every run gets a little better.', '#c0b090');
  else if (half) banner(`The ${W[half.half].name} wing is half full`, 'A small bonus to every run, and more when it\'s done.', '#c0b090');
  sfx('donate');
  for (const b of res.flatMap(x => x.bundles || [])) banner(`Bundle done: ${b.name}`, `Ottilie pays ${bundleReward(b.reward)}.`, '#c0b090');
  if (item) banner('The museum is complete', `Ottilie gives you ${item.name}. It's in your stash.`, '#e0c060');
  G.stats = computeStats(s); writeSave(s);
}

// Who's in town changes when you hand in or take a quest (Tobin turns up after
// the Warren, and moves to his workshop once you take his job): redo the
// townsfolk without touching anything else.
function refolk(t) {
  const n = makeTown(t.p, G.save);
  Object.assign(t, { folk: n.folk, block: n.block });
}
// Walking around town. Bumping a place opens it; bumping a person, they talk.
// Walk into something you've built (or tap one that's walled in): open it, or empty it.
function useBuilding(t, b, x = b.x, y = b.y) {
  if (defOf(b.id).plot && !b.crop) { openPlace({ id: 'plot', name: 'Crop Plot', uid: b.uid, blurb: 'Pick something to plant. It grows a little for every dungeon floor you clear.' }); return; }
  if (defOf(b.id).plot && ripe(b)) { const id = b.crop.id, c = harvest(G.save, b); writeSave(G.save); sfx('loot'); drawTown(); openPlace({ id: 'plot', name: 'Crop Plot', uid: b.uid, blurb: `You pick the ${c.name.toLowerCase()}: ${givesText(c.gives)}. What's going in next?` }); $('modal').querySelector(`[data-sow="${id}"]:not([disabled])`)?.focus(); return; }
  if (defOf(b.id).pot && potCount(b) >= 1) { const h = emptyPot(G.save, b); writeSave(G.save); sfx('catch'); t.say = { x, y, name: 'Crab Pot', text: `You haul it up: ${[h.fish ? `${h.fish} Fish` : '', h.crab ? `${h.crab} Cave Crab${h.crab > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ')}.` }; drawTown(); return; }
  if (defOf(b.id).bin) { openPlace({ id: 'bin', name: 'Shipping Bin', uid: b.uid, blurb: 'Put in what you don\'t need. It sells at the end of the next floor of dungeon, while you\'re away.' }); return; }
  if (defOf(b.id).cart) { openPlace({ id: 'cart', name: 'Handcart', uid: b.uid, blurb: '' }); return; }
  if (defOf(b.id).converts || defOf(b.id).crate) { openPlace({ id: 'works', name: defOf(b.id).name, uid: b.uid, blurb: '' }); return; }
  const line = tend(G.save, b); if (line) { writeSave(G.save); sfx('loot'); }
  t.say = { x, y, name: defOf(b.id).name, text: line || buildingStatus(b) }; drawTown();
}
function townMove(dx, dy) {
  const t = G.town, x = t.p.x + dx, y = t.p.y + dy;
  if (t.room) { roomMove(t, x, y); return; }
  if (t.build) { buildNudge(dx, dy); return; }
  // Any step while fishing packs up the rod. Walking into the bobber's tile just stops.
  if (t.fishing?.bite && t.fishing.x === x && t.fishing.y === y) { strike(t); return; } // the float's down: strike
  if (t.fishing) { const was = t.fishing; stopFishing(t); if (was.x === x && was.y === y) { t.msg = 'You reel in and pack up the rod.'; t.say = null; drawTown(); return; } }
  if (t.refolk) { t.refolk = false; refolk(t); }
  const p = placeAt(t, x, y), f = folkAt(t, x, y), b = buildingAt(t, x, y);
  t.msg = ''; t.say = null;
  if (p && !placeBuilt(p, G.save)) { t.say = { x, y, text: lotText(p, G.save) }; drawTown(); return; }
  if (p?.id === 'guildhall') { openPlace({ ...p, id: 'guild' }); return; }
  if (p?.landmark) { const pas = landmarkLine(p.id, G.save); t.say = { x, y, name: p.name, text: p.blurb + (pas ? ` (${pas}.)` : '') }; drawTown(); return; }
  if (p && ROOMS.has(p.id)) { enterRoom(p.id); return; }
  if (p?.id === 'statue') { if (!G.save.seen?.statue) { (G.save.seen ||= {}).statue = 1; writeSave(G.save); } openPlace({ ...p, name: statueSize(G.save) ? 'Your statue' : p.name }); return; }
  if (p) { openPlace(p); return; }
  if (b) { useBuilding(t, b, x, y); return; }
  if (t.gate && t.gate.x === x && t.gate.y === y) { t.say = { x, y, text: "It's shut tight. If you want out, the Guard Captain by the market has the key." }; drawTown(); return; }
  // What townsfolk say goes over their heads until you move on. Someone with
  // a job for you gives it the first time you talk to them.
  if (f && takesNow(f, G.save)) {
    const id = takesNow(f, G.save);
    t.say = { x: f.x, y: f.y, name: f.name, text: G.save.unmet?.[id] && f.handInUnmet || f.handIns?.[id] || f.handIn || 'Good work.' };
    t.msg = handIn(id);
    refolk(t);
    const greeter = t.folk.find(g => g !== f && g.greet && folkMark(g, G.save) === '!');
    if (greeter) t.msg += ` ${greeter.name} is waiting next to the ${f.name}, with a job for you.`;
    if (D.quests[id].reward.upgrade === 'workshop') banner('New: Build', `Press Build${touchy ? '' : ' (B)'} to put up buildings in the fields. For Auto, the forge and the rest, walk into Tobin's workshop above the tavern.`, '#e0b060');
    for (const c of D.quests[id].reward.classes || []) banner(`New class: ${D.classes[c].name}`, 'Set up your classes at the training hall.', D.classes[c].color);
  }
  else if (f && givesNow(f, G.save) && !G.save.quests[givesNow(f, G.save)]) {
    const s = G.save, gid = givesNow(f, s); accept(s, gid); writeSave(s);
    t.say = { x: f.x, y: f.y, name: f.name, text: f.offers?.[gid] || f.offer };
    const took = D.quests[gid].takeGold;
    t.msg = `New quest: ${D.quests[gid].name}.${took ? ` You're ${took} gold lighter.` : ''}${t.gate && !gateShut(s) ? ' The gate on the north road is open.' : ''}`;
    if (t.gate && !gateShut(s)) { t.block[t.gate.y * t.w + t.gate.x] = 0; t.gate = null; }
    refreshBounties(s, (s, id) => !gateShut(s) && dungeonOpen(s, id)); writeSave(s);
    if (f.greet) { t.refolk = true; t.msg += ` ${f.name} will see you at his workshop, above the tavern.`; } // he goes once you step away
  }
  else if (f?.curator) { const p = D.town.places.find(x => x.id === 'museum'); t.say = { x: f.x, y: f.y, name: f.name, text: nextLine(t, f, G.save) }; openPlace(p); }
  else if (f?.fisher && hasRod(G.save)) { challenge(G.save); t.say = { x: f.x, y: f.y, name: f.name, text: fisherLine(t, f) }; openPlace({ id: 'fisher', name: 'The Fisher', blurb: 'An old man on an upturned bucket, who has been fishing this pond since before the town had a name.' }); }
  else if (f) {
    t.say = { x: f.x, y: f.y, name: f.name, text: nextLine(t, f, G.save) };
    if (f.name === 'Trader' && traderOpen(G.save)) { cart(G.save); (G.save.seen ||= {}).trader = 1; writeSave(G.save); openPlace({ id: 'trader', name: 'The Trader', blurb: 'Sabine, and everything that fits on one cart.' }); }
  }
  else if (t.rows[y]?.[x] === '~') castAt(t, x, y);
  else if (townWalkable(t, x, y)) { t.p = { x, y }; wander(t); }
  drawTown();
}

// Fishing: walk into the pond to cast. The bite and the catch come by
// themselves; with the Fisher's stool you keep casting until you move.
function castAt(t, x, y) {
  const s = G.save;
  if (!hasRod(s)) { t.msg = s.upgrades?.includes('workshop') ? "You'd need a rod to fish here. Tobin can make you one." : 'The pond looks deep and cold. The Fisher by the water seems to like it.'; return; }
  t.fishing = { x, y, bite: 0 };
  t.msg = autoCast(s) ? 'You settle onto the stool and cast. Move to stop.' : 'You cast, and now you wait.';
  fishWait(t);
}
function fishWait(t) {
  const f = t.fishing;
  f.bite = 0;
  f.timer = setTimeout(() => {
    if (G.run || G.town !== t || t.fishing !== f) return;
    f.bite = performance.now(); sfx('bite'); paint(); // the float dips: strike now for a better fish, or it comes in by itself
    f.timer = setTimeout(() => fishLand(t, f), D.fishing.strike.window * 1000);
  }, waitFor(G.save));
}
function strike(t) { const f = t.fishing; clearTimeout(f.timer); fishLand(t, f, true); }
function stopFishing(t) { clearTimeout(t.fishing?.timer); t.fishing = null; }
const withArticle = c => c.proper || /^The /.test(c.name) ? c.name : `${/^[AEIOU]/.test(c.name) ? 'an' : 'a'} ${c.name}`;
function fishLand(t, f, struck = false) {
  if (G.run || G.town !== t || t.fishing !== f) return;
  const s = G.save, r = catchOne(s, Math.max(1, levelFor(s.totalXp)), Math.random, struck), c = r.c;
  sfx('catch');
  if (c.kind === 'junk') {
    const sup = Object.entries(c.supply || {}).map(([k, n]) => `+${n} ${supplyName(k)}`).join(', ');
    t.msg = `You pull up ${withArticle(c)}. ${c.desc}${sup ? ` (${sup})` : ''}`;
  } else if (c.kind === 'rare') {
    t.msg = `${struck ? 'You strike! ' : ''}Something odd on the line! You land ${c.proper ? c.name : an(c.name)}, ${r.lb} lb. ${c.desc} It's waiting in your creel at home.`;
    banner(`Rare catch: ${c.name}`, `Sell it to the Fisher for ${c.sell} gold, or hang it on your wall.`, c.color);
  } else t.msg = `${struck ? 'You strike! ' : ''}${r.double ? `Two on one line! You catch a pair of ${c.name}, the bigger one ${r.lb} lb` : `You catch a ${r.lb} lb ${c.name}`}${r.best && fishOf(s).counts[r.id] > 1 ? ', your biggest yet' : ''}. (+${r.fish} Fish)`;
  if (r.bait !== 'worms' && !baitOf(s)[1].supply && fishOf(s).bait !== 'worms') t.msg += ` That was the last of your ${D.fishing.baits[r.bait].name}, so it's worms again.`;
  if (r.challenge) { t.msg += " That's the Fisher's challenge done. Go and tell him."; banner("Fisher's challenge done", `Walk into the Fisher for ${r.challenge.tokens} token${r.challenge.tokens > 1 ? 's' : ''} and your reward.`, '#a8c0d0'); }
  if (r.milestone) {
    const fisher = t.folk.find(x => x.fisher);
    if (fisher) t.say = { x: fisher.x, y: fisher.y, name: fisher.name, text: r.milestone.says };
    banner(r.milestone.name, r.milestone.gives, '#a8c0d0');
  }
  writeSave(s);
  if (autoCast(s)) { f.bite = 0; f.timer = setTimeout(() => { if (t.fishing === f && !G.run && G.town === t) fishWait(t); }, 1200); }
  else t.fishing = null;
  drawTown();
}
// The Fisher takes turns between his own lines and how far you are from his next gift.
function fisherLine(t, f) {
  const s = G.save, fs = fishOf(s), m = nextMilestone(s), i = t.said.fisher = (t.said.fisher || 0) + 1;
  if (i % 2 === 0) return nextLine(t, f, s);
  if (!fs.total) return 'Walk into the pond to cast. The fish come to you, eventually.';
  return m ? `That's ${fs.total} fish. Bring in ${m.fish - fs.total} more and I've got something for you.` : `${fs.total} fish. I stopped being impressed at fifty, and then you went and caught Old Gnasher's cousins.`;
}


// A moment worth a fanfare (a new class): a big line over the screen that fades out.
// Banners wait their turn, so two unlocks at once both get read.
function banner(title, sub, color) {
  (banner.q ||= []).push([title, sub, color]); nextBanner();
}
// Never over a lesson at the Practical, because you need to see the whole room. They wait till you're out.
function nextBanner() {
  if (banner.busy || !banner.q?.length) return;
  if (G.run?.arena?.lesson) { clearTimeout(banner.t); banner.t = setTimeout(nextBanner, 500); return; }
  showBanner(...banner.q.shift());
}
function showBanner(title, sub, color) {
  const b = $('banner'); banner.busy = true; banner.now = [title, sub, color];
  b.hidden = true; void b.offsetWidth; // restart the animation
  b.style.setProperty('--c', color || '#e0a83a');
  b.innerHTML = `<b>${esc(title)}</b><span>${esc(sub)}</span>`;
  b.hidden = false;
  clearTimeout(banner.t); banner.t = setTimeout(() => { b.hidden = true; banner.busy = false; banner.t = setTimeout(nextBanner, 250); }, 4300);
}
// Take down the one that's up, and show it again later.
function holdBanner(b = $('banner')) { if (!banner.busy) return; clearTimeout(banner.t); banner.q.unshift(banner.now); b.hidden = true; banner.busy = false; nextBanner(); }

// The first time each part of town opens up, say where it is and what it's for. Once per save.
// Someone at the Guild Hall with a class to teach, once you've cleared the dungeon they're waiting on.
const teaching = (s, id, after) => s.upgrades?.includes('guildhall') && (!after || s.clears?.[after] > 0) && !s.unlocked.includes(id);
const NEWS = [
  ['pilgrim', s => s.quests.pilgrim !== 'done' && G.town?.folk?.some(f => f.name === 'Pilgrim'), 'The Pilgrim', 'Someone new is in town, by your cottage. The Pilgrim ran from a shrine under Greyvein Mine, and could use your help.'],
  ['practical', s => (s.unlocked || []).some(c => lessonsDue(s, c)), 'The Practical', 'There are three short lessons in the Training hall for every class you know. Pass all three and you learn its last ability.'],
  ['board', s => placeBuilt(placeOf('board'), s), 'Job board', 'Pick up jobs by the market. They pay for things you\'d do in the dungeons anyway.'],
  ['needhall', s => s.clears?.underways > 0 && !s.upgrades?.includes('guildhall'), 'Nowhere to teach', 'There are people in town who\'d teach you a class, if there was anywhere to do it. Tobin could put up a Guild Hall.'],
  ['forge', s => placeBuilt(placeOf('forge'), s), 'The forge', 'The forge behind the market is lit again, and the smith is back. Pay him and he\'ll bring out something for whichever slot you pick.'],
  ['rod', s => s.upgrades?.includes('rod'), 'Fishing', 'Walk into the pond by the tavern to cast. The Fisher has challenges once you\'ve caught a few.'],
  ['tavern', s => placeBuilt(placeOf('tavern'), s), 'The tavern', 'Hilde cooks meals for buffs on your next runs, and pins orders on her board for gold.'],
  ['museum', s => placeBuilt(placeOf('museum'), s), 'The museum', 'Ottilie wants one of everything. Full wings and bundles pay out.'],
  ['pethouse', s => placeBuilt(placeOf('pethouse'), s), 'The pet house', 'Strays from the dungeons can follow you home now. Keep them happy for a small bonus.'],
  ['ridge', s => placeBuilt(placeOf('ridge'), s), 'The Old Ridge', 'Goblins on the ridge, off the east road. Hold it with towers for supplies, even while you\'re away.'],
  ['delve', s => placeBuilt(placeOf('delve'), s), 'The old well', 'The bottom has dropped out of the well by the pond, and it goes a long way down. See how deep your build gets.'],
  ['showground', s => placeBuilt(placeOf('showground'), s), 'The Showground', 'A travelling show has set up off the west road. Short boss fights you play by hand, for supplies and gold.'],
  ['trader', s => traderOpen(s), 'The Trader\'s cart', 'The Trader by the east road has a named item for sale, and crates of supplies. She changes the item every few trips.'],
  ['statue', s => placeBuilt(placeOf('statue'), s), 'The empty plinth', 'The council thinks you\'ve earned the plinth in the square. You\'d be paying for the statue, of course.'],
  ['chorewheel', s => s.upgrades?.includes('chorewheel'), 'The Switchboard', 'Every gadget Tobin makes is switched and set from the lever wall in your cottage.'],
  ['mayor', s => !!s.mayor, 'You\'re mayor', 'The town hall has business waiting. The notice board and settlers are yours to deal with too. Nothing there goes off while you\'re away.'],
];
// And the Guild Hall's teachers, each with a line of their own (data/buildings.json, townClasses: 'news').
const teacherNews = () => Object.entries(D.buildings.townClasses).filter(([, t]) => t.news).map(([id, t]) => [id, s => teaching(s, id, t.needs.find(n => n.clear)?.clear) && (!t.needs.some(n => n.goose) || !!s.goose), id === 'gooseherd' ? 'A goose at the Guild Hall' : 'A teacher at the Guild Hall', t.news]);
// The one thing to aim for next: the first dungeon you haven't cleared, or the road to it.
// The first thing on Tobin's list of early must-haves (data/town.json, 'firsts') that you can pay for right now.
function tobinCan(s) {
  if (!s.upgrades?.includes('workshop') || forgeNext(s)) return '';
  const C = D.town.carpenter, id = Object.keys(C.firsts).find(k => !hasUpgrade(s, k) && !(k === 'shelves' && s.stash.length < 25) && !(k === 'hoe' && !s.buildings?.length) && !(C.upgrades[k].requires && !hasUpgrade(s, C.upgrades[k].requires)) && canPayFor(s, C.upgrades[k].cost));
  return id ? C.firsts[id] : '';
}
// The forge comes straight after the Trail map, even before you can pay for it: the cheaper
// things on Tobin's list would eat the gold otherwise.
function forgeNext(s) {
  if (!s.upgrades?.includes('workshop') || !hasUpgrade(s, 'auto') || hasUpgrade(s, 'forge')) return '';
  const C = D.town.carpenter, cost = C.upgrades.forge.cost; if (canPayFor(s, cost)) return C.firsts.forge;
  const short = Object.entries(cost).filter(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) < n).map(([k, n]) => `${n} ${k === 'gold' ? 'gold' : supplyName(k)} (you have ${k === 'gold' ? s.gold : s.supplies?.[k] || 0})`);
  return `save up for the forge, so the smith can make you gear. Tobin needs ${short.join(' and ')}.`;
}
// Better gear left at home: what the gear stand marks with a ▲. The Next: line and the dungeon list only bring up what's well above what you've got on.
const BETTER = '<span class="better" title="Better than what you\'ve got on">▲</span>', BETTER_NOTE = ' <span class="good">▲</span> is better than what you\'ve got on.';
const upgrades = s => stashUpgrades(s, gainsFrom(s)), betterAtHome = s => upgrades(s).filter(it => wellAbove(s, it));
const gearAtHome = s => { const n = betterAtHome(s).length; return n ? `equip the better gear in your cottage (${n} piece${n > 1 ? 's' : ''}, at the gear stand).` : ''; };
// A slot that's empty or far behind what the smith makes, with the gold to do something about it. Uniques are left alone: people keep those on purpose.
const OLD_GEAR = 15;
function oldGear(s) {
  if (!hasUpgrade(s, 'forge') || s.gold < gamblePrice(s) * 5) return '';
  const top = smithIlvl(s), slot = equipSlots().filter(k => !(k === 'offhand' && twoHanded(s.equip.weapon)) && s.equip[k]?.rarity !== 'unique' && top - (s.equip[k]?.ilvl || 0) >= OLD_GEAR)
    .sort((a, b) => (s.equip[a]?.ilvl || 0) - (s.equip[b]?.ilvl || 0))[0];
  if (!slot) return '';
  const it = s.equip[slot];
  return `${it ? `your ${it.name} is only item level ${it.ilvl}` : `your ${SLOT_NAMES[slot]} slot is empty`}. The smith makes level ${top} gear for ${big(gamblePrice(s))} gold a try${s.gold >= commissionPrice(s) ? `, or ${big(commissionPrice(s))} for a rare with a bonus you pick` : ''}.`;
}
// A class slot opens with each of the first three dungeons you clear; say so while one's empty and a class could fill it.
const emptySlot = s => { const c = s.active.length < slotCount(s) && s.unlocked.find(k => !s.active.includes(k)); return c ? `you have an empty class slot. Put the ${D.classes[c].name} in it at the training hall.` : ''; };
// A class with nothing on a full bar isn't doing much, and it's easy to miss.
const offBar = s => { const c = s.active.find(id => leftOff(id)); return c ? `nothing of the ${D.classes[c].name}'s is on your ability bar, because it was full. You can swap ${leftOff(c).name} in at the training hall.` : ''; };
const slotNote = s => { const t = s.active.length || slotCount(s) < 2 ? emptySlot(s) || offBar(s) : "you've got no classes on. Pick some at the training hall."; return t ? `<p class="note small">${esc(t.replace(/^./, c => c.toUpperCase()))}</p>` : ''; };
// Nothing built in the fields yet, though you could: name something worth starting with.
const firstBuild = s => { if (!canBuild() || !hasUpgrade(s, 'auto') || tobinCan(s) || s.buildings?.length) return ''; const id = ['sawmill', 'garden'].find(k => available(s).some(([b]) => b === k) && canAfford(s, k) && (k !== 'garden' || s.potions.health < 20));
  return id ? `you can afford ${an(D.buildings.buildings[id].name)} for your fields, ${id === 'sawmill' ? 'and Tobin will want its Planks later' : 'and it grows Health Potions while you\'re out'}. Press Build.` : ''; };
// A ridge map open with no towers to put on it.
const firstTower = s => s.ridge?.bought && !s.ridge.towers.length && Object.keys(D.ridge.towers).some(t => canPayFor(s, D.ridge.towers[t].cost)) ? 'the Old Ridge is open and you can afford a tower. It\'s off the east road.' : '';
// Someone in town with a quest you haven't taken: it's easy to miss a new face by a new building.
const folkJob = s => { const f = (G.town?.folk || []).find(f => f.gives && folkMark(f, s) === '!'); if (!f) return '';
  const by = f.needs && D.town.carpenter.upgrades[f.needs]?.name.toLowerCase();
  return `${/^(Guard|Hooded|Grove|Wandering|Pilgrim)/.test(f.name) ? 'the ' : ''}${f.name} has a job for you in town${by ? `, by the ${by}` : ''}.`; };
// Finished jobs pile up over a long Idle, and the board's '?' looks the same for one as for thirty.
const jobPile = s => { if (!hasUpgrade(s, 'board')) return ''; const n = boardReady(s).length + (s.claims || []).length; return n >= PILE ? `hand in your ${n} finished jobs at the job board.` : ''; };
// Past the most your stash holds, Peg buys the cheapest pieces. That's only said at the end of a run, so on a long Idle nobody sees it.
const stashFull = s => s.stash.length >= D.tuning.stashMax ? `your stash is full (${D.tuning.stashMax} pieces), so Peg buys the cheapest ones whenever you bring more home. ${hasUpgrade(s, 'shelves') ? 'Tip some out with the loot bucket in your cottage.' : 'Sell some at your cottage.'}` : '';
// Once the Grove's Heartwood is in reach, the bell is what saves you setting out by hand every time.
function bellNext(s) {
  const u = D.town.carpenter.upgrades.repeat; if (!hasUpgrade(s, 'idle') || hasUpgrade(s, 'repeat') || !(s.clears?.[D.buildings.supplies.heartwood.dungeon] > 0)) return '';
  const what = 'so Idle goes straight back in after every clear'; if (canPayFor(s, u.cost)) return `get a Signal bell from Tobin's workshop, ${what} (Adventuring tab).`;
  const short = Object.entries(u.cost).map(([k, n]) => [k, n - (k === 'gold' ? s.gold : s.supplies?.[k] || 0)]).filter(([, n]) => n > 0).map(([k, n]) => `${big(n)} more ${k === 'gold' ? 'gold' : supplyName(k)}`);
  return `save up for Tobin's Signal bell, ${what}. It takes ${andList(short)}.`;
}
// The newest dungeon's act at the Showground, until you've had a go at it or cleared the next one.
function newAct(s) {
  const id = placeBuilt(placeOf('showground'), s) && actIds().filter(k => actOpen(s, k)).at(-1);
  return id && !triesOf(s, id) ? `there's a new act at the Showground, off the west road: ${actDef(id).name}.` : '';
}
// Town business waits as long as you like, so on Idle it's easy never to look.
const townPile = s => { const n = queueOf(s).length; return n >= PILE ? `the town hall has ${n} pieces of town business waiting for you.` : ''; };
// Once you can Idle, the next few of Tobin's jobs all want Planks, and a Sawmill takes a while to get going. A workshop with nothing in it is easy to miss as well.
function sawNext(s) {
  if (!hasUpgrade(s, 'idle') || hasUpgrade(s, 'repeat') || !available(s).some(([b]) => b === 'sawmill')) return '';
  const saw = (s.buildings || []).filter(b => b.id === 'sawmill'), c = D.buildings.buildings.sawmill, inp = c.converts.in.timber;
  if (!saw.length) return canAfford(s, 'sawmill') ? 'you can afford a Sawmill for your fields, and Tobin\'s next few jobs all want its Planks. Press Build.' : `save up for a Sawmill (${c.cost.timber} Timber and ${c.cost.ore} Ore). Tobin's next few jobs all want its Planks.`;
  return (s.supplies.timber || 0) >= inp && !(s.supplies.planks >= D.town.carpenter.upgrades.repeat.cost.planks) && saw.every(b => (b.in?.timber || 0) < inp && !(b.out?.planks > 0)) ? 'your Sawmill\'s empty. Walk up to it in the fields and put some Timber in.' : '';
}
// What stands between you and the next road, one thing at a time: the workshops its goods
// come from, then a Handcart so they keep going on a long Idle, then the dungeon supplies.
// Eight fresh games in a row sat at the Siege ladders for hours with an empty Sawmill and nothing saying why.
const shopFor = g => Object.keys(D.buildings.buildings).find(id => D.buildings.buildings[id].converts?.out?.[g]);
function roadNeeds(s, cost) {
  const have = k => (s.supplies?.[k] || 0) + (s.buildings || []).reduce((a, b) => a + (b.in?.[k] || 0) + (b.out?.[k] || 0) + (b.held?.[k] || 0), 0);
  const left = {}, raw = {}, shops = [];
  const take = (k, n) => {
    left[k] ??= have(k); const used = Math.min(left[k], n); left[k] -= used; n -= used; if (n <= 0) return;
    const id = shopFor(k); if (!id) { raw[k] = (raw[k] || 0) + n; return; }
    const c = D.buildings.buildings[id].converts, times = Math.ceil(n / c.out[k]);
    for (const [i, m] of Object.entries(c.in)) take(i, m * times);
    if (!shops.includes(id)) shops.push(id); // what feeds it is already in the list
  };
  for (const [k, n] of Object.entries(cost)) if (k !== 'gold') take(k, n);
  return { raw, shops };
}
function roadStep(s, up) {
  const { raw, shops } = roadNeeds(s, up.cost), B = D.buildings.buildings, built = id => (s.buildings || []).some(b => b.id === id), open = id => available(s).some(([b]) => b === id);
  const missing = shops.find(id => !built(id) && open(id));
  if (missing) { const c = Object.entries(B[missing].cost).filter(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) < n).map(([k, n]) => `${n} ${k === 'gold' ? 'gold' : supplyName(k)}`);
    const makes = supplyName(Object.keys(B[missing].converts.out)[0]);
    return canAfford(s, missing) ? `You need a ${B[missing].name} to make ${makes}, and you can afford one. Press Build.` : `You need a ${B[missing].name} to make ${makes}, and that takes ${andList(c)}.`; }
  if (shops.length && !hasUpgrade(s, 'hoe')) return 'Your workshops run dry on a long Idle. Farm tools from Tobin let you build what keeps them loaded.';
  if (shops.length && !built('handcart') && open('handcart')) return `Your workshops run dry on a long Idle. A Handcart next to them loads them from your supplies${canAfford(s, 'handcart') ? ', and you can afford one' : `. Save ${andList(Object.entries(B.handcart.cost).filter(([k]) => k !== 'gold').map(([k, n]) => `${n} ${supplyName(k)}`))} for it`}.`;
  const full = (s.buildings || []).find(b => shops.includes(b.id) && workshopState(s, b).state === 'full');
  if (full) { const n = B[full.id].name; return `Your ${n}'s full, so it's stopped. ${built('storehouse') ? 'Empty it, or point it at a Storehouse.' : 'Empty it, or build a Storehouse for it to face and it empties itself.'}`; }
  const short = Object.entries(raw).filter(([k]) => D.buildings.supplies[k]?.dungeon).sort((a, b) => b[1] - a[1])[0];
  if (short) { const n = D.dungeons[D.buildings.supplies[short[0]].dungeon].name; return `It'll take about ${big(short[1])} more ${supplyName(short[0])}, from ${n.replace(/^The /, 'the ')}.`; }
  const grown = Object.entries(raw)[0]; // Herbs, Fish and so on: not from a dungeon
  const pots = (s.buildings || []).filter(b => B[b.id].pot);
  if (grown?.[0] === 'fish' && pots.some(b => potCount(b) >= D.farm.pot.cap)) return `Your Crab Pots are full, so they've stopped catching. Walk into them to empty them${open('hopper') ? ', or a Hopper can do it for you' : ''}.`;
  if (grown) return `It'll take about ${big(grown[1])} more ${supplyName(grown[0])}, from ${D.buildings.supplies[grown[0]].from}.`;
  if (shops.length) return `Your ${andList(shops.map(id => B[id].name))} ${shops.length > 1 ? 'have' : 'has'} what's needed. Clear some floors and it'll get made.`;
  return '';
}
const roadGoal = s => { const id = Object.keys(D.dungeons).find(k => !(s.clears?.[k] > 0)), d = D.dungeons[id]; return d?.way && s.clears?.[d.requires] > 0 && !hasUpgrade(s, d.way) ? D.town.carpenter.upgrades[d.way] : null; };
// Once it's a road you're waiting on, that's always one of the two: a long Idle leaves enough odd jobs to push it off the end.
// The other's a new act if there is one, since a long bill is when you most want something else to do. Otherwise an act only gets a spare place.
const nextUp = s => { const l = nextList(s), act = newAct(s); return (!gateShut(s) && roadGoal(s) ? [act || l.length > 1 && l[0], l.at(-1)] : [...l, act].slice(0, 2)).filter(Boolean).join(' Then '); };
const nextList = s => [!gateShut(s) && emptySlot(s), !gateShut(s) && !emptySlot(s) && offBar(s), !gateShut(s) && folkJob(s), !gateShut(s) && stashFull(s), bellNext(s), !gateShut(s) && jobPile(s), !gateShut(s) && townPile(s), forgeNext(s), !gateShut(s) && gearAtHome(s), tobinCan(s), sawNext(s) || firstBuild(s), firstTower(s), !gateShut(s) && !gearAtHome(s) && oldGear(s), nextGoal(s)].filter(Boolean);
function nextGoal(s) {
  if (gateShut(s)) return 'the Guard Captain by the market has your first job.';
  const id = Object.keys(D.dungeons).find(k => !(s.clears?.[k] > 0)); if (!id) return afterAll(s);
  const d = D.dungeons[id];
  if (d.requires && !(s.clears?.[d.requires] > 0)) return '';
  if (d.way && !s.upgrades?.includes(d.way)) { const u = D.town.carpenter.upgrades[d.way]; return `${u.name} from Tobin (under ${D.town.carpenter.groups[u.group]}) opens the way to ${d.name.replace(/^The /, 'the ')}. ${roadStep(s, u)}`.trim(); }
  // The road after it can cost a lot of gold, so say so while there's time to save up.
  const nd = Object.values(D.dungeons).find(x => x.requires === id && x.way && !hasUpgrade(s, x.way)), up = nd && D.town.carpenter.upgrades[nd.way], need = up?.cost.gold || 0;
  return `clear ${d.name} (level ${d.levels[0]}+).${need > s.gold ? ` Save some gold too: the ${up.name} after it cost${/s$/.test(up.name) ? '' : 's'} ${big(need)}.` : ''}`;
}
const big = n => n.toLocaleString('en-US');
// Every dungeon cleared: there's a last talent for each class (your active ones first), then Hard mode.
function afterAll(s) {
  const U = D.town.carpenter.upgrades, tab = u => D.town.carpenter.groups[u.group], act = s.active || [];
  const caps = Object.entries(D.quests).filter(([id, q]) => q.reward?.capstone && s.quests?.[id] !== 'done' && s.unlocked?.includes(q.reward.capstone) && U[q.needsUpgrade]);
  const [id, q] = caps.sort(([, a], [, b]) => act.includes(b.reward.capstone) - act.includes(a.reward.capstone) || (s.xp?.[b.reward.capstone] || 0) - (s.xp?.[a.reward.capstone] || 0))[0] || [];
  if (q && s.quests?.[id] !== 'active') { const cls = D.classes[q.reward.capstone].name, lot = q.needsUpgrade.replace(/3$/, ''), next = [lot, lot + '2', lot + '3'].find(k => U[k] && !hasUpgrade(s, k));
    return next ? `the ${cls}'s last talent. It starts with the ${U[next].name} from Tobin (under ${tab(U[next])}).` : `the ${cls}'s last talent. Someone in town has the quest for it.`; }
  if (q) return `${q.text.replace(/^./, c => c.toLowerCase())}`;
  return U.wardrum && !hasUpgrade(s, 'wardrum') ? `the ${U.wardrum.name} from Tobin (under ${tab(U.wardrum)}) makes the late dungeons harder, for more supplies.` : `see how deep you can get down the old well.${s.delve?.best ? ` Your best is floor ${s.delve.best}.` : ''}`;
}
const placeOf = id => D.town.places.find(p => p.id === id) || {};
function newsCheck(s) {
  const seen = (s.seen ||= {}), fresh = [...NEWS, ...teacherNews()].filter(([id, on]) => !seen['news_' + id] && on(s));
  // A save that already had these before this pointer existed skips them quietly.
  if (!seen.newsInit) { seen.newsInit = 1; for (const [id] of fresh) seen['news_' + id] = 1; return; }
  for (const [id, , title, sub] of fresh) { seen['news_' + id] = 1; banner('New: ' + title, sub); }
}

// A save that didn't go through (the browser's storage is full, say): say so, once a minute at most.
globalThis.GQ_SAVE_FAILED = () => {
  if (Date.now() - (GQ_SAVE_FAILED.at || 0) < 60000) return;
  GQ_SAVE_FAILED.at = Date.now();
  banner("Your game didn't save", "The browser's storage for this page is full. Selling old gear from your stash frees some up.", '#e05050');
};

function openPlace(p) {
  place = p; placeNote = ''; potArmed = ''; menuOrder = null; sellArmed = false; kept = p.only === 'bucket' ? holdBack(G.save, gainsFrom(G.save)) : []; sellOut = new Set(kept.map(i => i.uid)); homeFilter = 'all'; homeStat = ''; boardSlots = null;
  if (Object.values(G.save.equip).some(it => it && it.uid === G.save.smithLast)) G.save.smithLast = null; // you've got it on, so there's nothing on his counter
  if (p.id === 'help' && !G.save.readHelp) { G.save.readHelp = true; writeSave(G.save); }
  renderPlace();
  if (p.id === 'ridge' && rgFight?.f && !rgFight.f.done) ridgeRun(); // you walked off in the middle of a raid
}

function closePlace() { ridgeStop(); place = null; $('modal').hidden = true; $('modal').className = ''; drawTown(); $('cv').focus(); }

function renderPlace() {
  const p = place, body = {
    home: homeHtml,
    market: marketHtml, board: questsHtml, help: helpHtml, dungeons: dungeonsHtml,
    hall: hallHtml, guild: guildHtml, carpenter: carpenterHtml, tavern: tavernHtml, fisher: fisherHtml, museum: museumHtml, townhall: townhallHtml, notices: noticesHtml, ridge: ridgeHtml, showground: () => showgroundHtml(G.save, actPick[showTab] ||= (showTab === 'short' ? firstShort : firstAct)(G.save), showTab === 'short'), delve: () => delveHtml(G.save, delveTab, slotNote(G.save), opt('repeat') === 'on'), pethouse: petHouseHtml, trader: traderHtml, statue: statueHtml, upstairs: upstairsHtml, plot: plotHtml, chores: choresHtml, works: worksHtml, bin: binHtml, cart: cartHtml,
  }[p.id];
  const scroll = $('modal').firstElementChild?.scrollTop || 0;
  $('modal').className = PAGES.has(p.id) && !p.only ? 'page' : '';
  $('modal').innerHTML = `<div class="card place ${p.id}">
    <div class="place-head"><h2>${esc(p.name)}${placeCount(p)}</h2>${p.id === 'hall' ? hallFacts() : ''}<span class="purse"><b>${G.save.gold}</b> gold</span><button id="closeplace">Leave <kbd>Esc</kbd></button></div>
    ${p.blurb ? `<p class="muted">${esc(p.blurb)}</p>` : ''}
    ${body()}
    ${placeNote && Date.now() - placeNoteAt < 7000 ? `<div class="note toast" style="animation-delay:-${Date.now() - placeNoteAt}ms">${placeNote}</div>` : ''}</div>`;
  $('modal').hidden = false;
  if (scroll) $('modal').firstElementChild.scrollTop = scroll; // a click inside the page doesn't jump it back to the top
}

// After something changes in a place: redraw it, and the town's gold behind it.
function refresh(note) {
  if (note !== undefined) { placeNote = note; placeNoteAt = Date.now(); }
  showTip(null); // the button it pointed at is about to be redrawn
  G.stats = computeStats(G.save);
  if (place) renderPlace();
  drawTown();
}

// The road out: every dungeon, in order. Ones you haven't opened yet say what opens them.
// Each open one says how it sits against your level: monsters above you hit harder,
// ones below you are softer, and a few levels past a dungeon's top ('idleSafe') it's safe to idle.
function levelTag(d) {
  const L = levelFor(G.save.totalXp || 0), [lo, hi] = d.levels;
  // Out-levelled: kills pay less (tuning.xpGrowth), worked out at the deepest floor.
  const cut = xpFalloff(hi, L), xpNote = cut < 0.95 ? `, kills pay ${cut < 0.1 ? 'under 10' : Math.round(cut * 100)}% XP` : '';
  return (L >= hi + (D.tuning.idleSafe ?? 5) ? '<span class="good">well under you</span>' : L >= lo ? 'your level' : `<span class="bad">above you: you're ${lo - L} level${lo - L === 1 ? '' : 's'} under it</span>`) + xpNote;
}
function dungeonsHtml() {
  const s = G.save, ids = Object.keys(D.dungeons);
  // Jobs you've taken that send you to a dungeon: quests, and bounties you haven't finished.
  const jobs = id => Object.entries(s.quests || {}).filter(([q, v]) => v === 'active' && D.quests[q] && questDungeon(D.quests[q]) === id).length
    + (s.bounties || []).filter(b => b.taken && b.dungeon === id && !(b.progress >= b.count)).length;
  const card = id => {
    const d = D.dungeons[id], open = dungeonOpen(s, id), n = s.clears[id], j = open ? jobs(id) : 0, next = open && !n;
    // The next one along says what it's like while you're still saving for the way there, so you can plan a build for it.
    const saving = !open && s.clears[d.requires];
    const sup = supplyOf(id), have = G.save.supplies?.[sup] || 0;
    const ing = tavernOpen(s) && ingredientOf(id), ihave = s.supplies?.[ing] || 0;
    const supLine = (sup ? ` · drops <span style="color:${esc(D.buildings.supplies[sup].color)}">${esc(supplyName(sup))}</span>${have ? ` (you have ${have})` : ''}` : '')
      + (ing ? `, and <span style="color:${esc(D.buildings.supplies[ing].color)}">${esc(supplyName(ing))}</span> for the tavern${ihave ? ` (you have ${ihave})` : ''}` : '');
    const facts = `Levels ${d.levels[0]}-${d.levels[1]}${open ? `, ${levelTag(d)}` : ''} · ${d.floors.length} floors${n ? ` · cleared ${n}×` : open ? ' · not cleared yet' : ''}${supLine}`;
    const hardOn = open && hardOK(s, id) && s.hard?.[id], CH = D.museum.challenges, modes = open ? modesFor(s, id) : [];
    const on = modes.filter(k => modeOn(s, id, k)), won = k => (s.feats || []).includes(`${k}:${id}`);
    const tags = [...on.map(k => `<span class="tag" style="color:${esc(CH[k].color)};border-color:${esc(CH[k].color)}66">${esc(CH[k].name)}</span>`), next && '<span class="tag new">Next</span>', j && `<span class="tag">${j} job${j > 1 ? 's' : ''} here</span>`].filter(Boolean).join('');
    return `<div class="dungeon ${open ? '' : 'locked'} ${saving ? 'saving' : ''} ${next ? 'ready' : ''}"><div class="row"><b class="grow">${esc(d.name)}${tags}</b>
        ${open ? `<button data-enter="${esc(id)}">Set out</button>` : `<span class="muted small">${!s.clears[d.requires] ? `Clear ${esc(D.dungeons[d.requires].name)} first` : `Tobin needs to build the ${esc(D.town.carpenter.upgrades[d.way].name.replace(/^./, c => c.toLowerCase()))}`}</span>`}</div>
      <p class="muted small">${facts}</p>${modes.length ? `<p class="small modes">Challenges: ${modes.map(k => `<label class="hardsw" title="${esc(CH[k].desc)}"><input type="checkbox" data-mode="${esc(id)}|${k}" ${modeOn(s, id, k) ? 'checked' : ''}> ${esc(CH[k].name)}${won(k) ? ' <span class="good" title="Trophy won">✓</span>' : ''}</label>`).join('')}</p>` : ''}${on.filter(k => k !== 'hard').length ? `<p class="small bad">${on.filter(k => k !== 'hard').map(k => `${esc(CH[k].name)}: ${esc(CH[k].desc)}`).join(' ')}</p>` : ''}${hardOn ? `<p class="small bad">Hard: monsters are as tough as level ${Math.min(D.tuning.hard.cap, levelFor(s.totalXp) + D.tuning.hard.above)} ones on every floor. They keep their own level, XP and loot, and carry half again the supplies and a quarter more gold.</p>` : ''}${open || saving ? `<p class="small">${esc(d.blurb)}</p>${d.trouble ? `<p class="small trouble">${esc(d.trouble)}</p>` : ''}` : ''}</div>`;
  };
  const open = ids.filter(id => dungeonOpen(s, id)), shut = ids.filter(id => !dungeonOpen(s, id));
  const spare = betterAtHome(s).slice(0, 3).map(it => `<span style="color:${esc(rarityColor(it))}">${esc(it.name)}</span> (level ${it.ilvl})`);
  const gear = spare.length ? `<p class="note small">There's better gear in your cottage than what you've got on: ${spare.join(', ')}.</p>` : '';
  return slotNote(s) + gear + open.map(card).join('') + (shut.length ? `<div class="qsep"><span>Later</span></div>${shut.map(card).join('')}` : '');
}

// The market in two tabs: the potion stall, and the smith out back (once the forge is lit).
let marketTab = 'shop';
function marketHtml() {
  const tabs = [['shop', 'Potions and scrolls'], ['smith', can('forge') ? 'The smith' : 'The forge']];
  return `<div class="chips tabs">${tabs.map(([id, name]) => `<button class="chip ${marketTab === id ? 'on' : ''}" data-mktab="${id}">${esc(name)}</button>`).join('')}</div>
    <div class="tabbody" ${marketTab === 'shop' ? '' : 'hidden'}>${shopHtml()}</div><div class="tabbody" ${marketTab === 'smith' ? '' : 'hidden'}>${smithHtml()}</div>`;
}
function shopHtml() {
  const s = G.save, cons = D.items.consumables;
  return `${Object.entries(cons).map(([id, c]) => `
    <div class="row"><span class="dot" style="background:${esc(c.color)}"></span>
      <span class="grow">${esc(c.name)} <span class="muted">· you have ${s.potions[id] || 0}, carry ${potionCap(id)}</span></span>
      <span class="potbtns">${c.sell ? `<button data-sellpot="${esc(id)}" ${spareOf(s, id) ? '' : 'disabled'} title="Sells one you don't have room to carry">Sell one · ${c.sell}g</button>
      <button data-sellpot="${esc(id)}" data-all="1" ${spareOf(s, id) ? '' : 'disabled'} title="Sells all but the ${potionCap(id)} you carry">${potArmed === id ? 'Sure? Sell' : 'Sell'} all ${spareOf(s, id)} spare · ${spareOf(s, id) * c.sell}g</button>` : ''}
      <button data-buy="${esc(id)}" ${s.gold < potionPrice(s, id) ? 'disabled' : ''}>Buy · ${potionPrice(s, id)}g</button></span></div>`).join('')}
    <p class="muted small">You can carry ${Object.keys(cons).map(id => `${potionCap(id)} ${cons[id].name}${potionCap(id) === 1 ? '' : 's'}`).join(', ')} into a dungeon, and any more wait in your cottage to top you up each time you set out. Peg buys back potions you don't have room to carry. Drinking one doesn't take a turn, so you can do it in the middle of a fight. Potions you bring along stay yours even if you fall. Anything you pick up on a run only counts once it's home, gold and gear and quest items alike, and an Escape Scroll gets you there early as long as nothing's looking at you when you read it. Gear is sold from the stash in your cottage.</p>`;
}

// ---- your cottage: a full-screen page ----
// What you're wearing and your stats on the left, the stash as a grid in the
// middle, and the item you picked on the right, next to what it would replace.
let homeSel = null, homeFilter = 'all', homeSort = 'new', homeStat = '';
// A row of tabs over panels that are all drawn, the inactive ones hidden.
const tabsHtml = (list, now, attr) => `<div class="chips tabs">${list.map(([id, name]) => `<button class="chip ${now === id ? 'on' : ''}" data-${attr}="${id}">${name}</button>`).join('')}</div>`;
const tabPanel = (on, html) => `<div class="tabbody" ${on ? '' : 'hidden'}>${html}</div>`;

const icon = (it, cls = 'icon') => { const u = iconURL(D.sprites.gear[it.base], rarityColor(it));
  return u ? `<img class="${cls}" src="${u}" alt="">` : `<span class="${cls} glyph" style="color:${esc(rarityColor(it))}">${esc(D.gear.bases[it.base]?.glyph || '?')}</span>`; };
const worn = slot => G.save.equip[slot];
// What an empty weapon slot says: you fight bare-handed.
const unarmedNote = () => { const st = computeStats(G.save);
  return `<p class="muted small">Nothing in your hands, so you fight with your fists: ${dmgText(st)} damage.</p>`; };
function findItem(key) {
  const s = G.save;
  if (key?.startsWith('slot:')) return { it: worn(key.slice(5)), slot: key.slice(5) };
  const slot = Object.keys(s.equip).find(k => s.equip[k]?.uid === key);
  if (slot) return { it: s.equip[slot], slot };
  const it = s.stash.find(i => i.uid === key);
  if (it) return { it, slot: null };
  const v = (s.vault || []).find(i => i.uid === key);
  return v ? { it: v, slot: null, vault: true } : null;
}

// Your gear laid out around you, mirrored: head and body down the middle,
// hands and rings at the sides.
// sel: the picked key; attr: the data attribute a tile sets when clicked.
function dollHtml(sel, attr) {
  const s = G.save, look = iconURL(playerCell(), '#4fe3c1');
  return `<div class="doll">${equipSlots().map(slot => { const it = worn(slot), on = sel === `slot:${slot}` || (it && sel === it.uid);
    return `<button class="dslot ${on ? 'sel' : ''} ${it ? '' : 'empty'}" ${it && (attr === 'hsel' || attr === 'bsel') ? 'draggable="true"' : ''} style="grid-area:${esc(slot)}${it ? `;border-color:${esc(rarityColor(it))}` : ''}" data-${attr}="slot:${esc(slot)}" title="${esc(it ? it.name : SLOT_NAMES[slot])}">
      ${it ? icon(it) : '<span class="icon"></span>'}<span class="dname" ${it ? `style="color:${esc(rarityColor(it))}"` : ''}>${esc(it ? it.name : slot === 'weapon' ? D.items.unarmed.name : 'Empty')}</span><span class="dlabel">${esc(SLOT_NAMES[slot])}</span></button>`; }).join('')}
    <div class="dyou">${look ? `<img src="${look}" alt="">` : ''}<b>${esc(s.name || 'You')}</b></div></div>`;
}

// How far each class is into its current level.
function xpProg(id) {
  const xp = classXp(G.save, id), L = classLevel(G.save, id), lo = classXpFor(id, L), hi = classXpFor(id, L + 1);
  // At the top level there's nothing left to fill: the bar shows full and hatched, with no XP count.
  if (L >= D.tuning.maxLevel) return { L, max: true, frac: 1 };
  return { L, into: xp - lo, need: hi - lo, frac: (xp - lo) / (hi - lo) };
}
const maxCls = p => p.max ? ' maxed' : '';
// Each class you have out, with its XP into the level: "35 of 80 XP".
function xpFacts() {
  return `<div class="xprows">${classList(G.save).map(id => { const c = D.classes[id], p = xpProg(id);
    return `<div class="xprow" style="--tint:${esc(c.color)}"><span><span class="dot" style="background:${esc(c.color)}"></span> ${esc(c.name)} ${p.L}</span>
      <span class="xpline${maxCls(p)}"><i style="width:${100 * p.frac}%"></i></span><span class="muted">${p.max ? 'Max level' : `${p.into.toLocaleString('en')} of ${p.need.toLocaleString('en')} XP`}</span></div>`; }).join('')}</div>`;
}

// Your numbers with what you're wearing. In a run, Health and mana show what's left.
function statFacts() {
  const s = G.save, st = computeStats(s), L = levelFor(s.totalXp), r = G.run;
  const pct = v => `${Math.round(v * 1000) / 10}%`;
  const facts = [['Health', r ? `${r.hp} / ${st.maxHp}` : st.maxHp], ['Mana', r ? `${r.mana} / ${st.maxMana}` : st.maxMana], ['Weapon damage', dmgText(st)],
    ['Armor', `${st.armor} (${Math.round(100 * armorCut(st.armor, L))}% off hits from level ${L} foes)`], ['Crit', pct(st.crit)], ['Dodge', pct(st.dodge)],
    st.spellAll && ['Spell power', `+${st.spellAll}`], st.spellPct && ['Spell damage', `+${pct(st.spellPct)}`], st.burningPct && ['Against Burning enemies', `+${pct(st.burningPct)} damage`],
    st.goldFind && ['Gold found', `+${pct(st.goldFind)}`], st.xpFind && ['XP earned', `+${pct(st.xpFind)}`], st.magicFind && ['Magic find', `+${pct(st.magicFind)}`], st.rareFind && ['Rare and unique gear', `+${pct(st.rareFind)}`]].filter(Boolean);
  return `<dl class="facts2">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}

// Spare potions on the cottage shelf: whatever you own past what you can carry.
// The fish log: everything you've pulled out of the pond and your best of each,
// your creel of rare fish to sell or mount, and the trophy wall.
function fishLogHtml() {
  const s = G.save, f = fishOf(s), F = D.fishing, slots = wallSlots(s), m = nextMilestone(s);
  const ic = (c, big) => `<img class="ficon${big ? ' big' : ''}" src="${iconURL(c.icon || (c.kind === 'junk' ? F.junkIcon : F.fishIcon), c.color || '#9c8e78')}" alt="">`;
  const bonus = c => Object.entries(c.run || {}).map(([k, v]) => runText(k, v)).join(', ');
  const wall = slots ? `<h3>Trophy wall <span class="muted">· ${f.wall.length} of ${slots}</span></h3>
    ${f.wall.length ? `<div class="fwall">${f.wall.map(x => { const c = F.catches[x.id]; return `<div class="trophy">${ic(c, 1)}<b>${esc(c.name)}</b><span class="muted small">${x.lb} lb</span><span class="good small">${esc(bonus(c))}</span><button class="chip" data-funmount="${esc(x.uid)}">Take down</button></div>`; }).join('')}</div>`
      : '<p class="muted small">Nothing hanging yet. Rare fish from your creel go up here, and each one gives your runs a small bonus.</p>'}` : '';
  const creel = `<h3>Creel <span class="muted">· ${f.creel.length} rare fish</span></h3>
    ${f.creel.length ? `<ul class="flog">${f.creel.map(x => { const c = F.catches[x.id]; return `<li>${ic(c)} <b>${esc(c.name)}</b> <span class="muted small">${x.lb} lb · on the wall: ${esc(bonus(c))}</span><br>
      <button class="chip" data-fsell="${esc(x.uid)}">Sell for ${c.sell} gold</button>${slots ? ` <button class="chip" data-fmount="${esc(x.uid)}" ${f.wall.some(y => y.id === x.id) ? 'disabled title="There\'s one of these on your wall already"' : f.wall.length < slots ? '' : 'disabled title="Your wall is full"'}>Mount</button>` : ''}</li>`; }).join('')}</ul>`
      : '<p class="muted small">Empty. Now and then something odd bites, and it comes home in here.</p>'}`;
  const row = ([id, c]) => {
    const n = f.counts[id] || 0;
    const where = c.spot ? ` · bites in ${esc(D.dungeons[{ grove: 'grove', sewer: 'underways', fen: 'fen' }[c.spot]]?.name || 'a dungeon')}` : '';
    if (!n) return `<li class="fnone">${ic({ kind: c.kind, color: '#4a443a' })} <span class="muted">${c.kind === 'rare' ? 'A rare fish you haven\'t caught' : 'Not caught yet'}${where}</span></li>`;
    return `<li>${ic(c)} <b>${esc(c.name)}</b> <span class="muted small">× ${n}${c.lb && f.best?.[id] ? ` · best ${f.best[id]} lb` : ''}</span><br><span class="muted small">${esc(c.desc)}</span></li>`;
  };
  const list = kind => Object.entries(F.catches).filter(([id, c]) => c.kind === kind && (!c.after || reached(s, c.after) || f.counts[id])).map(row).join('');
  const mods = rodMods(s), [baitNow] = baitOf(s);
  const rod = [mods.wait < 1 && `bites ${Math.round((1 - mods.wait) * 100)}% faster`, mods.double && `${Math.round(mods.double * 100)}% two on one line`, mods.junk && `${Math.round(-mods.junk * 100)}% less junk`,
    mods.rare > 1 && `rare fish ×${Math.round(mods.rare * 10) / 10}`, mods.lb > 1 && `${Math.round((mods.lb - 1) * 100)}% heavier`, mods.casts && `+${mods.casts} cast at dungeon spots`].filter(Boolean);
  const baits = Object.entries(F.baits || {}).filter(([id, b]) => !b.supply || s.supplies?.[b.supply] || f.bait === id);
  const baitRow = `<h3>Bait</h3><div class="chips">${baits.map(([id, b]) => `<button class="chip ${baitNow === id ? 'on' : ''}" data-bait="${id}" title="${esc(b.desc)}">${esc(b.name)}${b.supply ? ` · ${s.supplies?.[b.supply] || 0}` : ''}</button>`).join('')}</div>
    <p class="muted small">${esc(F.baits?.[baitNow]?.desc || '')}${baitNow !== 'worms' ? ' Each cast uses one, and you go back to worms when they run out.' : ' Dungeon ingredients make better bait, once you have some.'}</p>`;
  return `<h3>Fish log</h3><p class="small">${f.total} fish and ${f.junk} ${f.junk === 1 ? 'piece' : 'pieces'} of junk so far, and ${s.supplies?.fish || 0} Fish in your supplies for the tavern.${m ? ` The Fisher has something for you at ${m.fish} fish.` : ''}</p>
    <p class="muted small">Your rod: ${rod.length ? esc(rod.join(', ')) : 'plain, for now. Tobin can improve it'}. When the float dips in the town pond, walk into it (or press Space) to strike for a bigger fish.</p>
    ${baitRow}${creel}${wall}<h3>Fish</h3><ul class="flog">${list('fish')}</ul><h3>Rare fish</h3><ul class="flog">${list('rare')}</ul><h3>Junk</h3><ul class="flog">${list('junk')}</ul>`;
}

// Hilde's special: a menu meal made with one rare fish, at twice the bonus. Or she buys the fish.
// The museum: a tab per wing, each a grid of cases. Unknown things show as ???.
let museumTab = 'fish';
function museumHtml() {
  const s = G.save, W = D.museum.wings;
  const fx = o => Object.entries(o || {}).map(([k, v]) => runText(k, v)).join(', ');
  const tabs = `<div class="chips tabs">${Object.entries(W).map(([w, d]) => { const p = museumProgress(s, w);
    return `<button class="chip ${museumTab === w ? 'on' : ''}" data-mtab="${w}">${esc(d.name)} <span class="muted">${p.done}/${p.of}</span>${p.can ? ` <span class="good">${p.can}</span>` : ''}</button>`; }).join('')}<button class="chip ${museumTab === 'bundles' ? 'on' : ''}" data-mtab="bundles">Bundles <span class="muted">${(s.bundles || []).length}/${museumBundles().length}</span></button></div>`;
  if (museumTab === 'bundles') return tabs + bundlesHtml();
  const w = museumTab, d = W[w], p = museumProgress(s, w), list = museumEntries(s, w);
  const half = p.done * 2 >= p.of, full = p.done === p.of;
  const reward = `<p class="small">Half full: <span class="${half ? 'good' : 'muted'}">${esc(fx(d.half))}</span> · All of it: <span class="${full ? 'good' : 'muted'}">${esc(fx(d.full))} more</span></p>`;
  const sorted = [...list.filter(e => e.can), ...list.filter(e => !e.can && !e.done), ...list.filter(e => e.done)];
  const tick = sorted.findIndex(e => e.done);
  const card = (e, i) => `${i === tick && i > 0 ? '<div class="qsep muted small">In the cases</div>' : ''}<div class="mcase ${e.done ? 'done' : e.can ? 'ready' : ''}">
    <b>${e.known || e.done ? esc(e.name) : '???'}</b>${e.boss ? ' <span class="muted small">boss</span>' : ''}${e.rare ? ' <span class="muted small">rare</span>' : ''}
    <p class="muted small">${e.done ? 'On display.' : esc(e.why || 'Ready to donate.')} ${esc(e.hint)}</p>
    ${e.can ? `<button data-donate="${w}:${esc(e.id)}">${w === 'relics' ? 'Give it up' : w === 'curios' ? `Donate ${e.need}` : 'Donate'}</button>` : ''}</div>`;
  const all = p.can > 1 && w !== 'relics' && w !== 'curios' ? `<button data-donateall="${w}">Donate all ${p.can}</button>` : '';
  const done = s.museumDone ? '<p class="good small">Every wing is full. Ottilie gave you her monocle, and she\'s started a second catalogue "for completeness".</p>'
    : '<p class="muted small">Fill every wing and Ottilie has one last thing for you.</p>';
  return `${tabs}<h3>${esc(d.name)} <span class="muted">· ${p.done} of ${p.of}</span></h3><p class="muted small">${esc(d.blurb)}</p>
    <div class="fbar"><i style="width:${Math.round(100 * p.done / Math.max(1, p.of))}%"></i></div>${reward}${all}
    <div class="mgrid">${sorted.map(card).join('')}</div>${done}`;
}

// Ottilie's bundles: themed sets of cases across wings, each paying once when it's full.
function bundleReward(r) { return Object.entries(r).flatMap(([k, v]) => k === 'run' ? Object.entries(v).map(([a, b]) => runText(a, b) + ' for good') : [k === 'gold' ? `${v.toLocaleString('en')} gold` : `${v} ${supplyName(k)}`]).join(', '); }
function bundlesHtml() {
  const s = G.save, W = D.museum.wings;
  const nameOf = (w, id) => { const e = museumEntries(s, w).find(x => x.id === id); return e && (e.known || e.done) ? e.name : '???'; };
  const list = museumBundles().map(b => ({ b, p: bundleProgress(s, b) }));
  const sorted = [...list.filter(x => !x.p.paid).sort((a, c) => (c.p.done / c.p.of) - (a.p.done / a.p.of)), ...list.filter(x => x.p.paid)];
  return `<p class="muted small">Ottilie groups her cases into bundles. Fill every case in one, from whichever wing, and she pays its reward once: gold and supplies straight away, and any bonus for good.</p>
    <div class="mgrid">${sorted.map(({ b, p }) => `<div class="mcase ${p.paid ? 'done' : p.done === p.of ? 'ready' : ''}"><b>${esc(b.name)}</b> <span class="muted small">${p.done} of ${p.of}</span>
      <div class="fbar"><i style="width:${Math.round(100 * p.done / p.of)}%"></i></div>
      <p class="small">${b.items.map(([w, id]) => `<span class="${donated0(s, w, id) ? 'good' : 'muted'}">${donated0(s, w, id) ? '✓ ' : ''}${esc(nameOf(w, id))}</span>`).join(' · ')}</p>
      <p class="small ${p.paid ? 'good' : ''}">${p.paid ? 'Paid: ' : 'Pays '}${esc(bundleReward(b.reward))}</p></div>`).join('')}</div>`;
}
const donated0 = (s, w, id) => (s.museum?.[w] || []).includes(id);

// The Fisher's page: his milestones, this week's challenge and his token shop.
// The town hall, once you're mayor: the business waiting, what everyone thinks of you, and what you've decided.
let mayorTab = 'business';
// The deputy: hire them, pick how they decide, and their add-ons. Shown at the town hall and on the switchboard.
function deputyHtml() {
  const s = G.save, my = s.mayor, M = D.mayor, dep = M.deputy;
  if (!my) return '<p class="muted">You\'ll need to be mayor before you can hire a deputy.</p>';
    const why = whyNotDeputy(s), mode = my.deputy?.mode || 'off';
    return my.deputy ? `<p class="small">Your deputy decides any business waiting each time you get home, the way you tell them to. They never leave you with less than ${keepGold(s).toLocaleString()} gold, and anything they can't pay for waits for you.</p>
      ${Object.entries(dep.modes).map(([id, n]) => `<div class="quest ${mode === id ? 'ready' : ''}"><b>${esc(n)}</b>${mode === id ? ' <span class="good small">· chosen</span>' : ''}
        <p class="muted small">${esc(id === 'off' ? 'Your deputy leaves everything for you.' : dep.desc[id])}</p>${mode === id ? '' : `<button data-depmode="${id}">Choose</button>`}
        ${id === 'friends' && hasAddon(s, 'orders') ? `<p class="muted small">Your standing orders, below, say who to look after.</p>` : ''}
        ${id === 'friends' && !hasAddon(s, 'orders') ? `<div class="chips">${Object.entries(M.folk).map(([fid, f]) => { const on = (my.deputy.friends || dep.friends).includes(fid); return `<button class="chip ${on ? 'on' : ''}" data-depfriend="${fid}" title="${esc(perkText(fid))}">${esc(f.name)}</button>`; }).join('')}</div><p class="muted small">Pick who counts as a friend. Hover a name to see what they give you.</p>` : ''}</div>`).join('')}`
        + `<h3>Add-ons</h3>${Object.entries(dep.addons).map(([aid, ad]) => {
          if (!hasAddon(s, aid)) { const w = whyNotAddon(s, aid); return `<div class="quest ${w ? '' : 'ready'}"><b>${esc(ad.name)}</b> <span class="muted small">· ${esc(thingsText(ad.cost))}</span><p class="muted small">${esc(ad.desc)}</p><button data-depaddon="${aid}" ${w ? `disabled title="${esc(w)}"` : ''}>Buy</button></div>`; }
          const sel = (what, key, val, opts) => `<select data-depset="${what}" data-depkey="${esc(key)}">${opts.map(([v, n]) => `<option value="${esc(String(v))}" ${String(v) === String(val) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
          let set = '';
          if (aid === 'purse') set = `<p class="small">Always leave me ${sel('keepGold', '', keepGold(s), ad.options.map(v => [v, `${v.toLocaleString()} gold`]))}</p>`;
          if (aid === 'stores') set = `<div class="depgrid">${businessThings().map(k => `<span class="small">${esc(mayorThing(k))}</span>${sel('reserve', k, reserveOf(s, k), ad.options.map(v => [v, v ? `keep ${v}` : 'spend it all']))}`).join('')}</div>`;
          if (aid === 'orders') set = `<div class="depgrid">${Object.entries(M.folk).map(([fid, f]) => `<span class="small" title="${esc(perkText(fid))}">${esc(f.name)} <span class="muted">· ${esc(mood(mayorOpinion(s, fid)))}</span></span>${sel('target', fid, targetOf(s, fid), Object.entries(ad.targets))}`).join('')}</div>`;
          return `<div class="quest"><b>${esc(ad.name)}</b><p class="muted small">${esc(ad.desc)}</p>${set}</div>`;
        }).join('')}`
      : `<p class="small">The clerk knows someone: a sharp young deputy who'll deal with town business while you're out, as generously or as tightly as you like.</p>
        <div class="quest ${why ? '' : 'ready'}"><b>Hire a deputy</b><p class="small">Costs ${esc(thingsText(dep.cost))}. You've decided ${my.decided || 0} of the ${dep.after} pieces of business the clerk wants to see first.</p>
        <button data-hiredep="1" ${why ? `disabled title="${esc(why)}"` : ''}>Hire</button>${why ? `<p class="muted small">${esc(why)}</p>` : ''}</div>`;
}

// Settlers: dossiers to read, Fenwick to ask, and a roster of who's moved in.
function settlersHtml() {
  const s = G.save, T = D.settlers, q = settlerQueue(s), rs = residentsOf(s), room = roomFor(s);
  const perk = run => Object.entries(run).map(([k, v]) => runText(k, v)).join(', ');
  const dossier = (x, i) => { const a = applicant(x.id), [c1, c2] = claimsOf(x);
    const check = x.checked == null ? (canAsk(s) ? `<button class="chip" data-stask="${i}">Ask Widow Fenwick</button>` : '<span class="muted small">Widow Fenwick won\'t help while she\'s Sour with you.</span>')
      : x.checked ? '<span class="good small">Fenwick: "It all checks out."</span>' : `<span class="bad small">Fenwick: "That second one? Never happened."</span>`;
    return `<div class="quest"><b>${esc(a.name)}</b> <span class="muted small">· ${esc(a.trade)} · applied trip ${x.since}</span>
      <p class="small"><i>${esc(a.quirk)}</i></p>
      <ul class="small"><li>${esc(c1)}</li><li>${esc(c2)}</li></ul>
      <p class="small good">Would bring: ${esc(perk(a.run))}</p>
      <div>${check} <button class="chip" data-stin="${i}" ${room ? '' : `disabled title="Every home's taken. Ask someone to leave first."`}>Let them in</button> <button class="chip" data-staway="${i}">Turn them away</button></div></div>`; };
  const resident = r => { const a = applicant(r.id), bad = r.lie && r.found;
    return `<div class="row small"><b>${esc(a.name)}</b>&nbsp;<span class="muted">${esc(a.trade)}, since trip ${r.since}</span>&nbsp;<span class="${bad ? 'bad' : 'good'}">${esc(perk(bad ? a.trouble : a.run))}${bad ? ' (made up their papers)' : ''}</span>&nbsp;<button class="chip" data-stleave="${esc(r.id)}">Ask them to leave</button></div>`; };
  return `<p class="small">People ask to move to Millbrook every ${T.every} trips home. Read the dossier: sometimes the second claim is made up, and a liar brings trouble instead of their trade. Widow Fenwick will tell you if it checks out. Applications wait for you, and anyone you turn away or send off can apply again later.</p>
    <h3>Applications <span class="muted">· ${q.length} of ${T.queueMax}</span></h3>
    ${q.length ? `<div class="quests">${q.map(dossier).join('')}</div>` : '<p class="muted small">Nobody waiting. Someone new asks every few trips home.</p>'}
    <h3>Residents <span class="muted">· ${rs.length} of ${T.homes} homes</span></h3>
    ${rs.length ? rs.map(resident).join('') : '<p class="muted small">Nobody new has moved in yet.</p>'}`;
}

function townhallHtml() {
  const s = G.save, my = s.mayor, M = D.mayor;
  if (!my) return '<p class="muted">The clerk looks up, then back down. You\'re not the mayor.</p>';
  const queue = queueOf(s), dep = M.deputy;
  const tabs = [['business', `Business${queue.length ? ` (${queue.length})` : ''}`], ['folk', 'Townsfolk'], ['settlers', `Settlers${settlerQueue(s).length ? ` (${settlerQueue(s).length})` : ''}`], ['deputy', 'Deputy'], ['ledger', 'Ledger']];
  const who = k => k === 'all' ? 'everyone' : M.folk[k]?.name || k;
  const opText = o => Object.entries(o || {}).map(([k, n]) => `<span class="${n > 0 ? 'good' : 'bad'}">${esc(who(k))} ${n > 0 ? '+' : ''}${n}</span>`).join(', ');
  let body = '';
  if (mayorTab === 'business') {
    const soon = Math.max(1, my.next - (s.trips || 0)), full = queue.length >= M.queueMax;
    const head = `<p class="muted small">${full ? `The desk is full: ${M.queueMax} things waiting. Nothing new comes in until you clear some.` : `More business turns up in ${soon} trip${soon === 1 ? '' : 's'} home. It waits here until you deal with it.`}</p>`;
    body = head + (queue.length ? queue.map((q, qi) => {
      const e = eventDef(q.id), pick = deputyPick(s, q.id);
      return `<h3>${esc(e.title)}${e.follow ? ' <span class="good small">· follows on</span>' : ''} <span class="muted">· ${(s.trips || 0) - q.since ? `waiting ${(s.trips || 0) - q.since} trip${(s.trips || 0) - q.since === 1 ? '' : 's'}` : 'new'}</span></h3><p>${esc(e.text)}</p>
        ${q.why ? `<p class="muted small">Why now? ${esc(q.why[0].toUpperCase() + q.why.slice(1))}.</p>` : ''}
        <div class="quests">${e.choices.map((c, i) => {
          const cost = mayorCost(s, c), gain = mayorGain(s, c), ok = mayorCanPay(s, cost);
          return `<div class="quest ${ok ? 'ready' : ''}"><b>${esc(c.label)}</b>${pick === i ? ' <span class="muted small">· your deputy\'s pick</span>' : ''}${c.next ? ' <span class="muted small">· this will come back</span>' : ''}
            <p class="small">${Object.keys(cost).length ? `Costs ${esc(thingsText(cost))}. ` : 'Costs nothing. '}${Object.keys(gain).length ? `You get ${esc(thingsText(gain))}. ` : ''}</p>
            <p class="small">${opText(c.opinion) || '<span class="muted">Nobody minds either way.</span>'}</p>
            <button data-decide="${qi}:${i}" ${ok ? '' : 'disabled title="You can\'t pay for that."'}>Do it</button></div>`;
        }).join('')}</div>`;
    }).join('') : '<p class="muted">Nothing on the desk.</p>');
    const brewing = (my.pending || []).map(f => eventDef(f.id)?.brewing).filter(Boolean);
    if (brewing.length) body += `<h3>Brewing</h3><ul class="brewing">${brewing.map(b => `<li class="small">${esc(b)}</li>`).join('')}</ul>`;
  } else if (mayorTab === 'settlers') {
    body = settlersHtml();
  } else if (mayorTab === 'deputy') {
    body = deputyHtml();
  } else if (mayorTab === 'folk') {
    body = `<p class="small">The town's mood: <b>${esc(mood(townMood(s)))}</b>. Opinions only change through what you decide; they don't fade while you're away. At ${M.fond} someone is Fond and their perk starts; at ${M.devoted}, Devoted, and it's bigger. At ${M.sour} or below they're Sour, and price perks turn into markups.</p>
      ${Object.entries(M.folk).map(([id, f]) => {
        const o = mayorOpinion(s, id), v = perkValue(s, id), on = v > 0 || (f.perk?.gossip && o >= M.fond), bad = v < 0 || (f.perk?.gossip && o <= M.sour);
        return `<div class="row"><span class="grow"><b>${esc(f.name)}</b> <span class="muted small">· ${esc(f.role)}</span><br>
          <span class="small ${on ? 'good' : bad ? 'bad' : 'muted'}">${esc(perkText(id))}</span></span>
          <span class="opin"><span class="fbar"><i style="width:${Math.round((o + 100) / 2)}%"></i></span><span class="small">${esc(mood(o))} (${o > 0 ? '+' : ''}${o})</span></span></div>`;
      }).join('')}`;
  } else {
    const log = [...(my.log || [])].reverse();
    body = log.length ? log.map(l => { const e = eventDef(l.id); return `<div class="row small"><span class="muted">Trip ${l.trip}</span>&nbsp;<b>${esc(e?.title || l.id)}</b>${e?.follow ? ' <span class="muted">(follow-up)</span>' : ''}: ${esc(l.choice < 0 ? 'left it' : e?.choices[l.choice]?.label || '')}${l.by ? ' <span class="muted">(your deputy)</span>' : ''}</div>`; }).join('') : '<p class="muted">Nothing decided yet.</p>';
  }
  return `<div class="chips tabs">${tabs.map(([id, n]) => `<button class="chip ${mayorTab === id ? 'on' : ''}" data-mytab="${id}">${esc(n)}</button>`).join('')}</div><div class="tabbody">${body}</div>`;
}

function fisherHtml() {
  const s = G.save, f = fishOf(s), c = challenge(s), m = nextMilestone(s), left = challengeLeft(s);
  const reward = [`${c.tokens} token${c.tokens > 1 ? 's' : ''}`, `${c.gold} gold`].concat(c.fish ? `${c.fish} Fish` : []).join(', ');
  const ch = `<h3>His challenge <span class="muted">· ${c.done ? 'done' : `changes in ${left} trip${left === 1 ? '' : 's'} home`}</span></h3>
    <div class="quest ${c.done ? 'ready' : ''}"><b>${esc(challengeText(c))}</b>
      <div class="fbar"><i style="width:${Math.round(100 * c.have / c.need)}%"></i></div>
      <p class="small">${c.have} of ${c.need} · Reward: ${esc(reward)}</p>
      ${c.done ? '<button data-fclaim="1">Hand it in</button>' : '<p class="muted small">"Do that and I\'ll make it worth your while. Leave it and I\'ll think of something else."</p>'}</div>`;
  const shop = Object.entries(D.fishing.tokenShop).map(([id, it]) => {
    const why = whyNotToken(s, id), gone = it.once && f.bought?.includes(id);
    if (gone) return '';
    return `<div class="quest ${why ? '' : 'ready'}"><b>${esc(it.name)}</b> <span class="muted small">· ${it.cost} token${it.cost > 1 ? 's' : ''}${it.max ? ` · ${f.plaques || 0} of ${it.max} bought` : ''}</span>
      <p class="muted small">${esc(it.desc)}</p><button data-ftoken="${esc(id)}" ${why ? `disabled title="${esc(why)}"` : ''}>Buy</button></div>`;
  }).join('');
  const luck = f.luck > 0 ? ` Your lucky float has ${f.luck} cast${f.luck === 1 ? '' : 's'} left.` : '';
  return `<p class="small">${f.total} fish caught${f.challenges ? `, ${f.challenges} challenge${f.challenges === 1 ? '' : 's'} done` : ''}. ${m ? `Next gift at ${m.fish} fish: ${esc(m.name)}.` : 'You\'ve had every gift he has.'}${luck}</p>
    ${ch}<h3>His tackle box <span class="muted">· you have ${f.tokens || 0} Fisher's Token${f.tokens === 1 ? '' : 's'}</span></h3>
    <div class="quests">${shop}</div>`;
}

// The notice board: you moderate what townsfolk pin up.
function noticesHtml() {
  const s = G.save, ps = postsOf(s), t = s.trips || 0;
  const KIND = { notice: 'Notice', spam: 'Junk', rant: 'Grumble' };
  const opText = o => Object.entries(o || {}).map(([k, n]) => `${k === 'all' ? 'everyone' : postBy(k)} ${n > 0 ? '+' : ''}${n}`).join(', ');
  const card = (p, i) => { const d = postDef(p);
    const body = p.q ? d.stages.slice(0, (p.stage || 0) + 1).map(l => `<p class="small">${esc(l)}</p>`).join('') : `<p class="small">"${esc(d.text)}" <span class="muted">· ${esc(postBy(d.by))}</span></p>`;
    const tag = p.q ? `<b>A row: ${esc(postBy(d.a))} and ${esc(postBy(d.b))}</b>`
      : `<b>${KIND[d.kind]}</b>${d.kind === 'notice' ? ` <span class="muted small">· comes down by itself in ${Math.max(1, d.lasts - (t - p.since))} trip${d.lasts - (t - p.since) === 1 ? '' : 's'}</span>` : ''}`;
    const btns = d.choices.map((c, ci) => (!p.q && ci === 0) ? '' : `<button class="chip" data-post="${i}:${ci}" ${canModerate(s, c) ? '' : 'disabled'} title="${canModerate(s, c) ? esc(opText(c.opinion)) : 'You can\'t afford it'}">${esc(c.label)}${c.cost ? ` <span class="muted">(${c.cost.gold} gold)</span>` : ''}</button>`).join(' ');
    return `<div class="quest">${tag}${body}<div>${btns}</div></div>`; };
  return `<p class="small">What Millbrook pins up between your trips home. Like town business, it waits for you, so nothing here costs you while you're away. Notices come down by themselves; junk, grumbles and rows stay until you deal with them. Hover a button to see whose opinion it changes.</p>
    ${ps.length ? `<div class="quests">${ps.map(card).join('')}</div>` : '<p class="muted small">Nothing pinned up. Give it a trip or two.</p>'}
    ${s.board?.done ? `<p class="muted small">You've dealt with ${s.board.done} post${s.board.done === 1 ? '' : 's'}.</p>` : ''}`;
}

let tavernTab = 'table';
// Hilde's order board: townsfolk order meals, she cooks them from your supplies, you get paid.
function ordersHtml(costLine) {
  const s = G.save, ol = orders(s), O = D.cooking.orders;
  const card = (o, i) => { const why = whyNotOrder(s, i), m = mealOf(o.meal), left = orderLeft(s, o);
    return `<div class="quest ${why ? '' : 'ready'}"><b>${o.n} ${esc(o.n === 1 ? m.name : m.name + 's')}</b> <span class="muted small">· ${left} trip${left === 1 ? '' : 's'} home left</span>
      <p class="small">${esc(whoName(o.who))} wants ${o.n === 1 ? 'it' : 'them'} ${esc(O.for[o.who] || '')}.</p>
      <p class="small">${costLine(orderCost(o))}</p>
      <p class="small good">Pays ${o.gold} gold${s.mayor ? ` and ${O.goodwill} goodwill with ${esc(whoName(o.who))}` : ''}</p>
      <button data-fillorder="${i}" ${why ? `disabled title="${esc(why)}"` : ''}>Send it out</button></div>`; };
  return `<p class="small">Hilde pins orders from around town. She cooks them from your supplies and sends them out, and you keep the money. They don't take a place at your table.</p>
    <h3>Orders <span class="muted">· ${ol.length} of ${O.max} · a new one every ${O.every} trips home</span></h3>
    ${ol.length ? `<div class="quests">${ol.map(card).join('')}</div>` : '<p class="muted small">Nothing pinned up. Another order comes in after your next trip or two.</p>'}
    <p class="muted small">An order you can't fill in time just comes down. No harm done.${s.ordersDone ? ` You've filled ${s.ordersDone}.` : ''}</p>`;
}

function hildeSpecialHtml() {
  const s = G.save, sp = special(s);
  if (!sp) return '';
  const m = specialMeal(s), rare = D.fishing.catches[sp.rare], why = whyNotSpecial(s), left = specialLeft(s), have = (s.fish?.creel || []).some(x => x.id === sp.rare);
  const fx = Object.entries(m.run).map(([k, v]) => runText(k, v)).join(', ');
  const aFish = rare.proper ? rare.name : an(rare.name), theFish = rare.proper ? rare.name : `the ${rare.name}`;
  const cost = Object.entries(m.cost).map(([k, n]) => `${n} ${supplyName(k)}`).concat(`1 ${rare.name} from your creel`).join(', ');
  return `<h3>Hilde's special <span class="muted">· changes in ${left} trip${left === 1 ? '' : 's'} home</span></h3>
    <div class="quest special ${why ? '' : 'ready'}"><b>${esc(m.name)}</b> <span class="good small">${esc(fx)}</span> <span class="muted small">for ${m.runs + extraRuns(s)} runs</span>
      <p class="muted small">${sp.done ? 'You\'ve had this one. She\'ll have something new after a few more trips.' : `"Bring me ${esc(aFish)} and I'll do you something special. Twice the usual, and it lasts longer. Or I'll buy the fish off you, if you'd rather."`}</p>
      <p class="small">${esc(cost)}</p>
      ${sp.done ? '' : `<button data-special="1" ${why ? `disabled title="${esc(why)}"` : ''}>Order the special</button> <button data-sellspecial="1" ${have ? '' : `disabled title="You need ${esc(aFish)} in your creel"`}>Sell her ${esc(theFish)} for ${rare.sell * D.cooking.special.buyMult} gold</button>`}
      ${have || sp.done ? '' : `<p class="muted small">${esc(rare.name)}: ${esc(rare.desc)}${rare.spot ? ` It bites in ${esc(D.dungeons[{ grove: 'grove', sewer: 'underways', fen: 'fen' }[rare.spot]]?.name || 'a dungeon')}.` : ' It bites in the town pond.'}</p>`}</div>`;
}

// A crop plot: pick a seed. You pay when you plant.
function plotHtml() {
  const s = G.save, b = (s.buildings || []).find(x => x.uid === place.uid);
  if (!b) return '<p class="muted">The plot is gone.</p>';
  if (b.crop) return `<p>${esc(cropOf(b.crop.id).name)} ${ripe(b) ? 'is ready to pick.' : `is growing: ${ticksLeft(s, b)} more floors of dungeon.`}</p>`;
  const have = k => k === 'gold' ? s.gold : s.supplies?.[k] || 0;
  const seed = c => Object.entries(c.seed).map(([k, n]) => `<span class="${have(k) >= n ? '' : 'warn'}">${n} ${esc(k === 'gold' ? 'gold' : supplyName(k))}</span>`).join(', ');
  const open = crops(s), later = Object.entries(D.farm.crops).filter(([id]) => !open.some(([o]) => o === id));
  // Anyone who keeps replanting by hand might not know there's a machine for it.
  const minded = (s.buildings || []).some(t => defOf(t.id).thresher && reachOf(t.id, t.x, t.y, t.dir).pick.some(([x, y]) => x === b.x && y === b.y));
  return `${minded || !available(s).some(([k]) => k === 'thresher') ? '' : '<p class="muted small">A Thresher next to it does the picking and replanting for you.</p>'}
    <div class="quests">${open.map(([id, c]) => `<div class="quest ${canSow(s, id) ? 'ready' : ''}"><b style="color:${esc(c.color)}">${esc(c.name)}</b>
      <p class="small">${esc(c.desc)}</p><p class="small muted">Seed: ${seed(c)} · grows in ${c.ticks} floors · gives ${esc(givesText(c.gives))}</p>
      <button data-sow="${id}" ${canSow(s, id) ? '' : 'disabled'}>Plant</button></div>`).join('')}</div>
    ${later.length ? `<p class="qsep muted small">Later: ${later.map(([, c]) => `${esc(c.name)} (after ${esc(D.dungeons[c.requires]?.name || c.requires)})`).join(', ')}.</p>` : ''}
    <p class="muted small">Things grow faster next to Wells, Beehives and Scarecrows, and later Compost Heaps and Greenhouses.</p>`;
}

// A workshop or a crate: what's in it, what it's doing, and putting things in or taking them out.
function worksHtml() {
  const s = G.save, b = (s.buildings || []).find(x => x.uid === place.uid);
  if (!b) return '<p class="muted">It\'s gone.</p>';
  const d = defOf(b.id), c = d.converts, have = k => (D.items.consumables[k] ? s.potions[k] : s.supplies?.[k]) || 0;
  const chip = (act, k, n, label, on) => `<button class="chip" data-works="${act}:${esc(k)}:${n}" ${on ? '' : 'disabled'}>${label}</button>`;
  const line = (k, note, chips) => `<div class="row wline"><span class="grow">${supIcon(k)}<b>${esc(itemName(k, 2))}</b> <span class="muted">${note}</span></span>${chips}</div>`;
  const fl = n => `${n} floor${n === 1 ? '' : 's'}`;
  if (!c) { // a crate or chest
    const held = Object.entries(b.out || {}).filter(([, n]) => n > 0), n = held.reduce((a, [, x]) => a + x, 0), free = d.crate - n;
    const mine = Object.entries(s.supplies || {}).filter(([, x]) => x > 0);
    return `<h3>Inside <span class="muted">· ${n} of ${d.crate}</span></h3>
      ${held.map(([k, x]) => line(k, x, chip('out', k, 1, 'Take 1', 1) + chip('out', k, x, 'Take all', 1))).join('') || '<p class="muted small">Empty.</p>'}
      <p><button data-worksall="1" ${n ? '' : 'disabled'}>Take everything</button></p>
      <h3>From your supplies</h3>${mine.map(([k, x]) => line(k, `you have ${x}`, chip('in', k, 1, 'Put in 1', free > 0) + chip('in', k, 10, 'Put in 10', free > 0) + chip('in', k, x, 'Put in all', free > 0))).join('') || '<p class="muted small">You\'ve no supplies to put in.</p>'}`;
  }
  const w = workshopState(s, b), outs = Object.keys({ ...c.out, ...(b.out || {}) });
  const every = w.every ? Math.max(1, Math.round(w.every * 10) / 10) : null;
  const status = w.state === 'working' ? `<b class="good">Working.</b> Makes ${esc(listText(c.out))} in ${fl(w.floors)} of dungeon. It has enough for ${w.batches} batch${w.batches === 1 ? '' : 'es'}.`
    : w.state === 'full' ? `<b class="warn">Stopped: it's full.</b> It holds ${D.farm.factory.outCap}. Take some out below${available(s).some(([k]) => k === 'storehouse') ? ', or face it into a Storehouse and it won\'t fill up' : ''}.`
    : w.state === 'stopped' ? '<b class="warn">Stopped.</b> Something next to it is too noisy.'
    : `<b class="warn">Waiting.</b> It needs ${esc(listText(w.need))}${Object.keys(b.in || {}).some(k => b.in[k] > 0) ? ' more' : ''} to start a batch.${heldBack(s, b) ? ` Your Handcart is ${esc(heldBack(s, b))}.` : ''}`;
  const t = factoryFront(s, b), tc = t && defOf(t.id).converts, noUse = tc && !Object.keys(c.out).some(k => tc.in[k]);
  // Nothing brings it goods, and you could build what would: worth knowing before a long Idle.
  const feed = available(s).some(([k]) => k === 'hopper') && !(s.buildings || []).some(o => o !== b && (takes(o) && factoryFront(s, o) === b || defOf(o.id).cart && cartShops(s, o).includes(b)));
  const cartOk = available(s).some(([k]) => k === 'handcart');
  const next = noUse ? `It faces the ${esc(defOf(t.id).name)}, which has no use for ${esc(Object.keys(c.out).map(k => supplyName(k)).join(' or '))}, so what it makes waits here until you take it.` : t && takes(t) ? `Each floor it passes what it makes to the ${esc(defOf(t.id).name)} it faces.` : 'What it makes waits here until you take it.';
  return `<p class="wstatus">${status}</p>
    <p class="muted small">Each batch turns ${esc(listText(c.in))} into ${esc(listText(c.out))}${every ? `, and takes about ${fl(every)} of dungeon` : ''}. It only works while you're in a dungeon.</p>
    <h3>Goes in</h3>${Object.entries(c.in).map(([k, n]) => { const x = b.in?.[k] || 0, cap = inputCap(b, k), can = have(k) > 0 && x < cap;
      const src = !x && !have(k) && (D.buildings.supplies[k]?.from || D.dungeons[D.buildings.supplies[k]?.dungeon]?.name);
      return line(k, `${x} of ${cap} · you have ${have(k)}${src ? `, from ${esc(src)}` : ''}`, chip('in', k, n, `Put in ${n}`, can) + chip('in', k, cap, 'Fill', can) + chip('back', k, x, 'Take back', x > 0)); }).join('')}
    <h3>Comes out</h3>${outs.map(k => { const x = b.out?.[k] || 0; return line(k, `${x} ready`, chip('out', k, x, 'Take', x > 0)); }).join('')}
    <p><button data-worksall="1">Take what's ready and fill it up</button></p>
    <p class="muted small">${next} If you take the building down, everything in it comes back to you.</p>
    ${feed ? `<p class="muted small">To keep it going through a long Idle: ${cartOk ? 'put a Handcart next to it to load it from your supplies, and face it into a Storehouse.' : 'put a Hopper behind it with a Storage Crate of what it needs behind that, and an empty crate in front.'}</p>` : ''}`;
}

// The Handcart: what it's loading, and how much of each thing it leaves you.
const keepSel = (s, b, k) => { const v = b.keep?.[k] ?? 'auto', road = nextRoad(s), forRoad = road?.cost[k] > 0 && road.cost[k] >= autoKeep(s, k);
  const opts = [['auto', `Auto: ${autoKeep(s, k) ? `keep ${autoKeep(s, k)}` : 'use it all'}${forRoad ? `, for the ${road.name}` : ''}`], ...D.farm.factory.keepOptions.map(n => [n, n ? `Keep ${n}` : 'Use it all']), ['none', "Don't use any"]];
  return `<select data-cartkeep="${b.uid}" data-k="${esc(k)}" aria-label="How much ${esc(itemName(k, 2))} to keep">${opts.map(([o, n]) => `<option value="${o}" ${String(o) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`; };
const shopList = list => list.map(o => `the ${defOf(o.id).name}`).join(', ').replace(/, ([^,]*)$/, ' and $1');
function cartHtml() {
  const s = G.save, b = (s.buildings || []).find(x => x.uid === place.uid);
  if (!b) return '<p class="muted">The cart is gone.</p>';
  const shops = cartShops(s, b), goods = cartGoods(s, b), road = nextRoad(s), first = shops.filter(o => roadPart(s, o));
  if (!shops.length) return '<p><b class="warn">Nothing to load.</b> It needs a workshop touching it, corners count. Press Build to move it, or to put a workshop next to it.</p>';
  return `<p class="wstatus">Loads ${esc(shopList(shops))} from your supplies, up to ${defOf(b.id).cart} things a floor.</p>
    <h3>How much to leave you</h3>${goods.map(k => { const n = D.items.consumables[k] ? s.potions[k] || 0 : s.supplies?.[k] || 0, spare = n - keepOf(s, b, k), all = b.keep?.[k] == null ? first.filter(o => defOf(o.id).converts.in[k]) : [];
      return `<div class="row wline"><span class="grow">${supIcon(k)}<b>${esc(itemName(k, 2))}</b> <span class="muted">you have ${n}, ${all.length ? `all of it for ${esc(shopList(all))}` : spare > 0 ? `${spare} to spare` : 'none to spare'}</span></span>${keepSel(s, b, k)}</div>`; }).join('')}
    <p class="muted small">Auto keeps what Tobin's next road costs, and at least ${D.farm.factory.keep} of anything that drops in a dungeon.${first.length ? ` The ${esc(road.name)} needs what ${esc(shopList(first))} make${first.length > 1 ? '' : 's'} too, so until there's enough of that, ${first.length > 1 ? 'they get' : 'it gets'} all ${first.length > 1 ? 'they need' : 'it needs'}.` : ''} Face these workshops into a Storehouse and what they make comes back to your supplies.</p>`;
}

// The shipping bin: anything with a price goes in, and sells at the end of the next floor.
function binHtml() {
  const s = G.save, b = (s.buildings || []).find(x => x.uid === place.uid);
  if (!b) return '<p class="muted">The bin is gone.</p>';
  const goods = [...Object.entries(s.supplies || {}), ...Object.entries(s.potions || {})].filter(([k, n]) => n > 0 && shipPrice(k) > 0);
  const inBin = Object.entries(b.out || {}).filter(([, n]) => n > 0);
  return `${inBin.length ? `<p>In the bin now: ${esc(listText(b.out))}, for ${inBin.reduce((a, [k, n]) => a + n * shipPrice(k), 0)} gold at the end of the next floor.</p>` : ''}
    ${goods.length ? `<div class="rows">${goods.map(([k, n]) => `<div class="row"><span class="grow">${supIcon(k)}<b>${esc(itemName(k, 2))}</b> <span class="muted">you have ${n} · ${shipPrice(k)} gold each</span></span>
      <button class="chip" data-ship="${esc(k)}" data-n="1">Ship 1</button><button class="chip" data-ship="${esc(k)}" data-n="${Math.min(n, 10)}">Ship ${Math.min(n, 10)}</button><button class="chip" data-ship="${esc(k)}" data-n="${n}">Ship all</button></div>`).join('')}</div>`
      : '<p class="muted">You\'ve nothing the bin takes. Crops, farm goods, potions and the things your workshops make all sell.</p>'}
    <p class="muted small">A Hopper or Thresher next to the bin fills it for you. Gold so far: ${s.farm?.shipped || 0}.</p>`;
}

// Tobin's gadgets: chores done for you whenever you come home. Each gadget is one of Tobin's upgrades.
let choreTab = 'errands';
// The valet's settings. Each block is one of Tobin's add-ons; until it's built,
// a greyed line says what it would do.
const VALET_STATS = ['maxHp', 'maxMana', 'armor', 'crit', 'dodge', 'spell', 'spellPct', 'goldFind', 'magicFind', 'xpFind'];
function valetHtml() {
  const s = G.save, o = valetSettings(s), U = D.town.carpenter.upgrades;
  const chip = (key, v, label, on) => `<button class="chip ${on ? 'on' : ''}" data-vset="${key}" data-v="${v}">${label}</button>`;
  const block = (id, body) => hasUpgrade(s, id) ? `<div class="setrow"><b>${esc(U[id].name)}</b>${body}</div>` : '';
  const more = ['valetswap', 'valettags', 'valeteye'].filter(id => !hasUpgrade(s, id)).length;
  const slotName = sl => sl === 'ring' ? 'Rings' : sl[0].toUpperCase() + sl.slice(1);
  return `<p class="small">Each time you get home, the valet equips the best piece from your stash in any slot you have nothing in.</p>
    ${block('valetswap', `<p class="small">Swaps: <span class="chips">${chip('swap', 0, 'Empty slots only', !o.swap)}${chip('swap', 1, 'Upgrades too', o.swap)}</span></p>
      <p class="small">Swap for a gain of at least: <span class="chips">${[1, 5, 10, 20].map(n => chip('margin', n, n === 1 ? 'Anything' : `${n}%`, Math.max(1, o.margin) === n)).join('')}</span></p>
      <p class="muted small">A gain is what the whole piece does for your build, counted as if it were all Health. It's what the ▲ goes by too.</p>
      <p class="small">Uniques you have equipped: <span class="chips">${chip('keepUniques', 1, 'Leave them on', o.keepUniques)}${chip('keepUniques', 0, 'Can be swapped', !o.keepUniques)}</span></p>`)}
    ${block('valettags', `<p class="small">Leave these slots alone:</p><div class="chips">${D.gear.slots.map(sl => `<button class="chip ${o.locks.includes(sl) ? 'on' : ''}" data-vlock="${sl}">${slotName(sl)}</button>`).join('')}</div>
      <p class="small">While you have a saved gear set equipped: <span class="chips">${chip('leaveSets', 0, 'Carry on', !o.leaveSets)}${chip('leaveSets', 1, 'Leave it alone', o.leaveSets)}</span></p>`)}
    ${block('valeteye', `<p class="small">Rank gear by: <span class="chips">${chip('pref', '', 'What suits your build', !o.pref)}${VALET_STATS.map(k => chip('pref', k, esc(STAT_NAMES[k]), o.pref === k)).join('')}</span></p>
      <p class="muted small">With a stat picked, more of it wins, whatever else is on the piece. Ties go to what suits your build.</p>`)}
    ${more ? `<p class="muted small qlater">Tobin can teach the valet ${more} more trick${more > 1 ? 's' : ''}. See his workshop.</p>` : ''}`;
}
// Gear rules: one list, top to bottom, for what happens to gear you bring home.
const RULE_RARITY_NAMES = { normal: 'Plain', magic: 'Magic', rare: 'Rare', any: 'Any' }, RULE_ACTS = { sell: 'Sell it', save: 'Save it', keep: 'Keep it' };
function gearRulesHtml() {
  const s = G.save, U = D.town.carpenter.upgrades, rules = gearRules(s);
  const sel = (i, k, v, opts) => `<select data-grule="${i}" data-gk="${k}">${opts.map(([o, n]) => `<option value="${esc(o)}" ${String(o) === String(v ?? '') ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const stats = [['', 'any stats'], ...VALET_STATS.map(k => [k, `has ${STAT_NAMES[k] || k}`])];
  const rows = rules.map((r, i) => { const live = ruleLive(s, r), need = ruleNeeds(r).filter(id => !hasUpgrade(s, id));
    return `<li class="grule ${live ? "" : "locked"}">${sel(i, 'rarity', r.rarity, RULE_RARITIES.map(k => [k, RULE_RARITY_NAMES[k]]))}
      ${sel(i, 'old', r.old ? 1 : 0, [[0, 'any level'], [1, '10+ levels under you']])} ${sel(i, 'stat', r.stat || '', stats)} → ${sel(i, 'act', r.act, Object.entries(RULE_ACTS))}
      <button class="chip" data-gmove="${i}:-1" ${i ? '' : 'disabled'}>↑</button><button class="chip" data-gmove="${i}:1" ${i < rules.length - 1 ? '' : 'disabled'}>↓</button><button class="chip" data-gdel="${i}">✕</button>
      ${live ? '' : `<span class="muted small">· off until Tobin makes the ${need.map(id => esc(U[id]?.name.toLowerCase() || id)).join(' and ')}</span>`}</li>`; }).join('');
  return `<p class="small">What happens to gear you bring home. Each item takes the first rule it matches, top to bottom; anything no rule matches stays in your stash. Selling never touches uniques, quest items or anything better than what you have equipped.</p>
    ${rows ? `<ol class="plain grules">${rows}</ol>` : '<p class="muted small">No rules yet: everything stays in your stash.</p>'}
    <p><button data-gadd="1">Add a rule</button></p>`;
}
function choresHtml() {
  const s = G.save, C = D.farm.chores, U = D.town.carpenter.upgrades;
  if (!hasUpgrade(s, 'chorewheel')) return '<p class="muted">Tobin can build you a switchboard: one wall of levers for every gadget and helper that works for you while you\'re out.</p>';
  const row = ([id, c]) => hasUpgrade(s, id) && /^sell/.test(id)
    ? `<div class="setrow">${c.icon ? `<img class="ficon" src="${iconURL(c.icon, c.color)}" alt=""> ` : ''}<b>${esc(c.name)}</b> <span class="muted small">· set what it does on the Gear rules tab</span><p class="muted small">${esc(c.desc)}</p></div>`
    : hasUpgrade(s, id)
    ? `<div class="setrow">${c.icon ? `<img class="ficon" src="${iconURL(c.icon, c.color)}" alt=""> ` : ''}<b>${esc(c.name)}</b> <span class="chips"><button class="chip ${choreOn(s, id) ? 'on' : ''}" data-chore="${id}" data-v="1">On</button><button class="chip ${choreOn(s, id) ? '' : 'on'}" data-chore="${id}" data-v="0">Off</button></span><p class="muted small">${esc(c.desc)}</p></div>`
    : `<div class="setrow locked"><b class="muted">${esc(c.name)}</b> <span class="muted small">· a gadget from Tobin${U[id]?.requires && !hasUpgrade(s, U[id].requires) ? `, after the ${esc(U[U[id].requires].name.toLowerCase())}` : ''}</span><p class="muted small">${esc(c.desc)}</p></div>`;
  // A tab for each group of gadgets, then the settings tabs.
  const groupRows = g => { const all = Object.entries(C).filter(([, c]) => c.group === g), mine = all.filter(([id]) => hasUpgrade(s, id)), more = all.length - mine.length;
    return (mine.length ? mine.map(row).join('') : '<p class="muted small">None here yet.</p>') + (more ? `<p class="muted small qlater">Tobin can make ${more} more gadget${more > 1 ? 's' : ''} for this shelf. See his workshop.</p>` : ''); };
  // The route board: which cleared dungeons Repeat works through.
  const route = hasUpgrade(s, 'route') ? `<p class="small">Repeat goes on to the next ticked dungeon after each run, in the road's order, and starts again from the top. Tick none to keep running the same one.</p>
    <div class="chips">${Object.entries(D.dungeons).filter(([id]) => s.clears?.[id]).map(([id, d]) => `<button class="chip ${s.route?.includes(id) ? 'on' : ''}" data-route="${id}">${esc(d.name)}</button>`).join('')}</div>` : '';
  // Gambling: the gold floor and the slots.
  const g = s.gambling || {}, floor = g.floor ?? D.farm.gamble.floor;
  const gamble = hasUpgrade(s, 'choregamble') ? `<p class="small">Keeps at least <b>${floor.toLocaleString('en')}</b> gold. <span class="chips">${[5000, 20000, 50000, 100000, 250000].map(v => `<button class="chip ${v === floor ? 'on' : ''}" data-gfloor="${v}">${v.toLocaleString('en')}</button>`).join('')}</span></p>
    <p class="small">Slots to gamble on (none ticked means all of them):</p><div class="chips">${D.gear.slots.map(sl => `<button class="chip ${g.slots?.includes(sl) ? 'on' : ''}" data-gslot="${sl}">${esc(sl[0].toUpperCase() + sl.slice(1))}</button>`).join('')}</div>
    <p class="muted small">Up to ${D.farm.gamble.maxPerTrip} tries each time you get home, and only once the smith's forge is lit.</p>` : '';
  const groups = Object.entries(D.farm.gadgetGroups).map(([g, name]) => { const ids = Object.entries(C).filter(([, c]) => c.group === g).map(([id]) => id);
    return [g, `${esc(name)} <span class="muted">${ids.filter(id => hasUpgrade(s, id)).length}</span>`]; });
  const tabs = [...groups, (hasUpgrade(s, 'chorevalet') || hasUpgrade(s, 'sellnormal')) && ['rules', 'Gear rules'], can('auto') && ['auto', 'Auto and Idle'], s.mayor && ['deputy', 'Deputy'], (hasUpgrade(s, 'choreboard') || hasUpgrade(s, 'choreorders')) && ['spike', 'Board and orders'], hasUpgrade(s, 'choreridge') && ['ridge', 'Ridge horn'], route && ['route', 'Route board'], gamble && ['gamble', 'Gambling']].filter(Boolean);
  if (!tabs.some(([id]) => id === choreTab)) choreTab = groups[0][0];
  return `${tabs.length > 1 ? `<div class="chips tabs">${tabs.map(([id, name]) => `<button class="chip ${choreTab === id ? 'on' : ''}" data-choretab="${id}">${name}</button>`).join('')}</div>` : ''}
    ${choreTab === 'rules' ? gearRulesHtml() + (hasUpgrade(s, 'chorevalet') ? `<h3>The clockwork valet</h3>${valetHtml()}` : '')
      : choreTab === 'auto' ? `<div class="menubox"><p class="muted small">The same settings as in the Menu. They apply to every save slot.</p>${settingRows(SETTINGS.filter(st => (st.tab || 'auto') === 'auto' && (!st.show || st.show(G.save)) && (!st.needs || can(st.needs))))}</div>`
      : choreTab === 'deputy' ? deputyHtml() : choreTab === 'spike' ? spikeHtml() : choreTab === 'ridge' ? ridgeWatchHtml() : choreTab === 'route' ? route : choreTab === 'gamble' ? gamble : `<p class="small">Tobin's gadgets get to work each time you get home, before you see what you brought back. Switch each one on or off here.</p>${groupRows(choreTab)}`}`;
}

// Settings for the board warden and the order spike.
function spikeHtml() {
  const s = G.save, chip = (attr, v, on, label, tip = '') => `<button class="chip ${on ? 'on' : ''}" data-${attr}="${v}" title="${esc(tip)}">${label}</button>`;
  const W = { off: ['Leave it all to me', 'It does nothing.'], tidy: ['Tidy', 'Takes junk and grumbles down, and tells both sides of a row to sort it out. Leaves notices, and never spends your gold.'],
    friends: ['Keep my friends', 'Like Tidy, but it backs a friend in a row and never takes down a friend\'s post. Friends are the deputy\'s list (or anyone with a standing order).'] };
  const warden = hasUpgrade(s, 'choreboard') ? `<h3>The board warden</h3><div class="chips">${WARDEN_MODES.map(m => chip('warden', m, (s.warden || 'tidy') === m, W[m][0], W[m][1])).join('')}</div>
    <p class="muted small">${esc(W[s.warden || 'tidy'][1])}</p>` : '<p class="muted small">Tobin can make you a board warden, to deal with the notice board while you\'re away.</p>';
  const spike = hasUpgrade(s, 'choreorders') ? `<h3>The order spike</h3><p class="small">Sends out any of Hilde's orders you have the ingredients for, if it pays at least:</p>
    <div class="chips">${ORDER_MINS.map(n => chip('ordermin', n, (s.orderMin || 0) === n, n ? `${n} gold` : 'Anything')).join('')}</div>
    <p class="muted small">It never cooks below the reserves on your deputy's stores, if you've bought them.</p>` : '<p class="muted small">Tobin can make you an order spike, to fill Hilde\'s orders while you\'re away.</p>';
  return warden + spike;
}

// The tavern: order a meal from what you've got, and keep it coming.
function tavernHtml() {
  const s = G.save, on = activeMeals(s), slots = mealSlots(s), more = extraRuns(s);
  const costLine = cost => Object.entries(cost).map(([k, n]) => { const have = k === 'gold' ? s.gold : s.supplies?.[k] || 0;
    return `<span class="${have >= n ? '' : 'warn'}">${n} ${esc(k === 'gold' ? 'gold' : supplyName(k))} <span class="muted">(${have})</span></span>`; }).join(', ');
  const fx = m => Object.entries(m.run).map(([k, v]) => runText(k, v)).join(', ');
  const table = `<h3>Your table <span class="muted">· ${on.length} of ${slots}</span></h3>
    ${on.length ? `<ul class="flog">${on.map(x => { const m = x.run ? x : mealOf(x.id); return `<li><b>${esc(m.name)}</b> <span class="good small">${esc(fx(m))}</span> <span class="muted small">· ${x.runs} more run${x.runs === 1 ? '' : 's'}</span>
      ${x.run ? '' : keeps(s) ? `<br><label class="small"><input type="checkbox" data-mkeep="${esc(x.id)}" ${s.mealKeep?.[x.id] ? 'checked' : ''}> Keep it coming (the dumbwaiter has Hilde cook another when it runs out, if you have the ingredients)</label>` : ''}</li>`; }).join('')}</ul>
      ${keeps(s) ? '' : '<p class="muted small">With a dumbwaiter from Tobin, Hilde can keep a meal coming without you asking each time.</p>'}`
      : '<p class="muted small">Nothing on the table. Order a meal below, and it lasts your next few runs.</p>'}`;
  const card = ([id, m]) => { const why = whyNotCook(s, id), going = on.some(x => x.id === id);
    return `<div class="quest ${why ? '' : 'ready'}"><b>${esc(m.name)}</b> <span class="good small">${esc(fx(m))}</span> <span class="muted small">for ${m.runs + more} runs</span>
      <p class="muted small">${esc(m.desc)}</p><p class="small">${costLine(m.cost)}</p>
      <button data-cook="${esc(id)}" ${why ? `disabled title="${esc(why)}"` : ''}>${going ? 'Order another (adds runs)' : 'Order'}</button></div>`; };
  const later = Object.entries(D.cooking.meals).filter(([, m]) => m.needs && !s.upgrades?.includes(m.needs));
  const ings = Object.entries(D.buildings.supplies).filter(([k, v]) => v.ingredient && s.supplies?.[k]).map(([k]) => k);
  const supplies = ['fish', 'veg', 'eggs', 'honey', ...ings].map(k => `${supplyName(k)} ${s.supplies?.[k] || 0}`).join(' · ');
  const ol = orders(s), oready = ol.filter((o, i) => !whyNotOrder(s, i)).length;
  const tabs = `<div class="chips tabs"><button class="chip ${tavernTab === 'table' ? 'on' : ''}" data-tvtab="table">Table and menu</button><button class="chip ${tavernTab === 'orders' ? 'on' : ''}" data-tvtab="orders">Order board <span class="muted">${ol.length}</span>${oready ? ` <span class="good">${oready} ready</span>` : ''}</button><button class="chip ${tavernTab === 'feast' ? 'on' : ''}" data-tvtab="feast">Town feast${feastRuns(s) ? ` <span class="muted">${feastRuns(s)}</span>` : ''}</button></div>`;
  if (tavernTab === 'orders') return tabs + ordersHtml(costLine);
  if (tavernTab === 'feast') return tabs + feastHtml();
  return tabs + `<p class="small">In your supplies: ${supplies}. Fish come from the pond. For Vegetables, Eggs and Honey, press Build in town and put up a Vegetable Patch, a Chicken Coop or a Beehive (Farm and food tab). Monsters in the dungeons drop the rest, like Goblin Peppers in the Warren and Briar Mushrooms in the Briarwood.${more ? ` Every meal lasts ${more} more run${more > 1 ? 's' : ''}${smokeRuns(s) ? smokeRuns(s) < more ? ', thanks to your Smokehouse and Hilde being fond of you' : ', thanks to your Smokehouse' : ', since Hilde\'s fond of you'}.` : ''}</p>
    ${table}${hildeSpecialHtml()}<h3>Menu</h3>${menuHtml(s, card)}
    ${later.length ? `<p class="qsep muted small">Later: with Tobin's tavern kitchen, Hilde can also make ${later.map(([, m]) => esc(m.name)).join(', ')}.</p>` : ''}`;
}

function menuHtml(s, card) {
  const list = menu(s);
  if (!menuOrder || list.some(([id]) => !(id in menuOrder))) menuOrder = Object.fromEntries(list.map(([id]) => [id, !whyNotCook(s, id)]));
  const now = list.filter(([id]) => menuOrder[id]), short = list.filter(([id]) => !menuOrder[id]), group = l => `<div class="quests">${l.map(card).join('')}</div>`;
  return `${now.length ? group(now) : ''}${short.length ? `${now.length ? '<p class="qsep muted small">You\'re short of something for these.</p>' : ''}${group(short)}` : ''}`;
}
// The town feast: gold for goodwill and a few runs of better loot.
function feastHtml() {
  const s = G.save, F = D.gold.feast, on = feastRuns(s), price = feastPrice(s);
  return `<p class="small">Pay for everyone's supper. You'll find rare and unique gear twice as often on your next ${F.runs} runs, because people will tell you anything after a good meal. ${s.mayor ? `Everyone in town also likes you a little more (+${F.opinion}).` : 'If you were ever mayor, it would do your standing some good too.'}</p>
    <div class="quest ${!on && s.gold >= price ? 'ready' : ''}"><b>Feed the whole town</b> <span class="muted small">· ${big(price)} gold</span>
      <p class="muted small">${on ? `They're still talking about the last one. Its bonus lasts ${on} more run${on === 1 ? '' : 's'}.` : 'Hilde will need a day, every table in town and the Miller\'s barn.'} Each one costs more than the last.</p>
      <button data-feast="1" ${on ? 'disabled title="Wait until people are hungry again"' : s.gold < price ? 'disabled title="You can\'t afford it"' : ''}>Hold a feast</button></div>`;
}

function potionShelf() {
  const s = G.save, cons = D.items.consumables;
  const rows = Object.keys(cons).filter(id => (s.potions[id] || 0) > 0)
    .map(id => `<li>${esc(cons[id].name)}: ${s.potions[id]} (you take ${Math.min(s.potions[id], potionCap(id))}, ${Math.max(0, s.potions[id] - potionCap(id))} stay here)</li>`);
  return `<h3>Potion shelf</h3>${rows.length ? `<ul class="small">${rows.join('')}</ul>` : '<p class="muted small">No potions. The market sells them.</p>'}
    <p class="muted small">You carry up to ${Object.keys(cons).map(id => `${potionCap(id)} ${cons[id].name}${potionCap(id) === 1 ? '' : 's'}`).join(', ')} into a dungeon, and top up from this shelf each time you set out.</p>
    ${supplyBox()}`;
}
// A supply's little picture, or a dot of its colour if the art hasn't loaded.
function supIcon(id) {
  const v = D.buildings.supplies[id], u = v && iconURL(v.icon, v.color);
  return u ? `<img class="sicon" src="${u}" alt="">` : `<span class="dot" style="background:${esc(v?.color || '#888')}"></span>`;
}

// Building supplies, one kind from each dungeon.
function supplyBox() {
  const s = G.save, rows = Object.entries(D.buildings.supplies).filter(([id]) => (s.supplies?.[id] || 0) > 0)
    .map(([id, v]) => `<li>${supIcon(id)} ${esc(v.name)}: ${s.supplies[id]} <span class="muted">from ${esc(v.from || D.dungeons[v.dungeon]?.name)}</span></li>`);
  return `<h3>Supplies</h3>${rows.length ? `<ul class="small">${rows.join('')}</ul>` : '<p class="muted small">None yet. Every dungeon drops its own.</p>'}
    <p class="muted small">For putting up buildings in town${canBuild() ? `: press Build${touchy ? '' : ' (<kbd>B</kbd>)'} outside` : ', once Tobin the carpenter has set up shop'}.</p>`;
}

// A cottage panel's count goes in its title: Gear sets · 2 of 10.
function placeCount(p) {
  const s = G.save;
  if (p.id !== 'home') return '';
  if (p.only === 'sets') return ` <span class="muted">· ${(s.gearSets || []).length} of ${setLimit(s)}</span>`;
  if (p.only === 'saved') return ` <span class="muted">· ${(s.vault || []).length} of ${vaultSize(s)}</span>`;
  if (p.only === 'gear' || p.only === 'bucket') return ` <span class="muted">· ${s.stash.length} in your stash${s.stash.length >= D.tuning.stashMax * 0.8 ? ` of ${D.tuning.stashMax}` : ''}</span>`;
  return '';
}

function homeHtml() {
  const s = G.save, L = levelFor(s.totalXp);
  if (homeSel && !findItem(homeSel)?.it && !homeSel.startsWith('slot:')) homeSel = null;
  const vault = s.vault || [], panel = place?.only || 'gear';
  // The gear stand has the slot chips and no more. Sorting (it comes with the loot bucket) and the stat filter
  // (Tobin's lens) are for the bucket and the storage chest; the rarity chips are the bucket's own.
  const list = panel === 'saved' ? vault : s.stash;
  const slots = D.gear.slots.filter(sl => list.some(i => i.slot === sl));
  const uniq = panel !== 'bucket' && list.length > 12 && list.some(i => i.unique); // the bucket has rarity chips of its own
  if (homeFilter !== 'all' && !slots.includes(homeFilter) && !(uniq && homeFilter === 'unique')) homeFilter = 'all';
  if (!hasUpgrade(s, 'shelves')) homeSort = 'new';
  const full = panel !== 'gear', sorts = full && hasUpgrade(s, 'shelves'), stats = full && hasUpgrade(s, 'lens') ? statsOn(list) : [];
  const bk = bucketRules(s), rarities = panel === 'bucket' ? Object.keys(D.gear.rarity).filter(r => list.some(i => i.rarity === r) || bk.rar.includes(r)) : [];
  if (!stats.includes(homeStat)) homeStat = '';
  const pick = l => panel === 'bucket' ? bucketShown(s) : sortGear(l.filter(i => (homeFilter === 'all' || homeFilter === 'unique' && i.unique || i.slot === homeFilter) && (!homeStat || i.stats?.[homeStat])), sorts ? homeSort : 'new'), kinds = l => homeFilter === 'weapon' && (!sorts || homeSort === 'new') ? byKind(l) : l;
  // Gear that beats what's equipped comes first at the stand, with a mark on it.
  const ups = new Set(panel === 'gear' ? upgrades(s).map(it => it.uid) : []), first = l => ups.size ? [...l.filter(it => ups.has(it.uid)), ...l.filter(it => !ups.has(it.uid))] : l;
  const grid = first(kinds(pick(list))).map(it => `<button class="sitem ${homeSel === it.uid ? 'sel' : ''}${panel === 'bucket' && sellOut.has(it.uid) ? ' out' : ''}" draggable="${panel !== 'bucket'}" data-hsel="${esc(it.uid)}" title="${esc(it.name)}" style="border-color:${esc(rarityColor(it))}">
      ${icon(it)}<span class="ilvl">${it.ilvl || ''}</span>${ups.has(it.uid) ? BETTER : ''}${setsWith(s, it.uid).length ? '<span class="lock" title="In a gear set">★</span>' : ''}</button>`).join('');
  const tools = `${slots.length > 1 ? `<div class="chips">${['all', ...slots].map(sl => `<button class="chip ${homeFilter === sl ? 'on' : ''}" data-hfilter="${esc(sl)}">${sl === 'all' ? 'All' : esc(KIND_NAMES[sl] || SLOT_NAMES[sl])}</button>`).join('')}${uniq ? `<button class="chip ${homeFilter === 'unique' ? 'on' : ''}" data-hfilter="unique">Uniques</button>` : ''}</div>` : ''}
      ${rarities.length ? `<div class="chips">${['all', ...rarities].map(r => `<button class="chip ${(r === 'all' ? !bk.rar.length : bk.rar.includes(r)) ? 'on' : ''}" data-hrarity="${r}">${r === 'all' ? 'Any rarity' : r === 'normal' ? 'Plain' : esc(r[0].toUpperCase() + r.slice(1))}</button>`).join('')}</div>` : ''}
      ${panel === 'bucket' && s.stash.length ? `<div class="row hsort"><span class="muted small">Only</span>${pickUnder('lvl', bk.lvl, 'Any level', n => `Under level ${n}`, levelSteps(s.stash))}${pickUnder('worth', bk.worth, 'Any price', n => `Worth under ${n}g`, [5, 10, 25, 50, 100, 250, 500])}</div>` : ''}
      ${sorts || stats.length ? `<div class="row hsort">${sorts ? `<span class="muted small">Sort</span>${Object.entries(SORTS).map(([k, n]) => `<button class="chip ${homeSort === k ? 'on' : ''}" data-hsort="${k}">${n}</button>`).join('')}` : ''}
        ${stats.length ? `<select id="hstat" aria-label="Only gear with this stat"><option value="">Any stat</option>${stats.map(k => `<option value="${k}" ${homeStat === k ? 'selected' : ''}>${esc(STAT_NAMES[k])}</option>`).join('')}</select>` : ''}</div>` : ''}`;
  const looks = D.sprites.looks || [D.sprites.player];
  const panels = {
    // Your gear: the paper doll and your numbers on the left, the stash on the right. Drag gear onto a slot to equip it.
    gear: () => `<div class="hcols home">
      <div class="hworn">${dollHtml(homeSel, 'hsel')}<h3>${esc(s.name || 'You')}, at character level ${L}</h3>${statFacts()}${xpFacts()}</div>
      <div class="hstash">${detailBox(homeDetail())}${tools}
        ${s.stash.length ? `${standSaleHtml(ups.size)}${s.stash.length >= 100 && hasUpgrade(s, 'shelves') ? '<p class="muted small">That\'s a lot of gear. Your loot bucket can pick what to sell and what to keep.</p>' : ''}` : ''}
        ${s.stash.length ? (grid ? `<div class="sgrid">${grid}</div>` : '<p class="muted small">Nothing in your stash matches.</p>') : '<p class="muted small">Empty. Gear you carry home from a run ends up here, unless you were carrying it when you fell.</p>'}
        ${s.stash.length > 5 && can('workshop') && !hasUpgrade(s, 'shelves') ? '<p class="muted small">Tobin can build you a loot bucket, for picking what sells by rarity, slot, level or price.</p>' : ''}</div></div>`,
    // The loot bucket: the sale on the left, where it stays put, and the stash with every filter on the right.
    bucket: () => `<div class="hcols home bucket"><div class="hworn">${bucketSaleHtml()}${bucketDetail()}</div>
      <div class="hstash">${tools}${s.stash.length ? (grid ? `<div class="sgrid">${grid}</div>` : '<p class="muted small">Nothing in your stash matches.</p>') : '<p class="muted small">Empty. Gear you carry home from a run ends up in here.</p>'}</div></div>`,
    look: () => `<form id="youform" class="row"><input id="yname" maxlength="20" placeholder="Your name" value="${esc(s.name || '')}" autocomplete="off"><button>Save</button></form>
      <div class="looks">${looks.map((c, i) => `<button class="look ${(s.look || 0) === i ? 'sel' : ''}" data-look="${i}" title="Look ${i + 1}"><img src="${iconURL(c, '#4fe3c1')}" alt="Look ${i + 1}"></button>`).join('')}</div>`,
    sets: () => gearSetsHtml(),
    saved: () => `${detailBox(homeDetail())}${tools}
      ${vault.length ? (grid ? `<div class="sgrid">${grid}</div>` : '<p class="muted small">Nothing saved matches.</p>') : '<p class="muted small">Empty. Pick something in your stash at the gear stand and Save it to keep it here for good. Nothing in here is ever sold.</p>'}`,
    shelf: () => potionShelf(),
    fish: () => fishLogHtml(),
  };
  return panel === 'gear' ? panels.gear() : `<div class="solo">${(panels[panel] || panels.gear)()}</div>`;
}

// Gear sets: save what you've got equipped under a name, and put the whole lot back on in one go.
function gearSetsHtml() {
  const s = G.save, sets = s.gearSets || [], on = wornSet(s), any = Object.values(s.equip).some(Boolean), full = sets.length >= setLimit(s);
  const rows = sets.map((set, i) => `<div class="row gset ${on === i ? 'on' : ''}"><span class="grow"><b>${esc(set.name)}</b>
      <span class="muted small">${Object.keys(set.equip).length} item${Object.keys(set.equip).length === 1 ? '' : 's'}${on === i ? ' · equipped' : ''}</span></span>
      ${on === i ? '' : `<button data-gsetwear="${i}">Equip</button>`}
      <button class="link" data-gsetsave="${i}" ${any ? '' : 'disabled'} title="Replace this set with what you have equipped now">Save over</button>
      <button class="x" data-gsetdel="${i}" aria-label="Delete ${esc(set.name)}">✕</button></div>`).join('');
  return `${rows || '<p class="muted small">None yet. Save an outfit for each job, say one for fighting and one for gold farming, and swap between them here.</p>'}
    ${full ? '<p class="muted small">Your rack is full. Save over a set, or ask Tobin for a bigger rack.</p>'
      : `<form id="gsetform" class="row"><input id="gsetname" maxlength="24" placeholder="Name this outfit" autocomplete="off"><button ${any ? '' : 'disabled'}>Save what I have equipped</button></form>`}
    <p class="muted small">What a set isn't wearing waits in Saved items, where it's never sold.</p>`;
}

// The picked item sits at the top of the item list, so its buttons are next
// to what you clicked. Nothing picked, no box.
// An item and what it would replace, side by side when there's room.
const pair = (item, now) => now ? `<div class="dpair"><div>${item}</div><div class="dnow">${now}</div></div>` : item;
const detailBox = html => html ? `<div class="hdetail">${html}</div>` : '';

// The picked item: its lines, what wearing it would change, and what it would replace.
function homeDetail() {
  const f = homeSel && findItem(homeSel);
  if (homeSel === 'slot:weapon' && !f?.it) return `<h3>Weapon · bare hands</h3>${unarmedNote()}`;
  if (!f?.it) return '';
  const { it, slot } = f;
  if (slot) return `<h3>Equipped · ${esc(SLOT_NAMES[slot])}</h3>${itemHtml(it, `<button data-unequip="${esc(slot)}">Unequip</button>`)}`;
  const now = nowWorn(it), s = G.save;
  const inSets = setsWith(s, it.uid), setNote = inSets.length ? `<p class="muted small">In your ${andList(inSets.map(n => `"${esc(n)}"`))} set${inSets.length > 1 ? 's' : ''}.</p>` : '';
  if (f.vault) return pair(`<h3>Saved item</h3>${itemHtml(it, `${equipButtons(it, 'equip')}<button data-fromvault="${esc(it.uid)}" ${inSets.length ? 'disabled title="A gear set uses it"' : ''}>Take out</button>`, compares(it) + setNote)}`, now);
  const room = vaultSize(s) - (s.vault || []).length;
  const save = vaultSize(s) ? `<button data-tovault="${esc(it.uid)}" ${room > 0 ? '' : 'disabled title="Saved items is full"'}>Save</button>` : '';
  return pair(`<h3>From your stash</h3>${itemHtml(it, `${equipButtons(it, 'equip')}${save}<button data-sell="${esc(it.uid)}">Sell · ${sellPrice(it)}g</button>`, compares(it) + setNote)}`, now);
}

// The loot bucket: narrow your stash down with the filters, then sell what's showing in one go. Click an item
// for a look at it, and leave it out if you want it kept. Saved items and anything in a gear set never show here. It asks once before it sells.
let sellArmed = false, sellOut = new Set(), kept = []; // kept: what the bucket left out on its own when you opened it
// What the bucket's set to, kept in the save so it's the same next time: rarities (none means any), level under, price under.
const bucketRules = s => ({ rar: [], lvl: 0, worth: 0, ...s.bucket });
const levelSteps = list => { const top = Math.max(0, ...list.map(i => i.ilvl || 0)), step = top > 40 ? 10 : 5, out = []; for (let n = step; n < top + step; n += step) out.push(n); return out; };
const pickUnder = (key, now, any, say, steps) => `<select data-under="${key}" aria-label="${any}"><option value="0">${any}</option>${[...new Set([...steps, ...(now ? [now] : [])])].sort((a, b) => a - b).map(n => `<option value="${n}" ${n === now ? 'selected' : ''}>${say(n)}</option>`).join('')}</select>`;

// The gear stand has one plain sale: everything you haven't got equipped. It asks first, and the answer goes in the
// line underneath, so nothing moves. Choosing what goes is the loot bucket's job.
let armedAt = 0;
const standSale = s => s.stash.filter(i => !i.made && !forQuest(s, i) && !setsWith(s, i.uid).length); // what you had made, your gear sets and a quest's weapon stay
function standSaleHtml(better) {
  const s = G.save, list = standSale(s), n = list.length, gold = list.reduce((t, i) => t + sellPrice(i), 0), uniq = list.filter(i => i.rarity === 'unique').length;
  const might = sellArmed ? holdBack(s, gainsFrom(s)).filter(i => i.rarity !== 'unique' && list.includes(i)).length : 0;
  const also = [might && `${might} might beat what you've got on`, uniq && `${uniq} ${uniq === 1 ? 'is' : 'are'} unique`].filter(Boolean).join(', and ');
  return `<div class="row standsell">${sellArmed && n ? `<button id="standyes" class="danger">Yes, sell ${n === 1 ? 'it' : `all ${n}`}</button><button id="sellcancel">Cancel</button>`
    : `<button id="standsell" ${n ? '' : 'disabled'}>Sell all ${n} unequipped · ${gold.toLocaleString('en')}g</button>`}${touchy ? '' : '<span class="sellbox">Drop one here to sell it</span>'}</div>
    <p class="muted small standline">${sellArmed && n ? `<span class="warnline">${also ? `Careful: ${also}.` : `That's everything you haven't got equipped${s.stash.some(i => i.made) ? ', apart from what you had made' : ''}.`}</span>`
    : `${touchy ? 'Hold an item to drag it, or tap it twice to equip it.' : ''}${better ? BETTER_NOTE : ''}`}</p>`;
}
const bucketFor = () => bucketShown(G.save).filter(i => !sellOut.has(i.uid));
function bucketShown(s) {
  const stat = hasUpgrade(s, 'lens') ? homeStat : '', bk = bucketRules(s);
  return sortGear(s.stash.filter(i => !setsWith(s, i.uid).length && (homeFilter === 'all' || i.slot === homeFilter) && (!bk.rar.length || bk.rar.includes(i.rarity))
    && (!bk.lvl || (i.ilvl || 0) < bk.lvl) && (!bk.worth || sellPrice(i) < bk.worth) && (!stat || i.stats?.[stat])), homeSort);
}
function bucketSaleHtml() {
  const list = bucketFor(), n = list.length, all = bucketShown(G.save).length, gold = list.reduce((t, i) => t + sellPrice(i), 0);
  const shown = new Set(bucketShown(G.save).map(i => i.uid)), left = kept.filter(i => sellOut.has(i.uid) && shown.has(i.uid)), better = left.filter(i => !i.made).length;
  const kinds = Object.keys(D.gear.rarity).map(r => [r, list.filter(i => i.rarity === r).length]).filter(([, k]) => k);
  return `<div class="sellrow"><h3>Sell what's showing</h3>
    <p>${n} item${n === 1 ? '' : 's'} for <b>${gold.toLocaleString('en')}g</b>${all > n ? ` <span class="muted small">· ${all - n} left out</span>` : ''}</p>
    ${left.length ? `<p class="muted small">Not selling ${[better && `${better} piece${better > 1 ? 's' : ''} that might beat what you've got on`, left.length > better && 'what you had made'].filter(Boolean).join(', or ')}. Click one to change that.</p>` : ''}
    <p class="muted small">${kinds.length ? kinds.map(([r, k]) => `${k} ${r === 'normal' ? 'plain' : r}`).join(', ') : 'Nothing to sell.'}</p>
    ${sellArmed && n ? '<button id="sellall" class="danger">Yes, sell them</button> <button id="sellcancel">Cancel</button>' : `<button id="sellarm" ${n ? '' : 'disabled'}>Sell ${n === 1 ? 'it' : `all ${n}`}</button>`}</div>`;
}
function bucketDetail() {
  const f = homeSel && findItem(homeSel);
  if (!f?.it || f.slot || f.vault) return '<p class="muted small">Click an item for a closer look, or to leave it out of the sale.</p>';
  const { it } = f, out = sellOut.has(it.uid), room = vaultSize(G.save) - (G.save.vault || []).length;
  return `<div class="hdetail">${itemHtml(it, `<button data-sellout="${esc(it.uid)}">${out ? 'Put it back in' : 'Leave it out'}</button>${vaultSize(G.save) ? `<button data-tovault="${esc(it.uid)}" ${room > 0 ? '' : 'disabled title="Saved items is full"'}>Save</button>` : ''}<button data-tostand="${esc(it.uid)}">Try it at the gear stand</button>`, compares(it))}</div>`;
}

const SLOT_NAMES = { weapon: 'Weapon', offhand: 'Offhand', helmet: 'Helmet', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', ring: 'Left ring', ring2: 'Right ring', amulet: 'Amulet' };
// A kind of item, where it differs from the slot's name (the cottage's filters).
const KIND_NAMES = { ring: 'Ring' };
function smithHtml() {
  const s = G.save, price = gamblePrice(s), last = s.stash.find(it => it.uid === s.smithLast);
  if (!can('forge')) return `<h3>The forge</h3><p class="muted small">Cold, and has been since the smith left. ${can('workshop') ? 'Tobin could get it going again, and the smith would come back.' : 'Someone handy could get it going again.'}</p>`;
  return `<h3>The smith <span class="muted">· item level ${smithIlvl(s)}, going by the deepest dungeon you've cleared</span></h3>
    <div class="chips tabs"><button class="chip ${smithTab === 'try' ? 'on' : ''}" data-smtab="try">Take a chance · ${big(price)}g</button><button class="chip ${smithTab === 'order' ? 'on' : ''}" data-smtab="order">Order one made · ${big(commissionPrice(s))}g</button></div>
    ${smithTab === 'order' ? commissionHtml(s) : `<p class="muted small">Press a slot to pay, and he brings out something for it, sight unseen. It's always magic or better. To pick what you get, use Order one made: that's always a rare, with one bonus you choose.</p>
    <div class="chips gamble">${D.gear.slots.map(sl => `<button class="chip" data-gamble="${sl}" ${s.gold < price ? 'disabled' : ''}>${sl === "ring" ? "Ring" : SLOT_NAMES[sl]}</button>`).join('')}</div>`}
    ${smithLastHtml(s, last)}
    ${enchantHtml(s)}
    <h3>What you have equipped</h3><ul class="wornlist">${D.gear.slots.flatMap(sl => sl === 'ring' ? ['ring', 'ring2'] : [sl]).map(sl => {
      const it = s.equip[sl];
      return `<li><span class="muted">${esc(SLOT_NAMES[sl])}</span> ${it ? `<b style="color:${esc(rarityColor(it))}">${esc(it.name)}</b> <span class="muted small">item level ${it.ilvl || '?'}</span>` : '<span class="muted">nothing</span>'}</li>`; }).join('')}</ul>`;
}
// A commission: a rare of the kind you pick, with one bonus you pick. It starts on the kind you've got on.
let smithTab = 'try', commSlot = 'weapon', commKind = '', commBonus = '';
function commissionHtml(s) {
  const price = commissionPrice(s), kinds = commissionKinds(commSlot), ilvl = smithIlvl(s);
  if (!kinds.includes(commKind)) commKind = [s.equip[commSlot]?.base, kinds[0]].find(k => kinds.includes(k));
  const list = commissionBonuses(commKind);
  if (!list.some(([id]) => id === commBonus)) commBonus = '';
  return `<p class="muted small">Always a rare. You pick what it is and one bonus, and the rest is up to him. Taking chances until you get a rare costs about the same, but you don't get to pick.</p>
    <div class="chips comm">${D.gear.slots.map(sl => `<button class="chip ${sl === commSlot ? 'on' : ''}" data-comslot="${sl}">${sl === 'ring' ? 'Ring' : SLOT_NAMES[sl]}</button>`).join('')}</div>
    <div class="chips comm">${kinds.map(k => `<button class="chip ${k === commKind ? 'on' : ''}" data-comkind="${esc(k)}">${esc(D.gear.bases[k].name)}${D.gear.bases[k].twoHanded ? ' <span class="muted">two-handed</span>' : ''}</button>`).join('')}</div>
    <div class="chips comm">${list.map(([id]) => `<button class="chip ${id === commBonus ? 'on' : ''}" data-combonus="${esc(id)}">${esc(affixLine({ affixes: [id], ilvl }, 0))}</button>`).join('')}</div>
    <button data-comgo="1" ${!commBonus ? 'disabled title="Pick a bonus first"' : s.gold < price ? 'disabled title="You can\'t afford it"' : ''}>Order it · ${big(price)}g</button>`;
}
// The Trader: one named item at a time, and crates of supplies.
let traderTab = 'cart';
function traderHtml() {
  const s = G.save, c = cart(s), left = cartLeft(s);
  const tabs = `<div class="chips tabs"><button class="chip ${traderTab === 'cart' ? 'on' : ''}" data-trtab="cart">On the cart</button><button class="chip ${traderTab === 'crates' ? 'on' : ''}" data-trtab="crates">Crates</button></div>`;
  if (traderTab === 'crates') {
    const n = cratesLeft(s);
    return `${tabs}<p class="small">Supplies from the dungeons you've cleared, for a lot more than they're worth. She has ${n} of ${D.gold.crates.most} left${n < D.gold.crates.most ? `, and gets ${D.gold.crates.perFloor} more in for every floor you clear` : ''}.</p>
      <ul class="wornlist crates">${crateKinds(s).map(id => { const p = cratePrice(id), can1 = n > 0 && s.gold >= p;
        return `<li><span>${supIcon(id)} <b>${esc(supplyName(id))}</b> <span class="muted small">you have ${s.supplies?.[id] || 0} · ${p}g each</span></span><span class="potbtns"><button data-crate="${id}:1" ${can1 ? '' : 'disabled'}>Buy 1</button><button data-crate="${id}:5" ${n > 1 && s.gold >= p * Math.min(5, n) ? '' : 'disabled'}>Buy ${n > 1 ? Math.min(5, n) : 5}</button></span></li>`; }).join('')}</ul>`;
  }
  const price = cartPrice(c.item), next = `${left} trip${left === 1 ? '' : 's'}`;
  if (c.sold) {
    const inStash = s.stash.find(it => it.uid === c.item.uid);
    return `${tabs}<h3>Sold, to you</h3>${inStash ? pair(itemHtml(inStash, equipButtons(inStash, 'equip'), compares(inStash)), nowWorn(inStash)) : ''}<p class="muted small">She'll have something else in ${next} home.</p>`;
  }
  return `${tabs}<h3>${big(price)} gold <span class="muted">· ${c.held ? 'held for you' : `here for ${next} home`}</span></h3>
    <p class="small">"${esc(D.gold.cart.lines[c.line] || D.gold.cart.lines[0])}"</p>
    ${pair(itemHtml(c.item, `<button data-cartbuy="1" ${s.gold < price ? 'disabled title="You can\'t afford it"' : ''}>Buy · ${big(price)}g</button><button data-carthold="1">${c.held ? 'Let it go' : 'Hold it for me'}</button>`, compares(c.item)), nowWorn(c.item))}
    <p class="muted small">Holding it is free, and she'll keep it until you decide.</p>`;
}
// The plinth in the square, and whoever's on it (you).
function statueHtml() {
  const s = G.save, n = nextStatue(s), size = statueSize(s), now = D.gold.statue.sizes[size - 1];
  return `${now ? `<h3>${esc(now.name)}</h3><p class="plaque">${s.statue.line ? esc(s.statue.line) : '<span class="muted">The plaque is blank.</span>'}</p>
      <form id="plaqueform"><input id="plaque" maxlength="${D.gold.statue.maxLine}" value="${esc(s.statue.line || '')}" placeholder="What should it say?" aria-label="What the plaque says"> <button>Carve it</button></form>` : '<p class="small">It\'s just a plinth, for now.</p>'}
    ${n ? `<h3>${size ? 'Go bigger' : 'Put yourself on it'}</h3><div class="quests"><div class="quest ${s.gold >= n.gold ? 'ready' : ''}"><b>${esc(n.name)}</b> <span class="muted small">· ${big(n.gold)} gold</span><p class="muted small">${esc(n.desc)}</p><button data-statue="1" ${s.gold < n.gold ? 'disabled title="You can\'t afford it"' : ''}>Commission it</button></div></div>
      <p class="muted small">It doesn't do anything, but people in town will have something to say about it.</p>` : '<p class="muted small">That\'s as big as they go. The council checked.</p>'}`;
}
// Upstairs: mend the stairs, then buy things for the room.
function upstairsHtml() {
  const s = G.save, U = D.gold.upstairs;
  const card = (id, it) => { const got = hasUp(s, id); return `<div class="quest ${!got && s.gold >= it.gold ? 'ready' : ''}"><b>${esc(it.name)}</b> <span class="muted small">· ${got ? 'yours' : `${big(it.gold)} gold`}</span><p class="muted small">${esc(it.desc)}</p>${got ? '' : `<button data-upstairs="${esc(id)}" ${s.gold < it.gold ? 'disabled title="You can\'t afford it"' : ''}>Buy</button>`}</div>`; };
  if (!hasUp(s, 'stairs')) return `<div class="quests">${card('stairs', U.stairs)}</div>`;
  const list = U.rooms.map(r => [r.id, r]), done = list.filter(([id]) => hasUp(s, id)).length;
  return `<p class="small">Things for the room upstairs. None of it does anything, it's just nice. You have ${done} of ${list.length}.</p><div class="quests">${list.map(([id, r]) => card(id, r)).join('')}</div>`;
}
// The enchanter's bench: rework one bonus on something you have equipped.
function enchantHtml(s) {
  if (!can('enchanter')) return '';
  const rows = D.gear.slots.flatMap(sl => sl === 'ring' ? ['ring', 'ring2'] : [sl]).map(sl => s.equip[sl]).filter(it => it?.affixes?.length);
  if (!rows.length) return '<h3>Rework a bonus</h3><p class="muted small">Nothing you have equipped has a bonus he can rework.</p>';
  return `<h3>Rework a bonus</h3><p class="muted small">Pick a bonus and he swaps it for another that slot can have, sight unseen. Each rework on the same item costs half again as much as the last.</p>
    <ul class="wornlist enchant">${rows.map(it => { const p = enchantPrice(it), slot = Object.keys(s.equip).find(k => s.equip[k] === it);
      return `<li><b style="color:${esc(rarityColor(it))}">${esc(it.name)}</b> <span class="muted small">${p}g a rework${it.enchants ? ` · reworked ${it.enchants}×` : ''}</span><div class="chips">${it.affixes.map((_, i) =>
        `<button class="chip" data-enchant="${esc(slot)}:${i}" ${s.gold < p ? 'disabled' : ''}>${esc(affixLine(it, i))}</button>`).join('')}</div></li>`; }).join('')}</ul>`;
}
// What he just brought out, next to what it would replace, with Equip and Sell.
// Once it's equipped it says so; anything it pushed off goes to the cottage.
function smithLastHtml(s, last) {
  if (!last) {
    const on = Object.values(s.equip).find(it => it?.uid === s.smithLast);
    return on ? `<p class="muted small">Equipped: ${esc(on.name)}. Whatever it replaced is in your cottage.</p>` : '';
  }
  return `<h3>He brings out</h3>${pair(itemHtml(last, `${equipButtons(last, 'equip')}<button data-sell="${esc(last.uid)}">Sell · ${sellPrice(last)}g</button>`, compares(last)), nowWorn(last))}`;
}

function helpHtml() {
  return `<ul class="help">
      <li><kbd>WASD</kbd> or the arrow keys move you, with <kbd>Q E Z C</kbd> for diagonals. You can also click or tap where you want to go.</li>
      <li>Walk into an enemy to hit it, or into a person to talk to them. <kbd>1</kbd>–<kbd>${BAR_SIZE}</kbd> use the abilities on your bar, and <kbd>Space</kbd> waits a turn.</li>
      <li><kbd>Enter</kbd> takes the stairs, the way home or a shrine when you're standing on one.</li>
      <li><kbd>H</kbd> drinks a Health Potion, <kbd>M</kbd> a Mana Potion, and <kbd>T</kbd> reads an Escape Scroll home.</li>
      <li>In a dungeon, <kbd>B</kbd> opens your bag. In town it opens build mode, once Tobin the carpenter is set up.</li>
    </ul>
    <p>New here? Clear the Goblin Warren, then talk to the Guard Captain by the market. Anyone with a ! over their head has something for you.</p>
    <p>The guide in the Menu${touchy ? '' : ' (<kbd>O</kbd>)'} covers the rest, from Auto and Idle to building up the town.</p>`;
}

// The full guide, opened from the Menu.
const andList = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
function guideHtml() {
  const cap = D.tuning.potionCap || {}, tl = D.talents, per = tl.perTier ?? 3, T = D.tuning;
  const pct = v => `${Math.round(v * 100)}%`;
  // Only what's open to you: sections and paragraphs about parts of town you haven't reached yet are left out.
  const g = G.save || {}, up = k => !!globalThis.GQ_UNLOCK_ALL || !!g.upgrades?.includes(k);
  const heads = [], sec = (h, ps, show = true) => { ps = ps.filter(Boolean); if (!show || !ps.length) return ''; heads.push(h); return `<h3 id="g-${heads.length}">${h}</h3>${ps.map(x => `<p>${x}</p>`).join('')}`; };
  const spellClasses = andList(Object.values(D.classes).filter(c => c.perLevel?.spell).map(c => `the ${c.name}`));
  const body = sec('How it goes', [
      `You go down a dungeon, come home with gold, gear and supplies, and spend them in town. Each dungeon drops its own supply. Tobin the carpenter turns supplies into buildings. Some of them open new classes, some make Auto and Idle better, and some sit in the fields and give every run a small bonus.`,
      `A new dungeon usually takes a few tries by hand. Once you've outgrown it, Idle can farm it for you while you sort out your build. The next class is waiting in the next dungeon.`])
    + sec('Controls', [
      `Move with <kbd>WASD</kbd> or the arrow keys, or click or tap where you want to go, on the map or the minimap. <kbd>Q</kbd> <kbd>E</kbd> <kbd>Z</kbd> <kbd>C</kbd> move diagonally. Walk into an enemy to attack it and into a person to talk to them. <kbd>1</kbd>–<kbd>${BAR_SIZE}</kbd> use the abilities on your bar, and <kbd>Space</kbd> waits a turn.`,
      `Now and then a floor has a wayside shrine, a pale blue *. Stand on it and press <kbd>Enter</kbd> to pray, and pick one of three blessings, such as more Health, crit, gold or supplies, for the rest of the run. Auto and Idle walk past them. Runs you play mostly by hand (no more than a fifth of your moves on Auto) also bring home 15% more supplies.`,
      `<kbd>Enter</kbd> takes the stairs down, the way home or a shrine when you're standing on it. <kbd>H</kbd> drinks a Health Potion, <kbd>M</kbd> a Mana Potion, and <kbd>T</kbd> reads an Escape Scroll. In a dungeon <kbd>B</kbd> opens your bag; in town it opens build mode. <kbd>N</kbd>, <kbd>J</kbd> and <kbd>L</kbd> fold up the minimap, your objectives and the log. <kbd>O</kbd> opens this menu.`,
      `On a phone, press and hold any button on the bar to see what it does.`])
    + sec('Auto and Idle', [
      `None of this is there at the start. Tobin builds each piece at his workshop, under Adventuring, and each one needs the one before it: the trail map gives you Auto, then the practice dummy, potion belt and waymarkers build on it, and the tactics board and signal bell come last.`,
      `Hold <kbd>F</kbd>, or the Auto button, and the game plays for you until you let go. It fights whatever it can see, explores, picks things up and heads for the stairs once the floor is done.`,
      `With the waymarkers built, switch Mode to Idle on the Auto row above your bar. Then one tap plays the whole dungeon, stairs and the way home included, until you fall or press a key. With the signal bell you can turn Repeat on too, and Idle goes straight back in after every clear.`,
      `Left alone, Auto only swings your weapon. The practice dummy has it use the abilities on your bar too, in the order under your bar in the Training hall, and the tactics board adds conditions to each one. Heals only under half Health is a good start, and area attacks at the top that wait until they'd hit two or more. With the potion belt, you choose when it drinks and when it reads an Escape Scroll. All of these are in the Menu as well, and the Auto row has the quick ones.`,
      `How safe Idle is depends on your level. Monsters above you hit harder and take longer to kill, so idling a dungeon you've only just cleared is a gamble. Once you're ${T.idleSafe ?? 5} levels past its top, you're usually safe there. Some of the late dungeons are tougher than their level suggests, so your gear and talents count for a lot there.`,
      `Idle leaves each dungeon's boss to you the first time. It plays down to the boss's floor and stops there. Once you've cleared the dungeon, it does the whole thing.`])
    + sec('Health and mana', [
      `Health doesn't come back while you stand around. Each flight of stairs gives back ${pct(T.stairsHeal)} of your Health and ${pct(T.stairsMana)} of your mana, the Pilgrim's shrine fills both, and the rest comes from potions, heals and a few talents.`,
      `There are four kinds of class. Engines make mana, damage classes spend it, resilient ones heal you or build up Guard, and utility's everything else. You don't need one of each, but with no engine you'll run dry.`,
      `Every engine makes its mana a different way. A Warrior gets it from being hit, for example, and a Rogue from kills up close and critical hits. Staves and a few abilities give a little too. Waiting never does.`,
      `Guard takes hits before your Health does.`])
    + sec('Fighting', [
      `Armor knocks a share off every hit you take, up to ${pct(T.armorCap)}, and less against monsters above your level. Every hit does at least 1.`,
      `An ability that does its own damage instead of swinging your weapon is a Spell, and its tooltip says so. Spell power comes from gear and from levels in ${spellClasses}. It adds to every Spell and to any heal, Guard or Burning an ability gives. Spell damage from gear and talents makes Spells hit harder, but doesn't touch heals.`,
      `A Burning enemy takes damage every turn until the fire goes out. A dazed one loses its next turn. A Rooted enemy can't move, but it'll still hit you if you're next to it. Bleeding takes a little Health every turn for a few turns.`,
      `Elites have a name, a couple of special powers and a few followers of their own kind. Short of the boss, they're the toughest thing on a floor, and they drop better loot and a bundle of supplies.`])
    + sec('Gear', [
      `You can change gear for free whenever your bag is open. Nothing in the dungeon moves until you close it.`,
      `Monsters carry the loot, and they drop it when they die. Only gold lies on the floor, so a monster you walk past keeps whatever it had.`,
      `Gear comes as normal, magic, rare or unique. Some magic gear finds you more gold, XP or better drops, which is worth a gear set of its own for farming. Every boss has a unique of its own that only it drops, and a few more turn up anywhere. Ottilie's museum wants one of each.`,
      `A spare one-handed weapon can go in your off hand. Then every basic attack and weapon ability hits twice, the second time for ${pct(D.gear.offhandWeaponShare)} of the off hand's damage. Armor counts against each hit, so two small hits do less to a well-armored enemy than one big one.`,
      `A two-handed weapon takes both hands. Greataxes and mauls hit much harder, staves suit casters, and a tome in the off hand is a smaller dose of what a staff does. A bow shoots any enemy you can see within range, as long as no wall or bush is in the way.`,
      `Once Tobin has the forge going, the smith at the market will make you something for any slot. You pick the slot and pay, and he brings out whatever he's got, with better odds than a drop. Later on he can rework one bonus on an item you've equipped, for a price that goes up each time.`])
    + sec('Classes', [
      `The Adventurer is always with you, and its level is your character level. On top of it you get a class slot for each of your first three dungeon clears, and you choose what goes in them at the training hall.`,
      `New classes come from Tobin's buildings. Most of the class buildings bring a teacher to town, and the teacher's quest sends you to the next dungeon. Do it and the class is yours. Tobin lists them in the order you'll reach them, under In town. The rest are taught at the Guild Hall. Each teacher there wants to see that you've tried some other part of town, like the farm, the tavern or the Showground, and then they want paying.`,
      `XP is split evenly between the classes in your slots, and your character level gets all of it. A class learns new abilities over its first 40 levels or so. You can fit ${BAR_SIZE} on your bar.`,
      `Every class has three lessons in the Training hall, on the Practical tab. Each one's a single small room with a goal and a few turns to do it in. You're lent the class, so what level you are or what you've got on doesn't matter, and nothing in there is down to luck. The arrows show what everyone will do if you wait, and you can take back as many turns as you like. The second lesson opens at class level ${D.practical.levels[1]} and the third at ${D.practical.levels[2]}. Pass all three and you learn the class's last ability.`])
    + sec('Talents', [
      `Talent points start at character level ${tl.firstLevel}, and you have ${tl.maxPoints} by level ${T.maxLevel}. They come from one pool, which you spend in the Adventurer's tree and in the trees of the classes in your slots.`,
      `Each tree has 7 tiers. A tier opens once you've spent ${per} points per tier above it in that tree, so ${per} for tier 2 and ${6 * per} for tier 7, and the class is at the level the tier shows. Every tier past the first has a milestone talent that's free as soon as it opens. Tier 7's is the capstone, which also needs the class's capstone trial. Its teacher offers that once the class's building in town is at its third level.`,
      `The milestones in tiers 4 and 5 are the ones that change how you play. Most of them work for every class you have, so a Warrior's Blood Price will pay for a Mage's spells.`,
      `${tl.maxPoints} points take one tree to its capstone with plenty left over, but never two. Even ${per} points in a class gets you its first milestone. That can be reason enough to bring it along. Changing talents is free in town.`])
    + sec('Dungeons', [
      `The first three dungeons are a few floors each. After that they get much longer, which is where Idle earns its keep. There's a boss at the bottom of each one, and beating it clears the dungeon and opens the next. From the Ashen Bastion on, the road in is blocked too: Tobin has to build a way through first, like siege ladders or a causeway. They're big jobs, so plan on idling for the supplies and keeping your workshops busy. Once you're past the Bastion, Tobin's war drum gives those dungeons a Hard switch in the dungeon list: the monsters get as tough as ones a level above you, and they carry half again the supplies and a quarter more gold. Tobin's challenge board adds three more switches: a dry run (no potions), lights out (you see 3 tiles) and a swarm (twice the monsters). Clear a late dungeon with any of them on and you win its boss's trophy for that challenge, for the Feats wing at the museum. Every trophy you donate gives a small bonus.`,
      `From the Ashen Bastion on, each dungeon is hard in its own way, and the dungeon list tells you how. One is full of plate armor, another is one wolf after another. No single build is good at all of them, so when you keep falling, try a different class or two before you go looking for more levels. A gear set for each build makes that quick.`,
      `When a run's going badly, read an Escape Scroll and go home with what you've found. It works as long as no enemy can see you. If it keeps going badly, run an earlier dungeon a few times for levels and gear.`,
      `If you fall, you keep your XP, ${fallText(G.save)}. The rest is lost: other gear, supplies, quest items, the lot.${up('pocket2') ? '' : ` Tobin can sew you somewhere to hide a bit more.`} Quests and jobs keep their progress.`,
      `Each level takes about ${Math.round((D.tuning.xpGrowth.need - 1) * 100)}% more XP than the last, and stronger monsters pay more, so the fastest way to level is the deepest dungeon you can handle. Once you're more than ${D.tuning.xpGrowth.grace} levels above a monster, it pays ${Math.round((1 - D.tuning.xpGrowth.gap) * 100)}% less XP for each extra level, and the road out of town shows when a dungeon's kills are paying less. Old dungeons are still worth farming for supplies and gold.`])
    + sec('Town', [
      `You keep your gear and spare potions in your cottage. You carry at most ${cap.health ?? 3} Health Potions, ${cap.mana ?? 2} Mana Potions and ${cap.escape ?? 1} Escape Scroll into a dungeon, and the rest stay on the shelf to top you up next time, or Peg at the market buys them back. Drinking a potion doesn't take a turn. What you find on a run is yours once you're home. Your stash has room for ${D.tuning.stashMax} pieces, and past that Peg buys whatever's worth least each time you get back. Walk into your cottage to go inside. Each piece of furniture does one job: the gear stand is where you look over your stash and equip things (drag one onto a slot, or double-click it) or sell everything you haven't got equipped, the mirror your name and look, the loot bucket sells only what you pick, by rarity, slot, level or price, the gear rack keeps your gear sets, the storage chest your Saved items, the shelf your potions and supplies, and the creel your fish. Press Esc or walk out of the door to leave.`,
      `The training hall is where you set up your classes, your bar and your talents. The market sells potions. Once Tobin's put up the job board, it has hunts and clearing jobs for every dungeon you can reach, paying gold and XP. The XP goes to the classes you had on when you finished the job, so take a new class out with you if you want it to learn something.`,
      up('workshop') && `Tobin also sells a fishing rod. Walk into the pond in town to cast, and the catch comes in by itself: mostly junk at first, then perch, bream, pike and worse. Fish go into your supplies for the tavern. Now and then a rare fish bites, and it waits in your creel at home, where you can sell it to the Fisher or hang it on your trophy wall for a small bonus to every run. The Fisher keeps count, and every few dozen fish he gives you something, starting with a stool that keeps you casting until you move. Some dungeons with water have fishing spots too, marked by a fish in the water: walk into one with a rod to cast. Each cast takes a turn, the fish there are different, and what you catch comes home with you, unless you fall. Auto fishes a spot it can see once the fighting's done. Tobin can improve your rod, and at the creel in your cottage you can pick a dungeon ingredient as bait. When the float dips in the town pond, walk into it or press Space to strike for a heavier fish and a better shot at a rare one.`,
      up('rod') && `Once you have a rod, walking into the Fisher opens his page. He always has one challenge going, like five Bronze Bream, a Pike over a certain weight or a few catches at a dungeon spot. A finished challenge shows a ? over his head: hand it in for Fisher's Tokens, a little gold and some Fish, and he sets the next one straight away. If you leave a challenge, he swaps it for another after a few trips home. He spends tokens on crates of Fish, boxes of dungeon bait, a lucky float that doubles your rare odds for a while, extra trophy plaques and one ring he's very fond of.`,
      up('workshop') && `Tobin can also build a museum on the road out, past the market. Curator Ottilie wants one of everything: every fish and piece of junk you've caught, a trophy for every monster (25 kills, or 3 of a boss), the named items from the dungeons, and a big heap of every supply. Walk in and the wings are rows of glass cases, which fill with what you've given her. Walk into an empty case to see what goes there, or to donate it if you can; anything that costs you something asks twice. Ottilie, at the back, has the full list and a Donate all button. Each of her five wings gives every run a small bonus when it's half full, and more when it's done. A ? over the museum means something's ready to donate.`,
      up('museum') && `Ottilie also groups her cases into bundles, like the Goblin Warren room or Pond life, a handful of cases from any wing. Fill every case in a bundle and she pays its reward once: gold and supplies straight away, and for some a small bonus for good. The Bundles tab shows what each one still needs.`,
      up('workshop') && `Once Tobin rebuilds the tavern, Hilde cooks meals from Fish, Vegetables, Eggs and Honey. Monsters in the first six dungeons also start dropping ingredients for her, like Goblin Peppers in the Warren and Cave Crabs in Greyvein. Some of her dishes use up supplies from dungeons you've left behind, like Ore for Stone Soup and Peat for a Bog Bake, so those stop piling up. A meal gives your next few runs a bonus, like more XP or more Health. Once Tobin builds you a dumbwaiter, tick Keep it coming and she cooks another each time one runs out, as long as you keep her supplied. Every few trips she also has a special: a meal made with one particular rare fish, at twice the bonus. Bring her the fish, or sell it to her for twice what the Fisher pays. Vegetable Patches, Chicken Coops and Beehives in your fields grow the ingredients, and a Smokehouse makes every meal last longer. Once the tavern's up you can walk inside: Hilde's behind the bar, and the menu board, the stove and the bar all open her cooking page.`,
      up('tavern') && `Hilde also pins up orders from around town on the tavern\'s Order board: a few of one meal, wanted within a few trips home. She cooks them from your supplies and you get the money, plus goodwill with whoever ordered once you\'re mayor. Orders don\'t take a place at your table, and one you miss just comes down.`,
      up('workshop') && `Tobin's hoe lets you build Crop Plots in the fields. Walk into an empty plot to plant something, and it grows a little for every dungeon floor you clear, so a long run brings in more. Walk in again when it's ripe to pick it. Wheat, Wild Herbs and Turnips come first, and clearing dungeons opens more, from Briar Mushrooms to Healroot. Wells, Beehives, Scarecrows and Sprinklers next to a plot make it grow faster. A green + marks an empty plot, and a ! one that's ripe.`,
      up('hoe') && `Everything in the fields runs on the same clock: one tick for every dungeon floor you clear. Gardens, coops and workshops keep what they make in their own store, and a ! over a building means there's something to take. Walk in to take it.`,
      up('hoe') && `Workshops turn one supply into another: the Mill grinds Wheat into Flour, the Bakery bakes Flour into Bread, the Sawmill saws Timber into Planks, the Smelter melts Ore into Ingots, the Apothecary brews Herbs into Health Potions and the Still makes Mana Potions. After the Underways, the Mint strikes Ingots into Coin, which is only good for selling: point it at a Shipping Bin and ring it with Money Changers for a steady trickle of gold. Every building that handles goods has an input and an output, shown by the little bars along its bottom: blue for what's waiting to go in, orange for what's waiting to come out. A workshop only works on what's in its input, so walk in to open it up: you can put goods in, take them back out, collect what it made and see how long the next batch will take (a ? over it means it's short of something). Or let the farm do it. Anything that makes goods (a Thresher, a workshop, a garden or coop) faces a way, shown by its small orange arrow, and each floor it puts what it made into the building it faces, if that building takes it. Press R, or Turn, to aim one while you place it or after you've picked it. A Thresher picks ripe crops from the plots around it and replants them. A Hopper takes from the building behind it and puts into the one in front, a step a floor, so it can empty a crate or a crab pot. A Long Arm does the same over a gap of one tile. A Wooden Chute slides whatever's put into it along to the building it faces, so a line of chutes carries goods across the field. A Chute Fork sends what it gets out to its left and right in turn, so one line can feed two workshops. You can set a Hopper or Long Arm to carry one kind of thing only, and set any building that makes goods to hold its output, so you can keep a stack of Flour instead of baking it all. A Big Chest holds 150 things. After the Underways you can build a Handcart: put it touching some workshops and it loads them from your supplies, but only with what you can spare. Walk into it to say how much of each thing it leaves you. Some workshops need two or three things, so that's where chains meet: the Toolworks wants Planks and Ingots, and the Pie Oven wants Flour, Eggs and Preserves. The farm isn't optional for long. From the Grove on, Tobin's work needs something the farm makes as well as a dungeon supply: Planks, then Tools, then from the Bastion on a new good from each dungeon's own workshop (Fittings, Bricks, Lenses, Cold Stores, Restored Relics, Void Ingots). Each of those workshops opens when you clear its dungeon. The bigger plots of land come at the Grove, Cinderdeep and the Fen. A chain ends in a Storage Crate, for you to empty, a Storehouse, which sends goods straight to your supplies, or a Shipping Bin, which sells them. Plots round a Thresher facing a Mill, facing a Bakery, facing a Bin, makes gold while you're away. Take down a building with goods in it and they go to your supplies. Hold one, pick one or point at one in build mode and the tiles it reaches light up: blue for what it picks or takes from, orange for where it puts things, green for what a helper makes work better. Movers and helpers like Wells don't need you to reach them, and anything else can be reached on a corner, so you can pack a chain tight. Crab pots go on the edge of the pond and catch fish and crabs while you're away.`,
      up('workshop') && `Tobin builds you a switchboard in your cottage: one wall of levers for everything that works while you're out. Every gadget he makes gets a lever there, and so do your gear rules, the Auto and Idle settings and, once you're mayor, your deputy. Each gadget gets a chore done in a blink when you get home. An order bell has Peg top up your potions. A clockwork rod fishes the pond, and a pigeon post takes and cashes in jobs at the board. A clockwork valet fills empty gear slots from your stash; with its add-ons, it swaps in whatever suits your build better, by rules you set. Sorting hatches let you write gear rules: a list, read top to bottom, that sells or saves gear you bring home by rarity, level and stats. The first rule an item matches decides, and nothing better than what you have equipped is ever sold. A dumbwaiter keeps your meals coming, and a curio cart takes the museum anything it's missing. Late on, a route board sends Repeat through a list of dungeons in turn, and a wager box spends your gold above a floor you set at the smith. Walk up to the switchboard to pull the levers.`])
    + sec('Spending gold', [
      `The smith makes pieces to order as well: pick what it is and one bonus, and you get a rare with that bonus on it. It costs ${D.gold.commission.mult} times what a try does.`,
      `Once you've cleared ${esc(D.dungeons[D.gold.cart.after].name)}, the Trader by the east road sells one named item at a time, and you can see it before you pay. It changes every ${D.gold.cart.every} trips home, but she'll hold it for free if you ask. She also sells crates of supplies from dungeons you've cleared, up to ${D.gold.crates.most} at a time, and gets a few more in for every floor you clear. They cost a lot, so they're for when you're a few short.`,
      up('tavern') && `At the tavern, you can pay for a town feast: rare and unique gear turns up twice as often for ${D.gold.feast.runs} runs, and everyone likes you a little more if you're mayor. Each one costs more than the last.`,
      `The rest is just for you: a statue in the square (after ${esc(D.dungeons[D.gold.statue.after].name)}), and a room upstairs in your cottage, once you've paid to have the stairs mended.`,
    ])
    + sec('Pets', [
      "Tobin can build a pet house next to your cottage. Once it's up, a stray turns up on a dungeon floor now and then, marked with a little ♥. Walk into it and it follows you; get home and it moves in. If you fall, it bolts. Each dungeon has its own strays: ratlings in the Warren, wolf pups in the Briarwood, ember bats in the Cinderdeep, and so on.",
      'Each pet gives a tiny bonus to your runs, such as +1% gold found, scaled by how happy it is. Happiness drops as you clear floors. Each trip home you can feed them (each kind has its own food, from your supplies), brush them and play with them. Every pet has a favourite toy; find it and they love it, then they pick a new one.',
      "The pet house holds 1, and Tobin can build it bigger, a room at a time, up to 4. If it's full, new strays wander off again. Now and then a stray is a rare one: golden, silver, ghostly, ember or starry, with its bonus times 2.5. Worth making room for.",
      "Pets make a mess as you clear floors, more with more pets. Past half, they get glum twice as fast, and a filthy house puts strays off moving in. Muck out at the pet house to clear it.",
      "Tobin's gadgets take it off your hands, bit by bit: the pet sitter brushes everyone and feeds anyone glum, the muck rake mucks out, and the toy box lets every pet play with its favourite. All three work each trip home.",
    ], up('workshop'))
    + sec('The Old Ridge', [
      `Once you've cleared Greyvein Mine, the Old Ridge opens on the east edge of town. Goblins come down a track, and you stop them with towers on the stone pads. Towers are bought once with dungeon supplies and kept for good, and every copy costs the same. You upgrade each copy on its own, and each level costs more. Goblins come in kinds (armoured, sneaky, flying, healing), so later maps need a mix of towers. The Fast button speeds a fight up.`,
      `There are four maps, with room for 6, 10, 15 and 20 towers, and each has forty levels: ten open with each dungeon you clear further on, and each map has its own ten raids: armour, sneaks, flyers, healers, a stampede packed nose to tail, a level with fewer pads to use, one where only a few can get through. You hold them in order, and only the tenth pays the new supply, so you can't stumble into it with one lucky layout. Higher levels and need towers upgraded with supplies from much later dungeons. Losing costs nothing, and every wave you survive pays a little. Holding a level, and holding it with nothing through, each pay a bonus the first time. Each map's last level ends with a boss (marked ☠) that only certain towers can deal with, and letting it through loses the fight. Tobin's Ridge horn, a gadget for your switchboard, sends a lookout to hold one map at your best level for you, paying out every 10 floors you clear.`,
      `Every kind of tower has two paths, such as the archer's Longbow (more reach, a little slower) or Volley (two arrows a shot, each weaker). Each copy can take one path or stay plain, and you can switch it for free any time you're not in a fight: on the Towers tab, or under each tower while you're placing them. Paths are trades, so the right one depends on the level.`], !!globalThis.GQ_UNLOCK_ALL || g.clears?.mine > 0)
    + sec('The Showground', [
      `Once you've cleared ${esc(D.dungeons[D.arena.opens].name)}, a travelling show sets up off the west road. It has an act for each dungeon you've cleared: the boss from the bottom of it, only bigger, one short fight at a time. You play them by hand, with no Auto, potions or scrolls. You start with full Health and mana, and losing costs nothing.`,
      `Anything big gets marked on the floor first. Amber means you've got a turn to spare, and red means it goes off after your next move, so get off it. Dodge chance won't save you there, though Guard and armor help. What's coming next is written over the boss's head. Each boss is on guard, so most of what you do doesn't get through, until you work out how to throw them off balance. If you lose, ${esc(D.arena.who)} tells you how he'd do it.`,
      `Getting out of the way in time gets you a cheer: some mana, a little Health, and it counts as a kill for anything that recharges on kills. A win pays that dungeon's supplies and some gold, double the first time. That empties the purse, and it fills back up over your next ${D.arena.purse.floors} floors in any dungeon. Once you're ${D.arena.purse.tallFrom} levels past an act you've won, you can ask for the tall story: just the second half of it, above your level, for double.`,
      `There's a short version of each dungeon too, on the other tab: one packed floor with three ringleaders on it. Each one gives everything there an edge until you beat them, and once all three are down you've won, so you can leave the rest. Nothing notices you until you're within ${D.arena.short.notice} squares or you hit it, so look at the map, decide who goes first, and take the packs one at a time. Finishing one off gets you a big cheer.`], !!globalThis.GQ_UNLOCK_ALL || g.clears?.[D.arena.opens] > 0)
    + sec('The Delve', [
      `Once you've cleared ${esc(D.dungeons[D.delve.opens].name)}, the bottom drops out of the old well by the pond, and it doesn't stop. It's a long way down, too. It only gets a level harder every ${D.delve.perLevel} floors, and the floors are bigger than a dungeon's. The first floor is always ${esc(D.dungeons[D.delve.first].name.replace(/^The /, 'the '))}, and after that it could be a floor from any dungeon you've opened up. It's a good way to find out what your build can't handle.`,
      `There's a boss every ${D.delve.bossEvery} floors. Past every ${D.delve.landEvery}th floor there's a landing, where everything you've found goes up to town in the bucket. If you fall you only lose what you've found since the last one, and you can also climb out from there. Tobin can run a ladder down past the landings you've reached, ${D.delve.ladderEvery} floors at a time, for supplies and gold. Then you can start from the bottom of it.`,
      `You go down for the gear. It's the level of the floor you found it on, up to ${D.delve.overGear} levels over your own, or as deep as you can get once you're level 100. Any boss can drop its own unique, too. The first time you get to a landing from floor ${D.delve.prize.from} on, there's a rare waiting by the stairs, and every ${D.delve.prize.uniqueEvery} floors it's a unique. Monsters down there don't drop supplies, there are no jobs, and the XP and gold come to about two thirds of what a dungeon pays for the same time. They stop going up at the level you were when you climbed down. Auto, Idle and Repeat all work, and under Auto and Idle in the Menu you can have Idle stop near the deepest you\'ve been and leave the hard part to you. There's a list at the well of how deep each set of classes has got.`], !!globalThis.GQ_UNLOCK_ALL || g.clears?.[D.delve.opens] > 0)
    + sec('Being mayor', [
      `Once you've cleared ${esc(D.dungeons[D.mayor.after]?.name || 'Cinderdeep')}, the council names you mayor of Millbrook, the town hall opens across from the training hall, and a few more people turn up in town. Every few trips home the clerk has a new piece of business for you, and a ! over the town hall means something's waiting.`,
      `Each piece of business has a few ways to go. Spending your gold or supplies usually makes someone happy, and keeping them usually makes someone cross. Business is drawn at random, but what's going on in town tips the draw: people who are sore with you make more trouble, a glum town brings town-wide business, a full purse brings people asking for money, and a pile of any supply brings people who've heard you have it. The clerk says why each piece turned up. Business comes round again, and some choices come back later as follow-ups (the town hall marks which, and lists what's brewing), and it waits in a queue until you deal with it, up to ${D.mayor.queueMax} at a time. Gold costs grow with the dungeons you've cleared.`,
      `Once you've decided ${D.mayor.deputy.after} pieces of business yourself, the clerk can find you a deputy. Tell them to be Generous, Fair or Stingy, or to Keep your friends happy (the people you pick, at Fond), and they'll deal with the queue each time you get home, which is handy while you're idling. They always leave you ${D.mayor.deputy.keep} gold. Add-ons at the town hall let you set how much gold and how many of each supply they leave you, and a target mood for each person.`,
      `The Townsfolk tab shows what everyone thinks of you. At ${D.mayor.fond} someone is Fond, and their perk starts: Peg's potions get cheaper, Garrick adds XP, Sabine adds gold found and so on. At ${D.mayor.devoted} the perk is bigger. At ${D.mayor.sour} or below Peg and the smith charge you more. Opinions only change through what you decide, so idling never costs you goodwill. Widow Fenwick spreads the word: when she\'s Fond, goodwill you earn with anyone else counts 1 more, and when she\'s Sour, 1 less.`,
      `Once you\'re mayor, a notice board goes up beside the job board. Townsfolk pin things on it between your trips home. Like town business, it waits for you: nothing on it costs you while you\'re away, however many runs you idle. Notices come down by themselves. Junk, grumbles and rows between two people stay until you deal with them, and how you deal with them is what pleases or annoys people.`,
      `Two of Tobin\'s gadgets help here. The board warden deals with the notice board each trip home: Tidy takes junk and grumbles down and tells both sides of a row off, and Keep my friends also backs a friend in a row and leaves friends\' posts up. The order spike sends out Hilde\'s orders you have the ingredients for, if they pay what you ask, and never cooks below your deputy\'s reserves. Set both on the Switchboard\'s Board and orders tab.`,
      `<b>Settlers.</b> Newcomers apply to move in every few trips home. Read their dossier on the town hall's Settlers tab, ask Widow Fenwick if their story checks out, then let them in or turn them away. Each brings a small bonus, unless they lied. Nothing expires, and anyone you send off can apply again.`,
    ], !!globalThis.GQ_UNLOCK_ALL || !!g.mayor)
    + sec('Building', [
      `Every dungeon drops a supply of its own: Scrap from the Goblin Warren, Timber from the Briarwood, Ore from Greyvein and so on. The road out of town lists which. Ordinary monsters drop a little now and then, and elites and bosses carry a bundle each. Supplies come home when you do, so a fall loses them too.`,
      `Tobin's workshop has four tabs of things to build. In town has the class buildings, in the order you'll reach them. Adventuring has the Auto and Idle tools, Around town has new fields and the like, and Your cottage has storage, sorting, gear sets and gadgets. Each tab only shows what you can get the supplies for now; a line at the bottom says how many more ideas he has for later. A green edge marks anything you can afford right now, and once something's built it moves to the Built tab.`,
      `For everything else, press Build${touchy ? '' : ' (<kbd>B</kbd>)'} in town. Build mode drops a panel across the top of the screen, with the fields below it. Your buildings go in the fields south of town. You start with one field, and a brook, a hedgerow and a bog split off three more. Tobin opens each one up in turn, from his Around town tab: a footbridge, a gap in the hedge, then drains.`,
      `Most field buildings give every run a small bonus. Each Training Dummy adds 0.5% XP, each Money Changer 0.5% gold, each Scavenger's Shed 1% supplies and each Charm Seller 0.5% magic find. With Bait Pits you meet more monsters on every floor, and with Trophy Walls more elite packs. Gardens and the Herbalist brew potions every few trips home. A few one-of-a-kind buildings change how you play, like the Training Yard, which gives your benched classes some XP.`,
      `Where you put a building matters. What stands on the eight tiles around it changes how well it works: a Lantern helps anything, a Well speeds up gardens, and most bonus buildings help one other kind. Two of the same side by side work a little worse, and each copy costs more than the last, so a good field mixes things up. While you're placing one, the map shows how well it would work there.`,
      `${touchy ? 'Tap' : 'Click'} a building in build mode to move it or take it down. Moving is free, and taking one down gives back everything it cost, so you can try a layout and change your mind.`,
      up('hoe') && `Tobin\'s drafting table adds two tabs to build mode. Plans keeps up to 3 saved field layouts: save how your fields stand, and later Tobin puts them back that way, taking down what doesn\'t fit (a full refund) and putting up the rest, all or nothing. Output shows what your fields make and use per 10 floors, and lists any workshop that\'s stuck waiting for goods or too full to work.`,
      `Class buildings can be built up twice more. The second level costs a stack of the class's dungeon supply and some gold, and doubles the building's bonus. The third costs more, plus Relics from the Deepvault and Void Shards from the Hollow Gate. It triples the bonus, and the teacher offers the class's capstone trial.`], up('workshop'))
    + sec('Saving', [
      `The game saves in town and when a run ends. If you close it partway through a dungeon, that run is gone, along with anything you found in it. With Tobin's travel journal, the run is saved at every flight of stairs and when you close the game, and you pick up where you left off. To switch characters or delete one, use Save slots in town.`]);
  // A row of links to each section, since the guide is long.
  return `<div class="chips gjump">${heads.map((h, i) => `<button class="chip" data-gjump="g-${i + 1}">${h}</button>`).join('')}</div><div class="guidetext">${body}</div>`;
}

function itemHtml(it, buttons = '', note = '') {
  return `<div class="it"><b style="color:${esc(rarityColor(it))}">${esc(it.name)}</b>
    <span class="muted small">${esc(it.rarity)}${it.ilvl ? ` · item level ${it.ilvl}` : ''}</span>
    <ul>${itemLines(it).map(l => `<li>${esc(l)}</li>`).join('')}</ul>${note}<div class="btns">${buttons}</div></div>`;
}

// Equip buttons: a one-handed weapon can go in either hand, a ring on either hand.
const HAND = { weapon: 'Main hand', offhand: 'Off hand', ring: 'Left hand', ring2: 'Right hand' };
const handWord = sl => sl.startsWith('ring') ? 'on' : 'in';
// What an item would replace, shown next to it. A two-hander also takes off the offhand.
const nowWorn = it => [...slotsFor(it), ...(twoHanded(it) ? ['offhand'] : []), ...(it.slot === 'offhand' && twoHanded(worn('weapon')) ? ['weapon'] : [])].map(sl => worn(sl) ? `<div class="vs"><p class="muted small">${esc(nowIn(sl))}${twoHanded(it) && sl === 'offhand' || it.slot === 'offhand' && sl === 'weapon' ? ', which is unequipped too' : ''}</p>${itemHtml(worn(sl))}</div>` : '').join('');
// Over what an item would replace: "Equipped in your main hand", "Equipped on your left hand", "Equipped in your chest slot".
const nowIn = sl => HAND[sl] ? `Equipped ${handWord(sl)} your ${HAND[sl].toLowerCase()}` : `Equipped in your ${SLOT_NAMES[sl].toLowerCase()} slot`;
function equipButtons(it, attr, label = 'Equip') {
  const slots = slotsFor(it);
  return slots.map(sl => `<button data-${attr}="${esc(it.uid)}" data-hand="${esc(sl)}">${slots.length > 1 ? `${label} ${handWord(sl)} ${HAND[sl].toLowerCase()}` : label}</button>`).join('');
}
const compares = it => slotsFor(it).map(sl => compare(it, sl, slotsFor(it).length > 1 ? `${handWord(sl) === 'on' ? 'On' : 'In'} ${HAND[sl].toLowerCase()}` : '')).join('');

// Weapon damage as whole numbers: the main hand's range, plus what the off
// hand adds when you're dual wielding (its share, rounded like a real hit).
const offRange = st => st.offDmg ? st.offDmg.map(v => Math.round(D.gear.offhandWeaponShare * v)) : null;
const dmgRange = st => { const o = offRange(st) || [0, 0]; return [st.dmg[0] + o[0], st.dmg[1] + o[1]]; };
const dmgText = st => `${st.dmg[0]}–${st.dmg[1]}${st.offDmg ? `, then a second hit of ${offRange(st).join('–')} from your off hand` : ''}`;

// What equipping this item would change, using the real stat math.
function compare(it, slot = it.slot, where = '') {
  // What you'd wear after: a two-hander also takes off the offhand, and the other way round.
  const s = G.save, eq = { ...s.equip }, before = computeStats(s);
  wear(eq, it, slot);
  const after = computeStats({ ...s, equip: eq });
  const diffs = [['maxHp', 'Health'], ['maxMana', 'mana'], ['armor', 'armor']].map(([k, l]) => [after[k] - before[k], l])
    .concat([[Math.round(100 * (after.crit - before.crit)), '% crit'], [Math.round(100 * (after.dodge - before.dodge)), '% dodge'],
      [after.spellAll - before.spellAll, ' spell power'],
      [Math.round(100 * (after.spellPct - before.spellPct)), '% spell damage'],
      [Math.round(100 * (after.burningPct - before.burningPct)), '% damage to Burning enemies'],
      [Math.round(100 * ((after.goldFind || 0) - (before.goldFind || 0))), '% gold found'],
      [Math.round(100 * ((after.xpFind || 0) - (before.xpFind || 0))), '% XP'],
      [Math.round(100 * ((after.magicFind || 0) - (before.magicFind || 0))), '% magic find'],
      // Armor turns away a share of each hit; shown against monsters of the item's own level.
      [Math.round(100 * (armorCut(after.armor, it.ilvl || 1) - armorCut(before.armor, it.ilvl || 1))), `% less damage from level ${it.ilvl || 1} foes`]])
    .filter(([d]) => d).map(([d, l]) => `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}${l.startsWith(' ') || l.startsWith('%') ? l : ' ' + l}</span>`);
  // Damage shows as the range it would become, so there's no half a point to explain.
  const [b0, b1] = dmgRange(before), [a0, a1] = dmgRange(after);
  if (a0 !== b0 || a1 !== b1) diffs.unshift(`<span class="${a0 + a1 > b0 + b1 ? 'up' : a0 + a1 < b0 + b1 ? 'down' : ''}">damage ${b0}–${b1} → ${a0}–${a1}</span>`);
  return diffs.length ? `<div class="cmp">${where ? `${esc(where)}: ` : 'vs. equipped: '}${diffs.join(' ')}</div>` : '';
}

// Finished work that's handed in here: board quests nobody else takes back, and claims.
const boardReady = s => Object.keys(s.quests).filter(id => s.quests[id] === 'ready' && D.quests[id] && !handInTo(id));
// The board's marker: '?' while something's waiting to be handed in, '!' for a
// special quest you can take. Bounties are always up, so they don't earn a '!'.
function boardMark(s) {
  if (gateShut(s)) return '';
  if (boardReady(s).length || s.claims?.length) return '?';
  return boardQuests(s, levelFor).some(q => q.ready) ? '!' : '';
}

// Handing in at the board: 'q:id' for a quest, 'c:i' for a claim. One click
// each, so every job gets its own moment, until you buy the Captain's stamp.
// The stamp does jobs only: a quest still gets its own click.
const PILE = 5; // jobs waiting before the board mentions the stamp
function stampHtml() {
  const n = (G.save.claims || []).length, all = boardSlots.filter(b => b.id.startsWith('c:')).length;
  if (hasUpgrade(G.save, 'stamp')) return all > 1 ? `<button data-handall="1" ${n ? '' : 'disabled'}>${n ? `Hand in all (${n})` : 'All stamped'}</button>` : '';
  return all >= PILE && hasUpgrade(G.save, 'workshop') ? '<span class="muted small">Tobin can make you a stamp that does these all at once (Around town tab).</span>' : '';
}
const boardHandIn = what => what.startsWith('q:') ? handIn(what.slice(2)) : cashIn(+what.slice(2));

function handInHtml() {
  const s = G.save, qs = boardReady(s), cs = s.claims || [];
  const rw = r => [r.xp ? `${r.xp} XP` : '', r.gold ? `${r.gold} gold` : ''].filter(Boolean).join(', ');
  // A job pays the classes that did it. Only worth saying when you've changed them since.
  const earned = c => c.reward?.xp && c.by?.length && c.by.some(id => !s.active.includes(id)) ? `. The XP goes to your ${andList(c.by.map(id => D.classes[id].name))}, who did the job` : '';
  // Every card keeps its spot for the rest of the visit: one you hand in turns grey
  // instead of vanishing, so the next Hand in button stays under your mouse.
  const ready = [...qs.map(id => ({ id: `q:${id}`, name: D.quests[id].name, reward: rewardText(D.quests[id]).replace(/\.$/, '') + earned({ reward: D.quests[id].reward, by: s.questBy?.[id] }), key: `q:${id}` })),
    ...cs.map((c, i) => ({ id: `c:${c.uid || c.name}`, name: c.name, reward: rw(c.reward) + earned(c), key: `c:${i}` }))];
  boardSlots ||= [];
  for (const r of ready) if (!boardSlots.some(b => b.id === r.id)) boardSlots.push({ id: r.id, name: r.name, reward: r.reward });
  if (!boardSlots.length) return '';
  return `<div class="handins"><h3>Ready to hand in ${stampHtml()}</h3><div class="hgrid">
    ${boardSlots.map(b => { const r = ready.find(x => x.id === b.id);
      return r ? `<div class="quest done"><b>✓ ${esc(r.name)}</b><p class="muted small">Reward: ${esc(r.reward)}</p><button data-handin="${esc(r.key)}">Hand in</button></div>`
        : `<div class="quest gone"><b>${esc(b.name)}</b><p class="muted small">Handed in</p><button disabled aria-hidden="true">Hand in</button></div>`; } /* the unseen button keeps the row its height */).join('')}</div></div>`;
}

// The board, a full-screen page: what's ready to hand in across the top (only
// when there is some), then story and unlock quests ('Special') beside each
// open dungeon's jobs in tabs.
let boardTab = null, boardSlots = null;
function questsHtml() {
  const s = G.save;
  if (gateShut(s)) return '<p class="muted">Nothing posted yet. The Guard Captain is standing right there, though, and looks like he wants a word.</p>';
  const open = Object.keys(D.dungeons).filter(id => dungeonOpen(s, id) && B_JOBS(id));
  if (!open.includes(boardTab)) boardTab = open[0];
  // A tab with a job you can take gets a badge.
  const takeable = id => (s.bounties || []).some(b => b.dungeon === id && !b.taken);
  const tabs = open.map(id => [id, D.dungeons[id].name.replace(/^The /, ''), takeable(id)]);
  return `<div class="boardpage">${handInHtml()}<div class="hcols board">
    <div><h3>Special</h3>${specialHtml()}</div>
    <div><h3>Dungeon jobs</h3>${tabs.length ? `<div class="chips tabs">${tabs.map(([id, name, fresh]) => `<button class="chip ${boardTab === id ? 'on' : ''}" data-btab="${esc(id)}">${esc(name)}${fresh ? '<span class="jobmark" title="Jobs to take" aria-label="Jobs to take">!</span>' : ''}</button>`).join('')}</div>
      ${jobsHtml(boardTab)}` : '<p class="muted small">Nothing posted yet.</p>'}</div></div></div>`;
}
const B_JOBS = id => (G.save.bounties || []).some(b => b.dungeon === id) || G.save.found?.[id];

// A job you've got for a dungeon you can't get into yet says what opens it.
function shutNote(id) {
  const s = G.save, k = questDungeon(D.quests[id]), d = D.dungeons[k]; if (!d || s.quests[id] === 'ready' || dungeonOpen(s, k)) return '';
  const the = n => n.replace(/^The /, 'the '), shut = !(s.clears?.[d.requires] > 0);
  return `<p class="muted small">You can't get into ${esc(the(d.name))} yet. ${shut ? `Clear ${esc(the(D.dungeons[d.requires].name))} first.` : `Tobin's ${esc(D.town.carpenter.upgrades[d.way].name)} opens the way.`}</p>`;
}
// Story quests and unlocks: what you've taken, what you can take now, what's done.
// A quest you can't take yet (class level too low) stays hidden until you can.
function specialHtml() {
  const s = G.save, Q = D.quests;
  // A quest an older save has that no longer exists (the Scorched Hermit) is skipped.
  const active = Object.keys(s.quests).filter(id => (s.quests[id] === 'active' || (s.quests[id] === 'ready' && handInTo(id))) && Q[id]);
  const done = Object.keys(s.quests).filter(id => s.quests[id] === 'done' && Q[id]);
  const board = boardQuests(s, levelFor).filter(b => b.ready);
  const tag = q => q.main ? '<span class="tag main">main</span>' : '';
  return `${active.length ? `<h4>Underway</h4>${active.map(id => `<div class="quest"><b>${esc(Q[id].name)}</b> ${tag(Q[id])}
      <p>${esc(s.quests[id] === 'ready' ? `Done. ${(l => l[0].toUpperCase() + l.slice(1))(handInLine(handInTo(id)))}` : Q[id].text)}</p>${shutNote(id)}<p class="muted small">Reward: ${esc(rewardText(Q[id]))}</p></div>`).join('')}` : ''}
    ${board.length ? `<h4>New</h4>${board.map(({ id, q }) => `<div class="quest"><b>${esc(q.name)}</b> ${tag(q)}
      <p>${esc(q.text)}</p><p class="muted small">Reward: ${esc(rewardText(q))}</p>
      <button data-accept="${esc(id)}">Take it</button></div>`).join('')}` : ''}
    ${!active.length && !board.length ? '<p class="muted">Nothing special on the board right now.</p>' : ''}
    ${done.length ? `<p class="muted small">Done: ${done.map(id => esc(Q[id].name)).join(', ')}</p>` : ''}`;
}

// One dungeon's jobs: the quick one, the big one, and the one you found inside.
function jobsHtml(d) {
  const s = G.save, bs = (s.bounties || []).filter(b => b.dungeon === d), f = s.found?.[d];
  const rw = r => `${r.xp} XP, ${r.gold} gold`;
  const card = (title, b, empty) => `<h4>${title}</h4>${b ? `<div class="quest"><b>${esc(b.name)}</b>
      <p>${esc(bountyText(b))}${b.taken && b.kind === 'hunt' ? ` <span class="muted">${b.progress} / ${b.count}</span>` : ''}</p>
      <p class="muted small">Reward: ${esc(rw(bountyReward(b)))}</p>
      ${b.taken ? '<span class="muted small">Taken</span>' : `<button data-take="${esc(b.uid)}">Take it</button>`}</div>` : `<p class="muted small">${empty}</p>`}`;
  return `<p class="muted small">Jobs you take show up in your objectives while you're in that dungeon. A hunt keeps its count even if the run goes badly.</p>
    ${card('Quick job', bs.find(b => b.kind === 'hunt'), "A new one goes up next time you're in town.")}
    ${card('Big job', bs.find(b => b.kind === 'clear'), s.clears?.[d] ? "A new one goes up next time you're in town." : `Clear ${D.dungeons[d].name.replace(/^The /, 'the ')} once and there'll be work clearing it again.`)}
    <h4>Found inside</h4>${f ? `<div class="quest"><b>${esc(foundName(f))}</b>
      <p>${esc(foundText(f))}</p>
      <p class="muted small">Reward: ${esc(rw(f.reward || bountyReward({ dungeon: d, kind: 'objective' })))}</p></div>`
      : '<p class="muted small">Nothing yet. Somebody down there usually needs a hand.</p>'}`;
}

// ---- training hall: a full-screen page ----
// Your build along the top (Adventurer plus three slots), then three tabs:
// Classes (the ones you have, and the picked one's card), Ability bar, and
// Talents and builds (the picked class's tree and your saved builds).
const PAGES = new Set(['hall', 'home', 'board', 'market', 'guild', 'carpenter', 'museum', 'ridge', 'showground', 'delve']);
let hallSel = null, hallTab = 'classes';
const canSpendIn = (s, id, total) => D.talents.trees[id] && treeIds(s).includes(id) && tiersOf(id).some(t => t.some(x => !x.milestone && canAdd(s, id, x.id, total)));

// The quest that gives a class, if any: how a locked class says where it comes from.
const unlockQuest = id => Object.values(D.quests).find(q => q && q.reward?.classes?.includes(id));
// The four kinds of class, and what a build gets from one (data/classes.json, 'kind').
const KINDS = { engine: ['Engine', 'makes mana'], damage: ['Damage', 'kills things'], resilient: ['Resilient', 'heals you, or keeps you behind Guard'], utility: ['Utility', "everything else you'd want along"] };
const kindTag = id => KINDS[D.classes[id].kind] ? ` <span class="kind" title="${esc(KINDS[D.classes[id].kind].join(': '))}">${KINDS[D.classes[id].kind][0]}</span>` : '';
// A list of class buttons, by kind: with a small heading for each while there are only a few, and a tab for each once there are too many to scroll past.
let kindTab = null; // the kind you've tapped, or null to go by whichever class is picked
function classesByKind(ids, row, sel) {
  const mine = k => ids.filter(id => D.classes[id].kind === k), kinds = Object.keys(KINDS).filter(k => mine(k).length);
  const head = k => `<b>${KINDS[k][0]}</b> <span class="muted">${KINDS[k][1]}</span>`;
  if (ids.length < 8) return kinds.map(k => `<div class="hkind">${head(k)}</div>${mine(k).map(row).join('')}`).join('');
  const on = kinds.includes(kindTab) ? kindTab : kinds.find(k => k === D.classes[sel]?.kind) || kinds[0];
  return `<div class="chips hkinds">${kinds.map(k => `<button class="chip ${k === on ? 'on' : ''}" data-kind="${k}">${KINDS[k][0]}</button>`).join('')}</div><div class="hkind bare">${head(on)}</div>${mine(on).map(row).join('')}`;
}
function hallClasses() {
  const s = G.save;
  // Only classes you have: the rest stay a surprise until you earn them. In the order the list shows them, by kind.
  return ['adventurer', ...Object.keys(KINDS).flatMap(k => Object.keys(D.classes).filter(id => D.classes[id].kind === k && s.unlocked.includes(id)))];
}
function hallPick(step) {
  kindTab = null;
  const ids = hallClasses(), i = ids.indexOf(hallSel);
  hallSel = ids[(i + step + ids.length) % ids.length];
  renderPlace();
}

function hallFacts() {
  const s = G.save, L = levelFor(s.totalXp), left = pointsTotal(s, L) - spentAll(s);
  return `<span class="hfacts"><span class="muted">Character level ${L}</span>${left > 0 ? `<span class="good">${left} talent point${left > 1 ? 's' : ''} to spend</span>` : ''}</span>`;
}

// Where your last run was and how it went. An act at the Showground counts too.
const lastWhere = l => l.act ? `${actDef(l.act).name}, at the Showground${l.tall ? ', the tall story' : ''}. ${{ victory: 'You won.', left: 'You walked out.' }[l.kind] || 'You lost.'}`
  : `${whereName(l.id)}, floor ${l.floor}${D.dungeons[l.id] ? ` of ${D.dungeons[l.id].floors.length}` : ''}. ${{ death: 'You fell.', victory: 'You cleared it.', climb: 'You climbed back up.' }[l.kind] || 'You came home early.'}`;
function hallHtml() {
  const s = G.save, ids = hallClasses(), open = slotCount(s);
  if (!ids.includes(hallSel)) hallSel = s.active[0] || 'adventurer';
  const lvl = id => classLevel(s, id);
  const tile = (id, label, x = '') => { const c = D.classes[id], L = classLevel(s, id), p = xpProg(id);
    return `<div class="hslot ${hallSel === id ? 'sel' : ''}"><button class="hpick" data-pick="${esc(id)}">
      <span class="muted small">${label}</span><span><span class="dot" style="background:${esc(c.color)}"></span> <b>${esc(c.name)} ${L}</b></span>
      <span class="xpbar${maxCls(p)}" style="--tint:${esc(c.color)}"><i style="width:${Math.round(100 * p.frac)}%"></i></span></button>${x}</div>`; };
  const slots = [tile('adventurer', 'Always with you'), ...[0, 1, 2].map(i => i >= open
    ? `<div class="hslot shut"><span class="muted small">Slot ${i + 1}</span><span class="muted small">Opens after your ${['first', 'second', 'third'][i]} dungeon clear</span></div>`
    : s.active[i] ? tile(s.active[i], `Slot ${i + 1}`, `<button class="x" data-unslot="${esc(s.active[i])}" title="Take out of the slot" aria-label="Take ${esc(D.classes[s.active[i]].name)} out">✕</button>`)
    : `<div class="hslot empty"><span class="muted small">Slot ${i + 1}</span><span class="muted">Empty. Pick a class from the list to fill it.</span></div>`)];
  const L0 = levelFor(s.totalXp), total = pointsTotal(s, L0), live = treeIds(s), bar = abilities().map(a => a?.id), mineAb = computeStats(s).abilities;
  // Cues on a class: a point you could spend in its tree, or abilities of its that aren't on your bar.
  const canSpend = id => canSpendIn(s, id, total);
  // Only worth a cue while the bar has an empty slot: with three classes there's always more than it holds.
  const gaps = BAR_SIZE - bar.filter(Boolean).length;
  const offBar = id => gaps > 0 ? mineAb.filter(a => a.cls === id && !a.locked && !bar.includes(a.id)).length : 0;
  const row = id => { const c = D.classes[id], i = s.active.indexOf(id);
    const tag = id === 'adventurer' ? 'always' : i >= 0 ? `slot ${i + 1}` : '';
    const cues = [canSpend(id) && '<span class="tag new" title="You have talent points you can spend in this tree">Points</span>',
      offBar(id) && `<span class="tag new" title="Your bar has room, and this class has abilities that aren't on it">${offBar(id)} for your bar</span>`].filter(Boolean).join('');
    return `<button class="hcls ${hallSel === id ? 'sel' : ''}" data-pick="${esc(id)}"><span class="dot" style="background:${esc(c.color)}"></span>
      <span class="grow">${esc(c.name)} ${lvl(id)}${cues}</span>${tag ? `<span class="muted small">${tag}</span>` : ''}</button>`; };
  const list = row('adventurer') + classesByKind(ids, row, hallSel);
  const more = Object.keys(D.classes).some(id => id !== 'adventurer' && !s.unlocked.includes(id));
  const hint = s.unlocked.length ? `The arrow keys flip through the list. You can swap classes whenever you're in town, and one sitting on the bench keeps its level.${more ? ' There are more classes to earn, out in the dungeons and from teachers in town.' : ''}`
    : "For now you're just an Adventurer. Clear the Goblin Warren and you'll get your first proper class.";
  const L = levelFor(s.totalXp), left = pointsTotal(s, L) - spentAll(s);
  const spare = mineAb.filter(a => !a.locked && !bar.includes(a.id)).length, openBar = BAR_SIZE - bar.filter(Boolean).length;
  const due = s.active.reduce((n, id) => n + (id ? lessonsDue(s, id) : 0), 0), pcls = s.unlocked.includes(hallSel) ? hallSel : s.active[0] || s.unlocked[0];
  const prow = id => `<button class="hcls ${pcls === id ? 'sel' : ''}" data-pick="${esc(id)}"><span class="dot" style="background:${esc(D.classes[id].color)}"></span><span class="grow">${esc(D.classes[id].name)} ${lvl(id)}${lessonsDue(s, id) ? '<span class="tag new">Lesson</span>' : ''}</span>${starRow(s, id)}</button>`;
  const tabs = [['classes', 'Classes'], ['bar', `Ability bar${spare && openBar ? ` <span class="good">${Math.min(spare, openBar)}</span>` : ''}`], ['talents', `Talents and builds${left > 0 ? ` <span class="good">${left}</span>` : ''}`], ...(s.unlocked.length ? [['practical', `The Practical${due ? ` <span class="good">${due}</span>` : ''}`]] : []), ...(tally(s.lastRun?.did).length ? [['last', 'Last run']] : [])];
  if (!tabs.some(([id]) => id === hallTab)) hallTab = 'classes';
  const body = {
    classes: `<div class="hcols two"><div><h3>Classes</h3><div class="hlist">${list}</div><p class="muted small">${hint}</p></div>
      <div>${hallActions(hallSel)}${classCard(hallSel)}</div></div>`,
    bar: `<div class="hbar"><h3>Ability bar <span class="muted">· ${abilities().filter(Boolean).length} / ${BAR_SIZE}</span></h3>${barHtml()}${opt('autoAb') === 'on' ? autoAbsHtml(true) : ''}</div>`,
    talents: `<div class="hcols two talentsTab"><div class="talents">${talentsHtml(L, hallSel)}</div><div class="hbuilds">${buildsHtml()}</div></div>`,
    practical: pcls ? practicalHtml(s, pcls, classesByKind(ids.filter(id => id !== 'adventurer'), prow, pcls)) : '',
    last: s.lastRun ? `<div><h3>Your last run</h3><p class="muted small">${esc(lastWhere(s.lastRun))}</p>${tallyTable(s.lastRun.did, s.lastRun.bar)}</div>` : '',
  }[hallTab];
  return `<div class="hslots">${slots.join('')}</div>
    <div class="chips tabs">${tabs.map(([id, name]) => `<button class="chip ${hallTab === id ? 'on' : ''}" data-htab="${id}">${name}</button>`).join('')}</div>
    ${body}`;
}

// The Guild Hall: classes learned in town. Each teacher wants something done
// first and a payment that's gone for good. Their kit shows underneath.
let guildSel = null;
// Tobin's workshop: things for your cottage, paid for in supplies. Each one is
// built once and stays. Some need an earlier one first.
// A town building's passive, as a line: "+10% damage to Burning enemies".
function landmarkLine(id, s) {
  const U = D.town.carpenter.upgrades, pas = { ...(U[id]?.passive || {}) };
  // Bumping a built lot: its bonus with every level you've added.
  if (s) for (const lv of [id + '2', id + '3']) if (hasUpgrade(s, lv)) for (const [k, v] of Object.entries(U[lv].passive || {})) pas[k] = (pas[k] || 0) + v;
  return Object.keys(pas).length ? itemLines({ stats: pas, affixes: [] }).join(', ') : '';
}
// The class a lot brings to town: its teacher, the class and the dungeon the teacher's quest sends you to.
function lotBrings(id) {
  const base = id.replace(/[23]$/, '');
  if (base === 'guildhall') return { guild: true };
  const f = D.town.folk.find(f => f.needs === base); if (!f) return null;
  const q = (f.gives || []).map(g => D.quests[g]).find(q => q?.reward?.classes);
  if (!q) return null;
  const dn = q.goal.dungeon || Object.keys(D.dungeons).find(k => D.dungeons[k].floors?.at(-1)?.boss === q.goal.monster);
  return { teacher: f.name, cls: q.reward.classes[0], dungeon: dn && D.dungeons[dn].name.replace(/^The /, 'the '), shut: dn && !dungeonOpen(G.save, dn) };
}
let carpTab = 'landmark';
// "Build a pet house" as a thing you have: "pet house".
const builtName = u => u.name.toLowerCase().replace(/^(re)?build (the|a) |^clear the /, '');
// Whether you can get everything something of Tobin's costs. A supply counts if its dungeon is open to you, or you already
// have enough of it. A farm good counts from the dungeon whose clear lets you build its workshop.
const srcDungeon = k => D.buildings.supplies[k]?.dungeon || Object.values(D.buildings.buildings).find(d => d.converts?.out?.[k])?.requires;
const inReach = (s, u) => Object.entries(u.cost).every(([k, n]) => k === 'gold' || !srcDungeon(k) || s.clears?.[srcDungeon(k)] > 0 || (D.buildings.supplies[k]?.dungeon && dungeonOpen(s, srcDungeon(k))) || (s.supplies?.[k] || 0) >= n);
// An empty lot: what it says, and Tobin's price once it's something you could get.
function lotText(p, s) {
  const u = D.town.carpenter.upgrades[p.needs];
  return u && !(u.requires && !hasUpgrade(s, u.requires)) && placeBuilt(placeOf('carpenter'), s) && inReach(s, u) ? `${p.unbuilt} He wants ${costText(u.cost).replace(/, ([^,]*)$/, ' and $1')}.`.replace(/(.*)He wants/, (m, a) => /Tobin/.test(a) ? m : `${a}Tobin wants`) : p.unbuilt;
}
function carpenterHtml() {
  const s = G.save, C = D.town.carpenter, U = C.upgrades, have = k => k === 'gold' ? s.gold : s.supplies?.[k] || 0, nm = k => k === 'gold' ? 'gold' : supplyName(k);
  const row = ([id, u]) => {
    const owned = hasUpgrade(s, id), needs = u.requires && !hasUpgrade(s, u.requires);
    const can = !owned && !needs && canPayFor(s, u.cost);
    const cost = Object.entries(u.cost).map(([k, n]) => `<span class="${have(k) >= n ? 'good' : ''}">${n} ${esc(nm(k))}</span>`).join(', ');
    const lvl = u.group === 'landmark' ? (/[23]$/.test(id) ? +id.at(-1) : 1) : 0;
    const lvlNote = lvl ? ` <span class="muted small">${owned ? `level ${lvl} of 3` : lvl > 1 ? `to level ${lvl}` : ''}</span>` : '';
    const br = lvl === 1 && !(u.teaser && !owned) && lotBrings(id), brings = !br ? '' : br.guild ? '<p class="small brings">Brings the town classes. You pay their teachers instead of doing a quest.</p>'
      : `<p class="small brings">Brings ${/(Warden|Pyromancer|Captain|Scholar|Pilgrim)$/.test(br.teacher) ? 'the ' : ''}${esc(br.teacher)}, who teaches the <b>${esc(D.classes[br.cls].name)}</b>${br.dungeon ? `. The quest is in ${esc(br.dungeon)}${br.shut ? ', once there\'s a way in' : ''}` : ''}.</p>`;
    // Where a supply you've none of comes from.
    const from = Object.keys(u.cost).filter(k => k !== 'gold' && !have(k)).map(k => `${supplyName(k)} ${/[^s]s$/.test(supplyName(k)) ? 'come' : 'comes'} from ${D.buildings.supplies[k]?.from || D.dungeons[D.buildings.supplies[k]?.dungeon]?.name || 'a dungeon'}`);
    // And for one you've been bringing home, about how many more clears it'll take.
    const toGo = owned || needs ? [] : Object.entries(u.cost).flatMap(([k, n]) => { const d = D.buildings.supplies[k]?.dungeon, onHard = hardOK(s, d) && s.hard?.[d], h = (s.hauls?.[d] || 0) * (onHard ? D.tuning.hard.supply : 1), left = n - have(k), c = h > 0 && left > 0 ? Math.ceil(left / h) : 0;
      return c > 1 ? [`${left} ${supplyName(k)} to go: about ${c} more clears of ${/^The /.test(D.dungeons[d].name) ? 't' + D.dungeons[d].name.slice(1) : D.dungeons[d].name}, going by your last few`,
        // A long way off in a late dungeon: Hard mode is the quicker road, if they know about it.
        ...(c >= 8 && D.dungeons[d].way && !onHard ? [hardOK(s, d) ? `If you can clear it on Hard, about ${Math.ceil(left / h / D.tuning.hard.supply)}` : U.wardrum && id !== 'wardrum' ? `With Tobin's ${U.wardrum.name} it's about ${Math.ceil(left / h / D.tuning.hard.supply)}, if you can clear it on Hard` : null].filter(Boolean) : [])] : []; });
    // Idle is only as good as Auto is: say what it won't do yet, before anyone sends it into a dungeon.
    const bare = id === 'idle' && !owned ? [['autoab', 'it only swings your weapon'], ['potrules', 'it won\'t drink a potion']].filter(([k]) => !hasUpgrade(s, k)).map(([k, what]) => `Without the ${U[k].name}, ${what}.`).join(' ') : '';
    return `<div class="quest ${owned ? 'done' : can ? 'ready' : ''}"><b>${owned ? '✓ ' : ''}${esc(lvl > 1 ? u.name.split(',')[0] : u.name)}</b>${lvlNote}${brings}<p class="small">${esc(u.desc)}</p>${bare ? `<p class="small muted">${esc(bare)}</p>` : ''}${u.passive ? `<p class="small muted">${u.requires && U[u.requires]?.passive ? 'Adds' : 'While it stands'}: ${esc(landmarkLine(id))}.</p>` : ''}
      ${owned ? '<p class="muted small">Built.</p>' : needs ? `<p class="muted small">Needs the ${esc(builtName(U[u.requires]))} first.</p>`
        : `<p class="small">${cost} <span class="muted">(you have ${Object.keys(u.cost).map(k => `${have(k)} ${esc(nm(k))}`).join(', ')})</span></p>${from.length ? `<p class="small muted">${esc(from.join('. '))}.</p>` : ''}${toGo.length ? `<p class="small muted">${esc(toGo.join('. '))}.</p>` : ''}
        <button data-upbuy="${esc(id)}" ${can ? '' : 'disabled'}>Build it</button>`}</div>`;
  };
  // A lot shows as one card: its next level to build, or its last level once it's all built.
  const lotCard = id => { const base = id.replace(/[23]$/, ''), lv = [base, base + '2', base + '3'].filter(x => U[x]);
    return id === (lv.find(x => !hasUpgrade(s, x)) || lv.at(-1)); };
  // Class buildings in the order you'd get to them: by the latest dungeon whose supply they need
  // (the next level's, once a lot's built), then by how much they cost.
  const order = Object.keys(D.dungeons), tier = u => Math.max(-1, ...Object.keys(u.cost).filter(k => k !== 'gold').map(k => order.indexOf(D.buildings.supplies[k]?.dungeon)));
  const size = u => Object.entries(u.cost).reduce((t, [k, n]) => t + (k === 'gold' ? n / 100 : n), 0);
  const inGroup = g => { const list = Object.entries(U).filter(([id, u]) => u.group === g && (g !== 'landmark' || lotCard(id)));
    return g === 'landmark' ? list.sort(([, a], [, b]) => tier(a) - tier(b) || size(a) - size(b)) : list; };
  // One tab per group; each says how many things in it you could build right now.
  const ready = g => inGroup(g).filter(([id, u]) => !hasUpgrade(s, id) && !(u.requires && !hasUpgrade(s, u.requires)) && canPayFor(s, u.cost)).length;
  // What you've built leaves its tab for the Built tab, so each tab only holds what's left to do.
  // A lot counts once, at the highest level you've built.
  const nextLevel = id => { const base = id.replace(/[23]$/, ''), n = /[23]$/.test(id) ? +id.at(-1) : 1; return base + (n + 1); };
  const built = Object.entries(U).filter(([id, u]) => hasUpgrade(s, id) && (u.group !== 'landmark' || !(U[nextLevel(id)] && hasUpgrade(s, nextLevel(id)))));
  const tabList = [...Object.entries(C.groups), ['built', 'Built']];
  if (!tabList.some(([g]) => g === carpTab)) carpTab = tabList[0][0];
  const tabs = `<div class="chips tabs">${tabList.map(([g, name]) => `<button class="chip ${carpTab === g ? 'on' : ''}" data-ctab="${esc(g)}">${esc(name)}${g === 'built' ? ` <span class="muted">${built.length}</span>` : ready(g) ? ` <span class="good">${ready(g)}</span>` : ''}</button>`).join('')}</div>`;
  // Every tab's panel is there; only the picked one shows.
  // In town splits in two: lots that bring a new class (not built yet), then bonuses for the classes you have.
  const isNew = ([id]) => !/[23]$/.test(id) && !hasUpgrade(s, id) && lotBrings(id);
  // Anything that needs a supply from a dungeon you can't get into yet goes below a line, at the end.
  const reach = ([id, u]) => hasUpgrade(s, id) || inReach(s, u);
  // Those stay hidden: one line says how many, and which dungeon opens the first of them.
  const laterNote = list => { const dn = [...new Set(list.flatMap(([, u]) => Object.keys(u.cost).filter(k => k !== 'gold' && !reach([k, { cost: { [k]: 1e9 } }])).map(srcDungeon)).filter(Boolean))]
      .sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return `<p class="muted small qlater">Tobin has ${list.length} more idea${list.length > 1 ? 's' : ''} here for later, starting with supplies from ${esc(D.dungeons[dn[0]]?.name || 'deeper dungeons')}.</p>`; };
  const body = g => {
    if (g === 'built') return builtHtml();
    const all = inGroup(g).filter(([id]) => !hasUpgrade(s, id)), list = all.filter(reach), later = all.filter(e => !reach(e));
    const tail = later.length ? laterNote(later) : '';
    const more = list.length ? [] : Object.keys(C.groups).filter(o => o !== g && inGroup(o).some(e => !hasUpgrade(s, e[0]) && reach(e))).map(o => C.groups[o]);
    const empty = list.length ? '' : `<p class="muted small">Nothing left to build here for now.${more.length ? ` There's more under ${esc(more.join(' and '))}.` : ''}</p>`;
    if (g !== 'landmark') return empty + tree(list) + tail;
    const fresh = list.filter(isNew), rest = list.filter(e => !isNew(e));
    if (!list.length) return empty + tail;
    return `<div class="carpnote small"><b>New classes come from these.</b> Each one brings a teacher to town with a quest for the next dungeon, and the quest gives you the class. They're in the order you'll reach them, so once you have the supplies, this is the next thing to build.</div>
      ${fresh.length ? `<h3 class="qhead">New classes</h3><div class="qgrid">${fresh.map(row).join('')}</div>` : ''}
      ${rest.length ? `<h3 class="qhead">For the classes you have</h3><p class="muted small">Each gives a small bonus while it stands. Building them up gives more, and their third level leads to a class's capstone.</p><div class="qgrid">${rest.map(row).join('')}</div>` : ''}${tail}`;
  };
  const tree = list => {
      // Laid out by what each needs first: things with no prerequisite here on the first row,
      // then each row the things that need something above, lined up under what they need.
      const ids = new Set(list.map(([id]) => id)), byId = Object.fromEntries(list);
      const parent = id => ids.has(byId[id].requires) ? byId[id].requires : null;
      const depth = id => parent(id) ? 1 + depth(parent(id)) : 0;
      const kids = id => list.filter(([k]) => parent(k) === id).length;
      const rows = [];
      for (const e of list) (rows[depth(e[0])] ||= []).push(e);
      let prev = [];
      return rows.map((r, i) => {
        r.sort(([a, ua], [b, ub]) => prev.indexOf(parent(a)) - prev.indexOf(parent(b)) || kids(b) - kids(a));
        prev = r.map(([id]) => id);
        const after = [...new Set(r.map(([id]) => parent(id)).filter(Boolean))].map(id => builtName(byId[id]));
        return `${i ? `<p class="muted small qafter">↓ After the ${esc(after.join(' or the '))}</p>` : ''}<div class="qgrid">${r.map(row).join('')}</div>`;
      }).join('');
  };
  // The Built tab: everything you've had Tobin make, by tab, one line each.
  const builtHtml = () => !built.length ? '<p class="muted small">Nothing yet.</p>' : Object.entries(C.groups).map(([g, name]) => {
    const mine = built.filter(([, u]) => u.group === g);
    return mine.length ? `<h3 class="qhead">${esc(name)}</h3><ul class="builtlist">${mine.map(([id, u]) => { const lvl = u.group === 'landmark' ? (/[23]$/.test(id) ? +id.at(-1) : 1) : 0;
      return `<li><b>✓ ${esc(lvl > 1 ? u.name.split(',')[0] : u.name)}</b>${lvl ? ` <span class="muted small">level ${lvl} of 3</span>` : ''} <span class="muted small">${esc(u.desc)}</span></li>`; }).join('')}</ul>` : ''; }).join('');
  const groups = `${tabs}${tabList.map(([g]) => `<div class="tabbody" ${g === carpTab ? '' : 'hidden'}>${body(g)}</div>`).join('')}`;
  return `<p class="muted small">"Bring me the makings and I'll build it. Your cottage could do with some help, I'd say. I've seen it."</p>
    ${groups}
    <p class="muted small">Tobin builds for the town too: press Build${touchy ? '' : ' (<kbd>B</kbd>)'} outside to put up buildings on the grass.</p>`;
}

function guildHtml() {
  const s = G.save, ids = townClassIds();
  if (ids.length >= 8 && kindTab && D.classes[guildSel]?.kind !== kindTab) guildSel = ids.find(id => D.classes[id].kind === kindTab); // the card goes with the tab
  if (!ids.includes(guildSel)) guildSel = ids.find(id => !s.unlocked.includes(id)) || ids[0];
  const row = id => { const c = D.classes[id], known = s.unlocked.includes(id), ready = canLearn(s, id);
    return `<button class="hcls ${guildSel === id ? 'sel' : ''}" data-gpick="${esc(id)}"><span class="dot" style="background:${esc(c.color)}"></span>
      <span class="grow">${esc(c.name)}</span><span class="muted small">${known ? 'learned' : ready ? '<span class="good">ready</span>' : ''}</span></button>`; }, list = classesByKind(ids, row, guildSel);
  const id = guildSel, tc = townClassOf(id), c = D.classes[id], known = s.unlocked.includes(id);
  const have = k => k === 'gold' ? s.gold : s.supplies?.[k] || 0;
  const needs = classNeeds(s, id).map(n => `<li class="${n.ok ? 'good' : ''}">${n.ok ? '✓' : '·'} ${esc(n.text)}</li>`).join('');
  const cost = Object.entries(tc.cost).map(([k, n]) => `<li class="${have(k) >= n ? 'good' : ''}">${have(k) >= n ? '✓' : '·'} ${n.toLocaleString('en')} ${esc(k === 'gold' ? 'gold' : supplyName(k))} <span class="muted">(you have ${have(k).toLocaleString('en')})</span></li>`).join('');
  const act = known ? `<div class="note small">You know this one. Put it in a slot at the training hall.</div>`
    : `<div class="row"><button class="big" data-learn="${esc(id)}" ${canLearn(s, id) ? '' : 'disabled'}>Learn the ${esc(c.name)}</button>
      <span class="muted small">You don't get the payment back.</span></div>`;
  return `<div class="hcols two"><div><h3>Teachers</h3><div class="hlist">${list}</div>
      <p class="muted small">They turn up once you've got far enough to be worth teaching.</p></div>
    <div><h3>${esc(tc.teacher)} <span class="muted">· ${esc(c.name)}</span></h3><p>${esc(tc.pitch)}</p>
      ${known ? '' : `<p class="small"><b>First</b></p><ul class="needs small">${needs}</ul><p class="small"><b>Payment</b></p><ul class="needs small">${cost}</ul>`}
      ${act}${classCard(id)}</div></div>`;
}

// What you can do with the class you're looking at: put it in, swap it for one that's in, or take it out.
function hallActions(id) {
  const s = G.save, open = slotCount(s), c = D.classes[id];
  if (id === 'adventurer') return '';
  if (!s.unlocked.includes(id)) { const q = unlockQuest(id);
    return `<div class="note small">Not yours yet. ${q ? `You'll get it from the quest "${esc(q.name)}".` : ''}</div>`; }
  const spent = cls => { const n = spentIn(s, cls); return n ? ` <span class="muted">(${n} point${n === 1 ? '' : 's'})</span>` : ''; };
  if (s.active.includes(id)) return `<div class="row wrap"><button data-unslot="${esc(id)}">Take ${esc(c.name)} out</button>${spentIn(s, id) ? '<span class="muted small">Its talent points come back to you to spend again.</span>' : ''}</div>${leftOffHtml(id)}`;
  if (!open) return `<div class="note small">Your first slot opens after your first dungeon clear.</div>`;
  if (s.active.length < open) return `<div class="row"><button class="big" data-slotin="${esc(id)}">Put ${esc(c.name)} in slot ${s.active.length + 1}</button></div>`;
  return `<div class="row wrap"><span class="muted small">Your slots are full. Swap it in for</span>${s.active.map((a, i) =>
    `<button data-swap="${esc(id)}:${i}">${esc(D.classes[a].name)}${spent(a)}</button>`).join('')}</div>${s.active.some(a => spentIn(s, a)) ? '<p class="muted small">Whoever you take out, their talent points come back to you to spend again.</p>' : ''}`;
}

// A class that's in, with nothing of its own on a full bar (the bar was full when it came): offer its first ability a place.
const leftOff = id => { const bar = abilities().filter(Boolean), own = G.stats.abilities.filter(a => a.cls === id && !a.locked); return own.length && bar.length >= BAR_SIZE && !bar.some(a => a.cls === id) ? own[0] : null; };
function leftOffHtml(id) {
  const own = leftOff(id); if (!own) return '';
  return `<div class="note small">Your ability bar was full, so nothing of the ${esc(D.classes[id].name)}'s is on it. Put ${esc(own.name)} on in place of</div>
    <div class="row wrap">${abilities().map((a, i) => `<button data-barin="${esc(own.id)}:${i}">${esc(a.name)}</button>`).join('')}</div>`;
}

function setSlots(active, added) {
  const s = G.save;
  s.active = [...new Set(active.filter(Boolean))].slice(0, slotCount(s));
  // A class put in a slot brings its abilities onto a hand-made bar while there's room.
  if (s.bar && added) {
    s.bar = padBar(s.bar);
    const st = computeStats(s);
    for (const ab of st.abilities) if (ab.cls === added && !ab.locked) { const i = freeSlot(s.bar); if (i >= 0 && !s.bar.includes(ab.id)) s.bar[i] = ab.id; }
  }
  tidyTalents(s, pointsTotal(s, levelFor(s.totalXp)));
}

// Saved builds: which classes are out, talent points and the ability bar. Gear stays as it is.
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k]).map(k => [k, canon(v[k])])) : v;
const buildOf = s => JSON.stringify(canon({ active: s.active, talents: s.talents || {}, bar: s.bar ? padBar(s.bar) : null }));
function buildsHtml() {
  const s = G.save, list = s.builds || [], now = buildOf(s);
  if (!can('ledger')) return `<h3>Builds</h3><p class="muted small">${can('workshop') ? 'Tobin can make you a build ledger, to save your classes, talents and bar under a name and switch back in one click.' : 'Saving builds comes later.'}</p>`;
  return `<h3>Builds</h3>
    ${list.length ? list.map((b, i) => `<div class="build row ${buildOf(b) === now ? 'on' : ''}">
      <button class="grow" data-bload="${i}" title="${esc(buildPreview(b).bar)}">${esc(b.name)}<br><span class="muted small">${esc(buildPreview(b).line)}</span></button>
      <button class="link" data-bdel="${i}">Delete</button></div>`).join('') : '<p class="muted small">No builds yet. Save one and your classes, talents and ability bar are kept under a name, so you can switch back in one click.</p>'}
    <form class="row wrap" id="bsave" ${''}><input id="bname" maxlength="24" placeholder="Name this build" aria-label="Build name"><button>Save</button></form>`;
}
// What a saved build is, at a glance: its classes and where its talent points
// went; hovering shows its ability bar.
function buildPreview(b) {
  const pts = Object.entries(b.talents || {}).map(([t, rk]) => [t, Object.values(rk).reduce((x, y) => x + y, 0)]).filter(([, n]) => n);
  const all = Object.values(D.classes).flatMap(c => c.abilities), name = id => all.find(a => a.id === id)?.name || id;
  return { line: [b.active.map(id => D.classes[id].name).join(' + ') || 'Adventurer only', ...pts.map(([t, n]) => `${D.classes[t].name} ${n} pts`)].join(' · '),
    bar: b.bar ? `Bar: ${b.bar.map((id, i) => `${i + 1} ${id ? name(id) : '(empty)'}`).join(', ')}` : 'Bar: picked for you' };
}
function loadBuild(b) {
  const s = G.save, missing = b.active.filter(id => !s.unlocked.includes(id));
  s.active = b.active.filter(id => s.unlocked.includes(id)).slice(0, slotCount(s));
  s.talents = JSON.parse(JSON.stringify(b.talents || {}));
  const total = pointsTotal(s, levelFor(s.totalXp)), had = spentAll(s);
  tidyTalents(s, total);
  const st = computeStats(s);
  s.bar = b.bar ? padBar(b.bar).map(id => st.abilities.some(a => a.id === id && !a.locked) ? id : null) : null;
  return `Loaded ${b.name}.${missing.length ? ` ${missing.map(id => D.classes[id].name).join(' and ')} isn't yours, so that slot is empty.` : ''}${had > total ? " It spends more talent points than you have, so they're all back in the pool." : ''}`;
}

// The hall's copy of the ability bar: five numbered slots, tinted by class,
// with gaps wherever you leave them. Drag a tile onto another slot to swap
// them (an empty one included), or off the bar to take it off. Under it, one
// row per class you have out with all of that class's abilities: drag one
// onto a slot, or click it to add it (or, if it's on the bar, take it off).
const tint = a => `--tint:${D.classes[a.cls]?.color || '#888'}`;
const abSub = a => a.locked ? (a.quest ? 'lessons' : `Lv ${a.level}`) : abCost(a);
const abCost = (a, word = 'mp') => a.coins ? `${price(a)} coin${price(a) === 1 ? '' : 's'}` : `${a.mana} ${word}`;
function barHtml() {
  const on = abilities();
  // An ability you've switched off for Auto looks like any other on the bar, so it gets a mark.
  const auto = opt('autoAb') === 'on' ? autoList(G.save, on, G.stats.abilities) : null, off = a => auto && !a.locked && !byHand(a) && !auto.includes(a.id);
  const tiles = on.map((a, i) => !a ? `<div class="ab hab empty" data-slot="${i}"><kbd>${i + 1}</kbd><small>Empty</small></div>`
    : `<div class="ab hab tinted ${a.locked ? 'locked' : ''}" data-slot="${i}" data-drag="${esc(a.id)}" data-tipab="${esc(a.id)}" style="${tint(a)}">
      <kbd>${i + 1}</kbd><b>${esc(a.name)}</b><small>${abSub(a)}${off(a) ? ' · <span class="bad" title="Auto and Idle won\'t use this. Switch it on under Auto\'s order.">Auto off</span>' : ''}</small><button class="hx" data-bar-remove="${esc(a.id)}" aria-label="Take ${esc(a.name)} off the bar">✕</button></div>`).join('');
  const chip = a => { const k = on.indexOf(a);
    return `<button class="chip tinted ${a.locked ? 'locked' : ''} ${k >= 0 ? 'onbar' : ''}" data-bar-${k >= 0 ? 'remove' : 'add'}="${esc(a.id)}" data-drag="${esc(a.id)}" data-tipab="${esc(a.id)}" style="${tint(a)}">
    ${k >= 0 ? `<kbd>${k + 1}</kbd>` : '+'} ${esc(a.name)} <span class="muted">${abSub(a)}</span></button>`; };
  const rows = classList(G.save).map(id => { const c = D.classes[id], list = G.stats.abilities.filter(a => a.cls === id && !a.locked);
    return `<div class="abrow"><span class="abcls"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</span><div class="chips">${list.map(chip).join('') || '<span class="muted small">Nothing learned yet.</span>'}</div></div>`; }).join('');
  return `<div class="hotbar">${tiles}</div>${rows}
    <p class="${barNote ? 'warnline' : 'muted'} small" role="status">${barNote ? esc(barNote) : "Drag an ability onto a slot to put it there, or off the bar to take it off. Click one in the rows to add it to the bar, or to take it off if it's already there."}</p>
    ${on.some(Boolean) ? `<p class="small missing">${missing(on.filter(a => a && !a.locked)).map(esc).join(' ')}</p>` : ''}`;
}
// What this build hasn't got, when you know something that would do it: a way to heal, or to make mana once what's on your bar costs any.
// Gear and talents count. Nothing's said if there's nothing you could do about it here.
function missing(on) {
  const st = G.stats, tal = st.tal || {}, off = st.abilities.filter(a => !a.locked && !on.includes(a)), or = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} or ${l.at(-1)}` : l[0], name = l => or(l.slice(0, 3).map(a => a.name));
  const heals = a => a.heal || a.healPct || a.regen || a.drain || a.guardian || a.id === 'fieldbrew', mana = a => a.manaGain || a.manaPct || a.id === 'bloodlust', out = [];
  const healed = on.some(heals) || st.lifeLeech || st.hitLeech || st.healOnKill || tal.healOnKill || tal.killHeal || tal.spellLeech && on.some(a => a.damage) || G.save.active.some(c => ['mason', 'beekeeper'].includes(c)) || st.regrowth || on.some(a => ['treat', 'drinkingsong', 'cutlosses'].includes(a.id)), fed = G.save.active.some(c => D.classes[c]?.kind === 'engine') || on.some(mana) || st.manaOnHurt || st.critMana || st.cutthroat || st.freshMind || st.manaOnKill || tal.manaOnBurnKill || tal.manaOnWeaponHit;
  if (!healed && off.some(heals)) out.push(`Nothing on your bar heals you. ${name(off.filter(heals))} would.`);
  if (!fed && on.reduce((n, a) => n + (a.mana || 0), 0) > 0 && off.some(mana)) out.push(`Nothing you've got makes mana, so you'll run dry. ${name(off.filter(mana))} would help.`);
  return out;
}

// Put ability id into bar slot i: if it was already on the bar it swaps with
// whatever's in slot i (empty or not); if not, it takes slot i and whatever
// was there comes off the bar.
function barPlace(id, i) {
  const s = G.save, bar = abilities().map(a => a?.id || null), from = bar.indexOf(id);
  if (from >= 0) [bar[from], bar[i]] = [bar[i], bar[from]];
  else bar[i] = id;
  s.bar = bar; writeSave(s); refresh();
}
function barTakeOff(id) {
  const s = G.save;
  s.bar = abilities().map(a => a && a.id !== id ? a.id : null); writeSave(s); refresh();
}
let barNote = ''; // shown under the bar once, in place of the usual line
function barAdd(id) {
  const s = G.save, bar = abilities().map(a => a?.id || null), i = freeSlot(bar);
  if (bar.includes(id)) return;
  if (i < 0) { barNote = `Your bar's full. Take something off with its ✕ first, or drag ${G.stats.abilities.find(a => a.id === id)?.name || 'this'} onto the one you want to swap out.`; refresh(); barNote = ''; return; }
  bar[i] = id; s.bar = bar; writeSave(s); refresh();
}

// A ranked talent's effect at your rank, from its 'sum' template: {4} is 4 per rank,
// {1 turn} is 1 turn per rank, plural past 1.
function talentSum(tpl, r) {
  const n = v => +(v * r).toFixed(1);
  return tpl.replace(/\{([\d.]+)(?: ([^}]+))?\}/g, (_, v, w) => w ? `${n(v)} ${n(v) === 1 ? w : w.replace(/(\S+)$/, '$1s')}` : `${n(v)}`);
}
function talentsHtml(charLvl, pick) {
  const s = G.save, total = pointsTotal(s, charLvl), left = total - spentAll(s);
  const has = D.talents.trees[pick], live = treeIds(s);
  const later = has ? '' : `<p class="note small">The ${esc(D.classes[pick].name)} doesn't have a talent tree yet. Here's the Adventurer's in the meantime.</p>`;
  const shown = has ? pick : 'adventurer', idle = !live.includes(shown);
  const trees = [shown].map(tree => {
    const n = spentIn(s, tree), rk = s.talents[tree] || {};
    const rows = tiersOf(tree).map((tier, i) => {
      const open = tierOpen(s, tree, i), gate = tierGate(s, tree, i);
      return `<div class="tier ${open ? '' : 'shut'}" ${open ? '' : `title="${esc(`To open this tier: ${gate[0].toLowerCase()}${gate.slice(1)}.`)}"`}><span class="need">Tier ${i + 1}${open ? '' : `<br><span class="small">${esc(gate)}</span>`}</span><div class="tals">
        ${tier.map(t => { const r = rk[t.id] || 0, key = `${tree}:${t.id}`;
          if (t.milestone) return `<div class="tal milestone ${open ? 'on' : ''}">
            <div class="row"><b class="grow">${esc(t.name)}</b><span class="rank">${open ? 'Yours' : 'Milestone'}</span></div>
            <p>${esc(t.desc)}</p><p class="muted small">Free once tier ${i + 1} opens.</p></div>`;
          return `<div class="tal ${r ? 'on' : ''} ${t.highlight ? 'hl' : ''} ${!idle && canAdd(s, tree, t.id, total) ? 'ready' : ''}">
            <div class="row"><b class="grow">${esc(t.name)}</b><span class="rank">${r} / ${t.ranks}</span></div>
            <p>${esc(t.desc)}${r && t.sum ? ` <span class="muted">(${esc(talentSum(t.sum, r))})</span>` : ''}</p>
            <div class="btns"><button data-tadd="${esc(key)}" ${!idle && canAdd(s, tree, t.id, total) ? '' : 'disabled'} aria-label="Add a point to ${esc(t.name)}">+</button>
              <button data-tsub="${esc(key)}" ${canRemove(s, tree, t.id) ? '' : 'disabled'} aria-label="Take a point from ${esc(t.name)}">−</button></div></div>`; }).join('')}
      </div></div>`;
    }).join('');
    return `<h3>${esc(D.classes[tree].name)} tree <span class="muted">· ${n} point${n === 1 ? '' : 's'}</span>
      ${n ? `<button class="link" data-treset="${esc(tree)}">Reset</button>` : ''}</h3><div class="tree">${rows}</div>`;
  }).join('');
  const why = charLvl < D.talents.firstLevel ? `Your first point comes at character level ${D.talents.firstLevel}.` : `Points come steadily from character level ${D.talents.firstLevel}, up to ${D.talents.maxPoints} at level ${D.tuning.maxLevel}.`;
  return `<h3>Talents <span class="muted">· ${left} of ${total} points left</span>${spentAll(s) ? ' <button class="link" data-tresetall="1">Reset all</button>' : ''}</h3>
    <p class="muted small">${why} Every tree shares them. Each 3 points you spend in a tree open its next tier, and a tier's Milestone is free once it opens. You can change your mind any time you're in town.</p>
    ${tabsHtml(live.map(id => [id, `${esc(D.classes[id].name)}${canSpendIn(s, id, total) ? ' <span class="tag new">Points</span>' : ''}`]), shown, 'pick')}
    ${later}${idle ? `<p class="note small">Put ${esc(D.classes[shown].name)} in a slot to spend points here.</p>` : ''}${trees}`;
}

// A class's stat growth as whole numbers: what it gives you now, and the level
// the next point comes at ("+2 Health, next at level 12"). Crit and dodge are
// percentages and keep their decimals.
const STAT_WORDS = { hp: 'Health', mana: 'mana', armor: 'armor', damage: 'weapon damage', spell: 'spell power', crit: 'crit', dodge: 'dodge' };
function statGrowth(c, L) {
  return Object.entries(c.perLevel || {}).map(([k, per]) => {
    if (k === 'crit' || k === 'dodge') return `<li>+${Math.round(per * 1000) / 10}% ${STAT_WORDS[k]} per level <span class="muted">(+${Math.round(per * L * 1000) / 10}% for you)</span></li>`;
    const at = l => ['hp', 'mana'].includes(k) ? Math.round(per * l) : Math.floor(per * l);
    const now = at(L);
    let next = L + 1;
    while (next <= D.tuning.maxLevel && at(next) === now) next++;
    const nextText = next <= D.tuning.maxLevel ? ` <span class="muted">· ${now ? 'next' : 'first'} point at level ${next}</span>` : '';
    return now ? `<li>+${now} ${STAT_WORDS[k]}${nextText}</li>` : `<li>${STAT_WORDS[k][0].toUpperCase() + STAT_WORDS[k].slice(1)}${nextText}</li>`;
  }).join('');
}

// A spell is an ability that does its own damage instead of hitting with your
// weapon; it's what "spells" means on passives, talents and gear. Tagged wherever abilities are listed.
const SPELL_TIP = 'A spell does its own damage instead of hitting with your weapon. Anything that boosts spells boosts this.';
const spellTag = a => a.damage ? ` <span class="spelltag" title="${esc(SPELL_TIP)}">Spell</span>` : '';
// What an ability does in numbers, with your stats when it's yours to use
// (st), or its base numbers otherwise: "Damage 7–9 (4–6 base, +3 spell power, +15% spell damage)".
const range = ([a, b]) => a === b ? `${a}` : `${a}–${b}`;
function abilityNumbers(a, st) {
  const bonus = Math.round((st?.spellAll || 0) * (a.spellTimes || 1)), out = [];
  if (a.damage) {
    const k = 1 + (st?.spellPct || 0), now = a.damage.map(d => Math.round((d + bonus) * k));
    const parts = [`${range(a.damage)} base`, bonus && `+${bonus} spell power`, k > 1 && `+${Math.round((k - 1) * 100)}% spell damage`].filter(Boolean);
    out.push(st ? `Damage ${range(now)}${parts.length > 1 ? ` (${parts.join(', ')})` : ''}` : `Damage ${range(a.damage)}, plus your spell power`);
  }
  // Weapon damage or spell power, whichever's bigger.
  if (a.either && st && asSpell(st)) { const sp = st.spellPct || 0; out.push(`Damage ${Math.round(Math.round(bonus * a.power) * (1 + sp))} (${Math.round(a.power * 100)}% of your ${bonus} spell power${sp ? `, +${Math.round(sp * 100)}% spell damage` : ''})`); }
  else if (a.power && st) out.push(`Damage ${range(st.dmg.map(d => Math.round(d * a.power)))} (${Math.round(a.power * 100)}% of your weapon's ${range(st.dmg)})${a.payback ? `, up to ${range(st.dmg.map(d => Math.round(d * (a.power + a.payback.per * a.payback.max / 100))))} after ${a.payback.max} hits` : ''}`);
  if (a.burn) out.push(`Burning ${a.burn.dmg + Math.round(bonus / 3)} a turn for ${a.burn.turns} turns${bonus >= 2 ? ` (${a.burn.dmg} base, +a third of your spell power)` : ''}`);
  if (a.heal) { const h = Math.round((a.heal + bonus) * (1 + (st?.healing || 0))); out.push(st && h !== a.heal ? `Heals ${h} (${a.heal} base${bonus ? `, +${bonus} spell power` : ''}${st.healing ? `, +${Math.round(st.healing * 100)}% healing` : ''})` : `Heals ${a.heal}`); }
  if (a.summon && st) {
    const L = summonLevel(a), m = monsterAt(a.summon.id, L), add = summonSpell(a.summon.fly, st), more = summonMore(st);
    out.push(`${a.summon.name}: ${a.summon.fly ? 'pecks' : `${Math.round(m.hp * a.summon.hp * more.hp)} Health, bites`} for ${range(m.damage.map(d => Math.max(1, Math.round(d * a.summon.dmg * more.dmg)) + add))}`);
  }
  if (a.honeyPct && st) out.push(`Heals ${Math.round(st.maxHp * a.honeyPct / 100 * (1 + (st.healing || 0)))} a turn`);
  for (const k of ['jellyPct', 'treatPct', 'drinkPct', 'backPct']) if (a[k] && st && k !== 'backPct') out.push(`Heals ${Math.round(st.maxHp * a[k] / 100 * (1 + (st.healing || 0)))}`);
  for (const k of ['swarmPct', 'sicPct']) if (a[k] && st) out.push(`Damage ${Math.round(Math.max(avgWeapon(st), st.spellAll) * a[k] / 100)}${k === 'swarmPct' ? ' a turn' : ''}`);
  if (a.mortar && st) out.push(`Guard ${Math.round(st.maxHp * a.mortar / 100 * (1 + (st.tal?.guardPct || 0)))}`);
  if (a.brickPct && G.run?.ward && st) out.push(`+${Math.round(G.run.ward * a.brickPct / 100)} for the Guard you've got`);
  if (a.downPct && G.run && st) out.push(`Damage ${Math.round(G.run.ward * a.downPct / 100)} right now, with ${G.run.ward} Guard`);
  if (a.perMana && G.run && st) { const n = Math.max(a.mana, Math.min(a.all, Math.floor(G.run.mana))); out.push(`${n * a.perMana}% right now, for ${n} mana`); }
  if (a.pot && st) out.push(`Heals ${Math.round(potHeal(a.pot, st.maxHp, st) * (1 + st.healing))} a turn`);
  if (a.settle && st) out.push(`Damage: twice your tab, plus ${bonus} spell power${st.spellPct ? `, +${Math.round(st.spellPct * 100)}% spell damage` : ''}`);
  if (a.id === 'honk' && st) out.push(`The goose nips for ${nipDamage(st)} when it has a go by itself`);
  if (a.thorns) out.push(`Thorns ${a.thorns.dmg + bonus}${bonus ? ` (${a.thorns.dmg} base, +${bonus} spell power)` : ''}`);
  if (a.ward) { const w = Math.round((a.ward + bonus) * (1 + (st?.tal?.guardPct || 0))); out.push((st && w !== a.ward ? `Guard ${w} (${a.ward} base${bonus ? `, +${bonus} spell power` : ''}${st.tal?.guardPct ? `, +${Math.round(st.tal.guardPct * 100)}% Guard` : ''})` : `Guard ${a.ward}`) + (a.wardPer ? `, +${a.wardPer} per summon` : '')); }
  return out.join(' · ');
}

const recharge = a => a.killRecharge ? `recharges after ${a.killRecharge} kills` : a.cooldown ? `${a.cooldown} turn cooldown` : 'no cooldown';

// A class well behind the ones you use looks like a downgrade, but early levels cost very little next to later ones.
function catchUp(id) {
  const s = G.save, L = classLevel(s, id), top = s.active.filter(a => a !== id).sort((a, b) => classLevel(s, b) - classLevel(s, a))[0], T = top ? classLevel(s, top) : 0;
  if (id === 'adventurer' || !s.unlocked.includes(id) || T - L < 10 || T >= D.tuning.maxLevel) return '';
  const xp = classXp(s, id) + classXpFor(top, T + 1) - classXpFor(top, T); let to = L; while (to < T && classXpFor(id, to + 1) <= xp) to++;
  return to - L >= 3 ? `It'll catch up. The XP it takes your ${D.classes[top].name} to go up one level would take the ${D.classes[id].name} to level ${to}.` : '';
}
function classCard(id) {
  const c = D.classes[id], xp = classXp(G.save, id), L = classLevel(G.save, id);
  const gateL = id === 'adventurer' ? levelFor(G.save.totalXp) : L, locked = a => a.quest ? !G.save.qabilities.includes(a.id) : gateL < a.level;
  const p = xpProg(id), pct = Math.round(100 * p.frac);
  // Ability text with your numbers (Bandage's heal, talents), where the class is active.
  const st = computeStats(G.save), live = st.abilities, mine = a => live.find(x => x.id === a.id);
  const desc = a => (mine(a) || { desc: abilityDesc(a) }).desc;
  // Numbers with your stats for a class that's in a slot; base numbers for one that isn't.
  const nums = a => mine(a) ? abilityNumbers(mine(a), st) : abilityNumbers(a, null);
  return `<div class="cls">
    <div class="row"><span class="dot" style="background:${esc(c.color)}"></span><span class="grow"><b>${esc(c.name)} ${L}</b>${kindTag(id)} ${lessonsOf(id).length ? starRow(G.save, id) : ''}</span>
      <span class="muted small">${p.max ? 'Max level' : `${p.into.toLocaleString('en')} of ${p.need.toLocaleString('en')} XP`}</span></div>
    <div class="xpbar${maxCls(p)}" style="--tint:${esc(c.color)}"><i style="width:${pct}%"></i></div>
    ${catchUp(id) ? `<p class="small good">${esc(catchUp(id))}</p>` : ''}
    <p class="muted small">${esc(c.role || '')}</p>
    ${c.passiveText ? `<p class="small"><b>Passive:</b> ${esc(c.passiveText)}</p>` : ''}
    <p class="small"><b>Stat growth</b></p><ul class="growth small">${statGrowth(c, L)}</ul>
    ${(() => {
      const have = c.abilities.filter(a => !locked(a)), soon = c.abilities.filter(locked), bar = abilities().map(a => a?.id);
      // Which of these are on your bar right now.
      const off = a => mine(a) && bar.includes(a.id) ? ' <span class="tag">On your bar</span>' : '';
      return `<ul class="abil">${have.map(a => `<li><b>${esc(a.name)}</b>${spellTag(a)}${off(a)} <span class="muted">${abCost(mine(a) || a, 'mana')} · ${recharge(mine(a) || a)}</span><br>${esc(desc(a))}${nums(a) ? `<br><span class="nums">${esc(nums(a))}</span>` : ''}</li>`).join('')}</ul>
        ${soon.length ? `<div class="qsep"><span>Still to come</span></div><ul class="abil">${soon.map(a =>
          // Abilities still to come: greyed out, details on hover or tap.
          `<li class="locked" title="${esc(desc(a))}"><details><summary><b>${esc(a.name)}</b>${spellTag(a)}
            <span class="muted">${a.quest ? 'from the Practical' : `at ${id === 'adventurer' ? 'character ' : ''}level ${a.level}`}</span></summary>${esc(desc(a))}</details></li>`).join('')}</ul>` : ''}`;
    })()}</div>`;
}

// Drag gear in the cottage: from the stash or Saved items onto a slot to equip it
// (the slots it fits light up), or from a slot back onto the stash to take it off.
// Double-clicking an item equips it too. Clicking still opens it, as before.
let dragUid = null;
function equipFromHome(uid, slot) {
  const s = G.save, f = findItem(uid), it = f?.it;
  if (!it || f.slot || !slotsFor(it).includes(slot)) return false;
  const from = s.stash.includes(it) ? s.stash : s.vault;
  from.splice(from.indexOf(it), 1);
  s.stash.push(...wear(s.equip, it, slot)); tidySets(s);
  homeSel = null; writeSave(s); renderPlace(); return true;
}
// Gear being dragged is known by its uid, or 'slot:helmet' for something equipped, with 'bag:' in front of either on a run.
const GEAR = '.sitem[data-hsel][draggable=true], .dslot[data-hsel][draggable=true], .sitem[data-bsel][draggable=true], .dslot[data-bsel][draggable=true]';
const gearUid = b => b.dataset.bsel ? 'bag:' + b.dataset.bsel : b.dataset.hsel;
const clearDrop = () => document.querySelectorAll('.dropok, .dropping').forEach(e => e.classList.remove('dropok', 'dropping'));
const draggedItem = uid => uid.startsWith('bag:') ? G.run?.bag.find(x => x.uid === uid.slice(4)) : findItem(uid)?.it;
function lightDrops(uid) {
  const inBag = uid.startsWith('bag:'), u = inBag ? uid.slice(4) : uid;
  if (u.startsWith('slot:')) { document.querySelector('.hstash')?.classList.add('dropok'); return; }
  const it = draggedItem(uid);
  for (const sl of it ? slotsFor(it) : []) document.querySelector(`.dslot[data-${inBag ? 'bsel' : 'hsel'}="slot:${sl}"]`)?.classList.add('dropok');
  if (!inBag && it) document.querySelector('.sellbox')?.classList.add('dropok');
}
const overDrop = t => { document.querySelectorAll('.dropping').forEach(x => x !== t && x.classList.remove('dropping')); t?.classList.add('dropping'); };
// Let go of `uid` over `t`: a slot it fits, the stash or bag (to take something off), or a place that sells it.
function dropGear(uid, t) {
  const s = G.save, off = t.matches('.hstash, [data-off]');
  if (uid.startsWith('bag:')) { // the bag on a run
    const u = uid.slice(4);
    if (u.startsWith('slot:')) { if (off && s.equip[u.slice(5)]) { unequipToBag(u.slice(5)); saveRun(); bagSel = null; renderBag(); } return; }
    if (t.dataset.bsel?.startsWith('slot:')) { equipFromBag(u, t.dataset.bsel.slice(5)); saveRun(); bagSel = t.dataset.bsel; renderBag(); }
    return;
  }
  sellArmed = false;
  if (uid.startsWith('slot:')) {
    const sl = uid.slice(5); if (!off || !s.equip[sl]) return;
    s.stash.push(s.equip[sl]); delete s.equip[sl]; tidySets(s); homeSel = null; writeSave(s); renderPlace(); return;
  }
  if (t.matches('.sellbox')) {
    const k = s.stash.findIndex(i => i.uid === uid); if (k < 0) return;
    const [it] = s.stash.splice(k, 1), g = sellPrice(it); s.gold += g; sfx('coins'); writeSave(s); refresh(`Sold ${esc(it.name)} for ${g}g.`); return;
  }
  if (t.dataset.hsel?.startsWith('slot:')) equipFromHome(uid, t.dataset.hsel.slice(5));
}
// With a mouse it's the browser's own drag and drop.
$('modal').addEventListener('dragstart', e => {
  const b = e.target.closest?.(GEAR);
  if (!b || carry) { if (carry) e.preventDefault(); return; }
  dragUid = gearUid(b); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragUid); lightDrops(dragUid);
});
$('modal').addEventListener('dragend', () => { dragUid = null; clearDrop(); });
$('modal').addEventListener('dragover', e => {
  const t = e.target.closest?.('.dropok');
  if (!t || !dragUid) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move'; overDrop(t);
});
$('modal').addEventListener('drop', e => {
  const t = e.target.closest?.('.dropok'), uid = dragUid;
  dragUid = null; clearDrop();
  if (!t || !uid) return;
  e.preventDefault(); dropGear(uid, t);
});
// With a finger it's done here, because a phone's own version is slow, and the slots are often off the screen. Hold an item for a
// moment to pick it up (a quick swipe still scrolls), and a tray slides in with everywhere it can go, so there's no scrolling to do.
let carry = null;
const HOLD = 200;
function dropTray(uid, y) {
  const inBag = uid.startsWith('bag:'), u = inBag ? uid.slice(4) : uid, it = draggedItem(uid), box = (attrs, name, note, cls = '') => `<div class="dropbox dropok ${cls}" ${attrs}><b>${name}</b><span>${note}</span></div>`;
  const el = document.createElement('div'); el.id = 'droptray'; el.className = y > innerHeight * 0.55 ? 'top' : '';
  el.innerHTML = u.startsWith('slot:') ? box('data-off="1"', 'Take it off', inBag ? 'Into your bag' : 'Into your stash')
    : slotsFor(it).map(sl => box(`data-${inBag ? 'bsel' : 'hsel'}="slot:${esc(sl)}"`, esc(SLOT_NAMES[sl]), worn(sl) ? `Instead of ${esc(worn(sl).name)}` : 'Nothing there yet')).join('')
      + (inBag ? '' : box('', 'Sell it', `${sellPrice(it)}g`, 'sellbox'));
  document.body.append(el);
}
function putDown(t) {
  const h = carry; carry = null; if (!h) return;
  clearTimeout(h.timer); h.el.draggable = true; h.ghost?.remove(); h.el.classList.remove('dragging'); $('droptray')?.remove(); clearDrop();
  if (h.moved) { dragClick = true; setTimeout(() => { dragClick = false; }, 60); }
  if (t) dropGear(h.uid, t);
}
$('modal').addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  if (carry) { putDown(null); return; } // a second finger puts it back
  const el = e.target.closest(GEAR); if (!el) return;
  carry = { el, id: e.pointerId, x: e.clientX, y: e.clientY, uid: gearUid(el) }; el.draggable = false;
  carry.timer = setTimeout(() => {
    const h = carry; if (!h || !(h.uid.includes('slot:') || draggedItem(h.uid))) return;
    const r = h.el.getBoundingClientRect(), g = h.ghost = h.el.cloneNode(true);
    g.classList.add('ghost'); g.style.width = `${r.width}px`; g.style.height = `${r.height}px`; h.dx = h.x - r.left; h.dy = h.y - r.top + 14; // a little above the finger, so you can see it
    g.style.left = `${h.x - h.dx}px`; g.style.top = `${h.y - h.dy}px`; document.body.append(g); h.el.classList.add('dragging'); showTip(null);
    lightDrops(h.uid); dropTray(h.uid, h.y);
  }, HOLD);
});
addEventListener('pointermove', e => {
  if (!carry || e.pointerId !== carry.id) return;
  const far = Math.hypot(e.clientX - carry.x, e.clientY - carry.y) > 8;
  if (!carry.ghost) { if (far) putDown(null); return; } // it's a swipe, so let the page scroll
  if (far) carry.moved = true;
  carry.ghost.style.left = `${e.clientX - carry.dx}px`; carry.ghost.style.top = `${e.clientY - carry.dy}px`;
  overDrop(document.elementFromPoint(e.clientX, e.clientY)?.closest('.dropok'));
});
addEventListener('pointerup', e => { if (carry && e.pointerId === carry.id) putDown(carry.moved ? document.elementFromPoint(e.clientX, e.clientY)?.closest('.dropok') : null); });
addEventListener('pointercancel', e => { if (carry && e.pointerId === carry.id) putDown(null); });
$('modal').addEventListener('touchmove', e => { if (carry?.ghost) e.preventDefault(); }, { passive: false }); // hold the page still while you drag
$('modal').addEventListener('contextmenu', e => { if (carry) e.preventDefault(); });
// A second click on the same stash item, quickly (a double-click), equips it.
// Opening an item moves the list down, so the first click waits a moment
// before it opens anything, in case a second one is on its way.
let pickTimer = null, pickUid = null;
function stashClick(uid) {
  if (pickTimer && pickUid === uid) {
    clearTimeout(pickTimer); pickTimer = pickUid = null;
    const it = findItem(uid)?.it;
    if (it && !findItem(uid).slot) equipFromHome(uid, slotFor(G.save.equip, it));
    return;
  }
  clearTimeout(pickTimer); pickUid = uid;
  pickTimer = setTimeout(() => { pickTimer = pickUid = null; if (place?.id !== 'home') return; homeSel = homeSel === uid ? null : uid; renderPlace(); if (homeSel) showBagDetail(); }, TWICE);
}
$('modal').addEventListener('click', e => {
  if (!place) return;
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'closeplace') { closePlace(); return; }
  if (b.dataset.enter) { place = null; $('modal').hidden = true; enterDungeon(b.dataset.enter); return; }
  if (b.dataset.poster) { actPick[showTab] = b.dataset.poster; renderPlace(); return; }
  if (b.dataset.dvtab) { delveTab = b.dataset.dvtab; renderPlace(); return; }
  if (b.dataset.dvfrom) { delveOf(G.save).from = +b.dataset.dvfrom; writeSave(G.save); renderPlace(); return; }
  if (b.dataset.dvladder) { const n = buildLadder(G.save); if (n) { sfx('build'); writeSave(G.save); refresh(`The ladder goes down to floor ${n} now. You can start from floor ${n + 1}.`); } return; }
  if (b.dataset.showtab) { showTab = b.dataset.showtab; renderPlace(); return; }
  if (b.dataset.act) { place = null; $('modal').hidden = true; enterAct(b.dataset.act, !!b.dataset.tall); return; }
  if (b.dataset.handall) {
    const { n, paid, ups } = cashAll();
    sfx('coins'); refresh(esc([`${n} job${n > 1 ? 's' : ''} stamped DONE. ${paid ? `That's ${paid}.` : ''}`, ...ups].join(' ')));
    for (const el of $('modal').querySelectorAll('.note, .purse')) el.classList.add('pop');
    return;
  }
  if (b.dataset.handin) {
    refresh(esc(boardHandIn(b.dataset.handin)));
    for (const el of $('modal').querySelectorAll('.note, .purse')) el.classList.add('pop'); // a little flourish per job
    return;
  }
  if (b.dataset.take) { const j = G.save.bounties.find(x => x.uid === b.dataset.take); if (j) j.taken = true; writeSave(G.save); refresh(); return; }
  if (b.dataset.btab) { boardTab = b.dataset.btab; renderPlace(); return; }
  if (b.dataset.accept) { accept(G.save, b.dataset.accept); writeSave(G.save); refresh(); return; }
  if (b.dataset.sellpot && b.dataset.all && potArmed !== b.dataset.sellpot && spareOf(G.save, b.dataset.sellpot) > 5) { potArmed = b.dataset.sellpot; refresh(`That's every one you don't carry. Press it again to sell all ${spareOf(G.save, potArmed)}.`); return; }
  potArmed = '';
  if (b.dataset.sellpot) { if (sellSpares(G.save, b.dataset.sellpot, b.dataset.all ? Infinity : 1)) { sfx('coins'); writeSave(G.save); } refresh(); return; }
  if (b.dataset.buy) {
    const pr = potionPrice(G.save, b.dataset.buy);
    if (G.save.gold >= pr) { G.save.gold -= pr; G.save.potions[b.dataset.buy] = (G.save.potions[b.dataset.buy] || 0) + 1; writeSave(G.save); }
    refresh();
    return;
  }
  const s = G.save;
  // Gear comes out of the stash or Saved items, whichever has it.
  const take = uid => { const k = s.stash.findIndex(i => i.uid === uid); if (k >= 0) return s.stash.splice(k, 1)[0];
    const v = (s.vault || []).findIndex(i => i.uid === uid); return v >= 0 ? s.vault.splice(v, 1)[0] : null; };
  if (b.dataset.equip) {
    const it = take(b.dataset.equip), slot = b.dataset.hand || it.slot;
    const both = handsNote(s.equip, it, slot); s.stash.push(...wear(s.equip, it, slot)); tidySets(s);
    writeSave(s); refresh(both ? `You equip ${esc(it.name)}. ${esc(both)}` : undefined); return;
  }
  if (b.dataset.unequip) { s.stash.push(s.equip[b.dataset.unequip]); delete s.equip[b.dataset.unequip]; tidySets(s); writeSave(s); refresh(); return; }
  if (b.dataset.tovault) { toVault(s, b.dataset.tovault); sellArmed = false; writeSave(s); refresh(); return; }
  if (b.dataset.fromvault) { fromVault(s, b.dataset.fromvault); writeSave(s); refresh(); return; }
  if (b.dataset.tostand) { openCottage('gear'); homeSel = b.dataset.tostand; renderPlace(); return; }
  if (b.dataset.sellout) { const u = b.dataset.sellout; if (!sellOut.delete(u)) sellOut.add(u); sellArmed = false; refresh(); return; }
  if (b.dataset.hrarity) { const r = b.dataset.hrarity, bk = s.bucket = bucketRules(s); bk.rar = r === 'all' ? [] : bk.rar.includes(r) ? bk.rar.filter(x => x !== r) : [...bk.rar, r]; sellArmed = false; writeSave(s); renderPlace(); return; }
  if (b.dataset.hsort) { homeSort = b.dataset.hsort; renderPlace(); return; }
  if (b.dataset.sell) { s.gold += sellPrice(take(b.dataset.sell)); writeSave(s); refresh(); return; }
  if (b.dataset.gsetwear) { const r = equipGearSet(s, +b.dataset.gsetwear), set = s.gearSets[+b.dataset.gsetwear];
    writeSave(s); refresh(r?.missing.length ? `Equipped ${esc(set.name)}, minus what's gone: ${r.missing.map(sl => SLOT_NAMES[sl].toLowerCase()).join(', ')}.` : `Equipped ${esc(set.name)}.`); return; }
  if (b.dataset.gsetsave) { const i = +b.dataset.gsetsave; saveGearSet(s, s.gearSets[i].name, i); writeSave(s); refresh(`Saved what you have equipped as ${esc(s.gearSets[i].name)}.`); return; }
  if (b.dataset.gsetdel && b.dataset.sure == null) { b.dataset.sure = ''; b.textContent = '?'; b.title = 'Press again to delete it'; b.classList.add('danger'); return; }
  if (b.dataset.gsetdel) { const [set] = s.gearSets.splice(+b.dataset.gsetdel, 1); writeSave(s); refresh(`Deleted the ${esc(set.name)} set. Its gear stays in Saved items.`); return; }
  if (b.id === 'sellarm') { sellArmed = true; refresh(); return; }
  if (b.id === 'sellcancel') { sellArmed = false; refresh(); return; }
  if (b.id === 'standsell') { sellArmed = true; armedAt = Date.now(); renderPlace(); return; }
  if (b.id === 'standyes' && Date.now() - armedAt < 350) return; // the second half of a double tap isn't a yes
  if (b.id === 'sellall' || b.id === 'standyes') {
    let n = 0, g = 0;
    for (const it of b.id === 'standyes' ? standSale(s) : bucketFor()) { g += sellPrice(take(it.uid)); n++; }
    s.gold += g; sellArmed = false; sfx('coins');
    writeSave(s); refresh(`Sold ${n} item${n === 1 ? '' : 's'} for ${g.toLocaleString('en')}g.`); return;
  }
  if (b.dataset.enchant) { marketTab = 'smith'; const [sl, i] = b.dataset.enchant.split(':'), it = s.equip[sl]; const m = it && enchant(s, it, +i); if (m) writeSave(s); refresh(m ? esc(m) : ''); return; }
  if (b.dataset.comslot) { commSlot = b.dataset.comslot; renderPlace(); return; }
  if (b.dataset.comkind) { commKind = b.dataset.comkind; renderPlace(); return; }
  if (b.dataset.combonus) { commBonus = b.dataset.combonus; renderPlace(); return; }
  if (b.dataset.comgo) { const it = commission(s, commKind, commBonus); if (it) { sfx('coins'); writeSave(s); refresh(`He hands you ${esc(it.name)}. It's in your cottage.`); } return; }
  if (b.dataset.trtab) { traderTab = b.dataset.trtab; renderPlace(); return; }
  if (b.dataset.cartbuy) { const it = buyCart(s); if (it) { sfx('coins'); writeSave(s); refresh(`${esc(it.name)} is yours. It's in your cottage.`); } return; }
  if (b.dataset.carthold) { holdCart(s); writeSave(s); refresh(s.cart.held ? '"I\'ll keep it under the seat for you."' : '"Back on the cart it goes."'); return; }
  if (b.dataset.crate) { const [id, k] = b.dataset.crate.split(':'), n = buyCrate(s, id, +k); if (n) { sfx('coins'); writeSave(s); refresh(`Bought ${n} ${esc(supplyName(id))}.`); } return; }
  if (b.dataset.feast) { const line = holdFeast(s); if (line) { sfx('coins'); writeSave(s); refresh(esc(line)); } return; }
  if (b.dataset.statue) { const n = buyStatue(s); if (n) { sfx('coins'); writeSave(s); place.name = 'Your statue'; refresh('That\'s you, in the square, for everyone to walk past.'); } return; }
  if (b.dataset.upstairs) { const it = buyUpstairs(s, b.dataset.upstairs); if (it) { sfx('coins'); writeSave(s); refresh(b.dataset.upstairs === 'stairs' ? 'The stairs hold. Close this and walk into them to go up.' : `${esc(it.name)}: delivered, and carried up by someone else.`); } return; }
  if (b.dataset.smtab) { smithTab = b.dataset.smtab; refresh(); return; }
  if (b.dataset.gamble) { marketTab = 'smith'; const m = gamble(s, b.dataset.gamble); writeSave(s); refresh(m ? esc(m) : ''); return; }
  if (b.dataset.tadd || b.dataset.tsub) {
    const [tree, id] = (b.dataset.tadd || b.dataset.tsub).split(':');
    // A milestone comes free with its tier, so say when one arrives or goes.
    const free = () => tiersOf(tree).flatMap((t, i) => tierOpen(s, tree, i) ? t.filter(x => x.milestone) : []), had = free();
    if (b.dataset.tadd && canAdd(s, tree, id, pointsTotal(s, levelFor(s.totalXp)))) addPoint(s, tree, id);
    if (b.dataset.tsub && canRemove(s, tree, id)) removePoint(s, tree, id);
    const has = free(), got = has.find(x => !had.includes(x)), lost = had.find(x => !has.includes(x));
    writeSave(s); refresh(got ? `That opens a new tier, and ${esc(got.name)} comes free with it: ${esc(got.desc)}` : lost ? `That shuts a tier, so you lose ${esc(lost.name)}.` : ''); return;
  }
  if (b.dataset.treset) { resetTree(s, b.dataset.treset); writeSave(s); refresh(); return; }
  if (b.dataset.tresetall) { s.talents = {}; writeSave(s); refresh(); return; }
  if (b.dataset.learn) { const id = b.dataset.learn, c = D.classes[id];
    if (learnClass(s, id)) { writeSave(s); banner(`New class: ${c.name}`, 'Set it up at the training hall.', c.color); refresh(`${esc(townClassOf(id).teacher)} takes you on. The ${esc(c.name)} is yours: put it in a slot at the training hall.`); }
    return; }
  if (b.dataset.kind) { kindTab = b.dataset.kind; renderPlace(); return; }
  if (b.dataset.pick) { kindTab = null; hallSel = b.dataset.pick; renderPlace(); return; }
  if (b.dataset.gpick) { kindTab = null; guildSel = b.dataset.gpick; renderPlace(); return; }
  if (b.dataset.upbuy) { const u = D.town.carpenter.upgrades[b.dataset.upbuy];
    if (u && !hasUpgrade(s, b.dataset.upbuy) && canPayFor(s, u.cost)) {
      for (const [k, n] of Object.entries(u.cost)) if (k === 'gold') s.gold -= n; else s.supplies[k] -= n;
      s.upgrades.push(b.dataset.upbuy); checkSupplyQuests(s);
      if (G.town) refolk(G.town.outside || G.town); // whoever it brings to town is there when you come out
      // These two do nothing switched off, so buying one turns it on.
      const turnsOn = { autoab: 'autoAb', repeat: 'repeat' }[b.dataset.upbuy];
      if (turnsOn) { settings[turnsOn] = 'on'; writeSettings(settings); }
      writeSave(s);
      // A gadget: Tobin tells you what it does and where it is.
      const intro = D.farm.intros?.[b.dataset.upbuy];
      if (/^deed/.test(b.dataset.upbuy)) G.town = makeTown(G.town?.p, s);
      // Shown as a long toast over the page, so nothing on it moves.
      if (intro) { refresh(`<span class="long"></span>Tobin: "${esc(intro)}"`); return; }
      if (/^deed/.test(b.dataset.upbuy)) { G.town = makeTown(G.town?.p, s); refresh(D.farm.intros?.[b.dataset.upbuy] ? `<span class="long"></span>Tobin: "${esc(D.farm.intros[b.dataset.upbuy])}"` : 'Tobin\'s lads get to work, and the new field is yours to build on.'); return; }
      refresh(`Tobin ${/^(Clear|Drain) /.test(u.name) ? esc(u.name.toLowerCase().replace(/^\w+/, '$&s')) : `builds you the ${esc(builtName(u))}`}.${b.dataset.upbuy === 'stamp' ? ' Try it out at the job board.' : ''}${b.dataset.upbuy === 'enchanter' ? ' The smith can rework bonuses now, at the market.' : ''}${u.holds ? ' It\'s in your cottage.' : u.sets ? ' Gear sets are in your cottage.' : u.way ? ` ${D.dungeons[u.way].name} is open.` : u.group === 'adventure' ? ' Its settings are in the Menu.' : b.dataset.upbuy === 'forge' ? ' The smith is back at the market.' : b.dataset.upbuy === 'ledger' ? ' Builds are at the training hall.' : ''}`);
    }
    return; }
  if (b.dataset.lesson) { const [cls, n] = b.dataset.lesson.split(':'); enterLesson(cls, +n); return; }
  if (b.dataset.htab) {
    hallTab = b.dataset.htab;
    // Talents opens on a tree you can spend a point in, if the one you were on has nowhere to put it.
    if (hallTab === 'talents') { const s = G.save, total = pointsTotal(s, levelFor(s.totalXp)), can = id => canSpendIn(s, id, total);
      if (!can(hallSel)) hallSel = [...s.active, 'adventurer'].find(id => id && can(id)) || hallSel; }
    renderPlace(); return; }
  if (b.dataset.ctab) { carpTab = b.dataset.ctab; renderPlace(); return; }
  if (b.dataset.mktab) { marketTab = b.dataset.mktab; renderPlace(); return; }
  if (b.dataset.rgtab) { ridgeStop(); rgTab = b.dataset.rgtab; rgFight = null; renderPlace(); return; }
  if (b.dataset.rgbuy) { if (rgBuy(G.save, b.dataset.rgbuy)) { writeSave(G.save); sfx('coins'); refresh(`A new ${D.ridge.towers[b.dataset.rgbuy].name} is yours to place.`); } return; }
  if (b.dataset.rgpath) { const [i, id] = b.dataset.rgpath.split(':'); if (!(rgFight?.f) && rgSetPath(G.save, +i, id)) { writeSave(G.save); refresh(); } return; }
  if (b.dataset.rgup) { if (rgUpgrade(G.save, +b.dataset.rgup)) { writeSave(G.save); sfx('coins'); refresh('Upgraded.'); } return; }
  if (b.dataset.rgmap) { ridgeStop(); const [id, L] = b.dataset.rgmap.split(':'); const keep = rgFight?.map === id ? rgFight.placed : {}; const lim = rgLimitOf(rgMapDef(id), +L || 0), placed = Object.fromEntries(Object.entries(keep).slice(0, lim)); rgFight = { map: id, lvl: +L || 0, placed, sel: null, f: null, res: null }; renderPlace(); return; }
  if (b.dataset.rgsel) { if (rgFight && !rgFight.f) { rgFight.sel = +b.dataset.rgsel; renderPlace(); } return; }
  if (b.dataset.rgpad) { ridgePad(b.dataset.rgpad); return; }
  if (b.dataset.rggo) { ridgeGo(); return; }
  if (b.dataset.rgfast) { rgFast = !rgFast; if (rgTimer) ridgeRun(); renderPlace(); return; }
  if (b.dataset.rgback) { ridgeStop(); rgFight = null; renderPlace(); return; }
  if (b.dataset.petmuck) { petMsg = petMuck(G.save) ? 'You muck out the pet house. Everyone looks relieved, you included.' : ''; writeSave(G.save); refresh(); return; }
  if (b.dataset.petfeed || b.dataset.petgroom || b.dataset.petplay || b.dataset.petname || b.dataset.petfree) {
    const s = G.save, [id, toy] = (b.dataset.petfeed || b.dataset.petgroom || b.dataset.petplay || b.dataset.petname || b.dataset.petfree).split(':'), p = petsOf(s).find(q => q.id === id); if (!p) return;
    if (b.dataset.petfeed) petMsg = petFeed(s, p) ? `${p.name} wolfs it down.` : '';
    else if (b.dataset.petgroom) petMsg = petGroom(s, p) ? `${p.name} leans into the brush.` : '';
    else if (b.dataset.petplay) { const r = petPlay(s, p, toy); petMsg = r == null ? '' : r ? `${p.name} goes wild for the ${D.pets.toyNames[toy].toLowerCase()}! That's the favourite.` : `${p.name} humours you with the ${D.pets.toyNames[toy].toLowerCase()}, but it's not the favourite.`; }
    else if (b.dataset.petname) { const n = prompt(`A new name for ${p.name}?`, p.name); if (n) { petRename(s, id, n); petMsg = `${p.name} it is.`; } }
    else if (b.dataset.petfree) { if (!confirm(`Let ${p.name} go back to the wild? It might turn up again one day.`)) return; petRelease(s, id); petMsg = `${p.name} trots off without looking back.`; }
    writeSave(s); renderPlace(); return;
  }
  if (b.dataset.rgbuymap) { if (rgBuyMap(G.save, rgMapDef(b.dataset.rgbuymap))) { writeSave(G.save); refresh(`${rgMapDef(b.dataset.rgbuymap).name} is open.`); } return; }
  if (b.dataset.rgwmap) { rgOf(G.save).watchMap = b.dataset.rgwmap; writeSave(G.save); refresh(); return; }
  if (b.dataset.stask != null) { const r = askAround(G.save, +b.dataset.stask); if (r != null) { writeSave(G.save); refresh(r ? 'Widow Fenwick says it all checks out.' : 'Widow Fenwick says the second claim never happened.'); } return; }
  if (b.dataset.stin != null) { const a = admit(G.save, +b.dataset.stin); if (a) { if (G.town) G.town.refolk = true; writeSave(G.save); refresh(`${a.name} moves in.`); } return; }
  if (b.dataset.staway != null) { const a = turnAway(G.save, +b.dataset.staway); if (a) { writeSave(G.save); refresh(`You turn ${a.name} away. They might try again later.`); } return; }
  if (b.dataset.stleave) { const a = askToLeave(G.save, b.dataset.stleave); if (a) { if (G.town) G.town.refolk = true; writeSave(G.save); refresh(`${a.name} packs up and leaves.`); } return; }
  if (b.dataset.mytab) { mayorTab = b.dataset.mytab; renderPlace(); return; }
  if (b.dataset.decide) { const [qi, i] = b.dataset.decide.split(':').map(Number), r = mayorDecide(G.save, i, qi); if (r) { writeSave(G.save); sfx('coins'); refresh(r); } return; }
  if (b.dataset.hiredep) { if (hireDeputy(G.save)) { writeSave(G.save); sfx('coins'); refresh('The deputy takes the desk by the door and sharpens three pencils.'); } return; }
  if (b.dataset.depaddon) { if (buyAddon(G.save, b.dataset.depaddon)) { writeSave(G.save); sfx('coins'); refresh(`${D.mayor.deputy.addons[b.dataset.depaddon].name}: done.`); } return; }
  if (b.dataset.depfriend) { toggleFriend(G.save, b.dataset.depfriend); writeSave(G.save); refresh(); return; }
  if (b.dataset.depmode) { G.save.mayor.deputy.mode = b.dataset.depmode; writeSave(G.save); refresh(); return; }
  if (b.dataset.hsel) {
    if (place.only !== 'bucket') sellArmed = false;
    if (b.classList.contains('sitem') && place.only !== 'bucket') { stashClick(b.dataset.hsel); return; }
    homeSel = homeSel === b.dataset.hsel ? null : b.dataset.hsel; renderPlace();
    if (homeSel && innerWidth <= 700) document.querySelector('.hdetail')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    return;
  }
  if (b.dataset.works || b.dataset.worksall) {
    const s = G.save, bb = (s.buildings || []).find(x => x.uid === place.uid); if (!bb) { renderPlace(); return; }
    if (b.dataset.worksall) { if (defOf(bb.id).converts) tend(s, bb); else collect(s, bb); }
    else { const [act, k, n] = b.dataset.works.split(':'); if (act === 'in') putIn(s, bb, k, +n); else takeBack(s, bb, act === 'back' ? 'in' : 'out', k, +n); }
    writeSave(s); sfx('loot'); refresh(); return;
  }
  if (b.dataset.ship) { const bb = (G.save.buildings || []).find(x => x.uid === place.uid); if (bb && ship(G.save, bb, b.dataset.ship, +b.dataset.n)) { writeSave(G.save); sfx('loot'); } renderPlace(); return; }
  if (b.dataset.sow) { const bb = (G.save.buildings || []).find(x => x.uid === place.uid); if (bb && sow(G.save, bb, b.dataset.sow)) { writeSave(G.save); sfx('build'); closePlace(); G.town.msg = `You plant the ${cropOf(b.dataset.sow).name.toLowerCase()}. Clear some dungeon floors and it'll be ready.`; drawTown(); } return; }
  if (b.dataset.chore) { (G.save.chores ||= {})[b.dataset.chore] = b.dataset.v === '1'; writeSave(G.save); renderPlace(); return; }
  if (b.dataset.gadd || b.dataset.gmove || b.dataset.gdel) {
    const s = G.save, r = (s.gearRules = gearRules(s).map(x => ({ ...x })));
    if (b.dataset.gadd) r.push({ rarity: 'normal', old: false, stat: null, act: 'sell' });
    else if (b.dataset.gdel) r.splice(+b.dataset.gdel, 1);
    else { const [i, d] = b.dataset.gmove.split(':').map(Number); [r[i], r[i + d]] = [r[i + d], r[i]]; }
    writeSave(s); refresh(); return;
  }
  if (b.dataset.choretab) { choreTab = b.dataset.choretab; renderPlace(); return; }
  if (b.dataset.route) { const r = (G.save.route ||= []), k = r.indexOf(b.dataset.route); if (k >= 0) r.splice(k, 1); else r.push(b.dataset.route); writeSave(G.save); renderPlace(); return; }
  if (b.dataset.vset) { const v = (G.save.valet ||= {}), k = b.dataset.vset, x = b.dataset.v;
    v[k] = k === 'pref' ? x || null : k === 'margin' ? +x : x === '1'; writeSave(G.save); renderPlace(); return; }
  if (b.dataset.vlock) { const l = ((G.save.valet ||= {}).locks ||= []), k = l.indexOf(b.dataset.vlock); if (k >= 0) l.splice(k, 1); else l.push(b.dataset.vlock); writeSave(G.save); renderPlace(); return; }
  if (b.dataset.gfloor) { (G.save.gambling ||= {}).floor = +b.dataset.gfloor; writeSave(G.save); renderPlace(); return; }
  if (b.dataset.gslot) { const g = (G.save.gambling ||= {}), sl = (g.slots ||= []), k = sl.indexOf(b.dataset.gslot); if (k >= 0) sl.splice(k, 1); else sl.push(b.dataset.gslot); writeSave(G.save); renderPlace(); return; }
  if (b.dataset.fmount) { mount(G.save, b.dataset.fmount); writeSave(G.save); refresh(); return; }
  if (b.dataset.mtab) { museumTab = b.dataset.mtab; renderPlace(); return; }
  if (b.dataset.donate || b.dataset.donateall) {
    const s = G.save, ilvl = Math.max(1, levelFor(s.totalXp));
    const res = b.dataset.donate ? [donate(s, ...b.dataset.donate.split(':'), ilvl)].filter(Boolean) : donateAll(s, b.dataset.donateall, ilvl);
    if (!res.length) return;
    const last = res[res.length - 1];
    donated(res); refresh(res.length > 1 ? `Ottilie labels ${res.length} new cases and looks very pleased.` : `Ottilie puts ${last.name} on display.`);
    return;
  }
  if (b.dataset.fclaim) { const c = claimChallenge(G.save); if (c) { writeSave(G.save); refresh(`"Not bad." He hands over ${c.tokens} token${c.tokens > 1 ? 's' : ''} and ${c.gold} gold${c.fish ? `, and ${c.fish} Fish from his keepnet` : ''}, then thinks up the next one.`); } return; }
  if (b.dataset.ftoken) {
    const o = buyToken(G.save, b.dataset.ftoken, Math.max(1, levelFor(G.save.totalXp)));
    if (o) { writeSave(G.save); refresh({ crate: 'He drags a crate of fish out from under his bucket.', baitbox: `A box of ${o.supply ? supplyName(o.supply) : 'bait'}. You don't ask.`, float: 'A float painted with a tiny eye. It seems to be watching the water.', plaque: 'A trophy plaque. There\'s room for one more fish on your wall.', lure: 'He twists the ring off his finger and drops it in your hand. "Don\'t lose it."' }[o.id]); }
    return;
  }
  if (b.dataset.fsell) { const g = sellRare(G.save, b.dataset.fsell); writeSave(G.save); refresh(`The Fisher gives you ${g} gold for it.`); return; }
  if (b.dataset.post) { const [i, ci] = b.dataset.post.split(':').map(Number), r = moderate(G.save, i, ci); if (r) { writeSave(G.save); refresh(r.result); } return; }
  if (b.dataset.warden) { G.save.warden = b.dataset.warden; writeSave(G.save); renderPlace(); return; }
  if (b.dataset.ordermin != null) { G.save.orderMin = +b.dataset.ordermin; writeSave(G.save); renderPlace(); return; }
  if (b.dataset.tvtab) { tavernTab = b.dataset.tvtab; renderPlace(); return; }
  if (b.dataset.fillorder != null) { const r = fillOrder(G.save, +b.dataset.fillorder); if (r) { writeSave(G.save); const m = mealOf(r.meal);
    refresh(`Hilde sends out ${r.n} ${r.n === 1 ? m.name : m.name + 's'} to ${whoName(r.who)}. +${r.gold} gold${r.goodwill ? `, and ${whoName(r.who)} likes you a bit more` : ''}.`); } return; }
  if (b.dataset.special) { if (cookSpecial(G.save)) { writeSave(G.save); refresh('Hilde brings out her special, and looks very pleased with herself.'); } return; }
  if (b.dataset.sellspecial) { const g = sellSpecial(G.save); if (g) { writeSave(G.save); refresh(`Hilde pays you ${g} gold for it, and hides it in the cold room.`); } return; }
  if (b.dataset.bait) { setBait(G.save, b.dataset.bait); writeSave(G.save); renderPlace(); return; }
  if (b.dataset.cook) { const id = b.dataset.cook; if (cook(G.save, id)) { writeSave(G.save); refresh(`Hilde brings out the ${mealOf(id).name}.`); } return; }
  if (b.dataset.funmount) { unmount(G.save, b.dataset.funmount); writeSave(G.save); refresh(); return; }
  if (b.dataset.hfilter) { homeFilter = b.dataset.hfilter; sellArmed = false; renderPlace(); return; }
  if (b.dataset.slotin) { setSlots([...s.active, b.dataset.slotin], b.dataset.slotin); writeSave(s); refresh(''); return; }
  if (b.dataset.swap) { const [id, i] = b.dataset.swap.split(':'), a = [...s.active]; a[+i] = id; setSlots(a, id); writeSave(s); refresh(''); return; }
  if (b.dataset.barin) { const [id, i] = b.dataset.barin.split(':'); barPlace(id, +i); return; }
  if (b.dataset.unslot) { setSlots(s.active.filter(id => id !== b.dataset.unslot)); writeSave(s); refresh(''); return; }
  if (b.dataset.bload) { const m = loadBuild(s.builds[+b.dataset.bload]); writeSave(s); refresh(esc(m)); return; }
  if (b.dataset.bdel) { const [gone] = s.builds.splice(+b.dataset.bdel, 1); writeSave(s); refresh(`Deleted ${esc(gone.name)}.`); return; }
  if (autoOrderClick(b)) { refresh(); return; }
  if (b.dataset.barRemove) { barTakeOff(b.dataset.barRemove); return; }
  if (b.dataset.barAdd) { barAdd(b.dataset.barAdd); return; }
  if (b.dataset.look) { G.save.look = +b.dataset.look; writeSave(G.save); refresh(); return; }
});

const cartKeep = sel => { const b = builtOne(+sel.dataset.cartkeep); if (b) { setKeep(b, sel.dataset.k, sel.value); writeSave(G.save); } };
$('modal').addEventListener('change', e => {
  if (!place) return;
  if (e.target.dataset.grule) { const s = G.save, r = (s.gearRules = gearRules(s).map(x => ({ ...x }))), x = r[+e.target.dataset.grule], k = e.target.dataset.gk, v = e.target.value;
    x[k] = k === 'old' ? v === '1' : k === 'stat' ? (v || null) : v; writeSave(s); refresh(); return; }
  if (e.target.dataset.under) { const s = G.save; s.bucket = { ...bucketRules(s), [e.target.dataset.under]: +e.target.value }; sellArmed = false; writeSave(s); renderPlace(); return; }
  if (e.target.id === 'hstat') { homeStat = e.target.value; sellArmed = false; renderPlace(); return; }
  if (e.target.dataset.mode) { const [id, k] = e.target.dataset.mode.split('|'), s = G.save;
    const set = k === 'hard' ? (s.hard ||= {}) : ((s.modes ||= {})[id] ||= {}), key = k === 'hard' ? id : k;
    if (e.target.checked) set[key] = true; else delete set[key];
    writeSave(s); refresh(); return; }
  if (e.target.dataset.cartkeep) { cartKeep(e.target); renderPlace(); return; }
  if (e.target.dataset.mkeep) { const k = (G.save.mealKeep ||= {}); if (e.target.checked) k[e.target.dataset.mkeep] = true; else delete k[e.target.dataset.mkeep]; writeSave(G.save); return; }
});

$('modal').addEventListener('submit', e => {
  if (e.target.id === 'gsetform') {
    e.preventDefault();
    const name = $('gsetname').value.trim();
    if (!name) { $('gsetname').focus(); return; }
    const s = G.save, i = (s.gearSets || []).findIndex(x => x.name.toLowerCase() === name.toLowerCase());
    saveGearSet(s, name, i); writeSave(s); refresh(`Saved what you have equipped as ${esc(name)}.`); return;
  }
  if (e.target.id === 'plaqueform') {
    e.preventDefault(); carve(G.save, $('plaque').value); writeSave(G.save); refresh(G.save.statue.line ? 'Carved, for good. Or until you change it.' : 'You leave it blank. Mysterious.'); return;
  }
  if (e.target.id === 'youform') {
    e.preventDefault();
    const name = $('yname').value.trim().slice(0, 20);
    if (!name) { $('yname').focus(); return; }
    G.save.name = name; writeSave(G.save); refresh(`Nice to meet you, ${esc(name)}.`); return;
  }
  if (e.target.id !== 'bsave') return;
  e.preventDefault();
  const s = G.save, name = $('bname').value.trim();
  if (!name) { $('bname').focus(); return; }
  const b = { name, active: [...s.active], talents: JSON.parse(JSON.stringify(s.talents || {})), bar: s.bar ? [...s.bar] : null };
  s.builds ||= [];
  const i = s.builds.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
  if (i >= 0) s.builds[i] = b; else s.builds.push(b);
  writeSave(s); refresh(`Saved ${esc(name)}.`);
});

// ---- dungeon ----

// Heading out: a diamond wipe closes over town, then opens on the dungeon.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let stoppedBefore = []; // workshops already stopped when this run set out
const enterNow = id => { if (!repeatRuns) away = markAway(G.save); stoppedBefore = stuckShops(G.save, true); startRun(id); saveRun(); showRun(); }; // no wipe (and the debug handle's version)
function enterDungeon(id) {
  const go = () => enterNow(id);
  if (calm()) { go(); return; }
  autoStop(); walking = null;
  startWipe('diamond', 'out', () => { go(); startWipe('diamond', 'in'); paint(); });
  paint();
}

// The Showground: an act starts and ends with the same wipe, and you come out where you went in.
let delveTab = 'down';
let actPick = {}, showTab = 'acts', actFrom = null; // the poster you're looking at on each tab, and where in town you were standing
function enterAct(id, tall = false) {
  if (G.town) actFrom = { ...G.town.p };
  const go = () => { startAct(id, { tall }); showRun(); };
  autoStop(); walking = null;
  if (calm()) { go(); return; }
  startWipe('diamond', 'out', () => { go(); startWipe('diamond', 'in'); paint(); });
  paint();
}
// The Practical: a lesson starts and ends like an act, and you come out where you went in.
function enterLesson(cls, n) {
  if (G.town) actFrom = { ...G.town.p };
  const go = () => { startLesson(cls, n); holdBanner(); showRun(); };
  autoStop(); walking = null;
  if (calm() || inLesson()) { go(); return; }
  startWipe('diamond', 'out', () => { go(); startWipe('diamond', 'in'); paint(); });
  paint();
}
function lessonUndo() { if (!undo()) return; targeting = aimAt = pending = null; $('modal').hidden = true; clearWipe(); lastHp = null; draw(); $('cv').focus(); }
function lessonAgain() { const L = G.run?.arena; if (L?.lesson) { clearWipe(); enterLesson(L.cls, L.n); } }
function backToHall() { const cls = G.run?.arena?.cls; $('modal').hidden = true; showTown('', actFrom); hallTab = 'practical'; if (cls) hallSel = cls; openPlace(placeOf('hall')); }
function showActEnd(kind) {
  if (inLesson()) { if (kind === 'left') { backToHall(); return; } $('modal').className = ''; $('modal').innerHTML = lessonOver(kind); $('modal').hidden = false; $('modal').querySelector('button').focus(); return; }
  if (kind === 'left') { backToShow(); return; }
  $('modal').className = '';
  $('modal').innerHTML = actOver(kind);
  $('modal').hidden = false; $('modal').querySelector('button').focus();
}
function backToShow() { $('modal').hidden = true; showTown('', actFrom); openPlace(placeOf('showground')); }

function showRun() {
  lastHp = null; targeting = null; walking = null; place = null;
  $('title').hidden = true;
  $('game').hidden = false;
  $('modal').hidden = true; $('modal').className = '';
  draw();
  $('cv').focus();
  // Repeat: Idle picks up again once the wipe in has played.
  if (repeatStart) { repeatStart = false; setTimeout(() => { if (G.run && !G.run.over && idling()) autoStart(); }, calm() ? 100 : 700); }
}

function abilities() { return barAbilities(G.save, G.stats); }
// The newer classes' effects in the HUD: the Paladin's Aura and Divine Shield,
// the Rogue's Killing Spree, the Ranger's traps, and what the Esotericist remembers using.
function statusMore(r) {
  const st0 = G.stats, named = id => st0.abilities.find(a => a.id === id)?.name || id;
  return [r.curse && `<span class="status blood" title="Healing does ${Math.round(D.tuning.curseCut * 100)}% less until this wears off. A Health Potion lifts it.">Cursed ${r.curse.turns}</span>`,
    r.aura && `<span class="status regen">Aura ${r.aura.turns - 1}</span>`,
    r.divine && `<span class="status ward">Divine Shield ${r.divine.turns - 1}</span>`,
    r.spree && `<span class="status blood">Killing Spree ${r.spree.turns - 1}</span>`,
    r.reprise > 0 && `<span class="status mind">Reprise${r.reprise > 1 ? ` ×${r.reprise}` : ''}</span>`,
    r.perfect && `<span class="status mind">Perfect Recall ${r.perfect.turns}</span>`,
    r.grudge > 0 && G.save.bar?.includes('payback') && `<span class="status blood" title="How much harder your next Payback hits, for the hits you've taken.">Payback +${(st0.abilities.find(a => a.payback)?.payback.per || 0) * r.grudge}%</span>`,
    r.terrain && `<span class="status regen">Know the Ground ${r.terrain.turns - 1}</span>`,
    r.lockin && `<span class="status ward">Lock-in ${r.lockin.turns}</span>`,
    r.wobble && `<span class="status blood" title="You hit ${r.wobble.soft}% softer and dodge ${r.wobble.pct}% more often.">Wobbly ${r.wobble.turns - 1}</span>`,
    r.pot && `<span class="status regen">Stew Pot ${r.pot.turns}</span>`,
    r.biting && G.save.bar?.includes('cast') && `<span class="status mind" title="Your next Cast costs nothing.">They're Biting</span>`,
    r.house && `<span class="status mind" title="Your next ability costs nothing. It waits until you use one.">On the house</span>`,
    r.streak && `<span class="status mind">Hot Streak ${r.streak.turns - 1}</span>`,
    r.lucky && `<span class="status blood" title="You hit 25% harder.">Lucky ${r.lucky.turns - 1}</span>`,
    r.twin && `<span class="status blood">Twin String ${r.twin.turns - 1}</span>`,
    r.keystone && `<span class="status ward">Keystone ${r.keystone.turns - 1}</span>`,
    st0.purse > 0 && `<span class="status mind" title="Coins for your Paymaster abilities. It isn't your own gold.">Purse ${Math.floor(r.coins || 0)} / ${st0.purse}</span>`,
    r.hazard && `<span class="status blood">Hazard Pay ${r.hazard.turns - 1}</span>`,
    r.honey && `<span class="status regen">Honey ${r.honey.turns}</span>`,
    r.jelly && `<span class="status regen">Royal Jelly ${r.jelly.turns - 1}</span>`,
    r.kicked && `<span class="status blood">Kick the Hive ${r.kicked.turns - 1}</span>`,
    st0.songs > 0 && `<span class="status mind" title="What's playing. Each song goes on until you start another.">${r.finale ? `Grand Finale ${r.finale.turns - 1}` : Object.keys(SONGS).filter(onSong).map(k => SONGS[k]).join(' and ')}</span>`,
    r.heel && `<span class="status ward">Heel ${r.heel.turns - 1}</span>`,
    r.alpha && `<span class="status blood">Alpha ${r.alpha.turns - 1}</span>`,
    st0.beast > 0 && r.beastDown > 0 && `<span class="status mind" title="Your beast's on its way back.">${esc(beastOf(G.save.beast || 'rat').name)} back in ${r.beastDown}</span>`,
    st0.clock > 0 && `<span class="status mind" title="When this gets to nothing, you get a turn and nobody else does. It only counts in a fight.">Clock ${r.midnight > 0 ? 'stopped' : Math.max(1, st0.clock - (r.clock || 0))}</span>`,
    r.overwind > 0 && `<span class="status mind" title="How many more abilities won't take a turn.">Wound up ${r.overwind}</span>`,
    r.flock && `<span class="status regen">Geese ${r.flock.turns}</span>`,
    tabOwed(r) >= 1 && `<span class="status blood" title="Still to come out of your Health, a bit every turn. It can't kill you.">Tab ${tabOwed(r)}</span>`,
    st0.mapTiles > 0 && !r.map.ring && `<span class="status mind" title="How much of this floor you've seen. ${st0.mapMana} mana for every ${st0.mapTiles} new tiles.">Map ${Math.floor(100 * mapShare(r))}%${r.finished ? ', finished' : ''}</span>`,
    r.traps?.length && `<span class="status regen">Traps ${r.traps.length}</span>`,
    G.stats.freshMind && recentAbilities().length && `<span class="status mind" title="Using any of these again gives no Fresh Mind mana">Recent: ${recentAbilities().map(id => esc(named(id))).join(', ')}</span>`,
  ].filter(Boolean).join('');
}
// The Auto row over the ability bar: the Auto button, then quick toggles for
// whatever Auto settings Tobin has built (mode, Repeat, abilities).
function autoRow() {
  if (!can('auto') || settings.auto === 'off') return '';
  const chips = (key, list) => list.map(([v, label]) => `<button class="chip ${opt(key) === v ? 'on' : ''}" data-qset="${key}" data-value="${v}" aria-label="${{ auto: 'Mode', repeat: 'Repeat', autoAb: 'Abilities' }[key]}: ${label}">${label}</button>`).join('');
  const modes = [['on', 'On'], ['careful', 'Careful'], ...(can('idle') ? [['idle', 'Idle']] : [])];
  return `<div class="autorow"><button class="ab item${autoOn ? ' on' : ''}" data-auto="1"><kbd>F</kbd><b>${idling() ? 'Idle' : 'Auto'}</b></button>
    <span class="lbl">Mode</span>${chips('auto', modes)}
    ${can('repeat') ? `<span class="lbl">Repeat</span>${chips('repeat', [['off', 'Off'], ['on', 'On']])}` : ''}
    ${can('autoab') ? `<span class="lbl">Abilities</span>${chips('autoAb', [['off', 'Off'], ['on', 'On']])}<button class="chip" data-qabs="1">Choose…</button>` : ''}</div>`;
}
// In a run, the bar shows what an ability costs right now (free under Reprise).
const runSub = a => a.locked ? abSub(a) : a.coins ? (isFree(a) ? 'free' : abCost(a)) : a.all ? `${costOf(a) || 0} mp` : costOf(a) !== a.mana ? 'free' : `${a.mana} mp`;

// Found gear, but never opened the bag: the Bag button glows, and the first piece gets a banner.
// Not for anyone who already has something equipped, who knows how this works.
function gearTip() {
  const s = G.save, seen = (s.seen ||= {});
  if (seen.bag || !G.run?.bag.length || Object.values(s.equip || {}).some(Boolean)) return false;
  if (!seen.gear) { seen.gear = 1; banner('You found some gear', `${touchy ? 'Tap Bag' : 'Press B'} to open your bag and equip it.`, '#e0b060'); }
  return true;
}
// Who's with you, a tag for each kind so a crowd doesn't push the bar about. The bar over its head says what its Health is out of.
// A crow has none to show, and one that's staying needs no tag.
function companyTags(r) {
  const kinds = {}; for (const al of r.allies || []) (kinds[al.id] ||= []).push(al);
  return Object.entries(kinds).map(([id, l]) => {
    const turns = l[0].turns == null ? '' : ` · ${Math.min(...l.map(al => al.turns))}`; if (l[0].fly && !turns) return '';
    return `<span class="status regen">${l[0].block ? `Buttress, ${l.length} block${l.length > 1 ? 's' : ''},` : l.length > 1 ? `${l.length} ${esc(D.monsters[id]?.plural || `${l[0].name}s`)}` : esc(l[0].name)}${l[0].fly ? '' : ` ${l.reduce((n, al) => n + al.hp, 0)}`}${turns}</span>`; }).join('');
}
function draw() {
  const r = G.run;
  if (!r) { if (G.town) drawTown(); return; }
  const st = G.stats, act = !!r.arena;
  $('game').classList.toggle('act', act); $('game').classList.toggle('short', !!r.arena?.short);
  $('hud').innerHTML = `
    <div class="hleft"><div class="hstat">${r.regen ? `<span class="status regen">Renew ${r.regen.turns}</span>` : ''}${r.brace ? `<span class="status ward">Brace ${r.brace.turns}</span>` : ''}${r.blood ? `<span class="status blood">Bloodlust ${r.blood.turns}</span>` : ''}${r.thorns ? `<span class="status regen">Thornskin ${r.thorns.turns - 1}</span>` : ''}${statusMore(r)}${companyTags(r)}</div><span class="gslot">${r.ward ? `<span class="status ward">Guard ${r.ward}</span>` : ''}</span></div>
    <div class="hmid"><div class="meter hp"><i style="width:${100 * r.hp / st.maxHp}%"></i>${tabOwed(r) >= 1 ? `<i class="tab" style="left:${100 * Math.max(0, r.hp - tabOwed(r)) / st.maxHp}%;width:${100 * Math.min(r.hp, tabOwed(r)) / st.maxHp}%"></i>` : ''}<span>Health ${r.hp} / ${st.maxHp}</span></div>
    <div class="meter mp"><i style="width:${100 * r.mana / st.maxMana}%"></i><span>Mana ${Math.floor(r.mana)} / ${st.maxMana}</span></div>
    <div class="xpbars" data-xptip="1" tabindex="0" aria-label="XP for each class">${classList(G.save).map(id => { const p = xpProg(id); return `<span class="${maxCls(p).trim()}" style="--tint:${esc(D.classes[id].color)}"><i style="width:${100 * p.frac}%"></i></span>`; }).join('')}</div></div>
    <div class="facts"><span class="where"><span>${esc(r.dungeon.name)}</span>${act ? '' : `${(r.modes || []).map(k => ` <b style="color:${esc(D.museum.challenges[k].color)}">${esc(D.museum.challenges[k].name)}</b>`).join('')}<span> · floor ${r.delve ? `${depthOf(r)}, level ${r.dungeon.levels[0]}` : `${r.floor + 1} / ${r.dungeon.floors.length}`}</span>`}</span>
      <button class="menubtn" id="tosettings">Menu${touchy ? '' : ' <kbd>O</kbd>'}</button></div>`;
  if (xpTipOn) showTip($('hud').querySelector('[data-xptip]')); // keep an open XP tip up to date
  // Enter's slot is always on the bar, lit up when there's something here to use.
  const here = o => o && r.p.x === o.x && r.p.y === o.y;
  const use = here(r.portal) ? 'Go home' : here(r.stairs) ? 'Descend' : here(r.shrine) || here(r.altar) ? 'Pray' : '';
  const bar = abilities(), last = bar.findLastIndex(Boolean);
  $('bar').innerHTML = (act ? '' : autoRow()) + bar.slice(0, last + 1).map((a, i) => {
    if (!a) return `<span class="ab gap"><kbd>${i + 1}</kbd></span>`;
    const cd = r.cds[a.id] || 0, kc = r.kcds[a.id] || 0, short = !affordable(a);
    // The Esotericist: what Fresh Mind would give you back is next to the cost, and one you've used lately hasn't got it.
    const minds = st.freshMind && a.mana > 0 && !a.locked && !a.forget, stale = minds && !isFresh(a), back = minds ? `<i class="fresh${stale ? ' off' : ''}">+${st.freshMind * (st.tal.unrepeated ? 2 : 1)}</i>` : ''; // (hidden, it still takes up its space, so no button changes size)
    return `<button class="ab tinted ${a.locked ? 'locked' : ''} ${short ? 'short' : ''} ${stale ? 'stale' : ''} ${targeting === a || (a.toggle && r[a.toggle]) ? 'on' : ''}" data-ab="${i}" style="${tint(a)}"${stale ? ' title="Used lately, so no mana back"' : ''}
><kbd>${i + 1}</kbd><b>${esc(a.name)}</b>
      <small>${act && cd > 0 && r.arena.sealed === a.id ? 'Locked' : runSub(a)}${back}</small>${onceLeft(a) <= 0 ? `<em title="${a.fallow ? 'Works every other floor' : 'Back on the next floor'}">0</em>` : cd > 0 ? `<em>${cd}</em>` : kc > 0 ? `<em class="kills" title="Kills until it's ready again">${kc} kill${kc > 1 ? 's' : ''}</em>` : ''}</button>`;
  }).join('') + (act ? (r.arena.lesson ? Object.keys(r.pack).filter(id => r.pack[id] > 0).map(id => `<button class="ab item" data-item="${esc(id)}" title="Drinking doesn\'t take a turn."><span class="dot" style="background:${esc(D.items.consumables[id].color)}"></span><small>${r.pack[id]}</small></button>`).join('') + lessonButtons() : '') + '<button class="ab item" data-wait="1"><kbd>Spc</kbd><b>Wait</b></button><button class="ab item" data-leave="1"><b>Walk out</b></button>' : Object.entries(D.items.consumables).map(([id, c]) => `
    <button class="ab item ${c.escape && enemyInSight() ? 'short' : ''}" data-item="${esc(id)}" ${c.escape ? 'title="Back to town with everything you\'ve found, as long as no enemies are in sight."' : 'title="Drinking doesn\'t take a turn."'}><kbd>${esc(c.key)}</kbd>
      <span class="dot" style="background:${esc(c.color)}"></span><small>${r.pack[id] || 0}</small></button>`).join('') +
    `<button class="ab item ${gearTip() ? 'nudge' : ''}" data-bag="1"><kbd>B</kbd><b>Bag</b><small>${r.bag.length}</small></button>` +
    `<button class="ab item" data-wait="1"><kbd>Spc</kbd><b>Wait</b></button>` +
    `<button class="ab ${use ? 'go' : 'item idle'}" data-go="1" ${use ? '' : 'disabled title="Nothing here to use. Stand on the stairs, the way home or a shrine."'}><kbd>Enter</kbd><b>${use || 'Use'}</b></button>`);
  const key = targeting && abilities().indexOf(targeting) + 1;
  $('prompt').textContent = !targeting ? '' : aimed(targeting)
    ? `${targeting.name}: ${touchy ? 'tap an enemy to aim at it' : `click an enemy, or press ${key ? `${key} or ` : ''}Enter for the marked one (Tab for the next)`}. Esc to cancel.`
    : `${targeting.name}: ${reach(targeting).toLowerCase()}. Pick a direction with the keys or a click, or Esc to cancel.`;
  $('prompt').hidden = !targeting;
  $('game').classList.add('run');
  // The panels: minimap (N) top left over the objectives (J), the log (L) top right.
  const k = key => touchy ? '' : ` <kbd>${key}</kbd>`, mapOn = !!G.save.minimap, logOn = G.save.showLog ?? true;
  $('mapbtn').innerHTML = `Map ${mapOn ? '▾' : '▸'}${k('N')}`; $('mapbtn').setAttribute('aria-expanded', mapOn);
  $('mini').hidden = !mapOn; $('minibox').classList.toggle('shut', !mapOn);
  if (mapOn) drawMinimap($('mini'), r);
  $('logbtn').innerHTML = `Log ${logOn ? '▾' : '▸'}${k('L')}`; $('logbtn').setAttribute('aria-expanded', logOn);
  $('logbox').classList.toggle('shut', !logOn);
  if (r.arena?.lesson) r.next = r.over ? null : preview();
  if (act) { $('actcard').innerHTML = r.arena.lesson ? lessonCard() : actCard(); view.top = $('actcard').offsetHeight + 8; } else view.top = 0;
  $('log').innerHTML = logOn || act ? r.log.slice(r.arena?.short ? -3 : act ? ($('cv').clientHeight - view.top - 11 * view.ts) / 2 + view.ts < 60 ? -1 : -2 : -6).map(l => `<div class="${l.cls}">${esc(l.msg)}</div>`).join('') : '';
  const tr = act ? '' : trackHtml();
  $('track').innerHTML = tr; $('track').hidden = !tr;
  if (lastHp !== null && r.hp < lastHp) { const m = $('hud').querySelector('.hp'); m.classList.add('hurt'); }
  lastHp = r.hp;
  // Last, so the map is measured after the HUD and bar have settled their height.
  paint();
}

// Redraw the map, and keep redrawing while floating text is still moving.
// What you're working on in this dungeon, top left: story quests, bounties
// and the run's objective. J hides it.
// Anything finished just says so; who to hand it to is on the board and over their head in town.
const ready = name => `<li class="done"><b>${esc(name)}</b> Ready for turn-in</li>`;
function trackHtml() {
  const s = G.save, r = G.run, here = r.dungeonId;
  if (!trackerOn()) return `<p class="muted small">Objectives ▸${touchy ? '' : ' <kbd>J</kbd>'}</p>`;
  const rows = [];
  for (const [id, st] of Object.entries(s.quests)) {
    const q = D.quests[id];
    if (st !== 'active' || !q || questDungeon(q) !== here) continue;
    if (r.readied.includes(id)) rows.push(ready(q.name));
    else if (q.goal.type === 'bring' && r.qitems[q.goal.item]) rows.push(`<li><b>${esc(q.name)}</b> Get the ${esc(q.goal.itemName)} home.</li>`);
    else if (q.goal.type === 'supply') {
      const n = Math.min(q.goal.count, (s.supplies?.[q.goal.supply] || 0) + (r.supply || 0));
      rows.push(n >= q.goal.count ? ready(q.name) : `<li><b>${esc(q.name)}</b> ${esc(q.text)} <span class="n">${n} / ${q.goal.count}</span></li>`);
    }
    else rows.push(`<li><b>${esc(q.name)}</b> ${esc(q.text)}</li>`);
  }
  for (const b of s.bounties || []) if (b.taken && b.dungeon === here) {
    const n = Math.min(b.count, b.progress + (r.hunt[b.uid] || 0));
    rows.push(r.claims.some(c => c.name === b.name) ? ready(b.name)
      : `<li>${esc(bountyTask(b))}${b.kind === 'hunt' ? ` <span class="n">${n} / ${b.count}</span>` : ''}</li>`);
  }
  const o = r.objective;
  if (o && o.done) rows.push(ready(o.npc ? `Helped the ${o.npc.name}` : o.kind === 'cache' ? `Opened the ${o.item}` : `Put down ${o.elite}`));
  else if (o) {
    const fl = `floor ${o.floor + 1}`, n = o.count > 1 ? ` <span class="n">${o.have || 0} / ${o.count}</span>` : '';
    const line = o.kind === 'return'
      ? o.got ? `Take the ${o.item}${o.count > 1 ? 's' : ''} back to the ${o.npc.name}.` : o.met ? `Find the ${o.item}${o.count > 1 ? 's' : ''} for the ${o.npc.name} (${fl}).${n}` : null
      : o.kind === 'slay' ? o.got ? `Tell the ${o.npc.name} ${o.elite} is dead.` : o.met ? `Kill ${o.elite} (${fl}).` : null
      : o.kind === 'hunt' ? o.got ? `Back to the ${o.npc.name}.` : o.met ? `Kill ${many(o.monster, o.count)} for the ${o.npc.name}. <span class="n">${o.have || 0} / ${o.count}</span>` : null
      : o.kind === 'cache' ? (o.hasKey || o.key === true) ? `Open the ${o.item} (${fl}).` : o.seenChest ? `Find the key to the ${o.item} (${fl}).` : null
      : o.got ? `Bring the ${o.item}${o.count > 1 ? 's' : ''} back to town.` : G.save.found?.[here] || o.have ? `Find the ${o.item}${o.count > 1 ? 's' : ''} (${fl}) and bring ${o.count > 1 ? 'them' : 'it'} back to town.${n}` : null;
    // Not met or found yet: just a placeholder, so the list stays short.
    rows.push(line ? `<li class="obj">${line.replace(/<span.*$/, m => '\u0000' + m).split('\u0000').map((t, i) => i ? t : esc(t)).join('')}</li>` : '<li class="obj"><i>Undiscovered</i></li>');
  }
  if (r.delve) rows.push(...delveTrack(r));
  return rows.length ? `<h4>Objectives ▾${touchy ? '' : ' <kbd>J</kbd>'}</h4><ul>${rows.join('')}</ul>` : '';
}

function paint() {
  if (!G.run) { if (G.town && renderTown($('cv'), G.town) && !raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); return; }
  view.mark = opt('arrow') === 'on' && !targeting ? autoTarget() : null;
  const busy = render($('cv'), targeting && { a: targeting, hover: hoverDir, at: aimAt });
  if (pending && !playing()) { const fn = pending; pending = null; act(fn); return; }
  if ((busy || pending) && !raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });
}

// What an ability's shape means, in words, for the tooltip and the aiming prompt.
function reach(a) {
  return { self: 'On yourself', around: 'Hits every enemy next to you',
    shout: `Every enemy you can see within ${a.radius} tiles`,
    wildfire: 'Every Burning enemy you can see',
    ground: `The ${a.radius * 2 + 1}x${a.radius * 2 + 1} ground around you`,
    melee: 'An enemy next to you, in the direction you pick',
    line: `Any enemy you can see within ${a.range} tiles, with no wall or bush in the way`,
    charge: `Rush along a straight line, up to ${a.range} tiles, to the first enemy`,
    ball: `Explodes on any enemy you can see within ${a.range} tiles, hitting a ${a.radius * 2 + 1}x${a.radius * 2 + 1} area`,
    pierce: `Every enemy in a straight line, up to ${a.range} tiles`,
    blink: `Up to ${a.range} tiles in a straight line, past enemies`,
    route: `Up to ${a.range} steps over ground on your map, in the direction you pick`,
    nova: `Everything within ${a.radius} tile${a.radius === 1 ? '' : 's'} of you`,
    step: `Any enemy you can see within ${a.range} tiles`,
    corpse: `A corpse you can see within ${a.range} tiles`,
    leap: `Up to ${a.range} tiles, to the open spot farthest from everybody`,
    sight: 'Every enemy you can see' }[a.shape] || '';
}

// While a turn is playing back (arrows flying, enemies attacking one by one), the
// next command waits and runs as soon as it's done. Only the latest one is kept.
let pending = null;
const playing = () => performance.now() < anim.until;
function act(fn) {
  if (!G.run || G.run.over) return;
  if (playing()) { pending = fn; if (!raf) paint(); return; }
  G.run.say = null; // a speech bubble lasts until your next move
  G.run.acts = (G.run.acts || 0) + 1; if (autoActing) G.run.autoActs = (G.run.autoActs || 0) + 1;
  const kept = inLesson() && keepTurn();
  fn(); if (kept) kept();
  if (G.run && !G.run.over) draw();
  if (G.run?.boonPick && !autoActing) showBoons();
}
// A wayside shrine's blessings: pick one for the rest of the run, or walk away for now.
let autoActing = false;
function showBoons() {
  const r = G.run, B = D.boons.boons;
  $('modal').className = '';
  $('modal').innerHTML = `<div class="card place"><div class="place-head"><h2>A wayside shrine</h2><button id="closeboon">Not now <kbd>Esc</kbd></button></div>
    <p class="muted small">Pick one blessing. It lasts the rest of this run.</p>
    <div class="quests">${r.boonPick.map((id, i) => `<div class="quest ready"><b>${esc(B[id].name)}</b><p class="small">${esc(B[id].desc)}</p><button data-boon="${i}">Take it <kbd>${i + 1}</kbd></button></div>`).join('')}</div></div>`;
  $('modal').hidden = false;
}
function pickBoon(i) { if (chooseBoon(i)) { $('modal').hidden = true; G.stats = G.stats; draw(); } }
function closeBoons() { if (G.run) G.run.boonPick = null; $('modal').hidden = true; }

function pickAbility(i) {
  const a = abilities()[i];
  if (!a) return;
  // Pressing an aimed ability again fires it at the picked enemy; anything else cancels.
  if (targeting === a) { if (aimed(a) && aimAt) { fireAt(aimAt); return; } targeting = null; draw(); return; }
  if (needsDir(a) && !a.locked && !(G.run.cds[a.id] > 0) && !(G.run.kcds[a.id] > 0) && affordable(a)) {
    if (aimed(a)) { const ts = targetsFor(a); if (!ts.length) { log(`No enemy in range for ${a.name}.`); draw(); return; } aimAt = ts[0]; }
    targeting = a; hoverDir = null; draw(); return;
  }
  act(() => useAbility(a));
}

function fireAt(m) { const a = targeting; targeting = null; aimAt = null; act(() => useAbility(a, m)); }
// Tab: the next enemy an aimed ability could hit.
function nextTarget(step = 1) {
  const ts = targetsFor(targeting);
  if (!ts.length) return;
  aimAt = ts[(ts.indexOf(aimAt) + step + ts.length) % ts.length]; paint();
}

function direction(d) {
  if (targeting) { const a = targeting; targeting = null; act(() => useAbility(a, d)); return; }
  act(() => move(d[0], d[1]));
}

document.addEventListener('keydown', e => {
  if (G.run?.boonPick && !$('modal').hidden) {
    const n = +e.key; if (n >= 1 && n <= G.run.boonPick.length) { e.preventDefault(); pickBoon(n - 1); return; }
    if (e.code === 'Escape') { e.preventDefault(); closeBoons(); return; }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (wiping()) { e.preventDefault(); return; } // nothing moves mid-wipe
  if (settingsOpen) { if (e.code === 'Escape' || e.code === 'KeyO') { e.preventDefault(); closeSettings(); } return; }
  if (e.code === 'KeyO' && $('modal').hidden && !$('game').hidden && !targeting && (G.run ? !G.run.over : G.town)) { e.preventDefault(); openSettings(); return; }
  if (!G.run && G.town && !$('game').hidden) {
    if (!$('modal').hidden) {
      if (e.code === 'Escape' && place) { e.preventDefault(); closePlace(); }
      const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
      if (place?.id === 'hall' && !typing && /^Arrow(Up|Down|Left|Right)$/.test(e.code)) { e.preventDefault(); hallPick(/Up|Left/.test(e.code) ? -1 : 1); }
      return;
    }
    if (G.town.room && e.code === 'Escape') { e.preventDefault(); leaveRoom(); return; }
    if (e.code === 'KeyB' && canBuild() && !G.town.room) { e.preventDefault(); toggleBuild(); return; }
    if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && G.town.fishing?.bite) { e.preventDefault(); strike(G.town); return; }
    if (G.town.build) {
      if (e.code === 'Escape') { e.preventDefault(); buildBack(); return; }
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); buildConfirm(); return; }
      if (e.code === 'KeyR') { e.preventDefault(); buildTurn(); return; }
    }
    const d = KEYS[e.code];
    if (d) { e.preventDefault(); townWalking = null; townMove(d[0], d[1]); }
    return;
  }
  if (!G.run || G.run.over) return;
  if (!$('modal').hidden) { if (e.code === 'Escape' || e.code === 'KeyB') { e.preventDefault(); closeBag(); } return; }
  if (inLesson() && /^Key[ZR]$/.test(e.code)) { e.preventDefault(); if (!e.repeat) e.code === 'KeyZ' ? lessonUndo() : lessonAgain(); return; }
  if (G.run.arena && /^Key[FBNJL]$/.test(e.code)) return; // no Auto, no bag, no panels in the ring
  if (e.code === 'KeyF') { e.preventDefault(); if (!e.repeat && !targeting && opt('auto') !== 'off') idling() ? autoToggle() : autoStart(); return; }
  if (autoOn && idling() && !/^(Shift|Control|Alt|Meta)/.test(e.code)) { autoStop(); e.preventDefault(); return; } // any key stops Idle
  walking = null;
  const d = KEYS[e.code];
  if (d) { e.preventDefault(); direction(d); return; }
  if (/^Digit[1-5]$/.test(e.code)) { e.preventDefault(); pickAbility(+e.code.slice(5) - 1); return; }
  if (e.code === 'Escape') { targeting = null; aimAt = null; draw(); return; }
  if (targeting && aimed(targeting)) {
    if (e.code === 'Tab') { e.preventDefault(); nextTarget(e.shiftKey ? -1 : 1); return; }
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && aimAt) { e.preventDefault(); fireAt(aimAt); return; }
  }
  if (targeting) return;
  if (e.code === 'KeyB') { e.preventDefault(); openBag(); return; }
  if (e.code === 'KeyN') { e.preventDefault(); toggleMap(); return; }
  if (e.code === 'KeyJ') { e.preventDefault(); toggleTracker(); return; }
  if (e.code === 'KeyL') { e.preventDefault(); toggleLog(); return; }
  if (e.code === 'Space' || e.code === 'Period' || e.code === 'Numpad5') { e.preventDefault(); act(wait); return; }
  if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); act(interact); return; }
  for (const [id, c] of Object.entries(D.items.consumables)) if (e.code === `Key${c.key}`) { e.preventDefault(); if (!e.repeat) act(() => usePotion(id)); return; }
});

document.addEventListener('keyup', e => { if (e.code === 'KeyF' && !idling()) autoStop(); });
addEventListener('blur', () => { if (!idling()) autoStop(); }); // Idle keeps going in the background

$('track').addEventListener('click', () => { if (G.run) toggleTracker(); });
// The objectives list starts hidden on narrow screens, where it covers the map, until you choose.
const touchy = matchMedia('(pointer: coarse)').matches;
const TWICE = touchy ? 320 : 220; // how long a first press on an item waits for a second one. Fingers are slower
function trackerOn() { return G.save.showTracker ?? innerWidth >= 700; }
function toggleTracker() { G.save.showTracker = !trackerOn(); saveRun(); draw(); }

$('bar').addEventListener('click', e => {
  if (wiping()) return;
  const b = e.target.closest('button');
  if (!b || b.dataset.auto) return;
  walking = null;
  if (b.dataset.ab) pickAbility(+b.dataset.ab);
  else if (b.dataset.item) act(() => usePotion(b.dataset.item));
  else if (b.dataset.wait) act(wait);
  else if (b.dataset.undo) { lessonUndo(); return; }
  else if (b.dataset.restart) { lessonAgain(); return; }
  else if (b.dataset.leave) { leaveAct(); return; }
  else if (b.dataset.bag) { openBag(); return; }
  else if (b.dataset.map) toggleMap();
  else if (b.dataset.go) act(interact);
  $('cv').focus();
});

function toggleMap() { G.save.minimap = !G.save.minimap; saveRun(); draw(); }
function toggleLog() { G.save.showLog = !(G.save.showLog ?? true); saveRun(); draw(); }
$('mapbtn').addEventListener('click', () => { if (G.run) toggleMap(); });
$('logbtn').addEventListener('click', () => { if (G.run) toggleLog(); });

// Click a tile: with an ability picked, aim it that way; next to you, step or
// attack; further away, walk there until something comes into view.
$('cv').addEventListener('click', e => {
  if (wiping()) return;
  if (!G.run && G.town) { townClick(e); return; }
  const r = G.run;
  if (!r || r.over) return;
  const rect = $('cv').getBoundingClientRect();
  const tx = Math.floor((e.clientX - rect.left + view.ox) / view.ts), ty = Math.floor((e.clientY - rect.top + view.oy) / view.ts);
  const dx = Math.sign(tx - r.p.x), dy = Math.sign(ty - r.p.y);
  if (targeting && aimed(targeting)) { const m = targetsFor(targeting).find(o => o.x === tx && o.y === ty); if (m) fireAt(m); return; }
  if (targeting) { if (dx || dy) direction([dx, dy]); return; }
  if (!dx && !dy) { act(interact); return; }
  if (Math.abs(tx - r.p.x) <= 1 && Math.abs(ty - r.p.y) <= 1) { direction([dx, dy]); return; }
  // With a bow, clicking an enemy shoots it, or says why not. It never walks you over.
  const foe = G.stats.range && monAt(tx, ty);
  if (foe && r.vis[ty * r.map.w + tx]) {
    if (bowTargets().includes(foe)) act(() => shootAt(foe));
    else { emit(null, Math.max(Math.abs(tx - r.p.x), Math.abs(ty - r.p.y)) > G.stats.range ? 'out of range' : 'no clear shot', '#c8c0b0'); draw(); }
    return;
  }
  // Someone to talk to: walk up beside them, then talk, in one click.
  if ([r.npc, r.onpc].some(n => n && n.x === tx && n.y === ty)) {
    const path = pathBeside(tx, ty);
    if (path) { walking = path; walking.talkTo = [tx, ty]; walkStep(); }
    return;
  }
  const path = findPath(tx, ty);
  if (path && r.arena && !r.arena.short) { direction([path[0][0] - r.p.x, path[0][1] - r.p.y]); return; } // one step at a time: the floor changes under you
  if (path) { walking = path; walkStep(); }
});

// Unless the Minimap setting is Just a map, a click on an explored spot of the minimap walks you there.
$('mini').addEventListener('click', e => {
  const r = G.run; if (wiping() || !r || r.over || settings.miniWalk !== 'on' || targeting) return;
  const rect = $('mini').getBoundingClientRect(), c = rect.width / r.map.w;
  const tx = Math.floor((e.clientX - rect.left) / c), ty = Math.floor((e.clientY - rect.top) / c);
  // Snap to the nearest explored, walkable tile within a couple of tiles: a minimap dot is small.
  let best = null;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const x = tx + dx, y = ty + dy, i = y * r.map.w + x;
    if (x < 0 || y < 0 || x >= r.map.w || y >= r.map.h || !r.seen[i] || !walkable(x, y)) continue;
    const d = dx * dx + dy * dy; if (!best || d < best.d) best = { x, y, d };
  }
  if (!best || (best.x === r.p.x && best.y === r.p.y)) return;
  const path = findPath(best.x, best.y);
  if (path) { walking = path; walkStep(); }
});

// While aiming, the direction under the mouse lights up its path.
$('cv').addEventListener('mousemove', e => {
  const bm = !G.run && G.town?.build;
  if (bm && (bm.sel || bm.moving)) {
    const rect = $('cv').getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left + view.ox) / view.ts), y = Math.floor((e.clientY - rect.top + view.oy) / view.ts);
    if (bm.at?.x !== x || bm.at?.y !== y) { bm.at = { x, y }; drawTown(); }
    return;
  }
  if (bm) { // not holding anything: what's under the mouse shows what it reaches
    const rect = $('cv').getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left + view.ox) / view.ts), y = Math.floor((e.clientY - rect.top + view.oy) / view.ts);
    const uid = buildingAt(G.town, x, y)?.uid ?? null;
    if (bm.hover !== uid) { bm.hover = uid; drawTown(); }
    return;
  }
  if (!targeting || !G.run) return;
  const rect = $('cv').getBoundingClientRect();
  const tx = Math.floor((e.clientX - rect.left + view.ox) / view.ts), ty = Math.floor((e.clientY - rect.top + view.oy) / view.ts);
  if (aimed(targeting)) { const m = targetsFor(targeting).find(o => o.x === tx && o.y === ty); if (m && m !== aimAt) { aimAt = m; paint(); } return; }
  const d = [Math.sign(tx - G.run.p.x), Math.sign(ty - G.run.p.y)];
  const next = d[0] || d[1] ? d : null;
  if (String(next) !== String(hoverDir)) { hoverDir = next; paint(); }
});

// Dragging abilities around the hall's bar. Pointer events, so it works with
// a finger as well as a mouse; a press that doesn't move is still a click.
let drag = null, dragClick = false;
$('modal').addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-drag]');
  if (!el || e.button > 0 || e.target.closest('.hx')) return;
  drag = { id: el.dataset.drag, el, x: e.clientX, y: e.clientY, onBar: el.matches('.hab'), ghost: null };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    const r = drag.el.getBoundingClientRect(), g = drag.ghost = drag.el.cloneNode(true);
    g.classList.add('ghost'); g.style.width = `${r.width}px`; g.style.height = `${r.height}px`;
    drag.dx = drag.x - r.left; drag.dy = drag.y - r.top;
    document.body.append(g); drag.el.classList.add('dragging'); showTip(null);
  }
  e.preventDefault();
  drag.ghost.style.left = `${e.clientX - drag.dx}px`; drag.ghost.style.top = `${e.clientY - drag.dy}px`;
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-slot]');
  document.querySelectorAll('.hab.over').forEach(x => x !== over && x.classList.remove('over'));
  over?.classList.add('over');
});
function endDrag(e, drop) {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.ghost) return;
  d.ghost.remove(); d.el.classList.remove('dragging');
  dragClick = true; setTimeout(() => { dragClick = false; }, 0);
  if (!drop) { refresh(); return; }
  const at = document.elementFromPoint(e.clientX, e.clientY), slot = at?.closest('[data-slot]');
  if (slot) barPlace(d.id, +slot.dataset.slot);
  else if (d.onBar && !at?.closest('.hotbar')) barTakeOff(d.id);
  else refresh();
}
addEventListener('pointerup', e => endDrag(e, true));
addEventListener('pointercancel', e => endDrag(e, false));
// The click that ends a drag isn't a click on the chip.
$('modal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G.run?.boonPick) return;
  if (b.dataset.boon) pickBoon(+b.dataset.boon); else if (b.id === 'closeboon') closeBoons();
});
$('modal').addEventListener('click', e => { if (dragClick) { dragClick = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
$('modal').addEventListener('pointerleave', () => showTip(null));
// Hovering a tile or chip in the hall shows the same tooltip as the dungeon bar.
$('modal').addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || drag?.ghost) return;
  const el = e.target.closest('[data-tipab]');
  showTip(el && !e.target.closest('.hx') ? el : null);
});

// Tooltips on the bar: what a button does, before you press it.
function tipFor(b) {
  if (b.dataset.qset) { const st = SETTINGS.find(x => x.key === b.dataset.qset), o = st?.options.find(x => x[0] === b.dataset.value); return o ? `<b>${esc(st.name)}: ${esc(o[1])}</b><div>${esc(o[2])}</div>` : ''; }
  if (b.dataset.qabs) return '<b>Auto abilities</b><div>Pick which abilities Auto uses, in what order, and when.</div>';
  if (b.dataset.bldsel) { const d = defOf(b.dataset.bldsel); return `<b>${esc(d.name)}</b><div>${esc(d.desc)}</div><div class="muted">${esc(costText(costFor(G.save, b.dataset.bldsel)))}${d.max ? ` · at most ${d.max}` : ' · build as many as you like'}</div>`; }
  if (b.dataset.xptip) return classList(G.save).map(id => { const c = D.classes[id], p = xpProg(id);
    return `<div><span class="dot" style="background:${esc(c.color)}"></span> <b>${esc(c.name)} ${p.L}</b> <span class="muted">${p.max ? 'Max level' : `${p.into.toLocaleString('en')} of ${p.need.toLocaleString('en')} XP to level ${p.L + 1}`}</span></div>`; }).join('');
  if (b.dataset.ab || b.dataset.tipab) {
    const a = b.dataset.tipab ? G.stats.abilities.find(x => x.id === b.dataset.tipab) : abilities()[+b.dataset.ab], cls = D.classes[a.cls].name;
    const cost = a.locked ? a.gate : [abCost(a, 'mana'), recharge(a)].join(' · ');
    return `<b>${esc(a.name)}</b>${spellTag(a)} <span class="muted">${esc(cls)}</span><div>${esc(cost)}</div><div class="reach">${esc(reach(a))}</div><div>${esc(a.desc)}</div>${abilityNumbers(a, G.stats) ? `<div class="nums">${esc(abilityNumbers(a, G.stats))}</div>` : ''}${inLesson() && b.dataset.ab ? `${a.shape === 'leap' ? '<div>The blue ring\'s where you\'ll land.</div>' : ''}${D.classes[a.cls].passiveText ? `<div class="muted">Passive: ${esc(D.classes[a.cls].passiveText)}</div>` : ''}` : ''}`;
  }
  if (b.dataset.item) { const c = D.items.consumables[b.dataset.item];
    const what = c.heal ? `Heal ${c.heal * 100}% of your max Health.` : c.mana ? `Restore ${c.mana * 100}% of your max mana.` : 'Back to town with everything you\'ve found, as long as no enemies are in sight.';
    return `<b>${esc(c.name)}</b><div>${esc(what)}</div>`; }
  if (b.dataset.bag) return '<b>Bag</b><div>What you have equipped and what you\'ve found. Swap gear freely; nothing in the dungeon moves while it\'s open.</div>';
  if (b.dataset.auto) return `<b>Auto</b><div>${idling() ? 'Tap it' : 'Hold it down'} to play on autopilot: walk to the nearest enemy in sight and fight it, or with none in sight, explore the nearest place you haven\'t been. Once the floor is explored and picked clean, it walks you to the stairs. ${idling() ? ' Idle mode: tap once to start and again to stop. It takes the stairs and the way home by itself, and any other key stops it.' : 'Let go to stop.'}${opt('auto') === 'careful' ? ' With an enemy in sight it takes one turn per press (Careful, in the Menu).' : ''}${opt('autoAb') === 'on' ? ' It uses the abilities on your Auto abilities list first.' : ''}</div>`;
  if (b.dataset.wait) return '<b>Wait</b><div>Let a turn go by. Waiting doesn\'t bring back Health or mana, so it\'s mostly for letting enemies come to you.</div>';
  return '';
}
function showTip(b) {
  const tip = $('tip');
  tip.innerHTML = b ? tipFor(b) : '';
  tip.hidden = !tip.innerHTML;
  if (tip.hidden) return;
  const br = b.getBoundingClientRect();
  tip.style.left = `${Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, br.left + br.width / 2 - tip.offsetWidth / 2))}px`;
  const above = br.top - tip.offsetHeight - 8;
  tip.style.top = `${above >= 8 ? above : br.bottom + 8}px`;
}
// The XP bars by Health and mana: hover (or tap) for each class's level and XP.
let xpTipOn = false;
$('hud').addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('[data-xptip]')) { xpTipOn = true; showTip(e.target.closest('[data-xptip]')); } });
$('hud').addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && xpTipOn && !e.relatedTarget?.closest?.('[data-xptip]')) { xpTipOn = false; showTip(null); } });
document.addEventListener('click', e => {
  if (matchMedia('(hover: hover)').matches) return;
  const x = e.target.closest?.('[data-xptip]');
  if (x) { xpTipOn = !xpTipOn; showTip(xpTipOn ? x : null); } else if (xpTipOn) { xpTipOn = false; showTip(null); }
});

// A mouse shows the tooltip on hover. A finger has to press and hold, so a
// quick tap just uses the button and nothing covers the map while you aim.
let holdTimer = null, held = false;
$('bar').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') showTip(e.target.closest('button')); });
$('bar').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') showTip(null); });
// Auto acts while it's held down, with a finger or a mouse.
$('bar').addEventListener('pointerdown', e => {
  const a = e.target.closest('button[data-auto]');
  if (!a) return;
  e.preventDefault(); showTip(null);
  if (idling()) { autoToggle(); return; }
  a.setPointerCapture?.(e.pointerId); autoStart();
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) $('bar').addEventListener(ev, () => { if (!idling()) autoStop(); });
$('bar').addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' || e.target.closest('button[data-auto]')) return;
  const b = e.target.closest('button');
  held = false; clearTimeout(holdTimer);
  if (b) holdTimer = setTimeout(() => { held = true; showTip(b); }, 400);
});
const letGo = () => { clearTimeout(holdTimer); if (held) showTip(null); };
for (const ev of ['pointerup', 'pointercancel']) $('bar').addEventListener(ev, e => { if (e.pointerType !== 'mouse') letGo(); });
// After a hold, the click that follows only closes the tooltip.
$('bar').addEventListener('click', e => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
$('bar').addEventListener('contextmenu', e => e.preventDefault());
// The Auto row's toggles change the same settings as the Menu.
$('bar').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!G.run || !b) return;
  if (b.dataset.qset) { if (b.dataset.qset === 'auto') autoStop(); settings[b.dataset.qset] = b.dataset.value; writeSettings(settings); showTip(null); draw(); }
  else if (b.dataset.qabs) { openSettings(); abOpen = true; renderSettings(); }
});


function walkStep() {
  if (!walking || !G.run || G.run.over) { walking = null; return; }
  const next = walking.shift();
  if (!next || monAt(next[0], next[1])) { walking = null; return; }
  const talkTo = walking.talkTo;
  act(() => move(next[0] - G.run.p.x, next[1] - G.run.p.y));
  // Stop as soon as an enemy is in sight, so auto-walk never walks you into a fight.
  if (enemyInSight()) { walking = null; return; }
  if (!walking.length) { walking = null; if (talkTo) setTimeout(() => bumpInto(talkTo), 70); return; }
  setTimeout(walkStep, 70);
}

// Auto, while F or the Auto button is held: fight the nearest enemy in sight
// (step toward it, attack once next to it), or with none in sight, walk toward
// the nearest tile you haven't seen yet. One turn at a time, at the pace the
// turns play back.
let autoOn = false, autoTimer = 0;
const idling = () => opt('auto') === 'idle';
function autoStart() {
  if (autoOn || !G.run || G.run.over || opt('auto') === 'off') return;
  autoOn = true; walking = null;
  // On Idle, the Salvager (if you've built one) takes the gear you chose for it when you get home.
  if (idling() && hasBuilding(G.save, 'salvager') && settings.salvage !== 'off') G.run.salvage = settings.salvage;
  autoLoop(); markAuto();
}
function autoStop() { if (!autoOn) return; autoOn = false; clearTimeout(autoTimer); markAuto(); }
// In Idle mode F (or the Auto button) is a switch: on, then off.
function autoToggle() { if (autoOn) autoStop(); else autoStart(); }
function markAuto() { document.querySelector('#bar [data-auto]')?.classList.toggle('on', autoOn); }
function autoLoop() {
  if (!autoOn || !G.run || G.run.over || !$('modal').hidden || targeting) { autoStop(); return; }
  if (!playing()) {
    // Potions first, then the abilities on the Auto list if they're on (the first
    // one with something to do), then a bow shot, then a step (js/auto.js).
    const ids = opt('autoAb') === 'on' ? autoList(G.save, abilities(), G.stats.abilities).filter(id => abilities().some(a => a?.id === id)) : null;
    const c = autoChoice(opts(), ids, can('autocond') ? G.save.autoConds || {} : {}, idling());
    if (c.stop) {
      const portal = c.portal ? 'Go home' : 'Descend';
      if (c.stop === 'explored') log(`This floor's explored. ${touchy ? `Tap ${portal}` : 'Press Enter'} to ${c.portal ? 'go home' : 'go down'}.`);
      else if (c.stop === 'nothing') log('Nothing left to explore on this floor.');
      else if (c.stop === 'boss') {
        log(`${folkName(bossIsYours().def).replace(/^t/, 'T')} is on this floor, and Idle won't fight this one for you. The first time, it's yours. Set Mode to On if you want Auto's help.`, 'big');
        sfx('chime');
      } else if (c.stop === 'yours') {
        const r = G.run, n = depthOf(r); sfx('chime');
        log(r.portal ? `You're at the landing past floor ${n}, so Idle's giving it back to you. Take the stairs to send everything up, or the way up to go home.` : `Floor ${n}. The deepest you've been is ${r.delve.was}, so Idle's giving it back to you. Start it again if you'd sooner watch.`, 'big');
      }
      draw(); autoStop(); return;
    }
    // An action the game turns down takes no turn, so trying it again would go
    // on forever: take a plain step instead, or stop.
    let done;
    autoActing = true; // set first: act() counts whose turn it is before playing it (the hand-play supply bonus)
    act(() => {
      const step = st => st === 'enter' ? interact() : Array.isArray(st) && move(st[0], st[1]);
      done = c.potion ? usePotion(c.potion) : c.ability ? useAbility(c.ability, c.dir) : c.shot ? shootAt(c.shot) : step(c.step);
      if (!done && !c.step && G.run && !G.run.over) done = step(autoStep(idling()));
    });
    autoActing = false;
    if (!done) { autoStop(); return; }
    // Careful: with an enemy in sight, one turn per press, like auto-walk stopping.
    if (!c.potion && opt('auto') === 'careful' && enemyInSight()) { autoStop(); return; }
  }
  autoTimer = setTimeout(autoLoop, 40);
}
// The enemy Auto would go for next (for the target arrow): the nearest one a
// bow can reach, else one next to you, else the one at the end of its path.
function autoTarget() {
  const r = G.run;
  if (!r || r.over) return null;
  const shot = bowTargets()[0];
  if (shot) return shot;
  const m = r.map, idx = (x, y) => y * m.w + x, foes = r.monsters.filter(o => r.vis[idx(o.x, o.y)]);
  if (!foes.length) return null;
  const next = foes.find(o => Math.max(Math.abs(o.x - r.p.x), Math.abs(o.y - r.p.y)) === 1);
  if (next) return next;
  const path = straightPath(m.w, m.h, (x, y) => walkable(x, y) && r.seen[idx(x, y)], [r.p.x, r.p.y], foes.map(o => [o.x, o.y]));
  return path?.length ? monAt(...path.at(-1)) : null;
}


// Shortest path over tiles you've seen, as straight as the walls allow.
function findPath(tx, ty) {
  const r = G.run, m = r.map, seen = (x, y) => r.seen[y * m.w + x];
  if (!walkable(tx, ty) || !seen(tx, ty)) return null;
  return straightPath(m.w, m.h, (x, y) => walkable(x, y) && seen(x, y), [r.p.x, r.p.y], [[tx, ty]]);
}

// A path to any tile you've seen next to (x, y), for walking up to someone.
function pathBeside(x, y) {
  const r = G.run, m = r.map, seen = (a, b) => r.seen[b * m.w + a], ok = (a, b) => walkable(a, b) && seen(a, b);
  const goals = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && ok(x + dx, y + dy)) goals.push([x + dx, y + dy]);
  return goals.length ? straightPath(m.w, m.h, ok, [r.p.x, r.p.y], goals) : null;
}
// Walk into whoever's at (x, y), if you ended up next to them.
function bumpInto([x, y]) {
  const r = G.run;
  if (!r || r.over || walking || Math.max(Math.abs(x - r.p.x), Math.abs(y - r.p.y)) !== 1) return;
  act(() => move(x - r.p.x, y - r.p.y));
}

// ---- walking in town by tapping ----

let townWalking = null;
function townClick(e) {
  const t = G.town, rect = $('cv').getBoundingClientRect();
  const tx = Math.floor((e.clientX - rect.left + view.ox) / view.ts), ty = Math.floor((e.clientY - rect.top + view.oy) / view.ts);
  if (t.build) { buildClick(tx, ty); return; }
  const dx = Math.sign(tx - t.p.x), dy = Math.sign(ty - t.p.y);
  if (!dx && !dy) return;
  if (Math.abs(tx - t.p.x) <= 1 && Math.abs(ty - t.p.y) <= 1) { townMove(dx, dy); return; }
  // Walk to the tile, or next to it if it's a building or person, then walk into it.
  const target = townWalkable(t, tx, ty) ? null : [tx, ty];
  const path = townPath(t, tx, ty);
  // One of your own buildings with no way round to it still opens.
  if (!path) { const b = !t.room && buildingAt(t, tx, ty); if (b) useBuilding(t, b); return; }
  townWalking = { path, target };
  townStep();
}

function townStep() {
  const w = townWalking, t = G.town;
  if (!w || G.run || !$('modal').hidden) { townWalking = null; return; }
  const next = w.path.shift();
  if (next) { townMove(next[0] - t.p.x, next[1] - t.p.y); setTimeout(townStep, 60); return; }
  townWalking = null;
  if (w.target) townMove(Math.sign(w.target[0] - t.p.x), Math.sign(w.target[1] - t.p.y));
}

// ---- building in town (js/buildings.js) ----
// Build mode: pick a building from the bar and put it on the grass, or pick one
// you've built to move it or take it down (everything it cost comes back).
// t.build = { sel: kind being placed, moving: uid being moved, pick: uid picked, at: {x, y} }.

const canBuild = () => hasUpgrade(G.save, 'workshop'); // Tobin builds them, once he's set up shop
const pctText = w => `${Math.round(w * 100)}%`;
const partsText = parts => parts.length ? ` (${parts.map(([n, v]) => `${n} ${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`).join(', ')})` : '';
const builtOne = uid => (G.save.buildings || []).find(b => b.uid === uid);

// If you've built yourself in, you get over it as you leave build mode.
function climbOut() {
  const t = G.town, to = !t.room && wayOut(G.save, t.p.x, t.p.y);
  if (!to) return '';
  t.p = to; return 'You\'d built yourself in, so you climbed out.';
}
function toggleBuild() {
  const t = G.town;
  t.build = t.build ? null : { sel: null, moving: null, pick: null, at: null };
  if (t.build && !G.save.seen?.build) { G.save.seen = { ...G.save.seen, build: true }; writeSave(G.save); }
  t.msg = t.build ? 'Build mode. Buildings go on the open grass south of town.' : climbOut();
  t.say = null; townWalking = null;
  drawTown();
}
// Esc: put down what you're holding first, then leave build mode.
// Turn what you're placing, or a mover you've picked, a quarter turn clockwise.
function buildTurn() {
  const bm = G.town.build;
  if (bm.sel || bm.moving) { if (faces(bm.sel || builtOne(bm.moving).id)) { bm.dir = ((bm.dir ?? 1) + 1) % 4; drawTown(); } return; }
  const b = bm.pick && builtOne(bm.pick);
  if (b && faces(b.id)) { b.dir = (dirOf(b) + 1) % 4; writeSave(G.save); drawTown(); }
}
function buildBack() {
  const bm = G.town.build;
  if (bm.sel || bm.moving || bm.pick) { bm.sel = bm.moving = bm.pick = null; bm.at = null; drawTown(); } else toggleBuild();
}
// After building, moving or taking down: rebuild the town's map, keeping build mode.
function refreshTown(note = '') {
  const old = G.town;
  G.town = makeTown(old.p, G.save);
  Object.assign(G.town, { build: old.build, said: old.said, msg: note });
  G.stats = computeStats(G.save);
  writeSave(G.save);
  drawTown();
}
// The arrow keys move the building you're holding around.
function buildNudge(dx, dy) {
  const bm = G.town.build, t = G.town;
  if (!bm.sel && !bm.moving) return;
  const at = bm.at || { ...t.p };
  bm.at = { x: Math.max(0, Math.min(t.w - 1, at.x + dx)), y: Math.max(0, Math.min(t.h - 1, at.y + dy)) };
  drawTown();
}
function buildClick(x, y) {
  const bm = G.town.build;
  if (bm.sel || bm.moving) {
    if (bm.at?.x === x && bm.at?.y === y) buildConfirm(); else { bm.at = { x, y }; drawTown(); }
    return;
  }
  bm.pick = buildingAt(G.town, x, y)?.uid ?? null;
  drawTown();
}
function buildConfirm() {
  const s = G.save, bm = G.town.build;
  if (!bm.at || !(bm.sel || bm.moving)) return;
  const { x, y } = bm.at;
  if (bm.moving) {
    if (!moveBuilding(s, bm.moving, x, y, bm.dir ?? 1)) return;
    bm.pick = bm.moving; bm.moving = null; bm.at = null;
    refreshTown(`Moved the ${defOf(builtOne(bm.pick).id).name}.`);
    return;
  }
  const id = bm.sel;
  if (!putUp(s, id, x, y, bm.dir ?? 1)) return;
  sfx('build');
  // Keep the same kind in hand while you can afford another, for laying out rows of gardens.
  if (atMax(s, id) || !canAfford(s, id)) { bm.sel = null; bm.at = null; }
  refreshTown(`Built ${an(defOf(id).name)}.`);
}

// What a building's doing, for its bubble and the build bar.
function buildingStatus(b) {
  const s = G.save, d = defOf(b.id), { work, parts } = workAt(s, b.id, b.x, b.y, b), out = [`Working at ${pctText(work)}${partsText(parts)}.`];
  const fl = n => `${n} floor${n === 1 ? '' : 's'} of dungeon`;
  if (d.makes) { const n = floorsLeft(s, b);
    out.push(n == null ? 'It\'s stopped: something next to it is too noisy.' : `Makes ${itemName(d.makes.item, 1)} every ${fl(d.makes.every)}. Next one in ${fl(n)}. It faces ${DIR_NAMES[dirOf(b)]}, and puts what it makes into the building there if that takes it.`); }
  if (d.converts) { const c = d.converts;
    out.push(`Turns ${listText(c.in)} into ${listText(c.out)} every ${fl(c.every)}, from its input. Walk in with the goods to load it, or face something that makes them into it. It faces ${DIR_NAMES[dirOf(b)]}, and puts what it makes into the building there.`); }
  if (d.thresher) out.push(`Picks ripe crops from the plots around it and puts them into the workshop, crate or bin in front of it, up to ${d.thresher} a floor. It faces ${DIR_NAMES[dirOf(b)]}.${d.replant ? ' It replants the same crop if you can pay for the seed.' : ''}`);
  if (d.hopper) out.push(`Carries up to ${d.hopper} things a floor from the building ${d.reach > 1 ? `${d.reach} tiles behind it into the one ${d.reach} tiles in front` : 'behind it into the one in front of it'}, a step a floor. It can take from a crate or a crab pot. It faces ${DIR_NAMES[dirOf(b)]}.`);
  if (d.cart) { const shops = cartShops(s, b); out.push(shops.length ? `Loads ${shopList(shops)} from your supplies, up to ${d.cart} things a floor, and leaves you as much of each as you tell it to.` : 'It needs a workshop touching it to load.'); }
  if (d.store) out.push('Anything put into it goes straight to your supplies.');
  if (d.belt) out.push(`Slides up to ${d.belt} things a floor on to the building it faces. It faces ${DIR_NAMES[dirOf(b)]}.`);
  if (b.only) out.push(`It only carries ${itemName(b.only, 2)}.`);
  if (b.hold) out.push('It\'s holding its output: nothing leaves it until you take it or switch that off.');
  if (d.crate) out.push(`Holds up to ${d.crate} things that the building facing it puts in. Walk in to take them, or put a Hopper behind it to send them on.`);
  if (d.bin) out.push(`Anything put in it sells at the end of the next floor of dungeon. It's sold ${G.save.farm?.shipped || 0} gold of goods so far.`);
  const st = storeText(b); if (st) out.push(st);
  if (d.plot) out.push(b.crop ? `${cropOf(b.crop.id).name}: ready in ${ticksLeft(s, b)} more floor${ticksLeft(s, b) === 1 ? '' : 's'} of dungeon.` : 'Empty. Walk in to plant something.');
  if (d.pot) out.push(`${potCount(b) ? `It holds ${Math.floor(potCount(b))} catch${potCount(b) >= 2 ? 'es' : ''}.` : 'Nothing in it yet.'} It catches something every ${D.farm.pot.every} floors or so, up to ${D.farm.pot.cap}.`);
  if (d.benchXp) out.push(`Classes on the bench earn ${Math.round(d.benchXp * work * 100)}% of your XP.`);
  if (d.interest) out.push(`Pays ${Math.round(d.interest.rate * work * 1000) / 10}% of your gold a trip, up to ${Math.round(d.interest.cap * work)}.`);
  if (d.forgive) out.push('An Idle Repeat chain carries on past one fall.');
  if (d.run) out.push(Object.entries(d.run).map(([k, v]) => runText(k, v * work)).join(', ') + '.');
  if (d.salvage) out.push(`Salvage on Idle gives ${Object.entries(d.salvage).map(([k, v]) => `${Math.round(v * work * 10) / 10} a ${k} item`).join(', ')}.`);
  if (!d.makes && !d.converts && !d.thresher && !d.hopper && !d.crate && !d.bin && !d.plot && !d.pot && !d.benchXp && !d.interest && !d.forgive && !d.salvage && !d.run && d.boosts) out.push('It helps whatever\'s next to it.');
  return out.join(' ');
}

// Farming nudges until you've got going: Tobin's hoe, then a plot or two, then seeds in them.
// Crops grow while you're in a dungeon, so the earlier they're in the ground the better.
function farmTip(s) {
  if (G.town?.build || G.town?.room || !hasUpgrade(s, 'workshop')) return '';
  const plots = (s.buildings || []).filter(b => D.buildings.buildings[b.id]?.plot);
  if (!hasUpgrade(s, 'hoe')) return (s.clears?.briarwood || 0) > 0 ? 'Tobin can make you a hoe and the rest of the Farm tools. Crops grow a little for every dungeon floor you clear, so plant some before your next run.' : '';
  if (!plots.length) return `Put a Crop Plot or two in the fields: press Build${touchy ? '' : ' (B)'}, then Farm and food. Wheat is cheap, and it grows while you're away.`;
  const empty = plots.filter(b => !b.crop).length;
  if (empty === plots.length) return `Walk into a Crop Plot (the green +) to plant seeds. They grow while you're in a dungeon.`;
  return '';
}

// The build bar's tabs, by what a building does.
// What a mover can be told to carry: anything the farm makes or the dungeons drop.
const carryChoices = b => {
  const ks = new Set([...Object.keys(D.farm.ship || {}), ...Object.keys(b.out || {})]);
  if (b.only) ks.add(b.only);
  return [...ks].map(k => [k, itemName(k, 2)]).sort((a, c) => a[1].localeCompare(c[1]));
};
const BLD_GROUPS = { make: 'Farm and food', work: 'Workshops', move: 'Moving and storage', run: 'Run bonuses', help: 'Helpers', special: 'One of a kind' };
const BLD_ABOUT = { run: 'Small bonuses to every run. Each one costs more than the last, and two the same side by side work a little worse.',
  make: 'Crop Plots and what helps them grow, plus gardens and coops that make potions and food for the tavern as you clear floors.',
  work: 'Workshops turn one supply into another as you clear floors: Wheat into Flour, Timber into Planks, Herbs into potions. Each puts what it makes into the building it faces, so a chain runs itself. A Thresher picks the plots around it.',
  move: 'Hoppers and Long Arms take from one building and put into another. Wooden Chutes slide goods along a line. Crates and Big Chests hold goods, the Storehouse sends them to your supplies, a Handcart loads workshops from your supplies, and the Shipping Bin sells what you put in it.', help: 'They make whatever is next to them work better.',
  special: 'You can only have one of each. They change how the town works.' };
const bldGroup = d => d.cart || d.hopper || d.belt || d.crate || d.bin || d.store ? 'move' : d.converts || d.thresher ? 'work' : d.makes || d.plot || d.pot || d.boosts?.plot ? 'make' : d.run ? 'run' : d.benchXp || d.interest || d.forgive || d.salvage || d.mealRuns ? 'special' : 'help';
let bldTab = 'make';
function buildBarHtml() {
  const s = G.save, bm = G.town.build, tap = touchy ? 'Tap' : 'Click';
  const sup = Object.entries(D.buildings.supplies).filter(([id]) => (s.supplies?.[id] || 0) > 0)
    .map(([id, v]) => `<span class="sup">${supIcon(id)}${esc(v.name)} <b>${s.supplies[id]}</b></span>`).join('');
  const head = `<div class="bldhead"><span><b class="gold">${s.gold}</b> gold</span>${sup || '<span class="muted">No supplies yet. Every dungeon drops its own.</span>'}</div>`;
  if (bm.sel || bm.moving) {
    const b = bm.moving && builtOne(bm.moving), id = bm.sel || b.id, d = defOf(id);
    const why = bm.at ? whyNot(s, bm.at.x, bm.at.y, b || null, id) : null;
    const wk = bm.at && !why ? workAt(s, id, bm.at.x, bm.at.y, b || null) : null;
    const gives = wk ? givesAt(s, id, bm.at.x, bm.at.y, b || null) : [];
    const next = bm.at ? (s.buildings || []).filter(o => o !== b && defOf(o.id).converts && Math.max(Math.abs(o.x - bm.at.x), Math.abs(o.y - bm.at.y)) === 1) : [];
    const here = !wk ? '' : [worksItself(id) ? `Here it works at <b>${pctText(wk.work)}</b>${esc(partsText(wk.parts))}.` : '',
      gives.length ? `It gives ${esc(gives.map(([n, v]) => `${n} ${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`).join(', '))}.` : (worksItself(id) ? '' : d.cart ? (next.length ? `Here it loads ${esc(shopList(next))}.` : 'It loads any workshop on the orange tiles, and there are none here yet.') : 'Nothing next to it gains from it here.')].filter(Boolean).join(' ');
    return `${head}<div class="bldline"><span class="grow"><b>${bm.moving ? 'Moving' : 'Placing'} ${esc(d.name)}.</b> ${tap} a grass tile, then ${tap.toLowerCase()} it again to ${bm.moving ? 'move it there' : 'build it'}${touchy ? '' : ', or use the arrows and Enter'}.
      ${faces(id) ? `It faces <b>${DIR_NAMES[bm.dir ?? 1]}</b>: ${defOf(id).hopper ? 'it takes from the blue tile behind it and puts into the orange one in front' : defOf(id).thresher ? 'it picks the plots on the blue tiles and puts what it picks into the orange one' : defOf(id).split ? 'it sends what it gets to the two orange tiles at its sides, in turn' : defOf(id).belt ? 'it slides anything put into it on to the orange tile' : 'it puts what it makes into the orange tile'}. ${touchy ? 'Tap Turn' : 'Press R or Turn'} to aim it. ` : ''}${why ? `<span class="bad">${esc(why)}</span>` : here}<br><span class="muted small">${esc(d.desc)}</span></span>
      ${faces(id) ? `<button class="chip" data-bldturn="1">Turn <kbd>R</kbd></button>` : ''}${bm.at && !why ? `<button class="chip on" data-bldok="1">${bm.moving ? 'Move here' : `Build here`}</button>` : ''}<button class="chip" data-bldcancel="1">Cancel <kbd>Esc</kbd></button></div>`;
  }
  if (bm.pick) {
    const b = builtOne(bm.pick), d = defOf(b.id);
    return `${head}<div class="bldline"><span class="grow"><b>${esc(d.name)}.</b> ${esc(buildingStatus(b))}<br><span class="muted small">${esc(d.desc)}</span></span>
      ${faces(b.id) ? `<button class="chip" data-bldturn="1">Turn <kbd>R</kbd> <span class="muted">(faces ${DIR_NAMES[dirOf(b)]})</span></button>` : ''}${d.cart ? cartGoods(s, b).map(k => `<label class="chip">${esc(itemName(k, 2))} ${keepSel(s, b, k)}</label>`).join('') : ''}${canHold(b.id) ? `<button class="chip${b.hold ? ' on' : ''}" data-bldhold="${b.uid}" title="Keep what it makes inside, instead of passing it on">${b.hold ? 'Holding output' : 'Hold output'}</button>` : ''}${d.hopper ? `<label class="chip">Carries <select data-bldonly="${b.uid}"><option value="">everything</option>${carryChoices(b).map(([k, n]) => `<option value="${k}"${b.only === k ? ' selected' : ''}>${esc(n)} only</option>`).join('')}</select></label>` : ''}${d.plot || d.bin || d.cart || d.converts || d.crate ? `<button class="chip" data-bldopen="${b.uid}">Open</button>` : ''}<button class="chip" data-bldmove="${b.uid}">Move</button><button class="chip" data-blddown="${b.uid}">Take down <span class="muted">(get back ${esc(costText(refundOf(s, b.uid)))})</span></button><button class="chip" data-bldcancel="1">Close</button></div>`;
  }
  // Tabs by what a building does. Ones you can't build yet are left out, with a count at the end.
  const open = new Set(available(s).map(([id]) => id)), all = Object.entries(D.buildings.buildings);
  const counts = Object.fromEntries(Object.keys(BLD_GROUPS).map(g => [g, all.filter(([id, d]) => bldGroup(d) === g && open.has(id) && !atMax(s, id) && canAfford(s, id)).length]));
  const extra = canDraft(s) ? { plans: 'Plans', prod: 'Output' } : {};
  if (!BLD_GROUPS[bldTab] && !extra[bldTab]) bldTab = 'make';
  const nStuck = canDraft(s) ? stuck(s).length : 0;
  const tabs = `<div class="chips tabs bldtabs">${Object.entries(BLD_GROUPS).map(([g, name]) => `<button class="chip ${bldTab === g ? 'on' : ''}" data-bldtab="${g}">${name}${counts[g] ? ` <span class="good">${counts[g]}</span>` : ''}</button>`).join('')}${Object.entries(extra).map(([g, name]) => `<button class="chip ${bldTab === g ? 'on' : ''}" data-bldtab="${g}">${name}${g === 'prod' && nStuck ? ` <span class="warn" title="${nStuck} stuck">!${nStuck}</span>` : ''}</button>`).join('')}</div>`;
  if (bldTab === 'plans') return `${head}${tabs}${blueprintsHtml()}`;
  if (bldTab === 'prod') return `${head}${tabs}${productionHtml()}`;
  const BLD_SHORT = (k, v) => `+${Math.round(v * 1000) / 10}% ${{ xpFind: 'XP', goldFind: 'gold', supplyFind: 'supplies', magicFind: 'magic finds', crowd: 'monsters', elite: 'elite packs' }[k] || runText(k, v)}`;
  const tile = ([id, d]) => {
    const pic = iconURL(d.sprite, d.color), img = pic ? `<img src="${pic}" alt="">` : `<span class="dot" style="background:${esc(d.color)}"></span>`;
    const n = countOf(s, id), full = atMax(s, id), poor = !canAfford(s, id);
    return `<button class="bldtile ${full || poor ? '' : 'ready'}" data-bldsel="${esc(id)}" ${full || poor ? 'disabled' : ''}>${img}<b>${esc(d.name)}</b>
      <span class="muted">${full ? `built${d.max > 1 ? ` ${n}/${d.max}` : ''}` : `${esc(costText(costFor(s, id)))}${n && d.max == null ? ` · ${n} up` : ''}`}</span>${d.run ? `<span class="muted">${Object.entries(d.run).map(([k, v]) => esc(BLD_SHORT(k, v))).join(', ')}</span>` : ''}</button>`;
  };
  const mine = all.filter(([, d]) => bldGroup(d) === bldTab), now = mine.filter(([id]) => open.has(id)), later = mine.filter(([id]) => !open.has(id));
  return `${head}<div class="bldline"><span class="muted small grow">Pick something to build, then put it on the grass south of town. What's next to a building changes how well it works. ${tap} one you've built to move it or take it down. The town works for every dungeon floor you clear.</span><button class="chip" data-bldexit="1">Done <kbd>B</kbd></button></div>
    ${tabs}<p class="muted small bldabout">${BLD_ABOUT[bldTab]}</p><div class="bldlist">${now.map(tile).join('')}${moreToBuild(later.map(([, d]) => d))}</div>`;
}

// The end of a build tab: what one of Tobin's jobs would open right now, then what has to wait for a dungeon.
function moreToBuild(later) {
  const s = G.save, C = D.town.carpenter, by = {}; let rest = 0;
  for (const d of later) if (d.needs && !hasUpgrade(s, d.needs) && (!d.requires || s.clears?.[d.requires] > 0)) (by[d.needs] ||= []).push(d.name); else rest++;
  return Object.entries(by).map(([u, names]) => `<span class="small bldmore">${esc(names.join(', '))}<br><span class="muted">after <b>${esc(C.upgrades[u].name)}</b> from Tobin's workshop (${esc(C.groups[C.upgrades[u].group])} tab): ${esc(costText(C.upgrades[u].cost))}</span></span>`).join('')
    + (rest ? `<span class="muted small bldmore">+${rest} more later</span>` : '');
}

// Tobin's drafting table: saved field layouts he rebuilds for you.
function blueprintsHtml() {
  const s = G.save, bps = s.blueprints || [];
  const row = i => { const bp = bps[i];
    if (!bp) return `<div class="quest"><b>Empty slot ${i + 1}</b> <button class="chip" data-bpsave="${i}" ${(s.buildings || []).length ? '' : 'disabled title="Build something first"'}>Save the fields as they are</button></div>`;
    const p = planBlueprint(s, i), n = bp.items.length;
    const plan = p.ok ? (p.down || p.up ? `Tobin would ${[p.down ? `take down ${p.down}` : '', p.up ? `put up ${p.up}` : ''].filter(Boolean).join(' and ')}${p.kept ? `, and leave ${p.kept} where they are` : ''}.` : 'Your fields already match it.')
      : [Object.keys(p.short || {}).length ? `You're short of ${esc(shortText(p.short))}.` : '', ...(p.problems || []).map(esc)].filter(Boolean).join(' ');
    return `<div class="quest ${p.ok && (p.down || p.up) ? 'ready' : ''}"><b>${esc(bp.name)}</b> <span class="muted small">· ${n} building${n === 1 ? '' : 's'}</span>
      <p class="small ${p.ok ? '' : 'warn'}">${plan}</p>
      <button class="chip" data-bpuse="${i}" ${p.ok && (p.down || p.up) ? '' : 'disabled'}>Rebuild it</button> <button class="chip" data-bpsave="${i}">Save over it</button> <button class="chip" data-bpdel="${i}">Forget it</button></div>`; };
  return `<p class="muted small bldabout">Save how your fields are laid out, and Tobin can put them back that way later: he takes down what doesn't fit (you get it all back, and whatever was inside goes to your supplies) and puts up the rest. Handy for swapping between a farming layout and a run-bonus one.</p>
    <div class="quests">${Array.from({ length: MAX_BLUEPRINTS }, (_, i) => row(i)).join('')}</div>`;
}
// What the fields make and use, per 10 floors, and which workshops are stuck.
function productionHtml() {
  const s = G.save, pr = production(s), st = stuck(s);
  const name = k => D.items.consumables[k] ? D.items.consumables[k].name + 's' : supplyName(k);
  const rows = pr.rows.map(r => { const net = Math.round((r.made - r.used) * 10) / 10;
    return `<tr><td>${esc(name(r.k))}</td><td>${r.made || '–'}</td><td>${r.used || '–'}</td><td class="${net < 0 ? 'warn' : net > 0 ? 'good' : 'muted'}">${net > 0 ? '+' : ''}${net}</td></tr>`; }).join('');
  return `<p class="muted small bldabout">Per 10 floors of dungeon, averaged over the last ${pr.floors || 'few'} floor${pr.floors === 1 ? '' : 's'}. "Used" is what workshops took in; a minus means a chain is eating its stock faster than it's made.</p>
    ${pr.rows.length ? `<table class="prodtab"><tr><th></th><th>Made</th><th>Used</th><th>Net</th></tr>${rows}</table>` : '<p class="muted small">Nothing made yet. Clear some floors with things built.</p>'}
    ${pr.gold ? `<p class="small">Shipping bins: ${pr.gold} gold per 10 floors.</p>` : ''}
    <h3>Stuck <span class="muted">· ${st.length}</span></h3>
    ${st.length ? `<ul class="small">${st.map(({ b, why }) => `<li><b>${esc(defOf(b.id).name)}</b> at ${b.x}, ${b.y}: ${esc(why)}</li>`).join('')}</ul>` : '<p class="muted small">Every workshop has what it needs.</p>'}`;
}

// What the map draws in build mode: where it can go, the one in your hand, and
// the neighbours that help or hinder it.
function buildView() {
  const s = G.save, t = G.town, bm = t.build, v = { ok: [], ghost: null, pick: null, near: [] };
  const holding = bm.sel || bm.moving, skip = bm.moving ? builtOne(bm.moving) : null;
  if (holding) {
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.rows[y][x] === '.' && !whyNot(s, x, y, skip, bm.sel || skip?.id)) v.ok.push([x, y]);
    if (bm.at) {
      const id = bm.sel || skip.id, d = defOf(id), why = whyNot(s, bm.at.x, bm.at.y, skip, id);
      const wk = why ? null : workAt(s, id, bm.at.x, bm.at.y, skip);
      // Over it: how hard it would work, or for a helper what it would give out.
      const given = wk ? givesAt(s, id, bm.at.x, bm.at.y, skip).reduce((t, [, v]) => t + v, 0) : 0;
      const label = !wk ? '' : worksItself(id) ? pctText(wk.work) : given ? `${given > 0 ? '+' : '−'}${Math.round(Math.abs(given) * 100)}%` : '';
      v.ghost = { ...bm.at, sprite: d.sprite, color: d.color, ok: !why, label };
      if (!why) for (const b of s.buildings || []) if (b !== skip && Math.abs(b.x - bm.at.x) <= 1 && Math.abs(b.y - bm.at.y) <= 1) {
        // How this neighbour's work would change with the new one next to it.
        const nd = defOf(b.id), give = d.boosts?.[b.id] ?? (b.id !== id ? d.boosts?.['*'] : undefined), get = nd.boosts?.[id] ?? (b.id !== id ? nd.boosts?.['*'] : undefined);
        if (give || get) v.near.push({ x: b.x, y: b.y, good: (give || 0) + (get || 0) >= 0 });
      }
    }
  } else if (bm.pick) { const b = builtOne(bm.pick); if (b) v.pick = { x: b.x, y: b.y }; }
  // What it reaches, in colour: what you're placing, else the one you've picked, else the one under the mouse.
  const one = holding && bm.at ? { id: bm.sel || skip.id, x: bm.at.x, y: bm.at.y, dir: bm.dir ?? 1 }
    : (b => b && { id: b.id, x: b.x, y: b.y, dir: dirOf(b) })(builtOne(bm.pick) || builtOne(bm.hover));
  v.reach = one ? reachOf(one.id, one.x, one.y, one.dir) : null;
  return v;
}

// Shortest path to (tx, ty), or to a tile next to it when it can't be stood on.
function townPath(t, tx, ty) {
  const goals = townWalkable(t, tx, ty) ? [[tx, ty]] : DIRS.map(([dx, dy]) => [tx + dx, ty + dy]);
  return straightPath(t.w, t.h, (x, y) => townWalkable(t, x, y), [t.p.x, t.p.y], goals, [tx, ty]);
}

// ---- end of a run ----

let homeSpawn = null;
// Idle's Repeat: whether the run that just ended was on Idle with Repeat on,
// how many runs in a row so far, and the countdown to the next one.
// repeatFalls: falls the Watchtower has let the chain carry on past.
// repeatHint: you own the Signal bell and just cleared a dungeon on Idle with Repeat off, so the summary offers it.
let repeatHint = false;
// away: what the chain has added up to so far (js/away.js), from when its first run set out.
let away = null;
let repeatNext = false, repeatRuns = 0, repeatTimer = 0, repeatStart = false, repeatFalls = 0;
function repeatStop() { clearTimeout(repeatTimer); repeatNext = false; repeatRuns = 0; repeatFalls = 0; away = null; }
G.onEnd = kind => {
  if (G.run.arena) { // an act's over
    if (kind !== 'left') sfx(kind === 'death' ? 'fall' : 'chime');
    draw();
    setTimeout(() => { if (calm()) { showActEnd(kind); return; } startWipe('diamond', 'out', () => showActEnd(kind)); paint(); }, kind === 'left' ? 0 : Math.max(0, anim.until - performance.now()) + 350);
    return;
  }
  const idleRun = autoOn && idling();
  // A chime when a run ends; on Idle it's the one sound, unless you've asked for all or none.
  if (!idleRun || settings.idleSound !== 'none') sfx(kind === 'death' ? 'fall' : 'chime');
  repeatNext = autoOn && idling() && opt('repeat') === 'on';
  if (repeatNext) { repeatRuns++; if (away) tallyAway(away, G.run, kind); }
  repeatHint = idleRun && kind === 'victory' && can('repeat') && opt('repeat') !== 'on';
  draw(); // plays the last turn back before the summary shows
  // Then the screen wipes out (a checkerboard for an Escape Scroll) and the summary shows.
  setTimeout(() => {
    if (calm()) { showEnd(kind); return; }
    startWipe(kind === 'escape' ? 'checker' : 'diamond', 'out', () => showEnd(kind)); paint();
  }, Math.max(0, anim.until - performance.now()) + 250);
};
// What it took, for the first clear of the last dungeon.
function lastDoorHtml(s) {
  const n = x => x.toLocaleString('en'), kills = Object.values(s.slain || {}).reduce((a, b) => a + b, 0), drunk = s.lifetime?.potions || 0;
  return `<div class="away lastdoor"><p>That's the deepest there is. The Patron's dead, and Tobin's out of roads to build.</p>
    <p>It took you ${n(s.trips || 1)} run${s.trips === 1 ? '' : 's'}, ${n(s.clock || 0)} floors, ${n(kills)} monsters and ${n(drunk)} potion${drunk === 1 ? '' : 's'}.</p>
    <p>Millbrook's already heard. Go and say hello, then see what's left: every class still has one last talent to earn.</p></div>`;
}
// "3 Health Potions and 1 Mana Potion used". The scroll you left by isn't a drink.
function drankText(r, kind) {
  const mana = r.manaPotions || 0, health = r.potionsUsed - mana - (kind === 'escape' ? 1 : 0);
  const list = [[health, 'Health'], [mana, 'Mana']].filter(([n]) => n > 0).map(([n, w]) => `${n} ${w} Potion${n > 1 ? 's' : ''}`);
  return list.length ? `${list.join(' and ')} used` : '';
}
// What a fall leaves you, in words: "the best thing you found and half the gold".
const fallText = s => { const f = fallKeeps(s); return `the best ${f.items > 1 ? `${f.items === 2 ? 'two' : 'three'} things` : 'thing'} you found and ${f.gold === 0.5 ? 'half' : `${Math.round(f.gold * 100)}%`} ${f.gold === 0.5 ? '' : 'of '}the gold`; };
// What you kept when you fell: "Kept 340 experience, 62 of 125 gold" and your best find, by name.
function keptHtml(r) {
  const names = (r.kept || []).map(it => `<b style="color:${esc(rarityColor(it))}">${esc(it.name)}</b>`);
  return `<p>Kept ${big(r.xp)} experience${r.gold ? ` and ${big(r.keptGold)} of ${big(r.gold)} gold` : ''}</p>${names.length ? `
    <p>Kept your best ${names.length > 1 ? `${names.length} finds` : 'find'}: ${names.join(', ')}</p>` : ''}`;
}
// What you brought home, best first. A long run finds dozens, so past a dozen it's the best of them and a count.
function foundList(bag, most = 12) {
  const l = bag.length > most ? [...bag].sort((a, b) => rarityRank(b) - rarityRank(a) || b.ilvl - a.ilvl).slice(0, most - 1) : bag, more = bag.length - l.length;
  return `<ul class="found">${l.map(it => `<li style="color:${esc(rarityColor(it))}">${esc(it.name)}</li>`).join('')}${more ? `<li class="muted">and ${more} more</li>` : ''}</ul>`;
}
function showEnd(kind) {
  const r = G.run;
  homeSpawn = spawnFor();
  const title = { death: 'You fell', escape: 'Back in town', victory: 'Dungeon cleared', climb: 'Back in town' }[kind], deep = r.delve && delveEnd(r, G.save);
  const got = r.delve ? { gold: r.delve.sentGold, bag: r.delve.sent } : r; // what came home (in the Delve it goes up as you go)
  const lost = kind === 'death';
  // The Watchtower lets an Idle Repeat chain carry on past a fall or two.
  const forgiven = lost && !deep && repeatNext && repeatFalls < townEffects(G.save).forgive;
  if (forgiven) repeatFalls++;
  // The first time you clear the last dungeon there is. Repeat stops for it, so you come back to this card.
  const last = kind === 'victory' && r.dungeonId === lastDungeon() && G.save.clears[r.dungeonId] === 1 && !G.save.seen?.lastDoor;
  if (last) { (G.save.seen ||= {}).lastDoor = 1; writeSave(G.save); }
  const go = repeatNext && (!lost || forgiven || deep) && !last; // a fall is how a trip down the Delve ends
  const nextId = go && !deep ? routeNext(G.save, r.dungeonId) : r.dungeonId;
  const sum = repeatNext && away?.runs > 1 ? awayLines(G.save, away) : null; // from the second run on
  const stopped = sum ? [] : stuckShops(G.save, true).filter(t => !stoppedBefore.includes(t));
  const rare = (r.catches || []).filter(c => D.fishing.catches[c.id]?.kind === 'rare').length;
  const sup = supplyOf(r.dungeonId), ing = ingredientOf(r.dungeonId), supTxt = [sup && r.supply ? `${r.supply} ${supplyName(sup)}` : '', ing && r.ingred ? `${r.ingred} ${supplyName(ing)}` : '', r.catches?.length ? `${r.catches.length} catch${r.catches.length > 1 ? 'es' : ''} from the water${rare ? ` (${rare} for your creel)` : ''}` : ''].filter(Boolean).join(', ');
  $('modal').innerHTML = `<div class="card end">
    <h2>${last ? `You cleared ${esc(r.dungeon.name.replace(/^The /, 'the '))}` : title}</h2>
    <div class="row"><button class="big" id="home">Back to town</button>${go ? ' <button class="big" id="stoprepeat">Stop repeating</button>' : ''}${repeatHint ? ' <button class="big" id="repeaton">Turn Repeat on</button>' : ''}</div><div class="endbody">
    ${last ? lastDoorHtml(G.save) : ''}
    ${sum ? `<div class="away"><h3>${esc(sum.title)}</h3>${sum.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>` : ''}
    ${go ? `<p class="note" id="rptnote">Repeat, run ${repeatRuns}. ${nextId === r.dungeonId ? `Back into ${esc(r.dungeon.name)}` : `On to ${esc(whereName(nextId))}, next on your route,`} in <b id="rptn">3</b>.</p>` : ''}
    ${sum ? '<h3 class="lastrun">This last run</h3>' : ''}
    ${lost ? `${r.killer ? `<p>${esc(r.killer)} got you</p>
    ` : ''}${deep ? deep.floor + deep.note : `<p>On floor ${r.floor + 1} of ${r.dungeon.floors.length}</p>`}
    ${keptHtml(r)}
${r.gold || r.bag.length || r.supply ? `    <p>Lost everything else you found${deep?.sent ? ' since the last landing' : ''}</p>` : ''}${deep ? deep.sent + deep.bosses : ''}${r.dungeon.trouble && !G.save.clears[r.dungeonId] ? `
    <p class="muted small" id="troublenote">${esc(r.dungeon.trouble)}</p>` : ''}${r.portal && !deep ? `
    <p class="muted small">The boss was dead, but it only counts as a clear once you're out.</p>` : ''}` : `${deep ? deep.floor + deep.note : ''}<p>${deep ? '' : `Reached floor ${r.floor + 1} · `}${r.kills} kills · ${r.xp} XP earned (kept)</p>
    <p>Banked ${got.gold} gold${supTxt ? `, ${supTxt}` : ''}${got.bag.length ? ` and brought home ${got.bag.length} item${got.bag.length > 1 ? 's' : ''} (see your cottage)` : ''}.</p>
    <p class="muted small">${r.minHp != null ? `Lowest Health: ${r.minHp} of ${G.stats.maxHp}` : 'Never got hit'}${drankText(r, kind) ? ` · ${drankText(r, kind)}` : ''}</p>${deep ? deep.bosses : ''}`}
    ${r.salvaged ? `<p class="note">The Salvager broke ${r.salvaged} item${r.salvaged > 1 ? 's' : ''} down for ${esc(supplyName(sup))} on the way in.</p>` : ''}
    ${(r.townLines || []).map(m => `<p class="note">${esc(m)}</p>`).join('')}
    ${stopped.length ? `<p class="note" id="stoppednote">Your workshops need you: ${esc(stopped.join(', '))}.</p>` : ''}
    ${r.questLog.map(m => `<p class="note">${esc(m)}</p>`).join('')}
    ${got.bag.length && (deep || !lost) ? foundList(got.bag) : ''}
    ${repeatNext && !go && lost ? `<p class="note">Repeat stopped after ${repeatRuns} run${repeatRuns === 1 ? '' : 's'}: you fell.</p>` : ''}
    ${forgiven ? `<p class="note">You fell, but the Watchtower saw it and sent help. Repeat carries on.</p>` : ''}
    ${tallyLines(r.did, G.save.bar)}
    ${repeatHint ? `<p class="note" id="rpthint">Your Signal bell can send you straight back in after each clear. Repeat is off right now.</p>` : ''}</div></div>`;
  $('modal').hidden = false;
  $('home').focus();
  if (!go) { repeatStop(); return; }
  const id = nextId;
  let n = 3;
  const tick = () => {
    if (--n > 0) { const el = $('rptn'); if (el) el.textContent = n; repeatTimer = setTimeout(tick, 1000); return; }
    repeatNext = false; $('modal').hidden = true; showTown('', homeSpawn); repeatStart = true; enterDungeon(id);
  };
  repeatTimer = setTimeout(tick, 1000);
};
$('modal').addEventListener('click', e => {
  if (e.target.id === 'showback') { backToShow(); return; }
  if (e.target.id === 'hallback') { backToHall(); return; }
  if (e.target.dataset.undo) { lessonUndo(); return; }
  if (e.target.dataset.restart) { lessonAgain(); return; }
  if (e.target.dataset.lesson && inLesson()) { const [cls, n] = e.target.dataset.lesson.split(':'); enterLesson(cls, +n); return; }
  if (e.target.dataset?.again) { $('modal').hidden = true; enterAct(G.run.arena.id, G.run.arena.tall); return; }
  if (e.target.id === 'home') { repeatStop(); $('modal').hidden = true; showTown('', homeSpawn); }
  // The button and the line stay where they are, so nothing on the card moves.
  if (e.target.id === 'repeaton') { settings.repeat = 'on'; writeSettings(settings); e.target.disabled = true; e.target.textContent = 'Repeat is on'; const h = $('rpthint'); h.style.minHeight = `${h.offsetHeight}px`; h.textContent = 'Your next Idle run keeps going after each clear. Turn it off by the Auto button.'; $('home').focus(); return; }
  if (e.target.id === 'stoprepeat') { repeatStop(); e.target.disabled = true; e.target.textContent = 'Stopped'; const n = $('rptnote'); if (n) { n.style.minHeight = `${n.offsetHeight}px`; n.textContent = 'Repeat stopped. No more runs after this one.'; } $('home').focus(); }
  const b = e.target.closest('button');
  if (!b || !G.run) return;
  if (b.id === 'closebag') closeBag();
  else if (b.dataset.bsel) bagClick(b.dataset.bsel);
  else if (b.dataset.wear) { equipFromBag(b.dataset.wear, b.dataset.hand); saveRun(); bagSel = `slot:${b.dataset.hand}`; renderBag(); }
  else if (b.dataset.boff) { const it = G.save.equip[b.dataset.boff]; unequipToBag(b.dataset.boff); saveRun(); bagSel = it?.uid || null; renderBag(); }
});

// ---- the bag: what you're wearing and what you've found, mid-run ----
// A full page. Nothing in the dungeon moves while it's open, and swapping gear is free.

let bagSel = null;
function openBag() {
  const r = G.run;
  if (!r || r.over) return;
  targeting = null; walking = null; $('tip').hidden = true;
  renderBag();
  $('closebag').focus();
}

// In the bag, as in the cottage: one click opens an item, a quick second click equips it.
let bagTimer = null, bagUid = null;
function bagClick(uid) {
  if (bagTimer && bagUid === uid) {
    clearTimeout(bagTimer); bagTimer = bagUid = null;
    const it = G.run?.bag.find(x => x.uid === uid);
    if (it) { const sl = slotFor(G.save.equip, it); equipFromBag(uid, sl); saveRun(); bagSel = `slot:${sl}`; renderBag(); }
    return;
  }
  clearTimeout(bagTimer); bagUid = uid;
  bagTimer = setTimeout(() => { bagTimer = bagUid = null; if (!G.run) return; bagSel = bagSel === uid ? null : uid; renderBag(); if (bagSel) showBagDetail(); }, TWICE);
}
function renderBag() {
  (G.save.seen ||= {}).bag = 1; // they know where it is now: no more nudging
  const r = G.run, scroll = $('modal').firstElementChild?.scrollTop || 0;
  if (bagSel && !bagSel.startsWith('slot:') && !r.bag.some(it => it.uid === bagSel)) bagSel = null;
  const pots = Object.entries(D.items.consumables).map(([id, c]) => `<span class="pot"><span class="dot" style="background:${esc(c.color)}"></span>${r.pack[id] || 0} ${esc(c.name)}${(r.pack[id] || 0) === 1 ? '' : 's'}</span>`).join('');
  const ups = new Set(upgrades({ ...G.save, stash: r.bag }).map(it => it.uid));
  const grid = r.bag.map(it => `<button class="sitem ${bagSel === it.uid ? 'sel' : ''}" draggable="true" data-bsel="${esc(it.uid)}" title="${esc(it.name)}" style="border-color:${esc(rarityColor(it))}">
      ${icon(it)}<span class="ilvl">${it.ilvl || ''}</span>${ups.has(it.uid) ? BETTER : ''}</button>`).join('');
  $('modal').className = 'page';
  $('modal').innerHTML = `<div class="card place bag">
    <div class="place-head"><h2>Bag</h2><span class="muted">${esc(r.dungeon.name)} · floor ${r.delve ? depthOf(r) : r.floor + 1}</span><span class="purse"><b>${r.gold}</b> gold found</span><button id="closebag">Back to the dungeon${touchy ? '' : ' <kbd>B</kbd>'}</button></div>
    <p class="muted small">Take your time. Nothing moves while your bag is open, and changing gear is free. If you fall, you keep ${fallText(G.save)}, and you're back in what you had equipped when you came in.</p>
    <div class="hcols home">
      <div class="hworn">${dollHtml(bagSel, 'bsel')}<h3>${esc(G.save.name || 'You')}</h3>${statFacts()}${xpFacts()}</div>
      <div class="hstash">${detailBox(bagDetail())}<h3>Found this run <span class="muted">· ${r.bag.length} item${r.bag.length === 1 ? '' : 's'}</span></h3>
        ${r.bag.length ? `<p class="muted small bagline">${touchy ? 'Hold an item to drag it, or tap it twice to equip it.' : ''}${ups.size ? BETTER_NOTE : ''}</p>` : ''}
        ${r.bag.length ? `<div class="sgrid">${grid}</div>` : '<p class="muted small">Nothing yet. Pick up some gear and it\'ll show up here.</p>'}
        <h3>Potions and scrolls</h3><div class="pots">${pots}</div></div>
    </div></div>`;
  $('modal').hidden = false;
  if (scroll) $('modal').firstElementChild.scrollTop = scroll;
}

function bagDetail() {
  const r = G.run;
  if (bagSel?.startsWith('slot:')) {
    const slot = bagSel.slice(5), it = worn(slot);
    if (!it && slot === 'weapon') return `<h3>Weapon · bare hands</h3>${unarmedNote()}`;
    if (!it) return `<h3>${esc(SLOT_NAMES[slot])}</h3><p class="muted small">Nothing here. Pick something you found that fits this slot.</p>`;
    return `<h3>Equipped · ${esc(SLOT_NAMES[slot])}</h3>${itemHtml(it, `<button data-boff="${esc(slot)}">Unequip</button>`)}`;
  }
  const it = r.bag.find(i => i.uid === bagSel);
  if (!it) return '';
  const now = nowWorn(it);
  return pair(itemHtml(it, equipButtons(it, 'wear'), compares(it)), now);
}

function closeBag() { $('modal').hidden = true; $('modal').className = ''; bagSel = null; draw(); $('cv').focus(); }

// Picking an item on a phone: the details are further down the page, so bring them into view.
function showBagDetail() { if (innerWidth < 700) $('modal').querySelector('.hdetail')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }

window.addEventListener('resize', () => G.run && draw());

// ---- title screen: three save slots ----

let delArmed = null;
function showTitle() {
  G.run = null; G.town = null; place = null; handBack();
  $('game').hidden = true; $('modal').hidden = true; $('title').hidden = false;
  const card = n => {
    const s = peekSlot(n);
    if (!s) return `<div class="slot empty"><span class="who muted">Empty slot</span><button data-new="${n}">New game</button></div>`;
    const img = iconURL(playerCell(s.look), '#4fe3c1'), L = levelFor(s.totalXp || 0);
    const classes = s.active.map(c => D.classes[c]?.name).filter(Boolean).join(', ') || 'Adventurer';
    const where = s.run && whereName(s.run.dungeonId) ? ` · in ${whereName(s.run.dungeonId)}, floor ${s.run.delve ? depthOf(s.run) : s.run.floor + 1}` : '';
    const when = s.savedAt ? new Date(s.savedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
    return `<div class="slot">${img ? `<img src="${img}" alt="">` : ''}
      <span class="who"><b>${esc(s.name || 'Unnamed adventurer')}</b><br><span class="muted small">Character level ${L} · ${esc(classes)}${esc(where)}${when ? ` · played ${esc(when)}` : ''}</span></span>
      <button data-play="${n}">Play</button><button class="link" data-del="${n}">${delArmed === n ? 'Click again to delete' : 'Delete'}</button></div>`;
  };
  // A portrait under the tagline that cycles through the character looks, one a second.
  const looks = (D.sprites.looks || [D.sprites.player]).map(c => iconURL(c, '#4fe3c1')).filter(Boolean);
  $('title').innerHTML = `<div class="titlecard"><h1>GamerQuest</h1><p class="muted">Real quests for real gamers</p>
    ${looks.length ? `<img class="portrait" id="portrait" src="${looks[0]}" alt="">` : ''}
    <div class="slots">${Array.from({ length: SLOTS }, (_, i) => card(i + 1)).join('')}</div></div>`;
  $('title').querySelector('[data-play], [data-new]')?.focus();
  clearInterval(showTitle.spin);
  let i = 0;
  if (looks.length > 1) showTitle.spin = setInterval(() => {
    const img = $('portrait');
    if (!img || $('title').hidden) { clearInterval(showTitle.spin); return; }
    img.src = looks[i = (i + 1) % looks.length];
  }, 1000);
}

function startSlot(n, fresh) {
  useSlot(n); delArmed = null;
  G.save = fresh ? newSave() : loadSave(n);
  if (fresh) writeSave(G.save);
  homeSpawn = null; rgFight = null;
  // Left in the middle of a dungeon (a reload, a crash, closing the tab): carry on from the same turn.
  const snap = G.save.run;
  delete G.save.run;
  if (snap) {
    try { resumeRun(snap); showRun(); return; }
    catch (err) { console.error(err); G.run = null; G.save.equip = snap.startEquip || G.save.equip; writeSave(G.save);
      showTown("Your last run couldn't be picked back up after an update, so you're back in town. Sorry about that."); return; }
  }
  showTown(fresh ? 'Welcome to Millbrook. That\'s your cottage right there, so pop in and tell us who you are.' : '');
}

$('title').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.play) startSlot(+b.dataset.play, false);
  else if (b.dataset.new) startSlot(+b.dataset.new, true);
  else if (b.dataset.del) {
    const n = +b.dataset.del;
    if (delArmed !== n) { delArmed = n; showTitle(); return; }
    deleteSlot(n); delArmed = null; showTitle();
  }
});

$('hud').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b?.id === 'toslots' && !G.run) showTitle();
  if (b?.id === 'tosettings') openSettings();
  if (b?.id === 'tobuild' && !G.run && G.town) toggleBuild();
});
$('bar').addEventListener('change', e => {
  if (e.target.dataset.cartkeep) { cartKeep(e.target); drawTown(); return; }
  const sel = e.target.closest('select[data-bldonly]');
  if (!sel || G.run || !G.town?.build) return;
  const o = builtOne(+sel.dataset.bldonly); if (!o) return;
  if (sel.value) o.only = sel.value; else delete o.only;
  writeSave(G.save); drawTown();
});
$('bar').addEventListener('click', e => {
  const b = e.target.closest('button'), t = G.town, bm = t?.build, s = G.save;
  if (G.run || !bm || !b) return;
  if (b.dataset.bldexit) toggleBuild();
  else if (b.dataset.bldcancel) buildBack();
  else if (b.dataset.bldok) buildConfirm();
  else if (b.dataset.bldtab) { bldTab = b.dataset.bldtab; drawTown(); }
  else if (b.dataset.bpsave != null) { const i = +b.dataset.bpsave, old = G.save.blueprints?.[i];
    const nm = prompt('Name this layout', old?.name || `Layout ${i + 1}`); if (nm == null) return;
    if (saveBlueprint(G.save, i, nm.trim())) refreshTown(`Saved your fields as ${G.save.blueprints[i].name}.`); }
  else if (b.dataset.bpdel != null) { deleteBlueprint(G.save, +b.dataset.bpdel); refreshTown('Tobin rubs out the blueprint.'); }
  else if (b.dataset.bpuse != null) { const p = useBlueprint(G.save, +b.dataset.bpuse);
    if (p.ok) { G.town.build.pick = null; sfx('build'); refreshTown(`Tobin rebuilt your fields: ${p.down} taken down, ${p.up} put up${p.kept ? `, ${p.kept} left where they were` : ''}.`); } }
  else if (b.dataset.bldsel) { bm.sel = b.dataset.bldsel; bm.pick = null; bm.at = null; drawTown(); }
  else if (b.dataset.blddown) { const uid = +b.dataset.blddown, d = defOf(builtOne(uid).id), back = costText(refundOf(G.save, uid));
    const done = takeDown(G.save, uid);
    if (done) { bm.pick = null; sfx('takeDown'); const inside = listText(done.inside || {}); refreshTown(`Took down the ${d.name}. You get back ${back}.${inside ? ` What was inside it, ${inside}, goes to your supplies.` : ''}`); } }
  else if (b.dataset.bldmove) { bm.moving = +b.dataset.bldmove; bm.pick = null; const o = builtOne(bm.moving); bm.at = { x: o.x, y: o.y }; bm.dir = dirOf(o); drawTown(); }
  else if (b.dataset.bldturn) buildTurn();
  else if (b.dataset.bldopen) { const o = builtOne(+b.dataset.bldopen); toggleBuild(); useBuilding(G.town, o); }
  else if (b.dataset.bldhold) { const o = builtOne(+b.dataset.bldhold); o.hold = !o.hold; writeSave(s); drawTown(); }
});

// ---- the Menu: settings and the guide, open from town or a run ----
// A threshold setting's options: Never, then 'Under n%' for each n.
const under = (ns, never, help) => [['off', 'Never', never], ...ns.map(n => [String(n), `Under ${n}%`, help])];
const SETTINGS = [
  { key: 'auto', name: 'Mode', needs: 'auto', options: [
    ['on', 'On', 'Hold F or the Auto button, and it plays until you let go.'],
    ['careful', 'Careful', 'Like On, except that once an enemy is in sight it takes one turn per press.'],
    ['idle', 'Idle', 'Tap F or Auto once and it keeps going by itself, down every floor and home through the portal at the end. Tapping again or pressing any other key stops it, and so does a fall. Best kept for a dungeon you know you can clear.'],
    ['off', 'Off', 'No Auto button, and F does nothing.']] },
  { key: 'repeat', name: 'Repeat', needs: 'repeat', options: [
    ['off', 'Off', 'Idle stops when the dungeon is done.'],
    ['on', 'On', 'On Idle, a run that ends in a clear or an Escape Scroll heads home and goes straight back into the same dungeon. It keeps that up until you stop it or fall, and whatever you find waits in your cottage. A fall in the Delve doesn\'t stop it, since that\'s how every trip down there ends.']] },
  { key: 'potHp', name: 'Health Potion', needs: 'potrules', options: under([25, 40, 60], 'Auto never drinks one.', 'Auto drinks a Health Potion once your Health drops under this.') },
  { key: 'potMp', name: 'Mana Potion', needs: 'potrules', options: under([10, 25, 50], 'Auto never drinks one.', 'In a fight, Auto drinks a Mana Potion once your mana drops under this.') },
  { key: 'potSave', name: 'Save for the boss', needs: 'potrules', options: [
    ['off', 'None', 'Auto drinks what you\'re carrying whenever it needs to.'],
    ['1', '1 of each', 'Auto leaves your last Health Potion and your last Mana Potion alone until you\'re on the bottom floor.'],
    ['2', '2 of each', 'Auto leaves your last 2 Health Potions and your last 2 Mana Potions alone until you\'re on the bottom floor.']] },
  { key: 'delveStop', name: 'Down the well', needs: 'idle', show: s => placeBuilt(placeOf('delve'), s), options: [
    ['off', 'Keep going', 'In the Delve, Idle carries on until you fall.'],
    ['near', 'Stop near the bottom', 'Idle stops ten floors short of the deepest you\'ve been, with a chime, so you can play the hard part yourself. Start it again any time and it goes the rest of the way.'],
    ['land', 'Stop at landings', 'Idle stops on the stairs at every landing, with a chime, so you can go home or carry on.']] },
  { key: 'escapeAt', name: 'Escape Scroll', needs: 'potrules', options: under([15, 25], 'Auto never reads one.', 'Once your Health drops under this, Auto reads an Escape Scroll the first moment nothing can see you, drinking Health Potions until then.') },
  { key: 'sound', name: 'Sound', tab: 'display', options: [
    ['on', 'On', 'Quiet sound effects for fights, pickups, the stairs and the town, and a chime when a run ends.'],
    ['off', 'Off', 'No sound at all.']] },
  { key: 'idleSound', name: 'While Idle', needs: 'idle', tab: 'display', show: () => settings.sound !== 'off', options: [
    ['chime', 'Chime', 'Idle plays quietly, with a chime when each run ends, so you can tell from across the room.'],
    ['all', 'Everything', 'Every hit and pickup, the same as when you play.'],
    ['none', 'Silent', 'Nothing at all while Idle plays.']] },
  { key: 'miniWalk', name: 'Minimap', tab: 'display', options: [
    ['on', 'Walk there', 'Click or tap a spot you\'ve explored on the minimap and you walk there. Handy for going back to clear a corner you skipped.'],
    ['off', 'Just a map', 'The minimap only shows where you\'ve been.']] },
  { key: 'arrow', name: 'Target arrow', needs: 'auto', tab: 'display', options: [
    ['off', 'Off', 'No arrow.'],
    ['on', 'On', 'A small arrow over whichever enemy Auto would go for next. With a bow that\'s the nearest one you can shoot, and otherwise it\'s one next to you or the nearest one it would walk up to.']] },
  { key: 'autoAb', name: 'Abilities', needs: 'autoab', options: [
    ['off', 'Off', 'Auto only walks and swings your weapon.'],
    ['on', 'On', 'Each turn Auto uses the first ability on your list that\'s ready and has something to do. When none does, it walks and swings.']],
    extra: '<button id="openautoabs">Choose abilities</button>' },
  { key: 'salvage', name: 'Salvage', show: s => hasBuilding(s, 'salvager'), options: [
    ['off', 'Off', 'Everything you find on Idle comes home.'],
    ['normal', 'Normal', 'When you get home from Idle, the Salvager breaks plain gear down into that dungeon\'s supply.'],
    ['magic', 'Normal and magic', 'When you get home from Idle, the Salvager breaks plain and magic gear down into that dungeon\'s supply. Rares and uniques always come home whole.']] },
];
// What's still to build for Auto, and where: one line each, so the Menu shows what's coming.
function lockedFeatures() {
  if (!can('workshop')) return '';
  const U = D.town.carpenter.upgrades, next = Object.entries(U).filter(([id, u]) => u.group === 'adventure' && !can(id) && (!u.requires || can(u.requires)));
  return next.length ? `<p class="muted small">At Tobin's workshop: ${next.map(([, u]) => `<b>${esc(u.name)}</b> (${esc(u.desc.split(':')[0].split('.')[0])})`).join(', ')}.</p>` : '';
}
function openSettings() {
  autoStop(); walking = null; settingsOpen = true; $('tip').hidden = true;
  renderSettings();
  $('closesettings').focus();
}
let guideOpen = false, abOpen = false, whenOpen = null, menuTab = null;
// Auto's ability list, in priority order, kept with the character.
// bar: only what's on your bar, for the Training hall.
function autoAbsHtml(bar = false) {
  const s = G.save, st = computeStats(s), list = autoList(s, barAbilities(s, st), st.abilities);
  const all = computeStats(s).abilities.filter(a => !a.locked && !byHand(a));
  const barIds = barAbilities(s, computeStats(s)).filter(Boolean).map(a => a.id), onBar = a => barIds.includes(a.id);
  // On your bar first: the ones Auto uses, in order, then the rest; below the line, everything else.
  const used = list.map(id => all.find(a => a.id === id)).filter(a => a && onBar(a));
  const barOff = barIds.map(id => all.find(a => a.id === id)).filter(a => a && !list.includes(a.id));
  const rest = all.filter(a => !onBar(a));
  const conds = (s.autoConds ||= {});
  // An ability that's on gets a "When" button: a short summary of its conditions, opening a row of pickers.
  const when = a => { const c = conds[a.id] || {}, set = Object.keys(AUTO_CONDS).filter(k => c[k]);
    return set.length ? set.map(k => AUTO_CONDS[k].say ? AUTO_CONDS[k].say(c[k]) : `${AUTO_CONDS[k].label} ${AUTO_CONDS[k].fmt(c[k])}`).join(', ') : autoKind(a) === 0 && a.heal || a.healPct ? 'Once you need the Health' : a.manaGain ? 'Once you need the mana' : 'Always'; };
  const condRow = a => `<div class="abconds">${Object.entries(AUTO_CONDS).filter(([, d]) => !d.only || d.only(a)).map(([k, d]) => `<label>${esc(d.label)} <select data-cond="${esc(a.id)}" data-key="${k}">
      <option value="0">any</option>${d.opts.map(v => `<option value="${v}" ${conds[a.id]?.[k] === v ? 'selected' : ''}>${esc(d.fmt(v))}</option>`).join('')}</select></label>`).join('')}${conds[a.id]?.mana && conds[a.id].manaOver >= conds[a.id].mana ? '<span class="small bad">Your mana can\'t be both, so Auto will never use this.</span>' : ''}</div>`;
  const row = (a, i) => `<div class="row abrow ${onBar(a) ? '' : 'offbar'}"><span class="grow"><b>${esc(a.name)}</b> <span class="muted small">${esc(D.classes[a.cls]?.name || '')}</span>
    ${list.includes(a.id) && can('autocond') ? `<br><button class="linkish small ${conds[a.id] && Object.values(conds[a.id]).some(Boolean) ? 'set' : ''}" data-abwhen="${esc(a.id)}">When: ${esc(when(a))}</button>` : ''}</span>
    ${i >= 0 ? `<button class="chip" data-abup="${esc(a.id)}" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(a.name)} up">↑</button><button class="chip" data-abdown="${esc(a.id)}" ${i === used.length - 1 ? 'disabled' : ''} aria-label="Move ${esc(a.name)} down">↓</button>` : ''}
    <button class="chip ${list.includes(a.id) ? 'on' : ''}" data-abtoggle="${esc(a.id)}">${list.includes(a.id) ? 'On' : 'Off'}</button></div>${list.includes(a.id) && whenOpen === a.id ? condRow(a) : ''}`;
  const isSorted = autoSorted(s, sortable(s, st), can('autocond'));
  const mine = `${used.map((a, i) => row(a, i)).join('')}${used.length && barOff.length ? '<div class="abgap"></div>' : ''}${barOff.map(a => row(a, -1)).join('')}`, sort = used.length > 1 ? `<button class="chip" data-absort="1" ${isSorted ? 'disabled' : ''} title="Heals, then help in a fight, mana, attacks that have to recharge, and the ones that are always ready last.${can('autocond') ? ' Area attacks go ahead of the rest, and wait until they\'d hit two or more.' : ''}">${isSorted ? 'Sorted already' : 'Sort it for me'}</button>` : '';
  if (bar) return `<div class="autoorder"><h3>Auto's order ${sort}</h3><p class="muted small">Auto and Idle use the first one that's ready, so anything under an attack that's always ready won't get a turn.</p>${mine || '<p class="muted small">Nothing on your bar yet.</p>'}</div>`;
  // Where Auto bends your order for a class (see autoAbilityPick).
  const bends = [st.falter && 'With a Rogue, it finishes off an enemy next to you before it heals, because the kill dazes the others.',
    st.freshMind && "With an Esotericist, it goes for attacks you haven't used lately before the ones you have. Heals keep their place."].filter(Boolean);
  return `<p class="muted small">Auto works down the abilities that are on and uses the first one that's ready with a target in range. Heals wait until you're missing that much Health, and abilities like Catch Breath until you're missing that much mana. An area attack that would only catch one enemy waits, if something else that's ready hits that one harder. ${can('autocond') ? 'Tap When under any of them to add conditions. Health under 50% is a common one for heals, and Would hit 2+ for area attacks. Auto skips the ability unless every condition holds.' : `You can set conditions for each one once Tobin's built the ${esc(D.town.carpenter.upgrades.autocond.name)}.`} It only uses what's on your bar, moves like Blink aren't listed, and this list belongs to this character alone.${settings.autoAb === 'on' ? '' : ' Abilities are off for Auto right now, so switch them on in the Menu first.'}</p>
    ${bends.map(t => `<p class="muted small">${t}</p>`).join('')}
    <h3>On your bar ${sort}</h3>
    ${mine}
    ${barIds.length ? '' : '<p class="muted small">Nothing on your bar yet.</p>'}
    ${rest.length ? `<hr class="abdiv"><h3>Not on your bar</h3>${rest.map(a => row(a, -1)).join('')}` : ''}`;
}
// What Sort it for me looks at: what's on your bar.
const sortable = (s, st) => { const on = barAbilities(s, st).filter(Boolean).map(a => a.id); return st.abilities.filter(a => on.includes(a.id)); };
// A press on Auto's order: on or off, up or down, When, or Sort it for me. In the Menu and on the Ability bar tab. True if it was one of them.
function autoOrderClick(b) {
  if (b?.dataset.abwhen) { whenOpen = whenOpen === b.dataset.abwhen ? null : b.dataset.abwhen; return true; }
  const s = G.save, list = (s.autoAbilities ||= []), id = b?.dataset.abtoggle || b?.dataset.abup || b?.dataset.abdown;
  if (b?.dataset.absort) { autoSort(s, sortable(s, computeStats(s)), can('autocond')); writeSave(s); return true; }
  if (!id) return false;
  const i = list.indexOf(id);
  if (b.dataset.abtoggle) { if (i >= 0) list.splice(i, 1); else autoPut(s, id, computeStats(s).abilities); }
  else {
    // Swap with the next one up or down that's also on your bar.
    const st = computeStats(s), bar = barAbilities(s, st).filter(Boolean).map(a => a.id), step = b.dataset.abup ? -1 : 1;
    let j = i + step; while (j >= 0 && j < list.length && !bar.includes(list[j])) j += step;
    if (i >= 0 && j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
  }
  writeSave(s); return true;
}
function renderSettings() {
  $('modal').className = '';
  if (abOpen) {
    $('modal').innerHTML = `<div class="card place settings">
      <div class="place-head"><h2>Auto abilities</h2><span><button id="backmenu">Back</button> <button id="closesettings">Done${touchy ? '' : ' <kbd>O</kbd>'}</button></span></div>
      ${autoAbsHtml()}</div>`;
    $('modal').hidden = false;
    return;
  }
  if (guideOpen) menuTab = 'guide';
  menuTab ||= can('auto') ? 'auto' : 'guide';
  const tabs = [['guide', 'How the game works', 'openguide'], ['auto', 'Auto and Idle', 'tabauto'], ['display', 'Display and sound', 'tabdisplay']];
  const shownSettings = tab => SETTINGS.filter(st => (st.tab || 'auto') === tab && (!st.show || st.show(G.save)) && (!st.needs || can(st.needs)));
  const body = menuTab === 'guide' ? guideHtml()
    : menuTab === 'display' ? `<div class="menubox">${shownSettings('display').length ? settingRows(shownSettings('display'))
      : '<p class="muted small">Nothing to change yet. Display options come with the things they show: the target arrow comes with Tobin\'s trail map.</p>'}</div>`
    : `<div class="menubox">
    ${can('auto') ? `<p class="muted small">Hold <kbd>F</kbd> or the Auto button to play on autopilot${can('idle') ? ', or tap it in Idle mode' : ''}. These apply to every save slot.</p>`
      : '<p class="muted small">Nothing here yet. Tobin the carpenter builds what Auto needs, starting with a trail map, once he\'s set up shop.</p>'}
    ${settingRows(shownSettings('auto'))}
    ${lockedFeatures()}</div>`;
  $('modal').innerHTML = `<div class="card place settings ${menuTab === 'guide' ? 'guide' : ''}">
    <div class="place-head"><h2>Menu</h2><button id="closesettings">Done${touchy ? '' : ' <kbd>O</kbd>'}</button></div>
    <div class="chips tabs menutabs">${tabs.map(([k, label, id]) => `<button id="${id}" class="chip ${menuTab === k ? 'on' : ''}" data-mtab="${k}">${label}</button>`).join('')}</div>
    ${body}</div>`;
  $('modal').hidden = false;
}
function settingRows(list) {
  return list.map(st => {
      const shown = st.key === 'auto' && !can('idle') ? st.options.filter(o => o[0] !== 'idle') : st.options;
      const now = shown.find(o => o[0] === opt(st.key)) || shown[0];
      return `<h3>${esc(st.name)}</h3><div class="chips" role="group" aria-label="${esc(st.name)}">${shown.map(([v, label]) => `<button class="chip ${opt(st.key) === v ? 'on' : ''}" data-setting="${esc(st.key)}" data-value="${esc(v)}">${esc(label)}</button>`).join('')}</div>
      <p class="muted small">${esc(now[2])}</p>${st.extra || ''}`; }).join('');
}
function closeSettings() {
  settingsOpen = false; guideOpen = false; abOpen = false; $('modal').hidden = true; $('modal').className = '';
  if (G.run) draw(); else drawTown();
  $('cv').focus();
}
$('modal').addEventListener('click', e => {
  if (!settingsOpen) return;
  const b = e.target.closest('button');
  if (b?.id === 'closesettings' || e.target.id === 'modal') { closeSettings(); return; }
  if (b?.dataset.gjump) { document.getElementById(b.dataset.gjump)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
  if (b?.dataset.mtab) { menuTab = b.dataset.mtab; guideOpen = false; renderSettings(); $('modal').scrollTop = 0; return; }
  if (b?.id === 'backmenu') { guideOpen = false; abOpen = false; menuTab = 'auto'; renderSettings(); return; }
  if (b?.id === 'openautoabs') { abOpen = true; renderSettings(); return; }
  if (autoOrderClick(b)) { renderSettings(); return; }
  if (b?.dataset.setting) { settings[b.dataset.setting] = b.dataset.value; writeSettings(settings); if (b.dataset.setting === 'sound') { setVolume(b.dataset.value); sfx('good'); } if (place) refresh(); else renderSettings(); }
});
// An Auto condition picked: stored per ability, any (0) clears it.
$('modal').addEventListener('change', e => {
  const sel = e.target.closest?.('select[data-cond]'); if (!sel) return;
  const c = ((G.save.autoConds ||= {})[sel.dataset.cond] ||= {}), v = +sel.value;
  if (v) c[sel.dataset.key] = v; else delete c[sel.dataset.key];
  if (!Object.keys(c).length) delete G.save.autoConds[sel.dataset.cond];
  writeSave(G.save); if (settingsOpen) renderSettings(); else refresh();
});

// The deputy's settings at the town hall.
$('modal').addEventListener('change', e => {
  const sel = e.target.closest?.('select[data-depset]'); if (!sel) return;
  setDeputy(G.save, sel.dataset.depset, sel.dataset.depkey, sel.value); writeSave(G.save); refresh();
});

// ---- the Old Ridge (tower defense) ----
// The Ridge horn's settings: in Tobin's switchboard, and shown at the ridge too.
function ridgeWatchHtml() {
  const s = G.save, r = rgOf(s), RD = D.ridge;
  if (!hasUpgrade(s, 'choreridge')) return `<p class="muted">Tobin can make you a Ridge horn for your switchboard. A lookout holds one map for you at your best level there, and sends its supplies down every ${RD.watch.every} floors you clear.</p>`;
  const opts = RD.maps.filter(m => (r.best[m.id] ?? -1) >= 0).map(m => { const p = rgWatchPays(s, m.id);
    return `<div class="setrow"><button class="chip ${r.watchMap === m.id ? 'on' : ''}" data-rgwmap="${m.id}">${esc(m.name)}</button> <span class="muted small">level ${r.best[m.id] + 1}${r.clean[`${m.id}:${r.best[m.id]}`] ? ', held clean' : ''}: ${esc(thingsText(p))} every ${RD.watch.every} floors</span></div>`; }).join('');
  return `<p class="small">The lookout holds the map you pick at the best level you've held there${rgWatchOn(s) ? '' : '. <span class="warn">The horn is switched off in your switchboard.</span>'}</p>
    ${opts || '<p class="muted small">Hold a level at the Old Ridge first, then the lookout can hold it for you.</p>'}
    ${r.watchMap ? `<p class="muted small">${RD.watch.every - Math.floor(r.prog || 0)} floors until the next payout.</p>` : ''}`;
}
let rgTab = 'maps', rgFight = null, rgTimer = null, rgFast = false;
function ridgeStop() { if (rgTimer) { clearInterval(rgTimer); rgTimer = null; } }
const rgCanPay = (s, c) => mayorCanPay(s, c), rgThings = o => thingsText(o), rgThing = k => mayorThing(k);
const rgIcon = (sp, color, cls = 'rgi') => { const u = iconURL(sp, color); return u ? `<img class="${cls}" src="${u}" alt="">` : ''; };
function ridgeBoard() {
  const F = rgFight, m = rgMapDef(F.map), f = F.f, r = rgOf(G.save);
  const grid = rgGridOf(m), gob = new Map(); if (f) for (const g of f.gobs) { const p = f.paths[g.pi || 0], t = p[Math.min(p.length - 1, Math.floor(g.pos))]; gob.set(t.join(','), g); }
  const shot = new Set(f ? f.shots.map(([, b]) => b.join(',')) : []);
  return `<div class="rgrid" style="grid-template-columns:repeat(${grid[0].length},34px)">${grid.flatMap((row, y) => [...row].map((ch, x) => {
    const k = `${x},${y}`, g = gob.get(k), ti = F.placed[k];
    const inner = g && ch !== 't' ? rgIcon(D.ridge.goblins[g.k].sprite, D.ridge.goblins[g.k].color) + `<i class="rghp" style="width:${Math.round(100 * g.hp / g.max)}%"></i>`
      : ti != null ? rgIcon(D.ridge.towers[r.towers[ti].type].sprite, D.ridge.towers[r.towers[ti].type].color) : ch === 'S' ? '<span class="muted">⇢</span>' : ch === 'E' ? '<span class="bad">⌂</span>' : '';
    const cls = ch === 'o' ? 'pad' : ch === 't' ? 'path tunnel' : '=SE'.includes(ch) ? 'path' : 'rock';
    return ch === 'o' && !f ? `<button class="rc ${cls}" data-rgpad="${k}" title="${ti != null ? 'Click to take it back' : 'A stone pad: place a tower here'}">${inner}</button>`
      : `<span class="rc ${cls}${shot.has(k) ? ' hit' : ''}">${inner}</span>`; })).join('')}</div>`;
}
function ridgeStatus() {
  const F = rgFight, m = rgMapDef(F.map), f = F.f;
  const n = Object.keys(F.placed).length, spare = Math.min(rgLimitOf(m, F.lvl), rgOf(G.save).towers.length) - n;
  if (!f) return `<p class="muted">${n} of ${rgLimitOf(m, F.lvl)} towers placed${spare > 0 ? `, so there's <b class="gold">room for ${spare} more</b>` : ''}. ${F.sel == null ? 'Pick a tower from your list, then a pad.' : 'Now click a pad.'}</p>`;
  if (!f.done) return `<p>Wave ${Math.min(f.wave, m.levels[f.lvl].waves.length)} of ${m.levels[f.lvl].waves.length} · Lives ${f.lives} · Got through ${f.leaks}</p>`;
  const res = F.res;
  return `<p class="${f.won ? 'good' : ''}">${f.won ? (f.leaks ? 'Held!' : 'Held, and not one got through!') : `The goblins got into the lanes after ${res.held} wave${res.held === 1 ? '' : 's'}. Try another layout: it costs nothing.`}</p>
    ${!f.won && f.through ? `<p class="muted">Got through: ${Object.entries(f.through).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} × ${esc(D.ridge.goblins[k].name)}`).join(', ')}.</p>` : ''}
    <p>${Object.keys(res.got).length ? `Paid: ${esc(rgThings(res.got))}.` : res.held ? 'No supplies this time.' : 'Nothing held this time.'}</p>${res.lines.map(l => `<p class="good">${esc(l)}</p>`).join('')}`;
}
function ridgeDraw() { const b = document.getElementById('rgboard'), st = document.getElementById('rgstatus'); if (b) b.innerHTML = ridgeBoard(); if (st) st.innerHTML = ridgeStatus(); }
function ridgePad(k) {
  const F = rgFight; if (!F || F.f) return; const m = rgMapDef(F.map);
  if (F.placed[k] != null) { delete F.placed[k]; renderPlace(); return; }
  if (F.sel == null) { refresh('Pick a tower from your list first.'); return; }
  if (Object.keys(F.placed).length >= rgLimitOf(m, F.lvl)) { refresh(`This level only has room for ${rgLimitOf(m, F.lvl)} towers.`); return; }
  for (const [p, i] of Object.entries(F.placed)) if (i === F.sel) delete F.placed[p];
  F.placed[k] = F.sel; F.sel = null; renderPlace();
}
function ridgeGo() {
  const F = rgFight; if (!F || F.f) return;
  if (!Object.keys(F.placed).length) { refresh('Place at least one tower first.'); return; }
  F.f = rgNewFight(rgMapDef(F.map), F.placed, G.save, F.lvl); renderPlace(); ridgeRun();
}
function ridgeRun() {
  const F = rgFight; ridgeStop();
  rgTimer = setInterval(() => {
    rgStep(G.save, F.f);
    if (F.f.done) { ridgeStop(); F.res = rgSettle(G.save, F.f); writeSave(G.save); sfx(F.f.won ? 'coins' : 'click'); renderPlace(); return; }
    ridgeDraw();
  }, D.ridge.tickMs / (rgFast ? 3 : 1));
}
// ---- the pet house ----
let petMsg = '';
function petHouseHtml() {
  const s = G.save, ps = petsOf(s), room = petRoom(s), P = D.pets;
  const sitter = (s.upgrades || []).includes('chorepets') ? (s.chores?.chorepets !== false ? 'The pet sitter brushes everyone and feeds anyone glum each trip home.' : 'The pet sitter is switched off in your switchboard.') : '';
  const rows = ps.map(p => { const sp = speciesOf(p); if (!sp) return '';
    const eats = Object.entries(sp.eats).map(([k, n]) => `${n} ${supplyName(k)}`).join(', ');
    const bonus = Object.entries(sp.run).map(([k, v]) => runText(k, v * p.joy / 100 * (petRare(p) ? P.rare.mult : 1))).join(', ');
    const mood = p.joy >= 80 ? 'delighted' : p.joy >= 55 ? 'content' : p.joy >= 25 ? 'a bit glum' : 'miserable';
    const toys = P.toys.map(t => `<button class="chip" data-petplay="${p.id}:${t}" ${p.played ? 'disabled' : ''}>${esc(P.toyNames[t])}</button>`).join('');
    return `<li class="petrow"><img class="ficon big" src="${iconURL(D.sprites.monsters[sp.sprite], petColor(p))}" alt="">
      <div><b>${esc(p.name)}</b> <span class="muted small">${petRare(p) ? '<span class="good">rare</span> ' : ''}${esc(petName(p))} · ${mood}</span>
      <div class="petbar"><i style="width:${p.joy}%"></i></div>
      <p class="muted small">${esc(sp.line)} Happiness ${p.joy} of 100 · ${esc(bonus)}.</p>
      <p><button data-petfeed="${p.id}" ${petCanFeed(s, p) && p.joy < 100 ? '' : 'disabled'}>Feed (${esc(eats)})</button>
        <button data-petgroom="${p.id}" ${p.groomed ? 'disabled' : ''}>${p.groomed ? 'Brushed' : 'Brush'}</button>
        <span class="small muted">${p.played ? 'Played already this trip.' : 'Play with:'}</span> ${toys}</p>
      <p class="small"><button class="linkish" data-petname="${p.id}">Rename</button> · <button class="linkish" data-petfree="${p.id}">Let ${esc(p.name)} go</button></p></div></li>`; }).join('');
  return `<p class="muted">Every so often a stray turns up on a dungeon floor, marked with a little ♥: walk into it and it follows you home. Each pet does a tiny something for your runs, more the happier it is. Mostly, though, they're just nice to have.</p>
    <p><b>${ps.length} of ${room}</b> <span class="muted small">pets. ${ps.length >= room ? 'The house is full: Tobin can build on another room.' : ''} Happiness drops as you clear floors. Feed, brush and play each trip home: each pet has a favourite toy, and finding it makes their day. Now and then a stray is a rare one, in its own colours, with a bigger bonus.${sitter ? ' ' + sitter : ''}</span></p>
    <p class="small"><span class="muted">Mess:</span> <span class="${petMess(s) >= P.mess.bad ? 'bad' : ''}">${petMess(s)} of ${P.mess.full}</span> <button data-petmuck="1" ${petMess(s) ? '' : 'disabled'}>Muck out</button>
      <span class="muted">${(s.upgrades || []).includes('chorepetclean') && s.chores?.chorepetclean !== false ? 'The muck rake does this for you each trip home.' : `Every pet makes a mess as you clear floors. Past ${P.mess.bad}, they get glum twice as fast; at ${P.mess.full}, no stray will move in.`}</span></p>
    ${petMsg ? `<p class="good">${esc(petMsg)}</p>` : ''}
    ${rows ? `<ul class="plain pets">${rows}</ul>` : '<p class="muted">No pets yet. Keep an eye out for a ♥ on a dungeon floor.</p>'}`;
}

function ridgeHtml() {
  const s = G.save, r = rgOf(s), RD = D.ridge;
  const tabs = `<div class="chips tabs">${[['maps', 'Maps'], ['towers', `Towers (${r.towers.length})`], ['watch', 'Ridge horn']].map(([k, n]) => `<button class="${rgTab === k ? 'on' : ''}" data-rgtab="${k}">${n}</button>`).join('')}</div>`;
  const towerLine = (c, i) => { const d = RD.towers[c.type], st = rgStats(c);
    const bits = [st.dmg && `${st.dmg} damage${st.splash ? ' to all nearby' : st.blast ? ' in a blast' : st.double ? ' to two' : ''}, every ${st.every}`, st.slow && `slows ${Math.round(st.slow * 100)}%`,
      st.knock && `knocks back ${st.knock}`, st.poison && `stings ${st.poison} a beat`, st.stun && `scares still for ${st.stun}`, st.aura && `+${Math.round(st.aura * 100)}% to towers near it`,
      st.reveal && `shows sneaks${st.boost ? `, who take ${Math.round(st.boost * 100)}% more` : ''}`, st.earn && `+${Math.round(st.earn * 100)}% pay`,
      st.range && `reach ${st.range}`, st.pierce && 'ignores armour', st.air && 'hits flyers'].filter(Boolean).join(', ');
    return `${rgIcon(d.sprite, d.color)} <b>${esc(d.name)}</b>${rgPath(c) ? ` <span class="good small">${esc(rgPath(c).name)}</span>` : ''} <span class="muted small">level ${c.lvl + 1} · ${bits}</span>`; };
  // A copy's path chips: plain, or either of its kind's two paths. Free to switch outside a fight.
  const pathChips = (c, i, off) => (RD.towers[c.type].paths || []).length ? `<span class="chips rgpaths">${[[null, 'Plain', 'No path: the tower as it is.'], ...RD.towers[c.type].paths.map(p => [p.id, p.name, p.desc])].map(([id, n, ds]) =>
    `<button class="chip ${(c.path || null) === id ? 'on' : ''}" data-rgpath="${i}:${id || ''}" title="${esc(ds)}" ${off ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</span>` : '';
  if (rgFight) {
    const F = rgFight, m = rgMapDef(F.map), used = new Set(Object.values(F.placed));
    const list = r.towers.map((c, i) => `<button class="rgpick ${F.sel === i ? 'on' : ''}" data-rgsel="${i}" ${F.f || used.has(i) ? 'disabled' : ''}>${towerLine(c, i)}${used.has(i) ? ' <span class="good small">placed</span>' : ''}</button>${pathChips(c, i, !!F.f)}`).join('') || '<p class="muted">You don\'t own any towers yet. Buy some on the Towers tab.</p>';
    return `${tabs}<h3>${esc(m.name)}, level ${F.lvl + 1}${m.levels[F.lvl].name ? `: ${esc(m.levels[F.lvl].name)}` : ''} <span class="muted small">room for ${rgLimitOf(m, F.lvl)} towers · ${rgLivesOf(m, F.lvl)} lives · ${m.levels[F.lvl].waves.length} waves · pays ${esc(m.levels[F.lvl].pays.map(k => rgThing(k)).join(', '))}</span></h3><p class="muted small">${m.levels[F.lvl].note ? `${esc(m.levels[F.lvl].note)} ` : ''}${esc(m.feature || '')}</p>${m.levels[F.lvl].boss ? `<p class="warn small"><b>Boss: ${esc(D.ridge.goblins[m.levels[F.lvl].boss].name)}.</b> ${esc(D.ridge.goblins[m.levels[F.lvl].boss].tip)}</p>` : ''}
      <div class="rgwrap"><div><div id="rgboard">${ridgeBoard()}</div><div id="rgstatus">${ridgeStatus()}</div>
      <p>${!F.f ? '<button data-rggo="1" class="good">Send them up the hill</button> ' : ''}<button data-rgfast="1" class="${rgFast ? 'on' : ''}" title="Plays the fight at three times the speed">Fast ${rgFast ? 'on' : 'off'}</button> ${!F.f || F.f.done ? '<button data-rgback="1">Back to the maps</button>' : ''}${F.f?.done ? ` <button data-rgmap="${esc(m.id)}:${F.lvl}">Try again (same layout)</button>` : ''}${F.f?.done && F.f.won && F.lvl + 1 < m.levels.length && rgLevelOpen(G.save, m, F.lvl + 1) ? ` <button class="good" data-rgmap="${esc(m.id)}:${F.lvl + 1}">Level ${F.lvl + 2}</button>` : ''}</p></div>
      <div class="rglist"><h3>Your towers</h3>${list}</div></div>`;
  }
  if (rgTab === 'towers') {
    const mine = r.towers.map((c, i) => { const up = rgUpCost(c);
      return `<li>${towerLine(c, i)} ${pathChips(c, i, false)} ${!up ? '<span class="muted small">fully upgraded</span>' : !rgGateOpen(s, up) ? `<span class="muted small">Next level (${esc(rgThings(up))}): ${esc(rgGateText(up))} first</span>` : `<button data-rgup="${i}" ${rgCanPay(s, up) ? '' : 'disabled'}>Upgrade: ${esc(rgThings(up))}</button>`}</li>`; }).join('');
    const shop = Object.entries(RD.towers).filter(([t]) => rgTowerOpen(s, t)).map(([t, d]) => { const c = rgBuyCost(s, t);
      return `<li>${rgIcon(d.sprite, d.color)} <b>${esc(d.name)}</b> <span class="muted small">${esc(d.desc)} You own ${rgOwned(s, t)}.</span> ${rgGateOpen(s, c) ? `<button data-rgbuy="${t}" ${rgCanPay(s, c) ? '' : 'disabled'}>Buy: ${esc(rgThings(c))}</button>` : `<span class="muted small">To buy (${esc(rgThings(c))}): ${esc(rgGateText(c))} first</span>`}</li>`; }).join('');
    return `${tabs}<p class="muted">Towers are yours for good, and every copy costs the same. Each map lets you place a few, and each copy is upgraded on its own, with each level dearer than the last. Goblins come in kinds: armour, sneaks, flyers, shamans who heal, sacks of ratlings. No one tower handles them all. A tower or upgrade that needs a dungeon's supply only opens once you've reached the ridge levels that dungeon opens, so you work up through the puzzles in order.</p>
      <h3>Buy</h3><ul class="plain">${shop}</ul><h3>Yours</h3>${mine ? `<ul class="plain">${mine}</ul>` : '<p class="muted">None yet.</p>'}`;
  }
  if (rgTab === 'watch') return `${tabs}${ridgeWatchHtml()}`;
  const maps = RD.maps.map(m => { const b = r.best[m.id] ?? -1;
    if (!rgMapOpen(s, m)) { const cost = m.unlock ? Object.entries(m.unlock).map(([k, n]) => `${n.toLocaleString('en')} ${k === 'gold' ? 'gold' : rgThing(k)}`).join(', ') : '';
      const ready = (s.clears?.[m.levels[0].after] || 0) > 0 && rgPrevHeld(s, m) && !rgMapBought(s, m);
      return ready ? `<li><b>${esc(m.name)}</b> <span class="muted small">room for ${m.limit} towers · ${esc(m.feature || '')}</span><br><button class="${rgCanBuyMap(s, m) ? 'good' : ''}" data-rgbuymap="${m.id}" ${rgCanBuyMap(s, m) ? '' : 'disabled'}>Open the map: ${esc(cost)}</button></li>`
        : `<li class="muted">${esc(m.name)}: opens ${esc(rgWhyShut(s, m, 0))}${cost ? `, then costs ${esc(cost)}` : ''} · room for ${m.limit} towers</li>`; }
    const tiers = [];
    m.levels.forEach((l, L) => { const t = l.tier ?? L; (tiers[t] ||= []).push(L); });
    const lv = tiers.map((Ls, t) => { const first = Ls[0], last = Ls.at(-1), shut = rgWhyShut(s, m, first) && (b < first - 1 || !((s.clears?.[m.levels[first].after] || 0) > 0));
      const done = Ls.filter(L => L <= b).length, newPay = m.levels[last].pays.filter(k => !m.levels[first].pays.includes(k));
      const head = `<div class="rgtier"><b>After ${esc(D.dungeons[m.levels[first].after]?.name || m.levels[first].after)}</b> <span class="muted small">${done} of ${Ls.length} held${newPay.length ? ` · hold all ${Ls.length} and the ridge pays ${esc(newPay.map(k => rgThing(k)).join(', '))}` : ''}</span></div>`;
      if (shut && done === 0) { const why = rgWhyShut(s, m, first); return `${head}<span class="muted small">${why.startsWith('hold') ? `Hold level ${first} to open these.` : `Opens ${esc(why)}.`}</span>`; }
      return head + Ls.map(L => { const l = m.levels[L], why = rgWhyShut(s, m, L), clean = r.clean[`${m.id}:${L}`];
        const tip = `${l.note ? l.note + ' ' : ''}Pays ${l.pays.map(k => rgThing(k)).join(', ')}${l.boss ? `. Boss: ${D.ridge.goblins[l.boss].name}` : ''}`;
        return why ? `<span class="rglv muted small" title="${esc(tip)}">${L + 1}. ${esc(l.name || '')}</span>`
          : `<button class="rglv" data-rgmap="${m.id}:${L}" title="${esc(tip)}">${L + 1}. ${esc(l.name || 'Level')}${l.boss ? ' ☠' : ''} ${L <= b ? (clean ? '★★' : '★☆') : '☆☆'}</button>`; }).join(' '); }).join('');
    return `<li><b>${esc(m.name)}</b> <span class="muted small">room for ${m.limit} towers · ${esc(m.feature || '')}</span>${lv}</li>`; }).join('');
  return `${tabs}<p class="muted">Pick a map and a level, put your towers on its pads, and send the goblins up. Losing costs nothing: try another layout. Each dungeon you clear opens ten levels on a map, each a different kind of raid, and every tenth level ends with a boss that pays a good deal more. Each map costs supplies and gold to open, and a new map also needs every level of the one before it held. They pay the supplies you already get from the ridge; hold all ten and the last one pays the new supply too. Holding a level (★) and holding it with nothing through (★★) each pay a bonus the first time.</p><ul class="plain rgmaps">${maps}</ul>`;
}

// ---- boot ----

(async () => {
  try {
    await loadData();
    await loadSprites(); // if the sheet fails, the game falls back to drawn shapes
  } catch (err) {
    $('title').hidden = false;
    $('title').textContent = `Couldn't load the game data: ${err.message}`;
    return;
  }
  migrateSaves();
  showTitle();
})();

// For the test bot and debugging in the console.
// For tests: open one of the cottage's panels as its furniture would.
const openCottage = only => openPlace({ ...D.town.places.find(p => p.id === 'home'), name: COTTAGE_PANELS[only], blurb: '', only });
window.GQ = { nums: a => abilityNumbers(a, G.stats), landing, G, log, draw, openPlace, useBuilding, openCottage, enterRoom, enterDungeon: enterNow, enterAct, view, drawTown, showTown };

// With the travel journal, closing or hiding the tab saves the run where it stands.
addEventListener('pagehide', () => saveRun());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveRun(); });
