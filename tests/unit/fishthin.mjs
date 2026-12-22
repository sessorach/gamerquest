// Fishing spots thin out in long dungeons like everything else does, so a run in a 28-floor fen isn't 90 catches.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const { stretchDungeons, SPOT_OF } = await import(R + 'js/scale.js'), DS = Object.entries(D.dungeons), was = structuredClone(D.fishing.spots), floors = Object.fromEntries(DS.map(([k, d]) => [k, d.floors.length]));
stretchDungeons(); stretchDungeons(); // twice changes nothing more
for (const [map, key] of Object.entries(SPOT_OF)) { const at = DS.filter(([, d]) => d.map === map); ok(at.length === 1, `${key}: one dungeon has these waters`);
  const [id, d] = at[0], before = was[key].chance * (floors[id] - 1), now = D.fishing.spots[key].chance * (d.floors.length - 1); ok(Math.abs(before - now) < 0.01, `${id}, ${d.floors.length} floors: ${now.toFixed(1)} spots a run, as it was at ${floors[id]}`); ok(now >= 2, 'still enough for the Fisher\'s challenge'); }
