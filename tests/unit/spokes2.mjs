const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), f = await import(R + 'js/farm.js'), ck = await import(R + 'js/cooking.js'), mu = await import(R + 'js/museum.js'), gear = await import(R + 'js/gear.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const q = await import(R + 'js/quests.js'), fi = await import(R + 'js/fishing.js');
const s = sv.newSave(); s.clears = { warren: 3, briarwood: 2, mine: 1 }; s.upgrades = ['chorewheel', 'rod', 'board'];
g.G.save = s;
// Restock.
s.potions = { health: 1, mana: 0, escape: 0 }; s.gold = 1000;
let lines = f.runChores(s, { charLevel: 20 }); ok(s.potions.health === 1 && s.gold === 1000 && !lines.length, 'no spoke: no restock');
s.upgrades.push('chorerestock'); lines = f.runChores(s, { charLevel: 20 });
ok(s.potions.health === 3 && s.potions.mana === 2 && s.potions.escape === 1 && s.gold < 1000 && lines.some(l => /Peg sent up 5/.test(l)), `restock: ${JSON.stringify(s.potions)} ${s.gold} | ${lines}`);
s.potions = { health: 7, mana: 2, escape: 1 }; lines = f.runChores(s, { charLevel: 20 }); ok(s.potions.health === 7 && !lines.length, 'restock never sells or buys over cap');
s.gold = 10; s.potions = { health: 0, mana: 0, escape: 0 }; f.runChores(s, { charLevel: 20 }); ok(s.gold >= 0, 'restock stops when gold runs out');
s.chores = { chorerestock: false };
// Pond line.
s.upgrades.push('chorepond'); fi.fishOf(s).bait = 'pepper'; s.supplies = { pepper: 5 };
const t0 = fi.fishOf(s).total + fi.fishOf(s).junk; lines = f.runChores(s, { charLevel: 20 });
const f1 = fi.fishOf(s);
ok(f1.total + f1.junk + f1.creel.length >= t0 + 1 && lines.some(l => /clockwork rod/.test(l)) && f1.bait === 'pepper' && s.supplies.pepper === 5, `pond line: ${lines} bait ${f1.bait} peppers ${s.supplies.pepper}`);
fi.challenge(s); f1.challenge.done = true; const tok = f1.tokens || 0; lines = f.runChores(s, { charLevel: 20 });
ok((f1.tokens || 0) > tok && lines.some(l => /challenge/.test(l)), 'pond line hands in the challenge');
s.upgrades = s.upgrades.filter(u => u !== 'rod'); lines = f.runChores(s, { charLevel: 20 }); ok(!lines.some(l => /clockwork rod/.test(l)), 'no rod: no pond line');
// Clerk.
const isOpen = g.dungeonOpen; q.refreshBounties(s, isOpen);
s.claims = [{ name: 'A job', reward: { gold: 50, xp: 5000 } }, { name: 'B job', reward: { gold: 20 } }];
let c = f.clerk(s, { isOpen, cashAll: g.cashAll, refresh: q.refreshBounties }); ok(!c.length && s.claims.length === 2, 'no spoke: clerk idle');
s.upgrades.push('choreclerk'); const gold0 = s.gold, xp0 = s.totalXp;
c = f.clerk(s, { isOpen, cashAll: g.cashAll, refresh: q.refreshBounties });
ok(!s.claims.length && s.gold === gold0 + 70 && c.length === 2 && s.totalXp > xp0 && s.bounties.length && s.bounties.every(b => b.taken), `clerk: ${c.join(' | ')}`);
// Valet. It goes by what a piece adds up to for your build, the same sum as the gear stand's marks.
{
  const worth = s => () => g.gearWorth(s);
  const s = sv.newSave(); s.upgrades = ['chorewheel']; s.equip = {};
  const ring1 = gear.makeItem(10, 'rare', 0, 'ring'), ring2 = gear.makeItem(20, 'magic', 0, 'ring'), axe = (() => { let a; do a = gear.makeItem(10, 'magic', 0, 'weapon'); while (gear.twoHanded(a)); return a; })();
  let big; do big = gear.makeItem(10, 'rare', 0, 'weapon'); while (!gear.twoHanded(big));
  const tome = gear.makeItem(5, 'normal', 0, 'offhand'), boots = gear.makeItem(5, 'magic', 0, 'boots');
  ring1.stats = { maxHp: 12 }; ring2.stats = { maxHp: 4 }; axe.damage = [4, 6]; big.damage = [12, 18]; for (const x of [axe, big, tome, boots]) x.stats = {}; // so there's no doubt which is best
  s.stash = [ring1, ring2, axe, big, tome, boots];
  let l = f.runChores(s, { charLevel: 20 }); ok(!l.length && !Object.keys(s.equip).length, 'no spoke: valet idle');
  s.upgrades.push('chorevalet'); s.equip = { boots: gear.makeItem(1, 'normal', 0, 'boots') };
  l = f.runChores(s, { charLevel: 20, worth: worth(s) });
  ok(s.equip.weapon === big && !s.equip.offhand && s.equip.ring === ring1 && s.equip.ring2 === ring2 && s.equip.boots !== boots && s.stash.includes(boots) && s.stash.includes(tome) && s.stash.includes(axe),
    `valet: big ${big.name} ${big.rarity} axe ${axe.rarity} weapon ${s.equip.weapon?.name} offhand ${s.equip.offhand?.name} rings ${s.equip.ring?.name}/${s.equip.ring2?.name} | ${l}`);
  // With an offhand already on, a two-hander is skipped for a one-hander.
  const s2 = sv.newSave(); s2.upgrades = ['chorewheel', 'chorevalet']; s2.equip = { offhand: tome }; s2.stash = [big, axe];
  f.runChores(s2, { charLevel: 20, worth: worth(s2) }); ok(s2.equip.weapon === axe && s2.equip.offhand === tome && s2.stash.includes(big), 'valet keeps your offhand: one-hander chosen');
  // Valet add-ons. Direct calls to valet() so the other spokes stay out of it.
  const mk = (slot, rarity, ilvl, stats = {}) => { const it = gear.makeItem(ilvl, 'normal', 0, slot); it.rarity = rarity; it.ilvl = ilvl; it.stats = stats; it.name = `${rarity} ${slot} ${ilvl}`; return it; };
  const v = sv.newSave(); v.upgrades = ['chorewheel', 'chorevalet'];
  const helmA = mk('helmet', 'magic', 10, { maxHp: 4 }), helmB = mk('helmet', 'rare', 12, { maxHp: 14 }), helmC = mk('helmet', 'magic', 14, { goldFind: 0.2 });
  v.equip = { helmet: helmA }; v.stash = [helmB];
  v.valet = { swap: true }; f.valet(v, worth(v)); ok(v.equip.helmet === helmA, 'swap setting does nothing without the ledger');
  v.upgrades.push('valetswap'); let vl = f.valet(v, worth(v));
  ok(v.equip.helmet === helmB && v.stash.includes(helmA) && vl.some(x => /swapped in/.test(x)), `ledger: a better helm swapped in | ${vl}`);
  v.valet.swap = false; v.equip.helmet = helmA; v.stash = [helmB]; f.valet(v, worth(v)); ok(v.equip.helmet === helmA, 'ledger off: empty slots only');
  // Rarer isn't better if it does nothing for you: this one's all gold find.
  const showy = mk('helmet', 'rare', 40, { goldFind: 0.3 }); v.valet.swap = true; v.stash = [showy]; f.valet(v, worth(v)); ok(v.equip.helmet === helmA, 'a rarer, higher-level helm with nothing you use stays in the stash');
  // The margin is a share of your Health.
  const H = g.computeStats(v).maxHp, m2 = mk('helmet', 'magic', 13, { maxHp: 4 + Math.round(H * 0.12) }); v.valet = { swap: true, margin: 20 }; v.equip.helmet = helmA; v.stash = [m2]; f.valet(v, worth(v));
  ok(v.equip.helmet === helmA, 'a margin of 20%: a gain of 12% isn\'t enough');
  v.valet.margin = 1; f.valet(v, worth(v)); ok(v.equip.helmet === m2, 'any gain: it swaps');
  // Uniques stay on unless told otherwise.
  const uq = mk('helmet', 'unique', 5, { maxHp: 5 }); v.equip.helmet = uq; v.stash = [helmB]; v.valet = { swap: true }; f.valet(v, worth(v)); ok(v.equip.helmet === uq, 'unique left on by default');
  const uq2 = mk('helmet', 'unique', 12, { maxHp: 15 }); v.stash = [uq2]; f.valet(v, worth(v)); ok(v.equip.helmet === uq, 'unique left on even for a higher-level unique');
  v.valet.keepUniques = false; f.valet(v, worth(v)); ok(v.equip.helmet === uq2, 'unique swappable when allowed');
  // Slot tags and gear sets.
  v.upgrades.push('valettags', 'rack', 'chest'); v.equip = {}; v.stash = [helmB, mk('ring', 'magic', 9), mk('ring', 'magic', 8)]; v.valet = { locks: ['helmet', 'ring'] };
  f.valet(v, worth(v)); ok(!v.equip.helmet && !v.equip.ring && !v.equip.ring2, 'tagged slots (helm, both rings) left empty');
  v.valet = { swap: true, leaveSets: true }; v.equip = { helmet: helmA }; v.stash = [helmB]; gear.saveGearSet(v, 'Farm');
  f.valet(v, worth(v)); ok(v.equip.helmet === helmA, 'gear set equipped: valet leaves it alone');
  v.valet.leaveSets = false; f.valet(v, worth(v)); ok(v.equip.helmet === helmB && v.vault?.includes(helmA), `set piece that came off goes to Saved items (vault ${v.vault?.length})`);
  // The eye: a picked stat beats rarity.
  v.upgrades.push('valeteye'); v.gearSets = []; v.vault = []; v.equip = { helmet: helmB }; v.stash = [helmC]; v.valet = { swap: true, pref: 'goldFind' };
  f.valet(v, worth(v)); ok(v.equip.helmet === helmC, 'eye: gold-find magic helm beats a rare');
  v.equip = {}; v.stash = [helmB, helmC]; v.valet = { pref: 'goldFind' }; f.valet(v, worth(v)); ok(v.equip.helmet === helmC, 'eye ranks empty-slot picks too');
  v.valet = {}; v.equip = {}; v.stash = [helmB, helmC]; f.valet(v, worth(v)); ok(v.equip.helmet === helmB, 'no stat picked: what suits your build');
  // Big piles, every kind of bar: a few trips and it's done. Two pieces that each look better than the other would swap for ever.
  // (A better unique than the one you've got on is still marked, because he's been told to leave uniques to you.)
  const bars = { mage: ['missile', 'arcaneblast', 'breath', null, null], warrior: ['payback', 'cleave', 'breath', null, null], pyromancer: ['payback', 'firebolt', 'breath', null, null] }; let restless = 0, marked = 0;
  for (const [id, bar] of Object.entries(bars)) for (let L = 20; L < 80; L += 3) {
    const c = sv.newSave(); c.unlocked = c.active = [id]; c.xp[id] = g.classXpFor(id, L); c.totalXp = g.xpFor(L); c.bar = bar; c.upgrades = ['chorewheel', 'chorevalet', 'valetswap']; c.valet = { swap: true }; c.equip = {};
    c.stash = Array.from({ length: 120 }, () => gear.makeItem(L, 'normal', 1)); let last = 1; for (let i = 0; i < 6; i++) last = f.valet(c, worth(c)).length;
    if (last) restless++; marked += gear.stashUpgrades(c, g.gainsFrom(c)).filter(it => it.slot !== 'offhand' && it.slot !== 'weapon' && ![c.equip[it.slot], it.slot === 'ring' && c.equip.ring2].some(e => e?.rarity === 'unique')).length; }
  ok(!restless && !marked, `60 characters with 120 pieces each: ${restless} still swapping after six trips, ${marked} pieces still marked as better`);
}
