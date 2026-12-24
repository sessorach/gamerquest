// What did the work on a run, read out from r.did (js/game.js keeps the count): the damage, the healing, the mana, and who took the hits.
// On the end card, and in the Training hall for your last run, where you can do something about it.
import { D } from './data.js';

// extra: how much of the damage came from hitting harder, and what for. kept: what would have hit something, if it hadn't been softened.
const ROWS = [['damage', 'Damage'], ['extra', 'Harder hits from'], ['healing', 'Healing'], ['mana', 'Mana'], ['stopped', 'Hits taken by'], ['kept', 'Softer hits from'], ['hurt', 'Hurt most by']];
const abilityName = id => { for (const c of Object.values(D.classes)) { const a = c.abilities.find(a => a.id === id); if (a) return a.name; } return null; };
const nameOf = (id, kind) => id === 'attack' ? 'Your weapon' : id === 'You' ? (kind === 'stopped' ? 'you' : 'You') : abilityName(id) || id;

// [{ id, label, total, list: [{ name, n, pct }] }], most first. Anything under 1% is left out.
// The two help rows are a share of all the damage: what you did, and what was coming at you.
export function tally(did) {
  const sum = k => Object.values(did?.[k] || {}).reduce((t, n) => t + Math.max(0, n), 0);
  return ROWS.map(([id, label]) => {
    const all = Object.entries(did?.[id] || {}).filter(([, n]) => n > 0), total = Math.round(sum(id)), of = id === 'extra' ? sum('damage') : id === 'kept' ? sum('kept') + sum('stopped') : total;
    return { id, label, total, list: all.map(([k, n]) => ({ name: nameOf(k, id), n: Math.round(n), pct: Math.round(100 * n / of) })).filter(x => x.pct >= 1).sort((a, b) => b.n - a.n) };
  }).filter(r => r.list.length > 0);
}
// What was on your bar and never got used.
// Auto counts what kept it from each one (noteMissed in auto.js), and the usual reason goes after the name. A heal that waits for
// low Health is waiting most of the time, so that's only the answer if nothing else stopped it on the turns it was wanted.
export const idleOnBar = (did, bar) => (bar || []).filter(id => id && !did?.uses?.[id]).map(id => { const n = abilityName(id), w = n && whyNot(did?.missed?.[id]); return w ? `${n} (${w})` : n; }).filter(Boolean);
function whyNot(m) {
  const waits = k => (k === 'cond') + 2 * (k === 'fine'), w = Object.entries(m || {}).sort((a, b) => waits(a[0]) - waits(b[0]) || b[1] - a[1])[0]?.[0]; if (!w) return '';
  return { hand: 'Auto leaves it to you', off: "it's not on your Auto list", mana: 'not enough mana', cond: 'waiting on the conditions you set', fine: "you were never hurt enough to need it" }[w] || `${abilityName(w.slice(6))} always goes first`;
}

// What got used and has nothing to show for it in the numbers: a Shortcut, some muck, a scarecrow. [['Shortcut', 12], ...]
export const alsoUsed = (did, bar) => { const shown = new Set(ROWS.flatMap(([k]) => Object.entries(did?.[k] || {}).filter(([, n]) => n > 0).map(([id]) => id)));
  return (bar || []).filter(id => id && did?.uses?.[id] > 0 && !shown.has(id) && abilityName(id)).map(id => [abilityName(id), did.uses[id]]); };
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n.toLocaleString('en')} times`;

// Counts that aren't a share of anything: turns the Clockmaker had to itself, and what the Gambler didn't pay for.
const own = did => [['free', 'Turns nobody else got'], ['house', 'Abilities on the house']].filter(([k]) => did?.[k] > 0).map(([k, l]) => [l, did[k].toLocaleString('en')]);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Short, for the end card: 'Damage: Holy Strike 54%, Fireball 31%, Wolf 4%'. At most 'most' names on a line.
export function tallyLines(did, bar, most = 5) {
  const rows = tally(did), idle = idleOnBar(did, bar), also = alsoUsed(did, bar); if (!rows.length) return '';
  return `<div class="tally"><h3>What did the work</h3>${rows.map(r => `<p><b>${r.label}</b> ${r.list.slice(0, r.id === 'hurt' ? 3 : most).map(x => `${esc(x.name)} ${x.pct}%`).join(', ')}</p>`).join('')}${also.length ? `<p><b>Also used</b> ${also.map(([n, k]) => `${esc(n)} ${times(k)}`).join(', ')}</p>` : ''}${own(did).map(([l, n]) => `<p><b>${l}</b> ${n}</p>`).join('')}${idle.length ? `<p><b>Never used</b> ${esc(idle.join(', '))}</p>` : ''}</div>`;
}
// With bars and numbers, for the Training hall.
export function tallyTable(did, bar) {
  const idle = idleOnBar(did, bar), also = alsoUsed(did, bar);
  return `<div class="tallies">${tally(did).map(r => `<div class="tallybox"><h4>${r.label} <span class="muted">${r.total.toLocaleString('en')}</span></h4>${r.list.map(x => `<div class="tl"><i style="width:${x.pct}%"></i><span>${esc(x.name[0].toUpperCase() + x.name.slice(1))}</span><span class="muted">${x.n.toLocaleString('en')} · ${x.pct}%</span></div>`).join('')}</div>`).join('')}</div>${also.length ? `<p class="small">Also used: ${also.map(([n, k]) => `${esc(n)} ${times(k)}`).join(', ')}.</p>` : ''}${own(did).map(([l, n]) => `<p class="small">${l}: ${n}.</p>`).join('')}${idle.length ? `<p class="small">Never used: ${esc(idle.join(', '))}.</p>` : ''}`;
}
