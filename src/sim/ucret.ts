/** Fiyatı oyuncu söyler: tamir ücretinde müşteriye, satışta Hikmet'e. Kötü sonuç yoktur; en geç üçüncü sözde anlaşılır. */
import { rastgele } from './rastgele';

export const SON_SOZ = 2;
/** Müşterinin tamir için vereceği en yüksek ücret. */
export const tamirUcreti = (isSayisi: number, tohum: number) => Math.round(12 + isSayisi * 3 + rastgele(tohum + 21)() * 12);

/** Sorarken gösterilen aralık. Üst sınır değerin kaç katı olduğunu ele vermesin diye oynar. */
export function aralik(deger: number, tohum: number): { enAz: number; enCok: number; ilk: number } {
  const enCok = Math.ceil((deger * (2.2 + rastgele(tohum + 5)() * 1.2)) / 5) * 5;
  return { enAz: 5, enCok, ilk: Math.max(5, Math.round(enCok / 20) * 5) };
}

/** `ucuz` ve `kabul`: anlaşıldı. `karsi`, `fahis`, `son`: `fiyat` karşı tekliftir. */
export interface Cevap { tur: 'ucuz' | 'kabul' | 'karsi' | 'fahis' | 'son'; fiyat: number }
export function cevap(deger: number, istenen: number, kacinci: number): Cevap {
  // Az isteyene üstünü tamamlar.
  if (istenen < deger * 0.6) return { tur: 'ucuz', fiyat: Math.ceil(deger * 0.65) };
  if (istenen <= deger) return { tur: 'kabul', fiyat: istenen };
  if (kacinci >= SON_SOZ) return { tur: 'son', fiyat: Math.round(deger * 0.9) };
  return istenen > deger * 1.6 ? { tur: 'fahis', fiyat: Math.round(deger * 0.7) } : { tur: 'karsi', fiyat: Math.round(deger * 0.85) };
}
