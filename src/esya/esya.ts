import type { Islem } from '../sim/islem';
import type { V3, Yama } from '../sim/yuzey';

export interface Cam { yama: Yama; renk: number }
export interface VidaYeri { yer: V3; yon: V3; r: number }
/** Takılacak parça; sırası yamalardaki `parca` numarasının bir eksiğidir. */
export interface Parca { merkez: V3; yon: V3; boy: number }

export interface Esya {
  id: string;
  yamalar: Yama[];
  camlar: Cam[];
  /** Dönme merkezi, eşya uzayında. */
  merkez: V3;
  /** En alt noktası ve dış ölçüleri. */
  alt: number;
  boyut: V3;
  durus: number;
  islemler: Islem[];
  vidalar: VidaYeri[];
  parcalar: Parca[];
  /** Bitince çıkardığı ses. */
  imza: 'tok' | 'zil' | 'telefon' | 'radyo' | 'tiktak' | 'daktilo' | 'deklansor' | 'cark' | 'gong' | 'duduk' | 'buhar' | 'plak' | 'dalga' | 'kasa' | 'motor' | 'kaynar';
}
