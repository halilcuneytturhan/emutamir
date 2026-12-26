/** Bütün sesler kodla üretilir. İşlem sesleri parmak hızına göre açılıp kısılır. */
import type { Esya } from '../esya/esya';
import type { FircaIslem as Islem } from '../sim/islem';

type Kaynak = { g: GainNode; f: BiquadFilterNode; g2?: GainNode; f2?: BiquadFilterNode };

export class Ses {
  private c: AudioContext | null = null;
  private efekt!: GainNode;
  private muzikG!: GainNode;
  private gurultu!: AudioBuffer;
  private kaynak!: Record<Islem, Kaynak>;
  private seviye: Record<Islem, number> = { kazima: 0, kopuk: 0, yikama: 0, boya: 0, parlatma: 0 };
  private tane = 0;
  private sonraki = 0;
  private olcu = 0;
  private zamanlayici = 0;

  constructor(private ayar: { ses: boolean; muzik: boolean }) {}

  /** iOS ses motorunu ancak dokunuşla açar. */
  uyandir(): void {
    if (!this.c) this.kur();
    if (this.c!.state !== 'running') void this.c!.resume();
  }

  uyu(): void { void this.c?.suspend(); }

  ayarla(a: { ses: boolean; muzik: boolean }): void {
    this.ayar = a;
    if (!this.c) return;
    const t = this.c.currentTime;
    this.efekt.gain.setTargetAtTime(a.ses ? 1 : 0, t, 0.05);
    this.muzikG.gain.setTargetAtTime(a.muzik ? 0.17 : 0, t, 0.3);
  }

  private kur(): void {
    const c = (this.c = new AudioContext());
    const son = c.createDynamicsCompressor();
    son.threshold.value = -14;
    son.connect(c.destination);
    this.efekt = c.createGain();
    this.efekt.connect(son);
    this.muzikG = c.createGain();
    this.muzikG.connect(son);
    const n = c.sampleRate * 2;
    this.gurultu = c.createBuffer(1, n, c.sampleRate);
    const d = this.gurultu.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const k = (tur: BiquadFilterType, fr: number, q: number, tur2?: BiquadFilterType, fr2 = 0, q2 = 1): Kaynak => {
      const s = c.createBufferSource();
      s.buffer = this.gurultu;
      s.loop = true;
      s.start(0, Math.random() * 2);
      const kat = (t: BiquadFilterType, f0: number, q0: number): [GainNode, BiquadFilterNode] => {
        const f = c.createBiquadFilter(), g = c.createGain();
        f.type = t; f.frequency.value = f0; f.Q.value = q0; g.gain.value = 0;
        s.connect(f).connect(g).connect(this.efekt);
        return [g, f];
      };
      const [g, f] = kat(tur, fr, q);
      if (!tur2) return { g, f };
      const [g2, f2] = kat(tur2, fr2, q2);
      return { g, f, g2, f2 };
    };
    this.kaynak = {
      kazima: k('bandpass', 2600, 1.1, 'bandpass', 900, 2.5),
      kopuk: k('lowpass', 900, 0.6, 'bandpass', 4200, 0.8),
      yikama: k('bandpass', 1900, 0.45, 'highpass', 5200, 0.5),
      boya: k('lowpass', 620, 0.7, 'bandpass', 2300, 0.9),
      parlatma: k('bandpass', 1300, 1.6, 'bandpass', 3300, 3),
    };
    this.ayarla(this.ayar);
    this.sonraki = c.currentTime + 1.2;
    this.zamanlayici = window.setInterval(() => this.cal(), 250);
  }

  /** Her karede çağrılır. hiz 0..1; is 0..1 fırça altında ne kadar kir olduğu. */
  surt(islem: Islem | null, hiz: number, is: number, dt: number): void {
    const c = this.c;
    if (!c) return;
    const t = c.currentTime;
    for (const i of Object.keys(this.kaynak) as Islem[]) {
      const hedef = i === islem ? hiz : 0;
      const s = (this.seviye[i] += (hedef - this.seviye[i]) * Math.min(1, dt * (hedef ? 22 : 12)));
      const k = this.kaynak[i];
      const yaz = (p: AudioParam, v: number) => p.setTargetAtTime(v, t, 0.018);
      if (i === 'kazima') {
        // Tırtık: ses tane tane titrer; pas varsa kaba, temiz metalde ince ve kısık.
        const tirtik = 0.55 + 0.45 * Math.random();
        yaz(k.g.gain, s * (0.07 + is * 0.17) * tirtik);
        yaz(k.g2!.gain, s * is * 0.34 * tirtik);
        yaz(k.f.frequency, 3300 - is * 1200 + s * 900);
      } else if (i === 'kopuk') {
        yaz(k.g.gain, s * 0.2);
        yaz(k.g2!.gain, s * 0.035);
        yaz(k.f.frequency, 500 + s * 700);
      } else if (i === 'yikama') {
        yaz(k.g.gain, s * 0.13);
        yaz(k.g2!.gain, s * 0.05);
        yaz(k.f.frequency, 1500 + 500 * Math.random());
      } else if (i === 'boya') {
        yaz(k.g.gain, s * 0.17);
        yaz(k.g2!.gain, s * 0.05 * (0.7 + 0.3 * Math.random()));
        yaz(k.f.frequency, 420 + s * 520);
      } else {
        yaz(k.g.gain, s * 0.15);
        yaz(k.g2!.gain, s * (1 - is) * 0.07);
        yaz(k.f.frequency, 900 + s * 900 + (1 - is) * 700);
      }
    }
    if (!islem || hiz < 0.05) return;
    this.tane -= dt * (0.4 + hiz);
    if (this.tane > 0) return;
    if (islem === 'kopuk') { this.tane = 0.05 + Math.random() * 0.07; this.balon(500 + Math.random() * 900, 0.03); }
    if (islem === 'yikama') { this.tane = 0.03 + Math.random() * 0.08; this.balon(350 + Math.random() * 1100, 0.035); }
    if (islem === 'parlatma' && is < 0.7) { this.tane = 0.35 + Math.random() * 0.5; this.gicir(hiz); }
  }

  private zarf(g: GainNode, v: number, a: number, s: number, t = this.c!.currentTime): void {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + s);
  }

  private ton(f: number, v: number, a: number, s: number, tur: OscillatorType = 'sine', gecik = 0, f2 = f, hedef: AudioNode = this.efekt): void {
    const c = this.c;
    if (!c) return;
    const t = c.currentTime + gecik, o = c.createOscillator(), g = c.createGain();
    o.type = tur;
    o.frequency.setValueAtTime(f, t);
    if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + a + s);
    this.zarf(g, v, a, s, t);
    o.connect(g).connect(hedef);
    o.start(t);
    o.stop(t + a + s + 0.05);
  }

  private patlat(f: number, q: number, v: number, s: number, gecik = 0, tur: BiquadFilterType = 'bandpass'): void {
    const c = this.c;
    if (!c) return;
    const t = c.currentTime + gecik, k = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    k.buffer = this.gurultu;
    b.type = tur; b.frequency.value = f; b.Q.value = q;
    this.zarf(g, v, 0.001, s, t);
    k.connect(b).connect(g).connect(this.efekt);
    k.start(t, Math.random() * 1.8, s + 0.05);
  }

  private balon(f: number, v: number): void { this.ton(f, v, 0.004, 0.045, 'sine', 0, f * 1.9); }
  private gicir(h: number): void { const f = 1500 + Math.random() * 700 + h * 500; this.ton(f, 0.012, 0.03, 0.09, 'sine', 0, f * 1.25); }

  /** Pul koptu: boyuna göre kalın ya da ince çıt. */
  cit(boy: number): void {
    this.patlat(4200 - boy * 2200 + Math.random() * 1200, 2.2, 0.2 + boy * 0.16, 0.022 + boy * 0.03);
    if (boy > 0.5) this.ton(420 + Math.random() * 160, 0.05, 0.001, 0.05, 'triangle');
  }

  dustu(): void { this.patlat(2600 + Math.random() * 2500, 5, 0.045, 0.03); this.ton(1900 + Math.random() * 900, 0.012, 0.001, 0.09); }
  damla(): void { const f = 600 + Math.random() * 700; this.ton(f, 0.05, 0.002, 0.07, 'sine', 0, f * 1.7); }
  tak(): void { this.patlat(1700, 1.5, 0.3, 0.04); this.ton(190, 0.28, 0.002, 0.1, 'triangle', 0, 130); }
  tok(): void { this.patlat(700, 1, 0.35, 0.07); this.ton(120, 0.4, 0.002, 0.16, 'sine', 0, 78); }
  /** Sac göçüğü: düzeldikçe sesi tokluktan çınlamaya döner. */
  cekic(duzgun: number): void {
    this.patlat(900 + duzgun * 900, 1.4, 0.36, 0.05);
    this.ton(150 + duzgun * 60, 0.32, 0.001, 0.12, 'triangle', 0, 95);
    this.ton(520 + duzgun * 420, 0.05 + duzgun * 0.07, 0.001, 0.12 + duzgun * 0.4);
    this.ton(1370 + duzgun * 1100, 0.02 + duzgun * 0.03, 0.001, 0.08 + duzgun * 0.3);
  }
  /** Yapışkanın sökülüşü: çektikçe gelen kısa hışırtılar. */
  /** Kuru çamur: çatlarken kısa ve tok, koparken çıtırtılı. */
  catir(koptu: boolean): void {
    this.patlat(520 + Math.random() * 160, 0.9, 0.42, 0.06);
    this.ton(150 + Math.random() * 30, 0.26, 0.002, 0.08, 'triangle', 0, 84);
    if (koptu) for (let i = 0; i < 4; i++) this.patlat(900 + Math.random() * 1700, 1.8, 0.16, 0.05 + i * 0.03);
  }
  sok(hiz: number): void { this.patlat(1500 + hiz * 1900 + Math.random() * 500, 1.1, 0.07 + hiz * 0.13, 0.035); }
  koptu(): void { this.patlat(2600, 1, 0.3, 0.07); this.ton(420, 0.12, 0.002, 0.08, 'triangle', 0, 760); }
  hisirti(): void { this.patlat(900, 0.7, 0.12, 0.22); }

  /** Vida dişi: sıkıştıkça kalınlaşan tık. */
  dis(sikilik: number): void { this.patlat(3400 - sikilik * 1700, 5, 0.22, 0.018); this.ton(520 - sikilik * 230, 0.06, 0.001, 0.03, 'square'); }
  vidaOturdu(): void { this.patlat(1300, 3, 0.4, 0.05); this.ton(210, 0.3, 0.002, 0.12, 'triangle', 0, 150); }
  tuttu(): void { this.patlat(2100, 2, 0.16, 0.03); this.ton(330, 0.08, 0.002, 0.06, 'triangle', 0, 420); }
  oturdu(): void {
    this.patlat(1500, 2, 0.45, 0.045);
    this.ton(150, 0.42, 0.002, 0.16, 'sine', 0, 92);
    this.ton(880, 0.07, 0.002, 0.22, 'sine', 0.03);
  }

  /** Eşyanın kendi sesi: tamiri bitince bir kez konuşur. */
  imza(i: Esya['imza']): void {
    const can = (f: number, v: number, s: number, g = 0) => [[1, 1], [2.02, 0.5], [2.99, 0.4], [4.2, 0.2]].forEach(([k, w]) => this.ton(f * k, v * w, 0.002, s / k ** 0.5, 'sine', g));
    const tik = (g: number, f = 2600, v = 0.24) => this.patlat(f, 6, v, 0.02, g);
    switch (i) {
      case 'tok': this.patlat(500, 1, 0.4, 0.09); this.ton(140, 0.35, 0.002, 0.2, 'sine', 0, 95); this.patlat(900, 1.4, 0.2, 0.06, 0.16); break;
      case 'zil': can(1760, 0.14, 0.9); can(1760, 0.14, 1.3, 0.2); break;
      case 'telefon': for (let r = 0; r < 2; r++) for (let n = 0; n < 12; n++) can(n % 2 ? 1320 : 1100, 0.05, 0.12, r * 0.85 + n * 0.045); break;
      case 'radyo': this.patlat(1800, 0.5, 0.12, 0.4); [659, 784, 880, 784, 988].forEach((f, n) => this.ton(f, 0.07, 0.01, 0.22, 'square', 0.35 + n * 0.17, f, this.kisik())); break;
      case 'tiktak': for (let n = 0; n < 6; n++) tik(n * 0.27, n % 2 ? 1900 : 2700); break;
      case 'daktilo': [0, 0.11, 0.2, 0.34, 0.43, 0.52, 0.68].forEach((g) => { this.patlat(2300 + Math.random() * 900, 2, 0.32, 0.025, g); this.ton(240, 0.1, 0.001, 0.04, 'triangle', g); }); can(2100, 0.12, 0.9, 0.9); break;
      case 'deklansor': tik(0, 3400, 0.35); this.patlat(1500, 1.5, 0.25, 0.05, 0.07); for (let n = 0; n < 9; n++) tik(0.35 + n * 0.035, 3000, 0.09); break;
      case 'cark': for (let n = 0; n < 16; n++) this.patlat(1400 + (n % 4) * 260, 2.4, 0.18, 0.035, n * 0.062); break;
      case 'gong': can(523, 0.24, 2.2); this.patlat(2600, 2, 0.2, 0.02); break;
      case 'duduk': [0, 0.42].forEach((g, n) => [587, 698, 880].forEach((f) => this.ton(f, 0.07, 0.04, n ? 0.9 : 0.25, 'triangle', g, f * 0.985))); this.patlat(3200, 0.6, 0.12, 1.2, 0.4); break;
      case 'buhar': this.patlat(4200, 0.5, 0.26, 0.8, 0, 'highpass'); break;
      case 'plak': for (let n = 0; n < 14; n++) this.patlat(5200, 3, 0.05 + Math.random() * 0.07, 0.008, Math.random() * 1.4); [392, 494, 587, 659, 587].forEach((f, n) => this.ton(f, 0.08, 0.02, 0.32, 'triangle', 0.25 + n * 0.21, f * 1.004, this.kisik())); break;
      case 'dalga': this.patlat(520, 0.4, 0.4, 1.3, 0, 'lowpass'); can(740, 0.1, 1.6, 0.35); break;
      case 'kasa': this.patlat(1100, 1.4, 0.35, 0.09); can(1976, 0.15, 1.2, 0.12); this.patlat(420, 1, 0.3, 0.14, 0.2); break;
      case 'motor': for (let n = 0; n < 3; n++) this.ton(70 + n * 38, 0.13, 0.12, 0.55, 'sawtooth', n * 0.13, 130 + n * 60, this.kisik()); break;
      case 'kaynar': for (let n = 0; n < 22; n++) this.balonG(260 + Math.random() * 520, 0.06, Math.random() * 1.1); this.patlat(3800, 0.6, 0.08, 0.7, 0.5, 'highpass'); break;
    }
  }
  private balonG(f: number, v: number, g: number): void { this.ton(f, v, 0.004, 0.06, 'sine', g, f * 1.8); }
  /** Küçük hoparlörden gelir gibi boğuk çıkış. */
  private kisikD: BiquadFilterNode | null = null;
  private kisik(): AudioNode | undefined {
    if (!this.c) return undefined;
    if (!this.kisikD) {
      this.kisikD = this.c.createBiquadFilter();
      this.kisikD.type = 'bandpass'; this.kisikD.frequency.value = 1300; this.kisikD.Q.value = 0.8;
      this.kisikD.connect(this.efekt);
    }
    return this.kisikD;
  }

  zil(): void {
    for (const [k, v] of [[1, 0.16], [2.01, 0.09], [2.98, 0.07], [4.17, 0.035], [5.43, 0.02]] as const) this.ton(1480 * k, v, 0.002, 1.5 / k ** 0.5);
    this.patlat(5000, 2, 0.2, 0.015);
  }

  /** İşlem bitti: kısa, tahta tınılı iki nota. */
  bitti(adim: number): void {
    const n = [392, 440, 523.25, 587.33][adim % 4];
    [n, n * 1.5].forEach((f, i) => {
      this.ton(f, 0.16, 0.003, 0.55, 'sine', i * 0.11);
      this.ton(f * 3.98, 0.03, 0.001, 0.1, 'sine', i * 0.11);
    });
  }

  tamam(): void {
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      this.ton(f, 0.13, 0.003, 1.1, 'sine', i * 0.1);
      this.ton(f * 2, 0.03, 0.003, 0.7, 'triangle', i * 0.1);
    });
  }

  /** Emular göğüslerinden davul gibi ses çıkarır. */
  emu(perde = 1): void {
    for (let i = 0; i < 4; i++) {
      const f = (92 + Math.random() * 28) * perde;
      this.ton(f, 0.34, 0.012, 0.13, 'sine', i * 0.16 + Math.random() * 0.03, f * 0.8);
      this.ton(f * 2.5, 0.05, 0.01, 0.08, 'triangle', i * 0.16, f * 2);
    }
  }

  /** Çok hafif, seyrek mızrap: aynı kalıp hiç üst üste gelmez. */
  private cal(): void {
    const c = this.c!;
    if (c.state !== 'running' || !this.ayar.muzik) { this.sonraki = c.currentTime + 0.5; return; }
    const dizi = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15], kok = [0, 0, 5, 3, -2, 0, 5, 7];
    while (this.sonraki < c.currentTime + 0.6) {
      const v = this.olcu % 8, bar = Math.floor(this.olcu / 8) % kok.length;
      const gec = this.sonraki - c.currentTime;
      if (v === 0) this.mizrap(110 * 2 ** (kok[bar] / 12), 0.5, gec, 2.6);
      if (v === 4 && Math.random() < 0.5) this.mizrap(165 * 2 ** (kok[bar] / 12), 0.25, gec, 1.8);
      if (Math.random() < [0.55, 0.12, 0.4, 0.3, 0.45, 0.12, 0.42, 0.2][v]) {
        const m = dizi[Math.floor(Math.random() * dizi.length)];
        this.mizrap(220 * 2 ** (m / 12), 0.3 + Math.random() * 0.16, gec + Math.random() * 0.02, 1.5);
      }
      this.olcu++;
      this.sonraki += 0.36;
    }
  }

  private mizrap(f: number, v: number, gecik: number, s: number): void {
    this.ton(f, v, 0.004, s, 'triangle', gecik, f, this.muzikG);
    this.ton(f * 2.003, v * 0.35, 0.003, s * 0.5, 'sine', gecik, f * 2.003, this.muzikG);
    this.ton(f * 4.01, v * 0.1, 0.002, 0.09, 'sine', gecik, f * 4.01, this.muzikG);
  }

  kapat(): void { clearInterval(this.zamanlayici); void this.c?.close(); this.c = null; }
}
