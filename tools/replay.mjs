// Replay a dungeon from any save, many times over, and say how it goes.
//
//   node tools/replay.mjs <save.json> <dungeon> [level] [runs]
//   node tools/replay.mjs tools/petgamer/playthroughs/2/saves/04-spire.json frostfang 87 40
//
// It plays the way Idle does, with that character's gear, talents, bar and Auto settings, and
// three Health Potions and two Mana Potions. Level 0 (or none) keeps the save's own level.
// The save file is only read. Saves come from Biscuit's games (tools/petgamer/playthroughs/*/saves),
// from a browser (localStorage, as one JSON object), or from tools/bot.mjs with DUMP=path/name.
//
// SET='dungeons.gate.tough=[1.2,1.6];tuning.monsterDamage=1' tries different numbers without editing data/.
// BAR=payback,mend,... and ACTIVE=warrior,priest,druid swap abilities and classes; CLASSLV=80 lifts class levels to match.
// JSON=1 prints one JSON object instead, for a script to read.
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname, E = process.env, [file, dungeon, level = 0, runs = 40] = process.argv.slice(2);
if (!file || !dungeon) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n')); process.exit(1); }
const { D } = await import(R + 'js/data.js'); for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
if (!D.dungeons[dungeon]) { console.log(`No dungeon called ${dungeon}. There's ${Object.keys(D.dungeons).join(', ')}.`); process.exit(1); }
(await import(R + 'js/scale.js')).stretchDungeons();
for (const kv of (E.SET || '').split(';').filter(Boolean)) { const at = kv.indexOf('='), ks = kv.slice(0, at).split('.'), last = ks.pop(); ks.reduce((o, k) => o[k] ??= {}, D)[last] = JSON.parse(kv.slice(at + 1)); }

// Load it the way the game does, so an old save is brought up to date first.
const store = JSON.parse(fs.readFileSync(file, 'utf8')), slot = [1, 2, 3].find(n => store[`gamerquest-slot-${n}`]);
if (!slot) { console.log("That file hasn't got a save in it."); process.exit(1); }
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), { idleRun } = await import(R + 'tools/idlerun.mjs'), { G } = g;
sv.useSlot(slot); const settings = sv.loadSettings(), text = JSON.stringify(sv.loadSave());

const N = +runs, out = { file: file.split('/').slice(-3).join('/'), dungeon, runs: N, cleared: 0, lowest: [], fell: [], stuck: [], turns: 0, kills: 0 };
for (let i = 0; i < N; i++) {
  const s = JSON.parse(text); delete s.run;
  if (+level) s.totalXp = g.xpFor(+level);
  if (E.ACTIVE) s.active = E.ACTIVE.split(',');
  if (E.CLASSLV) for (const c of s.active) s.xp[c] = Math.max(s.xp[c] || 0, g.xpFor(+E.CLASSLV));
  if (E.BAR) { s.bar = E.BAR.split(','); s.autoAbilities = [...s.bar]; }
  s.clears = { ...s.clears, [dungeon]: Math.max(1, s.clears[dungeon] || 0) }; // so Idle doesn't stop for you at the last boss
  const { r, lo } = idleRun(s, dungeon, settings);
  out.turns += r.turn || 0; out.kills += r.kills;
  if (!r.over) out.stuck.push(`floor ${r.floor + 1}: ${r.log.slice(-2).map(l => l.msg).join(' / ')}`); else if (r.hp > 0) { out.cleared++; out.lowest.push(lo); } else out.fell.push(r.floor + 1);
}
const mid = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : null, floors = D.dungeons[dungeon].floors.length;
Object.assign(out, { level: g.levelFor(G.save.totalXp), classes: G.save.active, health: G.stats.maxHp, floors, turns: Math.round(out.turns / N), kills: Math.round(out.kills / N) });
if (E.JSON) console.log(JSON.stringify(out));
else {
  console.log(`${out.file}: level ${out.level} ${out.classes.join(', ')}, ${out.health} Health, in ${D.dungeons[dungeon].name}`);
  console.log(`  cleared ${out.cleared} of ${N} (${Math.round(100 * out.cleared / N)}%)${out.lowest.length ? `, lowest Health on a clear ${Math.round(100 * mid(out.lowest))}%` : ''}${out.fell.length ? `, usually fell around floor ${mid(out.fell)} of ${floors}` : ''}, ${out.turns} turns and ${out.kills} kills a run`);
  for (const x of out.stuck.slice(0, 5)) console.log(`  got stuck on ${x}`);
}
