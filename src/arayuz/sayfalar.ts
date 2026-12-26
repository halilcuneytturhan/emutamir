/** Kâğıtta açılan sayfalar: ayarlar, koliler, Usta Kart, dükkân süsleri. */
import gizlilik from '../../docs/gizlilik.html?raw';
import { ICERIK } from '../esya/hepsi';
import { TURLER } from '../esya/pazar';
import type { AlisSonucu, Magaza, Paket } from '../magaza';
import { metin } from '../metin/metin';
import type { Oyun } from '../oyun';
import type { Reklam } from '../reklam';
import { esyaDurumu, koliKalan, tarihYaz, type Durum } from '../sim/erisim';
import { ODULLER, rutbe, tamirSayisi } from '../sim/ilerleme';
import type { Kayit } from '../sim/kayit';
import { bulunan, MALLAR, type MalTur } from '../sim/pazar';
import { dolu, el, svg } from './arayuz';

const SARTLAR = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const ABONELIKLER = 'https://apps.apple.com/account/subscriptions';
const CENTIK = svg('<path d="M5 12.5 10 17.5 19 7"/>');
const KILIT = dolu('<path d="M4.500 10.500H7V8a5 5 0 0 1 10 0v2.500h2.500V21h-15zM9.500 10.500h5V8a2.500 2.500 0 0 0-5 0zM11 13.500v4h2v-4z"/>');
const MADDE_IKON = [
  dolu('<path d="M2 5h12.500L4.200 19H2zM18 5h4v14H7.700z"/><path d="M19.500 1.500 21.800 3 4.500 22.500 2.200 21z"/>'),
  dolu('<path d="M16.500 1.800a5.800 5.800 0 0 0-6.300 7.700L1.800 18l4.200 4.200 8.500-8.400a5.800 5.800 0 0 0 7.700-6.300L18.800 11l-4.200-1.600L13 5.200z"/>'),
  dolu('<path d="M1.500 4h21v5h-21zM3 10.500h18V21H3zM9 12.500v2.200h6v-2.200z"/>'),
  dolu('<path d="M9.800 1.500h4.400v7l4.300 1.700v3.300h-13v-3.300l4.300-1.700zM5.500 15h13v7.500h-2.200V18h-1.400v4.500h-2.200V18h-1.400v4.500H9V18H7.600v4.500H5.500z"/>'),
  dolu('<path d="M1.500 3.500h21v2h-21zM4 5.500h3v3H4zM10.500 5.500h3v3h-3zM17 5.500h3v3h-3zM5.500 9a4 4 0 0 1 2.300 7.200v1.300H3.200v-1.300A4 4 0 0 1 5.500 9zM12 9a4 4 0 0 1 2.300 7.200v1.300H9.700v-1.300A4 4 0 0 1 12 9zM18.500 9a4 4 0 0 1 2.300 7.200v1.300h-4.600v-1.300A4 4 0 0 1 18.500 9z"/>'),
];
const DUVAR_RENK = ['#E9D2AE', '#AFBE98', '#DCAB97', '#4A6688'];

const yaz = (etiket: string, s: string, sinif = '') => { const e = el(etiket, '', '', sinif); e.textContent = s; return e; };
export const resim = (id: string) => `./esya/${id}.webp`;

export class SayfaYoneticisi {
  private acikAlis = false;

  constructor(private readonly oyun: Oyun, private readonly k: Kayit, private readonly magaza: Magaza, private readonly reklam: Reklam, private readonly dilDegis: () => void) {
    oyun.sayfalar = { dukkan: () => this.dukkan(), koliler: () => this.koliler(), usta: () => this.usta(), gunDoldu: (e) => this.gunDoldu(e), defter: () => this.defter(), mallar: () => this.mallar(), odulVar: () => this.reklam.odulVar, odul: () => this.reklam.odul() };
    oyun.arayuz.ayarD.onclick = () => { this.a.tikla(); this.ayarlar(); };
  }
  private get a() { return this.oyun.arayuz; }

  private anahtar(ad: string, deger: boolean, degis: (v: boolean) => void): HTMLButtonElement {
    const s = el<HTMLButtonElement>('button', '', '<span></span><i></i>', 'sat');
    s.querySelector('span')!.textContent = ad;
    s.setAttribute('role', 'switch');
    s.setAttribute('aria-checked', String(deger));
    s.onclick = () => { deger = !deger; s.setAttribute('aria-checked', String(deger)); degis(deger); this.a.tikla(); };
    return s;
  }
  private satir(ad: string, deger: string, is: () => void): HTMLButtonElement {
    const s = el<HTMLButtonElement>('button', '', '<span></span><em></em>', 'sat');
    s.querySelector('span')!.textContent = ad;
    s.querySelector('em')!.textContent = deger;
    s.onclick = () => { this.a.tikla(); is(); };
    return s;
  }
  private baglar(...l: [string, () => void][]): HTMLElement {
    const b = el('div', '', '', 'baglar');
    for (const [ad, is] of l) { const d = yaz('button', ad); d.onclick = () => { this.a.tikla(); is(); }; b.append(d); }
    return b;
  }

  ayarlar(): void {
    const k = this.k;
    this.a.levha(metin.ayarlar, [
      ...(['ses', 'muzik', 'titresim'] as const).map((x) => this.anahtar(metin[x], k.ayar[x], (v) => { k.ayar[x] = v; this.oyun.ayarla(); })),
      this.haberAnahtari(),
      this.satir(metin.dil, metin.dilAdi, this.dilDegis),
      this.satir(metin.susler, '', () => (k.usta ? this.susler() : this.usta())),
      this.satir(metin.ustaKart, '', () => this.usta()),
      this.baglar([metin.gizlilik, () => this.gizlilik()], [metin.sartlar, () => ac(SARTLAR)],
        ...(this.reklam.gizlilikGerek ? [[metin.reklamGizlilik, () => void this.reklam.gizlilik()] as [string, () => void]] : [])),
    ]);
  }

  /** Kapalıyken açmak izin ister; izin çıkmazsa anahtar geri döner. */
  private haberAnahtari(): HTMLElement {
    const kap = el('div'), a = this.anahtar(metin.haber, this.k.ayar.bildirim, (v) => {
      kap.querySelector('.hataY')?.remove();
      void this.oyun.haberAyarla(v).then((oldu) => {
        if (oldu) return;
        kap.replaceChildren(this.haberAnahtari());
        this.uyari(kap, metin.haberYok);
      });
    });
    kap.append(a);
    return kap;
  }

  /** Tamir ettikçe gelenler: ne geldi, ne kaldı. */
  private dukkan(): void {
    const n = tamirSayisi(this.k), l = el('ul', '', '', 'gelenler');
    l.append(...ODULLER.map((o) => {
      const geldi = n >= o.kac, li = el('li', '', geldi ? CENTIK : '', geldi ? 'geldi' : ''), m = metin.odul[o.id];
      li.append(yaz('b', m[0]), yaz('span', geldi ? m[1] : metin.odulSira(o.kac)));
      return li;
    }));
    this.a.levha(metin.dukkanBaslik, [yaz('p', `${metin.rutbeler[rutbe(n)]}. ${metin.dukkanGiris}`, 'giris'), l], 'dukkanS');
  }

  private gizlilik(): void {
    const c = el<HTMLIFrameElement>('iframe', '', '', 'gizlilikC');
    c.setAttribute('sandbox', '');
    c.title = metin.gizlilik;
    c.srcdoc = gizlilik;
    this.a.levha(metin.gizlilik, [c]);
  }

  susler(): void {
    const s = this.k.sus, r = el('div', '', '', 'renkler');
    const degis = () => { this.oyun.susle(); this.oyun.ayarla(); };
    metin.duvarlar.forEach((ad, i) => {
      const b = el<HTMLButtonElement>('button', '', `<i style="background:${DUVAR_RENK[i]}"></i>`);
      b.append(ad);
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(s.duvar === i));
      b.onclick = () => { s.duvar = i; [...r.children].forEach((c, n) => c.setAttribute('aria-checked', String(n === i))); degis(); this.a.tikla(); };
      r.append(b);
    });
    this.a.levha(metin.susler, [
      yaz('h3', metin.duvar), r,
      this.anahtar(metin.isiklar, s.isik, (v) => { s.isik = v; degis(); }),
      this.anahtar(metin.kedi, s.kedi, (v) => { s.kedi = v; degis(); }),
    ]);
  }

  koliler(): void {
    const { k } = this, bugun = tarihYaz(new Date()), bitti = (l: string[]) => l.filter((e) => k.raf.some((b) => b.esya === e)).length;
    const bolum = (ad: string, l: string[], not: string): HTMLElement => {
      const b = el('section', '', '<div class="bas"><h3></h3><span></span></div>', 'koli');
      b.querySelector('h3')!.textContent = ad;
      b.querySelector('span')!.textContent = metin.kalan(bitti(l), l.length);
      if (not) b.append(yaz('p', not, 'alt'));
      const g = el('div', '', '', `gozler${l.length > 3 ? ' dort' : ''}`);
      g.append(...l.map((e) => this.goz(e, esyaDurumu(k, ICERIK, e, k.usta, bugun))));
      b.append(g);
      return b;
    };
    this.a.levha(metin.koliBaslik, [
      bolum(metin.sandik, ICERIK.sandik, ''),
      ...ICERIK.koliler.map((q, i) => {
        const n = koliKalan(k, i, bugun);
        const kalan = !k.usta && bitti(q.esyalar) < q.esyalar.length;
        return bolum(metin.koliler[q.id], q.esyalar, n === null ? metin.koliBekler : n > 0 ? metin.koliGun(n) : kalan ? metin.koliUsta : '');
      }),
    ]);
  }

  /** Pazardan çıkan türler; hiç çıkmayan gölge olarak durur. */
  private defter(): void {
    const p = this.k.pazar, g = el('div', '', '', 'gozler dort');
    g.append(...TURLER.map((t) => {
      const n = p.tur[t.id]?.[0] ?? 0, b = el('div', '', '', `goz${n ? '' : ' sakli'}`), r = el<HTMLImageElement>('img');
      r.src = resim(`pz_${t.id}`);
      r.loading = 'lazy';
      r.alt = n ? `${metin.pz.tur[t.id].bicim[0]}, ${metin.pz.kere(n)}` : '';
      b.append(r);
      if (n) { const i = yaz('i', String(n), 'rozet'); b.append(i); }
      return b;
    }));
    this.a.levha(metin.pz.defter, [yaz('p', metin.pz.defterGiris(bulunan(p), TURLER.length), 'giris'), g], 'defter');
  }

  private mallar(): void {
    const p = this.k.pazar, h = metin.pz, l = (tur: MalTur) => MALLAR.filter((m) => m.tur === tur).map((m) => {
      const var_ = p.mal.includes(m.id), takili = p[tur] === m.id, s = el('div', '', `<i class="${m.id}" style="--r:#${m.renk.toString(16).padStart(6, '0')};--q:#${m.ikinci.toString(16).padStart(6, '0')}"></i>`, `mal ${tur}`), b = el<HTMLButtonElement>('button');
      b.textContent = var_ ? (takili ? h.kaldir : h.kullan) : h.para(m.fiyat);
      b.className = var_ ? (takili ? 'takili' : 'sahip') : '';
      b.disabled = !var_ && p.para < m.fiyat;
      b.setAttribute('aria-label', `${h.mal[m.id]}, ${b.textContent}`);
      b.onclick = () => {
        const kay = this.a.levhaKay;
        if (this.oyun.malAl(m.id)) { this.mallar(); this.a.levhaKay = kay; }
      };
      const ad = el('div');
      ad.append(yaz('b', h.mal[m.id]));
      if (b.disabled) ad.append(yaz('small', h.yetmez(m.fiyat - p.para)));
      s.append(ad, b);
      return s;
    });
    this.a.levha(h.mallar, [yaz('p', h.malGiris, 'giris'), yaz('p', h.para(p.para), 'kese'), yaz('h3', h.legenler), ...l('legen'), yaz('h3', h.saplar), ...l('sap')], 'mallar');
  }

  private goz(id: string, d: Durum): HTMLElement {
    const b = el<HTMLButtonElement>('button', '', '', `goz ${d}${d === 'bitti' || d === 'acik' ? '' : ' sakli'}`);
    const r = el<HTMLImageElement>('img');
    r.src = resim(id);
    r.loading = 'lazy';
    r.alt = d === 'bitti' || d === 'acik' ? metin.esya[id][0] : '';
    b.append(r);
    if (d === 'bitti') b.append(el('i', '', CENTIK, 'rozet'));
    if (d === 'usta') { b.append(el('i', '', KILIT, 'rozet')); b.setAttribute('aria-label', metin.ustaKart); }
    b.disabled = d === 'sirada' || d === 'bekliyor';
    b.onclick = () => {
      this.a.tikla();
      if (d === 'usta') { this.usta(); return; }
      this.a.levhaKapat();
      if (d === 'acik') this.oyun.esyaGelsin(id);
      else this.oyun.rafGoster(id);
    };
    return b;
  }

  /** Günlük hak dolunca: reklam izle ya da Usta Kart. */
  gunDoldu(istenen?: string): void {
    void this.reklam.baslat();
    const kalan = this.oyun.ekHakKaldi, g = el('div', '', '', 'secim'), usta = yaz('button', metin.ustaSinirsiz, 'dugme');
    usta.onclick = () => { this.a.tikla(); this.usta(); };
    // Sırada hikâye varsa reklam onu öne alır; koliden eşya seçildiyse o gelir.
    const bekleyen = istenen ? null : this.oyun.erkenKim;
    if (this.reklam.odulVar && kalan > 0) {
      const izle = yaz('button', bekleyen ? metin.erkenReklam(bekleyen) : metin.reklamIzle, 'dugme') as HTMLButtonElement;
      usta.classList.add('ikinci');
      izle.onclick = async () => {
        this.a.tikla();
        izle.disabled = true;
        const r = await this.reklam.odul();
        izle.disabled = false;
        if (r === 'kazandi') { this.a.levhaKapat(); this.oyun.ekHak(istenen); } else this.uyari(g, r === 'yarida' ? metin.reklamYarida : metin.reklamYok);
      };
      g.append(izle, yaz('p', metin.reklamKalan(kalan), 'kosul'));
    }
    g.append(usta);
    this.a.levha(metin.birDaha, [yaz('p', metin.gunBitti, 'giris'), g], 'gunD');
  }

  // --- Usta Kart ----------------------------------------------------------

  usta(): void {
    const serit = el('div', '', ['semaver', 'gramofon', 'atlikarinca', 'lokomotif', 'fener'].map((e) => `<img src="${resim(e)}" alt="">`).join(''), 'vitrin');
    const liste = el('ul');
    metin.ustaMadde.forEach(([b, a], i) => {
      if (!i && !this.reklam.kurulu) return;
      const li = el('li', '', MADDE_IKON[i]);
      li.append(yaz('b', b), yaz('span', a));
      liste.append(li);
    });
    const govde = el('div'), baglar = this.baglar(
      [metin.geriYukle, () => void this.geriYukle(govde)], [metin.gizlilik, () => this.gizlilik()], [metin.sartlar, () => ac(SARTLAR)]);
    if (this.k.usta) {
      const y = yaz('button', metin.ustaYonet, 'dugme');
      y.onclick = () => { this.a.tikla(); ac(ABONELIKLER); };
      govde.append(yaz('p', metin.ustaAktif, 'giris'), y);
    } else void this.fiyatlar(govde);
    this.a.levha(metin.ustaKart, [serit, yaz('p', metin.ustaAlt, 'giris'), liste, govde, baglar], 'usta');
  }

  private async fiyatlar(g: HTMLElement): Promise<void> {
    g.replaceChildren(yaz('p', metin.magazaYukleniyor, 'durumY'));
    let l: Paket[];
    try { l = await sureli(this.magaza.paketler(), 15000); } catch {
      const p = yaz('p', this.magaza.web ? metin.magazaWeb : metin.magazaYok, 'durumY');
      g.replaceChildren(p);
      if (!this.magaza.web) { const d = yaz('button', metin.yeniden, 'dugme'); d.onclick = () => { this.a.tikla(); void this.fiyatlar(g); }; g.append(d); }
      return;
    }
    const SURE = {
      yil: { ad: metin.yillik, fiyat: metin.yilda, her: metin.herYil },
      ay: { ad: metin.aylik, fiyat: metin.ayda, her: metin.herAy },
      hafta: { ad: metin.haftalik, fiyat: metin.haftada, her: metin.herHafta },
    };
    let secili = l[0];
    const planlar = el('div', '', '', 'planlar'), kosul = yaz('p', '', 'kosul'), al = yaz('button', metin.ustaOl, 'dugme') as HTMLButtonElement;
    const sec = (p: Paket) => {
      secili = p;
      [...planlar.children].forEach((c, i) => c.setAttribute('aria-checked', String(l[i] === p)));
      kosul.textContent = `${metin.ustaKosul(SURE[p.sure].fiyat(p.fiyat), SURE[p.sure].her)} ${metin.ustaDevam}`;
    };
    planlar.setAttribute('role', 'radiogroup');
    for (const p of l) {
      const b = el<HTMLButtonElement>('button', '', '', 'plan');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', `${SURE[p.sure].ad}, ${SURE[p.sure].fiyat(p.fiyat)}`);
      b.append(yaz('b', SURE[p.sure].ad), yaz('span', p.fiyat));
      b.onclick = () => { this.a.tikla(); sec(p); };
      planlar.append(b);
    }
    sec(secili);
    al.onclick = async () => {
      if (this.acikAlis) return;
      this.a.tikla();
      this.acikAlis = al.disabled = true;
      const r: AlisSonucu = await this.magaza.al(secili);
      this.acikAlis = al.disabled = false;
      if (r === 'oldu') this.kapanis();
      else if (r !== 'vazgecti') this.uyari(g, r === 'bekliyor' ? metin.onayBekliyor : metin.alinamadi);
    };
    g.replaceChildren(planlar, al, kosul);
  }

  private kapanis(): void {
    this.a.levhaKapat();
    this.a.notGoster(metin.ustaTesekkur, 3500);
  }
  private uyari(g: HTMLElement, s: string): void {
    g.querySelector('.hataY')?.remove();
    const p = yaz('p', s, 'hataY');
    p.setAttribute('role', 'alert');
    g.append(p);
    p.scrollIntoView({ block: 'nearest' });
  }
  private async geriYukle(g: HTMLElement): Promise<void> {
    if (this.magaza.web) { this.uyari(g, metin.magazaWeb); return; }
    try {
      if (await this.magaza.geriYukle()) this.kapanis();
      else this.uyari(g, metin.geriYok);
    } catch { this.uyari(g, metin.magazaYok); }
  }
}

const ac = (u: string) => { window.open(u, '_blank', 'noopener'); };
const sureli = <T>(p: Promise<T>, ms: number): Promise<T> => Promise.race([p, new Promise<T>((_, r) => setTimeout(() => r(new Error('süre doldu')), ms))]);
