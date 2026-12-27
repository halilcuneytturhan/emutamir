// Ham sahneleri mağaza görseline çevirir: üstte başlığı taşıyan dükkân tentesi, altta oyun.
// Kullanım: node arac/ekran_kur.mjs <tr|en> <6.9|6.3> <ham klasörü> <çıktı klasörü>
// npm run dev açıkken çalışır (KOK ile adres verilir); önce: npm i --no-save puppeteer-core
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [dil, ekran, ham, cikti] = process.argv.slice(2);
const KOK = process.env.KOK ?? 'http://localhost:5187';
const [W, H] = { '6.9': [1320, 2868], '6.3': [1206, 2622] }[ekran];
// Tente renkleri: zemin, şerit, birinci satır, ikinci satır.
const R = {
  kiremit: ['#A8331F', '#FFF0D6', '#FFF0D6', '#F6B840'], ceviz: ['#4A2A1C', '#F6B840', '#FFF0D6', '#F6B840'],
  mavi: ['#2F5D8A', '#FFF0D6', '#FFF0D6', '#F6B840'], altin: ['#F6B840', '#FFF0D6', '#5A2415', '#A8331F'], krem: ['#FFF0D6', '#BE4228', '#5A3524', '#BE4228'],
};
const L = [
  ['karsi', 'kiremit', ['Paslı geldi,', 'pırıl pırıl gitti'], ['Came in rusty,', 'left gleaming']],
  ['kazima', 'ceviz', ['Pası kazı,', 'pul pul dökülsün'], ['Scrape the rust,', 'watch it flake']],
  ['yikama', 'mavi', ['Köpükle, yıka,', 'kir akıp gitsin'], ['Soap it, rinse it,', 'watch it run clear']],
  ['parlatma', 'altin', ['Bezi gezdir,', 'metal uyansın'], ['Rub it down', 'till it glows']],
  ['dert', 'krem', ['Her eşyanın', 'bir derdi var'], ['Everything broken', 'has a story']],
  ['pazar', 'mavi', ['Topağın içinde', 'ne var, bilinmez'], ['Nobody knows', 'what’s inside']],
  ['kabuk', 'ceviz', ['Kabuğu kır,', 'içindekini bul'], ['Crack it open,', 'see what you got']],
  ['ucret', 'altin', ['Fiyatı sen söyle,', 'pazarlık serbest'], ['Name your price,', 'expect a haggle']],
  ['ev', 'kiremit', ['Tamir ettikçe', 'dükkân dolar'], ['Keep fixing,', 'fill the shop']],
  ['hepsi', 'mavi', ['Onarılacak', '36 eşya var'], ['36 old things', 'to bring back']],
];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await p.goto(`${KOK}/arac/kucuk.html`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.idler, { timeout: 60000 });
const esyalar = await p.evaluate(() => idler.map((i) => ciz(i, 320)));
fs.mkdirSync(`${cikti}/${ekran}/${dil}`, { recursive: true });

const TENTE = Math.round(H * 0.226), SACAK = Math.round(W * 0.075), DILIM = W / 11;
function tente([zemin, serit]) {
  const y = TENTE, alt = y + SACAK, r = DILIM / 2;
  let d = '', govde = `M0 0H${W}V${alt}`;
  for (let i = 10; i >= 0; i--) govde += `A${r} ${r} 0 0 1 ${i * DILIM} ${alt}`;
  for (let i = 0; i < 11; i++) d += `<path fill="${i % 2 ? serit : zemin}" d="M${i * DILIM} ${y}h${DILIM + 0.5}v${SACAK}a${r} ${r} 0 0 1 ${-DILIM - 0.5} 0z"/>`;
  return `<svg class="tente" width="${W}" height="${alt + r + 90}"><defs><filter id="g" x="-5%" y="-5%" width="110%" height="125%"><feDropShadow dx="0" dy="${W * 0.02}" stdDeviation="${W * 0.016}" flood-color="#2a0d06" flood-opacity=".6"/></filter>
<linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0d06" stop-opacity=".34"/><stop offset=".45" stop-color="#2a0d06" stop-opacity="0"/><stop offset="1" stop-color="#2a0d06" stop-opacity=".16"/></linearGradient></defs>
<path d="${govde}Z" fill="${zemin}" filter="url(#g)"/>${d}<rect y="${y}" width="${W}" height="${SACAK + r}" fill="url(#k)" clip-path="url(#s)"/><clipPath id="s"><path d="${govde}Z"/></clipPath></svg>`;
}
const RAF = 9;
const koleksiyon = () => {
  const bas = TENTE + SACAK + DILIM / 2, ara = (H - bas - W * 0.03) / RAF, en = Math.min(ara, W * 0.24);
  let h = '';
  for (let i = 0; i < RAF; i++) {
    const y = bas + ara * (i + 1);
    h += `<div class="tahta" style="top:${y - W * 0.018}px"></div><div class="sira" style="top:${y - W * 0.018 - en}px;height:${en}px">${esyalar.slice(i * 4, i * 4 + 4).map((s) => `<img src="${s}" style="width:${en}px">`).join('')}</div>`;
  }
  return `<div class="dolap">${h}</div>`;
};
for (const [i, [ad, renk, tr, en]] of L.entries()) {
  const [s1, s2] = dil === 'tr' ? tr : en, c = R[renk];
  const sahne = ad === 'hepsi' ? koleksiyon() : `<img class="sahne" src="data:image/png;base64,${fs.readFileSync(`${ham}/${ekran}/${dil}/${ad}.png`).toString('base64')}">`;
  await p.setContent(`<style>
@font-face{font-family:B;font-weight:800;src:url(${KOK}/fonts/Baloo2-800.ttf)}
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#4A2A1C}
.sahne{position:absolute;left:0;bottom:0;width:${W}px;display:block}
.tente{position:absolute;left:0;top:0}
h1{position:absolute;left:0;right:0;top:0;height:${TENTE}px;padding-top:${W * 0.035}px;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 ${W * 0.13}px/1 B;letter-spacing:-.015em;color:${c[2]};white-space:nowrap}
h1 b{font-weight:800;color:${c[3]}}
.dolap{position:absolute;inset:0;background:linear-gradient(100deg,#D9A566,#C08A4C 60%,#A87440)}
.tahta{position:absolute;left:0;right:0;height:${W * 0.018}px;background:linear-gradient(#8A5636,#5A3524);box-shadow:0 ${W * 0.012}px ${W * 0.02}px rgba(60,25,8,.45)}
.sira{position:absolute;left:3%;right:3%;display:flex;justify-content:space-around;align-items:flex-end}
.sira img{filter:drop-shadow(${W * 0.006}px ${W * 0.004}px ${W * 0.006}px rgba(60,25,8,.45))}
</style>${sahne}${tente(c)}<h1><span>${s1}</span><b>${s2}</b></h1>`, { waitUntil: 'load' });
  const t = await p.evaluate(async (W) => {
    await document.fonts.load('800 40px B'); await Promise.all([...document.images].map((x) => x.decode()));
    // Eşyalar rafa otursun: saydam alt payı ölçülüp indirilir.
    for (const im of document.querySelectorAll('.sira img')) {
      const k = document.createElement('canvas'), n = (k.width = k.height = 160), x = k.getContext('2d'); x.drawImage(im, 0, 0, n, n);
      const v = x.getImageData(0, 0, n, n).data; let y = n - 1;
      while (y && !v.subarray(y * n * 4, (y + 1) * n * 4).some((a, j) => j % 4 === 3 && a > 60)) y--;
      im.style.transform = `translateY(${((n - 1 - y) / n) * im.clientHeight}px)`;
    }
    const h = document.querySelector('h1'), en = () => Math.max(...[...h.children].map((e) => e.getBoundingClientRect().width));
    let b = parseFloat(getComputedStyle(h).fontSize);
    if (en() > W * 0.9) { b *= (W * 0.9) / en(); h.style.fontSize = `${b}px`; }
    return { yazi: +(b / W).toFixed(3), en: +(en() / W).toFixed(2), font: document.fonts.check('800 40px B') };
  }, W);
  await p.screenshot({ path: `${cikti}/${ekran}/${dil}/${String(i + 1).padStart(2, '0')}_${ad}.jpg`, type: 'jpeg', quality: 93 });
  console.log(ekran, dil, ad, JSON.stringify(t));
}
await b.close();
