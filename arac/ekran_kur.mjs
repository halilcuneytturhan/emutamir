// Ham sahneleri mağaza görseline çevirir. Kullanım: node arac/ekran_kur.mjs <tr|en> <ham klasörü> <çıktı klasörü>
// npm run dev açıkken çalışır; önce: npm i --no-save puppeteer-core
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [dil, ham, cikti] = process.argv.slice(2);
const L = [
  ['karsi', ['Paslı geldi,', 'pırıl pırıl oldu'], ['Comes in rusty,', 'leaves shining']],
  ['kazima', ['Pası kazı,', 'pul pul dökülsün'], ['Scrape the rust,', 'watch it flake off']],
  ['yikama', ['Köpükle, yıka,', 'kirli su aksın'], ['Soap it, rinse it', 'till it runs clear']],
  ['boya', ['Soyulan yeri', 'yeniden boya'], ['Brush new paint', 'on the bare patches']],
  ['parlatma', ['Bezi gezdir,', 'metal parlasın'], ['Rub with the cloth', 'until it gleams']],
  ['dert', ['Müşterinin derdi', 'hiç bitmez'], ['Every customer', 'has a story']],
  ['raf', ['Tamir ettiğin', 'sende kalır'], ['Fix it', 'and it’s yours']],
  ['koliler', ['8 koli,', '24 eşya daha'], ['8 crates,', '24 more items']],
];
const b64 = (f) => fs.readFileSync(f).toString('base64');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] });
const p = await b.newPage();
const KOK = 'http://localhost:5173';
for (const [boy, W, H] of [['6.9', 1320, 2868], ['6.3', 1206, 2622]]) {
  fs.mkdirSync(`${cikti}/${boy}/${dil}`, { recursive: true });
  await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await p.goto(`${KOK}/arac/katalog.html`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  for (const [i, [ad, tr, en]] of L.entries()) {
    const [s1, s2] = dil === 'tr' ? tr : en, don = (i * 37) % 90;
    await p.setContent(`<style>
@font-face{font-family:B;font-weight:800;src:url(${KOK}/fonts/Baloo2-800.ttf)}
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:radial-gradient(75% 42% at 50% 20%,#BE4228 0,#9A2E1E 48%,#6E1C13 100%)}
.c{position:absolute;opacity:.42;width:1.15em;height:1.15em}
.c{font-size:${W}px}
h1{position:absolute;left:0;right:0;top:${H * 0.036}px;text-align:center;font:800 ${W * 0.098}px/1.04 B;color:#FFF0D6;letter-spacing:-.01em;text-shadow:0 .035em 0 rgba(60,12,6,.55),0 .1em .28em rgba(50,10,5,.45)}
h1 b{color:#F6B840;font-weight:800;display:block}
.t{position:absolute;left:50%;top:${H * 0.14}px;width:${W * 0.892}px;transform:translateX(-50%);border-radius:${W * 0.092}px;padding:${W * 0.0135}px;background:linear-gradient(160deg,#FFF6E4,#F3D9AE 55%,#D9B27A);box-shadow:0 ${W * 0.012}px 0 #5A1810,0 ${W * 0.05}px ${W * 0.09}px rgba(35,6,3,.6)}
.t img{display:block;width:100%;border-radius:${W * 0.079}px}
</style>
<img class="c" src="${KOK}/brand/cark.png" style="left:-.62em;top:-.38em;transform:rotate(${don}deg)">
<img class="c" src="${KOK}/brand/cark.png" style="right:-.6em;bottom:-.3em;transform:rotate(${-don}deg)">
<h1>${s1}<b>${s2}</b></h1><div class="t"><img src="data:image/png;base64,${b64(`${ham}/${ad}.png`)}"></div>`, { waitUntil: 'load' });
    await p.evaluate(async () => { await document.fonts.load('800 40px B'); await document.fonts.ready; await Promise.all([...document.images].map((x) => x.decode())); });
    const t = await p.evaluate(() => { const r = document.querySelector('.t').getBoundingClientRect(), h = document.querySelector('h1'), q = document.createRange(); q.selectNodeContents(h); const m = q.getBoundingClientRect(); return { alt: innerHeight - r.bottom, bosluk: r.top - h.getBoundingClientRect().bottom, yaziEn: m.width / innerWidth, satir: Math.round(h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight)) }; });
    await p.screenshot({ path: `${cikti}/${boy}/${dil}/${i + 1}_${ad}.png` });
    if (t.satir !== 2 || t.bosluk < 0 || t.alt < 0) console.log('DİKKAT', boy, ad, t);
    else if (!i) console.log(boy, t);
  }
}
await b.close();
