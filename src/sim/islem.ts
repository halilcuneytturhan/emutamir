export type Islem = 'kazima' | 'kopuk' | 'yikama' | 'vida' | 'takma' | 'boya' | 'parlatma';
export type FircaIslem = Exclude<Islem, 'vida' | 'takma'>;
export const fircali = (i: Islem): i is FircaIslem => i !== 'vida' && i !== 'takma';
