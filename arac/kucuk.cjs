// Eşya modeli değişince: npm run dev açıkken `node arac/kucuk.cjs` (Playwright gerekir).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('http://localhost:5173/arac/kucuk.html');
  await p.waitForFunction(() => window.idler, { timeout: 60000 });
  for (const id of await p.evaluate(() => window.idler))
    fs.writeFileSync(path.join(__dirname, `../public/esya/${id}.webp`), Buffer.from((await p.evaluate((i) => window.ciz(i), id)).split(',')[1], 'base64'));
  await b.close();
})();
