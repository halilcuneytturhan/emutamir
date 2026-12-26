// Aboneliklerin inceleme görseli: Usta Kart ekranı, örnek fiyatla. Kullanım: node arac/abonelik_cek.mjs [reklamli]
// Tarayıcıdaki deneme reklamı "Reklamsız dükkân" maddesini açar; mağazadaki sürüm reklamsızken madde kapatılır.
// npm run dev açıkken çalışır (KOK ile adres verilir); önce: npm i --no-save puppeteer-core
import puppeteer from 'puppeteer-core';
const KOK = process.env.KOK ?? 'http://localhost:5187', reklamli = process.argv[2] === 'reklamli';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars'] });
const p = await b.newPage();
await p.setViewport({ width: 402, height: 874, deviceScaleFactor: 3 });
if (!reklamli) {
  await p.setRequestInterception(true);
  p.on('request', async (r) => {
    if (!/\/src\/reklam\.ts/.test(r.url())) return r.continue();
    const t = await (await fetch(r.url())).text();
    r.respond({ status: 200, contentType: 'text/javascript', body: t.replace(/get kurulu\(\)[^{]*\{/, '$& return false;') });
  });
}
await p.goto(`${KOK}/?magaza=1`, { waitUntil: 'domcontentloaded' });
await p.evaluate(() => localStorage.setItem('CapacitorStorage.emutamir.kayit', JSON.stringify({
  surum: 1, is: null, raf: [{ esya: 'cezve', tohum: 3, tarih: new Date().toLocaleDateString('sv'), kac: 1 }], ayar: { ses: false, muzik: false, titresim: false }, ogrenildi: ['kazima'], dil: 'tr', usta: false, haberSoruldu: true, koliBas: null, gun: null, teklif: true, sus: { duvar: 0, isik: true, kedi: true } })));
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.oyun && window.oyun.hal !== 'bos' && !document.getElementById('splash'), { timeout: 30000 });
await p.evaluate(() => oyun.sayfalar.usta());
await new Promise((r) => setTimeout(r, 1500));
const madde = await p.evaluate(() => document.body.innerText.includes('Reklamsız'));
if (madde !== reklamli) throw new Error('Reklamsız maddesi beklenen gibi değil');
await p.screenshot({ path: 'magaza/abonelik_inceleme.png' });
await b.close();
console.log('magaza/abonelik_inceleme.png');
