// Every job you can find inside a dungeon has a name and a line on the job board, and says what it really pays.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
const { pickObjective, foundName, foundText } = await import(R + 'js/quests.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const seen = {}, rnd = Math.random;
for (const id of Object.keys(D.bounties.dungeons)) {
  const pool = [...D.bounties.objectives, ...(D.bounties.dungeons[id].objectives || [])], wrong = [];
  pool.forEach((_, i) => { let n = 0; Math.random = () => n++ ? 0 : (i + 0.5) / (pool.length + (D.bounties.dungeons[id].objectives || []).length);
    const o = pickObjective(id, null); Math.random = rnd; if (!o) return; seen[o.kind] = foundName(o);
    if (/undefined|null|\{|^The the|^[a-z]/.test(foundName(o)) || /undefined|null|\{/.test(foundText(o)) || !(o.reward.gold > 0)) wrong.push(`${foundName(o)}: ${foundText(o)}`); });
  ok(!wrong.length, `${id}: ${pool.length} jobs all have names ${wrong.slice(0, 3).join(' / ')}`);
}
ok(['return', 'home', 'slay', 'hunt', 'cache'].every(k => seen[k]), 'all five kinds: ' + Object.values(seen).join(', '));
process.exit(bad ? 1 : 0);
