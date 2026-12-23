// The Showground's pages: the posters by the west road, the card over the ring, and what you see when an act's over.
// HTML only; ui.js puts it on the page and handles the clicks. The rules are in arena.js, the words in data/arena.json.
import { D } from './data.js';
import { G, levelFor } from './game.js';
import { esc } from './html.js';
import { iconURL } from './render.js';
import { supplyOf, supplyName } from './buildings.js';
import { actIds, actDef, actOpen, actLevel, tallLevel, tallOpen, winsOf, triesOf, purseOf, payFor, hasAct, actState } from './arena.js';

const bossOf = id => D.monsters[actDef(id).boss];
const thing = (id, n) => { const k = supplyOf(actDef(id).dungeon); return `<b style="color:${esc(D.buildings.supplies[k].color)}">${n} ${esc(supplyName(k, n))}</b>`; };
const payText = (id, pay) => `${thing(id, pay.supply)} and <b class="gold">${pay.gold}</b> gold`;
const ago = (id, L) => { const n = L - actLevel(id); return n < 0 ? `<span class="bad">${-n} level${n === -1 ? '' : 's'} above you</span>` : n < 8 ? 'about your level' : '<span class="good">well under you</span>'; };

// The act to have open when you walk up: the last one you looked at, or the newest one you haven't won.
export function firstAct(s) {
  const open = actIds().filter(id => hasAct(id) && actOpen(s, id));
  return open.filter(id => !winsOf(s, id)).at(-1) || open.at(-1);
}

// The posters come first and the buttons sit right under the picked act's name, so nothing you can press moves when you pick another.
export function showgroundHtml(s, id) {
  return `<div class="posters">${actIds().map(k => poster(s, k, k === id)).join('')}</div>${detail(s, id)}
    <p class="muted small">You fight every act by hand: no Auto, no potions, no scrolls. You start with full Health and mana, and losing costs nothing. A purse fills back up over the next ${D.arena.purse.floors} floors you clear in any dungeon.</p>`;
}
function poster(s, id, on) {
  const m = bossOf(id), open = actOpen(s, id), n = winsOf(s, id), full = purseOf(s, id);
  const under = !open ? `Clear ${esc(D.dungeons[actDef(id).dungeon].name)}` : !n ? '<span class="good">New</span>' : full >= 1 ? '<span class="gold">Full purse</span>' : `Purse ${Math.round(100 * full)}%`;
  return `<button class="poster ${on ? 'on' : ''} ${open ? '' : 'shut'}" data-poster="${esc(id)}" ${open ? '' : 'disabled'} aria-pressed="${on}">
    <img src="${iconURL(D.sprites.monsters[actDef(id).boss], open ? m.color : '#4a4036')}" alt="" width="36" height="36">${open ? `<b>${esc(m.name)}</b>` : ''}<small>${under}</small></button>`;
}
function detail(s, id) {
  if (!id) return '<div class="actbox"><p class="muted">Nothing on tonight.</p></div>';
  const a = actDef(id), L = levelFor(s.totalXp || 0), n = winsOf(s, id), lost = triesOf(s, id) > n, full = purseOf(s, id), P = D.arena.purse, tall = tallOpen(s, id), tl = tallLevel(s);
  return `<div class="actbox"><div class="acthead"><img src="${iconURL(D.sprites.monsters[a.boss], bossOf(id).color)}" alt="" width="56" height="56"><h3>${esc(a.name)}</h3></div>
    <div class="row actgo"><button class="big" data-act="${esc(id)}">Step into the ring</button>${n ? `<button data-act="${esc(id)}" data-tall="1" ${tall ? '' : `disabled title="Once you're level ${actLevel(id) + P.tallFrom}"`}>Tall story</button>` : ''}</div>
    <p class="patter">"${esc(a.patter)}"</p>
    <p class="small">From ${esc(D.dungeons[a.dungeon].name)} · level ${actLevel(id)}, ${ago(id, L)}${n ? ` · won ${n} time${n === 1 ? '' : 's'}` : ''}</p>
    <p class="clue">${esc(a.clue)}</p>${lost ? `<p class="clue"><b>${esc(D.arena.who)}:</b> "${esc(a.hint)}"</p>` : ''}
    <p>Pays ${payText(id, payFor(s, id))}${!n ? ', double for the first win' : full < 1 ? `, with the purse ${Math.round(100 * full)}% full` : ''}. <span class="muted small">A quarter more if nothing marked on the floor catches you.</span></p>
    ${n ? `<p class="muted small">${tall ? `The tall story is the same act at level ${tl}, for ${payText(id, payFor(s, id, { tall: true }))}.` : `Once you're level ${actLevel(id) + P.tallFrom}, he'll tell it as a tall story: the same act above your level, for double.`}</p>` : ''}</div>`;
}

// Over the ring: who it is, how they're doing, and whether now's the time.
export function actCard() {
  const r = G.run, b = r.arena.boss, a = actDef(r.arena.id), st = r.arena.turns < 1 ? a.clue : actState();
  return `<div class="acttop"><b>${esc(a.name)}</b><span class="muted small">${r.arena.tall ? 'Tall story, l' : 'L'}evel ${r.arena.lvl}</span></div>
    <div class="meter bosshp ${b.open ? 'open' : ''}"><i style="width:${100 * Math.max(0, b.hp) / b.def.hp}%"></i><span>${Math.max(0, b.hp)} / ${b.def.hp}</span></div>
    <p class="small ${b.open ? 'open' : ''}">${esc(st)}</p>`;
}

export function actOver(kind) {
  const r = G.run, sh = r.arena, a = actDef(sh.id), e = sh.end, won = kind === 'victory';
  const facts = `${sh.turns} turn${sh.turns === 1 ? '' : 's'}, ${sh.cheers} cheer${sh.cheers === 1 ? '' : 's'}`;
  const again = '<button class="big" data-again="1">Go again</button>', back = '<button class="big" id="showback">Leave the ring</button>';
  if (!won) return `<div class="card end"><h2>You lost this one</h2><div class="row">${again}${back}</div><div class="endbody">
    ${r.killer ? `<p>${esc(r.killer)} got you. ${esc(sh.boss.def.name)} had ${Math.ceil(100 * sh.boss.hp / sh.boss.def.hp)}% Health left.</p>` : ''}
    <p class="muted">You haven't lost anything. Somebody helps you up and hands you your hat.</p>
    <p class="note"><b>${esc(D.arena.who)}:</b> "${esc(a.hint)}"</p><p class="muted small">${facts}</p></div></div>`;
  const why = [e.first && 'double for the first win', sh.tall && 'double for the tall story', sh.clean && "a quarter more because nothing marked caught you", !e.first && e.full < 1 && `the purse was ${Math.round(100 * e.full)}% full`].filter(Boolean);
  return `<div class="card end"><h2>You won</h2><div class="row">${back}${again}</div><div class="endbody">
    <p>The crowd threw in ${payText(sh.id, e.pay)}.</p>${why.length ? `<p class="muted small">${esc(why.join(', ').replace(/^./, c => c.toUpperCase()))}.</p>` : ''}
    <p class="muted small">${facts} · Lowest Health: ${r.minHp != null ? `${r.minHp} of ${G.stats.maxHp}` : 'never got hit'}</p></div></div>`;
}
