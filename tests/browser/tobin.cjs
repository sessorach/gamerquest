const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  const out = {};
  const key = async k => { await p.keyboard.press(k); await p.waitForTimeout(60); };
  // Walk next to someone and bump them: teleport the player beside (x,y), then step in.
  const bump = async (x, y) => { await p.evaluate(([x, y]) => { GQ.G.town.p = { x: x + 1, y }; GQ.drawTown(); }, [x, y]); await key('ArrowLeft'); };
  const st = () => p.evaluate(() => ({ quests: GQ.G.save.quests, ups: GQ.G.save.upgrades, sup: GQ.G.save.supplies, say: GQ.G.town.say?.text?.slice(0, 70), msg: GQ.G.town.msg?.slice(0, 90),
    marks: GQ.G.town.marks.map(m => m.m + '@' + m.x + ',' + m.y).join(' '), tobin: GQ.G.town.folk.some(f => f.name === 'Tobin') }));
  out.start = await st();
  // the board before it's built
  await bump(18, 6); out.boardBefore = (await st()).say;
  out.buildBtnBefore = await p.evaluate(() => !!document.getElementById('tobuild'));
  // finish the Warren
  await p.evaluate(() => { const s = GQ.G.save; s.quests.warren = 'done'; s.clears = { warren: 1 }; GQ.G.town = null; });
  await p.evaluate(async () => { const { D } = await import('/js/data.js'); }); 
  await p.evaluate(() => GQ.view ? 0 : 0);
  // rebuild the town so Tobin appears
  await p.evaluate(async () => { const t = await import('/js/town.js'); GQ.G.town = t.makeTown({ x: 10, y: 10 }, GQ.G.save); GQ.drawTown(); });
  out.afterWarren = await st();
  await p.evaluate(() => { GQ.G.town.p = { x: 16, y: 7 }; GQ.drawTown(); }); await key("ArrowUp"); out.offer1 = await st();
  await p.evaluate(() => { GQ.G.save.supplies.scrap = 12; GQ.drawTown(); }); out.ready1 = (await st()).quests;
  await bump(25, 6); out.handin1 = await st();
  out.buildBtnAfter = await p.evaluate(() => !!document.getElementById('tobuild'));
  await bump(25, 6); out.offer2 = await st();
  await p.evaluate(() => { GQ.G.save.supplies.timber = 40; GQ.drawTown(); });
  await bump(21, 9); out.handin2 = await st();
  await p.screenshot({ path: `${S}/tobin_town.png` });
  // the workshop
  await p.evaluate(() => { GQ.G.save.supplies = { scrap: 80, timber: 120, ore: 100 }; }); await p.evaluate(() => { GQ.G.town.p = { x: 18, y: 9 }; GQ.drawTown(); }); await key('ArrowRight'); out.page = await p.evaluate(() => document.querySelector('.place h2, #modal h2')?.textContent);
  await p.evaluate(() => { Object.assign(GQ.G.save.supplies, { heartwood: 99, contraband: 99, planks: 99, tools: 99, ore: 99, fittings: 99, lenses: 99 }); GQ.G.save.gold += 5000; }); await p.evaluate(() => document.querySelector("[data-ctab=cottage]")?.click()); await p.waitForTimeout(80);
  for (const id of ['chest', 'shelves', 'rack', 'lens']) { await p.evaluate(id => document.querySelector(`[data-upbuy="${id}"]`).click(), id); await p.waitForTimeout(80); }
  out.ups = await p.evaluate(() => GQ.G.save.upgrades);
  out.note = await p.evaluate(() => document.querySelector('.note')?.textContent);
  await p.screenshot({ path: `${S}/tobin_shop.png` });
  // cottage
  await p.evaluate(async () => { const gear = await import('/js/gear.js'); const s = GQ.G.save;
    for (const sl of ['ring', 'gloves', 'helmet', 'boots', 'weapon', 'chest']) s.stash.push(gear.makeItem(20, 'magic', 0, sl));
    const { D } = await import('/js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'home')); });
  await p.waitForTimeout(150);
  out.cottage = await p.evaluate(() => { const r = { sort: document.querySelectorAll('[data-hsort]').length, stat: document.querySelectorAll('#hstat option').length }; GQ.openCottage('saved'); r.saved = !!document.body.innerText.match(/Saved items · 0 of 20/); GQ.openCottage('sets'); r.sets = document.body.innerText.includes('Gear sets · 0 of 2'); GQ.openCottage('bucket'); r.sort = document.querySelectorAll('[data-hsort]').length; r.stat = document.querySelectorAll('#hstat option').length; GQ.openCottage('gear'); return r; });
  const uids = await p.evaluate(() => GQ.G.save.stash.map(i => i.uid));
  // save two into the chest
  for (const u of uids.slice(0, 2)) { await p.evaluate(u => { const v = (GQ.G.save.vault || []).some(i => i.uid === u); if (!document.querySelector(`[data-hsel="${u}"]`)) GQ.openCottage(v ? 'saved' : 'gear'); document.querySelector(`[data-hsel="${u}"]`).click(); }, u); await p.waitForTimeout(350); await p.evaluate(() => document.querySelector('[data-tovault]').click()); await p.waitForTimeout(60); }
  out.vault = await p.evaluate(() => GQ.G.save.vault.length + '/' + GQ.G.save.stash.length);
  // sort by level, filter by a stat
  await p.evaluate(() => GQ.openCottage('bucket')); await p.waitForTimeout(80);
  await p.evaluate(() => document.querySelector('[data-hsort="level"]').click()); await p.waitForTimeout(60);
  const opt = await p.evaluate(() => document.querySelectorAll('#hstat option')[1]?.value);
  await p.selectOption('#hstat', opt); await p.waitForTimeout(100);
  out.filtered = await p.evaluate(opt => ({ opt, shown: document.querySelectorAll('.sitem').length, want: GQ.G.save.stash.filter(i => i.stats?.[opt]).length }), opt);
  await p.selectOption('#hstat', ''); await p.waitForTimeout(60);
  // equip a vault item, save set A, equip stash things, save set B, swap back
  await p.evaluate(u => { const v = (GQ.G.save.vault || []).some(i => i.uid === u); if (!document.querySelector(`[data-hsel="${u}"]`)) GQ.openCottage(v ? 'saved' : 'gear'); document.querySelector(`[data-hsel="${u}"]`).click(); }, uids[0]); await p.waitForTimeout(60);
  await p.evaluate(() => document.querySelector('[data-equip]').click()); await p.waitForTimeout(60);
  await p.evaluate(() => GQ.openCottage('sets')); await p.waitForTimeout(100); await p.fill('#gsetname', 'A'); await p.evaluate(() => document.querySelector('#gsetform button').click()); await p.waitForTimeout(80);
  await p.evaluate(u => { const v = (GQ.G.save.vault || []).some(i => i.uid === u); if (!document.querySelector(`[data-hsel="${u}"]`)) GQ.openCottage(v ? 'saved' : 'gear'); document.querySelector(`[data-hsel="${u}"]`).click(); }, uids[2]); await p.waitForTimeout(60);
  await p.evaluate(() => document.querySelector('[data-equip]').click()); await p.waitForTimeout(60);
  await p.evaluate(u => { const s = GQ.G.save; const sl = Object.keys(s.equip).find(k => s.equip[k]?.uid === u); document.querySelector(`[data-unequip]`) ; }, uids[0]);
  await p.evaluate(() => GQ.openCottage('sets')); await p.waitForTimeout(100); await p.fill('#gsetname', 'B'); await p.evaluate(() => document.querySelector('#gsetform button').click()); await p.waitForTimeout(80);
  out.full = await p.evaluate(() => document.body.innerText.includes('Your rack is full'));
  await p.evaluate(() => document.querySelector('[data-gsetwear="0"]').click()); await p.waitForTimeout(80);
  out.afterA = await p.evaluate(() => ({ equip: Object.values(GQ.G.save.equip).filter(Boolean).map(i => i.uid), vault: GQ.G.save.vault.map(i => i.uid), stash: GQ.G.save.stash.length, on: document.querySelector('.gset.on b')?.textContent }));
  out.uids = uids.slice(0, 3);
  // sell the stash: the vault stays
  await p.evaluate(() => GQ.openCottage('bucket')); await p.waitForTimeout(80);
  // Pieces better than what's on are kept back: put them in the sale too.
  await p.evaluate(() => { for (let e; (e = document.querySelector('#modal .sitem.out')); ) { if (!e.matches('.sel')) e.click(); document.querySelector('[data-sellout]').click(); } });
  await p.evaluate(() => document.getElementById('sellarm').click()); await p.waitForTimeout(50);
  await p.evaluate(() => document.getElementById('sellall').click()); await p.waitForTimeout(80);
  out.afterSell = await p.evaluate(() => ({ stash: GQ.G.save.stash.length, vault: GQ.G.save.vault.length }));
  await p.screenshot({ path: `${S}/tobin_home.png` });
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs); await b.close();
})();
