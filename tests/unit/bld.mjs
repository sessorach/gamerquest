const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const s = sv.newSave(); s.gold = 1000; s.supplies = { scrap: 90, timber: 90, ore: 120, heartwood: 40 }; s.clears = { warren: 1, briarwood: 1, mine: 1 };
ok(b.available(s).map(([id]) => id).join() === 'sawmill,smelter,garden,well,lantern,dummy,changer,shed,charms,bait,trophies,herbalist,watchtower,yard,salvager', 'available after Greyvein: ' + b.available(s).map(([id]) => id).join());
ok(b.whyNot(s, 7, 11) === 'Keep the path clear.', 'path refused');
ok(b.whyNot(s, 0, 0) === 'Only on open grass.', 'trees refused');
ok(!!b.whyNot(s, 5, 13), 'start refused: ' + b.whyNot(s, 5, 13));
ok(!!b.whyNot(s, 3, 11), 'cottage tile refused');
ok(b.build(s, 'garden', 3, 21), 'built a garden at 3,21'); ok(s.gold === 1000 && s.supplies.timber === 82, 'paid 8 Timber, no gold');
ok(b.workOf(s, s.buildings[0]) === 1, 'garden alone works 100%');
ok(b.build(s, 'well', 4, 21), 'well next to it'); ok(Math.abs(b.workOf(s, s.buildings[0]) - 1.25) < 1e-9, 'garden now 125%');
ok(b.build(s, 'lantern', 3, 18) === false, 'lantern on a tree tile refused');
ok(b.build(s, 'lantern', 2, 21), 'lantern'); ok(Math.abs(b.workOf(s, s.buildings[0]) - 1.35) < 1e-9, 'garden 135% with well and lantern');
ok(b.workOf(s, s.buildings[1]) === 1, 'the well, two tiles from the lantern, stays 100%');
ok(b.build(s, 'salvager', 3, 20), 'salvager: ' + b.whyNot(s, 3, 20)); ok(Math.abs(b.workOf(s, s.buildings[0]) - 1.1) < 1e-9, 'noisy salvager drops the garden to 110%');
ok(b.build(s, 'salvager', 9, 18) === false, 'only one salvager');
const g = s.buildings[0], gold0 = s.gold;
ok(b.moveBuilding(s, g.uid, 9, 18) && g.x === 9, 'moved the garden: ' + b.whyNot(s, 9, 18, g)); ok(s.gold === gold0, 'moving is free');
ok(b.workOf(s, g) === 1, 'moved away, back to 100%');
const sal = s.buildings.find(x => x.id === 'salvager'), before = { ...s.supplies, gold: s.gold };
ok(b.whyNot(s, 10, 3) && /town proper/.test(b.whyNot(s, 10, 3)), 'town proper refused');
// floors: a garden every 16 floors at 100%, kept in its store until you take it
const t = sv.newSave(); t.gold = 0; t.clears = { warren: 1 }; t.supplies = { timber: 12 }; b.build(t, 'garden', 6, 17);
const fm = await import(R + 'js/farm.js'); fm.farmTick(t, 16);
ok(t.buildings[0].out?.health === 1, 'garden made 1 Health Potion in 16 floors');
// counting house interest
const c = sv.newSave(); c.gold = 2000; c.clears = { grove: 1 }; c.supplies = { heartwood: 50, ore: 40 }; b.build(c, 'counting', 6, 17); const g1 = c.gold; b.townTrip(c);
ok(c.gold - g1 === 40, `interest 2% of ${g1} = ${c.gold - g1}`);
// salvage
const sl = sv.newSave(); sl.gold = 500; sl.clears = { mine: 1 }; sl.supplies = { ore: 50, scrap: 30 }; b.build(sl, 'salvager', 6, 17);
const bag = [{ rarity: 'normal' }, { rarity: 'magic' }, { rarity: 'rare' }, { rarity: 'normal', locked: true }, { rarity: 'unique', unique: 'x' }];
const [kept, n] = b.salvageBag(sl, bag, 'magic', 'mine'); ok(kept.length === 3 && n === Math.round(4 * (D.dungeons.mine.supplyRate ?? 1)), `salvage magic: kept ${kept.length}, got ${n}`);
const [kept2, n2] = b.salvageBag(sl, bag, 'normal', 'mine'); ok(kept2.length === 4 && n2 === Math.round(1 * (D.dungeons.mine.supplyRate ?? 1)), `salvage normal: kept ${kept2.length}, got ${n2}`);
ok(b.townEffects(sl).forgive === 0, 'no watchtower, no forgiving');

// The way into the first field is two tiles wide. The second building in it would shut the whole field off.
{ const s = sv.newSave(); s.gold = 1e5; s.supplies = { scrap: 900, timber: 900, ore: 900 }; s.clears = { warren: 1, briarwood: 1, mine: 1 };
  ok(b.build(s, 'sawmill', 8, 16) && !b.inTheWay(s), 'one building in the gap leaves a way past');
  ok(!b.build(s, 'garden', 9, 16) && /wall something off/.test(b.whyNot(s, 9, 16)), 'a second one is refused');
  s.buildings.push({ uid: 'old', id: 'garden', x: 9, y: 16, prog: 0 }); // a town that did it before the rule
  ok(/^Your (Sawmill|Herb Garden) is blocking the way in\. Move it first\.$/.test(b.whyNot(s, 5, 20)), 'a town already shut off says why: ' + b.whyNot(s, 5, 20));
  ok(b.moveBuilding(s, b.inTheWay(s).uid, 5, 20) && !b.whyNot(s, 5, 22), 'and moving that building opens the field again');
  const n = s.buildings.length; for (const [x, y] of [[3, 27]]) ok(/Not open yet/.test(b.whyNot(s, x, y)), 'other fields still need their deed'); ok(s.buildings.length === n, 'nothing built on the way'); }
