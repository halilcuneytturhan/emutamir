/** Reklamlar (Google AdMob). Yerel kısım: plugins/reklam. Usta Kart varken SDK hiç başlatılmaz. */
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface Eklenti {
  baslat(): Promise<{ olur: boolean; gizlilik: boolean }>;
  gizlilik(): Promise<void>;
  yukle(o: { birim: string; odullu: boolean }): Promise<{ hazir: boolean }>;
  goster(o: { odullu: boolean }): Promise<{ gosterildi: boolean; kazandi: boolean }>;
}
export type OdulSonucu = 'kazandi' | 'yarida' | 'yok';

const ODUL: string = import.meta.env.VITE_ADMOB_REWARDED ?? '';
const GECIS: string = import.meta.env.VITE_ADMOB_INTERSTITIAL ?? '';
/** Tam ekran iki reklamın arası en az bu kadar açılır (ms). */
export const ARA = 240000;
const ODUL_BEKLE = 8000;

export interface Ayar {
  usta: () => boolean;
  /** Reklam ekrandayken oyun ve ses durur. */
  dur: (v: boolean) => void;
  eklenti?: Eklenti | null;
  birim?: { odul: string; gecis: string };
  saat?: () => number;
}

export class Reklam {
  private readonly e: Eklenti | null;
  private readonly birim: { odul: string; gecis: string };
  private readonly saat: () => number;
  private acik = false;
  private mesgul = false;
  private gecisHazir = false;
  private sonTam: number;
  private acilis: Promise<void> | null = null;
  /** AB'de Google, izin tercihinin sonradan değiştirilebilmesini ister. */
  gizlilikGerek = false;

  constructor(private readonly a: Ayar) {
    this.e = a.eklenti !== undefined ? a.eklenti : Capacitor.isNativePlatform() ? registerPlugin<Eklenti>('Reklam') : deneme;
    this.birim = a.birim ?? (deneme && this.e === deneme ? { odul: 'deneme', gecis: 'deneme' } : { odul: ODUL, gecis: GECIS });
    this.saat = a.saat ?? Date.now;
    this.sonTam = this.saat();
  }

  /** Birden çok çağrılabilir; bağlantı yokken başarısız olursa sonraki çağrı yeniden dener. */
  baslat(): Promise<void> {
    if (!this.e || this.acik || this.a.usta() || !(this.birim.odul || this.birim.gecis)) return Promise.resolve();
    return (this.acilis ??= (async () => {
      try {
        const r = await this.e!.baslat();
        this.acik = r.olur;
        this.gizlilikGerek = r.gizlilik;
      } catch { /* reklamsız sürer */ }
      this.acilis = null;
      if (this.acik) { void this.yukle(true); void this.yukle(false); }
    })());
  }

  /** Bu derlemede reklam var mı? Yoksa Usta Kart reklamsızlık vaat etmez. */
  get kurulu(): boolean { return !!this.e && !!(this.birim.odul || this.birim.gecis); }

  /** Ödüllü reklam teklif edilebilir mi? */
  get odulVar(): boolean { return this.acik && !!this.birim.odul && !this.a.usta(); }

  private readonly suren = new Map<boolean, Promise<boolean>>();
  /** Süren bir yükleme varsa ona katılır; aynı reklam iki kez istenmez. */
  private yukle(odullu: boolean): Promise<boolean> {
    let p = this.suren.get(odullu);
    if (!p) {
      p = this.iste(odullu).finally(() => this.suren.delete(odullu));
      this.suren.set(odullu, p);
    }
    return p;
  }
  private async iste(odullu: boolean): Promise<boolean> {
    const birim = odullu ? this.birim.odul : this.birim.gecis;
    if (!birim || !this.acik || this.a.usta()) return false;
    const v = await this.e!.yukle({ birim, odullu }).then((r) => r.hazir).catch(() => false);
    if (!odullu) this.gecisHazir = v;
    return v;
  }

  private async tamEkran(odullu: boolean): Promise<{ gosterildi: boolean; kazandi: boolean }> {
    this.a.dur(true);
    try { return await this.e!.goster({ odullu }); } catch { return { gosterildi: false, kazandi: false }; } finally {
      this.a.dur(false);
      void this.yukle(odullu);
    }
  }

  /** Oyuncu isteyerek izler; yalnız sonuna kadar izlenirse 'kazandi' döner. */
  async odul(): Promise<OdulSonucu> {
    if (!this.odulVar || this.mesgul) return 'yok';
    this.mesgul = true;
    try {
      if (!await enCok(this.yukle(true), ODUL_BEKLE)) return 'yok';
      const r = await this.tamEkran(true);
      if (r.gosterildi) this.sonTam = this.saat();
      return r.kazandi ? 'kazandi' : r.gosterildi ? 'yarida' : 'yok';
    } finally { this.mesgul = false; }
  }

  /** İş bitip dükkâna dönülünce. Hazır reklam yoksa oyuncu bekletilmez. */
  async gecis(): Promise<boolean> {
    if (!this.acik || this.mesgul || this.a.usta() || this.saat() - this.sonTam < ARA) return false;
    if (!this.gecisHazir) { void this.yukle(false); return false; }
    this.mesgul = true;
    this.gecisHazir = false;
    try {
      const r = await this.tamEkran(false);
      if (r.gosterildi) this.sonTam = this.saat();
      return r.gosterildi;
    } finally { this.mesgul = false; }
  }

  async gizlilik(): Promise<void> { await this.e?.gizlilik().catch(() => {}); }
}

const enCok = (p: Promise<boolean>, ms: number) => Promise.race([p, new Promise<boolean>((c) => setTimeout(() => c(false), ms))]);

/** Tarayıcıda, yalnız geliştirmede: yerini ve akışı denemek için düz bir perde. */
const deneme: Eklenti | null = import.meta.env.DEV ? {
  baslat: async () => ({ olur: true, gizlilik: false }),
  gizlilik: async () => {},
  yukle: async () => ({ hazir: true }),
  goster: async ({ odullu }) => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:9;background:#222;color:#fff;display:grid;place-items:center;font:700 22px sans-serif';
    d.textContent = odullu ? 'Deneme: ödüllü reklam' : 'Deneme: geçiş reklamı';
    d.id = 'denemeReklam';
    document.body.append(d);
    await new Promise((c) => setTimeout(c, 1200));
    d.remove();
    return { gosterildi: true, kazandi: odullu };
  },
} : null;
