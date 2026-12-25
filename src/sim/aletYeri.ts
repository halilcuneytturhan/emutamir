/** Elde tutulan aletin eşyanın içinden geçmemesi: sap, engel varsa başka yöne kalkar. */
import type { V3, Yuzey } from './yuzey';

/** Alet ekseni boyunca [uçtan uzaklık, yarıçap]; aradakiler doğrusaldır. */
export type Kesim = [number, number][];
/** Bu kadar değme göze görünmez. */
export const DEGME = 0.035;

/** Çarpma denetimi için yüzeye yayılmış, merkeze göre noktalar. */
export function ornekler(y: Yuzey, merkez: V3, parcaVar: (p: number) => boolean, say = 6000): Float32Array {
  const l: number[] = [], adim = Math.max(1, Math.floor(y.n / say));
  for (let i = 0; i < y.n; i += adim) {
    // Atlas satır satır dizilidir; kaydırmazsan noktalar çizgi çizgi olur.
    const k = Math.min(y.n - 1, i + ((i * 7919) % adim));
    if (!parcaVar(y.yamalar[y.yamaNo[k]].parca ?? 0)) continue;
    l.push(y.yer[k * 3] - merkez[0], y.yer[k * 3 + 1] - merkez[1], y.yer[k * 3 + 2] - merkez[2]);
  }
  return Float32Array.from(l);
}

/** `uc`tan `yon`a (birim) uzanan aletin yüzeye en çok ne kadar gömüldüğü. */
export function gomulme(n: Float32Array, uc: V3, yon: V3, k: Kesim): number {
  const s0 = k[0][0], s1 = k[k.length - 1][0];
  let en = 0;
  for (let i = 0; i < n.length; i += 3) {
    const x = n[i] - uc[0], y = n[i + 1] - uc[1], z = n[i + 2] - uc[2], s = x * yon[0] + y * yon[1] + z * yon[2];
    if (s < s0 || s > s1) continue;
    const d2 = x * x + y * y + z * z - s * s;
    if (d2 > 0.05) continue;
    let j = 1;
    while (k[j][0] < s) j++;
    const [a, ra] = k[j - 1], [b, rb] = k[j];
    en = Math.max(en, ra + ((rb - ra) * (s - a)) / (b - a) - Math.sqrt(Math.max(0, d2)));
  }
  return en;
}

/** Yönlerden gömülmeyen ilki; hepsi değiyorsa en az gömülen. */
export function bosYon(n: Float32Array, temas: V3, yonler: V3[], uzak: number, k: Kesim): number {
  let en = 0, az = Infinity;
  for (let i = 0; i < yonler.length; i++) {
    const y = yonler[i], g = gomulme(n, [temas[0] + y[0] * uzak, temas[1] + y[1] * uzak, temas[2] + y[2] * uzak], y, k);
    if (g < DEGME) return i;
    if (g < az - 0.01) { az = g; en = i; }
  }
  return en;
}
