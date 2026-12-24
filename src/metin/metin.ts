import en from './en';
import tr, { type Metin } from './tr';

/** Etkin dilin metinleri. Dil, arayüz kurulmadan önce seçilir. */
export const metin: Metin = { ...tr };
export type Dil = 'tr' | 'en';
export const cihazDili = (): Dil => (navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en');
export function dilSec(d: Dil): void {
  Object.assign(metin, d === 'en' ? en : tr);
  document.documentElement.lang = d;
}
