/** Tohumlu rastgele sayı ve gürültü. Aynı tohum her cihazda aynı kiri üretir. */
export type Rastgele = () => number;

export function rastgele(tohum: number): Rastgele {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function karma(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 0..1 arası yumuşak değer gürültüsü. */
export function gurultu(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const a = karma(xi, yi, zi), b = karma(xi + 1, yi, zi);
  const c = karma(xi, yi + 1, zi), d = karma(xi + 1, yi + 1, zi);
  const e = karma(xi, yi, zi + 1), f = karma(xi + 1, yi, zi + 1);
  const g = karma(xi, yi + 1, zi + 1), h = karma(xi + 1, yi + 1, zi + 1);
  const alt = (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  const ust = (e + (f - e) * u) * (1 - v) + (g + (h - g) * u) * v;
  return alt + (ust - alt) * w;
}

export function katmanli(x: number, y: number, z: number, kat: number): number {
  let t = 0, g = 0.5, n = 0;
  for (let i = 0; i < kat; i++) {
    t += gurultu(x, y, z) * g;
    n += g;
    g *= 0.5;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 5.3;
    z = z * 2.03 + 9.7;
  }
  return t / n;
}
