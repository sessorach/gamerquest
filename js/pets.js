// Pets: strays you bring home from the dungeons, kept in a pet house in town.
// Each has a tiny bonus that scales with how happy it is. Mostly, they're for fun.
import { D, An } from './data.js';

const P = () => D.pets;
export const petsOf = s => (s.pets ||= []);
export const speciesOf = p => P().species[p.kind];
// Rare variants: own name and colour, bigger bonus.
export const rareOf = p => p.rare ? P().rare.kinds[p.rare] : null;
export const petName = p => { const sp = speciesOf(p), r = rareOf(p); return (r ? r.name + ' ' : '') + (sp?.name || ''); };
export const petColor = p => rareOf(p)?.color || speciesOf(p)?.color;
const petMult = p => rareOf(p) ? P().rare.mult : 1;
export const messOf = s => s.petMess || 0;
export function muckOut(s) { if (!messOf(s)) return false; s.petMess = 0; return true; }
// Room in the pet house: the best house you've built.
export const capacity = s => Math.max(0, ...Object.entries(P().houses).filter(([u]) => (s.upgrades || []).includes(u)).map(([, n]) => n));
export const houseBuilt = s => capacity(s) > 0;
// Strays only turn up where they live, once you have somewhere to keep them.
export const strayFor = (s, dungeonId) => {
  if (!houseBuilt(s)) return null;
  const kinds = Object.entries(P().species).filter(([, v]) => v.dungeon === dungeonId).map(([k]) => k);
  return kinds.length ? kinds[Math.floor(Math.random() * kinds.length)] : null;
};
const pickName = s => { const used = new Set(petsOf(s).map(p => p.name)), free = P().names.filter(n => !used.has(n)); const pool = free.length ? free : P().names; return pool[Math.floor(Math.random() * pool.length)]; };
const newToy = () => P().toys[Math.floor(Math.random() * P().toys.length)];
// Bring strays home. Any that don't fit wander off again.
export function adopt(s, kinds) {
  const lines = []; // two of a kind that can't stay say it once
  for (const kind of kinds) {
    if (!P().species[kind]) continue;
    if (messOf(s) >= P().mess.full) { lines.push(`${An(P().species[kind].name.toLowerCase())} followed you home, took one sniff at the pet house and left. It needs mucking out.`); continue; }
    if (petsOf(s).length >= capacity(s)) { lines.push(`${An(P().species[kind].name.toLowerCase())} followed you home, but the pet house is full. It wandered off again.`); continue; }
    const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind, name: pickName(s), joy: P().start, fav: newToy(), groomed: false };
    if (Math.random() < P().rare.chance) { const ks = Object.keys(P().rare.kinds); p.rare = ks[Math.floor(Math.random() * ks.length)]; }
    petsOf(s).push(p); lines.push(`${p.rare ? 'A rare one! ' : ''}${An(petName(p).toLowerCase())} followed you home. It's in the pet house now. You've called it ${p.name}.`);
  }
  return [...new Set(lines)];
}
const clamp = n => Math.max(0, Math.min(100, Math.round(n)));
// What a pet's food costs, and whether you have it.
export const canFeed = (s, p) => Object.entries(speciesOf(p).eats).every(([k, n]) => (s.supplies?.[k] || 0) >= n);
export function feed(s, p) {
  if (!canFeed(s, p) || p.joy >= 100) return false;
  for (const [k, n] of Object.entries(speciesOf(p).eats)) s.supplies[k] -= n;
  p.joy = clamp(p.joy + P().feed.gain); return true;
}
// Play: each pet has a favourite toy that changes after you find it.
export function play(s, p, toy) {
  if (p.played) return null;
  const right = toy === p.fav; p.played = true;
  p.joy = clamp(p.joy + (right ? P().play.right : P().play.wrong));
  if (right) p.fav = newToy();
  return right;
}
export function groom(s, p) { if (p.groomed) return false; p.groomed = true; p.joy = clamp(p.joy + P().groom.gain); return true; }
export function release(s, id) { const i = petsOf(s).findIndex(p => p.id === id); if (i < 0) return null; return petsOf(s).splice(i, 1)[0]; }
export function rename(s, id, name) { const p = petsOf(s).find(p => p.id === id); if (p && name.trim()) p.name = name.trim().slice(0, 20); }
// Each pet's bonus, scaled by happiness.
export function petEffects(s) {
  const e = {};
  for (const p of s.pets || []) { const sp = speciesOf(p); if (!sp) continue; for (const [k, v] of Object.entries(sp.run)) e[k] = (e[k] || 0) + v * p.joy / 100 * petMult(p); }
  return e;
}
// Floors cleared: happiness drops; you can play and groom again. The pet sitter feeds
// anyone below its line, if the food's there.
export function petTick(s, n, remind = true) {
  const ps = s.pets || []; if (!ps.length || n <= 0) return []; // a trip that cleared nothing isn't a day out
  const lines = [];
  s.petProg = (s.petProg || 0) + n; const drop = Math.floor(s.petProg / P().decayPerFloors); s.petProg -= drop * P().decayPerFloors;
  // Mess builds with every pet; a messy house makes them glum twice as fast.
  const M = P().mess; s.petMessProg = (s.petMessProg || 0) + n * ps.length; const dirt = Math.floor(s.petMessProg / M.perFloors); s.petMessProg -= dirt * M.perFloors;
  const before = messOf(s) >= M.bad;
  if ((s.upgrades || []).includes('chorepetclean') && s.chores?.chorepetclean !== false) { if (messOf(s) + dirt > 0) lines.push('The muck rake mucked out the pet house.'); s.petMess = 0; }
  else s.petMess = Math.min(M.full, messOf(s) + dirt);
  // Neglect stops at the floor: idling never costs you a pet, or all of its bonus.
  for (const p of ps) { p.joy = Math.max(Math.min(p.joy, P().joyFloor ?? 0), clamp(p.joy - drop * (before || messOf(s) >= M.bad ? 2 : 1))); p.played = false; p.groomed = false; }
  if ((s.upgrades || []).includes('chorepetplay') && s.chores?.chorepetplay !== false) { for (const p of ps) play(s, p, p.fav); lines.push('The toy box came out: every pet played with its favourite.'); }
  if ((s.upgrades || []).includes('chorepets') && s.chores?.chorepets !== false) {
    let fed = 0, groomed = 0, hungry = 0;
    for (const p of ps) {
      if (groom(s, p)) groomed++;
      while (p.joy < P().sitter.below && canFeed(s, p)) { feed(s, p); fed++; }
      if (p.joy < P().sitter.below) hungry++;
    }
    if (fed || groomed) lines.push(`The pet sitter groomed ${groomed} pet${groomed === 1 ? '' : 's'} and fed ${fed} meal${fed === 1 ? '' : 's'}.${hungry ? ` ${hungry} still want food you don't have.` : ''}`);
  }
  if (remind && messOf(s) >= M.bad) lines.push(messOf(s) >= M.full ? 'The pet house is filthy. No stray will move in until you muck it out.' : 'The pet house needs mucking out: the pets are getting glum twice as fast.');
  const sad = ps.filter(p => p.joy < 25);
  if (sad.length) lines.push(`${sad.map(p => p.name).join(', ')} ${sad.length === 1 ? 'is' : 'are'} miserable in the pet house.`);
  return lines;
}
