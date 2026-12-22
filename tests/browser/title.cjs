const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  const a = await p.getAttribute('#portrait', 'src'); await p.waitForTimeout(1100); const c = await p.getAttribute('#portrait', 'src');
  console.log('changes:', a !== c, await p.evaluate(() => document.querySelector('.titlecard p').innerText));
  await p.screenshot({ path: `${S}/title.png` });
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  console.log('ERRORS', errs); await b.close();
})();
