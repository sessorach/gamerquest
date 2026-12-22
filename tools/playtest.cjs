// A text version of the game for an agent playtester. The server holds one browser with a
// fresh save; the client sends it one action and prints what a player would see, as text.
//   node tools/playtest.cjs serve <port> <turn cap> <log file>
//   node tools/playtest.cjs <port> <action...>
// Big actions keep the turn count (and the tokens) down: "go" walks all the way, and
// "fight" plays on until something needs a decision. Every turn is written to the log file.
const http = require('http'), fs = require('fs');
const [, , a0, ...rest] = process.argv;
if (a0 !== 'serve') {
  const r = http.request({ host: '127.0.0.1', port: +a0, method: 'POST' }, res => { res.setEncoding('utf8'); res.on('data', d => process.stdout.write(d)); });
  r.on('error', e => console.log('The game is not running: ' + e.message)); r.end(rest.join(' '));
} else (async () => {
  const [port, cap, file] = [+rest[0], +rest[1], rest[2]];
  const { chromium } = require('playwright');
  const b = await chromium.launch({ handleSIGTERM: false }), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.env.GAME || 'http://localhost:8123/'); await p.waitForTimeout(900);
  await p.evaluate(async () => { window.PT = { g: await import('./js/game.js'), a: await import('./js/auto.js'), t: await import('./js/town.js'), bar: (await import('./js/game.js')).barAbilities, seen: 0 }; });

  // What's on screen. Buttons are numbered so they can be pressed.
  const look = () => p.evaluate(() => {
    const vis = e => e && !e.hidden && e.offsetParent !== null, clean = s => (s || '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
    const M = document.getElementById('modal'), T = document.getElementById('title'), out = [];
    const root = vis(M) || (!M.hidden && M.innerHTML) ? M : !T.hidden ? T : null;
    PT.btns = [];
    const ban = document.getElementById('banner'); if (!ban.hidden && ban.innerText.trim()) out.push('BANNER: ' + clean(ban.innerText).replace(/\n/g, ' - '));
    const number = (els, list) => { for (const e of els) { if (e.disabled || e.getClientRects().length === 0) continue; PT.btns.push(e); list.push(`[${PT.btns.length}] ${clean(e.innerText || e.getAttribute('aria-label') || e.title || e.placeholder || e.type).replace(/\n/g, ' ').slice(0, 60)}`); } };
    if (root) {
      let text = clean(root.innerText).replace(/\n/g, ' | '); if (text.length > 1400) text = text.slice(0, 1400) + ' ...(more below)';
      const same = PT.lastText === text; PT.lastText = text; if (same) text = '(The panel looks the same as last turn.)';
      const bs = []; number(root.querySelectorAll('button, input, select, a[href], [role=button], [data-hsel]:not(button)'), bs);
      out.push(text, 'BUTTONS: ' + bs.slice(0, 45).join(' ')); return out.join('\n');
    }
    const G = GQ.G, r = G.run;
    out.push(clean(document.getElementById('hud').innerText).replace(/\n/g, ' | ').slice(0, 260));
    if (r && !r.over) {
      const near = r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]).map(m => m.name || m.id);
      out.push(near.length ? 'Enemies in sight: ' + near.join(', ') : 'No enemies in sight.');
      const L = r.log.slice(-5).map(l => l.msg); out.push('Log: ' + L.join(' / '));
      const tr = document.getElementById('track'); if (!tr.hidden) out.push('Objectives: ' + clean(tr.innerText).replace(/\n/g, ' | '));
    } else if (G.town) {
      const t = G.town, s = G.save;
      if (t.say) out.push(`${t.say.name ? t.say.name + ' says' : 'It says'}: "${t.say.text}"`);
      if (t.msg) out.push('Message: ' + t.msg);
      if (t.room) out.push('You are inside. Things here: ' + ([...(t.objs || []), ...t.folk].map(o => o.name + (o.ghost ? ' [not yours yet]' : '')).filter(Boolean).join(', ') + ', the door'));
      else {
        const q = m => m === '!' ? ' (!)' : m === '?' ? ' (?)' : '';
        const all = t.place.filter((x, i, a) => x && a.indexOf(x) === i), up = all.filter(x => PT.t.placeBuilt(x, s)), no = all.filter(x => !up.includes(x));
        out.push('Places: ' + up.map(x => x.name + q(PT.t.placeMark(x, s))).join(', '));
        if (!PT.lots) { PT.lots = 1; out.push('Empty lots (listed once): ' + no.map(x => x.name).join(', ')); }
        out.push('People: ' + t.folk.map(f => f.name + q(PT.t.folkMark(f, s))).join(', '));
        if (s.buildings?.length) out.push('Your buildings: ' + s.buildings.map(x => x.id + '@' + x.x + ',' + x.y).join(', '));
      }
    }
    const bs = []; number(document.querySelectorAll('#hud button, #bar button'), bs); 
    const bar = clean(document.getElementById('bar').innerText).replace(/\n/g, ' '); if (!r) out.push('Hint line: ' + bar.slice(0, 400));
    out.push('BUTTONS: ' + bs.join(' ')); return out.join('\n');
  });

  async function act(c) {
    const [verb, ...w] = c.trim().split(/\s+/), arg = w.join(' ');
    if (verb === 'look' || !verb) return '';
    if (verb === 'press') {
      const h = await p.evaluateHandle(n => /^\d+$/.test(n) ? PT.btns[n - 1] : PT.btns.find(e => (e.innerText || '').toLowerCase().includes(n.toLowerCase())), arg), el = h.asElement();
      if (!el) return 'No such button.';
      if (await el.evaluate(e => e.tagName === 'SELECT')) return 'That is a dropdown: use  choose <number> <option>.';
      try { await el.click({ timeout: 2500 }); } catch { return 'That button could not be pressed.'; }
      await p.waitForTimeout(900); return '';
    }
    if (verb === 'type') { await p.evaluate(() => document.querySelector('#modal input, #title input')?.focus()); await p.keyboard.press('Control+A'); await p.keyboard.type(arg.slice(0, 40)); return ''; }
    if (verb === 'choose') { const h = await p.evaluateHandle(n => PT.btns[n - 1], w[0]); try { await h.asElement().selectOption({ label: w.slice(1).join(' ') }, { timeout: 1500 }); } catch { return 'No such option.'; } await p.waitForTimeout(300); return ''; }
    if (verb === 'key') { if (!/^[A-Za-z0-9]{1,12}$/.test(arg)) return 'Bad key.'; try { await p.keyboard.press(arg); } catch { return 'No such key.'; } await p.waitForTimeout(500); return ''; }
    if (verb === 'go') {
      const at = await p.evaluate(n => {
        const t = GQ.G.town; if (!t || GQ.G.run) return 'You can only walk to places in town.'; if (!document.getElementById('modal').hidden) return 'A panel is open. Close it first (key Escape).';
        n = n.toLowerCase(); const cv = document.getElementById('cv'); cv.focus();
        const has = o => (o.name || '').toLowerCase().includes(n) || o.id === n;
        let w, h, ok, me, goals;
        w = t.w; h = t.h; me = t.p; ok = (x, y) => PT.t.townWalkable(t, x, y); goals = new Set();
        const f = t.folk.find(has), b = (t.buildings || []).find(has), o = (t.objs || []).find(has); let pl = null;
        if (o && !f) goals.add(o.y * w + o.x); if (t.room && /door/.test(n)) t.rows.forEach((r, y) => [...r].forEach((c, x) => c === 'D' && goals.add(y * w + x)));
        if (f) goals.add(f.y * w + f.x); else { (t.place || []).forEach((x, i) => { if (x && has(x)) { pl = x; goals.add(i); } }); if (!pl && b) goals.add(b.y * w + b.x); if (!goals.size && /gate/.test(n) && t.gate) goals.add(t.gate.y * w + t.gate.x); if (!goals.size && /pond|water/.test(n)) t.rows.forEach((r, y) => [...r].forEach((c, x) => c === '~' && goals.add(y * w + x))); }
        if (!goals.size) return 'Nothing in town is called that.';
        const walk = goals => { const q = [me], from = new Map([[me.y * w + me.x, null]]);
        while (q.length) { const c = q.shift(); for (const [k, dx, dy] of [['ArrowUp', 0, -1], ['ArrowDown', 0, 1], ['ArrowLeft', -1, 0], ['ArrowRight', 1, 0]]) { const x = c.x + dx, y = c.y + dy, i = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h) continue; if (goals.has(i)) { t.p = { x: c.x, y: c.y }; GQ.drawTown(); return { key: k }; } if (ok(x, y) && !from.has(i)) { from.set(i, 1); q.push({ x, y }); } } }
          return null; };
        // Something past the shut gate: you get as far as the gate.
        return walk(goals) || (t.gate && walk(new Set([t.gate.y * w + t.gate.x]))) || 'You can\'t find a way there.';
      }, arg);
      if (typeof at === 'string') return at;
      await p.keyboard.press(at.key); await p.waitForTimeout(700); return '';
    }
    if (verb === 'fight') {
      const why = await p.evaluate(async () => {
        const G = GQ.G, r = G.run, g = PT.g; if (!r || r.over) return 'You are not in a dungeon.'; if (!document.getElementById('modal').hidden) return 'A panel is open.';
        const ids = PT.bar(G.save, G.stats).filter(Boolean).map(a => a.id), start = r.floor, k0 = r.kills; let n = 0;
        while (n++ < 1500 && G.run === r && !r.over) {
          if (r.hp < G.stats.maxHp * 0.35 && PT.a.enemyInSight() && !PT.warned) { PT.warned = 1; return `You stop: Health is low (${r.hp} of ${G.stats.maxHp}) with enemies in sight. "fight" again carries on.`; }
          if (r.hp > G.stats.maxHp * 0.5) PT.warned = 0;
          const c = PT.a.autoChoice({}, ids, {}, false);
          if (c.stop) return c.stop === 'explored' ? `Floor explored. You stand on the ${c.portal ? 'way home' : 'stairs'} (key Enter uses it).` : 'You see nothing left to do on this floor.';
          const step = st => st === 'enter' ? g.interact() : Array.isArray(st) && g.move(st[0], st[1]);
          let ok = c.ability ? g.useAbility(c.ability, c.dir) : c.shot ? g.shootAt(c.shot) : step(c.step);
          if (!ok && !c.step && !r.over) ok = step(PT.a.autoStep(false));
          if (!ok && n > 5 && PT.last === n - 1) return 'You can\'t get any further that way.'; if (!ok) PT.last = n;
          if (r.boonPick || r.floor !== start) break;
        }
        return `You fight and explore. ${r.kills - k0} kills.`;
      });
      await p.keyboard.press('Shift'); await p.evaluate(() => { if (GQ.G.run && !GQ.G.run.over) dispatchEvent(new Event('resize')); });
      await p.waitForTimeout(2200); return why;
    }
    return 'Unknown action. Use: look, go <name>, press <number or text>, type <text>, choose <number> <option>, key <Key>, fight.';
  }

  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => process.exit(0));
  await look();
  let n = 0; const save = t => fs.appendFileSync(file, t + '\n');
  http.createServer((q, res) => { let c = ''; q.on('data', d => c += d); q.on('end', async () => {
    if (n >= cap) { res.end(`TURN LIMIT REACHED (${cap}). Stop playing now and write your report.`); return; }
    n++; let t; try { const note = await act(c); t = (note ? note + '\n' : '') + await look(); } catch (e) { t = 'The playtest tool hiccuped: ' + String(e.message).slice(0, 150); }
    t = `Turn ${n} of ${cap}\n${t}`; save(`\n>>> ${c}\n${t}${errs.length ? '\nPAGE ERRORS ' + errs.splice(0).join(' ; ') : ''}`); res.end(t + '\n');
  }); }).listen(port, '127.0.0.1', () => console.log('ready'));
})();
