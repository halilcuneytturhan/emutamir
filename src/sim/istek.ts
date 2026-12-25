/** Günün işi: bir müşteri, bildik bir eşyaya özel bir istekle gelir. Önce yazılmış hikâyeler, sonra türetilen istekler. */
import type { Musteri } from '../esya/hepsi';
import { acikYeni, ekHakKalan, ekHakVer, gunDoldu, sandikBitti, siradaki, type Icerik } from './erisim';
import type { Kayit } from './kayit';
import { rastgele } from './rastgele';

export const RENK = {
  kiremit: 0xbe4228, turuncu: 0xe0702a, hardal: 0xe0a035, sari: 0xf2cf45, krem: 0xfff0d6, zeytin: 0x6f7a3a, nane: 0x8fc7ad,
  petrol: 0x1f6a6a, gok: 0x7db4d8, mavi: 0x2f5d8a, murdum: 0x6b2f4a, gul: 0xd98a80, siyah: 0x2a2726,
} as const;
export type RenkId = keyof typeof RENK;
/** Pasın yerine geçen kir: çamur, tuz, is, reçel. */
export const KIRLER = ['camur', 'tuz', 'is', 'recel'] as const;
export type KirId = (typeof KIRLER)[number];

export interface Istek { no: number; kim: Musteri; esya: string; renk: RenkId | null; kir: KirId }

const h = (kim: Musteri, esya: string, renk: RenkId | null, kir: KirId) => ({ kim, esya, renk, kir });
/** Bölümler sırayla gelir; metinleri `metin.hikaye[kim]` içinde aynı sıradadır. Yalnız sandıktaki eşyalar kullanılır. */
export const HIKAYE = [
  h('kaptan', 'gazlambasi', 'sari', 'tuz'), h('nuri', 'calarsaat', 'turuncu', 'camur'), h('sukran', 'cezve', null, 'is'), h('defne', 'tramvay', 'nane', 'recel'), h('hikmet', 'daktilo', 'siyah', 'is'),
  h('kaptan', 'calarsaat', 'gok', 'tuz'), h('nuri', 'radyo', null, 'camur'), h('sukran', 'telefon', 'gul', 'is'), h('defne', 'bisikletzili', null, 'camur'), h('hikmet', 'dikismakinesi', 'murdum', 'is'),
  h('kaptan', 'fotomakinesi', null, 'tuz'), h('nuri', 'bisikletzili', null, 'camur'), h('sukran', 'utu', null, 'is'), h('defne', 'daktilo', 'hardal', 'recel'), h('hikmet', 'kahvedegirmeni', null, 'is'),
  h('kaptan', 'radyo', null, 'tuz'), h('nuri', 'tramvay', 'turuncu', 'camur'), h('sukran', 'dikismakinesi', 'krem', 'is'), h('defne', 'telefon', 'siyah', 'recel'), h('hikmet', 'utu', null, 'is'),
  h('kaptan', 'telefon', 'mavi', 'tuz'), h('nuri', 'fotomakinesi', null, 'camur'), h('sukran', 'kahvedegirmeni', null, 'is'), h('defne', 'gazlambasi', 'turuncu', 'is'), h('hikmet', 'daktilo', 'krem', 'is'),
  h('kaptan', 'dikismakinesi', 'mavi', 'tuz'), h('nuri', 'telefon', 'turuncu', 'camur'), h('sukran', 'radyo', null, 'is'), h('defne', 'fotomakinesi', null, 'recel'), h('hikmet', 'gazlambasi', 'siyah', 'is'),
  h('kaptan', 'cezve', null, 'tuz'), h('nuri', 'calarsaat', 'sari', 'camur'), h('sukran', 'tramvay', 'gul', 'is'), h('defne', 'telefon', 'sari', 'recel'), h('hikmet', 'daktilo', 'murdum', 'is'),
  h('kaptan', 'gazlambasi', 'gok', 'tuz'), h('nuri', 'radyo', null, 'camur'), h('sukran', 'daktilo', 'gul', 'is'), h('defne', 'dikismakinesi', 'turuncu', 'recel'), h('hikmet', 'fotomakinesi', null, 'is'),
];
export const KIMLER: Musteri[] = ['kaptan', 'nuri', 'sukran', 'defne', 'hikmet'];
const HUY: Record<Musteri, KirId> = { kaptan: 'tuz', nuri: 'camur', sukran: 'is', defne: 'recel', hikmet: 'is' };

/** `no`ıncı iş. Hikâyeler bitince rafta duran boyalı eşyalardan, şimdikinden başka bir renkle türetilir. */
export function istekKur(k: Kayit, no: number, boyali: string[]): Istek | null {
  if (no < HIKAYE.length) return { no, ...HIKAYE[no] };
  const l = k.raf.filter((b) => boyali.includes(b.esya));
  if (!l.length) return null;
  const r = rastgele(no * 7919 + 13), kim = KIMLER[no % KIMLER.length], son = k.gun?.son;
  const aday = l.length > 1 ? l.filter((b) => b.esya !== son) : l, b = aday[Math.floor(r() * aday.length)];
  const renkler = (Object.keys(RENK) as RenkId[]).filter((x) => x !== b.renk);
  return { no, kim, esya: b.esya, renk: renkler[Math.floor(r() * renkler.length)], kir: HUY[kim] };
}

/** Bugünün işi; ilk gün, bugünkü alındıysa ya da eşyası henüz rafta değilse yoktur. */
export function gununIsi(k: Kayit, boyali: string[], bugun: string): Istek | null {
  if (!k.raf.length || !(k.raf[0].tarih < bugun) || k.istek.tarih === bugun) return null;
  const s = istekKur(k, k.istek.no, boyali);
  return s && k.raf.some((b) => b.esya === s.esya) ? s : null;
}

/** Bugün beklemeden dinlenebilecek bölüm: günün işi yapıldıysa ya da hak dolduysa, sandıktan sonra, günde bir. */
export function erkenIsi(k: Kayit, i: Icerik, boyali: string[], usta: boolean, bugun: string): Istek | null {
  if (k.is || !sandikBitti(k, i) || k.istek.erken === bugun || !(k.istek.tarih === bugun || gunDoldu(k, i, usta, bugun))) return null;
  if (!usta && !ekHakKalan(k, bugun)) return null;
  return gununIsi({ ...k, istek: { ...k.istek, tarih: '' } }, boyali, bugun);
}
/** Bölüm öne alındı. Ücretsiz oyuncuda reklamın verdiği ek hak buna gider; Usta Kart'ta hak gerekmez. */
export function erkenVer(k: Kayit, usta: boolean, bugun: string): void {
  if (!usta) ekHakVer(k, bugun);
  k.istek = { no: k.istek.no, tarih: '', erken: bugun };
}

export interface Gelecek { esya: string; istek: Istek | null }
/** Zil çalınca gelecek: önce hiç yapılmamış eşya, sonra günün işi, en son eski müşteri. Hak dolduysa null. */
export function gelecek(k: Kayit, i: Icerik, boyali: string[], usta: boolean, bugun: string): Gelecek | null {
  if (sandikBitti(k, i) && !gunDoldu(k, i, usta, bugun) && !acikYeni(k, i, usta, bugun)) {
    const istek = gununIsi(k, boyali, bugun);
    if (istek) return { esya: istek.esya, istek };
  }
  const esya = siradaki(k, i, usta, bugun);
  return esya ? { esya, istek: null } : null;
}
