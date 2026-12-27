// Oyunun gerçek sahnelerini çeker. Kullanım: node arac/ekran_cek.mjs <tr|en> <6.9|6.3> <ham klasörü> [sahne,sahne]
// Sahne, görselin tentenin altında kalan kısmı kadardır; eni mağaza ölçüsündedir. npm run dev açıkken çalışır (KOK ile adres verilir); önce: npm i --no-save puppeteer-core
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [dil, ekran, ham, yalniz] = process.argv.slice(2);
const KOK = process.env.KOK ?? 'http://localhost:5187', cikti = `${ham}/${ekran}/${dil}`;
const [EN, BOY] = { '6.9': [440, 742], '6.3': [402, 678] }[ekran];
fs.mkdirSync(cikti, { recursive: true });
const S = ['cezve','radyo','gazlambasi','daktilo','utu','calarsaat','kahvedegirmeni','telefon','bisikletzili','fotomakinesi','dikismakinesi','tramvay'];
const T = { tr: { tez: 'Tezgâha al', devam: 'Kaldığın yerden devam et' }, en: { tez: 'Put it on the bench', devam: 'Pick up where you left off' } }[dil];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars'] });
const p = await b.newPage();
const hatalar = [];
p.on('pageerror', (e) => hatalar.push(e.message));
await p.setViewport({ width: EN, height: BOY, deviceScaleFactor: 3 });
const uyu = (ms) => new Promise((r) => setTimeout(r, ms));
const g = new Date().toLocaleDateString('sv');
async function ac(k) {
  await p.goto(`${KOK}/`, { waitUntil: 'domcontentloaded' });
  await p.evaluate((k) => localStorage.setItem('CapacitorStorage.emutamir.kayit', JSON.stringify(k)), {
    surum: 1, is: null, raf: [], ayar: { ses: false, muzik: false, titresim: false }, ogrenildi: ['kazima','alet','cevir','vida','takma','boya'], dil, usta: false, haberSoruldu: true, koliBas: null, gun: null, sus: { duvar: 0, isik: true, kedi: true }, ...k });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.oyun && window.oyun.hal !== 'bos' && !document.getElementById('splash'), { timeout: 30000 });
  await p.evaluate(() => { for (const d of [oyun.arayuz.geri, oyun.arayuz.ayarD]) d.style.visibility = 'hidden'; });
  await p.evaluate(() => { oyun.r.setPixelRatio(3); oyun.boyutla(); });
}
const PAZAR = { para: 240, tarih: '', tohum: 41, no: 0, tur: {}, biten: 0, raf: [], mal: [], legen: null, sap: null };
const dugme = (s) => p.evaluate((s) => [...document.querySelectorAll('#alt .dugme, #ev button')].find((x) => x.textContent === s).click(), s);
const cek = async (ad) => { await p.screenshot({ path: `${cikti}/${ad}.png` }); console.log(dil, ad); };
const raf = (l, kac = 1) => l.map((e, i) => ({ esya: e, tohum: i + 3, tarih: g, kac }));
const yaklas = (y) => p.evaluate((y) => { oyun.yakinlik = y; oyun.bakisKur(oyun.bakis, true); }, y);
async function is(esya, islem, tohum, yakin = 1) {
  await ac({ is: { esya, tohum, adim: 0, veri: null }, raf: raf(['cezve']) });
  await p.evaluate(async (i) => { const l = oyun.g.esya.islemler, n = l.indexOf(i); oyun.k.is.adim = n; oyun.adimKur(n); }, islem);
  await dugme(T.devam); await p.evaluate(() => oyun.arac && oyun.aletAl(oyun.arac));
  await uyu(1500);
  await yaklas(yakin); await uyu(200);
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
    const n = await (async () => { await ac({ is: { esya: 'gramofon', tohum: 7, adim: 0, veri: null }, raf: raf(['cezve']) }); return p.evaluate(() => oyun.g.esya.islemler.length); })();
    await ac({ is: { esya: 'gramofon', tohum: 7, adim: n, veri: null }, raf: raf(['cezve']) });
    await uyu(1800); await p.evaluate(() => oyun.arayuz.bol(0.42, true)); await yaklas(1.1); await uyu(400); await cek('karsi');
  },
  async kazima() { await is('cezve', 'kazima', 5); console.log(await surt(0.42)); await cek('kazima'); await p.mouse.up(); },
  async yikama() { await is('bavul', 'yikama', 4); console.log(await surt(0.4)); await cek('yikama'); await p.mouse.up(); },
  async parlatma() { await is('semaver', 'parlatma', 4, 1.2); console.log(await surt(0.45)); await cek('parlatma'); await p.mouse.up(); },
  async dert() {
    await ac({ raf: raf(['cezve']) });
    await p.evaluate(() => oyun.ileri());
    await p.waitForFunction(() => document.querySelector('#balon:not(.gizli)'), { timeout: 20000 }); await uyu(1100); await cek('dert');
  },
  /** Hikmet'in tezgâhı: içinde ne olduğu belli olmayan üç topak. */
  async pazar() {
    await ac({ raf: raf(S, 4), pazar: PAZAR }); await p.evaluate(() => oyun.pazaraGit());
    await p.waitForFunction(() => oyun.hal === 'pazar' && document.querySelector('#balon:not(.gizli)'), { timeout: 20000 }); await uyu(1800);
    await p.evaluate(() => { oyun.arayuz.notGoster(null); oyun.arayuz.paraGoster(null); }); await uyu(500); await cek('pazar');
  },
  /** Topağın kabuğu yarıya kadar kırılmış. */
  async kabuk() {
    await ac({ raf: raf(S, 4), pazar: PAZAR, is: { esya: 'pz_vazo_1_11', tohum: 11, adim: 0, veri: null, islem: 'kabuk' } });
    await dugme(T.devam); await p.evaluate(() => oyun.arac && oyun.aletAl(oyun.arac)); await uyu(1500);
    for (let i = 0; i < 60; i++) {
      const d = await p.evaluate(() => { const d = oyun.durum(); return { x: d.esya.x, y: d.esya.y, oran: d.oran }; });
      if (d.oran >= 0.5) break;
      await p.mouse.click(d.x - 20 + (i % 3) * 34, d.y - 70 + (i % 5) * 16); await uyu(260);
    }
    const d = await p.evaluate(() => oyun.durum().esya); await p.mouse.move(d.x + 30, d.y - 20); await p.mouse.down(); await uyu(60); await cek('kabuk'); await p.mouse.up();
  },
  /** Ücreti oyuncu söyler. */
  async ucret() {
    const e = { esya: 'telefon', tohum: 7, veri: null };
    await ac({ is: { ...e, adim: 0 }, raf: raf(S.slice(0, 7), 1), pazar: PAZAR }); const n = await p.evaluate(() => oyun.g.esya.islemler.length);
    await ac({ is: { ...e, adim: n }, raf: raf(S.slice(0, 7), 1), pazar: PAZAR });
    await uyu(1200); await p.evaluate(() => oyun.teslim());
    await p.waitForFunction(() => document.querySelector('#fiyat:not(.gizli)'), { timeout: 20000 }); await p.evaluate(() => oyun.arayuz.paraGoster(null)); await uyu(1300); await cek('ucret');
  },
  async ev() { await ac({ raf: raf(S, 4), koliBas: g }); await uyu(2200); await cek('ev'); },
};
for (const [ad, f] of Object.entries(isler)) { if (yalniz && !yalniz.split(',').includes(ad)) continue; try { await f(); } catch (e) { console.log('HATA', ad, e.message); } }
console.log('sayfa hataları:', hatalar.length, hatalar.slice(0, 3));
await b.close();
