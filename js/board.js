// The notice board: townsfolk pin things up between your trips home, and as
// mayor you moderate. Like town business, it waits: nothing costs goodwill
// while you're away. Notices come down by themselves; junk, grumbles and rows
// stay until you deal with them, and the choice is where the trade-off is. Saves keep s.board: { posts: [{ id, q, stage, since }], done }.
import { D } from './data.js';
import { nudge, targetOf } from './mayor.js';

const B = () => D.board;
const folk = () => Object.keys(D.mayor.folk);
export const boardOpen = s => !!s?.mayor;
const postDef = p => p.q ? B().quarrels.find(x => x.id === p.id) : B().posts.find(x => x.id === p.id);
export { postDef };
export const nameOf = id => D.mayor.folk[id]?.name || id;
export const postsOf = s => (s.board?.posts || []).filter(postDef);

const shift = nudge;

// Each trip home: idle costs, quarrels grow, notices fade, and maybe something new goes up.
export function boardTrip(s, rnd = Math.random) {
  if (!boardOpen(s)) return [];
  const b = (s.board ||= { posts: [], done: 0 }), t = s.trips || 0, lines = [];
  // Nothing here costs you anything while you're away: rows say more, notices fade, the rest waits.
  for (const p of [...postsOf(s)]) {
    const d = postDef(p);
    if (p.q) { p.stage = Math.min((p.stage || 0) + 1, d.stages.length - 1); continue; }
    if (d.kind === 'notice' && t - p.since >= d.lasts) b.posts.splice(b.posts.indexOf(p), 1);
  }
  // Once you've been through Frostfang, the chain letter goes up and stays up until it's dealt with. It wasn't lying about the goose.
  const due = !s.goose && s.clears?.frostfang > 0;
  if (due && !b.posts.some(p => p.id === 'chain')) { b.posts.push({ id: 'chain', since: t }); b.last = 'chain'; lines.push(`${nameOf(postDef({ id: 'chain' }).by)} pinned something about a goose on the notice board.`); }
  else if (b.posts.length < B().max && rnd() < B().chance) {
    const up = new Set(b.posts.map(p => p.id));
    const quarrel = rnd() < B().quarrelChance;
    const pool = (quarrel ? B().quarrels : B().posts).filter(x => !up.has(x.id) && x.id !== b.last);
    if (pool.length) {
      const x = pool[Math.floor(rnd() * pool.length)];
      b.posts.push({ id: x.id, ...(quarrel ? { q: true, stage: 0 } : {}), since: t });
      b.last = x.id;
      lines.push(quarrel ? `A row has started on the notice board: ${nameOf(x.a)} against ${nameOf(x.b)}.` : `${nameOf(x.by)} pinned something new on the notice board.`);
    }
  }
  lines.push(...wardenTrip(s));
  const n = postsOf(s).filter(p => p.q || postDef(p).kind !== 'notice').length;
  if (n && !lines.length) lines.push(`${n} thing${n === 1 ? '' : 's'} waiting on the notice board.`);
  return lines;
}

const gooseLine = s => `That night, a goose finds you. ${s.upgrades?.includes('guildhall') ? "It's in the Guild Hall now, and it won't leave." : "It's sitting where a Guild Hall would go, looking at Tobin."}`;
export const canAfford = (s, c) => !c.cost || Object.entries(c.cost).every(([k, n]) => k === 'gold' ? s.gold >= n : (s.supplies?.[k] || 0) >= n);
// Act on a post: a choice from its list. Leaving a post up keeps it there.
export function moderate(s, i, ci) {
  const p = postsOf(s)[i], d = p && postDef(p), c = d?.choices[ci];
  if (!c || !canAfford(s, c)) return null;
  for (const [k, n] of Object.entries(c.cost || {})) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
  shift(s, c.opinion);
  const goose = p.id === 'chain' && !s.goose && s.clears?.frostfang > 0;
  if (goose) s.goose = true;
  const leave = !goose && !p.q && ci === 0 && !Object.keys(c.opinion || {}).length;
  if (!leave) { s.board.posts.splice(s.board.posts.indexOf(p), 1); s.board.done = (s.board.done || 0) + 1; }
  else p.left = true;
  return { ...c, leave, ...(goose ? { result: `${c.result} ${gooseLine(s)}` } : {}) };
}

// The board warden: deals with what's waiting, on its setting.
// tidy: junk and grumbles come down, rows get told off. friends: like tidy, but it
// backs a friend in a row and never takes down a friend's post. Notices are left be.
export const WARDEN_MODES = ['off', 'tidy', 'friends'];
const friend = (s, id) => targetOf(s, id) !== 'none';
const downIdx = d => d.choices.findIndex(c => c.label === 'Take it down');
export function wardenPick(s, p, mode) {
  const d = postDef(p);
  if (p.q) {
    if (mode === 'friends' && friend(s, d.a) !== friend(s, d.b)) return friend(s, d.a) ? 0 : 1;
    return d.choices.findIndex(c => !c.cost && c.opinion?.all); // never spends your gold
  }
  if (d.kind === 'notice') return -1;
  if (mode === 'friends' && friend(s, d.by)) return -1;
  return downIdx(d);
}
export function wardenTrip(s) {
  const on = (s.upgrades || []).includes('choreboard') && s.chores?.choreboard !== false, mode = s.warden || 'tidy';
  if (!on || mode === 'off' || !boardOpen(s)) return [];
  let n = 0; const had = s.goose;
  for (let i = postsOf(s).length - 1; i >= 0; i--) {
    const ci = wardenPick(s, postsOf(s)[i], mode);
    if (ci >= 0 && moderate(s, i, ci)) n++;
  }
  return n ? [`The board warden dealt with ${n} thing${n === 1 ? '' : 's'} on the notice board.${s.goose && !had ? ` ${gooseLine(s)}` : ''}`] : [];
}
