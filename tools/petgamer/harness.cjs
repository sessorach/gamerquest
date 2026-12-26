// A text version of the game, for our pet gamer (an agent that plays it like a player would).
// The server holds one browser with the pet's own save, which it writes to a file after every
// call, so the next session carries on. The client sends one or more actions, separated by ;
// and prints what a player would see. See README.md in this folder.
//   node harness.cjs serve <port> <run cap> <call cap> <save file> <log file>
//   node harness.cjs <port> <action; action; ...>
const http = require('http'), fs = require('fs'), ring = require('./ring.cjs');
const [, , a0, ...rest] = process.argv;
if (a0 !== 'serve') {
  const r = http.request({ host: '127.0.0.1', port: +a0, method: 'POST' }, res => { res.setEncoding('utf8'); res.on('data', d => process.stdout.write(d)); });
  r.on('error', e => console.log('The game is not running: ' + e.message)); r.end(rest.join(' '));
} else (async () => {
  const [port, runCap, cap] = rest.slice(0, 3).map(Number), [saveFile, file] = rest.slice(3), path = require('path'), REPO = path.resolve(__dirname, '../..');
  // Serve a copy of the game as it is right now, so the repo can be worked on while a session is running.
  const ROOT = fs.mkdtempSync(path.join(require('os').tmpdir(), 'petgamer-')); for (const k of ['index.html', 'js', 'data', 'assets']) fs.cpSync(path.join(REPO, k), path.join(ROOT, k), { recursive: true }); process.on('exit', () => fs.rmSync(ROOT, { recursive: true, force: true }));
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2' };
  const web = http.createServer((q, res) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(f, (e, d) => { res.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(e ? '' : d); }); });
  await new Promise(ok => web.listen(0, '127.0.0.1', ok));
  const { chromium } = require('playwright');
  const b = await chromium.launch({ handleSIGTERM: false }), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept(d.defaultValue()).catch(() => {})); // naming a layout: he takes the name it suggests
  const stored = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, 'utf8')) : {};
  await p.addInitScript(o => { if (!localStorage.getItem('petgamer')) { localStorage.setItem('petgamer', '1'); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }
    // Every banner is kept until the next look: they fade in a few seconds, and a player at the screen would've read them.
    window.PTban = []; addEventListener('DOMContentLoaded', () => { const b = document.getElementById('banner'); let last = ''; new MutationObserver(() => { const t = b.hidden ? '' : b.innerText.trim(); if (t && t !== last) window.PTban.push(t); last = t; }).observe(b, { attributes: true, childList: true, subtree: true }); }); }, stored);
  await p.goto(`http://127.0.0.1:${web.address().port}/`); await p.waitForTimeout(900);
  await p.evaluate(async () => { window.PT = { pr: await import('./js/practical.js'),
    // Which screen this is: the first line of whatever's open.
    where: () => { const m = document.getElementById('modal'); return !m.hidden && m.innerText.trim() ? m.innerText.trim().split('\n')[0] : GQ.G.run ? 'dungeon' : 'town'; },
    // Who you've summoned, and what each of them is up to. The page only draws this, over their heads.
    company: r => { const near = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)), name = m => m.name || m.def?.name || m.id; return 'With you: ' + r.allies.map(a => { const on = r.monsters.filter(m => near(m, a) <= (a.fly ? 0 : 1)).map(name), left = a.turns == null ? '' : `, ${a.turns} turns left`;
      return a.fly ? `Crow ${on.length ? `pecking ${on[0]}` : 'on your shoulder'}${left}` : `${a.name} (+ on a map), ${a.hp}/${a.max} Health${left}, ${on.length ? `up against ${on.join(' and ')}` : near(a, r.p) <= 2 ? 'beside you' : `${near(a, r.p)} tiles off`}`; }).join('; ') + '.'; },
    // The goose, the stew pot and any crosses on the map. The page only draws them.
    about: r => { const d = o => Math.max(Math.abs(o.x - r.p.x), Math.abs(o.y - r.p.y)), far = o => d(o) <= 1 ? 'beside you' : `${d(o)} tiles off`, q = r.goose, on = r.monsters.filter(m => m.goosed && r.vis[m.y * r.map.w + m.x]).map(m => m.name || m.id);
      const digs = r.items.filter(i => i.kind === 'dig').length;
      return [q && `Your goose is ${far(q)}${on.length ? `, seeing to ${on.join(' and ')}` : ''}${q.bread ? ', eating bread' : ''}.`, r.pot && `The stew pot is ${far(r.pot)}.`, digs && `Crosses on your map: ${digs}.`, (r.zones || []).some(z => z.kind === 'smoke' && d(z) <= z.radius) && "You're standing in your smoke.", ...(r.zones || []).filter(z => z.kind === 'bramble').map(z => `Brambles ${far(z)}.`), ...r.monsters.filter(m => m.swarmed > 0).map(m => `Bees all over ${m.name || m.def?.name || m.id}.`)].filter(Boolean).join(' '); },
    // Your buildings by name ("icehouse 2" is the second), and turning one toward a tile right beside it.
    hit: (s, n) => { const m = /^(.*?) (\d+)$/.exec(n.trim()), all = (s.buildings || []).filter(b => PT.b.defOf(b.id).name.toLowerCase().includes(m ? m[1] : n.trim())); return m ? all.slice(m[2] - 1, m[2]) : all; },
    face: (b, to) => { const d = PT.b.DIRS.findIndex(([x, y]) => b.x + x === to.x && b.y + y === to.y); if (d < 0 || !PT.b.aimed(b.id)) return false; b.dir = d; return true; },
    spots: t => { const o = []; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) o.push([x, y]); return o.sort((a, b) => (a[1] < 18) - (b[1] < 18)); }, pad: e => e.dataset.rgpad.includes(',') ? e.dataset.rgpad : (([w]) => `${e.dataset.rgpad % w},${Math.floor(e.dataset.rgpad / w)}`)(PT.D.ridge.maps.find(m => document.getElementById('modal').innerText.includes(m.name + ', level')).size), g: await import('./js/game.js'), a: await import('./js/auto.js'), k3: await import('./js/kits3.js'), r: await import('./js/render.js'), sc: await import('./js/scale.js'), t: await import('./js/town.js'), gear: await import('./js/gear.js'), sv: await import('./js/save.js'), b: await import('./js/buildings.js'), D: (await import('./js/data.js')).D }; });

  // What's on screen. Buttons are numbered so they can be pressed.
  // How each run ends, for telling the pet and for counting falls.
  await p.evaluate(() => { const was = GQ.G.onEnd; PT.ends = []; GQ.G.onEnd = k => { if (!GQ.G.run?.arena?.lesson) PT.ends.push(k); /* a lesson's only chalk */ was(k); }; });
  // A finished run wipes the screen before its results show, so wait for those before looking.
  const settled = () => p.waitForFunction(() => !GQ.G.run?.over || /Back to town|Leave the ring|Showground|Back to the hall/.test(document.getElementById('modal').innerText), null, { timeout: 6000 }).catch(() => {});
  const inRing = () => p.evaluate(() => !!GQ.G.run?.arena && !GQ.G.run.over && document.getElementById('modal').hidden);
  const byHand = () => p.evaluate(() => { const r = GQ.G.run; return !!r && !r.arena && !r.over && PT.hand === r && document.getElementById('modal').hidden; });
  const look = async () => { await settled(); if (await byHand()) return p.evaluate(ring.handLook); return await inRing() ? p.evaluate(ring[await p.evaluate(() => GQ.G.run.arena.lesson ? 'lessonLook' : GQ.G.run.arena.short ? 'floorLook' : 'ringLook')]) : lookNow(); }, lookNow = () => p.evaluate(() => {
    const about = e => { const g = e.closest('[role=group][aria-label]')?.getAttribute('aria-label'); if (g) return ` (${g})`; const box = e.closest('.tal, .dungeon, .quest, .row, .upg, li, .lot, tr'), h = box?.querySelector('b, h3, h4'), t = h && [...h.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(', '); return t && !(e.innerText || '').includes(t) ? ` (${t.slice(0, 50)})` : ''; };
    const vis = e => e && !e.hidden && e.offsetParent !== null, clean = s => (s || '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
    const M = document.getElementById('modal'), T = document.getElementById('title'), out = [];
    const root = vis(M) || (!M.hidden && M.innerHTML) ? M : !T.hidden ? T : null;
    PT.btns = []; PT.labels = [];
    for (const x of (window.PTban || []).splice(0)) out.push('BANNER: ' + clean(x).replace(/\n/g, ' - '));
    const number = (els, list) => { for (const e of els) { if (e.getClientRects().length === 0 || /^Save slots$/i.test((e.innerText || '').trim())) continue; if (e.disabled) { const x = clean(e.innerText).replace(/\n/g, ' ').slice(0, 30); if (x.length > 1 && list.length < 40) list.push(`(greyed: ${x})`); continue; } PT.btns.push(e); list.push(`[${PT.btns.length}] ${e.dataset.rgpad !== undefined ? `pad ${PT.pad(e)}${e.innerText.trim() || /take it back/.test(e.title) ? ' (tower on it)' : ''}` : clean(e.innerText || e.getAttribute('aria-label') || e.title || e.placeholder || e.type).replace(/\n/g, ' ').slice(0, 90)}${about(e)}${e.matches('.ab.short') ? ' (dimmed: you can\'t use it right now)' : ''}${/\b(on|sel)\b/.test(e.className) || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' || e.checked ? '*' : ''}${e.tagName === 'INPUT' && e.value && e.type === 'text' ? ` = "${e.value}"` : ''}${e.tagName === 'SELECT' ? ` = ${e.selectedOptions[0]?.label} of {${[...e.options].map(o => o.label).join(' / ').slice(0, 120)}}` : ''}`); PT.labels.push(list.at(-1)); } };
    if (root) {
      let text = clean(root.innerText).replace(/\n/g, ' | '); PT.full = text; PT.shown = 1400; const same = PT.lastText === text; PT.lastText = text;
      // He rereads every screen on every later call, so a panel he's seen before only shows what's different, when that's a lot shorter.
      const bits = text.split(' | '), name = bits[0].replace(/\d+/g, ''), was = PT.seen?.[name]; PT.seen = { ...PT.seen, [name]: bits };
      const now = was && bits.filter(x => !was.includes(x)), like = x => x.replace(/[\d,]+/g, '').slice(0, 12), gone = was && was.filter(x => !bits.includes(x) && !now.some(y => like(y) === like(x))), diff = was && `${bits[0]}, as you last saw it, except: ${now.join(' | ') || 'nothing new'}${gone.length ? `. Not there now: ${gone.join(' | ')}` : ''} ("more" shows all of it)`;
      if (same) text = '(The panel looks the same as last turn.)'; else if (was && diff.length < Math.min(text.length, 1400) * 0.6) { text = diff; PT.shown = 0; } else if (text.length > 1400) text = text.slice(0, 1400) + ' ...("more" shows the rest)';
      const bs = []; number(root.querySelectorAll('button:not([aria-hidden]), input, select, a[href], [role=button], [data-hsel]:not(button)'), bs);
      const map = root.querySelector('[data-rgpad]') && PT.D.ridge.maps.find(m => root.innerText.includes(m.name + ', level'));
      out.push(text); if (map && !same) out.push(`Map ${map.size[0]} wide, ${map.size[1]} high, as x,y. The track runs ${map.routes.map(q => q.map(([x, y]) => `${x},${y}`).join(' to ')).join(' and also ')}, ending at your hut.`);
      out.push('BUTTONS: ' + bs.slice(0, 60).join(' ')); return out.join('\n');
    }
    const G = GQ.G, r = G.run && !G.run.over ? G.run : null;
    out.push(clean(document.getElementById('hud').innerText).replace(/\n/g, ' | ').slice(0, 260));
    if (r) {
      const near = r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]).map(m => m.name || m.id);
      out.push(near.length ? 'Enemies in sight: ' + near.join(', ') : 'No enemies in sight.'); if (r.allies?.length) out.push(PT.company(r)); const about = PT.about(r); if (about) out.push(about);
      const was = PT.logRun === r ? r.log.lastIndexOf(PT.logLast) : -1, L = r.log.slice(-Math.min(14, was >= 0 ? Math.max(3, r.log.length - 1 - was) : PT.logRun === r ? 14 : 5)).map(l => l.msg); PT.logRun = r; PT.logLast = r.log.at(-1); out.push('Log: ' + L.join(' / '));
      const pr = document.getElementById('prompt'); if (!pr.hidden && pr.innerText.trim()) out.push('WAITING FOR YOU: ' + clean(pr.innerText) + ' (key ArrowUp, ArrowDown, ArrowLeft or ArrowRight)');
      const tr = document.getElementById('track'); if (!tr.hidden) out.push('Objectives: ' + clean(tr.innerText).replace(/\n/g, ' | '));
    } else if (G.town) {
      const t = G.town, s = G.save;
      if (t.say) out.push(`${t.say.name ? t.say.name + ' says' : 'It says'}: "${t.say.text}"`);
      if (t.msg) out.push('Message: ' + t.msg);
      if (t.room) out.push('You are inside. Things here: ' + ([...(t.objs || []), ...t.folk].map(o => o.name + (o.ghost ? ' [not yours yet]' : '')).filter(Boolean).join(', ') + ', the door'));
      else {
        const q = m => m === '!' ? ' (!)' : m === '?' ? ' (?)' : '';
        const all = t.place.filter((x, i, a) => x && a.indexOf(x) === i), up = all.filter(x => PT.t.placeBuilt(x, s)), no = all.filter(x => !up.includes(x));
        // Everywhere and everybody once, and again when somebody's come or gone. In between, only who has a mark over them.
        const places = up.map(x => x.name + q(t.marks?.find(k => k.x === x.x + x.w / 2 && k.y === x.y)?.m)), folk = t.folk.map(f => f.name + q(t.marks?.find(k => Math.floor(k.x) === f.x && k.y === f.y)?.m)), names = [...up, ...t.folk].map(x => x.name).join(), known = PT.names === names; PT.names = names;
        const list = l => known ? l.filter(x => /\([!?]\)$/.test(x)).join(', ') || 'nobody and nothing' : l.join(', '); out.push(`Places${known ? ' (same as before), marks on' : ''}: ${list(places)}`);
        if (!PT.lots) { PT.lots = 1; out.push('Empty lots (listed once): ' + no.map(x => x.name).join(', ')); }
        out.push(`People${known ? ' (same as before), marks on' : ''}: ${list(folk)}`);
        if (s.buildings?.length) out.push('Your buildings: ' + Object.entries(s.buildings.reduce((o, x) => { const m = t.marks?.find(k => Math.floor(k.x) === x.x && k.y === x.y)?.m, k = PT.b.defOf(x.id).name + (m ? ` (${m})` : ''); o[k] = (o[k] || 0) + 1; return o; }, {})).map(([k, c]) => c > 1 ? `${c} ${k}` : k).join(', '));
      }
    }
    const bs = []; number(document.querySelectorAll('#hud button, #bar button'), bs); 
    const bar = clean(document.getElementById('bar').innerText).replace(/\n/g, ' '); if (!r) out.push('Bottom of the screen: ' + (PT.lastBar === bar ? '(same as before)' : bar.slice(0, 900))), PT.lastBar = bar;
    if (!r && Object.values(G.save.supplies || {}).some(n => n > 0)) out.push('Supplies: ' + Object.entries(G.save.supplies).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${PT.b.supplyName(k)}`).join(', '));
    out.push('BUTTONS: ' + bs.join(' ')); return out.join('\n');
  });

  // Number the buttons again without counting it as the player having looked.
  const quiet = async () => { await p.evaluate(() => { PT.kept = [PT.lastText, PT.lastBar, PT.lots, PT.full, PT.shown, PT.logRun, PT.logLast, [...window.PTban], PT.seen, PT.names]; }); await look(); await p.evaluate(() => { [PT.lastText, PT.lastBar, PT.lots, PT.full, PT.shown, PT.logRun, PT.logLast, window.PTban, PT.seen, PT.names] = PT.kept; }); };
  // Let the last turn finish playing out, so presses aren't lost on top of each other.
  // The game ignores keys during a screen wipe and queues them during a fight's playback, so wait for both.
  const settle = () => p.waitForFunction(() => performance.now() >= PT.r.anim.until && !PT.r.wiping(), null, { timeout: 4000 }).catch(() => {});
  // A number means the button that had it when the player last looked, even if a press since has moved it.
  const same = async arg => { const at = await p.evaluate(n => { const bare = x => (x || '').replace(/^\[\d+\] /, '').replace(/\*(?= =|$)/, ''), all = PT.labels.filter(x => x[0] === '['), want = bare(PT.told?.[n - 1]), now = all.map(bare), here = PT.where() === PT.toldAt;
      if (!want || !here || now[n - 1] === want) return n; if (now.filter(x => x === want).length === 1) return now.indexOf(want) + 1; return now[n - 1]?.replace(/\d+/g, '') === want.replace(/\d+/g, '') ? n : { was: want, now: now[n - 1] || 'nothing' }; }, +arg);
    return at.was ? `!Button ${arg} was "${at.was}" when you last looked, and it's "${at.now}" now. Look again first.` : String(at); };
  async function act(c) {
    const [verb, ...w] = c.trim().split(/\s+/); let arg = w.join(' ');
    if (verb === 'look' || !verb) return '';
    // The Showground's ring (ring.cjs): a turn at a time, and he stops to look when the floor lights up under him.
    // In a dungeon too, once he asks for the map: the same moves, till he fights or idles.
    if (verb === 'map') return p.evaluate(() => { const r = GQ.G.run; if (!r || r.over) return "!You aren't in a dungeon."; if (!r.arena) PT.hand = r; /* the ring always shows its map */ return ''; });
    if (verb === 'undo' || verb === 'restart') { if (!await inRing() || !await p.evaluate(() => !!GQ.G.run.arena.lesson)) return "!That's for the Practical."; if (verb === 'undo' && await p.evaluate(() => !PT.pr.canUndo())) return '!There are no turns to take back.'; await settle(); await p.keyboard.press(verb === 'undo' ? 'KeyZ' : 'KeyR'); await p.waitForTimeout(250); return ''; }
    if (['walk', 'step', 'use', 'shoot', 'rest', 'leave'].includes(verb)) {
      await p.evaluate(() => { const r = GQ.G.run; if (r && !r.arena) PT.hand = r; });
      if (verb === 'leave') { if (!await inRing()) return "!You aren't in the ring."; await settle(); await p.click('[data-leave]'); await p.waitForFunction(() => !GQ.G.run?.arena || !document.getElementById('modal').hidden, null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300); return 'You walk out.'; }
      await p.evaluate(() => { PT.turn = PT.pr.inLesson() && PT.pr.keepTurn(); }); const o = await p.evaluate(ring.ringAct, [verb, arg, ring.DIRS]); await p.evaluate(() => { if (!PT.turn) return; PT.turn(); PT.turn = null; if (!GQ.G.run?.over) dispatchEvent(new Event('resize')); }); if (await p.evaluate(() => !!GQ.G.run?.over)) await p.waitForFunction(() => /Leave the ring|Back to the hall/.test(document.getElementById('modal').innerText), null, { timeout: 5000 }).catch(() => {}); return o; }
    if (verb === 'press') {
      await quiet();
      if (/^\d+$/.test(arg)) { arg = await same(arg); if (arg[0] === '!') return arg; }
      const h = await p.evaluateHandle(n => { if (/^\d+$/.test(n)) return PT.btns[n - 1];
        // By its text, as numbered on screen, "(which one)" included. An exact match first.
        const t = PT.labels.map(x => x.replace(/^\[\d+\] /, '').replace(/\*(?= =|$)/, '').toLowerCase()); n = n.toLowerCase().replace(/^"|"$/g, '');
        const starts = t.filter(x => x.startsWith(n)); if (t.indexOf(n) < 0 && starts.length > 1 && starts.every(x => x.startsWith(n + ' ('))) return `!${starts.length} buttons say that: ${starts.slice(0, 6).join(', ')}. Say which, or use its number.`;
        const i = t.indexOf(n) >= 0 ? t.indexOf(n) : t.findIndex(x => x.startsWith(n)) >= 0 ? t.findIndex(x => x.startsWith(n)) : t.findIndex(x => x.includes(n)); return PT.btns[i]; }, arg), el = h.asElement();
      if (!el) { const v = await h.jsonValue().catch(() => null); return typeof v === 'string' ? v : '!No such button.'; }
      if (await el.evaluate(e => e.tagName === 'SELECT')) return '!That is a dropdown: use  choose <number> <option>.';
      const told = await el.evaluate(e => /set out/i.test(e.innerText) && e.closest('.dungeon')?.querySelector('.trouble')?.innerText || '');
      await settle(); try { await el.click({ timeout: 2500 }); } catch { return '!That button could not be pressed.'; }
      await p.waitForTimeout(350); await p.waitForFunction(() => !PT.r.wiping(), null, { timeout: 4000 }).catch(() => {}); return told && `(The dungeon list says: ${told})`; // setting out plays a wipe first
    }
    if (verb === 'type') { await p.evaluate(() => document.querySelector('#modal input, #title input')?.focus()); await p.keyboard.press('Control+A'); await p.keyboard.type(arg.slice(0, 60)); return ''; }
    if (verb === 'choose') { await quiet(); const no = await same(w[0]); if (no[0] === '!') return no; const h = await p.evaluateHandle(n => PT.btns[n - 1], no), want = w.slice(1).join(' ').toLowerCase().replace(/^"|"$/g, '');
      const all = h.asElement() ? await h.evaluate(e => e.tagName === 'SELECT' ? [...e.options].map(o => o.label.trim()) : null) : null; if (!all) return `!Button ${w[0]} isn't a dropdown.`;
      const l = all.map(x => x.toLowerCase()), i = l.indexOf(want) >= 0 ? l.indexOf(want) : l.findIndex(x => x.startsWith(want)); if (i < 0) return `!No such option. It has: ${all.join(', ')}.`;
      await h.asElement().selectOption({ index: i }, { timeout: 1500 }); await p.waitForTimeout(300); return `(Set to "${all[i]}".)`; }
    if (verb === 'key') { if (!/^[A-Za-z0-9]{1,12}$/.test(arg)) return '!Bad key.'; const on = await p.evaluate(k => { const r = GQ.G.run, h = o => o && r.p.x === o.x && r.p.y === o.y; return k === 'Enter' && r && !r.over && (h(r.stairs) || h(r.portal)) ? r.floor : -1; }, arg);
      // Potions and the scroll queue behind the last fight's playback, so give those a moment to happen.
      const sig = () => { const r = GQ.G.run; return r ? JSON.stringify([r.pack, r.over]) : ''; }, was = /^[hmt]$/i.test(arg) && await p.evaluate(sig);
      await settle(); try { await p.keyboard.press(arg); } catch { return '!No such key.'; }
      if (was) await p.waitForFunction(w => { const r = GQ.G.run; return (r ? JSON.stringify([r.pack, r.over]) : '') !== w; }, was, { timeout: 4000 }).catch(() => {});
      // The stairs: wait for the last fight to finish playing back, then for the new floor.
      const moved = () => p.waitForFunction(f => { const r = GQ.G.run; return !r || r.floor !== f || r.over && /Back to town/.test(document.getElementById('modal').innerText); }, on, { timeout: 2500 }).then(() => true, () => false);
      if (on >= 0) for (let i = 0; i < 3 && !await moved(); i++) await p.keyboard.press(arg); // the first press can go to skipping the last fight's playback
      await p.waitForTimeout(250); return ''; }
    if (verb === 'go') {
      const at = await p.evaluate(n => {
        const t = GQ.G.town; if (!t || GQ.G.run) return '!You can only walk to places in town.'; if (!document.getElementById('modal').hidden) return '!A panel is open. Close it first (key Escape).';
        n = n.toLowerCase(); const cv = document.getElementById('cv'); cv.focus();
        const has = o => (o.name || '').toLowerCase().includes(n) || o.id === n;
        let w, h, ok, me, goals;
        w = t.w; h = t.h; me = t.p; ok = (x, y) => PT.t.townWalkable(t, x, y); goals = new Set();
        const f = t.folk.find(has), num = (n.match(/ (\d)$/) || [])[1], b = (t.buildings || []).filter(x => PT.b.defOf(x.id).name.toLowerCase().includes(num ? n.slice(0, -2) : n))[(num || 1) - 1], o = (t.objs || []).find(has); let pl = null;
        if (o && !f) goals.add(o.y * w + o.x); if (t.room && /door/.test(n)) t.rows.forEach((r, y) => [...r].forEach((c, x) => c === 'D' && goals.add(y * w + x)));
        if (f) goals.add(f.y * w + f.x); else { (t.place || []).forEach((x, i) => { if (x && has(x)) { pl = x; goals.add(i); } }); if (!pl && b) goals.add(b.y * w + b.x); if (!goals.size && /gate/.test(n) && t.gate) goals.add(t.gate.y * w + t.gate.x); if (!goals.size && /pond|water/.test(n)) t.rows.forEach((r, y) => [...r].forEach((c, x) => c === '~' && goals.add(y * w + x))); }
        if (!goals.size) return '!Nothing in town is called that.';
        const walk = goals => { const q = [me], from = new Map([[me.y * w + me.x, null]]);
        while (q.length) { const c = q.shift(); for (const [k, dx, dy] of [['ArrowUp', 0, -1], ['ArrowDown', 0, 1], ['ArrowLeft', -1, 0], ['ArrowRight', 1, 0]]) { const x = c.x + dx, y = c.y + dy, i = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h) continue; if (goals.has(i)) { t.p = { x: c.x, y: c.y }; GQ.drawTown(); return { key: k }; } if (ok(x, y) && !from.has(i)) { from.set(i, 1); q.push({ x, y }); } } }
          return null; };
        // Something past the shut gate: you get as far as the gate.
        const way = walk(goals); if (way) return way;
        if (b && !f && !pl) { GQ.useBuilding(t, b); return 'opened'; } // walled in: a player can still tap it
        return (t.gate && walk(new Set([t.gate.y * w + t.gate.x]))) || '!You can\'t find a way there.';
      }, arg);
      if (at === 'opened') { await p.waitForTimeout(300); return ''; }
      if (typeof at === 'string') return at;
      await p.keyboard.press(at.key); await p.waitForTimeout(300); return '';
    }
    if (verb === 'enter') {
      if (await p.evaluate(() => !!GQ.G.run && !GQ.G.run.over)) return '!You are already in a dungeon.';
      if (/\b(delve|well)\b/i.test(arg)) { // down the old well, from a floor the ladder gets to: 'enter delve 41'
        const e = await act('go The old well'); if (e) return e; const from = arg.match(/\d+/)?.[0];
        const no = await p.evaluate(async from => { const tab = document.querySelector('#modal [data-dvtab="down"]'); if (!tab) return '!The old well isn\'t open yet.'; tab.click(); if (from) { const b = document.querySelector(`#modal [data-dvfrom="${from}"]`); if (!b && from !== '1') return `!You can't start from floor ${from}. The ladder tab says how far it goes.`; b?.click(); } document.querySelector('#modal [data-enter="delve"]').click(); }, from); if (no) return no;
        const inside = await p.waitForFunction(() => GQ.G.run?.delve && !GQ.G.run.over, null, { timeout: 4000 }).catch(() => 0); await p.waitForTimeout(500); return inside ? '' : '!You are not down there yet. Look at the screen.';
      }
      if (!await p.evaluate(() => !document.getElementById('modal').hidden && !!document.querySelector('#modal .place.dungeons'))) { const e = await act('go dungeons'); if (e) return e; }
      const e = await p.evaluate(async n => { const d = [...document.querySelectorAll('#modal .dungeon')].find(x => x.innerText.toLowerCase().includes(n.toLowerCase())), b = d && [...d.querySelectorAll('button')].find(x => /set out/i.test(x.innerText)); if (!d) return '!No dungeon is called that.'; if (!b || b.disabled) return '!You can\'t go there yet.'; const t = d.querySelector('.trouble')?.innerText; b.click(); return t ? `(The dungeon list says: ${t})` : ''; }, arg); if (e?.[0] === '!') return e;
      const inside = await p.waitForFunction(() => GQ.G.run && !GQ.G.run.over, null, { timeout: 4000 }).catch(() => 0); await p.waitForTimeout(500);
      return inside ? e : '!Set out was pressed, but you are not in a dungeon yet. Look at the screen: it may be asking you something.';
    }
    if (verb === 'say') { // a remark for the designer, filed with where the pet was when it said it
      const f = await facts(), at = await p.evaluate(() => { const r = GQ.G.run; return r?.arena?.lesson ? `the Practical, ${r.arena.cls} ${r.arena.n + 1}` : r?.arena ? (PT.D.arena.acts[r.arena.id] || PT.D.arena.shorts[r.arena.id]).name : r && !r.over ? `${r.dungeon.name}, floor ${(r.delve?.from ?? 1) + r.floor}` : document.querySelector('#modal .place h2')?.innerText || (GQ.G.town?.room ? `inside: ${GQ.G.town.room}` : 'in town'); });
      if (arg) { said++; fs.appendFileSync(remarks, `- (call ${n}, run ${f.trips - trips0 + (f.in ? 1 : 0)}, level ${f.lv || lastLv}, ${at.replace(/\s+/g, ' ')}) ${arg}\n`); } return 'Noted.'; }
    // Several of him playing at once can talk to each other (HUDDLE is the file they share, WHO is what the others call this one).
    // Everything's kept in the file, but he only skims what's new, since he pays for every line again on each call after it.
    // 'huddle' shows what's new since he last looked, 'huddle wait' gives the others a minute to say something, and 'broken' enters the competition.
    if (verb === 'huddle' || verb === 'broken') { if (!talk) return '!There\'s nobody else playing.';
      if (verb === 'broken' && !arg) return '!broken <what it is, how to do it, and what you got out of it>';
      if (arg && arg !== 'wait') { const f = await facts(); fs.appendFileSync(talk, JSON.stringify({ who, h: Math.round(clock.minutes / 6) / 10, lv: +(f?.lv || lastLv) || 1, ...(verb === 'broken' ? { broken: 1 } : {}), msg: arg.slice(0, 700) }) + '\n'); if (verb === 'broken') { said++; fs.appendFileSync(remarks, `- BROKEN (call ${n}, level ${f?.lv || lastLv}) ${arg}\n`); } return verb === 'broken' ? 'Entered. The others have seen it too.' : 'Said.'; }
      if (arg === 'wait') { for (let i = 0; i < 40 && !fresher().length; i++) await new Promise(ok => setTimeout(ok, 1500)); return fresher().length ? '' : 'Nobody\'s said anything new.'; }
      return skim(8, 300) || 'Nobody\'s said anything new.'; }
    // Fishing runs on a real clock, so this sits through it: cast, wait for the catch, cast again.
    if (verb === 'fish') {
      const at = await p.evaluate(() => { const t = GQ.G.town, f = t?.fishing; return !GQ.G.run && f ? [f.x - t.p.x, f.y - t.p.y] : null; });
      if (!at) return "!Walk up to the pond first (go pond), and you'll cast.";
      const key = at[0] > 0 ? 'ArrowRight' : at[0] < 0 ? 'ArrowLeft' : at[1] > 0 ? 'ArrowDown' : 'ArrowUp', out = [];
      for (let i = 0; i < Math.min(6, +arg || 3); i++) {
        if (!await p.evaluate(() => !!GQ.G.town.fishing)) await p.keyboard.press(key);
        const was = await p.evaluate(() => GQ.G.town.msg);
        await p.waitForFunction(m => GQ.G.town.msg !== m, was, { timeout: 60000 }).catch(() => {});
        out.push(await p.evaluate(() => GQ.G.town.msg));
      }
      return out.join(' | ');
    }
    // How it's going, 1 to 3, with when: 'excited 2 <why>', 'annoyed 3 <why>'. moods.jsonl keeps them in order, for the whole playthrough.
    if (verb === 'excited' || verb === 'annoyed') { const m = /^([1-3])\s+(.{3,})/s.exec(arg); if (!m) return `!Say how much, 1 to 3, and why: ${verb} 2 <what it is>`; const f = await facts(); said++;
      fs.appendFileSync(path.join(HOME, 'moods.jsonl'), JSON.stringify({ mood: verb, n: +m[1], h: Math.round(clock.minutes / 6) / 10, lv: +(f?.lv || lastLv) || 1, runs: f?.trips || 0, at: f?.in ? f.dungeon : 'town', call: n, why: m[2] }) + '\n');
      fs.appendFileSync(remarks, `- ${verb.toUpperCase()} ${m[1]} (call ${n}, level ${f?.lv || lastLv}, ${(clock.minutes / 60).toFixed(1)} h) ${m[2]}\n`); return 'Noted.'; }
    // How to do things through this tool, for somebody who's only just met them in the game.
    if (verb === 'how') { const T = { 'build|field|farm|lot|plot|workshop': 'build <building> puts one on the first free spot, and build <building> next to <building> goes beside another. move <building> next to <building> and takedown <building> do what they say. build <building> in front of <building> also turns that one to face it, and face <building> to <building or up/right/down/left> turns one.',
      'fish|pond': 'Walk up to the water with go, cast from the panel, then fish 3 sits there for 3 catches (6 at most).', 'idle|auto|repeat': "Once the game's given you Idle, idle plays the whole run by itself with the settings in the Menu.",
      'floor|hand|turn|fight|map|step': 'fight plays this floor for you by hand. To take the turns yourself: map shows the floor, walk on heads somewhere new, walk 12,30 goes to a spot, and step <direction>, use <ability> at 12,30, shoot and rest take one turn.',
      'ring|arena|show|boss': 'One turn at a time: step <direction> moves or hits, use <ability> or use <ability> at 5,3, shoot, rest, and leave walks out.', 'lesson|practical|puzzle': 'step <direction>, use <ability> at 5,3, shoot, rest, undo, restart and leave.',
      'ridge|tower|defen': 'Press things as usual. wait watches a fight to the end.', 'tame|pet|animal': 'On map, PAW PRINT marks something you could tame.', 'delve|well': 'enter delve goes down, and enter delve 41 starts from floor 41 if your ladder reaches.' };
      const l = arg && Object.entries(T).filter(([k]) => new RegExp(k, 'i').test(arg)).map(([, v]) => v); return l?.length ? l.join(' ') : 'Say what you want to do, like: how build. If nothing comes up, it works with go and press.'; }
    // The end of an evening: what he'd still remember tomorrow replaces the notebook, and the old one's kept in nights/.
    if (verb === 'bed') { const words = arg.split(/\s+/).filter(Boolean).length; if (words < 30) return '!Say what you\'d still remember tomorrow, in one go: bed <up to 150 words>'; if (words > 170) return `!That's ${words} words. You wouldn't remember that much. Keep it under 150.`;
      const dir = path.join(HOME, 'nights'); fs.mkdirSync(dir, { recursive: true }); const night = fs.readdirSync(dir).length + 1; fs.writeFileSync(path.join(dir, `${night}.md`), fs.existsSync(notebook) ? fs.readFileSync(notebook, 'utf8') : '');
      fs.writeFileSync(notebook, `(What I remember from last time, about ${(clock.minutes / 60).toFixed(1)} hours in.)\n\n${arg}\n`); clock.slept = clock.minutes; fs.writeFileSync(clockFile, JSON.stringify(clock)); return 'Good night. Stop here and write your report.'; }
    if (verb === 'remember') { fs.appendFileSync(notebook, `- ${arg}\n`); const words = fs.readFileSync(notebook, 'utf8').split(/\s+/).length; return `Written in your notebook.${words > 350 ? ` It's ${words} words now, so tidy it: tidy <the whole thing again, under 250 words, without what hasn't helped>` : ''}`; }
    if (verb === 'tidy') { const words = arg.split(/\s+/).filter(Boolean).length; if (words < 30 || words > 270) return `!That's ${words} words. This replaces the whole notebook, so write all of it again, under 250.`; // the old one's kept where he can't see it
      const dir = path.join(HOME, 'tidied'); fs.mkdirSync(dir, { recursive: true }); if (fs.existsSync(notebook)) fs.copyFileSync(notebook, path.join(dir, `${fs.readdirSync(dir).length + 1}.md`)); fs.writeFileSync(notebook, arg + '\n'); return 'Your notebook is tidy.'; }
    if (verb === 'suggest') { if (!arg) return '!suggest <a tip that would help in any game>'; fs.appendFileSync(path.join(HOME, 'SUGGESTED.md'), `- (${(clock.minutes / 60).toFixed(1)} h) ${arg}\n`); return 'Passed on.'; }
    if (verb === 'notes') { // the short notebook (notebook/README.md), unless this game was started without memories, then this game's own
      const all = !fresh && (basics ? ['basics'] : ['basics', 'tricks']).map(f => fs.readFileSync(path.join(__dirname, 'notebook', f + '.md'), 'utf8').trim()).join('\n\n'), own = fs.existsSync(notebook) && fs.readFileSync(notebook, 'utf8').trim();
      return [all, own && `${all ? '## From this game\n\n' : ''}${own.replace(/^# .*\n+/, '')}`].filter(Boolean).join('\n\n') || 'Your notebook is empty.'; }
    if (verb === 'recall') { // one thing out of everything he's learned, so he only rereads the part he needs
      if (fresh || basics) return "!You don't remember anything more than your notes."; if (arg.length < 3) return '!recall <a word, like Deepvault or Rogue>';
      const l = fs.readFileSync(book, 'utf8').split('<!-- he reads from here -->')[1].split('<!-- to here -->')[0].split('\n').filter(x => /^[-|]/.test(x) && x.toLowerCase().includes(arg.toLowerCase())); return l.slice(0, 6).join('\n') || `Nothing comes back about ${arg}.`; }
    if (verb === 'journal') { // an entry for the page that covers every game, newest first
      const f = await facts(), at = '<!-- his entries go here -->\n', s = fs.existsSync(book) ? fs.readFileSync(book, 'utf8') : ''; if (!arg) return '!Write something after "journal".'; if (!s.includes(at)) return '!Your journal is missing.';
      const head = `### ${label}`, entry = `${arg}\n`; wrote = wrote || new RegExp(`^${head.replace(/[()]/g, '\\$&')}`, 'm').test(s);
      fs.writeFileSync(book, wrote ? s.replace(new RegExp(`(${head.replace(/[()]/g, '\\$&')}.*\n\n)`), (m, h) => `${h}${entry}\n`) : s.replace(at, () => `${at}\n${head}, level ${f?.lv || lastLv}\n\n${entry}`)); wrote = true; return 'Written in your journal.'; }
    if (verb === 'more') return p.evaluate(() => { const t = (PT.full || '').slice(PT.shown, PT.shown + 1800); PT.shown += 1800; return t ? '...' + t : 'That was all of it.'; });
    if (verb === 'build') return p.evaluate(a => {
      // Put one up on the first free tile, or beside a building you name, the way you'd click it in build mode.
      const G = GQ.G, s = G.save, t = G.town, [what, by] = a.toLowerCase().split(/ (?:next to|by|in front of) /), front = / in front of /i.test(a); if (!t || t.room || G.run) return '!You have to be out in town to build.'; if (!document.getElementById('modal').hidden) return '!Close what is open first (key Escape).'; if (t.build) document.querySelector('[data-bldexit]')?.click(), t.build && dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' })), document.querySelector('[data-bldexit]')?.click();
      const all = Object.keys(PT.D.buildings.buildings), id = all.find(k => PT.b.defOf(k).name.toLowerCase() === what) || all.find(k => PT.b.defOf(k).name.toLowerCase().includes(what)); if (!id) return '!Nothing you can build is called that. Look in build mode (key b).';
      const n = PT.b.defOf(id).name, near = by && PT.hit(s, by); if (by && !near.length) return `!You have no "${by}" to put it next to.`;
      if (!PT.b.available(s).some(([k]) => k === id)) { const d = PT.b.defOf(id), u = d.needs && !s.upgrades?.includes(d.needs) && (!d.requires || s.clears?.[d.requires]); return `!You can't build a ${n} yet.${u ? ' The Build menu says what you need from Tobin first.' : ' It comes with a later dungeon.'}`; } if (!PT.b.canAfford(s, id)) return `!You can't afford a ${n}. It costs ${PT.b.costText(PT.b.costFor(s, id))}.`;
      for (const [x, y] of PT.spots(t)) { const y0 = near && near.find(b => (front ? Math.abs(b.x - x) + Math.abs(b.y - y) : Math.max(Math.abs(b.x - x), Math.abs(b.y - y))) === 1); if (near && !y0) continue; if (PT.b.build(s, id, x, y)) { const turned = front && PT.face(y0, { x, y }); (s.seen ||= {}).build = 1; PT.sv.writeSave(s); GQ.showTown(); return `You put up a ${n}${turned ? `, and turned the ${PT.b.defOf(y0.id).name} to face it` : ''}.`; } }
      const whys = {}; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.rows[y][x] === '.') { const why = PT.b.whyNot(s, x, y, null, id); if (why) whys[why] = (whys[why] || 0) + 1; }
      return `!There's no free spot for a ${n} there. The game says: ${Object.entries(whys).sort((a, b) => b[1] - a[1])[0]?.[0] || 'nothing'}`;
    }, arg);
    if (verb === 'move' || verb === 'takedown') return p.evaluate(([verb, a]) => {
      // What clicking a building in build mode offers: move it (free) or take it down (a full refund).
      const G = GQ.G, s = G.save, t = G.town, [what, by] = a.toLowerCase().split(/ (?:next to|by|in front of) /), front = / in front of /i.test(a); if (!t || t.room || G.run) return '!You have to be out in town for that.';
      const all = s.buildings || [], hit = n => PT.hit(s, n), b = hit(what)[0]; if (!b) return `!You have no "${what}" up. You have: ${all.map(x => PT.b.defOf(x.id).name).join(', ') || 'nothing yet'}.`;
      const n = PT.b.defOf(b.id).name;
      if (verb === 'takedown') { const back = PT.b.costText(PT.b.refundOf(s, b.uid)); PT.b.takeDown(s, b.uid); PT.sv.writeSave(s); GQ.showTown(); return `You took the ${n} down and got back ${back}.`; }
      const near = by && hit(by).filter(x => x !== b); if (by && !near.length) return `!You have no "${by}" to put it next to.`;
      for (const [x, y] of PT.spots(t)) { const y0 = near && near.find(o => (front ? Math.abs(o.x - x) + Math.abs(o.y - y) : Math.max(Math.abs(o.x - x), Math.abs(o.y - y))) === 1); if (near && !y0) continue; if (PT.b.moveBuilding(s, b.uid, x, y)) { const turned = front && PT.face(y0, { x, y }); PT.sv.writeSave(s); GQ.showTown(); return `You moved the ${n}${turned ? `, and turned the ${PT.b.defOf(y0.id).name} to face it` : ''}. It costs nothing.`; } }
      return `!There's nowhere to move the ${n} to.`;
    }, [verb, arg]);
    if (verb === 'face') return p.evaluate(a => { // turn one to face another, or a direction: R in build mode
      const G = GQ.G, s = G.save, [what, to] = a.toLowerCase().split(/ (?:to|towards?) /); if (!G.town || G.town.room || G.run) return '!You have to be out in town for that.';
      const b = PT.hit(s, what)[0]; if (!b) return `!You have no "${what}" up.`; const n = PT.b.defOf(b.id).name; if (!PT.b.aimed(b.id)) return `!The ${n} doesn't face any way.`;
      const d = PT.b.DIR_NAMES.indexOf(to), o = d < 0 && PT.hit(s, to || '').find(o => o !== b && Math.abs(o.x - b.x) + Math.abs(o.y - b.y) === 1); if (d >= 0) b.dir = d; else if (!o || !PT.face(b, o)) return `!There's no "${to}" right beside the ${n} (up, right, down or left of it, not a corner). Try: move ${to} in front of ${n}.`;
      PT.sv.writeSave(s); GQ.showTown(); return `The ${n} faces ${PT.b.DIR_NAMES[b.dir]} now${o ? `, into the ${PT.b.defOf(o.id).name}` : ''}.`; }, arg);
    if (verb === 'wait') { // watch a fight on the ridge to its end
      await p.evaluate(() => { const f = document.querySelector('[data-rgfast]'); if (f && !f.classList.contains('on')) f.click(); });
      await p.waitForFunction(() => /Try again|Send them up/.test(document.getElementById('modal').innerText) || !document.querySelector('[data-rgfast]'), null, { timeout: 90000 }).catch(() => {}); return ''; }
    if (verb === 'items' || verb === 'wear') return p.evaluate(([verb, n]) => {
      const G = GQ.G, s = G.save, r = G.run && !G.run.over ? G.run : null, list = r ? r.bag : s.stash, say = it => `${it.name} (${it.rarity}, level ${it.ilvl}, ${it.slot}): ${PT.gear.itemLines(it).join(', ')}`;
      // What it would change if you put it on, the way the gear stand and the bag show it.
      const st = eq => { const c = PT.g.computeStats({ ...s, equip: eq }); return { damage: PT.g.avgWeapon(c), Health: c.maxHp, armor: c.armor, mana: c.maxMana, 'spell power': c.spellAll, '% of a monster hit turned away': Math.round(100 * PT.sc.armorCut(c.armor, Math.max(1, PT.lv || 20))) }; }, now = st(s.equip);
      const vs = it => { const eq = { ...s.equip }; PT.gear.wear(eq, it, it.slot === 'weapon' ? 'weapon' : PT.gear.slotFor(eq, it)); const a = st(eq), d = Object.keys(a).map(k => [k, Math.round((a[k] - now[k]) * 10) / 10]).filter(([, v]) => v); return d.length ? ` {if equipped: ${d.map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${k}`).join(', ')}}` : ''; };
      const empty = PT.D.gear.slots.map(x => x.id || x).filter(k => !s.equip[k] && !(k === 'offhand' && PT.gear.twoHanded(s.equip.weapon))), ups = new Set(PT.gear.stashUpgrades({ ...s, stash: list }, PT.g.gainsFrom(s)).map(it => it.uid)), sorted = [...list].sort((a, b) => ups.has(b.uid) - ups.has(a.uid) || b.ilvl - a.ilvl), only = verb === 'items' && (n || '').trim().toLowerCase(), top = only ? sorted.filter(x => [x.name, x.slot, x.base].some(v => (v || '').toLowerCase().includes(only))).slice(0, 8) : sorted.filter((it, i) => sorted.slice(0, i).filter(x => x.slot === it.slot).length < (it.slot === 'weapon' ? 4 : 2));
      if (verb === 'items') return `ON YOU: ${Object.entries(s.equip).filter(([, it]) => it).map(([k, it]) => `[${k}] ${say(it)}`).join(' | ') || 'nothing, bare hands'}${empty.length ? `\nEMPTY SLOTS: ${empty.join(', ')}` : ''}\n${r ? 'IN YOUR BAG' : 'IN YOUR STASH'}, ${ups.size ? 'what the game marks as better (▲) first, then ' : ''}highest level first: ${top.map(it => (ups.has(it.uid) ? '▲ ' : '') + say(it) + vs(it)).join(' | ') || 'nothing'}${list.length > top.length ? ` (and ${list.length - top.length} more, lower level)` : ''}`;
      const lv = +(n.match(/(\d+)\)?$/)?.[1] || 0), nm = n.replace(/[\s,(]*(level|lvl|lv)?\s*\d+\)?$/i, '').toLowerCase(), same = sorted.filter(x => x.name.toLowerCase().includes(nm)), it = same.find(x => !lv || x.ilvl === lv); if (!it) return `!You have no "${n}" to equip.`;
      const twin = !lv && same.filter(x => x !== it && x.name === it.name).map(x => x.ilvl);
      const open = PT.gear.slotFor(s.equip, it), free = open === 'offhand' && it.slot === 'weapon' && PT.gear.twoHanded(s.equip.weapon) ? 'weapon' : open, was = s.equip[free]?.name, hands = PT.gear.handsNote(s.equip, it, free);
      if (r) PT.g.equipFromBag(it.uid, free); else { s.stash.splice(s.stash.indexOf(it), 1); s.stash.push(...PT.gear.wear(s.equip, it, free)); G.stats = PT.g.computeStats(s); PT.sv.writeSave(s); GQ.drawTown(); }
      (s.seen ||= {}).bag = 1; return `You equip ${it.name} (level ${it.ilvl})${was ? ` instead of ${was}` : ''}.${hands ? ' ' + hands : ''}${(l => l.length ? ` You have another ${it.name} at level ${l.slice(0, 4).join(', ')}: say the level to pick that one.` : '')([...new Set(twin || [])].filter(l => l !== it.ilvl))}`;
    }, [verb, arg]);
    if (verb === 'fight' || verb === 'idle') {
      if (await inRing()) return '!You fight every act by hand: step, use, shoot, rest.';
      // By hand: one floor at a time, using what's on the bar and drinking Health Potions when it's going badly.
      // Idle: the game's own Idle, with the player's own settings, and only once it's unlocked.
      const why = await p.evaluate(async verb => {
        PT.hand = null; const G = GQ.G, r = G.run, g = PT.g, s = G.save, idle = verb === 'idle', has = k => PT.gear.hasUpgrade(s, k), set = PT.sv.loadSettings();
        if (!r || r.over) return '!You are not in a dungeon.'; if (!document.getElementById('modal').hidden) return '!A panel is open.';
        if (idle && !has('idle')) return `!You haven't unlocked Idle yet.${has('auto') ? ' (Auto is what "fight" does.)' : ''}`;
        const abs = g.barAbilities(s, G.stats).filter(Boolean), bar = abs.map(a => a.id);
        const kind = PT.a.autoKind, hand = abs.filter(a => !PT.a.byHand(a)).sort((a, b) => kind(a) - kind(b)).map(a => a.id);
        const byHand = Object.fromEntries(abs.map(a => [a.id, a.kit ? {} : [{ hp: 60 }, a.summon ? {} : { foes: 2 }, { mana: 50 }, {}, {}][Math.floor(kind(a))]]));
        const ids = !idle ? hand : has('autoab') && set.autoAb === 'on' ? PT.a.autoList(s, abs, G.stats.abilities).filter(x => bar.includes(x)) : null;
        const o = !idle ? {} : has('potrules') ? set : { delveStop: set.delveStop }, conds = idle && has('autocond') ? s.autoConds || {} : idle ? {} : byHand, start = r.floor, k0 = r.kills, bag0 = r.bag.length; let n = 0, drank = 0, mana = 0, bad = 0;
        const found = () => { const names = r.bag.slice(bag0).map(it => it.name); return names.length ? ` Gear found: ${names.join(', ')}.` : ''; };
        while (n++ < (idle ? 60000 : 4000) && G.run === r && !r.over) {
          const low = r.hp < G.stats.maxHp * 0.4, foes = PT.a.enemyInSight();
          if (!idle && low && r.pack.health > 0) { r.acts = (r.acts || 0) + 1; g.usePotion('health'); drank++; continue; }
          if (!idle && foes && r.mana < G.stats.maxMana * 0.25 && r.pack.mana > 0) { r.acts = (r.acts || 0) + 1; g.usePotion('mana'); mana++; continue; }
          if (!idle && low && foes && !PT.warned) { PT.warned = 1; return `!You stop: Health is low (${r.hp} of ${G.stats.maxHp}), no Health Potions left, enemies in sight. "fight" again carries on.${found()}`; }
          if (!low && !foes) PT.warned = 0;
          const c = PT.a.autoChoice(o, ids, conds, idle);
          if (c.stop === 'boss') return `Idle stops here: ${PT.a.bossIsYours().def.name} is on this floor, and the first time in a dungeon you have to fight the boss yourself (by hand, or with "fight"). Floor ${r.floor + 1}, ${r.hp} of ${G.stats.maxHp} Health.`;
          if (c.stop === 'yours') return `Idle stops here and gives it back to you, as you asked it to ("Down the well" in the Menu): floor ${r.delve.from + r.floor}, ${r.hp} of ${G.stats.maxHp} Health. Play on with "fight" and "go", or "idle" carries on.`;
          if (c.stop) return c.stop === 'explored' ? `Floor explored, ${r.kills - k0} kills${drank ? `, ${drank} Health Potion${drank > 1 ? 's' : ''} drunk` : ''}${mana ? `, ${mana} Mana Potion${mana > 1 ? 's' : ''} drunk` : ''}. You stand on the ${c.portal ? 'way home' : 'stairs'} (key Enter uses it).${found()}` : `!You see nothing left to do on this floor. (${c.stop})`;
          PT.secs = (PT.secs || 0) + (idle ? 0.07 : 0.25 * (has('auto') ? 1.3 : 2.2)); /* the game's own Idle takes about 14 turns a second */ r.acts = (r.acts || 0) + 1; if (idle) r.autoActs = (r.autoActs || 0) + 1;
          const step = st => st === 'enter' ? g.interact() : Array.isArray(st) && g.move(st[0], st[1]);
          let ok = c.potion ? g.usePotion(c.potion) : c.ability ? g.useAbility(c.ability, c.dir) : c.shot ? g.shootAt(c.shot) : step(c.step);
          if (!ok && !c.step && !r.over) ok = step(PT.a.autoStep(idle));
          if (!ok && ++bad > 5) return '!You can\'t get any further that way.'; if (ok) bad = 0;
          r.fx = []; if (r.boonPick) r.boonPick = null;
          if (!idle && r.floor !== start) break;
        }
        const fell = `You fell on floor ${r.delve ? `${r.delve.from + r.floor} of the Delve` : `${r.floor + 1} of ${r.dungeon.floors.length}`}${r.killer ? ` (${r.killer} got you)` : ''}, so the run is over`, hint = r.dungeon.trouble && !GQ.G.save.clears?.[r.dungeonId] ? ` The screen adds: ${r.dungeon.trouble}` : '';
        return r.over ? `${{ death: fell, victory: 'Dungeon cleared! The run is over', escape: 'You read an Escape Scroll, so the run is over', climb: 'You climb back up to town. The run is over' }[PT.ends?.at(-1)] || 'The run is over'}: ${r.kills} kills in all.${PT.ends?.at(-1) === 'death' ? hint : ''}` : `You fight and explore. ${r.kills - k0} kills.${found()}`;
      }, verb);
      await p.keyboard.press('Shift'); await p.evaluate(() => dispatchEvent(new Event('resize')));
      await p.waitForFunction(() => !GQ.G.run?.over || /Back to town/.test(document.getElementById('modal').innerText), null, { timeout: 6000 }).catch(() => {}); return why;
    }
    return '!Unknown action. Use: look, go, enter, press, type, choose, key, more, items, wear, build, move, face, takedown, wait, say, remember, tidy, suggest, journal, notes, recall, excited, annoyed, how, fight, idle. In the Showground\'s ring or the Practical: step, use, shoot, rest, leave, and undo or restart in the Practical.';
  }

  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => process.exit(0));
  // Straight into the pet's own game: it never sees the save slots (or their Delete button).
  await p.evaluate(() => (document.querySelector('#title [data-play]') || document.querySelector('#title [data-new]'))?.click()); await p.waitForTimeout(500);
  await look(); await p.evaluate(() => { PT.lastText = PT.lastBar = PT.seen = PT.names = null; PT.lots = 0; });
  // Dungeon runs this session, counted from the save, and the diary line for each.
  const facts = () => p.evaluate(() => { const s = PT.pr.ownSave(), r = GQ.G.run; return s && { trips: s.trips || 0, in: !!r && !r.over && !r.arena?.lesson, dungeon: r?.dungeon?.name, gold: s.gold, lv: PT.t && document.getElementById('hud').innerText.match(/Character level (\d+)/)?.[1], clears: s.clears, ups: s.upgrades, blds: (s.buildings || []).length, kinds: [...new Set((s.buildings || []).map(b => b.type || b.id))], sup: s.supplies, stash: (s.stash || []).length, cls: s.unlocked }; });
  const remarks = path.join(path.dirname(saveFile), 'remarks', path.basename(file, '.log') + '.md'); fs.mkdirSync(path.dirname(remarks), { recursive: true });
  const HOME = path.dirname(saveFile), notebook = path.join(HOME, 'NOTEBOOK.md'), book = path.join(__dirname, 'BISCUIT.md'), fresh = fs.existsSync(path.join(HOME, 'FRESH')), basics = process.env.KNOWS === 'basics',
    // Which game and session this is, for his journal: finished games are filed by number, and every session has its prompt.
    count = d => fs.existsSync(d) ? fs.readdirSync(d).length : 0, label = process.env.LABEL || `Game ${fs.readdirSync(path.join(__dirname, 'playthroughs')).filter(d => /^\d+$/.test(d)).length + 1}, session ${Math.max(1, count(path.join(HOME, 'prompts')))}`, clockFile = path.join(HOME, 'playtime.json'), clock = fs.existsSync(clockFile) ? JSON.parse(fs.readFileSync(clockFile, 'utf8')) : { minutes: 0 };
  const evening = +process.env.EVENING || 0; // hours of game before bed, for a playthrough spread over a week
  let tripsSeen = null, ranIdle = false;
  // Firsts, for comparing one playthrough with another: each dungeon cleared, upgrade bought, class unlocked and tenth level, with when.
  const mileFile = path.join(path.dirname(saveFile), 'milestones.json'), miles = fs.existsSync(mileFile) ? JSON.parse(fs.readFileSync(mileFile, 'utf8')) : [], hit = new Set(miles.map(m => m.what));
  const mark = (f, falls) => { if (!f) return; const now = [...Object.keys(f.clears || {}).filter(k => f.clears[k] > 0).map(k => 'clear ' + k), ...(f.ups || []).map(k => 'upgrade ' + k), ...(f.cls || []).map(k => 'class ' + k), ...(f.kinds || []).map(k => 'build ' + k), ...Array.from({ length: Math.floor((+f.lv || 0) / 10) }, (_, i) => 'level ' + (i + 1) * 10)].filter(k => !hit.has(k));
    for (const what of now) { hit.add(what); miles.push({ what, hours: Math.round(clock.minutes / 6) / 10, runs: f.trips, level: +f.lv || +lastLv || null, falls }); } if (now.length) fs.writeFileSync(mileFile, '[\n' + miles.map(m => '  ' + JSON.stringify(m)).join(',\n') + '\n]\n');
    // The first clear of a dungeon and each new class also keep a copy of the save, to go back to (tools/replay.mjs, or play on from it).
    const firsts = now.filter(k => /^(clear|class) /.test(k)), what = firsts.filter(k => k.startsWith('clear')).at(-1) || firsts.at(-1); if (!what || !fs.existsSync(saveFile)) return;
    const dir = path.join(path.dirname(saveFile), 'saves'); fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(saveFile, path.join(dir, `${String(fs.readdirSync(dir).length + 1).padStart(2, '0')}-${what.replace(/ /g, '-')}.json`)); };
  const talk = process.env.HUDDLE, who = process.env.WHO || 'Biscuit', earFile = path.join(HOME, '.heard'), chat = () => talk && fs.existsSync(talk) ? fs.readFileSync(talk, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  let heard = fs.existsSync(earFile) ? +fs.readFileSync(earFile, 'utf8') : 0; const hear = () => fs.writeFileSync(earFile, String(heard)), fresher = () => chat().slice(heard).filter(m => m.who !== who), line = m => `${m.broken ? 'BROKEN? ' : ''}${m.who} (${m.h} h, level ${m.lv}): ${m.msg}`;
  // The latest few new messages, cut short. Competition entries go first, so nobody chases the same thing twice.
  let skimmed = 0; const skim = (most, long) => { const l = fresher(); heard = chat().length; hear(); skimmed = n; if (!l.length) return ''; const last = l.slice(-most), big = l.filter(m => m.broken && !last.includes(m)).slice(-2), show = [...big, ...last.slice(big.length)], cut = s => s.length > long ? s.slice(0, long).trimEnd() + '...' : s;
    return `THE HUDDLE, what's new${l.length > show.length ? ` (${l.length - show.length} more not shown)` : ''}: ${show.map(m => cut(line(m))).join('\n')}`; };
  let wrote = false, said = 0, lastLv = '?', n = 0, acts = 0, trips0 = (await facts())?.trips || 0; const save = t => fs.appendFileSync(file, t + '\n');
  const keep = async () => { const o = await p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k !== 'petgamer'))); fs.writeFileSync(saveFile + '.tmp', JSON.stringify(o, null, 1) + '\n'); fs.renameSync(saveFile + '.tmp', saveFile); };
  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => process.exit(0));
  let busy = Promise.resolve();
  http.createServer((q, res) => { let c = ''; q.on('data', d => c += d); q.on('end', () => { busy = busy.then(async () => {
    if (n >= cap) { res.end(`THE SESSION IS OVER (${cap} calls). Stop playing now and write your report. (You filed ${said} remarks.)\n`); return; }
    n++; let halted = false, did = 0; const notes = []; let t;
    try {
      for (const a of c.split(/;(?=\s*(?:look|go|enter|press|type|choose|key|more|items|wear|build|move|face|takedown|wait|say|remember|tidy|suggest|journal|notes|recall|fight|idle|map|walk|step|use|shoot|rest|leave|undo|restart|huddle|broken|fish|excited|annoyed|how|bed)\b)/).map(x => x.trim().replace(/;$/, '')).filter(Boolean)) {
        if (++did > 16) { notes.push('(Only the first 16 actions in a call are played. The rest were skipped, so send them again.)'); break; }
        if (halted && !/^(say|broken|excited|annoyed|remember|tidy|suggest|bed|huddle (?!wait$)\S)/.test(a)) continue; // a remark is kept even when the actions around it are skipped
        const f = await facts(); acts++;
        if (f && !f.in) await p.evaluate(async () => { if (!GQ.G.save) return; PT.away ||= await import('./js/away.js'); PT.awayMark = PT.away.markAway(GQ.G.save); });
        const out = f && !f.in && f.trips - trips0 >= runCap && (/^enter/.test(a) || /^(press|key)/.test(a) && /Set out|Climb down/.test(await p.evaluate(() => document.querySelector('#modal .place.dungeons, #modal .place.delve')?.innerText || '')) && !/esc|leave|press 1$/i.test(a));
        const note = out ? `!You've had your ${runCap} runs for this session. Tidy up in town if you like, then write your report.` : await act(a);
        if (note?.startsWith('STOP')) { if (note.length > 5) notes.push(note.slice(5)); halted = true; continue; }
        if (note) notes.push(note.replace(/^!/, ''));
        // Repeat: the game's own Idle goes straight back in after a clear, so do the same (up to ten runs a call).
        // The game's own summary of the whole stretch goes last, as it does on screen.
        const tally = async first => p.evaluate(first => { const r = GQ.G.run; if (first) { PT.sum = PT.awayMark; PT.awayMark = null; } if (PT.sum && r?.over) PT.away.tallyAway(PT.sum, r, PT.ends.at(-1)); }, first);
        let cleared = 0; if (a === 'idle' && note?.[0] !== '!') await tally(true);
        for (let k = 1; a === 'idle' && note?.[0] !== '!' && k < (/^delve/i.test(await p.evaluate(() => GQ.G.run?.dungeonId || '')) ? 2 : 10); k++) { // two trips down the Delve, because they're long
          const again = await p.evaluate(() => PT.gear.hasUpgrade(GQ.G.save, 'repeat') && PT.sv.loadSettings().repeat === 'on' && (GQ.G.run?.delve ? /You fell|Back in town/ : /Dungeon cleared|Back in town/).test(document.getElementById('modal').innerText) && GQ.G.run?.dungeon?.name), f2 = await facts();
          if (!again || f2.trips - trips0 >= runCap) break;
          await act('press Back to town'); const e = await act('enter ' + again); if (e?.[0] === '!') break;
          // Clears only get counted, since the summary has the rest. Anything else is told in full.
          const went = await act('idle'); if (/^Dungeon cleared/.test(went)) { if (cleared) notes.pop(); notes.push(`Repeat sends you straight back in: cleared ${++cleared} more time${cleared > 1 ? 's' : ''}.`); } else { cleared = 0; notes.push(`Repeat sends you straight back in (run ${k + 1}). ${went}`); } await tally(false);
        }
        if (a === 'idle') { const sum = await p.evaluate(() => { const x = PT.sum; PT.sum = null; if (!(x?.runs > 1)) return ''; const l = PT.away.awayLines(GQ.G.save, x); return `THE WHOLE STRETCH: ${l.title}. ${l.lines.join(' ')}`; }); if (sum) notes.push(sum); }
        if (note?.[0] === '!') { notes.push('(Stopped there; any later actions in this call were skipped, but remarks are kept.)'); halted = true; }
      }
      t = [...notes, await look()].join('\n'); await p.evaluate(() => { PT.told = PT.labels.filter(x => x[0] === '['); PT.toldAt = PT.where(); }); await keep();
    } catch (e) { t = [...notes, 'The tool hiccuped: ' + String(e.message).slice(0, 150)].join('\n'); }
    const f = await facts().catch(() => null); if (f?.lv) lastLv = f.lv;
    clock.falls = (clock.falls || 0) + await p.evaluate(() => { const n = (PT.ends || []).filter(k => k === 'death').length; PT.ends = []; return n; }).catch(() => 0);
    ranIdle ||= /(^|;)\s*idle\b/.test(c);
    const secs = await p.evaluate(() => { const v = PT.secs || 0; PT.secs = 0; return v; }).catch(() => 0), trips = f ? f.trips : tripsSeen; // plus time in town after each run
    clock.minutes += secs / 60 + (tripsSeen === null ? 0 : (trips - tripsSeen) * (ranIdle ? 0.1 : 1)) + (evening && f && !f.in ? 1 / 3 : 0); /* playing in evenings, reading and shopping count too: 20 seconds a call in town */ if (trips !== tripsSeen) { tripsSeen = trips; ranIdle = false; } fs.writeFileSync(clockFile, JSON.stringify({ minutes: Math.round(clock.minutes * 10) / 10, falls: clock.falls || 0, slept: clock.slept || 0 }) + '\n'); mark(f, clock.falls || 0);
    // Where things stood after every call, for seeing what piles up and how long the waits are (paths.py reads it).
    if (f) fs.appendFileSync(path.join(HOME, 'timeline.jsonl'), JSON.stringify({ h: Math.round(clock.minutes / 0.6) / 100, runs: f.trips, falls: clock.falls || 0, lv: +f.lv || +lastLv || 1, gold: f.gold, stash: f.stash, at: f.in ? f.dungeon : 'town', sup: f.sup }) + '\n');
    if (talk && n - skimmed >= 10) { const l = skim(3, 220); if (l) t += '\n' + l; }
    if (evening && clock.minutes - (clock.slept || 0) >= evening * 60) t += `\nIt's getting late: you've been at it about ${((clock.minutes - (clock.slept || 0)) / 60).toFixed(1)} hours tonight. Find somewhere sensible to stop, then go to bed.`;
    t = `Call ${n} of ${cap}${f ? `, run ${Math.min(runCap, f.trips - trips0 + (f.in ? 1 : 0))} of ${runCap}, about ${(clock.minutes / 60).toFixed(1)} hours played` : ''}\n${t}`;
    save(`\n>>> ${c}\n${t}${errs.length ? '\nPAGE ERRORS ' + errs.splice(0).join(' ; ') : ''}`); res.end(t + '\n');
  }); }); }).listen(port, '127.0.0.1', () => console.log('ready'));
})();
