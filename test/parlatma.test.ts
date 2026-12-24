import { describe, expect, it } from 'vitest';
import { ESYALAR } from '../src/esya/hepsi';
import { vidaBoy, vidaOturt } from '../src/sim/vidaYeri';
import { Yuzey, yamaNormali, type V3, type Yama } from '../src/sim/yuzey';

/** Ağın yan yana iki köşesinde yüzey yönünün en çok ne kadar döndüğü (derece). */
function kirik(y: Yama, v0 = 0, v1 = 1): number {
  const n: V3[] = [], U = y.segU, V = y.segV;
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const o: V3 = [0, 0, 0]; yamaNormali(y, i / U, j / V, o, false); n.push(o); }
  const a = (p: V3, q: V3) => Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])) * 57.3;
  let en = 0;
  for (let j = Math.ceil(v0 * V); j < Math.floor(v1 * V); j++) for (let i = 0; i < U; i++) {
    const p = n[j * (U + 1) + i];
    en = Math.max(en, a(p, n[j * (U + 1) + i + 1]), a(p, n[(j + 1) * (U + 1) + i]));
  }
  return en;
}

describe('parlayınca bozulmayan yüzeyler', () => {
  it('cezvenin çekiç izleri yansımayı kırmaz', () => {
    const y = ESYALAR.cezve.yamalar[0];
    // Oyma çizgilerin altındaki gövde.
    let v1 = 0.3;
    const o: V3 = [0, 0, 0];
    while (y.fn(0.5, v1, o, true), o[1] < 0.88) v1 += 0.005;
    expect(kirik(y, 0.32, v1)).toBeLessThan(16);
  });
  it('telefonun kordonu köşeli durmaz', () => {
    const y = ESYALAR.telefon.yamalar.find((q) => q.ad === 'y10')!;
    expect(kirik(y, 0.05, 0.95)).toBeLessThan(50);
  });
  it.each(Object.values(ESYALAR).filter((e) => e.islemler.includes('vida')).map((e) => [e.id, e] as const))('%s: sıkılan vida yüzeye gömülmez', (_id, e) => {
    const y = new Yuzey(e.yamalar);
    for (const v of e.vidalar) {
      const o = vidaOturt(y, v), R = vidaBoy(v.r);
      expect(Math.hypot(...o.yer.map((x, i) => x - v.yer[i]))).toBeLessThan(0.21);
      let gomulu = 0, tum = 0;
      for (let i = 0; i < y.n * 3; i += 3) {
        const d: V3 = [y.yer[i] - o.yer[0], y.yer[i + 1] - o.yer[1], y.yer[i + 2] - o.yer[2]];
        const h = d[0] * o.yon[0] + d[1] * o.yon[1] + d[2] * o.yon[2];
        if (Math.hypot(...d) ** 2 - h * h > (R * 0.8) ** 2 || Math.abs(h) > 0.3 || y.yon[i] * o.yon[0] + y.yon[i + 1] * o.yon[1] + y.yon[i + 2] * o.yon[2] < 0.6) continue;
        tum++;
        if (h > R * 0.12) gomulu++;
      }
      expect(tum, JSON.stringify(v.yer)).toBeGreaterThan(5);
      expect(gomulu / tum, JSON.stringify(v.yer)).toBeLessThan(0.04);
    }
  }, 20000);
});
