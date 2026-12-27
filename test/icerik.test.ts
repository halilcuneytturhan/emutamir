import { describe, expect, it } from 'vitest';
import { ESYALAR, ICERIK, MUSTERI } from '../src/esya/hepsi';
import en from '../src/metin/en';
import tr from '../src/metin/tr';
import { Adetli, elisiOku, elisiYaz, Takma, Vidalama } from '../src/sim/elisi';
import { basladi, EK_HAK, ekHakKalan, ekHakVer, esyaDurumu, gunDoldu, gunFarki, koliBaslat, koliKalan, GUNLUK, siradaki } from '../src/sim/erisim';
import { SIRA } from '../src/sim/islem';
import { bosKayit, kayitOku, rafaKoy } from '../src/sim/kayit';

const hepsi = Object.values(ESYALAR);
const bitir = (l: string[], k = bosKayit()) => { for (const e of l) rafaKoy(k, e, 1, '2026-01-01'); return k; };
const G = '2026-03-01';

describe('içerik', () => {
  it('12 eşyalık sandık ve üçer eşyalık 8 koli var', () => {
    expect(ICERIK.sandik).toHaveLength(12);
    expect(ICERIK.koliler.map((q) => q.esyalar.length)).toEqual(Array(8).fill(3));
    expect(hepsi).toHaveLength(36);
  });
  it.each(hepsi.map((e) => [e.id, e] as const))('%s: işleri, müşterisi ve metinleri tamam', (id, e) => {
    expect(e.islemler.length).toBeGreaterThanOrEqual(4);
    expect(e.islemler.length).toBeLessThanOrEqual(6);
    expect([...e.islemler].sort((a, b) => SIRA.indexOf(a) - SIRA.indexOf(b))).toEqual(e.islemler);
    if (e.islemler.includes('vida')) expect(e.vidalar.length).toBeGreaterThan(0);
    expect(e.islemler.includes('takma')).toBe(e.parcalar.length > 0);
    expect(e.islemler.includes('boya')).toBe(e.yamalar.some((y) => y.malzeme.boya && !y.parca));
    expect(Math.max(...e.boyut)).toBeLessThan(3.1);
    expect(MUSTERI[id]).toBeDefined();
    for (const m of [tr, en]) { expect(m.esya[id]).toHaveLength(6); for (const s of m.esya[id]) expect(s.trim().length).toBeGreaterThan(2); }
  });
  it('iki dilin anahtarları aynı; ünlem ve emoji yok', () => {
    const gez = (a: unknown, b: unknown, yol: string) => {
      expect(typeof b, yol).toBe(typeof a);
      if (typeof a === 'string') { expect(a + String(b), yol).not.toMatch(/!|\p{Extended_Pictographic}/u); return; }
      if (a && typeof a === 'object') {
        expect(Object.keys(b as object).sort(), yol).toEqual(Object.keys(a).sort());
        for (const k of Object.keys(a)) gez((a as never)[k], (b as never)[k], `${yol}.${k}`);
      }
    };
    gez(tr, en, 'metin');
  });
});

describe('el işi', () => {
  it('vida çevrildikçe dişler tıklar, sırayla biter', () => {
    const v = new Vidalama(2);
    let dis = 0, tur = 0;
    while (v.sira === 0 && tur++ < 200) dis += v.cevir(-0.2).dis;
    expect(dis).toBeGreaterThan(20);
    expect(v.sira).toBe(1);
    expect(v.oran).toBeCloseTo(0.5);
    expect(new Vidalama(2, elisiOku(elisiYaz(v.tur))).tur).toEqual(v.tur);
  });
  it('parça yalnız yuvasına yakınken oturur', () => {
    const t = new Takma(1);
    expect(t.birak(80, 60)).toBe(false);
    expect(t.birak(40, 60)).toBe(true);
    expect(t.sira).toBe(-1);
    expect(new Takma(1, elisiOku(elisiYaz(t.tamam))).tamam).toEqual([true]);
  });
  it('etiket ve göçük istenen sırayla biter, kayıtta gidip gelir', () => {
    const a = new Adetli(3);
    expect(a.ekle(1, 0.5)).toBe(false);
    expect(a.ekle(1, 0.48)).toBe(true);
    expect(a.ekle(1, 0.5)).toBe(false);
    expect(a.sira).toBe(0);
    expect(new Adetli(3, elisiOku(elisiYaz(a.pay))).pay).toEqual(a.pay);
    for (const i of [0, 2]) a.ekle(i, 1);
    expect([a.sira, a.oran]).toEqual([-1, 1]);
  });
  it('iş listesi değişen eşyanın yarım kaydı yanlış işe düşmez', () => {
    const oku = (is: object) => kayitOku(JSON.stringify({ is: { tohum: 5, veri: 'e:1', ...is } }), ESYALAR).is!;
    const l = ESYALAR.radyo.islemler;
    expect(oku({ esya: 'radyo', adim: 3 })).toMatchObject({ adim: 0, veri: null });
    expect(oku({ esya: 'radyo', adim: l.length })).toMatchObject({ adim: l.length });
    expect(oku({ esya: 'radyo', adim: 1, islem: 'takma' })).toMatchObject({ adim: l.indexOf('takma'), veri: 'e:1', islem: 'takma' });
    expect(oku({ esya: 'radyo', adim: 1, islem: 'kopuk' })).toMatchObject({ adim: 0, veri: null });
    expect(oku({ esya: 'cezve', adim: 2 })).toMatchObject({ adim: 2, veri: 'e:1' });
  });
  it('bozuk veri sıfırdan başlatır', () => {
    for (const s of [null, '', 'AAEC', 'e:x,NaN']) expect(new Vidalama(2, elisiOku(s)).oran).toBe(0);
  });
});

describe('erişim', () => {
  it('sandık herkese, sırayla; ücretsiz oyuncuya günde üç müşteri, Usta Kart sınırsız', () => {
    const k = bosKayit(), u = bosKayit();
    ICERIK.sandik.forEach((e, i) => {
      const g = `2026-03-${10 + Math.floor(i / GUNLUK.sandik)}`;
      expect(siradaki(k, ICERIK, false, g)).toBe(e);
      basladi(k, e, g); rafaKoy(k, e, 1, g);
      const doldu = (i + 1) % GUNLUK.sandik === 0;
      expect(gunDoldu(k, ICERIK, false, g)).toBe(doldu);
      if (doldu) expect(siradaki(k, ICERIK, false, g)).toBeNull();
      expect(siradaki(u, ICERIK, true, G)).toBe(e);
      basladi(u, e, G); rafaKoy(u, e, 1, G);
      expect(gunDoldu(u, ICERIK, true, G)).toBe(false);
    });
  });
  it('sandıktan sonra ücretsiz oyuncu günde bir eşya tamir eder', () => {
    const k = bitir(ICERIK.sandik);
    expect(koliBaslat(k, ICERIK, false, G)).toBe(true);
    const e = siradaki(k, ICERIK, false, G)!;
    expect(e).toBe(ICERIK.koliler[0].esyalar[0]);
    basladi(k, e, G);
    rafaKoy(k, e, 1, G);
    expect(siradaki(k, ICERIK, false, G)).toBeNull();
    // Ertesi gün, yeni ücretsiz eşya yoksa eski bir müşteri döner.
    expect(ICERIK.sandik).toContain(siradaki(k, ICERIK, false, '2026-03-02'));
    expect(esyaDurumu(k, ICERIK, ICERIK.koliler[0].esyalar[1], false, G)).toBe('usta');
  });
  it('Usta Kart sınırı kaldırır, koliler yine haftada bir açılır', () => {
    const k = bitir(ICERIK.sandik);
    koliBaslat(k, ICERIK, true, G);
    for (const e of ICERIK.koliler[0].esyalar) { expect(siradaki(k, ICERIK, true, G)).toBe(e); basladi(k, e, G); rafaKoy(k, e, 1, G); }
    expect(esyaDurumu(k, ICERIK, ICERIK.koliler[1].esyalar[0], true, G)).toBe('bekliyor');
    expect(koliKalan(k, 1, '2026-03-05')).toBe(3);
    expect(siradaki(k, ICERIK, true, '2026-03-08')).toBe(ICERIK.koliler[1].esyalar[0]);
    expect(koliKalan(k, 7, '2026-04-19')).toBe(0);
  });
  it('abonelik bitince biten eşyalar kalır, yalnız yenisi kapanır', () => {
    const [a, b, c] = ICERIK.koliler[0].esyalar, k = bitir([...ICERIK.sandik, a, b]);
    k.koliBas = G;
    expect([a, b, c].map((e) => esyaDurumu(k, ICERIK, e, false, G))).toEqual(['bitti', 'bitti', 'usta']);
  });
  it('gün farkı yaz saatinden etkilenmez; saat geri alınınca koli kapanmaz', () => {
    expect(gunFarki('2026-03-28', '2026-03-30')).toBe(2);
    const k = bosKayit();
    k.koliBas = G;
    expect(koliKalan(k, 0, '2026-02-01')).toBe(0);
  });
  it('yeni alanlar kayıtta gidip gelir', () => {
    const k = bitir(['cezve']);
    Object.assign(k, { dil: 'en', usta: true, koliBas: G, ritim: 1.1, gun: { tarih: G, say: 1, son: 'cezve', ek: 2 }, sus: { duvar: 3, isik: false, kedi: true, balik: false, bayrak: true } });
    expect(kayitOku(JSON.stringify(k), ESYALAR)).toEqual(k);
    expect(kayitOku('{"raf":[],"sus":{"duvar":99},"koliBas":"dün","gun":5,"dil":"xx"}', ESYALAR)).toEqual(bosKayit());
  });
});

describe('reklamla ek hak', () => {
  const dolu = () => { const k = bitir(ICERIK.sandik); koliBaslat(k, ICERIK, false, G); return k; };
  it('her izleme bir eşya açar, günde en çok üç kez', () => {
    const k = dolu();
    for (let i = 0; i < EK_HAK; i++) {
      basladi(k, 'cezve', G);
      expect(gunDoldu(k, ICERIK, false, G)).toBe(true);
      expect(ekHakKalan(k, G)).toBe(EK_HAK - i);
      ekHakVer(k, G);
      expect(gunDoldu(k, ICERIK, false, G)).toBe(false);
      expect(siradaki(k, ICERIK, false, G)).not.toBeNull();
    }
    basladi(k, 'cezve', G);
    ekHakVer(k, G);
    expect(gunDoldu(k, ICERIK, false, G)).toBe(true);
    expect(k.gun!.ek).toBe(EK_HAK);
  });
  it('ertesi gün sıfırlanır, eski kayıtta alan yoksa 0 sayılır', () => {
    const k = dolu();
    basladi(k, 'cezve', G);
    ekHakVer(k, G);
    expect(ekHakKalan(k, '2026-03-02')).toBe(EK_HAK);
    expect(gunDoldu(k, ICERIK, false, '2026-03-02')).toBe(false);
    const eski = JSON.parse(JSON.stringify(k));
    delete eski.gun.ek;
    expect(kayitOku(JSON.stringify(eski), ESYALAR).gun!.ek).toBe(0);
  });
});
