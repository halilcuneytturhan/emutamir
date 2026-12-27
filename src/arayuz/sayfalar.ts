/** Kâğıtta açılan sayfalar: ayarlar, koliler, Usta Kart, dükkân süsleri. */
import gizlilik from '../../docs/gizlilik.html?raw';
import { ICERIK } from '../esya/hepsi';
import { TURLER } from '../esya/pazar';
import type { AlisSonucu, Magaza, Paket } from '../magaza';
import { metin } from '../metin/metin';
import type { Oyun } from '../oyun';
import type { Reklam } from '../reklam';
import { esyaDurumu, gunlukHak, koliKalan, tarihYaz, tasarruf, type Durum } from '../sim/erisim';
import { ODULLER, rutbe, tamirSayisi } from '../sim/ilerleme';
import type { Kayit, Sus } from '../sim/kayit';
import { bulunan, MALLAR, topakHakki, type MalTur } from '../sim/pazar';
import { ACIK_DUVAR, gorunenSus, KARTLI } from '../sim/sus';
import { el, svg } from './arayuz';

const SARTLAR = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const ABONELIKLER = 'https://apps.apple.com/account/subscriptions';
const CENTIK = svg('<path d="M5 12.5 10 17.5 19 7"/>');
const OK = svg('<path d="M4.500 12h15M13 5.500l6.500 6.500-6.500 6.500"/>');
const KILIT = svg('<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>');
const MADDE_IKON = [
  svg('<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M10.500 9.500v5l4-2.500zM4 20.500 20 3.500"/>'),
  svg('<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
  svg('<path d="M4 8.5 12 4.5l8 4v8l-8 4-8-4zM4 8.5l8 4 8-4M12 12.5v8M8 6.5l8 4"/>'),
  svg('<path d="M9 13.5h6V20H9zM10 13.5V9.5L8.5 7V4h7v3L14 9.500v4"/>'),
  svg('<path d="M4 6c5 4 11 4 16 0M7.500 8.300v2.500M12 9v3M16.500 8.300v2.500"/><circle cx="7.500" cy="13" r="2"/><circle cx="12" cy="14.500" r="2"/><circle cx="16.500" cy="13" r="2"/>'),
];
const DUVAR_RENK = ['#E9D2AE', '#AFBE98', '#DCAB97', '#4A6688', '#EDB68E', '#C9CF9C', 'repeating-linear-gradient(90deg, #C0714F 0 9px, #E9D2AE 9px 18px)', 'radial-gradient(circle, #F0C25A 2px, #F1DCC0 2.5px 6px, transparent 6.5px) 0 0 / 22px 20px, #7FA096'];

const yaz = (etiket: string, s: string, sinif = '') => { const e = el(etiket, '', '', sinif); e.textContent = s; return e; };
export const resim = (id: string) => `./esya/${id}.webp`;

export class SayfaYoneticisi {
  private acikAlis = false;

  constructor(private readonly oyun: Oyun, private readonly k: Kayit, private readonly magaza: Magaza, private readonly reklam: Reklam, private readonly dilDegis: () => void) {
    oyun.sayfalar = { dukkan: () => this.dukkan(), susler: () => this.susler(), koliler: () => this.koliler(), usta: () => this.usta(), gunDoldu: (e) => this.gunDoldu(e), defter: () => this.defter(), mallar: () => this.mallar(), odulVar: () => this.reklam.odulVar, odul: () => this.reklam.odul() };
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
      this.satir(metin.susler, '', () => this.susler()),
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

  /** Herkese açık. Kilitli süse dokununca dükkânda nasıl durduğu görünür. */
  susler(): void {
    const { k } = this, s = k.sus, gor = gorunenSus(s, k.usta), r = el('div', '', '', 'renkler');
    const degis = () => { this.oyun.susle(); this.oyun.ayarla(); };
    const dene = (x: Partial<Sus>, ad: string) => { if (this.oyun.susDene(x, ad)) this.a.levhaKapat(); else this.usta(); };
    metin.duvarlar.forEach((ad, i) => {
      const kilitli = !k.usta && !ACIK_DUVAR.includes(i), b = el<HTMLButtonElement>('button', '', '<i></i>');
      b.querySelector('i')!.style.background = DUVAR_RENK[i];
      b.append(ad);
      if (kilitli) { b.append(el('span', '', KILIT, 'kartliR')); b.setAttribute('aria-label', `${ad}, ${metin.kartli}`); }
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(gor.duvar === i));
      b.onclick = () => {
        this.a.tikla();
        if (kilitli) { dene({ duvar: i }, ad); return; }
        s.duvar = i;
        [...r.children].forEach((c, n) => c.setAttribute('aria-checked', String(n === i)));
        degis();
      };
      r.append(b);
    });
    this.a.levha(metin.susler, [
      ...(k.usta ? [] : [yaz('p', metin.suslerGiris, 'giris')]),
      yaz('h3', metin.duvar), r,
      this.anahtar(metin.bayrak, s.bayrak, (v) => { s.bayrak = v; degis(); }),
      ...KARTLI.map((x) => {
        const ad = { isik: metin.isiklar, kedi: metin.kedi, balik: metin.balik }[x];
        if (k.usta) return this.anahtar(ad, s[x], (v) => { s[x] = v; degis(); });
        const y = this.satir(ad, metin.dene, () => dene({ [x]: true }, ad));
        y.querySelector('span')!.append(el('span', '', KILIT, 'kartliR'));
        return y;
      }),
    ], 'susS');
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
    if (topakHakki(this.k, this.k.usta, tarihYaz(new Date()))) {
      const p = yaz('button', metin.pazaraGit, 'dugme');
      usta.classList.add('ikinci');
      p.onclick = () => { this.a.tikla(); this.a.levhaKapat(); this.oyun.pazaraGit(); };
      g.prepend(p);
    }
    this.a.levha(metin.birDaha, [yaz('p', `${metin.gunBitti(gunlukHak(this.k, ICERIK))} ${metin.gunUsta}`, 'giris'), g], 'gunD');
  }

  // --- Usta Kart ----------------------------------------------------------

  /** Tam ekran sayfa, EmuFit üyelik ekranının düzeninde: logo, söz, simgeler, dönem seçici, kayan kartlar. */
  usta(): void {
    const maddeler = metin.ustaMadde.map(([ad, alt], i) => ({ ad, alt, ikon: MADDE_IKON[i] })).slice(this.reklam.kurulu ? 0 : 1);
    const simgeler = el('div', '', '', 'simgeler');
    for (const m of maddeler) { const s = el('div', '', `<i>${m.ikon}</i>`); s.append(yaz('span', m.ad)); simgeler.append(s); }
    // Aynı maddeler aşağıda açıklamasıyla okunur.
    simgeler.setAttribute('aria-hidden', 'true');
    const donem = el('div', '', '', 'donem'), govde = el('div', '', '', 'govde'), panel = el('div', '', '', 'panel'), liste = el('ul');
    for (const m of maddeler) { const li = el('li', '', CENTIK); li.append(yaz('b', m.ad), yaz('span', m.alt)); liste.append(li); }
    const baglar = this.baglar(
      [metin.geriYukle, () => void this.geriYukle(govde)], [metin.gizlilik, () => this.gizlilik()], [metin.sartlar, () => ac(SARTLAR)]);
    panel.append(govde, baglar, yaz('h3', metin.ustaIcinde), liste);
    this.a.levha(metin.ustaKart, [yaz('p', this.k.usta ? metin.ustaAktif : metin.ustaAlt, 'soz'), simgeler, donem, panel], 'usta');
    if (this.k.usta) {
      const y = yaz('button', metin.ustaYonet, 'dugme');
      y.onclick = () => { this.a.tikla(); ac(ABONELIKLER); };
      donem.remove();
      govde.append(y);
    } else void this.fiyatlar(govde, donem);
  }

  private async fiyatlar(g: HTMLElement, donem: HTMLElement): Promise<void> {
    donem.className = 'donem bekler';
    g.replaceChildren(yaz('p', metin.magazaYukleniyor, 'durumY'));
    let l: Paket[];
    try { l = await sureli(this.magaza.paketler(), 15000); } catch {
      donem.className = 'donem yok';
      const p = yaz('p', this.magaza.web ? metin.magazaWeb : metin.magazaYok, 'durumY');
      g.replaceChildren(p);
      if (!this.magaza.web) { const d = yaz('button', metin.yeniden, 'dugme'); d.onclick = () => { this.a.tikla(); void this.fiyatlar(g, donem); }; g.append(d); }
      return;
    }
    const SURE = {
      yil: { ad: metin.yillik, fiyat: metin.yilda, her: metin.herYil },
      ay: { ad: metin.aylik, fiyat: metin.ayda, her: metin.herAy },
      hafta: { ad: metin.haftalik, fiyat: metin.haftada, her: metin.herHafta },
    };
    const IC = { gun: metin.sureGun, hafta: metin.sureHafta, ay: metin.sureAy, yil: metin.sureYil };
    const indirim = (p: Paket) => (p.tanisma ? metin.tanisma(p.tanisma.fiyat, IC[p.tanisma.birim](p.tanisma.sayi), SURE[p.sure].fiyat(p.fiyat)) : '');
    // Yıllık ortada durur ve seçili açılır; iki yanında aylık ve haftalık görünür.
    l = (['ay', 'yil', 'hafta'] as const).flatMap((x) => l.filter((p) => p.sure === x));
    const bul = (x: Paket['sure']) => l.find((p) => p.sure === x), kazanc = tasarruf(bul('yil')?.tutar ?? 0, bul('ay')?.tutar ?? 0);
    let secili = bul('yil') ?? l[0], hedef: number | null = null;
    const not = el('p', '', '<span></span><svg viewBox="0 0 24 24"><path d="M4 5c8-1 13 4 13 13M12.500 14.500 17 18.500 20.500 13.500"/></svg>', 'elyazi');
    const planlar = el('div', '', '', 'planlar'), kosul = yaz('p', '', 'kosul'), al = yaz('button', metin.ustaOl, 'dugme') as HTMLButtonElement;
    al.insertAdjacentHTML('beforeend', OK);
    not.setAttribute('aria-hidden', 'true');
    donem.classList.remove('bekler');
    donem.replaceChildren();
    donem.setAttribute('role', 'radiogroup');
    donem.setAttribute('aria-label', metin.ustaKart);
    const sec = (p: Paket) => {
      secili = p;
      [donem, planlar].forEach((x) => [...x.children].forEach((c, i) => c.classList.toggle('secili', l[i] === p)));
      [...donem.children].forEach((c, i) => c.setAttribute('aria-checked', String(l[i] === p)));
      const s = p.tanisma ? metin.ilkIndirim : p.sure === 'yil' && kazanc ? metin.enIyi : '';
      if (s) not.querySelector('span')!.textContent = s;
      not.classList.toggle('yok', !s);
      kosul.textContent = `${metin.ustaKosul(indirim(p) || SURE[p.sure].fiyat(p.fiyat), SURE[p.sure].her)} ${metin.ustaDevam}`;
    };
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /** Kartı ortaya getirir; yoldan geçen kartlar seçilmez. */
    const getir = (i: number, hemen = false) => {
      const c = planlar.children[i] as HTMLElement;
      hedef = i;
      sec(l[i]);
      planlar.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - planlar.clientWidth / 2, behavior: hemen || az ? 'instant' : 'smooth' });
    };
    const ciz = () => {
      const orta = planlar.scrollLeft + planlar.clientWidth / 2;
      let yakin = 0, enAz = Infinity;
      ([...planlar.children] as HTMLElement[]).forEach((c, i) => {
        const u = (c.offsetLeft + c.offsetWidth / 2 - orta) / c.offsetWidth, y = Math.max(-1, Math.min(1, u)), m = Math.abs(y);
        c.style.transform = `perspective(900px) rotateY(${az ? 0 : -y * 5}deg) scale(${1 - 0.15 * m})`;
        c.style.opacity = String(1 - 0.4 * m);
        if (Math.abs(u) < enAz) { enAz = Math.abs(u); yakin = i; }
      });
      if (hedef !== null && hedef !== yakin) return;
      hedef = null;
      if (l[yakin] !== secili) sec(l[yakin]);
    };
    planlar.onscroll = ciz;
    planlar.onpointerdown = () => { hedef = null; };
    // Ekran okuyucu dönem seçiciyi kullanır; fiyat orada tam okunur.
    planlar.setAttribute('aria-hidden', 'true');
    l.forEach((p, i) => {
      const d = yaz('button', SURE[p.sure].ad), c = el('div', '', '', 'plan dokun');
      d.setAttribute('role', 'radio');
      d.setAttribute('aria-label', `${SURE[p.sure].ad}, ${indirim(p) || SURE[p.sure].fiyat(p.fiyat)}`);
      d.onclick = c.onclick = () => { if (secili !== p) this.a.tikla(); getir(i); };
      donem.append(d);
      c.append(yaz('b', SURE[p.sure].ad), el('hr'), yaz('strong', p.fiyat), yaz('span', SURE[p.sure].fiyat('').trim()));
      const rozet = p.tanisma ? metin.tanismaKisa(p.tanisma.fiyat, IC[p.tanisma.birim](p.tanisma.sayi)) : p.aylik ? metin.ayda(p.aylik) : '';
      if (rozet) c.append(yaz('em', rozet));
      c.append(yaz('small', p.sure === 'yil' && kazanc ? metin.tasarruf(kazanc) : metin.planNot[p.sure]));
      planlar.append(c);
    });
    al.onclick = async () => {
      if (this.acikAlis) return;
      this.a.tikla();
      this.acikAlis = al.disabled = true;
      const r: AlisSonucu = await this.magaza.al(secili);
      this.acikAlis = al.disabled = false;
      if (r === 'oldu') this.kapanis();
      else if (r !== 'vazgecti') this.uyari(g, r === 'bekliyor' ? metin.onayBekliyor : metin.alinamadi);
    };
    g.replaceChildren(not, planlar, al, kosul);
    getir(l.indexOf(secili), true);
    ciz();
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
