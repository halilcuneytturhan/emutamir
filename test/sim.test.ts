import { describe, expect, it } from 'vitest';
import { cezve } from '../src/esya/cezve';
import { ESYALAR } from '../src/esya/hepsi';
import { BITIS, Kir } from '../src/sim/kir';
import type { FircaIslem as Islem } from '../src/sim/islem';
import { b64Oku, b64Yaz, bosKayit, kayitOku, rafaKoy } from '../src/sim/kayit';
import { Yuzey, yamaNormali, type V3 } from '../src/sim/yuzey';

const L = cezve.islemler;
const yuzey = new Yuzey(cezve.yamalar);
const kir = new Kir(yuzey, 5);
const nokta = (i: number): [V3, V3] => [
  [...yuzey.yer.subarray(i * 3, i * 3 + 3)] as V3,
  [...yuzey.yon.subarray(i * 3, i * 3 + 3)] as V3,
];
/** Oyuncu gibi rastgele yerlere basar; kaç damgada bittiğini döndürür. */
function oyna(k: Kir, r: number, guc: number): number {
  let s = 1;
  for (let d = 1; d < 40000; d++) {
    s = (s * 48271) % 2147483647;
    const [p, n] = nokta(s % yuzey.n);
    k.damga(p, n, r, guc);
    if (k.tamamlaniyor) return d;
  }
  return Infinity;
}

describe('yüzey', () => {
  it('ağırlıkların toplamı 1', () => {
    let t = 0;
    for (const w of yuzey.agirlik) t += w;
    expect(t).toBeCloseTo(1, 3);
  });
  it('yamalar atlasta çakışmaz', () => {
    expect(new Set(yuzey.piksel).size).toBe(yuzey.n);
  });
  it('normaller dışarı bakar', () => {
    const o: V3 = [0, 0, 0], q: V3 = [0, 0, 0];
    const bak = (ad: string, u: number, v: number, yon: V3) => {
      const y = cezve.yamalar.find((x) => x.ad === ad)!;
      y.fn(u, v, q, true);
      yamaNormali(y, u, v, o, true);
      expect(o[0] * yon[0] + o[1] * yon[1] + o[2] * yon[2], ad).toBeGreaterThan(0.5);
    };
    bak('dis', 0, 0.6, [1, 0, 0]);
    bak('dis', 0, 0.1, [0, -1, 0]);
    bak('ic', 0, 0.6, [-1, 0, 0]);
    bak('levha', 0.5, 0.5, [1, 0, 0]);
    bak('sap', 0.25, 0.5, [-0.5, 0.85, 0]);
    bak('halka', 0.25, 0.5, [-0.35, 0.93, 0]);
    bak('percin1', 0.2, 0.05, [1, 0, 0]);
  });
  it('fırça silindir dikişinin iki yanını da boyar', () => {
    const y = cezve.yamalar[0], p: V3 = [0, 0, 0], n: V3 = [0, 0, 0];
    y.fn(0, 0.6, p, true);
    yamaNormali(y, 0, 0.6, n, true);
    const a = yuzey.alanlar[0], N = yuzey.N;
    let sol = 0, sag = 0;
    yuzey.yakin(p, n, 0.15, (i) => {
      if (yuzey.yamaNo[i] !== 0) return;
      const x = yuzey.piksel[i] % N;
      if (x < a.x + a.w / 4) sol++; else sag++;
    });
    expect(sol).toBeGreaterThan(50);
    expect(Math.abs(sol - sag) / sol).toBeLessThan(0.35);
  });
  it('fırça ince cidarın öbür yüzüne geçmez', () => {
    const p: V3 = [0, 0, 0], n: V3 = [0, 0, 0];
    cezve.yamalar[0].fn(0.5, 0.62, p, true);
    yamaNormali(cezve.yamalar[0], 0.5, 0.62, n, true);
    yuzey.yakin(p, n, 0.12, (i) => expect(cezve.yamalar[yuzey.yamaNo[i]].ad).not.toBe('ic'));
  });
});

describe('işlemler', () => {
  it.each<Islem>(['kazima', 'kopuk', 'yikama', 'parlatma'])('%s %96da kendiliğinden biter', (islem) => {
    kir.baslat(islem);
    expect(kir.oran).toBe(0);
    expect(oyna(kir, 0.24, 0.4)).toBeLessThan(6000);
    expect(kir.oran).toBeGreaterThanOrEqual(BITIS);
    let kare = 0;
    while (!kir.ilerlet(1 / 60)) expect(++kare).toBeLessThan(90);
    expect(kir.oran).toBe(1);
    expect(kir.bitti).toBe(true);
    const px = yuzey.piksel[1000] * 4, m = kir.maske;
    if (islem === 'kazima') expect(m[px]).toBe(0);
    if (islem === 'kopuk') expect(m[px + 1]).toBe(255);
    if (islem === 'yikama') expect([m[px + 1], m[px + 2]]).toEqual([0, 0]);
    if (islem === 'parlatma') expect(m[px + 3]).toBe(255);
  });
  it('kopan her pul bir kez bildirilir', () => {
    kir.baslat('kazima');
    const [p, n] = nokta(40000);
    let a = 0;
    for (let i = 0; i < 30; i++) kir.damga(p, n, 0.2, 0.3, () => a++);
    expect(a).toBeGreaterThan(3);
    expect(kir.damga(p, n, 0.2, 0.3, () => a++)).toBe(0);
  });
  it('kirli yüz, temizlenmiş yüzden çok iş gösterir', () => {
    kir.baslat('kopuk');
    for (let i = 0; i < yuzey.n; i += 40) if (yuzey.yon[i * 3 + 2] > 0) { const [p, n] = nokta(i); kir.damga(p, n, 0.2, 1); }
    expect(kir.gorunen([0, 0, -1]).kalan).toBeGreaterThan(kir.gorunen([0, 0, 1]).kalan * 5);
  });
  it.each<Islem>(['kazima', 'yikama'])('%s yarıda saklanıp geri yüklenir', (islem) => {
    kir.baslat(islem);
    for (let i = 0; i < yuzey.n; i += 700) { const [p, n] = nokta(i); kir.damga(p, n, 0.15, 0.6); }
    const o = kir.oran, v = b64Oku(b64Yaz(kir.sakla()))!;
    expect(o).toBeGreaterThan(0.1);
    kir.yukle(L, L.indexOf(islem), v);
    expect(Math.abs(kir.oran - o)).toBeLessThan(0.03);
  });
  it('uymayan veri işlemi baştan başlatır', () => {
    kir.yukle(L, 1, new Uint8Array(3));
    expect(kir.oran).toBe(0);
  });
});

describe('kayıt', () => {
  it('bozuk kayıt boş kayda döner', () => {
    for (const m of [null, '', '{', '[]', '3', '{"raf":4,"is":{"esya":"yok"}}']) expect(kayitOku(m, ESYALAR)).toEqual(bosKayit());
  });
  it('gidip gelir', () => {
    const k = bosKayit();
    k.is = { esya: 'cezve', tohum: 9, adim: 2, veri: 'AAEC' };
    k.ayar.muzik = false;
    k.ogrenildi.push('cevir');
    expect(kayitOku(JSON.stringify(k), ESYALAR)).toEqual(k);
  });
  it('raf aynı eşyayı iki kez koymaz', () => {
    const k = bosKayit();
    rafaKoy(k, 'cezve', 1, '2026-01-01');
    rafaKoy(k, 'cezve', 2, '2026-01-02');
    expect(k.raf).toEqual([{ esya: 'cezve', tohum: 2, tarih: '2026-01-01', kac: 2 }]);
  });
});
