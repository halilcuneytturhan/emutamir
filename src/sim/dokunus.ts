import type { Malzeme } from './yuzey';

/** Yüzey elin altında ne kadar sert: 1 sac ve cam, 0 keçe. Fırça ve bez sesi buna göre değişir. */
export function sertlik(m: Malzeme): number {
  if (m.metal > 0.5) return 1;
  // Emaye ve bakalit kaygandır; ahşap, deri, lastik ve keçe pürüzlendikçe boğuklaşır.
  return Math.max(0, Math.min(0.85, 1 - (m.parlak - 0.12) * 2.6));
}
