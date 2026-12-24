/** Eşya modellerinin ortak yapı taşları. Hepsi saf fonksiyon; three içermez. */
import type { V3, Yama } from '../sim/yuzey';

/** Yay uzunluğuna göre eşit aralıklı Catmull-Rom eğrisi. t ∈ [0,1] → [x,y,(z)] ve teğet. */
export function egri(noktalar: number[][], cozunurluk = 400) {
  const B = noktalar[0].length, P = noktalar;
  const ham: number[][] = [];
  const parca = P.length - 1;
  for (let i = 0; i <= cozunurluk; i++) {
    const t = (i / cozunurluk) * parca, k = Math.min(parca - 1, Math.floor(t)), f = t - k;
    const a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(parca, k + 2)];
    ham.push(b.map((_, e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f +
      (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f)));
  }
  const uz = [0];
  for (let i = 1; i < ham.length; i++) uz.push(uz[i - 1] + Math.hypot(...ham[i].map((x, e) => x - ham[i - 1][e])));
  const boy = uz[uz.length - 1];
  const tablo = new Float64Array((cozunurluk + 1) * B);
  let j = 0;
  for (let i = 0; i <= cozunurluk; i++) {
    const h = (i / cozunurluk) * boy;
    while (j < ham.length - 2 && uz[j + 1] < h) j++;
    const f = (h - uz[j]) / (uz[j + 1] - uz[j] || 1);
    for (let e = 0; e < B; e++) tablo[i * B + e] = ham[j][e] + (ham[j + 1][e] - ham[j][e]) * f;
  }
  const al = (t: number, e: number) => {
    const x = Math.min(1, Math.max(0, t)) * cozunurluk, k = Math.min(cozunurluk - 1, Math.floor(x));
    return tablo[k * B + e] + (tablo[(k + 1) * B + e] - tablo[k * B + e]) * (x - k);
  };
  const h = 1.5 / cozunurluk;
  return { al, boy, teget: (t: number, e: number) => al(Math.min(1, t + h), e) - al(Math.max(0, t - h), e) };
}

export const yumusak = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Yarım küre başlı perçin. `yon` yüzeyden dışarı bakar. */
export function percin(ad: string, merkez: V3, yon: V3, r: number, ortak: Pick<Yama, 'malzeme'>): Yama {
  const l = Math.hypot(...yon), n = yon.map((x) => x / l) as V3;
  const yard: V3 = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let a: V3 = [n[1] * yard[2] - n[2] * yard[1], n[2] * yard[0] - n[0] * yard[2], n[0] * yard[1] - n[1] * yard[0]];
  const m = Math.hypot(...a);
  a = a.map((x) => x / m) as V3;
  const b: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  return {
    ad, sarU: true, segU: 20, segV: 8, ...ortak, ters: true,
    fn: (u, v, o) => {
      const f = u * Math.PI * 2, t = v * Math.PI * 0.55;
      const s = Math.sin(t) * r, c = Math.cos(t) * r * 0.75;
      for (let e = 0; e < 3; e++) o[e] = merkez[e] + a[e] * Math.cos(f) * s + b[e] * Math.sin(f) * s + n[e] * c;
    },
  };
}
