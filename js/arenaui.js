// The Showground's pages: the posters by the west road, the card over the ring, and what you see when an act's over.
// HTML only; ui.js puts it on the page and handles the clicks. The rules are in arena.js, the words in data/arena.json.
import { D } from './data.js';
import { G, levelFor } from './game.js';
import { esc } from './html.js';
import { iconURL } from './render.js';
import { supplyOf, supplyName } from './buildings.js';
import { isShort, shortIds } from './short.js';
import { actIds, actDef, actOpen, actLevel, tallLevel, tallOpen, winsOf, triesOf, purseOf, payFor, hasAct, actState } from './arena.js';

// Whose face goes on the poster: the boss, or for a short version whatever the dungeon has most of.
const faceOf = id => { const a = actDef(id), sp = a.boss ? null : D.dungeons[a.dungeon].floors.at(-2).spawn; return a.boss || Object.keys(sp).sort((p, q) => sp[q] - sp[p])[0]; };
const bossOf = id => D.monsters[faceOf(id)];
const thing = (id, n) => { const k = supplyOf(actDef(id).dungeon); return `<b style="color:${esc(D.buildings.supplies[k].color)}">${n} ${esc(supplyName(k, n))}</b>`; };
const payText = (id, pay) => `${thing(id, pay.supply)} and <b class="gold">${pay.gold}</b> gold`;
const ago = (id, L) => { const n = L - actLevel(id); return n < 0 ? `<span class="bad">${-n} level${n === -1 ? '' : 's'} above you</span>` : n < 8 ? 'about your level' : '<span class="good">well under you</span>'; };

// The act to have open when you walk up: the last one you looked at, or the newest one you haven't won.
export function firstAct(s) {
  return newest(s, actIds().filter(hasAct));
}
export const firstShort = s => newest(s, shortIds());
function newest(s, ids) {
  const open = ids.filter(id => actOpen(s, id));
  return open.filter(id => !winsOf(s, id)).at(-1) || open.at(-1);
}

// The posters come first and the buttons sit right under the picked act's name, so nothing you can press moves when you pick another.
export function showgroundHtml(s, id, short = false) {
  const tabs = [['acts', 'Acts'], ['short', 'Short versions']];
  return `<div class="chips tabs">${tabs.map(([k, n]) => `<button class="chip ${(k === 'short') === short ? 'on' : ''}" data-showtab="${k}">${n}</button>`).join('')}</div>
    <div class="posters">${(short ? shortIds() : actIds()).map(k => poster(s, k, k === id)).join('')}</div>${detail(s, id)}
    <p class="muted small">You ${short ? 'play these' : 'fight every act'} by hand: no Auto, no potions, no scrolls. You start with full Health and mana, and losing costs nothing. A purse fills back up over the next ${D.arena.purse.floors} floors you clear in any dungeon.</p>`;
}
function poster(s, id, on) {
  const m = bossOf(id), open = actOpen(s, id), n = winsOf(s, id), full = purseOf(s, id);
  const under = !open ? `Clear ${esc(D.dungeons[actDef(id).dungeon].name)}` : !n ? '<span class="good">New</span>' : full >= 1 ? '<span class="gold">Full purse</span>' : `Purse ${Math.round(100 * full)}%`;
  return `<button class="poster ${on ? 'on' : ''} ${open ? '' : 'shut'}" data-poster="${esc(id)}" ${open ? '' : 'disabled'} aria-pressed="${on}">
    ${open ? `<i class="plv" title="Level">${actLevel(id)}</i>` : ''}<img src="${iconURL(D.sprites.monsters[faceOf(id)], open ? m.color : '#4a4036')}" alt="" width="36" height="36">${open ? `<b>${esc(isShort(id) ? D.dungeons[actDef(id).dungeon].name : m.name)}</b>` : ''}<small>${under}</small></button>`;
}
function detail(s, id) {
  if (!id) return '<div class="actbox"><p class="muted">Nothing on tonight.</p></div>';
  const a = actDef(id), L = levelFor(s.totalXp || 0), n = winsOf(s, id), lost = triesOf(s, id) > n, full = purseOf(s, id), P = D.arena.purse, tall = tallOpen(s, id), tl = tallLevel(s);
  return `<div class="actbox"><div class="acthead"><img src="${iconURL(D.sprites.monsters[faceOf(id)], bossOf(id).color)}" alt="" width="56" height="56"><h3>${esc(a.name)}</h3></div>
    <div class="row actgo"><button class="big" data-act="${esc(id)}">${isShort(id) ? 'Go in' : 'Step into the ring'}</button>${n ? `<button data-act="${esc(id)}" data-tall="1" ${tall ? '' : `disabled title="Once you're level ${actLevel(id) + P.tallFrom}"`}>Tall story</button>` : ''}</div>
    <p class="patter">"${esc(a.patter)}"</p>
    <p class="small">From ${esc(D.dungeons[a.dungeon].name)} · level ${actLevel(id)}, ${ago(id, L)}${n ? ` · won ${n} time${n === 1 ? '' : 's'}` : ''}</p>
    ${isShort(id) ? `<p class="small">One packed floor and three ringleaders. Beat all three and you're done. Nothing notices you until you're within ${D.arena.short.notice} squares, or you hit it.</p><p class="small">Until you beat each one:</p><ul class="edges">${a.edges.map(k => { const e = D.arena.edges[k]; return `<li><b style="color:${esc(e.color)}">The ${esc(e.who)}</b> ${esc(e.does)}.</li>`; }).join('')}</ul>`
      : `<p class="clue">${esc(a.clue)}</p>${lost ? `<p class="clue"><b>${esc(D.arena.who)}:</b> "${esc(a.hint)}"</p>` : ''}`}
    <p>Pays ${payText(id, payFor(s, id))}${!n ? ". That's double, for the first win" : full < 1 ? `, with the purse ${Math.round(100 * full)}% full` : ''}. <span class="muted small">${a.par ? `A quarter more if you're out in ${a.par} turns.` : 'A quarter more if nothing marked on the floor catches you.'}</span></p>
    ${n ? `<p class="muted small">${tall ? `The tall story is ${isShort(id) ? 'the same thing' : 'just the second half, the hard bit,'} at level ${tl}, for ${payText(id, payFor(s, id, { tall: true }))}.` : `Once you're level ${actLevel(id) + P.tallFrom}, he'll tell it as a tall story: ${isShort(id) ? 'the same thing' : 'just the second half, the hard bit,'} above your level, for double.`}</p>` : ''}</div>`;
}

// Over the ring: who it is, how they're doing, and whether now's the time.
export function actCard() {
  if (G.run.arena.short) return shortCard();
  const r = G.run, b = r.arena.boss, a = actDef(r.arena.id), st = r.arena.turns < 1 ? a.clue : actState();
  return `<div class="acttop"><b>${esc(a.name)}</b><span class="muted small">${r.arena.tall ? 'Tall story, l' : 'L'}evel ${r.arena.lvl}</span></div>
    <div class="meter bosshp ${b.open ? 'open' : ''}"><i style="width:${100 * Math.max(0, b.hp) / b.def.hp}%"></i><span>${Math.max(0, b.hp)} / ${b.def.hp}</span></div>
    <p class="small ${b.open ? 'open' : ''}">${esc(st)}</p>`;
}

// Over a short version: the three ringleaders, what each one's doing for the rest, and how much Health they have left.
function shortCard() {
  const r = G.run, sh = r.arena, a = actDef(sh.id);
  return `<div class="acttop"><b>${esc(a.name)}</b><span class="muted small">${sh.tall ? 'Tall story, l' : 'L'}evel ${sh.lvl} · turn ${sh.turns}</span></div>
    <div class="leaders">${sh.leaders.map(l => { const e = D.arena.edges[l.edge]; return `<div class="${l.down ? 'down' : ''}" style="--tint:${esc(e.color)}"><b>${esc(e.who)}</b><small>${l.down ? 'down' : esc(e.short)}</small><i style="width:${l.down ? 0 : 100 * Math.max(0, l.m.hp) / l.m.def.hp}%"></i></div>`; }).join('')}</div>`;
}

// Who did the damage at the end, worst first: 'Your last three turns cost you 92: Hollow Seer 64, Hollow Knight 28.'
function lastHits(sh) {
  const by = {}; let all = 0; for (const [t, who, d] of sh.took || []) if (t > sh.turns - 3) { by[who] = (by[who] || 0) + d; all += d; }
  const l = Object.entries(by).sort((a, b) => b[1] - a[1]); if (!l.length) return '';
  return `Your last three turns cost you ${all} Health${l.length > 1 ? `: ${l.slice(0, 4).map(([w, d]) => `${w} ${d}`).join(', ')}` : ''}.`;
}
export function actOver(kind) {
  const r = G.run, sh = r.arena, a = actDef(sh.id), e = sh.end, won = kind === 'victory', up = (sh.leaders || []).filter(l => !l.down);
  const facts = `${sh.turns} turn${sh.turns === 1 ? '' : 's'}, ${sh.cheers} cheer${sh.cheers === 1 ? '' : 's'}`;
  const again = '<button class="big" data-again="1">Go again</button>', back = '<button class="big" id="showback">Leave the ring</button>';
  if (!won) return `<div class="card end"><h2>You lost this one</h2><div class="row">${again}${back}</div><div class="endbody">
    ${r.killer ? `<p>${esc(r.killer)} got you. ${sh.short ? `${up.length === 3 ? 'All three' : up.length === 2 ? 'Two' : 'One'} of the ringleaders ${up.length === 1 ? 'was' : 'were'} still up.` : `${esc(sh.boss.def.name)} had ${Math.ceil(100 * sh.boss.hp / sh.boss.def.hp)}% Health left.`}</p><p class="small">${esc(lastHits(sh))}</p>` : ''}
    <p class="muted">You haven't lost anything. Somebody helps you up and hands you your hat.</p>
    <p class="note"><b>${esc(D.arena.who)}:</b> "${esc(sh.short ? D.arena.edges[up[0].edge].hint : a.hint)}"</p><p class="muted small">${facts}</p></div></div>`;
  const why = [e.first && 'double for the first win', sh.tall && 'double for the tall story', sh.clean && (sh.short ? `a quarter more for being out in ${a.par} turns` : 'a quarter more because nothing marked caught you'), !e.first && e.full < 1 && `the purse was ${Math.round(100 * e.full)}% full`].filter(Boolean);
  return `<div class="card end"><h2>You won</h2><div class="row">${back}${again}</div><div class="endbody">
    <p>The crowd threw in ${payText(sh.id, e.pay)}.</p>${why.length ? `<p class="muted small">${esc(why.join(', ').replace(/^./, c => c.toUpperCase()))}.</p>` : ''}
    <p class="muted small">${facts} · Lowest Health: ${r.minHp != null ? `${r.minHp} of ${G.stats.maxHp}` : 'never got hit'}</p></div></div>`;
}
