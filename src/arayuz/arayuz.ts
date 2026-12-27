/** Ekrandaki düğme, balon ve göstergeler. Oyun kuralı bilmez, yalnız gösterir. */
import { metin } from '../metin/metin';

export const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const IKON = {
  geri: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
  ayar: svg('<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.7" cy="7" r="2.5"/><circle cx="8.2" cy="17" r="2.5"/>'),
  yanyana: svg('<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5"/>'),
  raf: svg('<path d="M3 10.5h18M3 20h18"/><path d="M6 10.500V5h4v5.500M14 10.500l1.200-5 3.200.8-1 4.200M7 20v-4.500h5V20M16 20v-3.500h2.500V20"/>'),
  koli: svg('<path d="M4 8.500 12 4.500l8 4v8l-8 4-8-4zM4 8.500l8 4 8-4M12 12.500v8"/>'),
  pazar: svg('<path d="M4 9.500 5.500 4.500h13L20 9.500M4 9.500a2.670 2.670 0 0 0 5.330 0 2.670 2.670 0 0 0 5.340 0 2.670 2.670 0 0 0 5.330 0M5.500 12.500V20h13v-7.500M5.500 16h13"/>'),
  usta: svg('<circle cx="8" cy="8" r="4"/><path d="m11 11 8.500 8.500M16 16l2.500-2.500M13.500 13.500l2-2"/>'),
  kapat: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  cevir: svg('<path d="M19.5 12a7.500 7.500 0 1 1-2.400-5.500M19.500 3.500v4h-4"/>'),
  el: svg('<path d="M8.6 12.6V4.3a1.75 1.75 0 0 1 3.5 0v5.4l5 1.05c1.4.3 2.3 1.55 2.15 2.95l-.5 4.3A3.6 3.6 0 0 1 15.2 21h-2.6c-1.2 0-2.3-.55-3-1.5l-4.2-5.4c-.6-.8-.45-1.9.35-2.45.7-.5 1.65-.4 2.25.2z"/>'),
};

export const el = <T extends HTMLElement = HTMLElement>(etiket: string, id = '', ic = '', sinif = ''): T => {
  const e = document.createElement(etiket) as T;
  if (id) e.id = id;
  if (sinif) e.className = sinif;
  e.innerHTML = ic;
  return e;
};
export const goster = (e: HTMLElement, v: boolean) => {
  e.classList.toggle('gizli', !v);
  e.inert = !v;
};

/** Ana sayfadaki müşteri kartı. */
export interface Misafir { resim: string; baslik: string; ipucu: string; dugme: string; acik: boolean; bas: () => void; kapat: (() => void) | null; /** Bekletmeden çağıran ilk düğme. */ erken?: { yazi: string; bas: () => void } }

export class Arayuz {
  readonly geri = el<HTMLButtonElement>('button', '', IKON.geri, 'kose sol');
  readonly ayarD = el<HTMLButtonElement>('button', '', IKON.ayar, 'kose sag');
  /** Aletin sağ alttaki yeri: bırak ve çevir, geri al ve çalış. */
  readonly yuva = el<HTMLButtonElement>('button', 'yuva', `<i>${IKON.cevir}</i><span></span>`);
  private readonly alt = el('div', 'alt');
  private readonly balon = el('div', 'balon', '<b></b><div></div>');
  private readonly metre = el('div', 'metre', '<div class="ad"></div><div class="serit"><div class="dolu"></div><div class="cizgi"></div></div>');
  private readonly not = el('div', 'not', '<span></span>');
  private readonly elI = el('div', 'el', IKON.el);
  private readonly karsi = el('div', 'karsi', `<div class="yaz o">${metin.once}</div><div class="yaz s">${metin.sonra}</div><div class="hat dokun" role="slider" aria-label="${metin.once} / ${metin.sonra}" tabindex="0"><i>${IKON.yanyana}</i></div>`);
  private readonly para = el('div', 'para', '<i></i><span></span>');
  private readonly perdeI = el('div', 'perde');
  private readonly fiyatI = el('div', 'fiyat', '<button class="az">−</button><div><output></output><input type="range" class="dokun"></div><button class="cok">+</button>');
  private readonly kart = el('div', 'kart', '<h2></h2><p></p><small></small>');
  private readonly levhaI = el('div', 'levha', '', 'dokun');
  private readonly hat = this.karsi.querySelector<HTMLElement>('.hat')!;
  private readonly evI = el('div', 'ev', '<div class="tabela"><i></i><i></i><div><img src="./brand/logo.png" alt="Emu Tamir"></div></div><div class="altev"><div class="misafir"><img alt=""><div><b></b><p></p></div></div><button class="ilerle"><span></span><em></em><i><b></b></i><small></small></button><button class="dugme"></button><div class="uc"></div></div>');
  private notT = 0;
  private balonBoy = 130;
  /** Sınırın ekrandaki yeri, 0..1. */
  bolme = 0.5;
  bolmeDegisti = false;

  constructor(kok: HTMLElement, readonly tikla: () => void) {
    this.geri.setAttribute('aria-label', metin.geri);
    this.ayarD.setAttribute('aria-label', metin.ayarlar);
    this.balon.setAttribute('role', 'status');
    let c = '';
    for (let i = 1; i < 60; i++) c += `<path d="M${i * 5} 0V${i % 10 === 0 ? 17 : i % 5 === 0 ? 12 : 7}"/>`;
    this.metre.querySelector('.cizgi')!.innerHTML = `<svg viewBox="0 0 300 30" preserveAspectRatio="none">${c}</svg>`;
    kok.append(this.evI, this.karsi, this.balon, this.metre, this.yuva, this.kart, this.fiyatI, this.alt, this.elI, this.not, this.para, this.geri, this.ayarD, this.perdeI, this.levhaI);
    for (const e of [this.evI, this.karsi, this.balon, this.metre, this.yuva, this.kart, this.fiyatI, this.alt, this.elI, this.not, this.para, this.perdeI, this.geri, this.levhaI]) goster(e, false);

    this.levhaI.onclick = (e) => { if (e.target === this.levhaI) this.levhaKapat(); };
    addEventListener('keydown', (e) => { if (e.key === 'Escape') this.levhaKapat(); });

    // Önce/sonra sürgüsü ekranın her yerinden değil, hattından tutulur.
    addEventListener('resize', () => { this.yuvaP = null; });
    let tutan = -1;
    this.hat.onpointerdown = (e) => { tutan = e.pointerId; this.hat.setPointerCapture(e.pointerId); };
    this.hat.onpointermove = (e) => { if (e.pointerId === tutan) this.bol(e.clientX / innerWidth, true); };
    this.hat.onpointerup = this.hat.onpointercancel = () => { tutan = -1; };
    this.hat.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') this.bol(this.bolme - 0.05, true);
      if (e.key === 'ArrowRight') this.bol(this.bolme + 0.05, true);
    };
  }

  /** Bütün sayfalar aynı kâğıtta açılır; kapat düğmesi baştan görünür. */
  levha(baslik: string, icerik: HTMLElement[], sinif = ''): void {
    const k = el('div', '', '', `kagit ${sinif}`), ust = el('header', '', '<h2></h2>'), kp = el<HTMLButtonElement>('button', '', IKON.kapat, 'carpi');
    k.setAttribute('role', 'dialog');
    k.setAttribute('aria-modal', 'true');
    k.setAttribute('aria-label', baslik);
    ust.querySelector('h2')!.textContent = baslik;
    kp.setAttribute('aria-label', metin.kapat);
    kp.onclick = () => { this.tikla(); this.levhaKapat(); };
    ust.append(kp);
    const ic = el('div', '', '', 'ic');
    ic.append(...icerik);
    k.append(ust, ic);
    this.levhaI.replaceChildren(k);
    goster(this.levhaI, true);
  }
  /** Açık kâğıdın kaydırma yeri; sayfa yenilenince korunur. */
  get levhaKay(): number { return this.levhaI.querySelector('.ic')?.scrollTop ?? 0; }
  set levhaKay(y: number) { const i = this.levhaI.querySelector('.ic'); if (i) i.scrollTop = y; }
  levhaKapat(): void { goster(this.levhaI, false); }
  get levhaAcik(): boolean { return !this.levhaI.inert; }

  bol(x: number, elle = false): void {
    this.bolme = Math.min(0.96, Math.max(0.04, x));
    if (elle) this.bolmeDegisti = true;
    this.hat.style.left = `${this.bolme * 100}%`;
    this.hat.setAttribute('aria-valuenow', String(Math.round(this.bolme * 100)));
    this.karsi.querySelector<HTMLElement>('.o')!.style.opacity = this.bolme > 0.24 ? '1' : '0';
    this.karsi.querySelector<HTMLElement>('.s')!.style.opacity = this.bolme < 0.76 ? '1' : '0';
  }

  karsilastir(v: boolean, kartli = false): void {
    goster(this.karsi, v);
    if (v) this.karsi.classList.toggle('kartli', kartli);
    if (v) { this.bolmeDegisti = false; this.bol(0.43); }
  }

  /** Ana sayfa: 3B dükkânın üstünde tabela, ilerleme ve düğmeler. Başka düğme gösterilince kapanır. */
  ev(e: { ana: string; is: () => void; rutbe: string; esya: string; oran: number; sonraki: string; dukkan: () => void; misafir: Misafir | null; pazar: { acik: boolean; yeni: boolean; is: () => void }; raf: () => void; koli: () => void; usta: () => void }): void {
    goster(this.alt, false);
    const ana = this.evI.querySelector<HTMLButtonElement>('.dugme')!;
    ana.textContent = e.ana;
    ana.onclick = () => { this.tikla(); e.is(); };
    const il = this.evI.querySelector<HTMLButtonElement>('.ilerle')!;
    il.querySelector('span')!.textContent = e.rutbe;
    il.querySelector('em')!.textContent = e.esya;
    il.querySelector('small')!.textContent = e.sonraki;
    il.onclick = () => { this.tikla(); e.dukkan(); };
    this.misafirGoster(e.misafir);
    this.evI.querySelector<HTMLElement>('.ilerle b')!.style.transform = `scaleX(${e.oran})`;
    this.evI.querySelector('.uc')!.replaceChildren(...([[metin.raf, IKON.raf, e.raf], [metin.pz.ad, IKON.pazar, e.pazar.is], [metin.koli, IKON.koli, e.koli], [metin.ustaKart, IKON.usta, e.usta]] as const).map(([ad, ikon, is]) => {
      const b = el<HTMLButtonElement>('button', '', `${ikon}<span></span>`);
      b.querySelector('span')!.textContent = ad;
      b.onclick = () => { this.tikla(); is(); };
      if (is === e.pazar.is) { b.classList.toggle('kapali', !e.pazar.acik); b.classList.toggle('yeni', e.pazar.yeni); }
      return b;
    }));
    goster(this.evI, true);
  }

  private misafirGoster(m: Misafir | null): void {
    const k = this.evI.querySelector<HTMLElement>('.misafir')!;
    k.hidden = !m;
    k.querySelector('.carpi')?.remove();
    if (!m) return;
    k.querySelector('img')!.src = `./esya/${m.resim}.webp`;
    k.querySelector('b')!.textContent = m.baslik;
    k.querySelector('p')!.textContent = m.ipucu;
    for (const x of k.querySelectorAll('div button')) x.remove();
    const dugme = (yazi: string, acik: boolean, bas: () => void) => {
      const d = el<HTMLButtonElement>('button');
      d.textContent = yazi;
      d.disabled = acik;
      d.onclick = () => { this.tikla(); d.disabled = true; bas(); };
      k.querySelector('div')!.append(d);
    };
    if (m.erken) dugme(m.erken.yazi, false, m.erken.bas);
    dugme(m.dugme, m.acik, m.bas);
    if (!m.kapat) return;
    const c = el<HTMLButtonElement>('button', '', IKON.kapat, 'carpi');
    c.setAttribute('aria-label', metin.kapat);
    c.onclick = () => { this.tikla(); m.kapat!(); };
    k.append(c);
  }

  dugmeler(...l: { yazi: string; ikinci?: boolean; is: () => void }[]): void {
    goster(this.evI, false);
    // Ana düğmenin yanında ikinciler varsa ana düğme kendi satırına iner.
    this.alt.classList.toggle('iki', l.length > 1);
    goster(this.alt, l.length > 0);
    if (!l.length) return;
    this.alt.replaceChildren(...l.map((d) => {
      const b = el<HTMLButtonElement>('button', '', '', `dugme${d.ikinci ? ' ikinci' : ''}`);
      b.textContent = d.yazi;
      b.onclick = () => { this.tikla(); d.is(); };
      return b;
    }));
  }

  soyle(kim: string, satirlar: string[] | null, istek: { renk: string; yazi: string } | null = null): void {
    goster(this.balon, !!satirlar);
    if (!satirlar) return;
    this.balon.querySelector('b')!.textContent = kim;
    this.balon.querySelector('div')!.replaceChildren(...satirlar.map((s) => { const p = el('p'); p.textContent = s; return p; }));
    if (istek) {
      const i = el('small', '', `<i style="background:${istek.renk}"></i>`);
      i.append(istek.yazi);
      this.balon.querySelector('div')!.append(i);
    }
    this.balonBoy = this.balon.offsetHeight;
  }

  /** Balonun kuyruğu verilen ekran yüksekliğinin hemen üstünde biter. */
  /** Balon köşe düğmelerinin altında kalır. */
  balonYeri(y: number): void {
    this.balon.style.bottom = `${Math.min(innerHeight - this.geri.offsetTop - 58 - this.balonBoy, Math.max(120, innerHeight - y))}px`;
  }

  private yuvaHal = '';
  private yuvaP: { x: number; y: number } | null = null;
  yuvaGoster(v: boolean, birakti: boolean): void {
    const h = `${v}${birakti}`;
    if (h === this.yuvaHal) return;
    this.yuvaHal = h;
    goster(this.yuva, v);
    this.yuva.classList.toggle('bos', birakti);
    this.yuva.querySelector('span')!.textContent = birakti ? metin.aletiAl : metin.cevir;
  }
  /** Yuvanın ortası, ekranda. */
  yuvaYeri(): { x: number; y: number } {
    return (this.yuvaP ??= { x: this.yuva.offsetLeft + this.yuva.offsetWidth / 2, y: this.yuva.offsetTop + this.yuva.offsetWidth / 2 });
  }

  metreGoster(ad: string | null): void {
    goster(this.metre, ad !== null);
    if (ad !== null) this.metre.querySelector('.ad')!.textContent = ad;
  }

  metreYaz(o: number): void {
    this.metre.querySelector<HTMLElement>('.dolu')!.style.transform = `scaleX(${o.toFixed(4)})`;
  }

  notGoster(s: string | null, sure = 0): void {
    clearTimeout(this.notT);
    goster(this.not, !!s);
    if (s) this.not.querySelector('span')!.textContent = s;
    if (s && sure) this.notT = window.setTimeout(() => goster(this.not, false), sure);
  }

  /** Öğretici elin parmak ucu bu noktada durur. */
  elGoster(yer: { x: number; y: number } | null, basili = false): void {
    goster(this.elI, !!yer);
    if (yer) this.elI.style.transform = `translate(${yer.x - 28}px, ${yer.y - 8}px) scale(${basili ? 0.92 : 1.04})`;
  }

  kartGoster(k: { ad: string; hikaye: string; alt: string } | null): void {
    goster(this.kart, !!k);
    if (!k) return;
    this.kart.querySelector('h2')!.textContent = k.ad;
    this.kart.querySelector('p')!.textContent = k.hikaye;
    this.kart.querySelector('small')!.textContent = k.alt;
  }

  /** Oyuncunun söyleyeceği fiyat: sürgü ve iki yanında azalt, artır. */
  fiyat(f: { enAz: number; enCok: number; deger: number; yazi: (n: number) => string; degisti: (n: number) => void } | null): void {
    goster(this.fiyatI, !!f);
    if (!f) return;
    const s = this.fiyatI.querySelector('input')!, o = this.fiyatI.querySelector('output')!, ADIM = 5;
    Object.assign(s, { min: String(f.enAz), max: String(f.enCok), step: String(ADIM), value: String(f.deger) });
    s.setAttribute('aria-label', metin.fiyatSor);
    const yaz = () => { const n = Number(s.value); o.textContent = f.yazi(n); s.style.setProperty('--o', String((n - f.enAz) / (f.enCok - f.enAz))); s.setAttribute('aria-valuetext', f.yazi(n)); f.degisti(n); };
    s.oninput = yaz;
    for (const [q, y, ad] of [['.az', -ADIM, metin.azalt], ['.cok', ADIM, metin.artir]] as const) {
      const b = this.fiyatI.querySelector<HTMLButtonElement>(q)!;
      b.setAttribute('aria-label', ad);
      b.onclick = () => { this.tikla(); s.value = String(Number(s.value) + y); yaz(); };
    }
    yaz();
  }
  /** Kesedeki akçe; yalnız pazarda ve pazarlıkta görünür. */
  paraGoster(s: string | null): void { goster(this.para, s !== null); if (s !== null) this.para.querySelector('span')!.textContent = s; }
  /** Sahne değişirken ekranı örter. */
  perde(v: boolean): void { goster(this.perdeI, v); }
  geriGoster(v: boolean): void { goster(this.geri, v); }
}
