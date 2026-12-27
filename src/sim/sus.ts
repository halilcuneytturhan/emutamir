/** Dükkân süsleri: hangisi herkese açık, hangisi Usta Kart'la. */
import type { Sus } from './kayit';

/** Krem, şeftali, fıstık herkese; adaçayı, gül kurusu, gece mavisi, çizgili ve çiçekli kâğıt Usta Kart'la. Sıra kayıttadır, değişmez. */
export const DUVAR_SAYI = 8;
export const ACIK_DUVAR = [0, 4, 5];
export const KARTLI = ['isik', 'kedi', 'balik'] as const;

/** Dükkânda görünecek olan. Kart biterse seçim silinmez, yalnız görünmez. */
export function gorunenSus(s: Sus, usta: boolean): Sus {
  return usta ? s : { duvar: ACIK_DUVAR.includes(s.duvar) ? s.duvar : 0, isik: false, kedi: false, balik: false, bayrak: s.bayrak };
}
