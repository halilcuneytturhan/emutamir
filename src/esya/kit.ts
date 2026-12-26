/**
 * Eşya modelleme takımı. Her yapı taşı parametrik bir yama üretir; üçgen, atlas ve
 * fırça hesapları bunlardan türer. three içermez.
 * Eksenler: +Y yukarı, +Z oyuncuya doğru, +X sağa.
 */
import type { Islem } from '../sim/islem';
import type { Malzeme, Resim, V3, Yama } from '../sim/yuzey';
import { egri, yumusak } from './bicim';
import type { Cam, Esya, Parca, VidaYeri } from './esya';

const TAU = Math.PI * 2;
type P2 = [number, number];

/** sRGB onaltılık → doğrusal. */
export function rnk(h: number): V3 {
  const c = (x: number) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return [c((h >> 16) & 255), c((h >> 8) & 255), c(h & 255)];
}
const metal = (r: V3, parlak = 0.15, kir: Malzeme['kir'] = 'demir'): Malzeme => ({ renk: r, metal: 1, parlak, donuk: 0.5, kir });
const mat = (h: number, parlak: number, kir: Malzeme['kir'] = 'toz'): Malzeme => ({ renk: rnk(h), metal: 0, parlak, donuk: 0.78, kir });

export const M = {
  bakir: metal([0.92, 0.385, 0.215], 0.13, 'bakir'),
  pirinc: metal([0.88, 0.6, 0.21], 0.15, 'bakir'),
  kalay: metal([0.66, 0.63, 0.58], 0.24, 'bakir'),
  celik: metal([0.62, 0.63, 0.65], 0.17),
  krom: metal([0.78, 0.79, 0.8], 0.07),
  demir: metal([0.2, 0.19, 0.19], 0.34),
  gumus: metal([0.86, 0.83, 0.78], 0.1),
  ceviz: mat(0x7a4526, 0.3),
  mese: mat(0xb27a45, 0.34),
  koyuAhsap: mat(0x4c2a1a, 0.28),
  siyah: mat(0x231c1a, 0.2),
  bakalit: mat(0x3a1a12, 0.16),
  krem: mat(0xf6e6c8, 0.24),
  beyaz: mat(0xf7f0e4, 0.2),
  lastik: mat(0x2b2523, 0.6),
  kece: mat(0x7c2a20, 0.85),
  deri: mat(0x8a4f2b, 0.42),
  kirmizi: mat(0xb8301f, 0.22),
};

/** Boyanacak yüzey: boya adımına kadar solgun, soyulmuş astar görünür. */
export const boya = (h: number, parlak = 0.2, kir: Malzeme['kir'] = 'demir'): Malzeme => ({ renk: rnk(h), metal: 0, parlak, donuk: 0.62, kir, boya: true });
/** Fabrikadan renkli, boyanmayan yüzey. */
export const renkli = (h: number, parlak = 0.25, kir: Malzeme['kir'] = 'toz') => mat(h, parlak, kir);

export interface Ek {
  /** Yer, döndürme (XYZ, radyan) ve ölçek. */
  y?: V3;
  d?: V3;
  o?: number | V3;
  agirlik?: number;
  yogunluk?: number;
  resim?: Resim['ciz'];
  /** Resim yüzeyin çevresine sarılır (desen); yoksa tepeden bakan düz çizimdir. */
  sar?: boolean;
  seg?: [number, number];
  /** Yalnız bu yönden bakınca görünür. */
  acik?: { eksen: V3; esik: number };
}

/** Kesik çizgiyi köşeleri r kadar yuvarlatılmış sık noktalara çevirir. */
function yuvarla(p: P2[], r: number): number[][] {
  const o: number[][] = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(r, la * 0.48, lc * 0.48);
    const s = [b[0] + ((a[0] - b[0]) / (la || 1)) * k, b[1] + ((a[1] - b[1]) / (la || 1)) * k];
    const e = [b[0] + ((c[0] - b[0]) / (lc || 1)) * k, b[1] + ((c[1] - b[1]) / (lc || 1)) * k];
    for (let t = 0; t <= 4; t++) {
      const u = t / 4;
      o.push([0, 1].map((x) => s[x] * (1 - u) ** 2 + 2 * b[x] * u * (1 - u) + e[x] * u * u));
    }
  }
  o.push(p[p.length - 1]);
  return o;
}

/** Doğrusal parçaları yay uzunluğuna göre okur. */
function yol(p: number[][]) {
  const uz = [0];
  for (let i = 1; i < p.length; i++) uz.push(uz[i - 1] + Math.hypot(...p[i].map((x, e) => x - p[i - 1][e])));
  const boy = uz[uz.length - 1] || 1;
  const bul = (t: number, e: number) => {
    const h = Math.min(1, Math.max(0, t)) * boy;
    let a = 0, b = uz.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (uz[m] <= h) a = m; else b = m; }
    return p[a][e] + (p[b][e] - p[a][e]) * ((h - uz[a]) / (uz[b] - uz[a] || 1));
  };
  return { al: bul, boy };
}

function donusum(e: Ek) {
  const [x, y, z] = e.d ?? [0, 0, 0], [px, py, pz] = e.y ?? [0, 0, 0];
  const o = e.o ?? 1, [sx, sy, sz] = typeof o === 'number' ? [o, o, o] : o;
  const cx = Math.cos(x), sX = Math.sin(x), cy = Math.cos(y), sY = Math.sin(y), cz = Math.cos(z), sZ = Math.sin(z);
  return (p: V3) => {
    let a = p[0] * sx, b = p[1] * sy, c = p[2] * sz, t: number;
    t = a * cz - b * sZ; b = a * sZ + b * cz; a = t;
    t = a * cy + c * sY; c = -a * sY + c * cy; a = t;
    t = b * cx - c * sX; c = b * sX + c * cx; b = t;
    p[0] = a + px; p[1] = b + py; p[2] = c + pz;
  };
}

type Kesit = (u: number) => P2;
/** Yuvarlak köşeli dikdörtgen kesit; u köşelere oranla dağılır. */
export function dikdortgen(w: number, h: number, r: number): Kesit {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  const n: P2[] = [];
  for (const [x, y, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]])
    for (let i = 0; i <= 8; i++) { const f = ((a + i / 8) * Math.PI) / 2; n.push([x + Math.cos(f) * r, y + Math.sin(f) * r]); }
  n.push(n[0]);
  const y = yol(n);
  return (u) => [y.al(u, 0), y.al(u, 1)];
}
/** Kapalı yumuşak eğri kesit. */
export function kapali(n: P2[]): Kesit {
  const e = egri([n[n.length - 1], ...n, n[0], n[1]]);
  // Uç parçaları atıp kapalı kısmı al.
  const N = 200, t: number[][] = [];
  const ilk = enYakinT(e, n[0], 0, 0.5), son = enYakinT(e, n[0], 0.5, 1);
  for (let i = 0; i <= N; i++) { const q = ilk + ((son - ilk) * i) / N; t.push([e.al(q, 0), e.al(q, 1)]); }
  t[N] = t[0];
  const y = yol(t);
  return (u) => [y.al(u, 0), y.al(u, 1)];
}
function enYakinT(e: ReturnType<typeof egri>, p: P2, a: number, b: number): number {
  let en = a, m = 9e9;
  for (let i = 0; i <= 600; i++) { const t = a + ((b - a) * i) / 600, d = Math.hypot(e.al(t, 0) - p[0], e.al(t, 1) - p[1]); if (d < m) { m = d; en = t; } }
  return en;
}
export function disli(r: number, dis: number, derin: number): Kesit {
  const n: P2[] = [];
  for (let i = 0; i < dis; i++) for (const [f, q] of [[-0.3, 1 - derin], [-0.17, 1], [0.17, 1], [0.3, 1 - derin]]) {
    const a = ((i + f) / dis) * TAU; n.push([Math.cos(a) * r * q, Math.sin(a) * r * q]);
  }
  n.push(n[0]);
  const y = yol(n);
  return (u) => [y.al(u, 0), y.al(u, 1)];
}

export class Kit {
  private readonly l: Yama[] = [];
  private readonly camL: Cam[] = [];
  private readonly parcalar: Parca[] = [];
  private readonly vidalar: VidaYeri[] = [];
  private parcaNo = 0;

  private ekle(m: Malzeme, e: Ek, sarU: boolean, ham: (u: number, v: number, o: V3) => void, duz?: (u: number, v: number) => [number, number], yuz = false): this {
    const t = donusum(e);
    const fn: Yama['fn'] = (u, v, o) => {
      ham(u, v, o);
      // Yüzü yukarı bakan parçayı oyuncuya çevirir.
      if (yuz) { const y = o[1]; o[1] = -o[2]; o[2] = y; }
      t(o);
    };
    const y: Yama = { ad: `y${this.l.length}`, fn, sarU, segU: 0, segV: 0, malzeme: m, yogunluk: e.yogunluk, aciklik: e.acik, parca: this.parcaNo };
    if (e.agirlik !== undefined) { const w = e.agirlik; y.agirlik = () => w; }
    if (e.resim) y.resim = { ciz: e.resim, uv: (!e.sar && duz) || ((u, v) => [u, v]) };
    // Kapalı yüzeylerde yön, imzalı hacimden kendiliğinden bulunur.
    y.ters = hacim(fn) < 0;
    y.segU = e.seg?.[0] ?? 0;
    y.segV = e.seg?.[1] ?? 0;
    this.l.push(y);
    return this;
  }

  /** Tornadan çıkmış parça: (yarıçap, yükseklik) noktaları; `kose` verilirse düz kenarlı. */
  torna(m: Malzeme, n: P2[], e: Ek & { kose?: number } = {}, yuz = false): this {
    const c = e.kose === undefined ? egri(n) : yol(yuvarla(n, e.kose));
    return this.ekle(m, e, true, (u, v, o) => {
      const f = u * TAU, r = Math.max(0, c.al(v, 0));
      o[0] = Math.cos(f) * r; o[1] = c.al(v, 1); o[2] = -Math.sin(f) * r;
    }, (u, v) => {
      const R = Math.max(...n.map((q) => q[0])), r = c.al(v, 0) / R / 2, f = u * TAU;
      return [0.5 + Math.cos(f) * r, 0.5 - Math.sin(f) * r];
    }, yuz);
  }
  silindir(m: Malzeme, r: number, h: number, e: Ek & { r2?: number; pah?: number } = {}): this {
    return this.torna(m, [[0, -h / 2], [r, -h / 2], [e.r2 ?? r, h / 2], [0, h / 2]], { kose: e.pah ?? Math.min(0.03, h * 0.3), ...e });
  }
  /** Kesiti XZ düzleminde, boyu Y'de olan katı; kenarları pah kadar yumuşak. */
  prizma(m: Malzeme, k: Kesit, h: number, e: Ek & { pah?: number; dar?: number } = {}): this {
    const p = Math.min(e.pah ?? 0.03, h * 0.45);
    let R = 0;
    for (let i = 0; i < 32; i++) R = Math.max(R, Math.hypot(...k(i / 32)));
    const dar = e.dar ?? 1;
    // v boyunca: alt merkez → alt kenar → üst kenar → üst merkez. 0. sütun kesit ölçeği.
    const c = yol(yuvarla([[0, -h / 2], [R, -h / 2], [R * dar, h / 2], [0, h / 2]], p));
    return this.ekle(m, e, true, (u, v, o) => {
      const s = c.al(v, 0) / R, [x, z] = k(u);
      o[0] = x * s; o[1] = c.al(v, 1); o[2] = -z * s;
    }, (u, v) => { const s = c.al(v, 0) / R / R / 2, [x, z] = k(u); return [0.5 + x * s, 0.5 - z * s]; });
  }
  kutu(m: Malzeme, w: number, h: number, d: number, e: Ek & { r?: number; pah?: number; dar?: number } = {}): this {
    const r = e.r ?? Math.min(w, d) * 0.12;
    return this.prizma(m, dikdortgen(w, d, r), h, { pah: Math.min(r, h * 0.45), ...e });
  }
  kure(m: Malzeme, r: number, e: Ek = {}): this {
    return this.ekle(m, e, true, (u, v, o) => {
      const f = u * TAU, t = v * Math.PI, s = Math.sin(t) * r;
      o[0] = Math.cos(f) * s; o[1] = -Math.cos(t) * r; o[2] = -Math.sin(f) * s;
    });
  }
  /** Yol boyunca boru; r sabit ya da (t) → yarıçap. `yassi` kesiti ikinci eksende ezer. */
  boru(m: Malzeme, n: V3[], r: number | ((t: number) => number), e: Ek & { yassi?: number; kapaliYol?: boolean } = {}): this {
    const c = egri(e.kapaliYol ? [...n, n[0]] : n), rf = typeof r === 'number' ? () => r : r, y = e.yassi ?? 1;
    // Burulmayan çerçeve tablosu.
    const N = 160, X: V3[] = [], Yk: V3[] = [];
    let a: V3 = [0, 0, 0];
    for (let i = 0; i <= N; i++) {
      const t: V3 = [c.teget(i / N, 0), c.teget(i / N, 1), c.teget(i / N, 2)], l = Math.hypot(...t) || 1;
      t[0] /= l; t[1] /= l; t[2] /= l;
      if (i === 0) a = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
      const d = a[0] * t[0] + a[1] * t[1] + a[2] * t[2];
      a = [a[0] - t[0] * d, a[1] - t[1] * d, a[2] - t[2] * d];
      const q = Math.hypot(...a) || 1;
      a = [a[0] / q, a[1] / q, a[2] / q];
      X.push(a);
      Yk.push([t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]]);
    }
    const uc = e.kapaliYol ? 0 : Math.min(0.12, (rf(0.5) * 0.9) / c.boy);
    return this.ekle(m, e, true, (u, v, o) => {
      const f = u * TAU, i = Math.min(N - 1, Math.floor(v * N)), g = v * N - i;
      // Uçlar yarım küre gibi kapanır.
      const k = uc ? Math.min(1, Math.min(v, 1 - v) / uc) : 1, R = rf(v) * Math.sqrt(Math.max(0, 1 - (1 - k) ** 2));
      const A = Math.cos(f) * R * y, B = Math.sin(f) * R;
      for (let w = 0; w < 3; w++) o[w] = c.al(v, w) + (X[i][w] * (1 - g) + X[i + 1][w] * g) * A + (Yk[i][w] * (1 - g) + Yk[i + 1][w] * g) * B;
    });
  }
  halka(m: Malzeme, R: number, r: number, e: Ek & { yassi?: number } = {}): this {
    const y = e.yassi ?? 1;
    return this.ekle(m, { seg: [14, Math.round(26 + R * 40)], ...e }, true, (u, v, o) => {
      const a = v * TAU, f = u * TAU, q = R + Math.cos(f) * r;
      o[0] = Math.cos(a) * q; o[1] = Math.sin(f) * r * y; o[2] = -Math.sin(a) * q;
    });
  }
  /** +Z'ye bakan, resimli ince levha. */
  levha(m: Malzeme, w: number, h: number, e: Ek & { r?: number; kalin?: number } = {}): this {
    const k = dikdortgen(w, h, e.r ?? 0.03), kal = e.kalin ?? 0.02;
    const c = yol(yuvarla([[0, -kal / 2], [1, -kal / 2], [1, kal / 2], [0, kal / 2]], kal * 0.4));
    return this.ekle(m, e, true, (u, v, o) => {
      const s = Math.min(1, c.al(v, 0)), [x, z] = k(u);
      o[0] = x * s; o[1] = c.al(v, 1); o[2] = -z * s;
    }, (u, v) => { const s = Math.min(1, c.al(v, 0)), [x, z] = k(u); return [0.5 + (x * s) / w, 0.5 - (z * s) / h]; }, true);
  }
  /** +Z'ye bakan yuvarlak, resimli kadran. */
  kadran(m: Malzeme, r: number, e: Ek & { kalin?: number; bombe?: number } = {}): this {
    const k = e.kalin ?? 0.03, b = e.bombe ?? 0;
    return this.torna(m, [[0, -k / 2], [r, -k / 2], [r, k / 2], [r * 0.6, k / 2 + b * 0.7], [0, k / 2 + b]], { kose: k * 0.35, ...e }, true);
  }

  /** Saydam cam; kirlenmez, eşya temizlendikçe berraklaşır. */
  cam(n: P2[], e: Ek & { renk?: number; kose?: number } = {}): this {
    const k = new Kit().torna(M.beyaz, n, e);
    this.camL.push({ yama: k.l[0], renk: e.renk ?? 0xe6f2ee });
    return this;
  }

  vida(y: V3, yon: V3, r = 0.075): this {
    const l = Math.hypot(...yon);
    this.vidalar.push({ yer: y, yon: [yon[0] / l, yon[1] / l, yon[2] / l], r });
    return this;
  }

  /** İçinde kurulan yamalar eksik parçadır; `yon` takıldığı yüzün baktığı taraf. */
  parca(yon: V3, kur: (k: this) => void): this {
    this.parcaNo = this.parcalar.length + 1;
    kur(this);
    const p: V3 = [0, 0, 0], a: V3 = [9e9, 9e9, 9e9], b: V3 = [-9e9, -9e9, -9e9];
    for (const y of this.l) if (y.parca === this.parcaNo) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
      y.fn(i / 12, j / 12, p, true);
      for (let e = 0; e < 3; e++) { a[e] = Math.min(a[e], p[e]); b[e] = Math.max(b[e], p[e]); }
    }
    const l = Math.hypot(...yon);
    this.parcalar.push({ merkez: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], yon: [yon[0] / l, yon[1] / l, yon[2] / l], boy: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) });
    this.parcaNo = 0;
    return this;
  }

  /** Aynı parçayı n kez, merkez çevresinde döndürerek kurar. */
  tekrar(n: number, kur: (a: number, i: number) => void): this {
    for (let i = 0; i < n; i++) kur((i / n) * TAU, i);
    return this;
  }

  bitir(id: string, islemler: Islem[], ayar: { durus?: number; imza?: Esya['imza']; genis?: number } = {}): Esya {
    // Bütün eşyalar ekrana aynı rahatlıkta sığsın diye ölçülüp büyütülür ya da küçültülür.
    const p: V3 = [0, 0, 0], a: V3 = [9e9, 9e9, 9e9], b: V3 = [-9e9, -9e9, -9e9];
    const hepsi = [...this.l, ...this.camL.map((c) => c.yama)];
    for (const y of hepsi) for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
      y.fn(i / 16, j / 16, p, true);
      for (let e = 0; e < 3; e++) { a[e] = Math.min(a[e], p[e]); b[e] = Math.max(b[e], p[e]); }
    }
    const [w, h, d] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const yatay = Math.hypot(w, d), s = Math.min((ayar.genis ?? 2.45) / Math.max(w * 0.98, yatay * 0.86), 2.25 / h);
    const olc = (v: V3): V3 => [v[0] * s, v[1] * s, v[2] * s];
    for (const y of hepsi) {
      const f = y.fn;
      y.fn = (u, v, o, k) => { f(u, v, o, k); o[0] *= s; o[1] *= s; o[2] *= s; };
      const [eu, ev] = boyut(y);
      y.segU ||= Math.round(Math.min(96, Math.max(12, eu / 0.045)));
      y.segV ||= Math.round(Math.min(110, Math.max(10, ev / 0.035)));
    }
    return {
      id, yamalar: this.l, islemler, camlar: this.camL, imza: ayar.imza ?? 'tok', durus: ayar.durus ?? -0.5,
      merkez: olc([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]),
      alt: a[1] * s, boyut: [w * s, h * s, d * s],
      vidalar: this.vidalar.map((v) => ({ ...v, yer: olc(v.yer), r: v.r * s })),
      parcalar: this.parcalar.map((q) => ({ ...q, merkez: olc(q.merkez), boy: q.boy * s })),
    };
  }
}

function boyut(y: Yama): [number, number] {
  const p: V3 = [0, 0, 0], q: V3 = [0, 0, 0];
  let U = 0, V = 0;
  for (let j = 0; j <= 10; j++) { let t = 0; for (let i = 0; i <= 16; i++) { y.fn(i / 16, j / 10, q, true); if (i) t += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; } U = Math.max(U, t); }
  for (let i = 0; i < 4; i++) { let t = 0; for (let j = 0; j <= 24; j++) { y.fn(i / 4, j / 24, q, true); if (j) t += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; } V = Math.max(V, t); }
  return [U, V];
}

function hacim(fn: Yama['fn']): number {
  const N = 14, g: V3[][] = [], m: V3 = [0, 0, 0];
  for (let j = 0; j <= N; j++) { g[j] = []; for (let i = 0; i <= N; i++) { const p: V3 = [0, 0, 0]; fn(i / N, j / N, p, true); g[j][i] = p; for (let e = 0; e < 3; e++) m[e] += p[e] / (N + 1) ** 2; } }
  let t = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const [a, b, c] of [[g[j][i], g[j][i + 1], g[j + 1][i]], [g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]]]) {
    const [x, y, z] = a.map((q, e) => q - m[e]), [p, q, r] = b.map((k, e) => k - m[e]), [s, u, v] = c.map((k, e) => k - m[e]);
    t += x * (q * v - r * u) - y * (p * v - r * s) + z * (p * u - q * s);
  }
  return t;
}

// --- Çizim yardımcıları (kadran, etiket) -----------------------------------
type C = CanvasRenderingContext2D;
export const zemin = (c: C, S: number, renk: string) => { c.fillStyle = renk; c.fillRect(0, 0, S, S); };
export function yazi(c: C, S: number, s: string, x: number, y: number, boy: number, renk = '#2a1a14', aci = 0): void {
  c.save();
  c.translate(x * S, y * S);
  c.rotate(aci);
  c.fillStyle = renk;
  c.font = `700 ${boy * S}px "Baloo 2", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(s, 0, boy * S * 0.06);
  c.restore();
}
export function cizgi(c: C, S: number, x1: number, y1: number, x2: number, y2: number, k: number, renk = '#2a1a14'): void {
  c.strokeStyle = renk; c.lineWidth = k * S; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1 * S, y1 * S); c.lineTo(x2 * S, y2 * S); c.stroke();
}
export function daire(c: C, S: number, x: number, y: number, r: number, renk: string, k = 0): void {
  c.beginPath(); c.arc(x * S, y * S, r * S, 0, 7);
  if (k) { c.strokeStyle = renk; c.lineWidth = k * S; c.stroke(); } else { c.fillStyle = renk; c.fill(); }
}
export function saatYuzu(rakam = true, zeminRenk = '#fbf1dc', akrep = 10, yelkovan = 9): Resim['ciz'] {
  return (c, S) => {
    zemin(c, S, zeminRenk);
    daire(c, S, 0.5, 0.5, 0.47, '#5a3524', 0.012);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU, b = i % 5 ? 0.435 : 0.41;
      cizgi(c, S, 0.5 + Math.sin(a) * 0.45, 0.5 - Math.cos(a) * 0.45, 0.5 + Math.sin(a) * b, 0.5 - Math.cos(a) * b, i % 5 ? 0.006 : 0.014);
    }
    if (rakam) for (let i = 1; i <= 12; i++) { const a = (i / 12) * TAU; yazi(c, S, String(i), 0.5 + Math.sin(a) * 0.335, 0.5 - Math.cos(a) * 0.335, 0.115); }
    const kol = (a: number, l: number, k: number) => cizgi(c, S, 0.5 - Math.sin(a) * 0.05, 0.5 + Math.cos(a) * 0.05, 0.5 + Math.sin(a) * l, 0.5 - Math.cos(a) * l, k, '#231a16');
    kol(((akrep + yelkovan / 60) / 12) * TAU, 0.2, 0.034);
    kol((yelkovan / 60) * TAU, 0.31, 0.024);
    daire(c, S, 0.5, 0.5, 0.032, '#be4228');
  };
}
export { yumusak };
