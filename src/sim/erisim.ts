/** Kim neyi ne zaman tamir edebilir. Saf mantık; mağazayı ve ekranı bilmez. */
import type { Kayit } from './kayit';

export const KOLI_ESYA = 3;
/** Ücretsiz oyuncunun günlük müşterisi: sandık bitene kadar üç, sonra bir. */
export const GUNLUK = { sandik: 3, sonra: 1 };
/** Araya reklam bu kadar eşyadan önce girmez. */
export const ARA_ESIGI = 3;
/** Reklam izleyerek bir günde kazanılabilecek ek hak. */
export const EK_HAK = 3;
export interface Icerik { sandik: string[]; koliler: { id: string; esyalar: string[] }[] }

const GUN = 86400000;
/** Yerel tarih, YYYY-AA-GG. */
export function tarihYaz(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function gunFarki(a: string, b: string): number {
  const f = (Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / GUN;
  return Number.isFinite(f) ? Math.round(f) : 0;
}

const bitti = (k: Kayit, e: string) => k.raf.some((b) => b.esya === e);
export const sandikBitti = (k: Kayit, i: Icerik) => i.sandik.every((e) => bitti(k, e));

/** Koli takvimi oyuncuya göredir: sandık bitince ya da Usta Kart alınınca başlar. */
export function koliBaslat(k: Kayit, i: Icerik, usta: boolean, bugun: string): boolean {
  if (k.koliBas || !(usta || sandikBitti(k, i))) return false;
  k.koliBas = bugun;
  return true;
}
/** Kolinin açılmasına kalan gün; 0 açık, null takvim başlamadı. */
export function koliKalan(k: Kayit, sira: number, bugun: string): number | null {
  return k.koliBas ? Math.max(0, sira * 7 - Math.max(0, gunFarki(k.koliBas, bugun))) : null;
}

export type Durum = 'bitti' | 'acik' | 'sirada' | 'usta' | 'bekliyor';
/** Kolideki bir eşyanın oyuncu için durumu. Kolinin ilk eşyası herkese açıktır. */
export function esyaDurumu(k: Kayit, i: Icerik, esya: string, usta: boolean, bugun: string): Durum {
  if (bitti(k, esya)) return 'bitti';
  if (i.sandik.includes(esya)) return usta || i.sandik.find((e) => !bitti(k, e)) === esya ? 'acik' : 'sirada';
  const n = i.koliler.findIndex((q) => q.esyalar.includes(esya));
  if (koliKalan(k, n, bugun) !== 0) return 'bekliyor';
  return usta || i.koliler[n].esyalar[0] === esya ? 'acik' : 'usta';
}

const gunluk = (k: Kayit, bugun: string) => (k.gun?.tarih === bugun ? k.gun.say : 0);
const ek = (k: Kayit, bugun: string) => (k.gun?.tarih === bugun ? k.gun.ek : 0);
export const gunlukHak = (k: Kayit, i: Icerik) => (sandikBitti(k, i) ? GUNLUK.sonra : GUNLUK.sandik);
/** Ücretsiz oyuncunun günlük hakkı doldu mu? */
export const gunDoldu = (k: Kayit, i: Icerik, usta: boolean, bugun: string) => !usta && gunluk(k, bugun) >= gunlukHak(k, i) + ek(k, bugun);
export const ekHakKalan = (k: Kayit, bugun: string) => Math.max(0, EK_HAK - ek(k, bugun));
/** Reklam sonuna kadar izlendi: bugün bir eşya daha. */
export function ekHakVer(k: Kayit, bugun: string): void {
  if (ekHakKalan(k, bugun)) k.gun = { tarih: bugun, say: gunluk(k, bugun), son: k.gun?.son ?? '', ek: ek(k, bugun) + 1 };
}

/** Açık kolilerde hiç yapılmamış ilk eşya. */
export function acikYeni(k: Kayit, i: Icerik, usta: boolean, bugun: string): string | null {
  for (const q of i.koliler) for (const e of q.esyalar) if (esyaDurumu(k, i, e, usta, bugun) === 'acik') return e;
  return null;
}

/** Zil çalınca gelecek eşya; bugünlük hak bittiyse null. */
export function siradaki(k: Kayit, i: Icerik, usta: boolean, bugun: string): string | null {
  if (gunDoldu(k, i, usta, bugun)) return null;
  const s = i.sandik.find((e) => !bitti(k, e));
  if (s) return s;
  const y = acikYeni(k, i, usta, bugun);
  if (y) return y;
  // Yeni eşya kalmadı: en az gelen, en eski müşteri geri döner.
  const son = k.gun?.son;
  const l = k.raf.filter((b) => b.esya !== son || k.raf.length === 1);
  return l.reduce((a, b) => (b.kac < a.kac ? b : a)).esya;
}

/** Yıllık kartın, on iki ay aylık ödemeye göre yüzde kaç az tuttuğu; aşağı yuvarlanır, kazanç yoksa 0. */
export const tasarruf = (yil: number, ay: number) => (yil > 0 && ay > 0 ? Math.max(0, Math.floor((1 - yil / (ay * 12)) * 100)) : 0);

/** İş tezgâha alındığında günün hakkı düşer. */
export function basladi(k: Kayit, esya: string, bugun: string): void {
  k.gun = { tarih: bugun, say: gunluk(k, bugun) + 1, son: esya, ek: ek(k, bugun) };
}
