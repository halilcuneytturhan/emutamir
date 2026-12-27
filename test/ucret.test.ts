import { describe, expect, it } from 'vitest';
import { ESYALAR } from '../src/esya/hepsi';
import { pazarOrnekleri } from '../src/esya/pazar';
import en from '../src/metin/en';
import tr from '../src/metin/tr';
import { tasarruf } from '../src/sim/erisim';
import { KIMLER } from '../src/sim/istek';
import { bosKayit, kayitOku } from '../src/sim/kayit';
import { deger } from '../src/sim/pazar';
import { OLAGAN, ritimOlc, ritimPayi } from '../src/sim/ritim';
import { ACIK_DUVAR, DUVAR_SAYI, gorunenSus, KARTLI } from '../src/sim/sus';
import { aralik, cevap, SON_SOZ, tamirUcreti } from '../src/sim/ucret';

const degerler = [...pazarOrnekleri().map(deger), ...Array.from({ length: 60 }, (_, i) => tamirUcreti(4 + (i % 3), i + 1))];

describe('fiyatı oyuncu söyler', () => {
  it('ilk gösterilen fiyat hep kabul edilir; sürgü iki yana da yer bırakır', () => {
    degerler.forEach((d, i) => {
      const { enAz, enCok, ilk } = aralik(d, i);
      expect(['kabul', 'ucuz']).toContain(cevap(d, ilk, 0).tur);
      expect(ilk % 5 + enCok % 5).toBe(0);
      expect(ilk).toBeGreaterThan(enAz);
      expect(enCok).toBeGreaterThan(d * 1.6);
    });
  });
  it('makul fiyat alınır, fazlasına karşı teklif, çok fazlasına "sıfırını alırım"', () => {
    expect(cevap(40, 40, 0)).toEqual({ tur: 'kabul', fiyat: 40 });
    expect(cevap(40, 45, 0).tur).toBe('karsi');
    expect(cevap(40, 120, 0).tur).toBe('fahis');
    expect(cevap(40, 120, SON_SOZ).tur).toBe('son');
    expect(tr.ucret.hikmet.fahis(20)).toContain('bu paraya sıfırını alırım');
  });
  it('karşı teklif istenenden az, sıfırdan çoktur; kimse sonuçsuz kalmaz', () => {
    for (const d of degerler) for (let n = 5; n < d * 4; n += 5) for (let s = 0; s <= SON_SOZ; s++) {
      const c = cevap(d, n, s);
      expect(c.fiyat).toBeGreaterThan(0);
      expect(c.fiyat).toBeLessThanOrEqual(d);
      if (c.tur === 'ucuz') expect(c.fiyat).toBeGreaterThanOrEqual(n); else expect(c.fiyat).toBeLessThanOrEqual(n);
    }
  });
  it('her müşterinin iki dilde her cevaba sözü var ve fiyatı söyler', () => {
    for (const m of [tr, en]) for (const kim of KIMLER) {
      const u = m.ucret[kim];
      for (const f of [u.ucuz, u.karsi, u.fahis, u.son]) expect(f(37)).toContain('37');
      expect(u.sor && u.kabul).toBeTruthy();
    }
  });
  it('alınan ücret kayıtta kalır, iki kez alınmaz', () => {
    const k = bosKayit();
    k.is = { esya: 'cezve', tohum: 2, adim: ESYALAR.cezve.islemler.length, veri: null, odendi: true };
    expect(kayitOku(JSON.stringify(k), ESYALAR).is!.odendi).toBe(true);
  });
});

describe('oyuncunun eli', () => {
  const oyna = (sn: number, kez = 30) => { let r = 1; for (let i = 0; i < kez; i++) r = ritimOlc(r, sn); return r; };
  it('hızlıya biraz zor, yavaşa biraz kolay; olağan oyuncuda değişmez', () => {
    expect(ritimPayi(oyna(OLAGAN))).toBeCloseTo(1);
    expect(ritimPayi(oyna(10))).toBeCloseTo(0.9);
    expect(ritimPayi(oyna(90))).toBeCloseTo(1.16);
  });
  it('tek iş oyunu değiştirmez, birkaç saniyelik kalıntı ölçülmez', () => {
    expect(Math.abs(ritimPayi(ritimOlc(1, 300)) - 1)).toBeLessThan(0.05);
    expect(ritimOlc(1.1, 2)).toBe(1.1);
  });
  it('bozuk kayıt sınırda kalır', () => {
    for (const x of [-5, 0, 99, 1e300]) expect(Math.abs(ritimPayi(kayitOku(JSON.stringify({ ritim: x }), ESYALAR).ritim) - 1)).toBeLessThan(0.17);
  });
});

describe('dükkân süsleri', () => {
  it('kart bitince seçim silinmez, yalnız açık olanlar görünür', () => {
    const s = { duvar: 6, isik: true, kedi: true, balik: true, bayrak: true };
    expect(gorunenSus(s, true)).toEqual(s);
    expect(gorunenSus(s, false)).toEqual({ duvar: 0, isik: false, kedi: false, balik: false, bayrak: true });
    for (const d of ACIK_DUVAR) expect(gorunenSus({ ...s, duvar: d }, false).duvar).toBe(d);
  });
  it('herkese açık duvar da var, karta özel de; adları iki dilde tamam', () => {
    expect(ACIK_DUVAR.length).toBeGreaterThan(1);
    expect(DUVAR_SAYI - ACIK_DUVAR.length + KARTLI.length).toBeGreaterThan(5);
    for (const m of [tr, en]) expect(m.duvarlar).toHaveLength(DUVAR_SAYI);
  });
});

describe('yıllık kartın kazancı', () => {
  it('gerçek fiyattan hesaplanır, abartılmaz', () => {
    expect(tasarruf(899.99, 109.99)).toBe(31);
    expect(tasarruf(120, 10)).toBe(0);
    expect(tasarruf(150, 10)).toBe(0);
    expect(tasarruf(0, 10)).toBe(0);
    expect(tasarruf(99, 0)).toBe(0);
  });
});
