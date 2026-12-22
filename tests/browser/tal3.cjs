const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const T = await import('./js/talents.js'); const s = GQ.G.save, res = {};
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['warrior', 'mage', 'priest'];
    s.active = ['warrior', 'mage', 'priest']; for (const c of s.active) s.xp[c] = g.xpFor(23); s.totalXp = g.xpFor(40);
    const total = T.pointsTotal(s, 40); res.total = total; res.pointsAt = [4, 10, 20, 26, 30, 40].map(L => `${L}:${T.pointsTotal({}, L)}`).join(' ');
    // fill warrior deepest-first until tier 7 opens
    const spend = tree => { for (let more = true; more;) { more = false; for (const tier of [...T.tiersOf(tree)].reverse()) for (const t of tier) if (!more && T.canAdd(s, tree, t.id, total)) { T.addPoint(s, tree, t.id); more = true; } } };
    s.talents = {};
    for (let i = 0; i < 18; i++) { let done = false; for (const tier of [...T.tiersOf('warrior')].reverse()) for (const t of tier) if (!done && T.canAdd(s, 'warrior', t.id, total)) { T.addPoint(s, 'warrior', t.id); done = true; } }
    res.warSpent = T.spentIn(s, 'warrior'); res.warOpen = T.tiersOf('warrior').map((_, i) => T.tierOpen(s, 'warrior', i) ? 1 : 0).join('');
    spend('mage'); res.mageSpent = T.spentIn(s, 'mage'); res.mageOpen = T.tiersOf('mage').map((_, i) => T.tierOpen(s, 'mage', i) ? 1 : 0).join('');
    const tal = g.computeStats(s).tal; res.milestones = ['warlord', 'laststand', 'cryGuard', 'braceStand', 'bloodPrice', 'berserk', 'manaShield', 'spellblade', 'guardPct', 'manaOnSpellHit'].map(k => `${k}=${tal[k] ?? '-'}`).join(' ');
    // can't pull a tier-1 point that holds tier 2+ open
    const t1 = T.tiersOf('warrior')[0].find(t => s.talents.warrior[t.id]); res.canRemoveT1 = T.canRemove(s, 'warrior', t1.id);
    const t7 = T.tiersOf('warrior')[6].find(t => s.talents.warrior[t.id]); res.canRemoveT7 = t7 ? T.canRemove(s, 'warrior', t7.id) : 'none';
    res.gate = T.tierGate(s, 'priest', 2);
    s.talents.priest = { greatermend: 3 }; T.tidyTalents(s, total); res.afterTidy = JSON.stringify(s.talents);
    return res; });
  console.log(JSON.stringify(out, null, 1));
  await p.evaluate(() => GQ.openPlace && GQ.openPlace({ id: 'hall' })); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = [...document.querySelectorAll('[data-htab]')].find(b => b.dataset.htab === 'talents'); b && b.click(); }); await p.waitForTimeout(300);
  await p.screenshot({ path: `${process.env.S}/tal3.png`, fullPage: true });
  console.log('ERRORS', errs); await b.close();
})();
