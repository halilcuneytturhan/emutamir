/** Kimliğinden eşya: elle yapılmış koleksiyondan ya da bit pazarından. */
import type { Esya } from './esya';
import { ESYALAR } from './hepsi';
import { pazarEsyasi, pazarMi } from './pazar';

export { pazarMi };
export function esyaBul(id: string): Esya {
  const e = Object.hasOwn(ESYALAR, id) ? ESYALAR[id] : pazarEsyasi(id);
  if (!e) throw new Error(`Bilinmeyen eşya: ${id}`);
  return e;
}
