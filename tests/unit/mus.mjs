const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js');
const mu = await import(R + 'js/museum.js');
const s = sv.newSave(); let row = 0, col = 0; const RUN = 22;
for (const wing of ['fish', 'junk', 'relics', 'curios', 'beasts']) {
  const n = mu.entries(s, wing).length; if (col && col + 1 + n > RUN) { row++; col = 0; } else if (col) col++;
  for (let i = 0; i < n; i++) { if (col >= RUN) { row++; col = 0; } col++; }
  console.log(wing, n, 'ends row', row, 'col', col);
}
