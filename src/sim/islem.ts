export type Islem = 'sokme' | 'kazima' | 'kopuk' | 'yikama' | 'cekic' | 'boya' | 'takma' | 'vida' | 'parlatma';
/** İşlerin eşyadaki sırası; her eşya bir kısmını kullanır. */
export const SIRA: Islem[] = ['sokme', 'kazima', 'kopuk', 'yikama', 'cekic', 'boya', 'takma', 'vida', 'parlatma'];
type Elisi = 'vida' | 'takma' | 'sokme' | 'cekic';
export type FircaIslem = Exclude<Islem, Elisi>;
export const fircali = (i: Islem): i is FircaIslem => i !== 'vida' && i !== 'takma' && i !== 'sokme' && i !== 'cekic';
/** Aletsiz, çıplak elle yapılan işler. */
export type ElIslem = 'takma' | 'sokme';
export const elle = (i: Islem): i is ElIslem => i === 'takma' || i === 'sokme';
