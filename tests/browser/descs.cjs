const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const out = await p.evaluate(async () => { const g = await import('/js/game.js'); const { D } = await import('/js/data.js'); const s = GQ.G.save;
    s.unlocked = ['warrior', 'mage', 'priest', 'pyromancer']; s.totalXp = 3000; s.testTalents = true;
    const res = [];
    for (const act of [['warrior', 'mage'], ['priest', 'pyromancer']]) { s.active = act; for (const a of g.computeStats(s).abilities) res.push(a.id + ': ' + a.desc); }
    for (const c of Object.values(D.classes)) for (const a of c.abilities || []) res.push('raw ' + a.id + ': ' + g.abilityDesc(a));
    return res; });
  const bad = out.filter(l => l.includes('{'));
  console.log(out.filter(l => /throw|bandage|power|breath/.test(l)).join('\n')); console.log('unfilled:', bad.length, bad);
  console.log('ERRORS', errs); await b.close();
})();
