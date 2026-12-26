import { HIKAYE, KIMLER, type Istek } from '../sim/istek';
import en from './en';
import { kimlikOku } from '../esya/pazar';
import tr, { type Metin } from './tr';

/** Etkin dilin metinleri. Dil, arayüz kurulmadan önce seçilir. */
export const metin: Metin = { ...tr };
/** Günün işinin cümleleri; hikâye bitince genel sözler sırayla döner. */
export function istekMetni(i: Istek): { dert: string[]; teslim: string[]; yarin: string } {
  const n = Math.floor(i.no / KIMLER.length), g = metin.genel[i.kim];
  const b = i.no < HIKAYE.length ? metin.hikaye[i.kim][n] : g[n % g.length];
  return { dert: [b[0], b[1]], teslim: [b[2], b[3]], yarin: b[4] };
}
/** Eşyanın adı ve raftaki hikâyesi; bit pazarından çıkan da olabilir. */
export function esyaYazi(id: string): { ad: string; hikaye: string } {
  const q = kimlikOku(id);
  if (!q) return { ad: metin.esya[id][0], hikaye: metin.esya[id][5] };
  const t = metin.pz.tur[q.tur], y = metin.pz.yine;
  return { ad: t.bicim[q.bicim], hikaye: q.no ? y[(q.no + q.tohum) % y.length] : t.hikaye };
}
export type Dil = 'tr' | 'en';
export const cihazDili = (): Dil => (navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en');
export function dilSec(d: Dil): void {
  Object.assign(metin, d === 'en' ? en : tr);
  document.documentElement.lang = d;
}
