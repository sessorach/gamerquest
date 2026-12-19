const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const D = {}; for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
const bad = []; const chk = (c, m) => { if (!c) bad.push(m); };
const SUP = new Set([...Object.keys(D.buildings.supplies), 'gold']), CONS = new Set(Object.keys(D.items.consumables));
const UP = D.town.carpenter.upgrades;
for (const [id, d] of Object.entries(D.dungeons)) {
  chk(!d.requires || D.dungeons[d.requires], `dungeon ${id} requires ${d.requires}`);
  (d.floors || []).forEach((f, i) => { for (const m of Object.keys(f.spawn || {})) chk(D.monsters[m], `dungeon ${id} floor ${i} spawns ${m}`); if (f.boss) chk(D.monsters[f.boss], `${id} boss ${f.boss}`); });
}
for (const [id, m] of Object.entries(D.monsters)) {
  for (const k of ['summon', 'escort']) if (m[k]) chk(D.monsters[m[k].id], `monster ${id} ${k} ${m[k].id}`);
  if (m.unique) chk(D.gear.uniques[m.unique.id], `monster ${id} unique ${m.unique.id}`);
}
for (const [id, u] of Object.entries(D.gear.uniques)) chk(D.gear.bases[u.base], `unique ${id} base ${u.base}`);
for (const [id, u] of Object.entries(UP)) {
  for (const k of Object.keys(u.cost || {})) chk(SUP.has(k), `upgrade ${id} cost ${k}`);
  if (u.requires) chk(UP[u.requires], `upgrade ${id} requires ${u.requires}`);
}
for (const [id, b] of Object.entries(D.buildings.buildings)) for (const k of Object.keys(b.cost || {})) chk(SUP.has(k), `building ${id} cost ${k}`);
for (const [id, c] of Object.entries(D.farm.crops)) { for (const k of Object.keys({ ...c.seed, ...c.gives })) chk(SUP.has(k) || CONS.has(k), `crop ${id} ${k}`); if (c.requires) chk(D.dungeons[c.requires], `crop ${id} requires ${c.requires}`); }
for (const [id, m] of Object.entries(D.cooking.meals)) for (const k of Object.keys(m.cost || m.needs || {})) chk(SUP.has(k), `meal ${id} ${k}`);
for (const k of Object.keys(D.farm.chores)) chk(UP[k], `chore ${k} has no upgrade`);
for (const [id, q] of Object.entries(D.quests)) {
  const g = q.goal || {};
  if (g.dungeon) chk(D.dungeons[g.dungeon], `quest ${id} dungeon ${g.dungeon}`);
  if (g.monster) chk(D.monsters[g.monster], `quest ${id} monster ${g.monster}`);
  if (g.supply) chk(SUP.has(g.supply), `quest ${id} supply ${g.supply}`);
  for (const c of q.reward?.classes || []) chk(D.classes[c], `quest ${id} class ${c}`);
  if (q.after) chk(D.quests[q.after], `quest ${id} after ${q.after}`);
  if (q.needs?.class) chk(D.classes[q.needs.class], `quest ${id} needs ${q.needs.class}`);
  if (q.reward?.upgrade) chk(UP[q.reward.upgrade] || ['board', 'workshop'].includes(q.reward.upgrade), `quest ${id} upgrade ${q.reward.upgrade}`);
}
for (const [id, b] of Object.entries(D.bounties.dungeons)) { chk(D.dungeons[id], `bounty dungeon ${id}`); for (const h of b.hunts || []) chk(D.monsters[h.monster], `bounty ${id} hunt ${h.monster}`); }
for (const f of D.town.folk) { if (f.needs) chk(UP[f.needs] || ['board', 'workshop'].includes(f.needs), `folk ${f.id} needs ${f.needs}`); for (const c of f.gives || []) chk(D.classes[c], `folk ${f.id} gives ${c}`); }
for (const [id, c] of Object.entries(D.fishing.catches)) if (c.after) chk(D.fishing.milestones.some(m => m.id === c.after), `catch ${id} after ${c.after}`);
for (const [id, m] of Object.entries(D.monsters)) chk(D.sprites.monsters?.[id], `monster ${id} has no sprite`);
for (const id of Object.keys(D.buildings.supplies)) chk(D.buildings.supplies[id].name, `supply ${id} no name`);
// Text checks across all data
const txt = JSON.stringify(D);
for (const [re, why] of [[/\b1[–-]8\b/, 'keys 1-8'], [/eight (ability )?slots/i, '8 slots'], [/east of town/i, 'east of town'], [/\bworn\b/i, '"worn" (say equipped)'], [/\bshield\b/i, '"shield" (say Guard)'], [/\breroll/i, 'reroll'], [/\bSmite\b/, 'Smite'], [/undefined|NaN/, 'undefined/NaN']])
  { const m = txt.match(new RegExp('.{0,60}' + re.source + '.{0,40}', re.flags + 'g')); if (m) for (const x of m.slice(0, 4)) bad.push(`text (${why}): ${x}`); }
console.log(bad.length ? bad.join('\n') : 'all good');
