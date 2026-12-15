// The notice board: townsfolk pin things up between your trips home, and as
// mayor you moderate. Notices come down by themselves; spam and rants cost
// goodwill each trip they stay up; quarrels grow a line each trip you leave
// them, then boil over. Saves keep s.board: { posts: [{ id, q, stage, since }], done }.
import { D } from './data.js';

const B = () => D.board;
const folk = () => Object.keys(D.mayor.folk);
export const boardOpen = s => !!s?.mayor;
const postDef = p => p.q ? B().quarrels.find(x => x.id === p.id) : B().posts.find(x => x.id === p.id);
export { postDef };
export const nameOf = id => D.mayor.folk[id]?.name || id;
export const postsOf = s => (s.board?.posts || []).filter(postDef);

function shift(s, changes) {
  const my = s.mayor; if (!my) return;
  my.opinion ||= {};
  for (const [who, n] of Object.entries(changes || {}))
    for (const id of who === 'all' ? folk() : [who]) if (D.mayor.folk[id]) my.opinion[id] = Math.max(-100, Math.min(100, (my.opinion[id] || 0) + n));
}

// Each trip home: idle costs, quarrels grow, notices fade, and maybe something new goes up.
export function boardTrip(s, rnd = Math.random) {
  if (!boardOpen(s)) return [];
  const b = (s.board ||= { posts: [], done: 0 }), t = s.trips || 0, lines = [];
  for (const p of [...postsOf(s)]) {
    const d = postDef(p);
    if (p.q) {
      p.stage = (p.stage || 0) + 1;
      if (p.stage >= d.stages.length) { shift(s, d.fallout); b.posts.splice(b.posts.indexOf(p), 1);
        lines.push(`On the notice board, ${nameOf(d.a)} and ${nameOf(d.b)}'s row boiled over. Neither thinks much of you for letting it.`); }
      continue;
    }
    shift(s, d.idle);
    if (t - p.since >= d.lasts) b.posts.splice(b.posts.indexOf(p), 1);
  }
  if (b.posts.length < B().max && rnd() < B().chance) {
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
  const bad = postsOf(s).filter(p => p.q || postDef(p).idle).length;
  if (bad && !lines.length) lines.push(`${bad} thing${bad === 1 ? '' : 's'} on the notice board could do with your attention.`);
  return lines;
}

export const canAfford = (s, c) => !c.cost || Object.entries(c.cost).every(([k, n]) => k === 'gold' ? s.gold >= n : (s.supplies?.[k] || 0) >= n);
// Act on a post: a choice from its list. Leaving a post up keeps it there.
export function moderate(s, i, ci) {
  const p = postsOf(s)[i], d = p && postDef(p), c = d?.choices[ci];
  if (!c || !canAfford(s, c)) return null;
  for (const [k, n] of Object.entries(c.cost || {})) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
  shift(s, c.opinion);
  const leave = !p.q && ci === 0 && !Object.keys(c.opinion || {}).length;
  if (!leave) { s.board.posts.splice(s.board.posts.indexOf(p), 1); s.board.done = (s.board.done || 0) + 1; }
  else p.left = true;
  return { ...c, leave };
}
