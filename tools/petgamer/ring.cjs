// The Showground, for our pet gamer: the ring as text, and one turn at a time. Both of these run in the page (harness.cjs sends them there).
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], 'up-left': [-1, -1], 'up-right': [1, -1], 'down-left': [-1, 1], 'down-right': [1, 1] };

// The ring as a player sees it: a map with columns 1 to 9 and rows 1 to 9 from the top left, what's marked, and the card over it.
function ringLook() {
  const G = GQ.G, r = G.run, m = r.map, g = m.ring, sh = r.arena, b = sh.boss, st = G.stats, out = [], key = [], at = (x, y) => y * m.w + x, pos = o => `${o.x - g.x + 1},${o.y - g.y + 1}`;
  const hood = o => o.cell === 'px:arhood', here = (x, y) => r.monsters.find(o => o.x === x && o.y === y) || (r.extras || []).find(o => !o.off && o.x === x && o.y === y);
  const letter = o => o === b && !hood(o) ? 'B' : hood(o) ? 'H' : o.act || !o.def ? (o.cell && !hood(o) && sh.hoods ? 'B' : 'K') : o.def.name[0].toLowerCase();
  out.push(document.getElementById('actcard').innerText.replace(/\s*\n\s*/g, ' | ').trim()); if (sh.next?.text) out.push(`Over ${sh.hoods ? 'the ring' : 'their head'}: "${sh.next.text}"`);
  const vents = sh.id === 'forgemaster' ? new Set(['a', 'b', 'c', 'd'].flatMap(v => m.spots[v].map(t => at(t.x, t.y)))) : new Set();
  out.push('    ' + Array.from({ length: g.w }, (_, i) => i + 1).join('  '));
  for (let y = g.y; y < g.y + g.h; y++) { let s = `${y - g.y + 1} `;
    for (let x = g.x; x < g.x + g.w; x++) { const o = here(x, y), al = (r.allies || []).find(a => a.x === x && a.y === y), t = Math.min(...r.warn.filter(w => !w.line && w.tiles.includes(at(x, y))).map(w => w.t));
      s += `${t < 9 ? t : ' '}${r.p.x === x && r.p.y === y ? '@' : o ? letter(o) : al ? '+' : m.t[at(x, y)] === 0 ? '#' : vents.has(at(x, y)) ? '=' : '.'} `; } out.push(s.replace(/\s+$/, '')); }
  key.push(`@ you at ${pos(r.p)}`); if (r.monsters.includes(b) && !hood(b)) key.push(`B ${b.def.name} at ${pos(b)}`); if (r.monsters.some(hood) || r.extras?.some(hood)) key.push('H a hood');
  if (r.extras?.some(o => !hood(o) && !sh.hoods)) key.push('K a knight in the line'); for (const o of r.monsters) if (o !== b && !hood(o)) key.push(`${letter(o)} ${o.def.name} at ${pos(o)}, ${Math.ceil(100 * o.hp / o.def.hp)}% Health`);
  if (m.props.length) key.push('# something solid'); if (vents.size) key.push('= a vent'); out.push(key.join('. ') + '.');
  if (r.warn.some(w => !w.line)) out.push("Marked floor: 1 is red and goes off after your next action, 2 and up are amber and that many actions away." + (r.warn.some(w => !w.line && w.tiles.includes(at(r.p.x, r.p.y))) ? " YOU'RE STANDING ON SOME." : ''));
  for (const w of r.warn) if (w.line) out.push(w.blocked ? 'A line of aim follows you, but something solid is in the way of it.' : `A line of aim follows you and goes off in ${w.t} action${w.t === 1 ? '' : 's'}. Nothing's in the way of it.`);
  if (r.allies?.length) out.push(PT.company(r));
  out.push(`You: ${r.hp}/${st.maxHp} Health, ${Math.floor(r.mana)}/${st.maxMana} mana${r.ward > 0 ? `, ${r.ward} Guard` : ''}${st.range ? ', a ranged weapon (shoot)' : ''}. Your bar: ${PT.g.barAbilities(G.save, st).filter(Boolean).map(a => `${a.name} (${r.cds[a.id] > 0 ? (sh.sealed === a.id ? 'locked ' : 'ready in ') + r.cds[a.id] : r.kcds[a.id] > 0 ? r.kcds[a.id] + ' kills off' : a.mana > r.mana ? 'not enough mana' : 'ready'}, ${a.mana} mana)`).join(', ')}.`);
  const was = PT.logRun === r ? r.log.lastIndexOf(PT.logLast) : -1; const L = r.log.slice(was + 1).slice(-14).map(l => l.msg); PT.logRun = r; PT.logLast = r.log.at(-1); if (L.length) out.push('Log: ' + L.join(' / '));
  out.push('Actions: step <up, down, left, right, up-left...> (into something hits it) ; use <ability> [at x,y] ; shoot [at x,y] ; rest ; leave');
  return out.join('\n');
}

// A short version: the piece of the floor round you, who's asleep on it, and where the ringleaders are.
function floorLook() {
  const G = GQ.G, r = G.run, m = r.map, sh = r.arena, st = G.stats, out = [], W = 11, H = 8, at = (x, y) => y * m.w + x, x0 = Math.max(0, r.p.x - W), x1 = Math.min(m.w - 1, r.p.x + W), y0 = Math.max(0, r.p.y - H), y1 = Math.min(m.h - 1, r.p.y + H), far = o => PT.g.cheb(o, r.p);
  out.push(document.getElementById('actcard').innerText.replace(/\s*\n\s*/g, ' | ').trim());
  const mark = { }, letters = {}; let k = 0; const seen = r.monsters.filter(o => r.vis[at(o.x, o.y)]), nameOf = o => o.lead ? o.def.name : PT.D.monsters[o.id].name;
  for (const o of seen) if (!o.lead) letters[nameOf(o)] ||= 'abcdefgh'[k++];
  const lead = o => String(1 + sh.leaders.findIndex(l => l.m === o));
  const ruler = Array(x1 - x0 + 3).fill(' '); for (let x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5) [...String(x)].forEach((c, i) => ruler[x - x0 + i] = c); out.push('    ' + ruler.join('').trimEnd());
  for (let y = y0; y <= y1; y++) { let s = String(y).padStart(2) + '  '; for (let x = x0; x <= x1; x++) { const o = seen.find(o => o.x === x && o.y === y), L = sh.leaders.find(l => !l.down && l.m.x === x && l.m.y === y), al = (r.allies || []).some(a => a.x === x && a.y === y);
    s += r.p.x === x && r.p.y === y ? '@' : L ? lead(L.m) : o ? (o.awake ? letters[nameOf(o)].toUpperCase() : letters[nameOf(o)]) : al ? '+' : PT.g.walkable(x, y) ? '.' : '#'; } out.push(s); }
  out.push(`@ you at ${r.p.x},${r.p.y}. The floor's ${m.w} by ${m.h}, and you can see all of its layout. ${Object.entries(letters).map(([n, l]) => `${l} ${n}`).join(', ')}${k ? '. Small letters are asleep or haven\'t noticed you, capitals are after you. ' : ''}`);
  out.push('Ringleaders: ' + sh.leaders.map((l, i) => `${i + 1} ${l.who}${l.down ? ' (down)' : ` at ${l.m.x},${l.m.y}, ${PT.D.arena.edges[l.edge].does.toLowerCase()}`}`).join(' ; '));
  const up = seen.filter(o => o.awake).sort((a, b) => far(a) - far(b)); if (up.length) out.push('After you: ' + up.slice(0, 12).map(o => `${nameOf(o)} at ${o.x},${o.y} (${Math.ceil(100 * o.hp / o.def.hp)}%${o.def.range ? ', shoots' : ''})`).join(', '));
  const zz = {}; for (const o of seen) if (!o.awake) (zz[o.pack || 0] ||= []).push(o); for (const l of Object.values(zz)) out.push(`Asleep: ${l.length} (${[...new Set(l.map(nameOf))].join(', ')}), nearest at ${l.sort((a, b) => far(a) - far(b))[0].x},${l[0].y}, ${far(l[0])} squares off`);
  if (r.allies?.length) out.push(PT.company(r));
  out.push(`You: ${r.hp}/${st.maxHp} Health, ${Math.floor(r.mana)}/${st.maxMana} mana${r.ward > 0 ? `, ${r.ward} Guard` : ''}${st.range ? ', a ranged weapon (shoot)' : ''}. Your bar: ${PT.g.barAbilities(G.save, st).filter(Boolean).map(a => `${a.name} (${r.cds[a.id] > 0 ? 'ready in ' + r.cds[a.id] : r.kcds[a.id] > 0 ? r.kcds[a.id] + ' kills off' : a.mana > r.mana ? 'not enough mana' : 'ready'}, ${a.mana} mana)`).join(', ')}.`);
  const was = PT.logRun === r ? r.log.lastIndexOf(PT.logLast) : -1; const L = r.log.slice(was + 1).slice(-18).map(l => l.msg); PT.logRun = r; PT.logLast = r.log.at(-1); if (L.length) out.push('Log: ' + L.join(' / '));
  out.push('Actions: walk <x,y> (stops when something wakes up or comes into view) ; step <direction> ; use <ability> [at x,y] ; shoot [at x,y] ; rest ; leave');
  return out.join('\n');
}

// A lesson at the Practical: the whole room, what everyone does next if you wait, and the goal and turns off the card.
function lessonLook() {
  const G = GQ.G, r = G.run, q = r.map.ring, st = G.stats, out = [document.getElementById('actcard').innerText.replace(/\s*\n\s*/g, ' | ').trim()], pos = o => `${o.x - q.x + 1},${o.y - q.y + 1}`, see = o => r.vis[o.y * r.map.w + o.x], foes = r.monsters.filter(see), ab = {}; let k = 0;
  for (const m of foes) ab[m.def.name] ||= 'abcdefgh'[k++];
  out.push('    ' + Array.from({ length: q.w }, (_, i) => (i + 1) % 10).join(''));
  for (let y = q.y; y < q.y + q.h; y++) { let s = String(y - q.y + 1).padStart(2) + '  '; for (let x = q.x; x < q.x + q.w; x++) { const m = foes.find(m => m.x === x && m.y === y), i = y * r.map.w + x; s += r.p.x === x && r.p.y === y ? '@' : m ? ab[m.def.name] : (r.allies || []).some(a => a.x === x && a.y === y) ? '+' : !r.seen[i] ? '?' : r.arena.goal?.x === x && r.arena.goal.y === y ? 'X' : (r.corpses || []).some(c => c.x === x && c.y === y) ? '%' : PT.g.walkable(x, y) || r.map.t[i] ? '.' : '#'; } out.push(s); }
  out.push(`@ you at ${pos(r.p)}, + on your side, # wall${r.arena.goal ? ', X the chalk cross' : ''}.`);
  const nx = r.next || {}; for (const m of foes) { const mv = (nx.moves || []).find(([a]) => a.x === m.x && a.y === m.y); out.push(`${ab[m.def.name]} ${m.def.name} at ${pos(m)}: ${m.hp} Health, hits for ${m.def.damage[0]}${m.def.range ? `, shoots ${m.def.range}` : ''}${m.root ? ', Rooted' : ''}${m.stun ? ', Stunned' : ''}${m.burn ? ', Burning' : ''}${mv ? `; goes to ${pos(mv[1])} if you wait` : ''}`); }
  if (r.allies?.length) out.push(PT.company(r));
  out.push(`You: ${r.hp}/${st.maxHp} Health, ${Math.floor(r.mana)}/${st.maxMana} mana${r.ward > 0 ? `, ${r.ward} Guard` : ''}${r.coins != null ? `, ${r.coins} coins` : ''}${st.range ? ', a ranged weapon (shoot)' : ''}. Your bar: ${PT.g.barAbilities(G.save, st).filter(Boolean).map(a => `${a.name} (${r.cds[a.id] > 0 ? 'ready in ' + r.cds[a.id] : a.mana > r.mana ? 'not enough mana' : 'ready'}, ${a.mana} mana)`).join(', ')}.`);
  const ld = GQ.landing(); if (ld) out.push(`Disengage would land you at ${pos(ld)}.`);
  if (!r.toldAbs) { r.toldAbs = 1; const ps = PT.D.classes[r.arena.cls].passiveText; if (ps) out.push('Passive: ' + ps); out.push('What they do: ' + PT.g.barAbilities(G.save, st).filter(Boolean).map(a => `${a.name}: ${a.desc} ${GQ.nums(a) || ''}`.trim()).join(' ')); }
  out.push('Actions: step <direction> (into somebody to hit them) ; use <ability> [at x,y] ; shoot [at x,y] ; rest (wait a turn) ; undo (as often as you like) ; restart ; leave');
  return out.join('\n');
}

// An ordinary floor, by hand: what he's found of it round him, and who he can see.
function handLook() {
  const G = GQ.G, r = G.run, m = r.map, st = G.stats, out = [], W = 11, H = 7, at = (x, y) => y * m.w + x, x0 = Math.max(0, r.p.x - W), x1 = Math.min(m.w - 1, r.p.x + W), y0 = Math.max(0, r.p.y - H), y1 = Math.min(m.h - 1, r.p.y + H), far = o => PT.g.cheb(o, r.p);
  const seen = r.monsters.filter(o => r.vis[at(o.x, o.y)]), letters = {}; let k = 0; for (const o of seen) letters[o.def.name] ||= 'abcdefghijk'[k++];
  const tame = G.save.bar?.includes('tame') && st.abilities.some(a => a.id === 'tame' && !a.locked), paw = o => tame && PT.k3.listening(o);
  out.push(`${r.dungeon.name}, floor ${(r.delve?.from ?? 1) + r.floor}`);
  const ruler = Array(x1 - x0 + 3).fill(' '); for (let x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5) [...String(x)].forEach((c, i) => ruler[x - x0 + i] = c); out.push('    ' + ruler.join('').trimEnd());
  for (let y = y0; y <= y1; y++) { let s = String(y).padStart(2) + '  '; for (let x = x0; x <= x1; x++) { const o = seen.find(o => o.x === x && o.y === y), al = (r.allies || []).some(a => a.x === x && a.y === y);
    s += r.p.x === x && r.p.y === y ? '@' : o ? (o.awake ? letters[o.def.name].toUpperCase() : letters[o.def.name]) : al ? '+' : !r.seen[at(x, y)] ? ' ' : r.stairs?.x === x && r.stairs.y === y ? '>' : r.items.some(i => i.x === x && i.y === y) ? '*' : PT.g.walkable(x, y) ? '.' : '#'; } out.push(s.trimEnd()); }
  out.push(`@ you at ${r.p.x},${r.p.y}. ${Object.entries(letters).map(([n, l]) => `${l} ${n}`).join(', ')}${k ? ". Small letters haven't noticed you, capitals are after you. " : ''}* something to pick up, > the stairs, blank is somewhere you haven't been.`);
  if (seen.length) out.push('In sight: ' + seen.sort((a, b) => far(a) - far(b)).slice(0, 12).map(o => `${o.def.name} at ${o.x},${o.y} (${Math.ceil(100 * o.hp / o.def.hp)}%${o.def.range ? ', shoots' : ''}${paw(o) ? ', PAW PRINT' : ''})`).join(', '));
  if (r.allies?.length) out.push(PT.company(r));
  out.push(`You: ${r.hp}/${st.maxHp} Health, ${Math.floor(r.mana)}/${st.maxMana} mana${r.ward > 0 ? `, ${r.ward} Guard` : ''}${st.range ? ', a ranged weapon (shoot)' : ''}. Your bar: ${PT.g.barAbilities(G.save, st).filter(Boolean).map(a => `${a.name} (${r.cds[a.id] > 0 ? 'ready in ' + r.cds[a.id] : r.kcds[a.id] > 0 ? r.kcds[a.id] + ' kills off' : a.mana > r.mana ? 'not enough mana' : 'ready'}, ${a.mana} mana)`).join(', ')}.`);
  const was = PT.logRun === r ? r.log.lastIndexOf(PT.logLast) : -1; const L = r.log.slice(was + 1).slice(-14).map(l => l.msg); PT.logRun = r; PT.logLast = r.log.at(-1); if (L.length) out.push('Log: ' + L.join(' / '));
  out.push("Actions: walk <x,y> (stops when something comes into view) ; walk on (heads for somewhere new) ; step <direction> ; use <ability> [at x,y] ; shoot [at x,y] ; rest ; fight (plays out the rest of the floor)");
  return out.join('\n');
}

// One turn. Returns what went wrong (starting with !), or a reason to stop and look before going on.
function ringAct([verb, arg, DIRS]) {
  const G = GQ.G, r = G.run, g = PT.g; if (!r || r.over) return "!You aren't in the ring, or in a dungeon."; const sh = r.arena || { short: true }; if (!document.getElementById('modal').hidden) return '!A panel is open.';
  const q = r.map.ring || { x: 1, y: 1 }, b = sh.boss || {}, st = G.stats, at = (x, y) => y * r.map.w + x, [what, spot] = arg.toLowerCase().split(/ (?:at|on) (?=\d)/), xy = /^(\d+)\s*,\s*(\d+)$/.exec((spot || (verb === 'shoot' ? arg.replace(/^at /, '') : '')).trim());
  const to = xy && { x: q.x + +xy[1] - 1, y: q.y + +xy[2] - 1 }, foe = to ? g.monAt(to.x, to.y) : null, marks = new Set(r.warn || []), open = !!b.open, n = r.log.length; const way = to && !foe && verb === 'use' && g.barAbilities(G.save, st).find(a => a && a.name.toLowerCase().startsWith(what.trim())), blind = way && g.needsDir(way) && !g.aimed(way) ? [Math.sign(to.x - r.p.x), Math.sign(to.y - r.p.y)] : null; if (to && !foe && !blind) return `!There's nothing to hit at ${arg.match(/\d+\s*,\s*\d+/)[0]}.`;
  const why = () => r.log.length > n ? r.log.at(-1).msg : ''; let ok = false; r.acts = (r.acts || 0) + 1; PT.secs = (PT.secs || 0) + (r.arena?.lesson ? 5 : 1.6); /* a puzzle takes some thinking */
  if (verb === 'walk') { // a few steps at once, like tapping the floor, until there's something to look at
    const to = /^(\d+)\s*,\s*(\d+)$/.exec(arg.trim()); if (!r.arena && /^on$/i.test(arg.trim())) { const near = () => r.monsters.filter(m => r.vis[at(m.x, m.y)]).length, k = near(); for (let i = 0; i < 40; i++) { const c = PT.a.autoChoice({}, [], {}, false); r.autoTurn = -9; if (c.step === 'enter' || c.stop === 'explored') return "STOP You've been everywhere you can get to on this floor, and you're at the way out."; if (c.stop) return 'STOP There\'s nowhere new you can get to from here.'; if (!Array.isArray(c.step)) return 'STOP Somebody\'s close.'; const hp = r.hp; if (!g.move(c.step[0], c.step[1])) return 'STOP'; r.fx = []; if (r.over || r.hp < hp || near() > k) break; } dispatchEvent(new Event('resize')); return near() > k ? 'STOP Somebody comes into view.' : ''; }
    if (!sh.short || !to) return '!walk <x,y>.'; const [tx, ty] = [+to[1], +to[2]], hp = r.hp, sees = () => r.monsters.filter(m => r.vis[at(m.x, m.y)]).length, up = () => r.monsters.filter(m => m.awake && r.vis[at(m.x, m.y)]).length; let n = sees(); const chased = up(), most = chased ? 3 : 40; // with something after you, a few steps at most
    for (let i = 0; i < most && !(r.p.x === tx && r.p.y === ty); i++) { const d = g.distMap(); let c = { x: tx, y: ty }, k = d[at(tx, ty)]; if (!(k > 0)) return "!You can't get to that square."; while (k > 1) { const t = g.DIRS.map(([x, y]) => ({ x: c.x + x, y: c.y + y })).find(t => d[at(t.x, t.y)] === k - 1); c = t; k--; }
      if (g.monAt(c.x, c.y)) return 'STOP There\'s somebody in the way.'; if (!g.move(c.x - r.p.x, c.y - r.p.y)) return 'STOP You can\'t get any closer.'; r.fx = []; if (r.over) return 'STOP'; if (up() > chased) return "STOP They've noticed you."; if (r.hp < hp) return 'STOP Something hit you.'; if (sees() > n) return 'STOP You see more of them.'; n = sees(); }
    dispatchEvent(new Event('resize')); return ''; }
  if (verb === 'rest') ok = g.wait();
  else if (verb === 'step') { const d = DIRS[arg.toLowerCase().replace(/!$/, '').trim().replace(/\s+/g, '-')]; if (!d) return `!Step which way? ${Object.keys(DIRS).join(', ')}.`;
    if (!arg.endsWith('!') && (r.warn || []).some(w => !w.line && w.t <= 1 && w.tiles.includes(at(r.p.x + d[0], r.p.y + d[1]))) && !g.monAt(r.p.x + d[0], r.p.y + d[1])) return `STOP That square's red, and it goes off right after you step on it. If you mean it, 'step ${arg}!'.`; ok = g.move(d[0], d[1]); if (!ok) return `!You can't go that way. ${why()}`; }
  else if (verb === 'shoot') { const t = g.bowTargets(), m = foe || (t.includes(b) ? b : t[0]); if (!st.range) return "!You haven't got a ranged weapon on."; if (!m || !t.includes(m)) return `!Nothing you can shoot from here${r.monsters.some(m => g.cheb(m, r.p) <= st.range) ? ": something solid's in the way" : ''}.`; ok = g.shootAt(m); }
  else { const a = g.barAbilities(G.save, st).find(a => a && a.name.toLowerCase().startsWith(what.trim())); if (!a) return `!No "${what}" on your bar.`;
    let dir; if (g.aimed(a)) { const t = g.targetsFor(a); dir = foe || (t.includes(b) ? b : t[0]); if (!dir || !t.includes(dir)) return `!You can't reach anything with ${a.name} from here${r.monsters.some(m => g.cheb(m, r.p) <= (a.range || 1)) ? ": something solid's in the way" : ''}.`; }
    else if (blind) dir = blind; else if (g.needsDir(a)) { const near = g.DIRS.filter(([x, y]) => g.monAt(r.p.x + x, r.p.y + y)), m = foe || b, d = [Math.sign(m.x - r.p.x), Math.sign(m.y - r.p.y)]; dir = near.find(([x, y]) => x === d[0] && y === d[1]) || (foe ? d : near[0]); if (!dir) return `!Which way? Use ${a.name} at x,y to point it at somebody.`; }
    ok = g.useAbility(a, dir); if (!ok) return `!${why() || a.name + " didn't work."}`; }
  // Hoods sliding about are something you watch, so he gets told what a player would see.
  const slid = sh.hoods ? r.fx.filter(f => f.slide && f.bow).map(f => `the hood at ${f.slide[0][0] - q.x + 1},${f.slide[0][1] - q.y + 1} slides to ${f.slide[1][0] - q.x + 1},${f.slide[1][1] - q.y + 1}`) : [];
  r.fx = []; dispatchEvent(new Event('resize'));
  if (r.over) return 'STOP';
  if (sh.short) { if (PT.upRun !== r) { PT.up = new WeakSet(); PT.upRun = r; } let grew = 0; for (const m of r.monsters) if (m.awake && r.vis[at(m.x, m.y)] && !PT.up.has(m)) { PT.up.add(m); grew++; } return grew ? `STOP ${grew} more after you.` : ''; }
  if (sh.lesson) return '';
  const new_ = r.warn.some(w => !marks.has(w) && (w.line ? !w.blocked : w.tiles.includes(at(r.p.x, r.p.y))));
  if (slid.length) return `STOP You see ${slid.join(', and ')}.`;
  return new_ ? 'STOP You see the floor light up under you, and stop to look.' : !open && b.open ? "STOP They're off balance." : '';
}
module.exports = { lessonLook, ringLook, floorLook, handLook, ringAct, DIRS };
