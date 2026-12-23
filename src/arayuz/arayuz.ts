/** Ekrandaki düğme, balon ve göstergeler. Oyun kuralı bilmez, yalnız gösterir. */
import { tr } from '../metin/tr';

const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const IKON = {
  geri: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
  ayar: svg('<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.7" cy="7" r="2.5"/><circle cx="8.2" cy="17" r="2.5"/>'),
  yanyana: svg('<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5"/>'),
  el: svg('<path d="M8.6 12.6V4.3a1.75 1.75 0 0 1 3.5 0v5.4l5 1.05c1.4.3 2.3 1.55 2.15 2.95l-.5 4.3A3.6 3.6 0 0 1 15.2 21h-2.6c-1.2 0-2.3-.55-3-1.5l-4.2-5.4c-.6-.8-.45-1.9.35-2.45.7-.5 1.65-.4 2.25.2z"/>'),
};

const el = <T extends HTMLElement = HTMLElement>(etiket: string, id = '', ic = '', sinif = ''): T => {
  const e = document.createElement(etiket) as T;
  if (id) e.id = id;
  if (sinif) e.className = sinif;
  e.innerHTML = ic;
  return e;
};
const goster = (e: HTMLElement, v: boolean) => {
  e.classList.toggle('gizli', !v);
  e.inert = !v;
};

export interface AyarDurumu { ses: boolean; muzik: boolean; titresim: boolean }

export class Arayuz {
  readonly geri = el<HTMLButtonElement>('button', '', IKON.geri, 'kose sol');
  readonly ayarD = el<HTMLButtonElement>('button', '', IKON.ayar, 'kose sag');
  private readonly alt = el('div', 'alt');
  private readonly balon = el('div', 'balon', '<b></b><div></div>');
  private readonly metre = el('div', 'metre', '<div class="ad"></div><div class="serit"><div class="dolu"></div><div class="cizgi"></div></div>');
  private readonly not = el('div', 'not', '<span></span>');
  private readonly elI = el('div', 'el', IKON.el);
  private readonly karsi = el('div', 'karsi', `<div class="yaz o">${tr.once}</div><div class="yaz s">${tr.sonra}</div><div class="hat dokun" role="slider" aria-label="${tr.once} / ${tr.sonra}" tabindex="0"><i>${IKON.yanyana}</i></div>`);
  private readonly kart = el('div', 'kart', '<h2></h2><p></p><small></small>');
  private readonly ayar = el('div', 'ayar', '', 'dokun');
  private readonly hat = this.karsi.querySelector<HTMLElement>('.hat')!;
  private notT = 0;
  /** Sınırın ekrandaki yeri, 0..1. */
  bolme = 0.5;
  bolmeDegisti = false;

  constructor(kok: HTMLElement, durum: AyarDurumu, ayarDegisti: (a: AyarDurumu) => void, private readonly tikla: () => void) {
    this.geri.setAttribute('aria-label', tr.dukkan);
    this.ayarD.setAttribute('aria-label', tr.ayarlar);
    this.balon.setAttribute('role', 'status');
    let c = '';
    for (let i = 1; i < 60; i++) c += `<path d="M${i * 5} 0V${i % 10 === 0 ? 17 : i % 5 === 0 ? 12 : 7}"/>`;
    this.metre.querySelector('.cizgi')!.innerHTML = `<svg viewBox="0 0 300 30" preserveAspectRatio="none">${c}</svg>`;
    kok.append(this.karsi, this.balon, this.metre, this.kart, this.alt, this.elI, this.not, this.geri, this.ayarD, this.ayar);
    for (const e of [this.karsi, this.balon, this.metre, this.kart, this.alt, this.elI, this.not, this.geri, this.ayar]) goster(e, false);

    const kagit = el('div', '', `<h2>${tr.ayarlar}</h2>`, 'kagit');
    kagit.setAttribute('role', 'dialog');
    kagit.setAttribute('aria-label', tr.ayarlar);
    for (const k of ['ses', 'muzik', 'titresim'] as const) {
      const s = el<HTMLButtonElement>('button', '', `<span>${tr[k]}</span><i></i>`, 'sat');
      s.setAttribute('role', 'switch');
      s.setAttribute('aria-checked', String(durum[k]));
      s.onclick = () => {
        durum[k] = !durum[k];
        s.setAttribute('aria-checked', String(durum[k]));
        ayarDegisti(durum);
        this.tikla();
      };
      kagit.append(s);
    }
    const kp = el<HTMLButtonElement>('button', '', tr.kapat, 'dugme');
    kp.onclick = () => { this.tikla(); goster(this.ayar, false); };
    kagit.append(kp);
    this.ayar.append(kagit);
    this.ayar.onclick = (e) => { if (e.target === this.ayar) goster(this.ayar, false); };
    this.ayarD.onclick = () => { this.tikla(); goster(this.ayar, true); };

    // Önce/sonra sürgüsü ekranın her yerinden değil, hattından tutulur.
    let tutan = -1;
    this.hat.onpointerdown = (e) => { tutan = e.pointerId; this.hat.setPointerCapture(e.pointerId); };
    this.hat.onpointermove = (e) => { if (e.pointerId === tutan) this.bol(e.clientX / innerWidth, true); };
    this.hat.onpointerup = this.hat.onpointercancel = () => { tutan = -1; };
    this.hat.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') this.bol(this.bolme - 0.05, true);
      if (e.key === 'ArrowRight') this.bol(this.bolme + 0.05, true);
    };
  }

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

  dugmeler(...l: { yazi: string; ikinci?: boolean; is: () => void }[]): void {
    goster(this.alt, l.length > 0);
    if (!l.length) return;
    this.alt.replaceChildren(...l.map((d) => {
      const b = el<HTMLButtonElement>('button', '', '', `dugme${d.ikinci ? ' ikinci' : ''}`);
      b.textContent = d.yazi;
      b.onclick = () => { this.tikla(); d.is(); };
      return b;
    }));
  }

  soyle(kim: string, satirlar: string[] | null): void {
    goster(this.balon, !!satirlar);
    if (!satirlar) return;
    this.balon.querySelector('b')!.textContent = kim;
    this.balon.querySelector('div')!.replaceChildren(...satirlar.map((s) => { const p = el('p'); p.textContent = s; return p; }));
  }

  /** Balonun kuyruğu verilen ekran yüksekliğinin hemen üstünde biter. */
  balonYeri(y: number): void {
    this.balon.style.bottom = `${Math.min(innerHeight - 190, Math.max(120, innerHeight - y))}px`;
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

  geriGoster(v: boolean): void { goster(this.geri, v); }
}
