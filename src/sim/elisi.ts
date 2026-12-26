/** Fırçasız işler: vida sıkma ve parça takma. */
const VIDA_TUR = 2.6;

export class Vidalama {
  readonly tur: number[];
  constructor(readonly n: number, veri: number[] = []) {
    this.tur = Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, veri[i] ?? 0)));
  }
  /** Sıkılmamış ilk vida; hepsi bittiyse -1. */
  get sira(): number { return this.tur.findIndex((t) => t < 1); }
  get oran(): number { return this.n ? this.tur.reduce((a, b) => a + b, 0) / this.n : 1; }
  /** Açı kadar çevirir (yönü fark etmez). Diş atlama sayısını ve bitip bitmediğini döndürür. */
  cevir(aci: number): { dis: number; bitti: boolean } {
    const i = this.sira;
    if (i < 0) return { dis: 0, bitti: false };
    const once = this.tur[i], son = Math.min(1, once + Math.abs(aci) / (Math.PI * 2 * VIDA_TUR));
    this.tur[i] = son > 0.985 ? 1 : son;
    return { dis: Math.floor(son * 30) - Math.floor(once * 30), bitti: this.tur[i] === 1 };
  }
}

export class Takma {
  readonly tamam: boolean[];
  constructor(readonly n: number, veri: number[] = []) {
    this.tamam = Array.from({ length: n }, (_, i) => veri[i] === 1);
  }
  get sira(): number { return this.tamam.indexOf(false); }
  get oran(): number { return this.n ? this.tamam.filter(Boolean).length / this.n : 1; }
  /** Parça yuvaya `uzak` piksel kala bırakıldı ya da yaklaştı. */
  birak(uzak: number, esik: number): boolean {
    const i = this.sira;
    if (i < 0 || uzak > esik) return false;
    this.tamam[i] = true;
    return true;
  }
}

export const elisiYaz = (l: (number | boolean)[]): string => `e:${l.map((x) => Math.round(Number(x) * 1000) / 1000).join(',')}`;
export const elisiOku = (s: string | null): number[] => (s?.startsWith('e:') ? s.slice(2).split(',').map(Number).map((x) => (Number.isFinite(x) ? x : 0)) : []);

/** Sayılı küçük işler: sökülecek etiketler, düzeltilecek göçükler. Sıra zorunlu değildir. */
export class Adetli {
  readonly pay: number[];
  constructor(readonly n: number, veri: number[] = []) {
    this.pay = Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, veri[i] ?? 0)));
  }
  get sira(): number { return this.pay.findIndex((t) => t < 1); }
  get oran(): number { return this.n ? this.pay.reduce((a, b) => a + b, 0) / this.n : 1; }
  /** Bu adımla bittiyse true. */
  ekle(i: number, m: number): boolean {
    if (!(this.pay[i] < 1)) return false;
    this.pay[i] = this.pay[i] + m > 0.97 ? 1 : this.pay[i] + m;
    return this.pay[i] === 1;
  }
}
