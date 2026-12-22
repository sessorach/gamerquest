// Idle on a floor with a locked chest: it never gets stuck on the chest, finds the key, and opens it.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons(); // the later dungeons at their real length
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), { autoChoice } = await import(R + 'js/auto.js');
const boards = Object.values(D.bounties.dungeons).flatMap(d => d.objectives || []), cache = [...D.bounties.objectives, ...boards].find(o => o.kind === 'cache');
let runs = 0, opened = 0, stuck = 0, seenLocked = 0;
for (const dun of ['warren', 'briarwood', 'mine', 'grove']) for (let n = 0; n < 12; n++) {
  const s = sv.newSave(); s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; g.G.save = s;
  s.found = { [dun]: { ...cache, floor: 0 } };
  g.startRun(dun); const r = g.G.run; runs++;
  if (!r.chest) { console.log('FAIL no chest on floor 1 of ' + dun); continue; }
  Object.defineProperty(r, 'hp', { get: () => 9999, set() {} }); // can't die: this is about finding the way, not surviving
  let turns = 0;
  while (g.G.run === r && !r.over && r.floor === 0 && turns++ < 3000) {

    const c = autoChoice({}, null, {}, true);
    if (c.stop) break;
    if (c.step === 'enter') g.interact(); else if (c.shot) g.shootAt(c.shot); else g.move(c.step[0], c.step[1]);
  }
  if (r.objective.seenChest) seenLocked++;
  if (r.objective.done) opened++;
  if (r.floor === 0) stuck++;
}
console.log(stuck ? `FAIL Idle got stuck on ${stuck} of ${runs} floors` : `ok Idle got off all ${runs} floors`);
console.log(opened < runs ? `FAIL opened only ${opened} of ${runs} chests` : `ok opened all ${runs} chests, after finding ${seenLocked} of them locked`);
process.exit(0);
