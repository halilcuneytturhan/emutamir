/** Oyuncu yokken ne haber verileceği. Saf mantık; bildirimi `src/bildirim.ts` kurar. */
import { koliKalan, type Icerik } from './erisim';
import { gelecek, type Istek } from './istek';
import { pazarMi } from '../esya/pazar';
import type { Kayit } from './kayit';

/** `gun`: bugünden kaç gün sonra. */
export type Haber = { gun: number } & ({ tur: 'musteri'; esya: string } | { tur: 'istek'; istek: Istek } | { tur: 'yarim'; esya: string; /** Topak daha kırılmadı; ne olduğu söylenmez. */ kapali?: boolean } | { tur: 'koli'; koli: string } | { tur: 'sessiz'; kac: number });

/** `bugun`den n gün sonrası, YYYY-AA-GG. */
export function gunEkle(bugun: string, n: number): string {
  return new Date(Date.parse(`${bugun}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
}

/** Yarın zil çalınca gelecek. */
export const yarinki = (k: Kayit, i: Icerik, boyali: string[], usta: boolean, bugun: string) => gelecek(k, i, boyali, usta, gunEkle(bugun, 1));

/** Günde en çok bir haber: yarın, üçüncü ve yedinci gün; sonrası sessizlik. Yeni koli açılan gün onu söyler. */
export function haberler(k: Kayit, i: Icerik, boyali: string[], usta: boolean, bugun: string): Haber[] {
  const l: Haber[] = [];
  const y = yarinki(k, i, boyali, usta, bugun);
  if (k.is) l.push({ gun: 1, tur: 'yarim', esya: k.is.esya, ...(pazarMi(k.is.esya) && !k.is.adim ? { kapali: true } : {}) });
  else if (y) l.push(y.istek ? { gun: 1, tur: 'istek', istek: y.istek } : { gun: 1, tur: 'musteri', esya: y.esya });
  l.push({ gun: 3, tur: 'sessiz', kac: 3 }, { gun: 7, tur: 'sessiz', kac: 7 });
  i.koliler.forEach((q, n) => {
    const gun = koliKalan(k, n, bugun);
    if (gun === null || gun < 1 || gun > 7) return;
    const h: Haber = { gun, tur: 'koli', koli: q.id }, s = l.findIndex((x) => x.gun === gun);
    if (s < 0) l.push(h); else l[s] = h;
  });
  return l.sort((a, b) => a.gun - b.gun);
}
