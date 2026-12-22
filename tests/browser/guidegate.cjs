// The guide leaves out parts of town you haven't opened yet.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const heads = async () => p.evaluate(async () => { const box = document.createElement('div'); box.innerHTML = GQ.guideHtml ? GQ.guideHtml() : ''; return [...box.querySelectorAll('h3')].map(h => h.textContent); });
  let h = await heads();
  if (!h.length) { await p.keyboard.press('o'); await p.waitForTimeout(300); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /guide|how it works|how the game works/i.test(b.textContent))?.click()); await p.waitForTimeout(300);
    h = await p.evaluate(() => [...document.querySelectorAll('.guidetext h3')].map(x => x.textContent)); }
  ok(h.length >= 8 && !h.includes('The Old Ridge') && !h.includes('Being mayor') && !h.includes('Pets'), 'fresh save: ' + h.join(', '));
  const txt = await p.evaluate(() => document.querySelector('.guidetext')?.textContent || '');
  ok(!txt.includes('Hilde also pins'), 'no tavern orders on a fresh save');
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
