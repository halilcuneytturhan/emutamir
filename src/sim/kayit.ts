/** Kayıt biçimi. Bozuk ya da eski kayıt oyunu asla durdurmaz, okunabilen kısmı alınır. */
import type { Musteri } from '../esya/hepsi';
import { kimlikOku, pazarEsyasi } from '../esya/pazar';
import type { Islem } from './islem';
import { ritimSinirla } from './ritim';
import { DUVAR_SAYI } from './sus';
import { KIMLER, KIRLER, RENK, type Istek, type KirId, type RenkId } from './istek';
import { bosPazar, malBul, type MalId, type Pazar } from './pazar';

export interface YarimIs { esya: string; tohum: number; adim: number; veri: string | null; /** Sıradaki işin adı; eşyanın iş listesi değişirse yeri bundan bulunur. */ islem?: Islem; /** Günün işiyse. */ istek?: Istek; /** Ücreti alındı; oyun kapanıp açılırsa ikinci kez alınmaz. */ odendi?: true }
export interface BitenEsya { esya: string; tohum: number; tarih: string; kac: number; /** Son istekte boyandığı renk; yoksa kendi rengi. */ renk?: RenkId }
/** `bayrak` ve ilk duvarlar herkese açık, kalanı Usta Kart'la (`sim/sus.ts`). */
export interface Sus { duvar: number; isik: boolean; kedi: boolean; balik: boolean; bayrak: boolean }
export interface Kayit {
  surum: 1;
  is: YarimIs | null;
  raf: BitenEsya[];
  ayar: { ses: boolean; muzik: boolean; titresim: boolean; bildirim: boolean };
  /** Gösterilmiş öğretici adımları. */
  ogrenildi: string[];
  dil: 'tr' | 'en' | null;
  /** Son bilinen abonelik; mağaza cevap verene kadar geçerlidir. */
  usta: boolean;
  /** Koli takviminin başladığı gün. */
  koliBas: string | null;
  /** `ek`: o gün reklam izleyerek kazanılan haklar. */
  gun: { tarih: string; say: number; son: string; ek: number } | null;
  /** `no`: biten iş sayısı, sıradaki bölüm. `tarih`: son işin alındığı gün. */
  istek: { no: number; tarih: string; /** Bir sonraki bölümün öne alındığı gün. */ erken?: string };
  /** Oyuncunun eli: 1 olağan, üstü hızlı, altı yavaş (`sim/ritim.ts`). */
  ritim: number;
  /** Haber verme önerisi kendiliğinden bir kez çıkar. */
  haberSoruldu: boolean;
  sus: Sus;
  pazar: Pazar;
}

export function bosKayit(): Kayit {
  return { surum: 1, is: null, raf: [], ayar: { ses: true, muzik: true, titresim: true, bildirim: false }, ogrenildi: [], dil: null, usta: false, koliBas: null, gun: null, istek: { no: 0, tarih: '' }, ritim: 1, haberSoruldu: false, sus: { duvar: 0, isik: true, kedi: true, balik: true, bayrak: false }, pazar: bosPazar() };
}

type Nesne = Record<string, unknown>;
const nesne = (x: unknown): Nesne | null => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Nesne) : null);
const tam = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;

/** Kaldığı iş, bugünkü listede. İş listesi değişmiş eşyanın yarım kalan adımı güvenilmezse eşya baştan başlar; biten iş bitmiş kalır. */
function yeriniBul(l: Islem[], adim: number, ad: unknown): number {
  if (adim >= l.length) return l.length;
  if (typeof ad === 'string') return Math.max(0, l.indexOf(ad as Islem));
  return l.includes('kabuk') || l.includes('sokme') || l.includes('cekic') ? 0 : adim;
}

const renkMi = (x: unknown): x is RenkId => typeof x === 'string' && Object.hasOwn(RENK, x);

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
        ...(renkMi(b.renk) ? { renk: b.renk } : {}),
      });
    }
  }
  const i = nesne(h.is);
  const isler = i && typeof i.esya === 'string' ? (var_(i.esya) ? esyalar[i.esya] : pazarEsyasi(i.esya))?.islemler : null;
  if (i && typeof i.esya === 'string' && isler && tam(i.tohum) && tam(i.adim) && i.adim <= isler.length) {
    const l = isler, adim = yeriniBul(l, i.adim, i.islem), ayni = i.islem === undefined ? adim === i.adim : l[adim] === i.islem;
    k.is = { esya: i.esya, tohum: i.tohum, adim, veri: ayni && typeof i.veri === 'string' ? i.veri : null, ...(l[adim] && i.islem !== undefined ? { islem: l[adim] } : {}) };
    if (i.odendi === true) k.is.odendi = true;
    const s = nesne(i.istek);
    if (s && tam(s.no) && KIMLER.includes(s.kim as Musteri) && KIRLER.includes(s.kir as KirId) && (s.renk === null || renkMi(s.renk)))
      k.is.istek = { no: s.no, kim: s.kim as Musteri, esya: i.esya, renk: s.renk, kir: s.kir as KirId };
  }
  const a = nesne(h.ayar);
  if (a) for (const s of ['ses', 'muzik', 'titresim', 'bildirim'] as const) if (typeof a[s] === 'boolean') k.ayar[s] = a[s];
  if (Array.isArray(h.ogrenildi)) k.ogrenildi = h.ogrenildi.filter((x): x is string => typeof x === 'string');
  if (h.dil === 'tr' || h.dil === 'en') k.dil = h.dil;
  k.usta = h.usta === true;
  if (typeof h.ritim === 'number') k.ritim = ritimSinirla(h.ritim);
  k.haberSoruldu = h.haberSoruldu === true;
  const gunMu = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
  if (gunMu(h.koliBas)) k.koliBas = h.koliBas;
  const g = nesne(h.gun);
  if (g && gunMu(g.tarih) && tam(g.say)) k.gun = { tarih: g.tarih, say: g.say, son: var_(g.son) ? g.son : '', ek: tam(g.ek) ? g.ek : 0 };
  const q = nesne(h.istek);
  if (q && tam(q.no)) k.istek = { no: q.no, tarih: gunMu(q.tarih) ? q.tarih : '', ...(gunMu(q.erken) ? { erken: q.erken } : {}) };
  const s = nesne(h.sus);
  if (s) {
    if (tam(s.duvar) && s.duvar < DUVAR_SAYI) k.sus.duvar = s.duvar;
    for (const q of ['isik', 'kedi', 'balik', 'bayrak'] as const) if (typeof s[q] === 'boolean') k.sus[q] = s[q];
  }
  pazarOku(nesne(h.pazar), k.pazar, gunMu);
  return k;
}

function pazarOku(h: Nesne | null, p: Pazar, gunMu: (x: unknown) => x is string): void {
  if (!h) return;
  for (const a of ['para', 'tohum', 'no', 'biten'] as const) if (tam(h[a])) p[a] = h[a];
  if (h.nadir === true) p.nadir = true;
  if (gunMu(h.tarih)) p.tarih = h.tarih;
  for (const [t, v] of Object.entries(nesne(h.tur) ?? {})) if (kimlikOku(`pz_${t}_0_1`) && Array.isArray(v) && tam(v[0]) && tam(v[1])) p.tur[t] = [v[0], v[1]];
  if (Array.isArray(h.raf)) for (const x of h.raf) {
    const b = nesne(x);
    if (b && typeof b.esya === 'string' && kimlikOku(b.esya) && !p.raf.some((r) => r.esya === b.esya)) p.raf.push({ esya: b.esya, tohum: tam(b.tohum) ? b.tohum : 1, tarih: gunMu(b.tarih) ? b.tarih : '' });
  }
  if (Array.isArray(h.mal)) p.mal = [...new Set(h.mal)].filter((x): x is MalId => typeof x === 'string' && !!malBul(x));
  for (const a of ['legen', 'sap'] as const) if (typeof h[a] === 'string' && malBul(h[a])?.tur === a && p.mal.includes(h[a] as MalId)) p[a] = h[a] as MalId;
}

/** Biten eşyayı rafa koyar; aynı eşya ikinci kez gelirse sayacı artar. */
export function rafaKoy(k: Kayit, esya: string, tohum: number, tarih: string, istek?: Istek): BitenEsya {
  let b = k.raf.find((r) => r.esya === esya);
  if (b) { b.kac++; b.tohum = tohum; } else {
    b = { esya, tohum, tarih, kac: 1 };
    k.raf.push(b);
  }
  if (istek) {
    if (istek.renk) b.renk = istek.renk;
    k.istek.no = istek.no + 1;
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
