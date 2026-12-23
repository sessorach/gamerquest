// The old well's pages: where to start from, the ladder, and how far each build has got. Also its lines on the end card and the
// objectives list. HTML only; ui.js puts it on the page and handles the clicks. The rules are in delve.js.
import { D } from './data.js';
import { levelFor } from './game.js';
import { esc } from './html.js';
import { rarityColor } from './gear.js';
import { supplyName, canPayFor } from './buildings.js';
import { delveOf, startsOf, nextLanding, ladderCost, canLadder, depthOf, levelAt, landingAt, bossFloor } from './delve.js';

const big = n => n.toLocaleString('en-US'), names = l => l.map(c => D.classes[c]?.name || c).join(', ') || 'Just the Adventurer';
const sameSet = (a, b) => a.length === b.length && a.every(c => b.includes(c));
// How a floor sits against your level, in the same words the dungeon list uses.
function against(s, n) { const at = levelAt(n), d = at - levelFor(s.totalXp || 0); return `level ${at}, ` + (d > 2 ? `<span class="bad">${d} levels above you</span>` : d < -7 ? '<span class="good">well under you</span>' : 'about yours'); }
const cost = (s, c) => Object.entries(c).map(([k, n]) => { const have = k === 'gold' ? s.gold : s.supplies?.[k] || 0; return `<span class="${have >= n ? '' : 'bad'}">${big(n)} ${esc(k === 'gold' ? 'gold' : supplyName(k, n))}</span>${k !== 'gold' && have < n ? ` <span class="muted small">(you have ${have})</span>` : ''}`; }).join(', ');

// The buttons come first on every tab, so nothing you can press moves when you pick another floor.
// note: anything ui.js wants said first (an empty class slot). again: Repeat's on, so a fall sends you straight back down.
export function delveHtml(s, tab, note = '', again = false) {
  const tabs = [['down', 'Go down'], ['ladder', 'The ladder'], ['log', 'How deep']];
  return `<div class="chips tabs">${tabs.map(([k, n]) => `<button class="chip ${tab === k ? 'on' : ''}" data-dvtab="${k}">${n}</button>`).join('')}</div><div class="tabbody">${{ down, ladder, log }[tab](s, note, again)}</div>`;
}
function down(s, note, again) {
  const d = delveOf(s), lvl = levelFor(s.totalXp || 0), starts = startsOf(s), from = starts.includes(d.from) ? d.from : 1, V = D.delve;
  return `<div class="row"><button class="big" data-enter="delve">Climb down</button><span>to floor ${from}. It's ${against(s, from)}</span></div>
    ${starts.length > 1 ? `<div class="chips starts" role="group" aria-label="Start from">${starts.map(n => `<button class="chip ${n === from ? 'on' : ''}" data-dvfrom="${n}" aria-pressed="${n === from}">Floor ${n}</button>`).join('')}</div>` : ''}
    <p>${d.best ? `The deepest you've been is floor <b>${d.best}</b>.${ladderNote(s)}` : "Nobody's found the bottom yet."}</p>
    <p>It's a long way between levels. It gets a level harder every ${V.perLevel} floors, and the floors are bigger than the ones you're used to. Each could be from any dungeon you've opened up. There's a boss every ${V.bossEvery}, and past every ${V.landEvery}th floor there's a landing, where everything you've found goes up to town in the bucket. A fall only costs you what you've found since.</p>
    <p>The gear's what you go down for. It's the level of the floor you found it on, ${lvl < 100 ? `up to ${V.overGear} over your own` : 'however deep that is'}, and any boss can drop its own unique. ${d.best < V.prize.from ? `From floor ${V.prize.from}, there's` : "There's"} a rare waiting the first time you get to each landing, and every ${V.prize.uniqueEvery} floors it's a unique.</p>
    <p>Nothing down there drops supplies to build with, and you get about two thirds of the XP and gold you'd get from a dungeon in the same time.${lvl < 100 ? ' Once the floors get past the level you were when you climbed down, those stop going up.' : ''}</p>
    <p class="muted small">Auto and Idle work down here. ${again ? "Repeat's on, so on Idle you'll go straight back down after a fall." : "So does Repeat, and it carries on when you fall, because that's how most trips end."}</p>${note}`;
}
// When you've been past where the ladder could go to next: that it could, and whether you've got what it takes.
const ladderNote = s => { const n = nextLanding(s); return delveOf(s).cleared < n ? '' : canLadder(s) ? ` You've got what Tobin needs to take the ladder down to floor ${n}.` : ` The ladder could go down to floor ${n}, once you've got what Tobin needs for it.`; };
function ladder(s) {
  const d = delveOf(s), B = D.delve.ladderEvery, n = nextLanding(s), c = ladderCost(n), there = d.cleared >= n, on = canLadder(s);
  const row = k => `<li>Floor ${k}<span class="muted"> · ${cost(s, ladderCost(k))}</span></li>`;
  return `<div class="row"><button class="big" data-dvladder="1" ${on ? '' : 'disabled'}>Build it to floor ${n}</button><span>${there ? canPayFor(s, c) ? "Tobin's got everything he needs" : "You're short for this one" : `Beat the boss on floor ${n} first`}</span></div>
    <p>${cost(s, c)}</p>
    <p>${d.ladder ? `The ladder goes down to floor ${d.ladder}, so you can start from floor ${d.ladder + 1}, or from the end of any stretch above it.` : `Tobin can run a ladder down to a landing once you've beaten the boss there, and then you can start from the floor below it.`} ${d.ladder ? `He does it ${B} floors at a time.` : `The first stretch goes down to floor ${n} in one, and it's ${B} floors at a time after that.`}</p>
    <div class="qsep"><span>After that</span></div><ul class="plain small">${row(n + B)}${row(n + 2 * B)}</ul>`;
}
function log(s) {
  const d = delveOf(s), rows = d.log || [];
  if (!rows.length) return "<p>You haven't been down yet. The deepest floor each set of classes gets to goes on here, so you can see which of your builds is holding up.</p>";
  return `<p class="muted small">The deepest each set of classes has got, and the level you were. The one you've got on is marked.</p>
    <table class="delvelog"><tr><th>Floor</th><th>Classes</th><th>Your level</th><th>Trips</th></tr>${rows.map(e => `<tr class="${sameSet(e.classes, s.active) ? 'on' : ''}"><td><b>${e.floor}</b><br><span class="muted small">level ${levelAt(e.floor)}</span></td><td>${esc(names(e.classes))}${e.from > 1 ? ` <span class="muted small">from floor ${e.from}</span>` : ''}${e.by || e.runs > 1 && e.sum ? `<br><span class="muted small">${[e.by ? `${esc(e.by)} got you` : '', e.runs > 1 && e.sum ? `usually around ${Math.round(e.sum / e.runs)}` : ''].filter(Boolean).join(', ')}</span>` : ''}</td><td>${e.level}</td><td>${e.runs}</td></tr>`).join('')}</table>
    ${rows.some(e => sameSet(e.classes, s.active)) ? '' : `<p>${esc(names(s.active))} ${s.active.length > 1 ? "haven't" : "hasn't"} been down together yet.</p>`}`;
}

// In the corner while you're down there.
export function delveTrack(r) {
  const n = depthOf(r), next = every => Math.ceil(n / every) * every, boss = next(D.delve.bossEvery), land = next(D.delve.landEvery);
  return [`<li><b>Level ${levelAt(n)}</b> down here</li>`, bossFloor(n) ? `<li><b>Boss floor</b> ${landingAt(n) ? 'Beat it and everything goes up in the bucket.' : 'The stairs are behind it.'}</li>` : `<li><b>Next boss</b> floor ${boss}</li>`,
    boss === land && bossFloor(n) ? '' : `<li><b>Next landing</b> past floor ${land}</li>`, r.delve.was ? `<li>${n > r.delve.was ? "Deeper than you've ever been" : `Your deepest is floor ${r.delve.was}`}</li>` : ''];
}
// On the end card: how far you got and what's already safe at home.
export function delveEnd(r, s) {
  const v = r.delve, close = v.bosses?.length > 6 ? [...v.bosses].sort((a, b) => a[2] - b[2]).slice(0, 4).sort((a, b) => a[0] - b[0]) : v.bosses, { floor, best, build } = r.deep || { floor: depthOf(r) }, up = [v.sentGold ? `${big(v.sentGold)} gold` : '', v.sent.length ? `${v.sent.length} item${v.sent.length === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ');
  return { floor: `<p>${floor > v.from ? `From floor ${v.from} down to <b>floor ${floor}</b>` : `On floor ${floor}`}, which is level ${levelAt(floor)}</p>`,
    note: best ? `<p class="note good">${v.was ? `That's the deepest you've been. It was floor ${v.was}.` : "That's your mark to beat."}</p>` : build ? '<p class="note good">That\'s the deepest these classes have got together.</p>' : `<p class="muted small">Your deepest is floor ${v.was}.</p>`,
    bosses: (v.bosses?.length ? `<p class="small">${v.bosses.length > 1 ? `${v.bosses.length} bosses beaten` : 'One boss beaten'}, and the Health you had left${close !== v.bosses ? ' after the closest ones' : ''}: <span class="muted">${close.map(([n, who, hp]) => `${esc(who)} on ${n}, ${hp}%`).join(' · ')}</span></p>` : '') + (ladderNote(s) ? `<p class="small">${ladderNote(s)}</p>` : ''),
    sent: (v.prizes || []).filter(p => [...v.sent, ...r.bag, ...(r.kept || [])].some(i => i.uid === p.gear.uid)).map(p => `<p>Waiting for you past floor ${p.n}: <b style="color:${rarityColor(p.gear)}">${esc(p.gear.name)}</b></p>`).join('') + (up ? `<p>Already up in the bucket: ${up}</p>` : '') };
}
