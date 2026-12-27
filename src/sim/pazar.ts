/** Bit pazarı: hangi topak çıkar, kim ne zaman alır, eşya kaça gider, para neye yarar. Para yalnız oyunda kazanılır. */
import { kimlikOku, kimlikYaz, pazarEsyasi, TURLER } from '../esya/pazar';
import type { Kayit } from './kayit';
import { rastgele } from './rastgele';

/** Pazar bu kadar eşya rafa girince kurulur; oyuncu önce işi öğrenir. */
export const PAZAR_ESIGI = 3;
export const TOPAK = 3;
export interface PazarEsya { esya: string; tohum: number; tarih: string }
export type MalId = 'nane' | 'gul' | 'altin' | 'cizgili' | 'puanli' | 'gece' | 's_kiremit' | 's_mavi' | 's_yesil' | 's_altin' | 's_siyah' | 's_mor';
export type MalTur = 'legen' | 'sap';
/** Hikmet'in tezgâh altı: leğenler ve alet sapları. */
export const MALLAR: { id: MalId; tur: MalTur; fiyat: number; renk: number; ikinci: number }[] = [
  { id: 'nane', tur: 'legen', fiyat: 60, renk: 0xa9d3b8, ikinci: 0xfff0d6 },
  { id: 's_kiremit', tur: 'sap', fiyat: 80, renk: 0xb23a22, ikinci: 0xf6b840 },
  { id: 'gul', tur: 'legen', fiyat: 120, renk: 0xe3a39a, ikinci: 0x86261a },
  { id: 's_mavi', tur: 'sap', fiyat: 160, renk: 0x2f5d8a, ikinci: 0xfff0d6 },
  { id: 'cizgili', tur: 'legen', fiyat: 200, renk: 0xfff0d6, ikinci: 0xbe4228 },
  { id: 's_yesil', tur: 'sap', fiyat: 240, renk: 0x4b6b3a, ikinci: 0xf6b840 },
  { id: 'puanli', tur: 'legen', fiyat: 300, renk: 0xbe4228, ikinci: 0xfff0d6 },
  { id: 's_siyah', tur: 'sap', fiyat: 340, renk: 0x2a2726, ikinci: 0xc9a14a },
  { id: 'gece', tur: 'legen', fiyat: 400, renk: 0x24405e, ikinci: 0xf6b840 },
  { id: 's_mor', tur: 'sap', fiyat: 450, renk: 0x6b2f45, ikinci: 0xfff0d6 },
  { id: 's_altin', tur: 'sap', fiyat: 600, renk: 0xe0a83a, ikinci: 0x86261a },
  { id: 'altin', tur: 'legen', fiyat: 800, renk: 0xe2a93c, ikinci: 0xb87a1e },
];
export const malBul = (id: string | null) => MALLAR.find((m) => m.id === id) ?? null;

export interface Pazar {
  para: number;
  /** Son topağın alındığı gün. */
  tarih: string;
  /** Oyuncunun pazar tohumu; aynı günde iki oyuncu başka şey bulur. */
  tohum: number;
  /** Bugüne kadar alınan topak. */
  no: number;
  /** Tür başına: kaç kez çıktı, en son kaçıncı topakta. */
  tur: Record<string, [number, number]>;
  /** Tamir edilen, satılsa da. */
  biten: number;
  raf: PazarEsya[];
  mal: MalId[];
  legen: MalId | null;
  sap: MalId | null;
  /** İlk gümüş alındı; sonrakiler Usta Kart'a ayrılır. */
  nadir?: true;
}
export const bosPazar = (): Pazar => ({ para: 0, tarih: '', tohum: 0, no: 0, tur: {}, biten: 0, raf: [], mal: [], legen: null, sap: null });

export const pazarAcik = (k: Kayit) => k.raf.length >= PAZAR_ESIGI;
/** Ücretsiz oyuncuya günde bir topak; müşterilerin günlük hakkından yemez. */
export const topakHakki = (k: Kayit, usta: boolean, bugun: string) => pazarAcik(k) && (usta || k.pazar.tarih !== bugun);

/**
 * Bugünkü tezgâh: en az çıkmış türlerden üç ayrı topak. Bütün türler bir kez çıkmadan hiçbiri yinelenmez;
 * turun sonunda kalan tür üçten azsa tezgâhta o kadar topak durur. Yinelenen tür başka biçim ve renkte gelir.
 */
export function tezgah(p: Pazar): string[] {
  const r = rastgele(p.tohum * 31 + p.no * 7919 + 13), kac = (t: string) => p.tur[t]?.[0] ?? 0, son = (t: string) => p.tur[t]?.[1] ?? -1;
  const az = Math.min(...TURLER.map((t) => kac(t.id))), l = TURLER.map((t) => t.id).filter((t) => kac(t) === az);
  // Yeni tur başlarken bir önceki turun son çıkanları hemen dönmesin.
  const uzak = az && l.length > 12 ? [...l].sort((a, b) => son(a) - son(b)).slice(0, Math.max(TOPAK, l.length - 8)) : l;
  const s = uzak.map((t) => ({ t, q: r() })).sort((a, b) => a.q - b.q).slice(0, TOPAK).map((x) => x.t);
  return s.map((t) => kimlikYaz(t, kac(t), 1 + Math.floor(r() * 1e9)));
}

/** Topak tezgâha alındı. */
export function topakAl(k: Kayit, id: string, bugun: string): void {
  const p = k.pazar, t = kimlikOku(id)!.tur;
  p.no++;
  p.tur[t] = [(p.tur[t]?.[0] ?? 0) + 1, p.no];
  p.tarih = bugun;
  if (kimlikOku(id)!.nadir) p.nadir = true;
}
/** Gümüş topak: ilki herkese, sonrakiler Usta Kart'a. Tezgâhta başka topak yoksa kimse boş dönmez. */
export const nadirKilitli = (k: Kayit, id: string, usta: boolean) =>
  !usta && !!k.pazar.nadir && !!kimlikOku(id)?.nadir && tezgah(k.pazar).some((t) => !kimlikOku(t)!.nadir);

export const bulunan = (p: Pazar) => TURLER.filter((t) => p.tur[t.id]).length;

/** Hikmet'in çıkacağı en yüksek fiyat; oyuncu fiyatı kendisi söyler (`sim/ucret.ts`). */
export function deger(id: string): number {
  const q = kimlikOku(id)!, e = pazarEsyasi(id)!, r = rastgele(q.tohum + 3);
  return Math.round((26 + e.islemler.length * 4 + r() * 18) * (q.nadir ? 3 : 1));
}

export function pazarRafa(k: Kayit, id: string, tohum: number, bugun: string): PazarEsya {
  const v = k.pazar.raf.find((b) => b.esya === id);
  if (v) return v;
  const b = { esya: id, tohum, tarih: bugun };
  k.pazar.raf.push(b);
  k.pazar.biten++;
  k.is = null;
  return b;
}
/** Tezgâhtan ya da raftan satış. */
export function sat(k: Kayit, id: string, fiyat: number): void {
  const n = k.pazar.raf.findIndex((b) => b.esya === id);
  if (n >= 0) k.pazar.raf.splice(n, 1); else { k.pazar.biten++; k.is = null; }
  k.pazar.para += fiyat;
}

/** Alınmamışsa alır, alınmışsa takar ya da çıkarır. Para yetmezse false. */
export function malSec(k: Kayit, id: MalId): boolean {
  const p = k.pazar, m = malBul(id)!;
  if (!p.mal.includes(id)) {
    if (p.para < m.fiyat) return false;
    p.para -= m.fiyat;
    p.mal.push(id);
    p[m.tur] = id;
  } else p[m.tur] = p[m.tur] === id ? null : id;
  return true;
}
