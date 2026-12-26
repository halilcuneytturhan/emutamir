/** Pazar türlerinin ortak takımı: yönler, tür tanımı, küçük parçalar. */
import type { Malzeme, Resim, V3 } from '../sim/yuzey';
import type { Esya } from './esya';
import { type Kit, M } from './kit';

export const D = Math.PI / 2, T = Math.PI * 2;
export const ON: V3 = [D, 0, 0], SAG: V3 = [0, 0, -D];
export type P2 = [number, number];

export interface C {
  k: Kit;
  /** Kaçıncı biçim. */
  f: number;
  /** a ile b arasında, tohuma bağlı oran. */
  o: (a: number, b: number) => number;
  /** Ana yüzey (boya ya da metal), metal aksam, ahşap, ikinci renk. */
  b: Malzeme; m: Malzeme; a: Malzeme; v: Malzeme;
  /** Yuvarlak gövdeye sarılan desen; düz renkse boş. */
  des: { resim?: Resim['ciz']; sar?: boolean };
}
export interface Tur {
  id: string;
  bicim: number;
  /** Ana yüzey boyalı mı, çıplak metal mi, ikisi dönüşümlü mü. */
  yuz: 'boya' | 'metal' | 'ikisi';
  /** Tokmakla düzelecek genişlikte sacı var. */
  sac?: boolean;
  imza: Esya['imza'];
  durus?: number;
  kur: (c: C) => void;
}

/** Kapalı üçgen kesit; `u` 0–1 dışına taşsa da döner. */
export const ucgen = (n: P2[]) => (u: number): P2 => {
  const t = (u - Math.floor(u)) * 3, i = Math.min(2, Math.floor(t)), q = t - i, p = n[i], r = n[(i + 1) % 3];
  return [p[0] + (r[0] - p[0]) * q, p[1] + (r[1] - p[1]) * q];
};
export const teker = (k: Kit, m: Malzeme, r: number, w: number, x: number, y: number, z: number) =>
  k.torna(M.lastik, [[0, -w / 2], [r, -w / 2], [r, w / 2], [0, w / 2]], { kose: w * 0.3, y: [x, y, z], d: ON }).torna(m, [[0, -w * 0.56], [r * 0.55, -w * 0.56], [r * 0.55, w * 0.56], [0, w * 0.56]], { kose: 0.02, y: [x, y, z], d: ON });
