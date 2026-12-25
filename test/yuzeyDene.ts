import { describe, expect, it } from 'vitest';
import { ESYALAR } from '../src/esya/hepsi';
import { Kir } from '../src/sim/kir';
import { etiketYeri, gocukYeri } from '../src/sim/yerBul';
import { fircali } from '../src/sim/islem';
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
        if (!fircali(i)) continue;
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
    it.runIf(e.islemler.includes('sokme') || e.islemler.includes('cekic'))('etiket ve göçükler her gelişte yer bulur', () => {
      for (const tohum of [1, 77, 5, 9001, 123456789]) {
        const l = (e.islemler.includes('sokme') ? etiketYeri : gocukYeri)(y, tohum);
        expect(l.length, String(tohum)).toBeGreaterThanOrEqual(3);
        for (const a of l) expect([...a.yer, ...a.n, ...a.sag, ...a.ust, ...a.k].every(Number.isFinite)).toBe(true);
      }
    });
    it('köpüksüz yıkamada köpük belirmez', () => {
      const k = new Kir(y, 3), t = y.agirlik.findIndex((a) => a > 0) * 3;
      k.adimKur(['yikama'], 0);
      k.damga([y.yer[t], y.yer[t + 1], y.yer[t + 2]] as V3, [y.yon[t], y.yon[t + 1], y.yon[t + 2]] as V3, 0.3, 0.3);
      expect(k.oran).toBeGreaterThan(0);
      let kopuk = 0;
      for (let i = 1; i < k.maske.length; i += 4) kopuk = Math.max(kopuk, k.maske[i]);
      expect(kopuk).toBe(0);
    });
    it('ulaşılamayan son leke işi kilitlemez', () => {
      const k = new Kir(y, 3), l = ['kopuk', 'yikama'] as const;
      k.adimKur([...l], 0);
      let i = 0;
      while (k.oran < 0.89 && i < y.n * 40) { const t = (i % y.n) * 3; k.damga([y.yer[t], y.yer[t + 1], y.yer[t + 2]] as V3, [y.yon[t], y.yon[t + 1], y.yon[t + 2]] as V3, 0.12, 0.5); i += 97; }
      expect(k.tamamlaniyor).toBe(false);
      expect(k.oran).toBeGreaterThanOrEqual(0.89);
      for (let d = 0; d < 8; d++) k.sabret();
      k.damga([9, 9, 9], [0, 1, 0], 0.1, 0.1);
      expect(k.tamamlaniyor).toBe(true);
    });
    it('boşa giden emek işi bitirir, başta bitirmez', () => {
      const k = new Kir(y, 3);
      k.adimKur(['kopuk', 'yikama'], 0);
      for (let d = 0; d < 9; d++) k.bosEmek();
      let i = 0;
      while (!k.tamamlaniyor && i < y.n * 40) { const t = (i % y.n) * 3; if (k.oran < 0.73) for (let d = 0; d < 3; d++) k.bosEmek(); else if (k.oran < 0.79) k.bosEmek(); k.damga([y.yer[t], y.yer[t + 1], y.yer[t + 2]] as V3, [y.yon[t], y.yon[t + 1], y.yon[t + 2]] as V3, 0.12, 0.5); i += 97; }
      expect(k.oran).toBeGreaterThan(0.75);
      expect(k.oran).toBeLessThan(0.9);
    });
  });
}
