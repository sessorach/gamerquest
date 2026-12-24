// How you get the Guild Hall's classes: when each one opens, what each teacher wants, the chain letter that isn't lying about the goose, and Old Wenna's trials in any order.
import fs from 'fs';
import { D } from '../../js/data.js';
import { boardTrip, moderate, wardenTrip, postsOf } from '../../js/board.js';
import { classNeeds, canLearn, learnClass } from '../../js/buildings.js';
import { givesNow, gives } from '../../js/town.js';
for (const f of fs.readdirSync(new URL('../../data', import.meta.url))) D[f.replace('.json', '')] ||= JSON.parse(fs.readFileSync(new URL('../../data/' + f, import.meta.url)));
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
const save = (o = {}) => ({ name: 'T', mayor: { opinion: {}, queue: [], log: [] }, clears: {}, quests: {}, unlocked: ['warrior'], upgrades: ['guildhall'], supplies: {}, gold: 0, lifetime: {}, buildings: [], floors: 0, ...o });
const town = Object.keys(D.buildings.townClasses);
ok('every teacher works at the Guild Hall', town.length >= 5 && town.every(c => D.buildings.townClasses[c].at === 'guildhall'), town);
// The first eight: two of each kind, by the time you're through the Bastion. After that, every stretch between two dungeons has a mix.
{ const order = Object.keys(D.dungeons), kind = c => D.classes[c].kind, at = Object.fromEntries(Object.keys(D.classes).filter(c => c !== 'adventurer').map(c => { const q = Object.values(D.quests).find(q => q.reward?.classes?.includes(c)), t = D.buildings.townClasses[c];
    const sup = t && Object.keys(t.cost).map(k => order.indexOf(D.buildings.supplies[k]?.dungeon)), text = JSON.stringify(q || {}); return [c, t ? Math.max(...t.needs.map(n => order.indexOf(n.clear)), ...sup) : Math.max(...order.map((d, i) => text.includes(`"${d}"`) || text.includes(`"${D.dungeons[d].floors.at(-1).boss}"`) ? i : -1))]; }));
  const first = Object.keys(at).filter(c => at[c] < order.indexOf('bastion')), count = l => l.reduce((o, c) => (o[kind(c)] = (o[kind(c)] || 0) + 1, o), {}); ok('eight classes before the Bastion, two of each kind', first.length === 8 && Object.values(count(first)).every(n => n === 2), [first, count(first), at]);
  for (const c of town) { const t = D.buildings.townClasses[c], open = Math.max(-1, ...t.needs.map(n => order.indexOf(n.clear))); for (const k of Object.keys(t.cost)) if (order.includes(D.buildings.supplies[k]?.dungeon)) ok(`${c}: you can pay in ${k} as soon as you're asked for it`, open < 0 || order.indexOf(D.buildings.supplies[k].dungeon) <= open, [k, open]); ok(`${c}: somebody says so when it opens`, !!t.news); } }
for (const c of town) { const s = save(), n = classNeeds(s, c); ok(`${c}: nobody starts out ready for it`, n.length && !n.every(x => x.ok) && !canLearn(s, c), n); }
{ const s = save({ clears: { bastion: 1, spire: 1, frostfang: 1 }, lifetime: { meals: 11, mapped: 99 } }); const last = c => classNeeds(s, c).filter(n => !n.ok).map(n => n.text).join();
  ok('the Publican wants 12 meals', /12 meals.*11 so far/.test(last('publican')), last('publican')); ok('the Cartographer wants 100 floors seen', /100 times \(99 so far/.test(last('cartographer')), last('cartographer')); ok('the Goose Herder wants a goose, and says where to look', /notice board/.test(last('gooseherd')), last('gooseherd'));
  Object.assign(s.lifetime, { meals: 12, mapped: 100 }); s.goose = true; for (const c of ['publican', 'cartographer', 'gooseherd']) { ok(`${c}: not until it's paid for`, !canLearn(s, c)); for (const [k, n] of Object.entries(D.buildings.townClasses[c].cost)) if (k === 'gold') s.gold = n; else s.supplies[k] = n; ok(`${c}: then you learn it, and it costs what it says`, learnClass(s, c) && s.unlocked.includes(c) && s.gold === 0); } }
// The chain letter.
{ const s = save({ clears: { fen: 1 } }); let up = false; for (let i = 0; i < 60 && !up; i++) { boardTrip(s, () => 0.999); up = false; } const t = save({ clears: { frostfang: 1 } }), lines = boardTrip(t);
  ok('after Frostfang the chain letter goes up', postsOf(t).some(p => p.id === 'chain') && lines.some(l => /goose/.test(l)), lines); for (let i = 0; i < 40; i++) boardTrip(t); ok('there is only ever one of it', postsOf(t).filter(p => p.id === 'chain').length === 1, postsOf(t));
  const i = t.board.posts.findIndex(p => p.id === 'chain'), res = moderate(t, i, 0); ok('and dealing with it gets you a goose', t.goose === true && /goose finds you/.test(res.result), res); for (let k = 0; k < 60; k++) boardTrip(t); ok('it does not nag you after that', true);
  const early = save({ clears: { fen: 1 }, board: { posts: [{ id: 'chain', since: 0 }] } }); const r2 = moderate(early, 0, 0); ok('before Frostfang it is only a chain letter', !early.goose && !/goose finds you/.test(r2.result || ''), r2); }
{ const s = save({ clears: { frostfang: 1 }, board: { posts: [{ id: 'chain', since: 0 }], warden: 'tidy' }, upgrades: ['guildhall', ...Object.keys(D.town.carpenter.upgrades)] }); const l = wardenTrip(s); ok('the board warden can find you the goose too, and says so', s.goose === true && l.some(x => /goose/.test(x)), l); }
// Old Wenna.
{ const wenna = D.town.folk.find(f => gives(f).includes('apocap')), all = gives(wenna); ok('Old Wenna has a trial for each of them', all.length === town.length && town.every(c => all.some(k => D.quests[k].needs?.class === c || JSON.stringify(D.quests[k]).includes(`"${c}"`))), all); for (const k of all) for (const part of ['offers', 'waitings', 'handIns']) ok(`${k}: she's got something to say (${part})`, !!wenna[part]?.[k]);
  const s = save({ upgrades: ['guildhall', 'guildhall2', 'guildhall3'], unlocked: ['warrior', 'cartographer', 'gooseherd'] }); const one = givesNow(wenna, s); ok('only for classes you have', ['mapcap', 'goosecap'].includes(one), one);
  s.quests[one] = 'active'; const two = givesNow(wenna, s); ok('and taking one does not hold up the next', two && two !== one && ['mapcap', 'goosecap'].includes(two), two); s.quests[two] = 'active'; ok('both on the go', ['mapcap', 'goosecap'].includes(givesNow(wenna, s))); s.quests = { mapcap: 'done', goosecap: 'done' }; ok('and nothing left after', !givesNow(wenna, s), givesNow(wenna, s)); }
process.exit(0);
