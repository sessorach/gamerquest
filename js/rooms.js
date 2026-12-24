// Rooms you can walk into: your cottage and the museum. A room looks like a
// small town to the rest of the code (rows, block, folk, p), so walking,
// clicking and talking work the same. Furniture (objs) opens a part of the
// cottage panel; museum cases (cases) show what you've donated, and walking
// into one donates. The room keeps the town you came from in 'outside'.
import { starsOf, lessonsOf } from './practical.js';
import { D } from './data.js';
import { entries as museumEntries } from './museum.js';
import { vaultSize, setLimit } from './gear.js';
import { hasRod, fishOf } from './fishing.js';
import { special } from './cooking.js';
import { hasUp } from './gold.js';

export const ROOMS = new Set(['home', 'museum', 'market', 'tavern', 'upstairs']);

function shell(w, h, door) {
  const rows = [];
  for (let y = 0; y < h; y++) {
    let r = '';
    for (let x = 0; x < w; x++) r += y === 0 || x === 0 || x === w - 1 || y === h - 1 ? (y === h - 1 && x === door ? 'D' : '#') : '.';
    rows.push(r);
  }
  return rows;
}
function finish(id, rows, objs, cases, folk, outside, labels = []) {
  const h = rows.length, w = rows[0].length, block = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === '#') block[y * w + x] = 1;
  for (const o of [...objs, ...cases, ...folk]) block[o.y * w + o.x] = 1;
  const door = rows[h - 1].indexOf('D');
  return { room: id, w, h, rows, block, place: new Array(w * h).fill(null), bld: new Array(w * h).fill(null), buildings: [],
    objs, cases, folk, labels, outside, p: { x: door, y: h - 2 }, msg: '', say: null, said: {}, marks: [] };
}

// Your cottage. Each piece of furniture opens its own panel of the cottage;
// the ones Tobin hasn't built yet stand faint, with a note.
function cottage(s, outside) {
  const rows = shell(13, 8, 6), F = (x, y, cell, color, name, tab, extra = {}) => ({ x, y, cell, color, name, tab, ...extra });
  const objs = [
    F(1, 1, [6, 8], '#b08a60', 'Bed', null, { says: "You could sleep, but the dungeons won't clear themselves." }),
    F(3, 1, [10, 9], '#c8d8e0', 'Mirror', 'look'),
    F(5, 1, null, '#4fe3c1', 'Gear stand', 'gear', { you: true }),
    F(7, 1, [8, 9], '#a07850', 'Gear rack', 'sets', setLimit(s) ? {} : { ghost: "Tobin can build you a gear rack, to keep whole gear sets ready." }),
    F(6, 3, [2, 8], '#8a6a48', 'Table', null, { says: "Tobin's latest bill is pinned under a mug. It's itemised." }),
    F(2, 5, [10, 8], '#b0a090', 'Loot bucket', 'bucket', s.upgrades?.includes('shelves') || globalThis.GQ_UNLOCK_ALL ? { heap: (s.stash || []).length } : { ghost: 'Tobin can build you a loot bucket, for picking what sells by rarity, slot, level or price.' }),
    F(4, 5, [9, 6], '#c0a060', 'Storage chest', 'saved', vaultSize(s) ? { heap: (s.vault || []).length } : { ghost: 'Tobin can build you a storage chest, for gear you want to keep for good.' }),
    F(11, 3, [3, 7], '#a07850', 'Shelf', 'shelf', { potions: true }),
  ];
  // A certificate for every class you've passed all three lessons of at the Practical.
  const certs = Object.keys(D.practical.classes).filter(c => starsOf(s, c) === lessonsOf(c).length).map(c => D.classes[c].name);
  if (certs.length) objs.push(F(9, 1, [2, 10], '#f0e6c8', certs.length > 1 ? 'Certificates' : 'Certificate', null, { says: certs.length > 3 ? `${certs.length} of them now, all in the same handwriting. The ${certs.at(-1)} one's still a bit crooked.` : `"Has passed the Practical." ${certs.join(', ')}. It's hung a bit crooked.` }));
  if (hasRod(s)) objs.push(F(11, 1, D.fishing.fishIcon, '#a8e0f0', 'Creel and trophies', 'fish', { creel: fishOf(s).creel.length }));
  const wheel = !!s.upgrades?.includes('chorewheel') || globalThis.GQ_UNLOCK_ALL;
  objs.push(F(9, 5, 'px:gadgets', '#d0b070', 'Switchboard', null, wheel ? { page: 'chores' } : { ghost: "Tobin can build you a switchboard, for little machines that get chores done whenever you come home." }));
  objs.push(F(11, 5, 'px:stairs', '#b08a60', 'Stairs', null, hasUp(s, 'stairs') ? { room: 'upstairs' } : { page: 'upstairs' }));
  return finish('home', rows, objs, [], [], outside);
}

// Upstairs: a room for whatever you've bought for it (data/gold.json), none of
// which does anything. The catalogue is where you buy more.
function upstairs(s, outside) {
  const have = D.gold.upstairs.rooms.filter(r => hasUp(s, r.id));
  const objs = have.filter(r => r.x != null).map(r => ({ x: r.x, y: r.y, cell: r.cell || null, color: r.color, name: r.name, you: r.you, picks: r.says }));
  objs.push({ x: 1, y: 1, cell: [2, 10], color: '#c8a060', name: 'Catalogue', page: 'upstairs' });
  const t = finish('upstairs', shell(13, 7, 6), objs, [], [], outside);
  if (hasUp(s, 'rug')) t.rug = { x: 4, y: 2, w: 5, h: 3 };
  return t;
}

// The museum: one long room, the wings in rows of glass cases with walkways
// between, and Ottilie at her desk by the far wall.
const WINGS = ['fish', 'junk', 'relics', 'curios', 'beasts', 'feats'];
const RUN = 22; // cases in a row
export function caseSprite(wing, id) {
  if (wing === 'fish' || wing === 'junk') { const c = D.fishing.catches[id]; return [c.icon || (c.kind === 'junk' ? D.fishing.junkIcon : D.fishing.fishIcon), c.color || '#c8b8a0']; }
  if (wing === 'beasts') { const m = D.monsters[id]; return [D.sprites.monsters[id], m.color, m.glyph]; }
  if (wing === 'relics') { const u = D.gear.uniques[id]; return [D.sprites.gear[u.base], D.gear.rarity.unique.color]; }
  if (wing === 'feats') { const [mode, did] = id.split(':'), b = D.dungeons[did].floors.at(-1).boss; return [D.sprites.monsters[b], D.museum.challenges[mode].color, D.monsters[b].glyph]; }
  const sp = D.buildings.supplies[id];
  return [sp.icon || [1, 11], sp.color || '#c0b090']; // the supply's own icon
}
function museum(s, outside) {
  // Pairs of case rows back to back, each pair between two walkways.
  // Lay the wings out first, row by row, then size the room to fit: it grows as the wings do.
  const placed = [];
  let row = 0, col = 0;
  for (const wing of WINGS) {
    const list = museumEntries(s, wing);
    if (col && col + 1 + list.length > RUN) { row++; col = 0; }
    else if (col) col++;
    list.forEach((e, i) => {
      if (col >= RUN) { row++; col = 0; }
      placed.push({ row, col, wing, e, first: i === 0 });
      col++;
    });
  }
  const caseRow = r => 2 + Math.floor(r / 2) * 3 + (r % 2);
  const w = RUN + 4, h = Math.max(19, caseRow(row) + 4), rows = shell(w, h, Math.floor(w / 2));
  const cases = [], labels = [];
  for (const { row: r, col: c, wing, e, first } of placed) {
    const y = caseRow(r), x = 2 + c;
    if (first) labels.push({ x, y: y + (r % 2 ? 1 : -1), text: D.museum.wings[wing].name, below: r % 2 === 1 });
    cases.push({ x, y, wing, ...e, sprite: caseSprite(wing, e.id) });
  }
  const objs = [{ x: 14, y: 1, cell: [2, 7], color: '#a07850', name: "Ottilie's desk", page: true }];
  const folk = D.town.folk.filter(f => f.room === 'museum').map(f => ({ ...f }));
  return finish('museum', rows, objs, cases, folk, outside, labels);
}

// The market: Peg's potion shelves and counter at the front, the smith's
// forge out back. Walking into a shelf buys one; the counter and the smith
// open the market page. The stand shows whatever the smith last made you.
function market(s, outside) {
  const rows = shell(13, 8, 6), C = D.sprites.consumables, forge = !!s.upgrades?.includes('forge');
  const objs = [
    { x: 2, y: 1, cell: [3, 7], color: '#a07850', name: 'Health Potions', buy: 'health', stock: C.health, stockColor: D.items.consumables.health.color },
    { x: 4, y: 1, cell: [3, 7], color: '#a07850', name: 'Mana Potions', buy: 'mana', stock: C.mana, stockColor: D.items.consumables.mana.color },
    { x: 6, y: 1, cell: [3, 7], color: '#a07850', name: 'Escape Scrolls', buy: 'escape', stock: C.escape, stockColor: D.items.consumables.escape.color },
    { x: 4, y: 3, cell: [2, 7], color: '#8a6a48', name: 'Counter', mtab: 'shop' },
    { x: 11, y: 1, cell: [6, 19], color: forge ? '#e07a3a' : '#6a5a50', name: 'Forge', mtab: 'smith', ...(forge ? { fire: true } : { ghost: 'A cold forge. Tobin could get it going again, and the smith would come back.' }) },
  ];
  const last = forge && [...(s.stash || []), ...Object.values(s.equip || {})].find(it => it?.uid === s.smithLast);
  if (forge) objs.push({ x: 9, y: 4, cell: [2, 10], color: '#6a5a40', name: 'Display stand', mtab: 'smith', show: last || null });
  const folk = D.town.folk.filter(f => f.room === 'market' && (!f.needs || s.upgrades?.includes(f.needs))).map(f => ({ ...f }));
  return finish('market', rows, objs, [], folk, outside);
}

// The Leaky Kettle: Hilde behind the bar, the stove and the menu board open her
// cooking page, and the pantry shows what you've brought her.
function tavern(s, outside) {
  const rows = shell(13, 8, 6), sp = s.upgrades?.includes('tavern') ? special(s) : null;
  const pantry = Object.entries(D.buildings.supplies).filter(([k, v]) => (v.ingredient || ['fish', 'veg', 'eggs', 'honey'].includes(k)) && s.supplies?.[k])
    .map(([k, v]) => `${s.supplies[k]} ${v.name}`).join(', ');
  const objs = [
    { x: 2, y: 1, cell: [2, 10], color: '#c8a060', name: 'Menu board', page: 'tavern', note: sp ? 'special' : '' },
    { x: 11, y: 1, cell: [6, 19], color: '#e07a3a', name: 'Stove', page: 'tavern', fire: true },
    { x: 8, y: 1, cell: [3, 7], color: '#a07850', name: 'Pantry', says: pantry ? `Hilde's pantry: ${pantry}.` : 'Empty shelves. Hilde cooks with Fish, Vegetables, Eggs, Honey and what the dungeons drop.' },
    { x: 4, y: 3, cell: [2, 7], color: '#8a6a48', name: 'Bar', page: 'tavern' },
    { x: 5, y: 3, cell: [2, 7], color: '#8a6a48', name: 'Bar', page: 'tavern' },
    { x: 6, y: 3, cell: [2, 7], color: '#8a6a48', name: 'Bar', page: 'tavern' },
    { x: 2, y: 5, cell: [2, 8], color: '#8a6a48', name: 'Table', says: 'Someone has carved "GRK WOZ ERE" into it. The Warren is closer than you\'d like.' },
    { x: 10, y: 5, cell: [2, 8], color: '#8a6a48', name: 'Table', says: 'A half-finished game of dice. Nobody wants to admit they were losing.' },
  ];
  const folk = D.town.folk.filter(f => f.room === 'tavern').map(f => ({ ...f }));
  return finish('tavern', rows, objs, [], folk, outside);
}

export function makeRoom(id, s, outside) { return id === 'home' ? cottage(s, outside) : id === 'market' ? market(s, outside) : id === 'tavern' ? tavern(s, outside) : id === 'upstairs' ? upstairs(s, outside) : museum(s, outside); }
export const objAt = (t, x, y) => t.objs?.find(o => o.x === x && o.y === y);
export const caseAt = (t, x, y) => t.cases?.find(c => c.x === x && c.y === y);
