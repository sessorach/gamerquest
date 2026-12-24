// The Practical's pages: its tab in the Training hall, the card over the room, what you see when a lesson's over, and the marks on
// the floor for what everyone's about to do. HTML and drawing only; ui.js handles the clicks. The rules are in practical.js.
import { D } from './data.js';
import { G, leapSpot, affordable } from './game.js';
import { esc } from './html.js';
import { lessonsOf, lessonOf, lessonLevel, lessonOpen, passed, starsOf, lastAbility, canUndo, inLesson, goalMet } from './practical.js';

const P = () => D.practical, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const starRow = (s, cls) => { const n = starsOf(s, cls), all = lessonsOf(cls).length; return `<span class="stars" title="${n} of ${all} lessons passed" aria-label="${n} of ${all} lessons passed">${'★'.repeat(n)}<i>${'☆'.repeat(all - n)}</i></span>`; };
const names = (l, tags) => { const by = {}; for (const t of tags) { const n = l.who[t].name || D.monsters[P().foes[l.who[t].id].id].name; by[n] = [...l.room.join('')].filter(c => c === t).length; }
  return Object.entries(by).map(([n, k]) => k > 1 ? `both ${n}s`.replace('both', k > 2 ? `all ${k}` : 'both') : `the ${n}`).join(' and '); };
export function goalText(l) {
  const g = l.goal, out = [];
  if (g.beat) out.push(g.beat === 'all' ? 'beat everyone' : `beat ${names(l, g.beat)}`);
  if (g.keep) out.push(`leave ${names(l, g.keep)} standing`);
  if (g.rooted) out.push(`have ${g.rooted} enemies Rooted at once`);
  if (g.dazed) out.push(`have ${g.dazed} enemies Stunned at once`);
  if (g.burning) out.push(`have ${g.burning} enemies Burning at once`);
  if (g.allies) out.push(`have ${g.allies} on your side standing at once`);
  if (g.guard) out.push(`get to ${g.guard} Guard`);
  if (g.mana) out.push(`get to ${g.mana} mana`);
  if (g.hp) out.push(`have at least ${g.hp} Health`);
  if (g.tab) out.push('owe nothing on your tab');
  if (g.at) out.push('stand on the chalk cross');
  const s = out.length > 1 ? `${out.slice(0, -1).join(', ')} and ${out.at(-1)}` : out[0];
  return s[0].toUpperCase() + s.slice(1);
}

// ---- the tab ----

export function practicalHtml(s, cls, list) {
  const c = D.classes[cls], ls = lessonsOf(cls), a = lastAbility(cls), n = starsOf(s, cls), all = n === ls.length && ls.length > 0;
  const prize = !a ? `The ${esc(c.name)} already has everything there is to teach, so this one's for the certificate.` : s.qabilities.includes(a.id) && !all ? `You've already got ${a.name}, so what's left is for the certificate.`
    : all ? `All three passed${a ? `, and ${a.name} is yours` : ''}. The certificate's on your cottage wall.` : `Pass all three to learn ${a.name}, and there's a certificate in it.`;
  const card = (l, i) => { const open = lessonOpen(s, cls, i), done = passed(s, cls, i);
    return `<div class="quest ${done ? '' : open ? 'ready' : 'locked'}"><div class="row"><b class="grow">${i + 1}. ${esc(l.name)}</b>${done ? '<span class="good">Passed ★</span>' : ''}
      ${open ? `<button data-lesson="${esc(cls)}:${i}">${done ? 'Do it again' : 'Go in'}</button>` : `<span class="muted small">Opens at ${esc(c.name)} level ${lessonLevel(i)}</span>`}</div>
      <p class="small">${esc(goalText(l))}. You get ${plural(l.turns, 'turn')}.</p></div>`; };
  return `<div class="hcols two"><div><h3>The Practical</h3><div class="hlist">${list}</div></div>
    <div><h3><span class="dot" style="background:${esc(c.color)}"></span> ${esc(c.name)} ${starRow(s, cls)}</h3><p class="small">${esc(prize)}</p>${c.passiveText ? `<p class="small"><b>Passive:</b> ${esc(c.passiveText)}</p>` : ''}
      <div class="quests">${ls.map(card).join('')}</div>
      <p class="muted small">One small room each. You're lent the class, the level and the bar, so your own gear and talents don't matter in there, and there's no luck in it. Nothing to lose, and you can take a turn back. Not sure what a button does? Hold it, or hover over it with a mouse.</p></div></div>`;
}

// ---- in the room ----

export function lessonCard() {
  const r = G.run, L = r.arena, l = lessonOf(L.cls, L.n), left = L.limit - L.turns, nx = r.next;
  const say = L.turns === 0 && !canUndo() ? l.chalk : nx?.fall ? 'If you wait now, you fall.' : nx?.hurt > 0 ? `If you wait now, it costs you ${nx.hurt} Health.` : nx?.hits.length ? "If you wait now, they swing and it doesn't cost you anything." : 'If you wait now, nobody reaches you.';
  return `<div class="acttop"><b>${esc(goalText(l))}</b><span class="${left <= 1 ? 'bad' : 'gold'} small">${left > 0 ? `${plural(left, 'turn')} left` : 'last chance'}</span></div>
    <p class="small ${nx?.fall && L.turns ? 'bad' : ''}">${esc(say)}</p><p class="small">You hit for ${G.stats.dmg[0]}. <b style="color:#ff9a8a">Red</b> is Health, <b style="color:#ffd25a">yellow</b> is their hit.</p>`;
}
export const lessonButtons = () => `<button class="ab item" data-undo="1" ${canUndo() ? '' : 'disabled'}><kbd>Z</kbd><b>Undo</b></button><button class="ab item" data-restart="1"><kbd>R</kbd><b>Restart</b></button>`;

export function lessonOver(kind) {
  const L = G.run.arena, l = lessonOf(L.cls, L.n), e = L.end, c = D.classes[L.cls], next = L.n + 1, more = lessonOf(L.cls, next);
  const leave = '<button class="big" id="hallback">Back to the hall</button>';
  if (kind !== 'victory') return `<div class="card end"><h2>${kind === 'death' ? 'You fell' : 'Out of turns'}</h2>
    <div class="row"><button class="big" data-undo="1">Take back a turn</button><button class="big" data-restart="1">Start again</button>${leave}</div><div class="endbody">
    <p>${kind === 'death' ? `${esc(G.run.killer || 'Something')} got you. It's only chalk, so you're fine.` : `${esc(goalText(l))}: you had ${plural(l.turns, 'turn')} for it.`}</p>
    <p class="note"><b>On the slate:</b> "${esc(l.hint)}"</p></div></div>`;
  const s = G.save, on = more && lessonOpen(e.save || s, L.cls, next);
  return `<div class="card end"><h2>Passed</h2><div class="row">${on ? `<button class="big" data-lesson="${esc(L.cls)}:${next}">Next lesson</button>` : ''}${leave}</div><div class="endbody">
    <p>${esc(l.name)}, in ${plural(L.turns, 'turn')} of ${l.turns}. ${starRow(e.save || s, L.cls)}</p>
    ${e.ability ? `<p class="good">That's all three. You've learned ${esc(e.ability)}, and the certificate's on your cottage wall.</p>`
    : e.first && more && !on ? `<p class="muted">The next one opens at ${esc(c.name)} level ${lessonLevel(next)}.</p>`
    : e.first && !more && starsOf(e.save || s, L.cls) === lessonsOf(L.cls).length ? '<p class="good">That\'s all three. The certificate\'s on your cottage wall.</p>' : ''}</div></div>`;
}

// Where a jump like Disengage would put you, while it's ready.
export const landing = () => { const r = G.run, a = r && !r.over && G.stats.abilities.find(a => a.shape === 'leap' && G.save.bar.includes(a.id)); return a && !(r.cds[a.id] > 0) && affordable(a) ? leapSpot(a) : null; };
// Under everyone's feet: the chalk cross, where a jump lands, and where they'll go and who they'll hit if you wait.
export function chalk(ctx, r, ts, ox, oy) {
  const at = p => [(p.x + 0.5) * ts - ox, (p.y + 0.5) * ts - oy], g = r.arena.goal, line = Math.max(2, ts * 0.06);
  ctx.save(); ctx.lineCap = 'round';
  if (g) { const [x, y] = at(g), k = ts * 0.28; ctx.strokeStyle = '#f4efe0'; ctx.lineWidth = line * 1.4; ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke(); }
  const to = r.sim ? null : landing(); if (to) { const [x, y] = at(to); ctx.strokeStyle = '#5cc8c0'; ctx.lineWidth = line * 1.2; ctx.setLineDash([ts * 0.12, ts * 0.1]); ctx.beginPath(); ctx.arc(x, y, ts * 0.32, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
// And over their heads.
export function intents(ctx, r, ts, ox, oy) {
  const n = r.next; if (!n || r.over || r.sim) return;
  const see = p => r.vis[p.y * r.map.w + p.x], at = p => [(p.x + 0.5) * ts - ox, (p.y + 0.5) * ts - oy];
  const arrow = (from, to, color, dash) => {
    if (!see(from)) return;
    const [x0, y0] = at(from), [x1, y1] = at(to), d = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / d, uy = (y1 - y0) / d, a = ts * 0.34, h = ts * 0.15;
    const sx = x0 + ux * a, sy = y0 + uy * a, ex = x1 - ux * (dash ? ts * 0.12 : a), ey = y1 - uy * (dash ? ts * 0.12 : a);
    for (const [w, col] of [[Math.max(4, ts * 0.13), '#0b0908'], [Math.max(2, ts * 0.06), color]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash ? [ts * 0.14, ts * 0.14] : []); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(ex - ux * h - uy * h, ey - uy * h + ux * h); ctx.lineTo(ex, ey); ctx.lineTo(ex - ux * h + uy * h, ey - uy * h - ux * h); ctx.stroke();
    }
  };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // How much Health each one has, and how hard it hits.
  ctx.font = `bold ${Math.max(10, Math.round(ts * 0.24))}px system-ui, sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = Math.max(3, ts * 0.07); ctx.strokeStyle = '#0b0908';
  const num = (t, x, y, c, al) => { ctx.textAlign = al; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); };
  for (const m of r.monsters) if (see(m)) { const x = m.x * ts - ox, y = (m.y + 1) * ts - oy - ts * 0.05; num(m.hp, x + ts * 0.06, y, '#ff9a8a', 'left'); num(m.def.damage[0], x + ts * 0.94, y, '#ffd25a', 'right'); }
  for (const [a, b] of n.moves) arrow(a, b, '#f4efe0', true);
  for (const [a, b] of n.hits) arrow(a, b, '#ff7a5a', false);
  ctx.restore();
}
