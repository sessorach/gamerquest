// What did the work: everything that deals damage, heals, makes mana or takes a hit gets counted once, under the right name.
import { BUILDS, character } from '../../tools/walls.mjs';
import { idleRun } from '../../tools/idlerun.mjs';
import * as g from '../../js/game.js';
import { D } from '../../js/data.js';
import { tally, alsoUsed, idleOnBar, tallyLines, tallyTable } from '../../js/tally.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const known = new Set(['attack', 'You', 'Guard', ...Object.values(D.classes).flatMap(c => c.abilities.map(a => a.id))]);
for (const [b, dungeon] of [['brawler', 'fen'], ['blaster', 'cinderdeep'], ['nightblade', 'spire'], ['summoner', 'deepvault'], ['scholar', 'deepvault'], ['archer', 'bastion'], ['shield', 'grove']]) {
  const { s } = character(b, dungeon, D.dungeons[dungeon].levels[1], 1); s.potions = { health: 3, mana: 2 }; idleRun(s, dungeon); const did = s.lastRun?.did, rows = tally(did);
  ok(`${b}: every row's there and adds up`, ['damage', 'healing', 'mana', 'stopped', 'hurt'].every(k => rows.some(r => r.id === k)) && rows.every(r => r.list.length && (['extra', 'kept'].includes(r.id) || Math.abs(r.list.reduce((t, x) => t + x.pct, 0) - 100) <= 6)), JSON.stringify(rows.map(r => [r.id, r.list.reduce((t, x) => t + x.pct, 0)])));
  const odd = [...new Set(Object.entries(did).filter(([k]) => k !== 'uses').flatMap(([, o]) => Object.keys(o)))].filter(k => !known.has(k) && !/^[A-Z]/.test(k)); ok(`${b}: names a person can read`, !odd.length, odd.join());
  ok(`${b}: the mystery pile is small`, (did.damage['Talents and gear'] || 0) < sum(did.damage) * 0.05 && (did.healing['Talents and gear'] || 0) < sum(did.healing) * 0.05 && (did.mana['Talents and gear'] || 0) < sum(did.mana) * 0.05, JSON.stringify([did.damage['Talents and gear'], did.healing['Talents and gear'], did.mana['Talents and gear']]));
  ok(`${b}: it's saved with the run it came from`, s.lastRun.id === dungeon && s.lastRun.floor >= 1 && s.lastRun.bar.length === 5); ok(`${b}: no NaN`, !/NaN|undefined/.test(tallyLines(did, s.bar) + tallyTable(did, s.bar)));
}
// Damage counted is Health lost: no credit for overkill.
{ const { s } = character('brawler', 'warren', 20, 0); G.save = s; G.stats = g.computeStats(s); G.onEnd = () => {}; g.startRun('warren'); const r = G.run, m = r.monsters.find(m => !m.def.boss); r.did = {}; const hp = m.hp; r.using = 'cleave'; g.hurt(m, 9999); ok('no credit for overkill', r.did.damage.cleave === hp, JSON.stringify(r.did)); r.using = null;
  r.hp = 1; r.curse = null; g.heal(5, true, 'mend'); ok('a heal counts what it healed', r.did.healing.mend === 5); r.hp = G.stats.maxHp; const was = sum(r.did.healing); g.heal(5, false, 'mend'); ok('and nothing when you were full', sum(r.did.healing) === was); }
ok('or with too little to show', JSON.stringify(alsoUsed({ uses: { execute: 8, cleave: 3 }, damage: { cleave: 9000, execute: 9 } }, ['execute', 'cleave'])) === '[["Execute",8]]', alsoUsed({ uses: { execute: 8, cleave: 3 }, damage: { cleave: 9000, execute: 9 } }, ['execute', 'cleave']));
ok('what got used without a number to show for it', JSON.stringify(alsoUsed({ uses: { shortcut: 12, cleave: 3, muck: 1 }, damage: { cleave: 9 } }, ['shortcut', 'cleave', 'muck', 'mend', null])) === '[["Shortcut",12],["Muck",1]]'); ok('and how many times', /Also used<\/b> Shortcut 12 times, Muck once/.test(tallyLines({ uses: { shortcut: 12, muck: 1 }, damage: { attack: 9 } }, ['shortcut', 'muck'])));
ok('what never got used', idleOnBar({ uses: { mend: 2 } }, ['mend', 'cleave', null]).join() === 'Cleave'); ok('nothing to say about a run where nothing happened', tallyLines({}, []) === '' && tally(undefined).length === 0);

// Why something on the bar never got used: Auto counts what kept it from each one, and the usual reason goes after the name.
{ const did = { uses: { payback: 3 }, damage: { payback: 5 }, missed: { mend: { off: 9 }, missile: { mana: 7, 'after payback': 2 }, breath: { cond: 4 }, warcry: { 'after payback': 6 } } }, l = idleOnBar(did, ['payback', 'mend', 'missile', 'breath', 'warcry']).join('; ');
  ok('says why each one never got used', l === "Mend (it's not on your Auto list); Magic Missile (not enough mana); Catch Breath (waiting on the conditions you set); War Cry (Payback always goes first)", l); }
{ const l = idleOnBar({ missed: { mend: { cond: 429, mana: 12 } } }, ['mend']).join(); ok('waiting on Health is only the answer if nothing else stopped it', l === 'Mend (not enough mana)', l); }
{ const { s } = character('shield', 'fen', 72, 1); s.autoSeen = [...s.bar]; s.autoAbilities = [...s.bar]; s.autoConds = { mend: { hp: 1 } }; idleRun(s, 'fen'); const m = s.lastRun.did.missed?.mend || {}; ok("and no mana doesn't count while it's waiting", m.cond > 0 && !m.mana, JSON.stringify(m)); }
{ const { s } = character('archer', 'fen', 70, 1); s.autoSeen = [...s.bar]; s.autoAbilities = s.bar.filter(x => x !== 'mend'); idleRun(s, 'fen'); const l = idleOnBar(s.lastRun.did, s.bar).join(); ok('and Auto counts it as it goes', /Mend \(it's not on your Auto list\)/.test(l), l); }
// Uniques get their own names on the card, so you can tell which one's doing the work. Two with the same power share it out by how much each gives.
{ const { makeUnique } = await import('../../js/gear.js'), { s } = character('shield', 'fen', 72, 1), at = 70;
  Object.assign(s.equip, { offhand: makeUnique('porcupine', at), chest: makeUnique('hedgehog', at), amulet: makeUnique('shepherdbell', at), weapon: makeUnique('cinderlash', at) }); idleRun(s, 'fen'); const did = s.lastRun.did, d = did.damage, th = k => s.lastRun.did.damage[D.gear.uniques[k].name] || 0;
  ok('thorns from two uniques, both named', th('porcupine') > 0 && th('hedgehog') > 0, JSON.stringify(d)); const w = x => makeUnique(x, at).stats.thornsHit; ok('split by what each gives', Math.abs(th('porcupine') / th('hedgehog') - w('porcupine') / w('hedgehog')) < 0.01, `${th('porcupine')} ${th('hedgehog')}`);
  ok("a burst is Cinderlash's, and a heal is the Bell's", th('cinderlash') > 0 && (did.healing["Shepherd's Bell"] || 0) > 0, JSON.stringify(did.healing)); ok("nothing's just Gear", !d.Gear && !did.healing.Gear, JSON.stringify([d.Gear, did.healing.Gear])); }
// A staff's mana is the staff's.
{ const { makeUnique } = await import('../../js/gear.js'), { s } = character('scholar', 'fen', 72, 1); s.equip.weapon = makeUnique('urselrod', 70); idleRun(s, 'fen'); ok('and so is its mana', (s.lastRun.did.mana["Saint Ursel's Rod"] || 0) > 0, JSON.stringify(s.lastRun.did.mana)); }
