/**
 * Eşyanın üstündeki kir. Maske RGBA: R pas, G köpük, B leke, A parlaklık.
 * Boya adımında G boyayı, A ıslaklığı taşır.
 * Yüzde, değişen piksellerin ağırlığıyla artımlı tutulur; GPU'dan geri okuma yoktur.
 */
import { katmanli, gurultu, rastgele } from './rastgele';
import { fircali, type FircaIslem, type Islem } from './islem';
import type { V3, Yuzey } from './yuzey';

/** İşlem bu orana gelince kalan kısım kendiliğinden biter. */
export const BITIS = 0.96;
/** Bu orandan sonra kalan lekeler hafifçe parlar. */
export const IPUCU = 0.85;
/** Bir pikselin tamam sayıldığı değer; fırça kenarındaki yarım izler yüzünden 1 değil. */
const YETER = 0.6;
const KUCUK = 128;
const SIRALI: Islem[] = ['kazima', 'kopuk', 'yikama', 'boya', 'parlatma'];

export interface Kopan { yer: V3; yon: V3; boy: number; ton: number; tur: 'bakir' | 'demir' | 'toz' }

export class Kir {
  readonly maske: Uint8Array;
  /** Sabit desen: R geniş, G ince gürültü, B hücre çatlağı, A yeşil pas / is lekesi. */
  readonly desen: Uint8Array;
  readonly hucre: Int32Array;
  readonly hucreSayisi: number;
  readonly hucreYer: Float32Array;
  readonly hucreYon: Float32Array;
  private readonly hucreAgirlik: Float32Array;
  private readonly hucreBoy: Float32Array;
  private readonly sertlik: Float32Array;
  private readonly hucreBas: Uint32Array;
  private readonly hucreIc: Uint32Array;
  private readonly can: Float32Array;
  private readonly deger: Float32Array;
  private kalanSira: number[] = [];
  /** Oyuncudan beklenmeyen (ağırlıksız) hücre ve pikseller; ilerlemeyle birlikte temizlenir. */
  private readonly gizliHucre: number[] = [];
  private readonly gizliPiksel: number[] = [];
  private gizliOran = 0;
  islem: FircaIslem = 'kazima';
  /** Köpüksüz yıkanan eşyada su doğrudan isi söker. */
  kopuklu = true;
  /** Etkin işlemin piksel ağırlıkları: boyada yalnız boyanan yüzeyler sayılır. */
  private agirlik: Float32Array;
  private readonly boyaAgirlik: Float32Array;
  private islak: number[] = [];
  private kuruT = 0;
  private esik = BITIS;
  private yapilan = 0;
  tamamlaniyor = false;
  bitti = false;
  /** Yeniden yüklenmesi gereken satırlar. */
  kirliMin = 0;
  kirliMax = 0;
  surum = 0;

  constructor(readonly yuzey: Yuzey, readonly tohum: number) {
    const { n, N, yer, yon, agirlik } = yuzey;
    this.agirlik = agirlik;
    this.boyaAgirlik = new Float32Array(n);
    let boyaT = 0;
    for (let i = 0; i < n; i++) if (yuzey.yamalar[yuzey.yamaNo[i]].malzeme.boya) { this.boyaAgirlik[i] = agirlik[i]; boyaT += agirlik[i]; }
    if (boyaT > 0) for (let i = 0; i < n; i++) this.boyaAgirlik[i] /= boyaT;
    const r = rastgele(tohum);
    this.maske = new Uint8Array(N * N * 4);
    this.desen = new Uint8Array(N * N * 4);
    this.deger = new Float32Array(n);
    this.hucre = new Int32Array(n);

    // Pas pulları: birbirine çok yaklaşmayan rastgele tohumlar, en yakın tohuma göre bölünür.
    const G = 0.17, tablo = new Map<number, number[]>();
    const anahtar = (x: number, y: number, z: number) =>
      (Math.floor(x / G) + 512) * 1048576 + (Math.floor(y / G) + 512) * 1024 + Math.floor(z / G) + 512;
    const tyer: number[] = [], tyon: number[] = [], tbuyuk: number[] = [];
    const cevre = (x: number, y: number, z: number, is: (s: number) => void) => {
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
        const l = tablo.get(anahtar(x + a * G, y + b * G, z + c * G));
        if (l) for (const s of l) is(s);
      }
    };
    for (let d = 0; d < 26000; d++) {
      const i = Math.floor(r() * n) * 3;
      const x = yer[i], y = yer[i + 1], z = yer[i + 2];
      const ara = 0.062 + 0.06 * gurultu(x * 2.4 + 40, y * 2.4, z * 2.4);
      let uygun = true;
      cevre(x, y, z, (s) => {
        const k = s * 3;
        if (Math.hypot(tyer[k] - x, tyer[k + 1] - y, tyer[k + 2] - z) < ara &&
          tyon[k] * yon[i] + tyon[k + 1] * yon[i + 1] + tyon[k + 2] * yon[i + 2] > 0) uygun = false;
      });
      if (!uygun) continue;
      const s = tbuyuk.length, a = anahtar(x, y, z);
      tyer.push(x, y, z);
      tyon.push(yon[i], yon[i + 1], yon[i + 2]);
      tbuyuk.push(r() * 0.03);
      const l = tablo.get(a);
      if (l) l.push(s); else tablo.set(a, [s]);
    }
    const H = tbuyuk.length;
    this.hucreSayisi = H;
    this.hucreYer = Float32Array.from(tyer);
    this.hucreYon = Float32Array.from(tyon);
    this.hucreAgirlik = new Float32Array(H);
    this.hucreBoy = new Float32Array(H);
    this.can = new Float32Array(H).fill(1);
    this.sertlik = Float32Array.from({ length: H }, () => 0.65 + r() * 0.95);
    const say = new Uint32Array(H + 1);
    const kay = r() * 50;
    for (let i = 0; i < n; i++) {
      const j = i * 3, x = yer[j], y = yer[j + 1], z = yer[j + 2];
      // Yeri biraz eğip bükünce pul kenarları düz çizgi olmaz.
      const wx = x + (gurultu(x * 17 + kay, y * 17, z * 17) - 0.5) * 0.05;
      const wy = y + (gurultu(x * 17, y * 17 + kay, z * 17 + 9) - 0.5) * 0.05;
      const wz = z + (gurultu(x * 17 + 31, y * 17, z * 17 + kay) - 0.5) * 0.05;
      let d1 = 9, d2 = 9, en = 0;
      cevre(x, y, z, (s) => {
        const k = s * 3;
        if (tyon[k] * yon[j] + tyon[k + 1] * yon[j + 1] + tyon[k + 2] * yon[j + 2] < -0.1) return;
        const d = Math.hypot(tyer[k] - wx, tyer[k + 1] - wy, tyer[k + 2] - wz) - tbuyuk[s];
        if (d < d1) { d2 = d1; d1 = d; en = s; } else if (d < d2) d2 = d;
      });
      this.hucre[i] = en;
      say[en + 1]++;
      this.hucreAgirlik[en] += agirlik[i];
      const genis = katmanli(x * 2.2 + kay, y * 2.2, z * 2.2, 3);
      const ince = katmanli(x * 11, y * 11 + kay, z * 11, 3);
      // Yeşil pas çukurlarda ve aşağıda birikir.
      const yesil = katmanli(x * 1.7 + 80, y * 1.7 + kay, z * 1.7, 4) * 0.85 + (ince - 0.5) * 0.35 + 0.08;
      const p = yuzey.piksel[i] * 4;
      this.desen[p] = bayt((genis - 0.5) * 1.5 + 0.5);
      this.desen[p + 1] = bayt((ince - 0.5) * 1.5 + 0.5);
      this.desen[p + 2] = bayt((d2 - d1) / 0.045);
      this.desen[p + 3] = bayt((yesil - 0.5) * 1.6 + 0.5);
    }
    for (let i = 0; i < H; i++) {
      this.hucreBoy[i] = Math.sqrt(say[i + 1]);
      say[i + 1] += say[i];
    }
    this.hucreBas = say;
    this.hucreIc = new Uint32Array(n);
    const im = say.slice();
    for (let i = 0; i < n; i++) this.hucreIc[im[this.hucre[i]]++] = i;
    for (let h = 0; h < H; h++) if (this.hucreAgirlik[h] < 1e-7) this.gizliHucre.push(h);
    // Kenar payı pikselleri de ağırlıksızdır ama fırçayla boyanır; yalnız geniş iç alanlar alınır.
    for (let i = 0; i < n; i++) if (this.hucreAgirlik[this.hucre[i]] < 1e-7 && !yuzey.yamalar[yuzey.yamaNo[i]].parca) this.gizliPiksel.push(i);
    this.baslat('kazima');
  }

  /** İşlemi tek başına kurar; öncekiler bitmiş sayılır. */
  baslat(islem: FircaIslem): void { this.adimKur(SIRALI, SIRALI.indexOf(islem)); }

  /** Eşyanın işlem listesinde `adim`ıncı işin başındaki görüntüyü kurar. */
  adimKur(l: Islem[], adim: number): void {
    this.esik = BITIS;
    const i = l[adim], kalan = (x: Islem) => l.indexOf(x) >= adim;
    if (i && fircali(i)) this.islem = i;
    this.kopuklu = l.includes('kopuk');
    this.agirlik = i === 'boya' ? this.boyaAgirlik : this.yuzey.agirlik;
    this.yapilan = this.gizliOran = 0;
    this.bitti = this.tamamlaniyor = false;
    this.islak = [];
    this.deger.fill(0);
    this.can.fill(1);
    const { n, piksel, yamaNo, yamalar } = this.yuzey, m = this.maske;
    const c = [kalan('kazima') ? 255 : 0, i === 'yikama' && this.kopuklu ? 255 : 0, kalan('yikama') ? 255 : 0, i === 'boya' || kalan('parlatma') ? 0 : 255];
    // Eksik parça sandıkta sarılı durmuştur: temizdir.
    const temiz = [0, 0, 0, 255];
    for (let k = 0; k < n; k++) m.set(yamalar[yamaNo[k]].parca ? temiz : c, piksel[k] * 4);
    this.hepsiKirli();
  }

  /** Her şeyi bitmiş hale getirir. */
  parlat(): void {
    this.adimKur(SIRALI, SIRALI.length);
    this.islem = 'parlatma';
    this.deger.fill(1);
    this.yapilan = 1;
    this.bitti = true;
  }

  get oran(): number {
    return this.bitti ? 1 : Math.min(1, Math.max(0, this.yapilan));
  }

  private hepsiKirli(): void {
    this.kirliMin = 0;
    this.kirliMax = this.yuzey.N - 1;
    this.surum++;
  }

  private isaretle(px: number): void {
    const s = (px / this.yuzey.N) | 0;
    if (s < this.kirliMin) this.kirliMin = s;
    if (s > this.kirliMax) this.kirliMax = s;
  }

  temizlendi(): void {
    this.kirliMin = Infinity;
    this.kirliMax = -1;
  }

  private koy(i: number, yeni: number): void {
    const eski = this.deger[i];
    if (yeni > 1) yeni = 1;
    if (yeni <= eski) return;
    if (this.disinda(i)) return;
    this.deger[i] = yeni;
    this.yapilan += this.agirlik[i] * (Math.min(1, yeni / YETER) - Math.min(1, eski / YETER));
    const px = this.yuzey.piksel[i], p = px * 4, b = (yeni * 255) | 0;
    if (this.islem === 'kopuk') this.maske[p + 1] = b;
    else if (this.islem === 'parlatma') this.maske[p + 3] = b;
    else if (this.islem === 'boya') {
      this.maske[p + 1] = b;
      if (this.maske[p + 3] === 0) this.islak.push(p);
      this.maske[p + 3] = 255;
    } else if (this.islem === 'yikama') {
      if (this.kopuklu) this.maske[p + 1] = 255 - Math.min(255, b * 1.25);
      this.maske[p + 2] = 255 - b;
    }
    this.isaretle(px);
  }

  /** Taze boya birkaç saniyede kurur ve matlaşır. */
  kurut(dt: number): void {
    if (this.islem !== 'boya' || !this.islak.length) return;
    // Her karede bütün maskeyi yollamamak için birkaç karede bir işler.
    this.kuruT += dt;
    if (this.kuruT < 0.06) return;
    const d = Math.max(1, Math.round(this.kuruT * 110)), m = this.maske;
    this.kuruT = 0;
    this.islak = this.islak.filter((p) => {
      m[p + 3] = Math.max(0, m[p + 3] - d);
      return m[p + 3] > 0;
    });
    this.hepsiKirli();
  }

  private hucreYaz(h: number): void {
    const c = this.can[h];
    // Zayıflayan pulun değeri düşer, gölgelendirici onu solgun ve çatlak gösterir.
    const b = c <= 0 ? 0 : Math.round(140 + 115 * c);
    for (let s = this.hucreBas[h]; s < this.hucreBas[h + 1]; s++) {
      if (this.parcaMi(this.hucreIc[s])) continue;
      const px = this.yuzey.piksel[this.hucreIc[s]];
      this.maske[px * 4] = b;
      this.isaretle(px);
    }
  }

  /** Bu işlemin hiç dokunmadığı piksel: takılacak parça ya da boyanmayan yüzey. */
  private disinda(i: number): boolean {
    const y = this.yuzey.yamalar[this.yuzey.yamaNo[i]];
    return !!y.parca || (this.islem === 'boya' && !y.malzeme.boya);
  }

  private parcaMi(sira: number): boolean { return !!this.yuzey.yamalar[this.yuzey.yamaNo[sira]].parca; }
  /** Bütünüyle takılacak parçanın üstünde kalan pul: ortada olmadığı için kopmaz. */
  private parcaHucre(h: number): boolean {
    for (let s = this.hucreBas[h]; s < this.hucreBas[h + 1]; s++) if (!this.parcaMi(this.hucreIc[s])) return false;
    return true;
  }

  private hucreVur(h: number, vurus: number, kopan?: (k: Kopan) => void): boolean {
    const eski = this.can[h];
    if (eski <= 0) return false;
    if (this.parcaHucre(h)) { this.can[h] = 0; return false; }
    const yeni = Math.max(0, eski - vurus);
    this.can[h] = yeni;
    const katki = (c: number) => (c <= 0 ? 1 : (1 - c) * 0.5);
    this.yapilan += this.hucreAgirlik[h] * (katki(yeni) - katki(eski));
    this.hucreYaz(h);
    if (yeni <= 0 && kopan) {
      const k = h * 3, i = this.hucreIc[this.hucreBas[h]];
      kopan({
        yer: [this.hucreYer[k], this.hucreYer[k + 1], this.hucreYer[k + 2]],
        yon: [this.hucreYon[k], this.hucreYon[k + 1], this.hucreYon[k + 2]],
        boy: this.hucreBoy[h],
        tur: this.yuzey.yamalar[this.yuzey.yamaNo[i ?? 0]].malzeme.kir,
        ton: i === undefined ? 0.5 : this.desen[this.yuzey.piksel[i] * 4 + 3] / 255,
      });
    }
    return true;
  }

  /**
   * Fırçayı bir noktaya basar. Dönen sayı fırça altındaki işin ne kadarının
   * gerçekten değiştiğidir (0: orası zaten temiz); ses ve titreşim bunu kullanır.
   */
  damga(p: V3, n: V3, r: number, guc: number, kopan?: (k: Kopan) => void): number {
    if (this.bitti || this.tamamlaniyor) return 0;
    let is = 0, tum = 0;
    if (this.islem === 'kazima') {
      const Y = this.hucreYer, M = this.hucreYon;
      for (let h = 0; h < this.hucreSayisi; h++) {
        const k = h * 3;
        const d = Math.hypot(Y[k] - p[0], Y[k + 1] - p[1], Y[k + 2] - p[2]);
        if (d > r || M[k] * n[0] + M[k + 1] * n[1] + M[k + 2] * n[2] < -0.1) continue;
        tum++;
        if (this.hucreVur(h, (guc * (1.15 - 0.75 * (d / r) ** 2)) / this.sertlik[h], kopan)) is++;
      }
    } else {
      this.yuzey.yakin(p, n, r, (i, d2) => {
        const f = 1 - d2 / (r * r);
        if (this.agirlik[i] === 0 && this.islem === 'boya') return;
        tum++;
        if (this.deger[i] < 0.98) is++;
        this.koy(i, this.deger[i] + guc * f * 1.4);
      });
    }
    this.gizliIlerlet();
    if (this.yapilan >= this.esik) this.tamamla();
    return tum ? is / tum : 0;
  }

  private gizliIlerlet(): void {
    const o = Math.min(1, this.yapilan / 0.8);
    if (o - this.gizliOran < 0.02) return;
    if (this.islem === 'kazima') {
      const l = this.gizliHucre;
      for (let i = Math.floor(this.gizliOran * l.length); i < Math.floor(o * l.length); i++) this.hucreVur(l[i], 9);
    } else for (const i of this.gizliPiksel) this.koy(i, o);
    this.gizliOran = o;
  }

  /**
   * Oyuncu sona geldi ama kalan yere parmağı ulaşmıyor olabilir (kolun altı, iki ayağın arası).
   * Çalıştıkça bitiş eşiği biraz iner; son leke kimseyi bekletmez.
   */
  sabret(): void { this.esik = Math.max(0.86, this.esik - 0.015); }

  /** Birkaç saniye çalışıldığı halde iş ilerlemedi: kalan yer örtülüdür, eşik daha hızlı iner. */
  bosEmek(): void { if (this.yapilan > 0.7) this.esik = Math.max(0.78, this.esik - 0.06); }

  private tamamla(): void {
    this.tamamlaniyor = true;
    this.kalanSira = [];
    if (this.islem === 'kazima') {
      for (let h = 0; h < this.hucreSayisi; h++) if (this.can[h] > 0) this.kalanSira.push(h);
      const r = rastgele(this.tohum + 7);
      for (let i = this.kalanSira.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [this.kalanSira[i], this.kalanSira[j]] = [this.kalanSira[j], this.kalanSira[i]];
      }
    }
  }

  /** %96'dan sonra kalanı ~0,7 saniyede bitirir. Bittiği karede true döner. */
  ilerlet(dt: number, kopan?: (k: Kopan) => void): boolean {
    if (!this.tamamlaniyor) return false;
    let bitti = true;
    if (this.islem === 'kazima') {
      const adet = Math.max(2, Math.ceil(this.hucreSayisi * 0.4 * dt));
      for (let i = 0; i < adet && this.kalanSira.length; i++) this.hucreVur(this.kalanSira.pop()!, 9, kopan);
      bitti = this.kalanSira.length === 0;
    } else {
      for (let i = 0; i < this.yuzey.n; i++) {
        if (this.deger[i] < 1 && !this.disinda(i)) {
          this.koy(i, this.deger[i] + dt * 1.6);
          if (this.deger[i] < 1) bitti = false;
        }
      }
    }
    if (bitti) {
      this.tamamlaniyor = false;
      this.bitti = true;
    }
    return bitti;
  }

  /** Verilen bakış yönünden (eşya uzayında, eşyadan göze) görünen toplam ve kalan iş. */
  gorunen(b: V3): { kalan: number; tum: number } {
    const { n, yon, yamaNo, yamalar } = this.yuzey, agirlik = this.agirlik;
    let kalan = 0, tum = 0;
    for (let i = 0; i < n; i += 23) {
      const w = agirlik[i];
      if (!w) continue;
      const j = i * 3, d = yon[j] * b[0] + yon[j + 1] * b[1] + yon[j + 2] * b[2];
      if (d < 0.25) continue;
      const a = yamalar[yamaNo[i]].aciklik;
      if (a && a.eksen[0] * b[0] + a.eksen[1] * b[1] + a.eksen[2] * b[2] < a.esik) continue;
      const g = w * d;
      tum += g;
      const y = this.islem === 'kazima' ? (this.can[this.hucre[i]] <= 0 ? 1 : 0) : Math.min(1, this.deger[i] / YETER);
      kalan += g * (1 - y);
    }
    return { kalan, tum };
  }

  /** İşlemin ortasını küçültülmüş maske olarak saklar. */
  sakla(): Uint8Array {
    if (this.islem === 'kazima') return Uint8Array.from(this.can, (c) => Math.ceil(c * 255));
    const o = new Uint8Array(KUCUK * KUCUK), k = this.yuzey.N / KUCUK;
    for (let y = 0; y < KUCUK; y++) for (let x = 0; x < KUCUK; x++) {
      let t = 0, a = 0;
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
        const s = this.yuzey.pikseldenSira[(y * k + j) * this.yuzey.N + x * k + i];
        if (s >= 0) { t += this.deger[s]; a++; }
      }
      o[y * KUCUK + x] = a ? Math.round((t / a) * 255) : 0;
    }
    return o;
  }

  /** `sakla` çıktısını geri yükler; veri bu eşyaya uymuyorsa işlem baştan başlar. */
  yukle(l: Islem[], adim: number, veri: Uint8Array): void {
    this.adimKur(l, adim);
    if (this.islem === 'kazima') {
      if (veri.length !== this.hucreSayisi) return;
      for (let h = 0; h < veri.length; h++) if (veri[h] < 255) this.hucreVur(h, 1 - veri[h] / 255);
    } else {
      if (veri.length !== KUCUK * KUCUK) return;
      const k = this.yuzey.N / KUCUK, { piksel, n, N } = this.yuzey;
      for (let i = 0; i < n; i++) {
        const x = piksel[i] % N, y = (piksel[i] / N) | 0;
        const fx = Math.min(KUCUK - 1.001, Math.max(0, (x + 0.5) / k - 0.5));
        const fy = Math.min(KUCUK - 1.001, Math.max(0, (y + 0.5) / k - 0.5));
        const X = fx | 0, Y = fy | 0, a = fx - X, b = fy - Y, s = Y * KUCUK + X;
        const d = (veri[s] * (1 - a) + veri[s + 1] * a) * (1 - b) + (veri[s + KUCUK] * (1 - a) + veri[s + KUCUK + 1] * a) * b;
        if (d > 0) this.koy(i, d / 255);
      }
    }
    this.gizliIlerlet();
    this.hepsiKirli();
    if (this.yapilan >= this.esik) this.tamamla();
  }
}

function bayt(x: number): number {
  return Math.max(0, Math.min(255, Math.round(x * 255)));
}
