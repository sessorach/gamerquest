const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const setup = async ups => p.evaluate(async ups => { const { xpFor } = await import('./js/game.js'); const s = GQ.G.save;
    s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1, underways: 1, cinderdeep: 1 }; s.quests = { warren: 'done', workshop: 'done' };
    s.upgrades = ['workshop', 'board', ...ups]; s.totalXp = xpFor(70); s.gold = 99999; GQ.showTown(); }, ups);
  const openList = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'gate' || x.id === 'road' || x.id === 'dungeons') || { id: 'gate' }); }); await p.waitForTimeout(250); };
  await setup(['waybastion']); await openList();
  ok(!(await p.$("[data-mode]")), 'no Hard switch without the war drum');
  await setup(['waybastion', 'wardrum']); await openList();
  ok(!!(await p.$('[data-mode="bastion|hard"]')) && !(await p.$('[data-mode="cinderdeep|hard"]')), 'Hard switch on the Bastion only');
  await p.check('[data-mode="bastion|hard"]'); await p.waitForTimeout(200);
  const txt = await p.evaluate(() => document.getElementById('modal').innerText);
  ok(/as tough as level 71 ones/.test(txt), 'switch on, card explains');
  await p.click('[data-enter="bastion"]'); await p.waitForFunction(() => GQ.G.run, null, { timeout: 8000 }); await p.waitForTimeout(300);
  const r = await p.evaluate(async () => { const g = await import('./js/game.js'); const m = GQ.G.run.monsters.find(x => !x.def.boss && !x.elite) || GQ.G.run.monsters[0];
    const plain = g.foeAt(m.id, g.floorLvl()), at71 = g.foeAt(m.id, 71);
    return { hard: GQ.G.run.hard, lvl: g.floorLvl(), mlvl: m.def.lvl, hp: m.def.hp, plainHp: plain.hp, hp71: at71.hp, xp: m.def.xp, plainXp: plain.xp, hud: document.body.innerText.includes('Hard') }; });
  ok(r.hard === 71 && r.lvl === 52 && r.mlvl === 52 && r.hud, 'Bastion floor 1 stays level 52, Hard shown: ' + JSON.stringify(r));
  ok(r.hp === r.hp71 && r.hp > r.plainHp && r.xp === r.plainXp, 'monster has level-71 Health but level-52 XP');
  console.log('ERRORS', errs); await b.close();
})();
function GQ_hard() { return true; }
