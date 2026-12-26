/** Bit pazarı topağı: eşyayı saran, tokmakla parça parça kırılan kurumuş çamur kabuğu. */
import { gurultu, rastgele } from './rastgele';
import type { V3 } from './yuzey';

export interface KabukParca {
  /** Üçgenler; köşeler eşya uzayında. */
  yer: Float32Array; ton: Float32Array;
  /** Ortası ve dışa bakan yönü. */
  orta: V3; n: V3; r: number;
}
export const KABUK_PARCA = 16;

/** Birim kürede eşit dağılmış yönler. */
export function yonler(n: number, kay = 0): V3[] {
  return Array.from({ length: n }, (_, i): V3 => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963 + kay; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
}
const nokta = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Sekizyüzlüden bölünen küre ağı. */
function kure(kat: number): { k: V3[]; u: [number, number, number][] } {
  const k: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let u: [number, number, number][] = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];
  for (let q = 0; q < kat; q++) {
    const o = new Map<number, number>(), y: typeof u = [];
    const ort = (a: number, b: number) => {
      const s = Math.min(a, b) * 65536 + Math.max(a, b), v = o.get(s);
      if (v !== undefined) return v;
      const m: V3 = [k[a][0] + k[b][0], k[a][1] + k[b][1], k[a][2] + k[b][2]], l = Math.hypot(...m);
      k.push([m[0] / l, m[1] / l, m[2] / l]);
      o.set(s, k.length - 1);
      return k.length - 1;
    };
    for (const [a, b, c] of u) { const d = ort(a, b), e = ort(b, c), f = ort(c, a); y.push([a, d, f], [d, b, e], [f, e, c], [d, e, f]); }
    u = y;
  }
  return { k, u };
}

/** Kabuğu kurar. Eşyayı saran dışbükey zarfın dışında durur; hiçbir yeri dışarı taşmaz. */
export function kabukKur(y: { yer: ArrayLike<number>; n: number }, merkez: V3, tohum: number, kat = 4): KabukParca[] {
  const r = rastgele(tohum + 5), D = yonler(260), h = new Float32Array(D.length);
  for (let i = 0; i < y.n * 3; i += 3) {
    const x = y.yer[i] - merkez[0], b = y.yer[i + 1] - merkez[1], z = y.yer[i + 2] - merkez[2];
    for (let j = 0; j < D.length; j++) { const d = D[j], q = d[0] * x + d[1] * b + d[2] * z; if (q > h[j]) h[j] = q; }
  }
  const { k, u } = kure(kat), s = r() * 40, ic: V3[] = [], dis: V3[] = [];
  for (const d of k) {
    let en = 9;
    for (let j = 0; j < D.length; j++) { const c = nokta(d, D[j]); if (c > 0.15) en = Math.min(en, (h[j] + 0.03) / c); }
    const g = gurultu(d[0] * 2.2 + s, d[1] * 2.2 + 9, d[2] * 2.2 + 5), f = gurultu(d[0] * 7 + s, d[1] * 7, d[2] * 7);
    const o = Math.min(1.75, en + 0.09 + g * 0.16 + f * 0.05);
    ic.push([d[0] * en, d[1] * en, d[2] * en]);
    dis.push([d[0] * o, d[1] * o, d[2] * o]);
  }
  const cek = yonler(KABUK_PARCA, r() * 6).map((d): V3 => { const q: V3 = [d[0] + (r() - 0.5) * 0.4, d[1] + (r() - 0.5) * 0.4, d[2] + (r() - 0.5) * 0.4], l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l]; });
  const kim = u.map(([a, b, c]) => {
    const m: V3 = [k[a][0] + k[b][0] + k[c][0], k[a][1] + k[b][1] + k[c][1], k[a][2] + k[b][2] + k[c][2]];
    let en = -9, s2 = 0;
    // Kırık çizgisi düz değil, tırtıklı olsun.
    cek.forEach((d, i) => { const q = nokta(d, m) + 0.22 * gurultu(m[0] * 2 + i * 7, m[1] * 2, m[2] * 2); if (q > en) { en = q; s2 = i; } });
    return s2;
  });
  return cek.map((_, no) => {
    const l = u.filter((_, i) => kim[i] === no), kenar = new Map<string, [number, number]>();
    for (const [a, b, c] of l) for (const [p, q] of [[a, b], [b, c], [c, a]]) if (!kenar.delete(`${q}_${p}`)) kenar.set(`${p}_${q}`, [p, q]);
    const sinir = new Set([...kenar.values()].flat()), orta: V3 = [0, 0, 0], say = new Set(l.flat());
    for (const i of say) for (let e = 0; e < 3; e++) orta[e] += dis[i][e] / say.size;
    // Sınırdaki köşeler içe çekilir; parçaların arasında çatlak görünür.
    const D2 = (i: number): V3 => { const p = dis[i], f = sinir.has(i) ? 0.055 : 0; return [p[0] * (1 - f * 0.55) + orta[0] * f * 0.55, p[1] * (1 - f * 0.55) + orta[1] * f * 0.55, p[2] * (1 - f * 0.55) + orta[2] * f * 0.55]; };
    const yer: number[] = [], ton: number[] = [], at = (t: number, ...p: V3[]) => { for (const q of p) { yer.push(q[0] + merkez[0], q[1] + merkez[1], q[2] + merkez[2]); ton.push(t); } };
    for (const [a, b, c] of l) { at(1, D2(a), D2(b), D2(c)); at(0.55, ic[c], ic[b], ic[a]); }
    for (const [a, b] of kenar.values()) { at(0.62, D2(b), D2(a), ic[a]); at(0.62, D2(b), ic[a], ic[b]); }
    const L = Math.hypot(...orta) || 1;
    let R = 0;
    for (const i of say) R = Math.max(R, Math.hypot(dis[i][0] - orta[0], dis[i][1] - orta[1], dis[i][2] - orta[2]));
    return { yer: new Float32Array(yer), ton: new Float32Array(ton), orta: [orta[0] + merkez[0], orta[1] + merkez[1], orta[2] + merkez[2]], n: [orta[0] / L, orta[1] / L, orta[2] / L], r: R };
  });
}
