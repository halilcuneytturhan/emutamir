/** Kayıt biçimi. Bozuk ya da eski kayıt oyunu asla durdurmaz, okunabilen kısmı alınır. */
import type { Islem } from './kir';

export interface YarimIs { esya: string; tohum: number; adim: number; veri: string | null }
export interface BitenEsya { esya: string; tohum: number; tarih: string; kac: number }
export interface Kayit {
  surum: 1;
  is: YarimIs | null;
  raf: BitenEsya[];
  ayar: { ses: boolean; muzik: boolean; titresim: boolean };
  /** Gösterilmiş öğretici adımları. */
  ogrenildi: string[];
}

export const ISLEMLER: Islem[] = ['kazima', 'kopuk', 'yikama', 'parlatma'];

export function bosKayit(): Kayit {
  return { surum: 1, is: null, raf: [], ayar: { ses: true, muzik: true, titresim: true }, ogrenildi: [] };
}

type Nesne = Record<string, unknown>;
const nesne = (x: unknown): Nesne | null => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Nesne) : null);
const tam = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;

export function kayitOku(metin: string | null, esyalar: Record<string, { islemler: Islem[] }>): Kayit {
  const k = bosKayit();
  if (!metin) return k;
  let h: Nesne | null;
  try { h = nesne(JSON.parse(metin)); } catch { return k; }
  if (!h) return k;
  const var_ = (e: unknown): e is string => typeof e === 'string' && Object.hasOwn(esyalar, e);
  if (Array.isArray(h.raf)) {
    for (const x of h.raf) {
      const b = nesne(x);
      if (!b || !var_(b.esya) || k.raf.some((r) => r.esya === b.esya)) continue;
      k.raf.push({
        esya: b.esya,
        tohum: tam(b.tohum) ? b.tohum : 1,
        tarih: typeof b.tarih === 'string' ? b.tarih : '',
        kac: tam(b.kac) ? Math.max(1, b.kac) : 1,
      });
    }
  }
  const i = nesne(h.is);
  if (i && var_(i.esya) && tam(i.tohum) && tam(i.adim) && i.adim <= esyalar[i.esya].islemler.length) {
    k.is = { esya: i.esya, tohum: i.tohum, adim: i.adim, veri: typeof i.veri === 'string' ? i.veri : null };
  }
  const a = nesne(h.ayar);
  if (a) for (const s of ['ses', 'muzik', 'titresim'] as const) if (typeof a[s] === 'boolean') k.ayar[s] = a[s];
  if (Array.isArray(h.ogrenildi)) k.ogrenildi = h.ogrenildi.filter((x): x is string => typeof x === 'string');
  return k;
}

/** Biten eşyayı rafa koyar; aynı eşya ikinci kez gelirse sayacı artar. */
export function rafaKoy(k: Kayit, esya: string, tohum: number, tarih: string): BitenEsya {
  let b = k.raf.find((r) => r.esya === esya);
  if (b) { b.kac++; b.tohum = tohum; } else {
    b = { esya, tohum, tarih, kac: 1 };
    k.raf.push(b);
  }
  k.is = null;
  return b;
}

export function b64Yaz(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096));
  return btoa(s);
}

export function b64Oku(s: string): Uint8Array | null {
  try { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); } catch { return null; }
}
