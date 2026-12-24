// Oyunun gerçek sahnelerini çeker. Kullanım: node arac/ekran_cek.mjs <tr|en> <çıktı>
// npm run dev açıkken çalışır; önce: npm i --no-save puppeteer-core
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [dil, cikti, yalniz] = process.argv.slice(2);
fs.mkdirSync(cikti, { recursive: true });
const S = ['cezve','radyo','gazlambasi','daktilo','utu','calarsaat','kahvedegirmeni','telefon','bisikletzili','fotomakinesi','dikismakinesi','tramvay'];
const T = { tr: { tez: 'Tezgâha al', devam: 'Kaldığın yerden devam et', raf: 'Raf', koli: 'Koliler' }, en: { tez: 'Put it on the bench', devam: 'Pick up where you left off', raf: 'Shelf', koli: 'Crates' } }[dil];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars'] });
const p = await b.newPage();
const hatalar = [];
p.on('pageerror', (e) => hatalar.push(e.message));
await p.setViewport({ width: 440, height: 900, deviceScaleFactor: 3 });
const uyu = (ms) => new Promise((r) => setTimeout(r, ms));
const g = new Date().toLocaleDateString('sv');
async function ac(k) {
  await p.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
  await p.evaluate((k) => localStorage.setItem('CapacitorStorage.emutamir.kayit', JSON.stringify(k)), {
    surum: 1, is: null, raf: [], ayar: { ses: false, muzik: false, titresim: false }, ogrenildi: ['kazima','alet','cevir','vida','takma','boya'], dil, usta: false, koliBas: null, gun: null, teklif: true, sus: { duvar: 0, isik: true, kedi: true }, ...k });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.oyun && window.oyun.hal !== 'bos' && !document.getElementById('splash'), { timeout: 30000 });
  await p.evaluate(() => { oyun.r.setPixelRatio(3); oyun.boyutla(); });
}
const dugme = (s) => p.evaluate((s) => [...document.querySelectorAll('#alt .dugme, #ev button')].find((x) => x.textContent === s).click(), s);
const cek = async (ad) => { await p.screenshot({ path: `${cikti}/${ad}.png` }); console.log(dil, ad); };
const raf = (l) => l.map((e, i) => ({ esya: e, tohum: i + 3, tarih: g, kac: 1 }));
async function is(esya, islem, tohum) {
  await ac({ is: { esya, tohum, adim: 0, veri: null }, raf: raf(S) });
  await p.evaluate(async (i) => { const l = oyun.g.esya.islemler, n = l.indexOf(i); oyun.k.is.adim = n; oyun.adimKur(n); }, islem);
  await dugme(T.devam);
  await uyu(1500);
}
/** Eşyanın üstünde parmak gezdirir; oran hedefe gelince elini kaldırmadan durur. */
async function surt(hedef, { gen = 105, boy = 105, dx = 0, dy = 0, son = [30, 10] } = {}) {
  const o = () => p.evaluate(() => { const d = oyun.durum(); return { x: d.esya.x, y: d.esya.y, oran: d.oran }; });
  let d = await o();
  await p.mouse.move(d.x + dx, d.y + dy); await p.mouse.down();
  for (let i = 0; i < 400 && d.oran < hedef; i++) {
    const t = i * 0.55;
    await p.mouse.move(d.x + dx + Math.sin(t) * gen, d.y + dy + ((i % 60) / 30 - 1) * boy, { steps: 3 });
    if (i % 4 === 3) d = await o();
  }
  for (let i = 0; i < 14; i++) await p.mouse.move(d.x + dx + son[0] + Math.sin(i * 1.1) * 34, d.y + dy + son[1] + Math.cos(i) * 12, { steps: 2 });
  return d.oran;
}
const isler = {
  async karsi() {
    const n = await (async () => { await ac({ is: { esya: 'gramofon', tohum: 7, adim: 0, veri: null }, raf: raf(S) }); return p.evaluate(() => oyun.g.esya.islemler.length); })();
    await ac({ is: { esya: 'gramofon', tohum: 7, adim: n, veri: null }, raf: raf(S) });
    await uyu(1800); await p.evaluate(() => oyun.arayuz.bol(0.42, true)); await uyu(400); await cek('karsi');
  },
  async kazima() { await is('cezve', 'kazima', 5); console.log(await surt(0.42)); await cek('kazima'); await p.mouse.up(); },
  async yikama() { await is('radyo', 'yikama', 4); console.log(await surt(0.4)); await cek('yikama'); await p.mouse.up(); },
  async boya() { await is('caydanlik', 'boya', 4); console.log(await surt(0.4)); await cek('boya'); await p.mouse.up(); },
  async parlatma() { await is('semaver', 'parlatma', 4); console.log(await surt(0.45)); await cek('parlatma'); await p.mouse.up(); },
  async dert() {
    await ac({ raf: raf(['cezve']) });
    await p.waitForFunction(() => document.querySelector('#balon:not(.gizli)'), { timeout: 20000 }); await uyu(1100); await cek('dert');
  },
  async raf() { await ac({ raf: raf(S), koliBas: g }); await dugme(T.raf); await uyu(1700); await p.evaluate(() => oyun.arayuz.notGoster(null)); await uyu(400); await cek('raf'); },
  async koliler() { await ac({ raf: raf([...S, 'caydanlik', 'havan', 'kalemtiras']), koliBas: '2026-11-01' }); await dugme(T.koli); await uyu(900); await p.evaluate(() => { const i = document.querySelector('.ic'); i.scrollTop = document.querySelectorAll('.koli')[1].offsetTop - i.offsetTop - 6; }); await uyu(300); await cek('koliler'); },
};
for (const [ad, f] of Object.entries(isler)) { if (yalniz && ad !== yalniz) continue; try { await f(); } catch (e) { console.log('HATA', ad, e.message); } }
console.log('sayfa hataları:', hatalar.length, hatalar.slice(0, 3));
await b.close();
