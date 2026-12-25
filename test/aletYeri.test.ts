import { describe, expect, it } from 'vitest';
import { bosYon, DEGME, gomulme, type Kesim } from '../src/sim/aletYeri';
import type { V3 } from '../src/sim/yuzey';

/** Yarıçapı 0,5 olan üstü açık boru: y -1..0. */
const boru = (() => {
  const l: number[] = [];
  for (let i = 0; i < 80; i++) for (let j = 0; j <= 25; j++) l.push(Math.cos((i / 80) * 6.2832) * 0.5, -j / 25, Math.sin((i / 80) * 6.2832) * 0.5);
  return Float32Array.from(l);
})();
const K: Kesim = [[0.2, 0.08], [1.3, 0.08]], b = (x: number, y: number, z: number): V3 => { const u = Math.hypot(x, y, z); return [x / u, y / u, z / u]; };

describe('aletin yeri', () => {
  const dip: V3 = [0, -0.6, -0.5];
  it('duvardan geçen sapı yakalar, ağızdan çıkanı bırakır', () => {
    expect(gomulme(boru, dip, b(0, 0, 1), K)).toBeGreaterThan(DEGME);
    expect(gomulme(boru, dip, b(0, 1, 0.45), K)).toBeLessThan(DEGME);
  });
  it('ilk açık yönü seçer; açık yön yoksa en az gömüleni', () => {
    expect(bosYon(boru, dip, [b(0, 0, 1), b(0, 0.2, 1), b(0, 1, 0.45), b(0, 1, 0.5)], 0, K)).toBe(2);
    expect(bosYon(boru, dip, [b(0, 0, 1)], 0, K)).toBe(0);
  });
});
