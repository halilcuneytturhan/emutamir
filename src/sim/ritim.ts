/**
 * Oyuncunun eline göre hafif ayar: hızlı ele fırça biraz ince, yavaş ele biraz geniş gelir.
 * Kaybetmek yoktur, yalnız işin süresi birbirine yaklaşır. Parmağın değmediği süre sayılmaz;
 * telefonu bırakıp giden oyuncu yavaş sayılmaz.
 */
const EN_AZ = 0.8, EN_COK = 1.2;
/** Fırçalı bir işin olağan süresi (sn, yalnız parmak eşyadayken). */
export const OLAGAN = 22;
/** Bundan kısa ölçüm (yarım kalan işin sonu) bir şey anlatmaz. */
const ANLAMLI = 4;

export const ritimSinirla = (x: number) => (Number.isFinite(x) ? Math.min(EN_COK, Math.max(EN_AZ, x)) : 1);
/** Bir iş bitti: ölçü yavaşça kayar, tek iş oyunu değiştirmez. */
export function ritimOlc(ritim: number, saniye: number): number {
  return saniye < ANLAMLI ? ritim : ritimSinirla(ritim + (ritimSinirla(OLAGAN / saniye) - ritim) * 0.25);
}
/** Fırçanın genişlik ve güç çarpanı: hızlıda 0,9, yavaşta 1,16. */
export const ritimPayi = (ritim: number) => (ritim > 1 ? 1 - (ritim - 1) * 0.5 : 1 + (1 - ritim) * 0.8);
