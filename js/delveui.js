// The old well's pages: where to start from, the ladder, and how far each build has got. Also its lines on the end card and the
// objectives list. HTML only; ui.js puts it on the page and handles the clicks. The rules are in delve.js.
import { D } from './data.js';
import { levelFor } from './game.js';
import { esc } from './html.js';
import { rarityColor } from './gear.js';
import { supplyName, canPayFor } from './buildings.js';
import { delveOf, startsOf, nextLanding, ladderCost, canLadder, depthOf, bossFloor } from './delve.js';

const big = n => n.toLocaleString('en-US'), names = l => l.map(c => D.classes[c]?.name || c).join(', ') || 'Just the Adventurer';
const sameSet = (a, b) => a.length === b.length && a.every(c => b.includes(c));
// How a floor sits against your level, in the same words the dungeon list uses.
function against(s, n) { const d = n - levelFor(s.totalXp || 0); return d > 2 ? `<span class="bad">${d} levels above you</span>` : d < -7 ? '<span class="good">well under you</span>' : 'about your level'; }
const cost = (s, c) => Object.entries(c).map(([k, n]) => { const have = k === 'gold' ? s.gold : s.supplies?.[k] || 0; return `<span class="${have >= n ? '' : 'bad'}">${big(n)} ${esc(k === 'gold' ? 'gold' : supplyName(k, n))}</span>${k !== 'gold' && have < n ? ` <span class="muted small">(you have ${have})</span>` : ''}`; }).join(', ');

// The buttons come first on every tab, so nothing you can press moves when you pick another floor.
// note: anything ui.js wants said first (an empty class slot). again: Repeat's on, so a fall sends you straight back down.
export function delveHtml(s, tab, note = '', again = false) {
  const tabs = [['down', 'Go down'], ['ladder', 'The ladder'], ['log', 'How deep']];
  return `<div class="chips tabs">${tabs.map(([k, n]) => `<button class="chip ${tab === k ? 'on' : ''}" data-dvtab="${k}">${n}</button>`).join('')}</div><div class="tabbody">${{ down, ladder, log }[tab](s, note, again)}</div>`;
}
function down(s, note, again) {
  const d = delveOf(s), lvl = levelFor(s.totalXp || 0), starts = startsOf(s), from = starts.includes(d.from) ? d.from : 1, B = D.delve.bossEvery;
  return `<div class="row"><button class="big" data-enter="delve">Climb down</button><span>to floor ${from}, ${against(s, from)}</span></div>
    ${starts.length > 1 ? `<div class="chips starts" role="group" aria-label="Start from">${starts.map(n => `<button class="chip ${n === from ? 'on' : ''}" data-dvfrom="${n}" aria-pressed="${n === from}">Floor ${n}</button>`).join('')}</div>` : ''}
    <p>${d.best ? `The deepest you've been is floor <b>${d.best}</b>.` : "Nobody's found the bottom yet."}</p>
    <p>Every floor is a level harder than the last, and it could be a floor from any dungeon you've opened up. There's a boss every ${B} floors, and past it everything you've found goes up to town in the bucket, so a fall only costs you what you've found since.</p>
    <p>You get about two thirds of the XP, gold and gear a dungeon that level gives you, and no supplies. ${lvl < 100 ? `All of it stops going up at level ${lvl + D.delve.over}, ${D.delve.over} over your own, however deep you get.` : 'The gear keeps getting better the deeper you go.'} The first time you get to a landing${D.delve.prize.from > B ? ` from floor ${D.delve.prize.from} on` : ''}, there's a rare by the stairs, and from floor ${D.delve.prize.unique} it's a unique.</p>
    <p class="muted small">Auto and Idle work down here. ${again ? "Repeat's on, so on Idle you'll go straight back down after a fall." : "So does Repeat, and it carries on when you fall, because that's how most trips end."}</p>${note}`;
}
function ladder(s) {
  const d = delveOf(s), B = D.delve.bossEvery, n = nextLanding(s), c = ladderCost(n), there = d.cleared >= n, on = canLadder(s);
  const row = k => `<li>Floor ${k}<span class="muted"> · ${cost(s, ladderCost(k))}</span></li>`;
  return `<div class="row"><button class="big" data-dvladder="1" ${on ? '' : 'disabled'}>Build it to floor ${n}</button><span>${there ? canPayFor(s, c) ? "Tobin's got everything he needs" : "You're short for this one" : `Beat the boss on floor ${n} first`}</span></div>
    <p>${cost(s, c)}</p>
    <p>${d.ladder ? `The ladder goes down to floor ${d.ladder}, so you can start from floor ${d.ladder + 1}, or from any landing above it.` : `Tobin can run a ladder down to a landing once you've beaten the boss there, and then you can start from the floor below it.`} ${d.ladder ? `He does it ${B} floors at a time.` : `The first stretch goes down to floor ${n} in one, and it's ${B} floors at a time after that.`}</p>
    <div class="qsep"><span>After that</span></div><ul class="plain small">${row(n + B)}${row(n + 2 * B)}</ul>`;
}
function log(s) {
  const d = delveOf(s), rows = d.log || [];
  if (!rows.length) return "<p>You haven't been down yet. The deepest floor each set of classes gets to goes on here, so you can see which of your builds is holding up.</p>";
  return `<p class="muted small">The deepest each set of classes has got, and the level you were. The one you've got on is marked.</p>
    <table class="delvelog"><tr><th>Floor</th><th>Classes</th><th>Your level</th><th>Trips</th></tr>${rows.map(e => `<tr class="${sameSet(e.classes, s.active) ? 'on' : ''}"><td><b>${e.floor}</b></td><td>${esc(names(e.classes))}${e.from > 1 ? ` <span class="muted small">from floor ${e.from}</span>` : ''}${e.by || e.runs > 1 && e.sum ? `<br><span class="muted small">${[e.by ? `${esc(e.by)} got you` : '', e.runs > 1 && e.sum ? `usually around ${Math.round(e.sum / e.runs)}` : ''].filter(Boolean).join(', ')}</span>` : ''}</td><td>${e.level}</td><td>${e.runs}</td></tr>`).join('')}</table>
    ${rows.some(e => sameSet(e.classes, s.active)) ? '' : `<p>${esc(names(s.active))} ${s.active.length > 1 ? "haven't" : "hasn't"} been down together yet.</p>`}`;
}

// In the corner while you're down there.
export function delveTrack(r) {
  const n = depthOf(r), B = D.delve.bossEvery, land = Math.ceil(n / B) * B;
  return [bossFloor(n) ? '<li><b>Boss floor</b> Beat it and everything goes up in the bucket.</li>' : `<li><b>Next landing</b> past floor ${land}</li>`, r.delve.was ? `<li>${n > r.delve.was ? "Deeper than you've ever been" : `Your deepest is floor ${r.delve.was}`}</li>` : ''];
}
// On the end card: how far you got and what's already safe at home.
export function delveEnd(r) {
  const v = r.delve, { floor, best, build } = r.deep || { floor: depthOf(r) }, up = [v.sentGold ? `${big(v.sentGold)} gold` : '', v.sent.length ? `${v.sent.length} item${v.sent.length === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ');
  return { floor: `<p>${floor > v.from ? `From floor ${v.from} down to <b>floor ${floor}</b>` : `On floor ${floor}`}</p>`,
    note: best ? `<p class="note good">${v.was ? `That's the deepest you've been. It was floor ${v.was}.` : "That's your mark to beat."}</p>` : build ? '<p class="note good">That\'s the deepest these classes have got together.</p>' : `<p class="muted small">Your deepest is floor ${v.was}.</p>`,
    sent: (v.prizes || []).filter(p => [...v.sent, ...r.bag, ...(r.kept || [])].some(i => i.uid === p.gear.uid)).map(p => `<p>Waiting for you past floor ${p.n}: <b style="color:${rarityColor(p.gear)}">${esc(p.gear.name)}</b></p>`).join('') + (up ? `<p>Already up in the bucket: ${up}</p>` : '') };
}
