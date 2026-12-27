/**
 * Sesler gerçek kayıttır: public/ses (üretimi arac/ses/tamir.py, kaynaklar KAYNAK.md).
 * İşlem sesleri parmak hızına göre açılıp kısılır, tek sesler her çalışta biraz
 * değişir. Kod ses üretmez.
 */
import type { Esya } from '../esya/esya';
import type { FircaIslem as Islem } from '../sim/islem';

type Kaynak = { g: GainNode; f: BiquadFilterNode; s: AudioBufferSourceNode };

/** Bezin iki kaydı var: sert yüzeyde kaygan, yumuşakta boğuk. */
const DONGU = ['kazima', 'kopuk', 'yikama', 'boya', 'bez_sert', 'bez_yumusak'] as const;
type Dongu = (typeof DONGU)[number];
/** Splash'ta son vuruşun bittiği an (sn); sonrasında ses başlatılmaz. */
const SPLASH_SON = 1.2;
const TEK = ['cit1', 'cit2', 'cit3', 'dustu', 'damla', 'tak', 'tok', 'cekic1', 'cekic2', 'catir', 'kop', 'sok', 'koptu', 'hisirti', 'dis', 'vida', 'tuttu', 'oturdu', 'zil', 'bitti1', 'bitti2', 'bitti3', 'bitti4', 'tamam', 'emu'];
/** Döngü süreleri (sn). Dosyanın sonunda 0,2 sn pay var: .1'den dönünce dikiş duyulmaz. */
const DONGU_SN = 4, MUZIK_SN = 16 * 8 * 0.36;

export class Ses {
  private c: AudioContext | null = null;
  private efekt!: GainNode;
  private muzikG!: GainNode;
  private kaynak: Partial<Record<Dongu, Kaynak>> = {};
  private seviye: Record<Dongu, number> = { kazima: 0, kopuk: 0, yikama: 0, boya: 0, bez_sert: 0, bez_yumusak: 0 };
  private sert = 0.5;
  private bellek = new Map<string, Promise<AudioBuffer | null>>();
  private muzikVar = false;

  constructor(private ayar: { ses: boolean; muzik: boolean }) {}

  /** iOS ses motorunu ancak dokunuşla açar. */
  uyandir(): void {
    if (!this.c) this.kur();
    if (this.c!.state !== 'running') void this.c!.resume();
  }

  uyu(): void { void this.c?.suspend(); }

  /** Açılıştaki üç kazıma vuruşu. `gecen`: animasyon başlayalı kaç saniye oldu; ses motoru izinsizse çalmaz. */
  splash(gecen: () => number): Promise<void> {
    if (!this.ayar.ses) return Promise.resolve();
    if (!this.c) this.kur('splash');
    const c = this.c!;
    return Promise.all([this.yukle('splash'), c.resume()]).then(([b]) => {
      const t = gecen();
      if (!b || this.c !== c || t > SPLASH_SON) return;
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = b;
      // Vuruşun ortasından girilirse patlamasın.
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(0.7, c.currentTime + 0.04);
      s.connect(g).connect(this.efekt);
      s.start(0, Math.max(0, t));
    }).catch(() => {});
  }

  ayarla(a: { ses: boolean; muzik: boolean }): void {
    this.ayar = a;
    if (!this.c) return;
    const t = this.c.currentTime;
    this.efekt.gain.setTargetAtTime(a.ses ? 1 : 0, t, 0.05);
    this.muzikG.gain.setTargetAtTime(a.muzik ? 0.3 : 0, t, 0.3);
    if (a.muzik) this.muzik();
  }

  private yukle(ad: string): Promise<AudioBuffer | null> {
    let y = this.bellek.get(ad);
    if (!y) {
      const c = this.c!;
      y = fetch(`ses/${ad}.mp3`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).catch(() => {
        this.bellek.delete(ad); // sonra yeniden denensin
        return null;
      });
      this.bellek.set(ad, y);
    }
    return y;
  }

  private dongu(b: AudioBuffer, sn: number, hedef: AudioNode): AudioBufferSourceNode {
    const s = this.c!.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.loopStart = 0.1;
    s.loopEnd = Math.min(b.duration, 0.1 + sn);
    s.connect(hedef);
    s.start(0, 0.1);
    return s;
  }

  /** `once`: ötekilerden önce yüklenecek ses. */
  private kur(once?: string): void {
    const c = (this.c = new AudioContext());
    const son = c.createDynamicsCompressor();
    son.threshold.value = -12;
    son.ratio.value = 4;
    son.connect(c.destination);
    this.efekt = c.createGain();
    this.efekt.connect(son);
    this.muzikG = c.createGain();
    this.muzikG.connect(son);
    if (once) void this.yukle(once);
    for (const i of DONGU) {
      void this.yukle(i).then((b) => {
        if (!b || this.c !== c) return;
        const g = c.createGain(), f = c.createBiquadFilter();
        g.gain.value = 0;
        f.type = 'lowpass';
        f.frequency.value = 6000;
        f.connect(g).connect(this.efekt);
        this.kaynak[i] = { g, f, s: this.dongu(b, DONGU_SN, f) };
      });
    }
    for (const ad of TEK) void this.yukle(ad);
    this.ayarla(this.ayar);
  }

  private muzik(): void {
    if (this.muzikVar) return;
    this.muzikVar = true;
    const c = this.c;
    void this.yukle('muzik').then((b) => {
      if (!b) this.muzikVar = false;
      else if (this.c === c) this.dongu(b, MUZIK_SN, this.muzikG);
    });
  }

  /** Her karede çağrılır. hiz 0..1; is 0..1 fırça altında ne kadar kir olduğu; sert 0..1 yüzeyin sertliği. */
  surt(islem: Islem | null, hiz: number, is: number, dt: number, sert = 0.5): void {
    const c = this.c;
    if (!c) return;
    const t = c.currentTime, y = (this.sert += (sert - this.sert) * Math.min(1, dt * 14));
    for (const i of DONGU) {
      const bez = i === 'bez_sert' ? y : i === 'bez_yumusak' ? 1 - y : 0;
      const hedef = (i === islem ? hiz : islem === 'parlatma' ? hiz * Math.sqrt(bez) : 0);
      const s = (this.seviye[i] += (hedef - this.seviye[i]) * Math.min(1, dt * (hedef ? 22 : 12)));
      const k = this.kaynak[i];
      if (!k) continue;
      // Kir çokken kaba ve dolgun, yüzey açıldıkça ince ve kısık; hızlandıkça parlak.
      const [ses, ton, hizlanma] =
        i === 'kazima' ? [0.35 + is * 0.7, (6500 - is * 2500) * (0.6 + y * 0.45), 0.74 + s * 0.3 - is * 0.08 + y * 0.12]
        : i === 'kopuk' ? [0.62 + y * 0.25, 1500 + y * 3200 + s * 3500, 0.72 + y * 0.24 + s * 0.26]
        : i === 'yikama' ? [0.7, 4500 + s * 4500, 0.95 + s * 0.12]
        : i === 'boya' ? [0.95, 2600 + s * 4500, 0.8 + s * 0.35]
        : [0.7 + (1 - is) * 0.2, 4500 + (1 - is) * 5000, 0.84 + s * 0.26 + (1 - is) * 0.14];
      k.g.gain.setTargetAtTime(s * ses, t, 0.018);
      k.f.frequency.setTargetAtTime(ton, t, 0.03);
      k.s.playbackRate.setTargetAtTime(hizlanma, t, 0.04);
    }
  }

  /** Tek ses. [oynama] kadar tiz ya da pes çalar; aynı ses hiç birebir tekrarlanmaz. */
  private vur(ad: string, v = 1, hiz = 1, gecik = 0, oynama = 0.05): void {
    const c = this.c;
    if (!c || !this.ayar.ses) return;
    const an = c.currentTime;
    void this.yukle(ad).then((b) => {
      // Dosya geç geldiyse sesi sonradan çalma: hareketle eşleşmez.
      if (!b || this.c !== c || c.currentTime - an > 0.4) return;
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = b;
      s.playbackRate.value = hiz * (1 + (Math.random() * 2 - 1) * oynama);
      g.gain.value = v;
      s.connect(g).connect(this.efekt);
      s.start(Math.max(c.currentTime, an + gecik));
    });
  }

  /** Pul koptu: boyuna göre kalın ya da ince çıt. */
  cit(boy: number): void { this.vur(`cit${1 + Math.floor(Math.random() * 3)}`, 0.4 + boy * 0.5, 1.45 - boy * 0.6, 0, 0.12); }
  dustu(): void { this.vur('dustu', 0.18, 1.3, 0, 0.2); }
  /** Leğendeki pasın dökülüşü. */
  dokul(): void {
    this.vur('hisirti', 0.7, 0.7);
    for (let i = 0; i < 16; i++) this.vur(i % 3 ? 'dustu' : `cit${1 + (i % 2)}`, 0.24 + Math.random() * 0.2, 0.85, i * 0.034, 0.3);
  }
  damla(): void { this.vur('damla', 0.4, 1.1, 0, 0.25); }
  tak(): void { this.vur('tak', 0.8); }
  tok(): void { this.vur('tok', 0.9); }
  /** Sac göçüğü: düzeldikçe sesi tokluktan çınlamaya döner. */
  cekic(duzgun: number): void {
    this.vur('cekic1', 1 - duzgun * 0.4, 0.8 + duzgun * 0.25);
    this.vur('cekic2', 0.06 + duzgun * 0.4, 0.8 + duzgun * 0.2);
  }
  /** Kuru çamur: çatlarken kısa ve tok, koparken çıtırtılı. */
  catir(koptu: boolean): void {
    this.vur('catir', 0.7, koptu ? 0.95 : 1.25, 0, 0.1);
    if (koptu) this.vur('kop', 0.7, 1, 0.03, 0.1);
  }
  /** Yapışkanın sökülüşü: çektikçe gelen kısa hışırtılar. */
  sok(hiz: number): void { this.vur('sok', 0.3 + hiz * 0.4, 0.85 + hiz * 0.4, 0, 0.12); }
  koptu(): void { this.vur('koptu', 0.8); }
  hisirti(): void { this.vur('hisirti', 0.6); }

  /** Vida dişi: sıkıştıkça kalınlaşan tık. */
  dis(sikilik: number): void { this.vur('dis', 0.5, 1.2 - sikilik * 0.45, 0, 0.03); }
  vidaOturdu(): void { this.vur('vida', 0.9); }
  tuttu(): void { this.vur('tuttu', 0.6); }
  oturdu(): void { this.vur('oturdu', 1); }

  /** Eşyanın kendi sesi: tamiri bitince bir kez konuşur. */
  imza(i: Esya['imza']): void { this.vur(`i_${i}`, 0.9, 1, 0, 0.015); }
  zil(): void { this.vur('zil', 0.8, 1, 0, 0); }

  /** İşlem bitti: kısa, kalimba ile iki nota. */
  bitti(adim: number): void { this.vur(`bitti${1 + (adim % 4)}`, 0.8, 1, 0, 0); }
  tamam(): void { this.vur('tamam', 0.9, 1, 0, 0); }

  /** Emular göğüslerinden davul gibi ses çıkarır. */
  emu(perde = 1): void {
    for (let i = 0; i < 4; i++) this.vur('emu', 0.8 - i * 0.1, perde, i * 0.16 + Math.random() * 0.03, 0.12);
  }

  kapat(): void { void this.c?.close(); this.c = null; this.kaynak = {}; this.bellek.clear(); this.muzikVar = false; }
}
