import type { Islem } from '../sim/kir';
import type { V3, Yama } from '../sim/yuzey';

export interface Esya {
  id: string;
  yamalar: Yama[];
  /** Dönme merkezi, eşya uzayında. */
  merkez: V3;
  durus: number;
  islemler: Islem[];
}
