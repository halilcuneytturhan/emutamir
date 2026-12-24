/** Vida başını eşyanın gerçek yüzeyine oturtur. */
import type { VidaYeri } from '../esya/esya';
import type { V3, Yuzey } from './yuzey';

/** Vida başının ekrandaki yarıçapı; küçük vidalar da parmakla bulunabilsin. */
export const vidaBoy = (r: number) => Math.max(0.085, r * 1.15);

/**
 * Tasarımda yazılan yer yaklaşıktır; bombeli yüzeyde vida yarı gömülü kalıyordu.
 * Başın altındaki yüzeyin eğimi ve en yüksek yeri bulunur, vida oraya taşınır.
 */
export function vidaOturt(y: Yuzey, v: VidaYeri): VidaYeri {
  const R = vidaBoy(v.r), PAY = 0.2;
  const topla = (yer: V3, yon: V3, yaricap: number, esik: number, kalin: number) => {
    const l: { h: number; q: number; i: number }[] = [];
    for (let i = 0; i < y.n * 3; i += 3) {
      const dx = y.yer[i] - yer[0], dy = y.yer[i + 1] - yer[1], dz = y.yer[i + 2] - yer[2];
      const h = dx * yon[0] + dy * yon[1] + dz * yon[2];
      if (Math.abs(h) > kalin) continue;
      const q = dx * dx + dy * dy + dz * dz - h * h;
      if (q > yaricap * yaricap || y.yon[i] * yon[0] + y.yon[i + 1] * yon[1] + y.yon[i + 2] * yon[2] < esik) continue;
      l.push({ h, q, i });
    }
    return l;
  };
  const tasi = (p: V3, n: V3, h: number): V3 => [p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h];
  const l = topla(v.yer, v.yon, R, 0.5, PAY);
  if (!l.length) return v;
  const ust = Math.max(...l.filter((a) => a.q <= Math.max(R * R * 0.12, Math.min(...l.map((b) => b.q)))).map((a) => a.h));
  const n: V3 = [0, 0, 0];
  for (const a of l) if (Math.abs(a.h - ust) < R) for (let e = 0; e < 3; e++) n[e] += y.yon[a.i + e];
  const b = Math.hypot(...n) || 1, yon: V3 = [n[0] / b, n[1] / b, n[2] / b], yer = tasi(v.yer, v.yon, ust);
  const son = topla(yer, yon, R * 0.85, 0.5, R).map((a) => a.h);
  return { yer: tasi(yer, yon, son.length ? Math.max(0, ...son) : 0), yon, r: v.r };
}
