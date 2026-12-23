// "What if you'd played different classes?" Takes one of Biscuit's saves, town and all, and swaps who he's trained: the classes you name have the
// levels he'd have by then, the rest go back to level 1. He gets one piece of gear for each slot to start on and a few more in the stash to pick from,
// an empty bar and no talent points spent, so the build's his to work out.
//
//   node tools/petgamer/whatif.mjs saves/03-clear-spire.json rogue,druid,pyromancer,paladin frostfang trials/other.json
//                                  the save                  trained                        road to open  where to put it
//
// KEEP=1 keeps his own gear, stash, bar, talents and classes, and only trains the ones you name up to match. LADDER=60 opens the Delve with a ladder to
// floor 60, which is level 30 (it goes in twenties). PILE=60 is how many pieces of gear to put in the stash (24), and UNIQ=10
// how many of them, on top, are uniques.
import fs from 'fs';
const [src, trained, road, out] = process.argv.slice(2), HERE = new URL('.', import.meta.url).pathname, R = new URL('../..', import.meta.url).pathname;
const { D } = await import(R + 'js/data.js'); await import(R + 'tools/walls.mjs');
const g = await import(R + 'js/game.js'), gear = await import(R + 'js/gear.js');
const file = JSON.parse(fs.readFileSync(HERE + src)), box = file.localStorage || file, slot = box['gamerquest-slot-1'], s = typeof slot === 'string' ? JSON.parse(slot) : slot, want = trained.split(',');
const bad = want.filter(c => !D.classes[c]); if (bad.length) throw new Error(`no such class: ${bad}`);
const lvl = g.levelFor(s.totalXp), cl = Math.max(...Object.keys(s.xp).filter(c => D.classes[c] && c !== 'adventurer').map(c => g.classLevel(s, c)));
const E = process.env, keep = !!E.KEEP, was = { ...s.xp };
s.unlocked = [...new Set([...s.unlocked, ...want])]; s.xp = Object.fromEntries(s.unlocked.map(c => [c, want.includes(c) ? Math.max(keep && was[c] || 0, g.classXpFor(c, cl)) : keep ? was[c] || 0 : 0]));
if (!keep) {
s.active = want.slice(0, 3); s.talents = {}; s.bar = []; s.autoAbilities = []; s.autoSeen = []; s.builds = []; s.gearSets = []; s.vault = []; s.stash = []; delete s.run;
s.equip = {};
for (const sl of gear.equipSlots()) { const kind = sl === 'ring2' ? 'ring' : sl; const it = gear.makeItem(Math.max(1, lvl - 3), 'magic', 0, kind); s.equip[sl] = it; }
if (gear.twoHanded(s.equip.weapon)) delete s.equip.offhand;
}
for (let i = 0; i < +(E.PILE || (keep ? 0 : 24)); i++) s.stash.push(gear.makeItem(Math.max(1, lvl - 1 - i % 5), i % 4 ? 'magic' : 'rare', 0, gear.equipSlots()[i % gear.equipSlots().length].replace('ring2', 'ring')));
const pool = Object.entries(D.gear.uniques).filter(([, u]) => !u.noDrop && (u.minIlvl || 0) <= lvl).map(([id]) => id).sort(() => Math.random() - 0.5);
for (const id of pool.slice(0, +E.UNIQ || 0)) s.stash.push(gear.makeUnique(id, Math.max(1, lvl - 1 - Math.floor(Math.random() * 4))));
if (road && road !== '-') { const up = D.dungeons[road].way; if (!D.town.carpenter.upgrades[up]) throw new Error(`no road to ${road}`); if (!s.upgrades.includes(up)) s.upgrades.push(up); }
if (E.LADDER) { const n = +E.LADDER; s.delve = { v: 2, best: n, cleared: n, ladder: n, from: n + 1, runs: 0, log: [] }; }
box['gamerquest-slot-1'] = typeof slot === 'string' ? JSON.stringify(s) : s; fs.writeFileSync(HERE + out, JSON.stringify(file));
console.log(`level ${lvl}: ${want.join(', ')} at ${cl}, ${s.stash.length} pieces of gear to pick from. ${HERE + out}`);
