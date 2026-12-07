// Stamps a copy of the game for publishing: every module import, and the page's
// script tag, gets ?v=<version>, so a browser can't mix a cached old file with
// new ones (a missing export stops the whole game). data.js passes the same
// stamp on to the data files and the sprite sheet.
//   node tools/stamp.mjs <folder> <version>
import fs from 'node:fs';
import path from 'node:path';

const [dir, version] = process.argv.slice(2);
if (!dir || !version) { console.error('usage: node tools/stamp.mjs <folder> <version>'); process.exit(1); }
const v = `?v=${encodeURIComponent(version)}`;

const edit = (file, fn) => {
  const p = path.join(dir, file), was = fs.readFileSync(p, 'utf8'), now = fn(was);
  if (now === was) throw new Error(`nothing to stamp in ${file}`);
  fs.writeFileSync(p, now);
};
for (const f of fs.readdirSync(path.join(dir, 'js')).filter(f => f.endsWith('.js'))) {
  if (!/from '\.\/[\w-]+\.js'/.test(fs.readFileSync(path.join(dir, 'js', f), 'utf8'))) continue;
  edit(`js/${f}`, s => s.replace(/from '(\.\/[\w-]+\.js)'/g, `from '$1${v}'`));
}
edit('index.html', s => s.replace('src="js/ui.js"', `src="js/ui.js${v}"`));
console.log(`stamped ${dir} with ${v}`);
