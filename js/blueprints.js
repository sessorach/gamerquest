// Field blueprints and the production overview, from Tobin's drafting table.
// A blueprint is a saved field layout. Using one, Tobin takes down whatever
// doesn't match (a full refund, contents to your supplies) and puts up the rest,
// all or nothing: if you're short, nothing changes and you're told what you lack.
// Saves keep s.blueprints: [{ name, items: [{ id, x, y, dir, hold, only, keep }] }].
import { D, an } from './data.js';
import { defOf, available, build, takeDown, costFor, whyNot, atMax, supplyName, aimed } from './buildings.js';

export const MAX_BLUEPRINTS = 3;
export const canDraft = s => !!s.upgrades?.includes('drafting') || !!globalThis.GQ_UNLOCK_ALL;
const built = s => s.buildings || [];
const copyOf = b => ({ id: b.id, x: b.x, y: b.y, ...(b.dir != null ? { dir: b.dir } : {}), ...(b.hold ? { hold: true } : {}), ...(b.only ? { only: b.only } : {}), ...(b.keep ? { keep: { ...b.keep } } : {}) });

export function saveBlueprint(s, slot, name) {
  if (!canDraft(s) || slot < 0 || slot >= MAX_BLUEPRINTS || !built(s).length) return false;
  (s.blueprints ||= [])[slot] = { name: (name || `Layout ${slot + 1}`).slice(0, 30), items: built(s).map(copyOf) };
  return true;
}
export const deleteBlueprint = (s, slot) => { if (s.blueprints?.[slot]) s.blueprints[slot] = null; };

const same = (b, it) => b.id === it.id && b.x === it.x && b.y === it.y;
// Plans the rebuild on a copy of the save. Returns { ok, save, kept, down, up, short, problems }.
export function planBlueprint(s, slot) {
  const bp = s.blueprints?.[slot];
  if (!bp) return { ok: false, problems: ['That blueprint is empty.'] };
  const c = structuredClone(s), open = new Set(available(c).map(([id]) => id));
  const items = bp.items.filter(it => defOf(it.id));
  const keep = new Set();
  for (const it of items) { const b = built(c).find(b => !keep.has(b) && same(b, it)); if (b) { keep.add(b); it._b = b; } }
  let down = 0;
  for (const b of built(c).filter(b => !keep.has(b))) { takeDown(c, b.uid); down++; }
  const short = {}, problems = []; let up = 0;
  for (const it of items) {
    if (it._b) { const b = it._b; if (aimed(b.id)) b.dir = it.dir ?? b.dir; b.hold = !!it.hold; if (it.only) b.only = it.only; else delete b.only; if (it.keep) b.keep = { ...it.keep }; else delete b.keep; delete it._b; continue; }
    const name = defOf(it.id).name;
    if (!open.has(it.id)) { problems.push(`You can't build ${an(name)} yet.`); continue; }
    if (atMax(c, it.id)) { problems.push(`You've already got as many ${name}s as you can have.`); continue; }
    const why = whyNot(c, it.x, it.y, null, it.id);
    if (why) { problems.push(`${name}: ${why}`); continue; }
    // Short of something? Note it and lend it, so the rest of the plan still adds up.
    for (const [k, n] of Object.entries(costFor(c, it.id))) {
      const have = k === 'gold' ? c.gold : c.supplies?.[k] || 0;
      if (have < n) { short[k] = (short[k] || 0) + n - have; if (k === 'gold') c.gold += n - have; else (c.supplies ||= {})[k] = n; }
    }
    if (!build(c, it.id, it.x, it.y, it.dir ?? 1)) { problems.push(`${name} won't go at ${it.x}, ${it.y}.`); continue; }
    const b = built(c).at(-1); if (it.hold) b.hold = true; if (it.only) b.only = it.only; if (it.keep) b.keep = { ...it.keep };
    up++;
  }
  return { ok: !problems.length && !Object.keys(short).length, save: c, kept: keep.size, down, up, short, problems };
}
export function useBlueprint(s, slot) {
  const p = planBlueprint(s, slot);
  if (p.ok) { for (const k of Object.keys(s)) if (!(k in p.save)) delete s[k]; Object.assign(s, p.save); }
  return p;
}
export const shortText = short => Object.entries(short).map(([k, n]) => `${n} ${k === 'gold' ? 'gold' : supplyName(k)}`).join(', ');

// ---- production ----
// Made and used per 10 floors, averaged over the floors on record (up to 30).
export function production(s) {
  const log = s.farm?.prod || [], n = log.length;
  const made = {}, used = {}; let gold = 0;
  for (const f of log) {
    for (const [k, v] of Object.entries(f.made || {})) made[k] = (made[k] || 0) + v;
    for (const [k, v] of Object.entries(f.used || {})) used[k] = (used[k] || 0) + v;
    gold += f.gold || 0;
  }
  const per = v => n ? Math.round(v * 100 / n) / 10 : 0;
  const keys = [...new Set([...Object.keys(made), ...Object.keys(used)])];
  const rows = keys.map(k => ({ k, made: per(made[k] || 0), used: per(used[k] || 0) })).sort((a, b) => (b.made + b.used) - (a.made + a.used));
  return { floors: n, rows, gold: per(gold) };
}
const total = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
// Workshops that can't work right now, and why.
export function stuck(s) {
  const out = [], cap = D.farm.factory?.outCap ?? 12;
  for (const b of built(s)) {
    const c = defOf(b.id)?.converts;
    if (!c) continue;
    const lack = Object.entries(c.in).filter(([k, n]) => (b.in?.[k] || 0) < n).map(([k]) => k);
    const outN = Object.values(c.out).reduce((a, n) => a + n, 0);
    if (total(b.out) + outN > cap) out.push({ b, why: b.hold ? 'full, and holding its output' : 'full: nothing is taking what it makes' });
    else if (lack.length) out.push({ b, why: `waiting for ${lack.map(k => supplyName(k)).join(' and ')}` });
  }
  return out;
}
