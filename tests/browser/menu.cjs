const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1300, height: 850 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  console.log('link', await p.textContent('#tosettings'));
  await p.click('#tosettings'); await p.waitForTimeout(200);
  await p.screenshot({ path: `${S}/menu.png` });
  await p.click('#openguide'); await p.waitForTimeout(200);
  console.log('guide h3s', await p.evaluate(() => [...document.querySelectorAll('#modal h3')].map(h => h.textContent).join(', ')));
  await p.screenshot({ path: `${S}/guide.png`, fullPage: false });
  await p.click('#tabauto'); await p.waitForTimeout(100);
  console.log('back to menu', await p.evaluate(() => !!document.getElementById('openguide')));
  await p.keyboard.press('KeyO'); await p.waitForTimeout(100);
  console.log('closed', await p.evaluate(() => document.getElementById('modal').hidden));
  await p.evaluate(() => GQ.openPlace({ id: 'help', name: 'Signpost' })); await p.waitForTimeout(200); await p.screenshot({ path: S + '/sign.png' });

  console.log('errs', errs);
  await b.close();
})();
