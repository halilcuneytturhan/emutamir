/** Büyüyen dükkân: her tamir sayılır, dükkâna kalıcı ve ücretsiz eşya gelir. Hiçbiri geri alınmaz. */
import type { Kayit } from './kayit';

export const ODUL_KIMLIK = ['nazar', 'cay', 'saat', 'sardunya', 'belge', 'lamba', 'kilim', 'takvim', 'kanarya', 'heykel'] as const;
export type OdulId = (typeof ODUL_KIMLIK)[number];
/** Kaçıncı tamirde geldiği; ilk oturumda sık, günde bir eşyaya düşünce haftada bir kadar. */
export const ODULLER: { id: OdulId; kac: number }[] = [1, 3, 6, 9, 12, 15, 19, 24, 30, 37].map((kac, i) => ({ id: ODUL_KIMLIK[i], kac }));
/** Rütbelerin başladığı tamir sayısı; adları metinde. */
export const RUTBE = [0, 6, 12, 24, 37];

/** Aynı eşyanın yeniden tamiri de, bit pazarından çıkanlar da sayılır. */
export const tamirSayisi = (k: Kayit) => k.raf.reduce((a, b) => a + b.kac, 0) + k.pazar.biten;
export const rutbe = (n: number) => RUTBE.filter((x) => n >= x).length - 1;
export const gelenler = (n: number) => ODULLER.filter((o) => o.kac <= n).map((o) => o.id);
export const yeniOdul = (n: number): OdulId | null => ODULLER.find((o) => o.kac === n)?.id ?? null;

/** Sıradaki ödül, ona kalan tamir ve önceki ödülden bu yana alınan yol (0..1). Hepsi geldiyse null. */
export function sonrakiOdul(n: number): { id: OdulId; kalan: number; oran: number } | null {
  const i = ODULLER.findIndex((o) => o.kac > n);
  if (i < 0) return null;
  const once = i ? ODULLER[i - 1].kac : 0;
  return { id: ODULLER[i].id, kalan: ODULLER[i].kac - n, oran: (n - once) / (ODULLER[i].kac - once) };
}
