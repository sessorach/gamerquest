// Save for the boss: Auto leaves your last potions alone until the bottom floor.
import { character } from '../../tools/walls.mjs';
import * as g from '../../js/game.js';
import { autoPotion } from '../../js/auto.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
const { s } = character('brawler', 'fen', 70, 1); G.save = s; G.stats = g.computeStats(s); G.onEnd = () => {}; g.startRun('fen');
const r = G.run, o = { potHp: '40', potMp: '50', potSave: '1', escapeAt: 'off' }, last = r.dungeon.floors.length - 1;
r.hp = 1; r.pack = { health: 2, mana: 0, escape: 0 }; ok('two left, one to save: it drinks one', autoPotion(o) === 'health');
r.pack.health = 1; ok('the last one stays in the bag', autoPotion(o) === null); ok('unless you\'re not saving any', autoPotion({ ...o, potSave: 'off' }) === 'health' && autoPotion({ ...o, potSave: undefined }) === 'health');
r.floor = last; ok('and the bottom floor is what it was for', autoPotion(o) === 'health'); r.floor = 0;
r.hp = G.stats.maxHp; r.mana = 0; const m = r.monsters[0]; m.x = r.p.x; m.y = r.p.y; r.pack = { health: 0, mana: 2, escape: 0 }; ok('the same for mana', autoPotion({ ...o, potSave: '2' }) === null && autoPotion(o) === 'mana');
r.hp = 1; r.pack = { health: 1, mana: 0, escape: 0 }; ok('an Escape Scroll still gets its potion first when you\'re not saving', autoPotion({ ...o, potSave: 'off', escapeAt: '25' }) === 'health');
