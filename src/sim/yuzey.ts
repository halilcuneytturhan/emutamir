/**
 * Eşya yüzeyi: parametrik yamalar tek bir atlasa dizilir, atlasın her pikselinin
 * eşya üzerindeki 3B yeri hesaplanır. Fırça UV'de değil 3B uzaklıkta çalıştığı için
 * yama kenarlarında ve silindir dikişlerinde kesilmez.
 */
export type V3 = [number, number, number];

export interface Malzeme {
  /** Doğrusal (linear) renk. */
  renk: V3;
  metal: number;
  /** Parlatılmış ve donuk pürüz. */
  parlak: number;
  donuk: number;
  /** Üstündeki kabuk: bakır yeşili, demir pası ya da kir. */
  kir: 'bakir' | 'demir' | 'toz';
  /** Boya adımında boyanacak yüzey; `renk` boyanın rengidir. */
  boya?: boolean;
}

/** Yüzeye basılan çizim (kadran, etiket); `uv` yamayı düz resme eşler. */
export interface Resim {
  ciz: (c: CanvasRenderingContext2D, boy: number) => void;
  uv: (u: number, v: number) => [number, number];
}

export interface Yama {
  ad: string;
  /** u,v ∈ [0,1] → konum. `kaba` ise dövme izi gibi ince ayrıntılar atlanır. */
  fn: (u: number, v: number, o: V3, kaba: boolean) => void;
  sarU: boolean;
  segU: number;
  segV: number;
  malzeme: Malzeme;
  /** Yüzde hesabındaki ağırlık; 0 ise oyuncudan beklenmez. */
  agirlik?: (u: number, v: number) => number;
  yogunluk?: number;
  /** Normal ters bakıyorsa. */
  ters?: boolean;
  /** Bu yama ancak bu yönden bakınca görünür (kabın içi gibi). */
  aciklik?: { eksen: V3; esik: number };
  resim?: Resim;
  /** 0 gövde; 1 ve üstü sonradan takılan parça. */
  parca?: number;
}

export interface Dikdortgen { x: number; y: number; w: number; h: number }

const KENAR = 4;
const KUTU = 0.12;

/** Yamanın yüzey normali. Kutuplarda bozulmasın diye v hafif içeriden örneklenir. */
export function yamaNormali(y: Yama, u: number, v: number, o: V3, kaba: boolean): number {
  const e = 0.0016;
  const vv = Math.min(1 - 2 * e, Math.max(2 * e, v));
  const uu = y.sarU ? u : Math.min(1 - e, Math.max(e, u));
  const a: V3 = [0, 0, 0], b: V3 = [0, 0, 0], c: V3 = [0, 0, 0], d: V3 = [0, 0, 0];
  y.fn(uu - e, vv, a, kaba);
  y.fn(uu + e, vv, b, kaba);
  y.fn(uu, vv - e, c, kaba);
  y.fn(uu, vv + e, d, kaba);
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz) || 1;
  const s = (y.ters ? -1 : 1) / l;
  o[0] = nx * s;
  o[1] = ny * s;
  o[2] = nz * s;
  return l / (4 * e * e);
}

function olcu(y: Yama): [number, number] {
  const p: V3 = [0, 0, 0], q: V3 = [0, 0, 0];
  const N = 24;
  let enU = 0, enV = 0;
  for (let j = 0; j <= N; j++) {
    let t = 0;
    for (let i = 0; i <= N; i++) {
      y.fn(i / N, j / N, q, true);
      if (i) t += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      p[0] = q[0]; p[1] = q[1]; p[2] = q[2];
    }
    enU = Math.max(enU, t);
  }
  for (let i = 0; i < 6; i++) {
    let t = 0;
    for (let j = 0; j <= N; j++) {
      y.fn(i / 6, j / N, q, true);
      if (j) t += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      p[0] = q[0]; p[1] = q[1]; p[2] = q[2];
    }
    enV = Math.max(enV, t);
  }
  return [enU, enV];
}

/** Raf raf yerleştirme; sığmazsa null. İç alanları döndürür (kenar payı hariç). */
function yerlestir(boy: [number, number][], d: number, N: number): Dikdortgen[] | null {
  const sira = boy.map((_, i) => i).sort((a, b) => boy[b][1] - boy[a][1]);
  const r: Dikdortgen[] = [];
  let x = 0, y = 0, sat = 0;
  for (const i of sira) {
    const w = Math.max(6, Math.ceil(boy[i][0] * d)), h = Math.max(6, Math.ceil(boy[i][1] * d));
    const W = w + KENAR * 2, H = h + KENAR * 2;
    if (W > N) return null;
    if (x + W > N) { x = 0; y += sat; sat = 0; }
    if (y + H > N) return null;
    r[i] = { x: x + KENAR, y: y + KENAR, w, h };
    x += W;
    sat = Math.max(sat, H);
  }
  return r;
}

export class Yuzey {
  readonly N: number;
  readonly yamalar: Yama[];
  readonly alanlar: Dikdortgen[];
  /** Dolu piksel sayısı ve piksel başına veriler. */
  readonly n: number;
  readonly piksel: Uint32Array;
  readonly yer: Float32Array;
  readonly yon: Float32Array;
  readonly agirlik: Float32Array;
  readonly yamaNo: Uint8Array;
  readonly pikseldenSira: Int32Array;
  readonly min: V3 = [Infinity, Infinity, Infinity];
  readonly max: V3 = [-Infinity, -Infinity, -Infinity];
  private readonly boy: V3 = [1, 1, 1];
  private readonly bas: Uint32Array;
  private readonly ic: Uint32Array;

  constructor(yamalar: Yama[], N = 512) {
    this.N = N;
    this.yamalar = yamalar;
    const boylar = yamalar.map((y) => {
      const [a, b] = olcu(y);
      const k = y.yogunluk ?? 1;
      return [a * k, b * k] as [number, number];
    });
    let alt = 1, ust = 2000, en: Dikdortgen[] | null = null;
    for (let i = 0; i < 24; i++) {
      const d = (alt + ust) / 2;
      const r = yerlestir(boylar, d, N);
      if (r) { en = r; alt = d; } else ust = d;
    }
    if (!en) throw new Error('Atlas yerleşmedi');
    this.alanlar = en;

    let n = 0;
    for (const a of en) n += (a.w + KENAR * 2) * (a.h + KENAR * 2);
    this.n = n;
    this.piksel = new Uint32Array(n);
    this.yer = new Float32Array(n * 3);
    this.yon = new Float32Array(n * 3);
    this.agirlik = new Float32Array(n);
    this.yamaNo = new Uint8Array(n);
    this.pikseldenSira = new Int32Array(N * N).fill(-1);

    const p: V3 = [0, 0, 0], q: V3 = [0, 0, 0];
    let k = 0;
    let toplam = 0;
    yamalar.forEach((y, yi) => {
      const a = en![yi];
      for (let j = -KENAR; j < a.h + KENAR; j++) {
        for (let i = -KENAR; i < a.w + KENAR; i++) {
          let u = (i + 0.5) / a.w, v = (j + 0.5) / a.h;
          const icerde = u > 0 && u < 1 && v > 0 && v < 1;
          u = y.sarU ? u - Math.floor(u) : Math.min(1, Math.max(0, u));
          v = Math.min(1, Math.max(0, v));
          y.fn(u, v, p, true);
          const alan = yamaNormali(y, u, v, q, true) / (a.w * a.h);
          const px = (a.y + j) * N + a.x + i;
          this.piksel[k] = px;
          this.pikseldenSira[px] = k;
          this.yamaNo[k] = yi;
          this.yer.set(p, k * 3);
          this.yon.set(q, k * 3);
          const w = icerde && !y.parca ? alan * (y.agirlik ? y.agirlik(u, v) : 1) : 0;
          this.agirlik[k] = w;
          for (let e = 0; e < 3; e++) {
            this.min[e] = Math.min(this.min[e], p[e]);
            this.max[e] = Math.max(this.max[e], p[e]);
          }
          k++;
        }
      }
    });
    toplam = this.gorunurluk();
    for (let i = 0; i < n; i++) this.agirlik[i] /= toplam;

    // Uzamsal kutular: fırça yalnız yakınındaki piksellere bakar.
    for (let e = 0; e < 3; e++) this.boy[e] = Math.floor((this.max[e] - this.min[e]) / KUTU) + 1;
    const say = new Uint32Array(this.boy[0] * this.boy[1] * this.boy[2] + 1);
    const kut = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      kut[i] = this.kutu(this.yer[i * 3], this.yer[i * 3 + 1], this.yer[i * 3 + 2]);
      say[kut[i] + 1]++;
    }
    for (let i = 1; i < say.length; i++) say[i] += say[i - 1];
    this.bas = say;
    const imlec = say.slice();
    this.ic = new Uint32Array(n);
    for (let i = 0; i < n; i++) this.ic[imlec[kut[i]]++] = i;
  }

  /**
   * İç içe geçmiş parçalarda örtülü kalan yerler oyuncudan beklenmez. Pikseller nokta bulutu
   * gibi çevreden bakılan derinlik tamponlarına dökülür; hiçbir yönden görünmeyenin ağırlığı sıfırlanır.
   */
  private gorunurluk(): number {
    const { n, yer, yon, agirlik } = this, B = 110, say = new Uint8Array(n), d = new Float32Array(B * B), hu = new Int32Array(n), z = new Float32Array(n);
    const m = [0, 1, 2].map((e) => (this.min[e] + this.max[e]) / 2);
    const R = Math.hypot(...m.map((x, e) => this.max[e] - x)) || 1, k = (B - 2) / 2 / R, eps = 0.045;
    for (const p of [-0.55, 0.1, 0.6, 1.15]) for (let a = 0; a < 10; a++) {
      const f = ((a + (p > 0.3 ? 0.5 : 0)) / 10) * Math.PI * 2, cp = Math.cos(p), sp = Math.sin(p), cf = Math.cos(f), sf = Math.sin(f);
      const g = [sf * cp, sp, cf * cp], s = [cf, 0, -sf], u = [-sf * sp, cp, -cf * sp];
      d.fill(-1e9);
      for (let i = 0; i < n; i++) {
        const j = i * 3, x = yer[j] - m[0], y = yer[j + 1] - m[1], w = yer[j + 2] - m[2];
        const h = ((x * u[0] + y * u[1] + w * u[2]) * k + B / 2 | 0) * B + ((x * s[0] + w * s[2]) * k + B / 2 | 0);
        hu[i] = h;
        z[i] = x * g[0] + y * g[1] + w * g[2];
        if (z[i] > d[h]) d[h] = z[i];
      }
      for (let i = 0; i < n; i++) {
        const j = i * 3;
        if (agirlik[i] && z[i] > d[hu[i]] - eps && yon[j] * g[0] + yon[j + 1] * g[1] + yon[j + 2] * g[2] > 0.2) say[i]++;
      }
    }
    let t = 0;
    for (let i = 0; i < n; i++) {
      // Alttan görünen yerler de az sayılır; kimse eşyayı ters çevirmek zorunda kalmasın.
      agirlik[i] *= Math.min(1, say[i] / 3) * (yon[i * 3 + 1] < -0.8 ? 0.25 : 1);
      t += agirlik[i];
    }
    return t;
  }

  private kutu(x: number, y: number, z: number): number {
    // Konumlar 32 bite yuvarlanır; sınırdaki piksel eksi kutuya düşmesin.
    const k = (t: number, e: number) => Math.min(this.boy[e] - 1, Math.max(0, Math.floor((t - this.min[e]) / KUTU)));
    const a = k(x, 0), b = k(y, 1), c = k(z, 2);
    return (c * this.boy[1] + b) * this.boy[0] + a;
  }

  /** r yarıçapındaki, normali terse bakmayan pikselleri gezer. d2 = uzaklığın karesi. */
  yakin(p: V3, n: V3 | null, r: number, is: (i: number, d2: number) => void): void {
    const a: number[] = [], b: number[] = [];
    for (let e = 0; e < 3; e++) {
      a[e] = Math.max(0, Math.floor((p[e] - r - this.min[e]) / KUTU));
      b[e] = Math.min(this.boy[e] - 1, Math.floor((p[e] + r - this.min[e]) / KUTU));
    }
    const r2 = r * r, Y = this.yer, M = this.yon;
    for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) {
      const satir = (z * this.boy[1] + y) * this.boy[0];
      for (let s = this.bas[satir + a[0]], son = this.bas[satir + b[0] + 1]; s < son; s++) {
        const i = this.ic[s], j = i * 3;
        const dx = Y[j] - p[0], dy = Y[j + 1] - p[1], dz = Y[j + 2] - p[2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > r2) continue;
        if (n && M[j] * n[0] + M[j + 1] * n[1] + M[j + 2] * n[2] < -0.1) continue;
        is(i, d2);
      }
    }
  }

  /** p noktasına en yakın piksel (arama yarıçapı içinde), yoksa -1. */
  enYakin(p: V3, n: V3 | null, r = 0.08): number {
    let en = -1, m = Infinity;
    this.yakin(p, n, r, (i, d2) => { if (d2 < m) { m = d2; en = i; } });
    return en;
  }

  uv(yama: number, u: number, v: number): [number, number] {
    const a = this.alanlar[yama];
    return [(a.x + u * a.w) / this.N, (a.y + v * a.h) / this.N];
  }
}
