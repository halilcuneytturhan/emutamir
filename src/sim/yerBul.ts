/** Etiket yapışacak ya da göçecek kadar geniş ve düzgün yerleri eşyanın yüzeyinde bulur. */
import { rastgele } from './rastgele';
import type { V3, Yuzey } from './yuzey';

/** `n` dışa bakan yön, `sag` ve `ust` yüzeydeki eksenler. Yükseklik: h = k · (1, u, v, u², uv, v²). */
export interface Yer { yer: V3; n: V3; sag: V3; ust: V3; r: number; k: number[] }

const nokta = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const carp = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const yukseklik = (y: Yer, u: number, v: number) => y.k[0] + y.k[1] * u + y.k[2] * v + y.k[3] * u * u + y.k[4] * u * v + y.k[5] * v * v;
/** Yüzeyin (u, v) noktası, eşya uzayında; `h` kadar yukarıda. */
export function yerNokta(y: Yer, u: number, v: number, h = 0): V3 {
  const t = yukseklik(y, u, v) + h;
  return [0, 1, 2].map((e) => y.yer[e] + y.sag[e] * u + y.ust[e] * v + y.n[e] * t) as V3;
}

function coz(A: number[][]): number[] | null {
  const n = A.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]];
    if (Math.abs(A[i][i]) < 1e-12) return null;
    for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; }
  }
  return A.map((s, i) => s[n] / s[i]);
}

/** Yüzeyde sağ ve yukarı; tepede yukarı, arkaya bakar. */
function eksenler(n: V3): [V3, V3] {
  const a: V3 = Math.abs(n[1]) > 0.85 ? [0, 0, -Math.sign(n[1])] : [0, 1, 0], d = nokta(a, n);
  const ust = birim([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
  return [carp(ust, n), ust];
}

function dene(y: Yuzey, t: number, r: number): Yer | null {
  const at = (d: Float32Array, i: number): V3 => [d[i * 3], d[i * 3 + 1], d[i * 3 + 2]];
  const yer = at(y.yer, t), n = birim(at(y.yon, t)), yama = y.yamaNo[t];
  const [sag, ust] = eksenler(n), dilim = new Uint8Array(24), l: number[][] = [];
  let uygun = true;
  y.yakin(yer, null, r * 1.08, (i) => {
    if (!uygun || y.yamalar[y.yamaNo[i]].parca) return;
    const p = at(y.yer, i), d: V3 = [p[0] - yer[0], p[1] - yer[1], p[2] - yer[2]], h = nokta(d, n);
    // Üstünde bir çıkıntı varsa ya da yüzey burada bükülüyorsa olmaz.
    if (y.yamaNo[i] !== yama) { if (h > -0.05) uygun = false; return; }
    if (nokta(at(y.yon, i), n) < 0.5) { if (h > -0.12) uygun = false; return; }
    const u = nokta(d, sag), v = nokta(d, ust), q = Math.hypot(u, v);
    if (q > r * 0.55) dilim[Math.floor(((Math.atan2(v, u) + Math.PI) / 6.2832) * 11.999) + (q > r * 0.8 ? 12 : 0)] = 1;
    l.push([u, v, h]);
  });
  // Çevresi her yönde dolu olmalı; kenardan taşan etiket havada kalır.
  if (!uygun || l.length < 60 || dilim.some((x) => !x)) return null;
  const A = Array.from({ length: 6 }, () => new Array<number>(7).fill(0));
  for (const [u, v, h] of l) { const b = [1, u, v, u * u, u * v, v * v]; for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) A[i][j] += b[i] * b[j]; A[i][6] += b[i] * h; } }
  const k = coz(A);
  if (!k) return null;
  const s: Yer = { yer, n, sag, ust, r, k };
  return l.some(([u, v, h]) => Math.abs(yukseklik(s, u, v) - h) > 0.022) ? null : s;
}

/** Göçük, bombe ve pervaz dinlemez; yalnız vurulacak genişlikte sac ister. */
function sac(y: Yuzey, t: number, r: number): Yer | null {
  const m = y.yamalar[y.yamaNo[t]];
  if (m.resim || !(m.malzeme.metal > 0.5 || m.malzeme.boya)) return null;
  const at = (d: Float32Array, i: number): V3 => [d[i * 3], d[i * 3 + 1], d[i * 3 + 2]];
  const yer = at(y.yer, t), n = birim(at(y.yon, t)), [sag, ust] = eksenler(n), dilim = new Uint8Array(12);
  let iyi = 0, kotu = 0;
  y.yakin(yer, null, r, (i) => {
    const p = at(y.yer, i), d: V3 = [p[0] - yer[0], p[1] - yer[1], p[2] - yer[2]], h = nokta(d, n);
    if (h < -0.6 * r || y.yamalar[y.yamaNo[i]].parca) return;
    if (h > 0.1 || nokta(at(y.yon, i), n) < 0.25) { kotu++; return; }
    iyi++;
    const u = nokta(d, sag), v = nokta(d, ust);
    if (Math.hypot(u, v) > r * 0.5) dilim[Math.floor(((Math.atan2(v, u) + Math.PI) / 6.2832) * 11.999)] = 1;
  });
  if (iyi < 60 || kotu > iyi * 0.12 || dilim.reduce((a, b) => a + b, 0) < 11) return null;
  return { yer, n, sag, ust, r, k: [0, 0, 0, 0, 0, 0] };
}

/** En çok `adet` yer; birbirine değmezler. Dar eşyada küçük yarıçapa iner. */
function yerBul(y: Yuzey, tohum: number, adet: number, boylar: number[], bak: typeof dene): Yer[] {
  const l: Yer[] = [], rs = rastgele(tohum + 41);
  for (const r of boylar) {
    for (let d = 0; d < 420 && l.length < adet; d++) {
      const t = Math.floor(rs() * y.n), j = t * 3;
      if (!y.agirlik[t] || y.yon[j + 1] < -0.45) continue;
      const p: V3 = [y.yer[j], y.yer[j + 1], y.yer[j + 2]];
      if (l.some((a) => Math.hypot(a.yer[0] - p[0], a.yer[1] - p[1], a.yer[2] - p[2]) < (a.r + r) * 1.05)) continue;
      const s = bak(y, t, r);
      if (s) l.push(s);
    }
    if (l.length >= adet) break;
  }
  return l;
}
/** Aynı eşya ve tohum hep aynı yerleri verir; kayıt yalnız ilerlemeyi tutar. */
export const etiketYeri = (y: Yuzey, tohum: number) => yerBul(y, tohum, 5, [0.34, 0.27, 0.21], dene);
export const GOCUK_AZAMI = 6;
export const gocukYeri = (y: Yuzey, tohum: number) => yerBul(y, tohum, GOCUK_AZAMI, [0.32, 0.26, 0.2, 0.17], sac);
