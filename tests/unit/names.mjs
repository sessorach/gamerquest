// Every name the code uses exists somewhere. A misspelt call only breaks when a player presses that button.
// Needs eslint on the machine, and says so when it isn't there.
import { spawnSync } from 'child_process'; import fs from 'fs'; import path from 'path';
const R = new URL('../../', import.meta.url).pathname;
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const browser = 'window document localStorage console setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame performance fetch addEventListener removeEventListener location history navigator Image AudioContext Blob URL URLSearchParams Event matchMedia getComputedStyle innerWidth innerHeight devicePixelRatio structuredClone crypto FileReader ResizeObserver OffscreenCanvas scrollTo prompt confirm GQ_SAVE_FAILED GQ_UNLOCK_ALL';
const cfg = path.join(R, `.names-${process.pid}.config.mjs`);
fs.writeFileSync(cfg, `export default [{ files: ['**/*.js'], languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: Object.fromEntries(${JSON.stringify(browser)}.split(' ').map(k => [k, 'readonly'])) }, rules: { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-const-assign': 'error', 'no-unreachable': 'error' } }];`);
const r = spawnSync('eslint', ['--no-config-lookup', '-c', cfg, '-f', 'json', 'js'], { cwd: R, encoding: 'utf8', maxBuffer: 1e8 }); fs.rmSync(cfg, { force: true });
if (r.error?.code === 'ENOENT') console.log('ok skipped: eslint is not installed here');
else { let out = null; try { out = JSON.parse(r.stdout); } catch { /* reported below */ }
  const bad = (out || []).flatMap(f => f.messages.filter(m => m.severity === 2).map(m => `${path.basename(f.filePath)}:${m.line} ${m.message}`));
  ok(!!out && out.length > 20, `checked ${out?.length} files ${r.stderr.slice(0, 200)}`); ok(!bad.length, 'no unknown names ' + bad.join('; ')); }
