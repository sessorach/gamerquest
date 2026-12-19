const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + "js/save.js");
const store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const s = sv.newSave(); s.upgrades.push('hoe');
// thresher at 6,20 with plots around and a mill below; hopper between a mill below and a bin above
s.buildings = [
  ...[[5,19],[6,19],[7,19],[5,20],[7,20],[5,21],[7,21]].map(([x,y],i) => ({ uid: 'p'+i, id: 'plot', x, y })),
  { uid: 't', id: 'thresher', x: 6, y: 20 }, { uid: 'm', id: 'mill', x: 6, y: 21 },
  { uid: 'm2', id: 'mill', x: 9, y: 24 }, { uid: 'h', id: 'hopper', x: 9, y: 23 }, { uid: 'b', id: 'bin', x: 9, y: 22 }];
store['gamerquest-slot-1'] = JSON.stringify(s);
const m = sv.loadSave(1); const d = id => m.buildings.find(b => b.uid === id)?.dir;
console.log((d('t') === 2 ? 'ok   ' : 'FAIL ') + 'thresher aimed at the mill below: ' + d('t'));
console.log((d('h') === 0 ? 'ok   ' : 'FAIL ') + 'hopper aimed at the bin above: ' + d('h'));
