// Biscuit's play tool reaches into the game's modules by name (PT.a is js/auto.js and so on). Every name it uses has to still be there,
// or his games break halfway through and nobody finds out until he says so.
import fs from 'fs';
const R = new URL('../../', import.meta.url).pathname, src = ['harness', 'ring'].map(f => fs.readFileSync(`${R}tools/petgamer/${f}.cjs`, 'utf8')).join('\n');
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
const mods = Object.fromEntries([...src.matchAll(/(\w+)(?::| \|\|=) await import\('\.\/(js\/\w+\.js)'\)/g)].map(m => [m[1], m[2]]));
ok('found the modules it uses', Object.keys(mods).length >= 8, JSON.stringify(mods));
for (const [k, file] of Object.entries(mods)) {
  const js = fs.readFileSync(R + file, 'utf8'), names = new Set([...js.matchAll(/export (?:async )?(?:const|let|function\*?) (\w+)/g)].map(m => m[1]));
  for (const m of js.matchAll(/export \{([^}]*)\}/g)) for (const n of m[1].split(',')) names.add(n.trim().split(' as ').pop());
  const used = [...new Set([...src.matchAll(new RegExp(`PT\\.${k}\\.(\\w+)`, 'g'))].map(m => m[1]))], gone = used.filter(n => !names.has(n));
  ok(`${file}: everything it uses is there (${used.length})`, !gone.length, gone.join(', '));
}
