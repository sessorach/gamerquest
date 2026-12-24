const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
const pt = await import(R + 'js/pets.js'), sv = await import(R + 'js/save.js'), bl = await import(R + 'js/buildings.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
D.pets.rare.chance = 0; const s = sv.newSave();
ok(pt.capacity(s) === 0 && pt.strayFor(s, 'warren') === null, 'no strays before the pet house');
s.upgrades = ['pethouse']; ok(pt.capacity(s) === 1 && pt.strayFor(s, 'warren') === 'ratling', 'a pet house: room for 1, ratlings in the Warren');
ok(Object.keys(D.dungeons).every(d => !D.pets.species || true) && Object.values(D.pets.species).every(v => D.dungeons[v.dungeon] && D.sprites.monsters[v.sprite] && Object.keys(v.eats).every(k => D.buildings.supplies[k])), 'every species has a dungeon, a sprite and food that exists');
const lines = pt.adopt(s, ['ratling', 'wolfpup', 'cavebat']);
ok(s.pets.length === 1 && /full/.test(lines[1]) && /full/.test(lines[2]), 'strays that do not fit wander off');
const p = s.pets[0]; ok(p.joy === D.pets.start && p.name && p.fav, 'a new pet has a name, a mood and a favourite toy');
const e1 = bl.townEffects(s).run.goldFind || 0; ok(Math.abs(e1 - 0.01 * p.joy / 100) < 1e-9, 'a pet\'s bonus scales with happiness');
s.supplies = { scrap: 1 }; ok(pt.feed(s, p) && p.joy === 100 && !s.supplies.scrap, 'feeding costs its food and cheers it up');
ok(!pt.feed(s, p), 'no feeding a full pet');
p.joy = 50; const fav = p.fav, wrong = D.pets.toys.find(t => t !== fav); ok(pt.play(s, p, wrong) === false && p.joy === 56, 'the wrong toy helps a little');
ok(pt.play(s, p, fav) === null, 'one play a trip');
ok(pt.groom(s, p) && !pt.groom(s, p), 'one brush a trip');
const before = p.joy; pt.petTick(s, 9); ok(p.joy === before - 3 && !p.played && !p.groomed, 'clearing floors makes them glum and resets play and brushing');
p.played = false; p.fav = 'ball'; ok(pt.play(s, p, 'ball') === true, 'the favourite toy');
// sitter
s.upgrades.push('pethouse2', 'chorewheel', 'chorepets'); pt.adopt(s, ['wolfpup']); for (const q of s.pets) q.joy = 20; s.supplies = { scrap: 5, fish: 0 };
const ls = pt.petTick(s, 1); ok(s.pets[0].joy >= 60 && s.pets[1].joy < 60 && /pet sitter/.test(ls[0]) && /still want/.test(ls[0]), 'the pet sitter brushes and feeds from supplies, and says who went hungry');
ok(pt.release(s, s.pets[1].id) && s.pets.length === 1, 'letting a pet go');
// caps
s.upgrades.push('pethouse3', 'pethouse4'); ok(pt.capacity(s) === 4, 'the palatial house holds 4, and that is the cap');
// neglect stops at the floor
{ const f = sv.newSave(); f.upgrades = ['pethouse']; pt.adopt(f, ['ratling']); f.pets[0].joy = 60; pt.petTick(f, 1000); ok(f.pets[0].joy === 25 && f.pets.length === 1, 'neglect stops at 25 happiness, and the pet stays'); }
// mess
const m = sv.newSave(); m.upgrades = ['pethouse4']; pt.adopt(m, ['ratling', 'ratling']); m.pets.forEach(q => q.joy = 80);
pt.petTick(m, 100); ok(pt.messOf(m) === 50, 'two pets over 100 floors: 50 mess');
m.pets.forEach(q => q.joy = 80); const j = m.pets[0].joy; const ml = pt.petTick(m, 3); ok(m.pets[0].joy === j - 2 && ml.some(l => /mucking out/.test(l)), 'a messy house: glum twice as fast, and it says so');
m.petMess = 100; ok(/sniff/.test(pt.adopt(m, ['ratling'])[0]) && m.pets.length === 2, 'no stray moves into a filthy house');
ok(pt.muckOut(m) && pt.messOf(m) === 0 && !pt.muckOut(m), 'mucking out clears it');
m.upgrades.push('chorepetclean'); m.petMess = 70; const cl = pt.petTick(m, 12); ok(pt.messOf(m) === 0 && cl.some(l => /muck rake/.test(l)), 'the muck rake mucks out each trip');
m.upgrades.push('chorepetplay'); m.pets.forEach(q => { q.joy = 40; q.played = true; q.groomed = true; }); pt.petTick(m, 0); ok(m.pets.every(q => q.joy === 40 && q.played && q.groomed), 'a trip that cleared nothing changes nothing');
m.petProg = 0; m.petMess = 0; pt.petTick(m, 1); ok(m.pets.every(q => q.joy === 65 && q.played), 'the toy box: every pet plays with its favourite');
// rare
D.pets.rare.chance = 1; const r = sv.newSave(); r.upgrades = ['pethouse']; const rl = pt.adopt(r, ['ratling']); const rp = r.pets[0];
ok(rp.rare && /rare/i.test(rl[0]) && pt.petName(rp).startsWith(D.pets.rare.kinds[rp.rare].name) && pt.petColor(rp) === D.pets.rare.kinds[rp.rare].color, 'a rare stray: its own name and colour');
ok(Math.abs((bl.townEffects(r).run.goldFind || 0) - 0.01 * rp.joy / 100 * D.pets.rare.mult) < 1e-9, 'a rare pet\'s bonus is multiplied');
const two = pt.adopt(r, ['emberbat', 'emberbat']); ok(two.length === 1 && /^An ember bat followed/.test(two[0]), `two of a kind with no room say it once: ${two.join(' | ')}`);
console.log(bad ? `${bad} FAIL` : 'all ok');
