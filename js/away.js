// What a stretch of Idle on Repeat added up to, for whoever's just come back to the screen.
// markAway(s) when the first run sets out, tallyAway(a, run, kind) as each one ends, awayLines(s, a) for the summary.
import { D } from './data.js';
import { levelFor } from './game.js';
import { itemName, workshopState, heldBack } from './factory.js';
import { defOf } from './buildings.js';

export const markAway = s => ({ gold: s.gold, xp: s.totalXp, sup: { ...s.supplies }, runs: 0, clears: 0, falls: 0, items: 0, where: {} });
export function tallyAway(a, r, kind) {
  a.runs++; a.where[r.dungeon.name] = (a.where[r.dungeon.name] || 0) + 1;
  if (kind === 'victory') a.clears++;
  if (kind === 'death') a.falls++;
  a.items += (kind === 'death' ? r.kept : r.bag).length + (r.delve?.sent.length || 0);
  if (r.deep) a.deep = Math.max(a.deep || 0, r.deep.floor);
}
const num = n => n.toLocaleString('en'), and = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
// Workshops that aren't getting anything done, and why.
// (With busy, only the ones that need something from you, not the ones your Handcart is saving for.)
export function stuckShops(s, busy = false) {
  const by = {};
  for (const b of s.buildings || []) {
    if (!defOf(b.id)?.converts) continue;
    const w = workshopState(s, b), held = w.state === 'short' && heldBack(s, b), why = w.state === 'full' ? 'full' : held ? (busy ? null : held) : w.state === 'short' ? `out of ${and(Object.keys(w.need).map(k => itemName(k, 2)))}` : null;
    if (why) { const t = `${defOf(b.id).name} (${why})`; by[t] = (by[t] || 0) + 1; }
  }
  return Object.entries(by).map(([t, n]) => (n > 1 ? `${n} × ${t}` : t));
}
// { title, lines }: how it went, what you got, what your workshops used, and what's stopped.
export function awayLines(s, a) {
  const names = Object.keys(a.where), was = levelFor(a.xp), now = levelFor(s.totalXp), gold = s.gold - a.gold, up = [], down = [];
  for (const k of Object.keys(D.buildings.supplies)) { const n = (s.supplies?.[k] || 0) - (a.sup[k] || 0); if (n) (n > 0 ? up : down).push([k, Math.abs(n)]); }
  const list = l => l.sort((x, y) => y[1] - x[1]).map(([k, n]) => `${num(n)} ${itemName(k, n)}`).join(', '), stuck = stuckShops(s);
  return { title: `${a.runs} runs${names.length === 1 ? ` of ${names[0]}` : ''}`, lines: [
    `${a.deep ? `Got as deep as floor ${a.deep}` : `${a.clears} cleared${a.falls ? `, fell ${a.falls === 1 ? 'once' : `${a.falls} times`}` : ''}`}. ${gold >= 0 ? `${num(gold)} gold` : `${num(-gold)} gold spent`}, ${num(s.totalXp - a.xp)} XP${now > was ? ` (level ${was} to ${now})` : ''}${a.items ? ` and ${num(a.items)} item${a.items === 1 ? '' : 's'}` : ''}.`,
    up.length ? `Gained ${list(up)}.` : '', down.length ? `Used ${list(down)}.` : '', stuck.length ? `Workshops that ran dry or filled up: ${stuck.join(', ')}.` : ''].filter(Boolean) };
}
