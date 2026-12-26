export type Islem = 'kabuk' | 'sokme' | 'kazima' | 'kopuk' | 'yikama' | 'cekic' | 'boya' | 'takma' | 'vida' | 'parlatma';
/** İşlerin eşyadaki sırası; her eşya bir kısmını kullanır. */
export const SIRA: Islem[] = ['kabuk', 'sokme', 'kazima', 'kopuk', 'yikama', 'cekic', 'boya', 'takma', 'vida', 'parlatma'];
type Elisi = 'kabuk' | 'vida' | 'takma' | 'sokme' | 'cekic';
export type FircaIslem = Exclude<Islem, Elisi>;
export const fircali = (i: Islem): i is FircaIslem => i !== 'kabuk' && i !== 'vida' && i !== 'takma' && i !== 'sokme' && i !== 'cekic';
/** Aletsiz, çıplak elle yapılan işler. */
export type ElIslem = 'takma' | 'sokme';
export const elle = (i: Islem): i is ElIslem => i === 'takma' || i === 'sokme';
/** Panodaki aletler. Kabuk da tokmakla kırılır, ayrı aleti yoktur. */
export type AletIslem = Exclude<Islem, ElIslem | 'kabuk'>;
export const aracOf = (i: Exclude<Islem, ElIslem>): AletIslem => (i === 'kabuk' ? 'cekic' : i);
