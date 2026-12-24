import { describe, expect, it } from 'vitest';
import { ESYALAR } from '../src/esya/hepsi';
import { Kir } from '../src/sim/kir';
import { Yuzey, type V3 } from '../src/sim/yuzey';

/** Ağır denemeler; dosyalara bölünür ki aynı anda koşsun. */
export function yuzeyDene(bas: number, son: number): void {
  const hepsi = Object.values(ESYALAR).slice(bas, son);
  describe.each(hepsi.map((e) => [e.id, e] as const))('%s yüzeyi', (_id, e) => {
    const y = new Yuzey(e.yamalar);
    it('sayılar sağlam, vida ve parçalar eşyanın üstünde', () => {
      expect(y.yer.every(Number.isFinite) && y.yon.every(Number.isFinite)).toBe(true);
      expect(y.agirlik.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2);
      if (e.islemler.includes('vida')) for (const v of e.vidalar) expect(y.enYakin(v.yer, null, 0.2), JSON.stringify(v.yer)).toBeGreaterThanOrEqual(0);
    });
    it('görünen her yer fırçayla biter', () => {
      const k = new Kir(y, 3);
      for (const [n, i] of e.islemler.entries()) {
        if (i === 'vida' || i === 'takma') continue;
        k.adimKur(e.islemler, n);
        let s = 1;
        for (let d = 0; d < 9000 && !k.tamamlaniyor; d++) {
          s = (s * 48271) % 2147483647;
          const t = (s % y.n) * 3;
          k.damga([y.yer[t], y.yer[t + 1], y.yer[t + 2]] as V3, [y.yon[t], y.yon[t + 1], y.yon[t + 2]] as V3, 0.27, 0.6);
        }
        expect(k.tamamlaniyor, i).toBe(true);
        let kare = 0;
        while (!k.ilerlet(1 / 60) && kare < 90) kare++;
        expect(k.bitti, i).toBe(true);
        // Parçalar kirlenmez ve boyanmaz.
        const p = [...y.yamaNo].findIndex((q) => e.yamalar[q].parca);
        if (p >= 0) expect([...k.maske.subarray(y.piksel[p] * 4, y.piksel[p] * 4 + 4)]).toEqual([0, 0, 0, 255]);
      }
    });
    it('ulaşılamayan son leke işi kilitlemez', () => {
      const k = new Kir(y, 3), n = e.islemler.indexOf('kopuk');
      k.adimKur(e.islemler, n);
      let i = 0;
      while (k.oran < 0.89 && i < y.n * 40) { const t = (i % y.n) * 3; k.damga([y.yer[t], y.yer[t + 1], y.yer[t + 2]] as V3, [y.yon[t], y.yon[t + 1], y.yon[t + 2]] as V3, 0.12, 0.5); i += 97; }
      expect(k.tamamlaniyor).toBe(false);
      expect(k.oran).toBeGreaterThanOrEqual(0.89);
      for (let d = 0; d < 8; d++) k.sabret();
      k.damga([9, 9, 9], [0, 1, 0], 0.1, 0.1);
      expect(k.tamamlaniyor).toBe(true);
    });
  });
}
