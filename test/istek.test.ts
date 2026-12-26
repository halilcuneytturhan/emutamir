import { describe, expect, it } from 'vitest';
import { BOYALI, ESYALAR, ICERIK } from '../src/esya/hepsi';
import en from '../src/metin/en';
import { istekMetni } from '../src/metin/metin';
import tr from '../src/metin/tr';
import { basladi, gunDoldu } from '../src/sim/erisim';
import { gunEkle } from '../src/sim/haber';
import { erkenIsi, erkenVer, gelecek, gununIsi, HIKAYE, istekKur, KIMLER, RENK } from '../src/sim/istek';
import { bosKayit, kayitOku, rafaKoy, type Kayit } from '../src/sim/kayit';

const B = '2026-12-31';
const dolu = (l: string[]): Kayit => { const k = bosKayit(); l.forEach((e, i) => rafaKoy(k, e, i + 1, B)); return k; };

describe('hikâyeler', () => {
  it('her bölümün eşyası sandıkta, rengi yalnız boyalı eşyada, müşterisi sırada', () => {
    HIKAYE.forEach((b, i) => {
      expect(ICERIK.sandik).toContain(b.esya);
      expect(b.renk !== null).toBe(BOYALI.includes(b.esya));
      expect(b.kim).toBe(KIMLER[i % KIMLER.length]);
    });
  });
  it('aynı eşya art arda gelmez, istenen renk üstündekinden başkadır', () => {
    const renk: Record<string, string | null> = {};
    HIKAYE.forEach((b, i) => {
      if (i) expect(b.esya).not.toBe(HIKAYE[i - 1].esya);
      if (b.renk) { expect(b.renk).not.toBe(renk[b.esya]); renk[b.esya] = b.renk; }
    });
  });
  it('metinler iki dilde eksiksiz, ünlemsiz', () => {
    for (const m of [tr, en]) for (const kim of KIMLER) {
      expect(m.hikaye[kim]).toHaveLength(HIKAYE.length / KIMLER.length);
      expect(m.genel[kim].length).toBeGreaterThan(1);
      for (const s of [...m.hikaye[kim], ...m.genel[kim]].flat()) { expect(s.length).toBeGreaterThan(3); expect(s).not.toContain('!'); }
    }
    for (const m of [tr, en]) for (const r of Object.keys(RENK)) expect(m.renk[r as keyof typeof RENK]).toBeTruthy();
  });
});

describe('günün işi', () => {
  it('ilk gün çıkmaz, ertesi gün çıkar, alınınca o gün bir daha çıkmaz', () => {
    const k = dolu(['cezve', 'radyo', 'gazlambasi']), y = gunEkle(B, 1);
    expect(gununIsi(k, BOYALI, B)).toBeNull();
    expect(gununIsi(k, BOYALI, y)?.esya).toBe('gazlambasi');
    k.istek.tarih = y;
    expect(gununIsi(k, BOYALI, y)).toBeNull();
  });
  it('eşyası rafta değilse bekler', () => expect(gununIsi(dolu(['cezve']), BOYALI, gunEkle(B, 1))).toBeNull());
  it('ücretsiz oyuncu 90 gün boyunca her gün oynar: hep iş vardır, hak aşılmaz, bölüm atlanmaz', () => {
    const k = dolu(ICERIK.sandik), nolar: number[] = [];
    k.koliBas = B;
    for (let g = 1; g <= 90; g++) {
      const bugun = gunEkle(B, g), s = gelecek(k, ICERIK, BOYALI, false, bugun)!;
      expect(s).toBeTruthy();
      if (s.istek) {
        nolar.push(s.istek.no);
        k.istek.tarih = bugun;
        const once = k.raf.find((b) => b.esya === s.esya)!.renk;
        if (s.istek.renk) expect(s.istek.renk).not.toBe(once);
        expect(istekMetni(s.istek).dert.every(Boolean)).toBe(true);
      }
      basladi(k, ICERIK, s.esya, bugun);
      rafaKoy(k, s.esya, g, bugun, s.istek ?? undefined);
      expect(gunDoldu(k, ICERIK, false, bugun)).toBe(true);
      expect(gelecek(k, ICERIK, BOYALI, false, bugun)).toBeNull();
    }
    expect(nolar).toEqual(nolar.map((_, i) => i));
    expect(nolar.length).toBeGreaterThan(75);
  });
  it('reklamla günde yalnız bir bölüm öne gelir, reklamı izlemeyene yarın aynı bölüm gelir', () => {
    const k = dolu(ICERIK.sandik), al = (g: string, s: NonNullable<ReturnType<typeof gununIsi>>) => { k.istek.tarih = g; basladi(k, ICERIK, s.esya, g); rafaKoy(k, s.esya, 1, g, s); };
    expect(erkenIsi(k, ICERIK, BOYALI, false, B)).toBeNull();
    for (let g = 1; g <= 30; g++) {
      const b = gunEkle(B, g);
      expect(erkenIsi(k, ICERIK, BOYALI, false, b)).toBeNull();
      al(b, gununIsi(k, BOYALI, b)!);
      const e = erkenIsi(k, ICERIK, BOYALI, false, b)!;
      expect(e.no).toBe(g * 2 - 1);
      expect(gununIsi(k, BOYALI, gunEkle(b, 1))).toEqual(e);
      erkenVer(k, false, b);
      expect(gunDoldu(k, ICERIK, false, b)).toBe(false);
      expect(gununIsi(k, BOYALI, b)).toEqual(e);
      al(b, e);
      expect(gunDoldu(k, ICERIK, false, b)).toBe(true);
      expect(erkenIsi(k, ICERIK, BOYALI, false, b)).toBeNull();
      expect(k.gun!.ek).toBe(1);
    }
  });
  it('sandık bitmeden ve üç reklam dolunca teklif çıkmaz; Usta Kart hak harcamaz', () => {
    const y = gunEkle(B, 1), az = dolu(['cezve', 'radyo', 'gazlambasi']);
    az.istek.tarih = y;
    expect(erkenIsi(az, ICERIK, BOYALI, false, y)).toBeNull();
    const k = dolu(ICERIK.sandik);
    k.istek.tarih = y;
    k.gun = { tarih: y, say: 4, son: 'cezve', ek: 3 };
    expect(erkenIsi(k, ICERIK, BOYALI, false, y)).toBeNull();
    expect(erkenIsi(k, ICERIK, BOYALI, true, y)).toBeTruthy();
    erkenVer(k, true, y);
    expect(k.gun.ek).toBe(3);
  });
  it('yarım kalan iş isteğiyle birlikte saklanır, bozuk istek atılır', () => {
    const k = dolu(ICERIK.sandik), istek = istekKur(k, 0, BOYALI)!;
    k.is = { esya: istek.esya, tohum: 4, adim: 1, veri: null, islem: ESYALAR[istek.esya].islemler[1], istek };
    k.raf[0].renk = 'nane';
    k.istek = { no: 7, tarih: B, erken: B };
    expect(kayitOku(JSON.stringify(k), ESYALAR)).toEqual(k);
    const bozuk = JSON.parse(JSON.stringify(k));
    bozuk.is.istek.renk = 'yok';
    bozuk.raf[0].renk = 'toString';
    const o = kayitOku(JSON.stringify(bozuk), ESYALAR);
    expect(o.is!.istek).toBeUndefined();
    expect(o.raf[0].renk).toBeUndefined();
  });
});
