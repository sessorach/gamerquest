const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
const rg = await import(R + 'js/ridge.js'), sv = await import(R + 'js/save.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
ok(Object.values(D.ridge.towers).every(t => t.paths?.length === 2), 'every tower kind has two paths');
const s = sv.newSave(); const r = rg.ridgeOf(s);
for (const t of Object.keys(D.ridge.towers)) r.towers.push({ type: t, lvl: Math.min(3, D.ridge.towers[t].levels.length) });
let sane = true;
for (let i = 0; i < r.towers.length; i++) for (const p of [null, ...D.ridge.towers[r.towers[i].type].paths.map(p => p.id)]) {
  rg.setPath(s, i, p); const st = rg.statsOf(r.towers[i]);
  if (!(st.every >= 1 && st.slow >= 0 && st.slow <= 0.9 && Object.values(st).every(v => typeof v !== 'number' || isFinite(v)))) { sane = false; console.log('bad', r.towers[i].type, p, st); }
}
ok(sane, 'every path on every kind gives sane numbers');
const a = r.towers.findIndex(c => c.type === 'archer');
rg.setPath(s, a, null); const plain = rg.statsOf(r.towers[a]);
rg.setPath(s, a, 'longbow'); const lb = rg.statsOf(r.towers[a]);
rg.setPath(s, a, 'volley'); const vo = rg.statsOf(r.towers[a]);
ok(lb.range === plain.range + 2 && lb.every === plain.every + 1 && vo.double && vo.dmg < plain.dmg, 'archer: Longbow reaches further, Volley shoots two');
rg.setPath(s, a, 'nonsense'); ok(r.towers[a].path === null, 'an unknown path goes back to plain');
rg.setPath(s, a, 'volley'); r.towers[a].lvl = 6; ok(rg.statsOf(r.towers[a]).dmg > vo.dmg, 'a path keeps scaling with levels');
// a fight still runs with paths on
const m = D.ridge.maps[0], placed = {}; m.pads.slice(0, 4).forEach((pad, i) => placed[pad.join ? pad.join(',') : pad] = i);
const f = rg.simulate(s, m, placed, 0); ok(f.done, 'a fight with paths set runs to the end');
console.log(bad ? `${bad} FAIL` : 'all ok');
