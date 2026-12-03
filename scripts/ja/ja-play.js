const { chromium } = require('playwright');
const [S, id, ...picks] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8081/');
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gonggong:v1:local:language', 'ja'); localStorage.setItem('gonggong:v1:local:ja:settings', JSON.stringify({ onboarded: true, autoPlayAudio: false, readingMode: undefined })); });
  await p.goto(`http://localhost:8081/mission/${id}?mode=play&from=place`); await p.waitForTimeout(4000);
  let i = 0;
  for (const t of picks) {
    await p.getByText(t, { exact: true }).last().click({ timeout: 70000 }).catch(async (e) => { await p.screenshot({ path: `${S}/play-stuck.png` }); throw e; });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${S}/play-${id}-${++i}.png` });
  }
  await p.waitForTimeout(12000);
  await p.screenshot({ path: `${S}/play-${id}-end.png` });
  console.log('done', errs.join('\n'));
  await b.close();
})().catch((e) => { console.log('FAIL', e.message.split('\n')[0]); process.exit(1); });
