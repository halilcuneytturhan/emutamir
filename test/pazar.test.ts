import { describe, expect, it } from 'vitest';
import { ESYALAR, ICERIK, BOYALI } from '../src/esya/hepsi';
import { kimlikOku, pazarEsyasi, pazarOrnekleri, TURLER } from '../src/esya/pazar';
import { enPazar, trPazar } from '../src/metin/pazar';
import { haberler } from '../src/sim/haber';
import { tamirSayisi } from '../src/sim/ilerleme';
import { SIRA } from '../src/sim/islem';
import { kabukKur, KABUK_PARCA } from '../src/sim/kabuk';
import { bosKayit, kayitOku, rafaKoy } from '../src/sim/kayit';
import { bosPazar, MALLAR, malSec, pazarAcik, pazarRafa, nadirKilitli, sat, tezgah, topakAl, topakHakki } from '../src/sim/pazar';
import type { V3 } from '../src/sim/yuzey';

const G = '2026-03-01';
const acik = () => { const k = bosKayit(); for (const e of ['cezve', 'radyo', 'gazlambasi']) rafaKoy(k, e, 1, G); return k; };

describe('bit pazarı', () => {
  it('bütün türler çıkmadan hiçbiri yinelenmez; yinelenen başka biçim ve renkte gelir', () => {
    for (const tohum of [1, 99, 123456]) {
      const k = acik(), gor = new Map<string, Set<string>>(), sira: string[] = [];
      k.pazar.tohum = tohum;
      for (let n = 0; n < TURLER.length * 6; n++) {
        const t = tezgah(k.pazar);
        expect(new Set(t.map((x) => kimlikOku(x)!.tur)).size).toBe(Math.min(3, TURLER.length - (n % TURLER.length)));
        const id = t[n % t.length], q = kimlikOku(id)!, s = gor.get(q.tur) ?? new Set();
        // Ayrı yüz: biçim ile boya ya da metal birlikte.
        const yuz = `${q.bicim}/${q.metal ?? q.renk}`;
        // Nadir gümüş rastgele düşer; aynı biçimde iki kez denk gelebilir.
        if (!q.nadir) expect(s.has(yuz), `${q.tur} ${yuz}`).toBe(false);
        if (!q.nadir) s.add(yuz);
        gor.set(q.tur, s);
        expect(sira.slice(-8)).not.toContain(q.tur);
        sira.push(q.tur);
        topakAl(k, id, G);
        const say = TURLER.map((x) => k.pazar.tur[x.id]?.[0] ?? 0);
        expect(Math.max(...say) - Math.min(...say)).toBeLessThanOrEqual(1);
      }
    }
  });
  it('üç eşyadan sonra açılır; ücretsiz günde bir, Usta Kart sınırsız', () => {
    const k = bosKayit();
    expect(pazarAcik(k)).toBe(false);
    const a = acik();
    expect(topakHakki(a, false, G)).toBe(true);
    topakAl(a, tezgah(a.pazar)[0], G);
    expect(topakHakki(a, false, G)).toBe(false);
    expect(topakHakki(a, true, G)).toBe(true);
    expect(topakHakki(a, false, '2026-03-02')).toBe(true);
    expect(a.gun).toEqual(acik().gun);
  });
  it('ilk gümüş herkese, sonrakiler Usta Kart’a; tezgâhta hep alınabilecek topak kalır', () => {
    let kilitli = 0;
    for (let tohum = 1; tohum < 400; tohum++) {
      const k = acik();
      k.pazar.tohum = tohum;
      const l = tezgah(k.pazar), n = l.find((t) => kimlikOku(t)!.nadir);
      for (const t of l) expect(nadirKilitli(k, t, false)).toBe(false);
      if (!n) continue;
      const once = k.pazar.no;
      topakAl(k, n, G);
      expect(k.pazar.nadir).toBe(true);
      expect(kayitOku(JSON.stringify(k), ESYALAR).pazar.nadir).toBe(true);
      // Aynı tezgâha gümüşü bir kez almış oyuncu bakarsa.
      k.pazar.no = once; k.pazar.tur = {};
      expect(tezgah(k.pazar)).toEqual(l);
      const kapali = l.filter((t) => nadirKilitli(k, t, false));
      expect(kapali.length).toBeLessThan(l.length);
      kilitli += kapali.length;
      expect(l.some((t) => nadirKilitli(k, t, true))).toBe(false);
    }
    expect(kilitli).toBeGreaterThan(20);
  });
  it('raf, satış ve tezgâh altı', () => {
    const k = acik(), id = 'pz_vazo_0_5', once = tamirSayisi(k);
    k.is = { esya: id, tohum: 5, adim: 0, veri: null };
    pazarRafa(k, id, 5, G);
    expect([k.is, k.pazar.raf.length, tamirSayisi(k)]).toEqual([null, 1, once + 1]);
    k.is = { esya: 'cezve', tohum: 5, adim: 1, veri: null };
    sat(k, id, 60);
    expect([k.is?.esya, k.pazar.raf.length, k.pazar.para, tamirSayisi(k)]).toEqual(['cezve', 0, 60, once + 1]);
    expect(malSec(k, 'altin')).toBe(false);
    expect(malSec(k, 'nane')).toBe(true);
    expect([k.pazar.para, k.pazar.legen]).toEqual([0, 'nane']);
    malSec(k, 'nane');
    expect(k.pazar.legen).toBeNull();
    // Pazar eşyası müşteri rafına ve koleksiyon sayısına karışmaz.
    expect(k.raf).toHaveLength(3);
  });
  it('kayıtta gidip gelir; eski ve bozuk kayıt boş pazarla açılır', () => {
    const k = acik();
    k.pazar = { para: 90, tarih: G, tohum: 7, no: 2, tur: { vazo: [2, 1] }, biten: 1, raf: [{ esya: 'pz_vazo_0_5', tohum: 5, tarih: G }], mal: ['nane', 's_mavi'], legen: 'nane', sap: 's_mavi' };
    k.is = { esya: 'pz_robot_1_9', tohum: 9, adim: 0, veri: 'e:1,0.5', islem: 'kabuk' };
    expect(kayitOku(JSON.stringify(k), ESYALAR)).toEqual(k);
    const { pazar, ...eski } = acik();
    expect(pazar).toEqual(bosPazar());
    expect(kayitOku(JSON.stringify(eski), ESYALAR).pazar).toEqual(bosPazar());
    const bozuk = { ...acik(), pazar: { para: -4, tur: { yok: [1, 1], vazo: 'x' }, raf: [{ esya: 'pz_yok_0_1' }, { esya: 'cezve' }, 5], mal: ['zirva'], legen: 'nane', sap: 'nane' } };
    expect(kayitOku(JSON.stringify(bozuk), ESYALAR).pazar).toEqual(bosPazar());
  });
  it('kırılmamış topağın ne olduğu haberde söylenmez', () => {
    const k = acik();
    k.is = { esya: 'pz_robot_1_9', tohum: 9, adim: 0, veri: null };
    expect(haberler(k, ICERIK, BOYALI, false, G)[0]).toMatchObject({ tur: 'yarim', kapali: true });
    k.is.adim = 1;
    expect(haberler(k, ICERIK, BOYALI, false, G)[0]).not.toHaveProperty('kapali');
  });
  it('her türün iki dilde biçim adları ve hikâyesi var', () => {
    for (const m of [trPazar, enPazar]) {
      expect(Object.keys(m.tur).sort()).toEqual(TURLER.map((t) => t.id).sort());
      for (const t of TURLER) { expect(m.tur[t.id].bicim, t.id).toHaveLength(t.bicim); expect(m.ses[t.imza as keyof typeof m.ses], t.imza).toBeTruthy(); }
      expect(Object.keys(m.mal).sort()).toEqual(MALLAR.map((x) => x.id).sort());
      const l: string[] = [];
      const gez = (v: unknown): void => { if (typeof v === 'string') l.push(v); else if (typeof v === 'function') { const s = (v as (a: number, b: number) => unknown)(3, 35); if (typeof s === 'string') l.push(s); } else if (v && typeof v === 'object') Object.values(v).forEach(gez); };
      gez(m);
      for (const s of l) { expect(s.trim().length).toBeGreaterThan(1); expect(s).not.toMatch(/!|\p{Extended_Pictographic}/u); }
    }
  });
});

describe.each(pazarOrnekleri().map((id) => [id]))('%s', (id) => {
  const e = pazarEsyasi(id)!;
  it('işleri, boyutu ve kabuğu tamam', () => {
    expect(e.islemler[0]).toBe('kabuk');
    expect([...e.islemler].sort((a, b) => SIRA.indexOf(a) - SIRA.indexOf(b))).toEqual(e.islemler);
    expect(new Set(e.islemler).size).toBe(e.islemler.length);
    expect(e.islemler.length).toBeGreaterThanOrEqual(4);
    expect(e.islemler.length).toBeLessThanOrEqual(6);
    expect(e.islemler.includes('takma')).toBe(e.parcalar.length > 0);
    expect(e.islemler.includes('boya')).toBe(e.yamalar.some((y) => y.malzeme.boya && !y.parca));
    expect(Math.max(...e.boyut)).toBeLessThan(3.1);
    const l: number[] = [], p: V3 = [0, 0, 0];
    for (const y of e.yamalar) for (let i = 0; i < 12; i++) for (let j = 0; j <= 8; j++) { y.fn(i / 12, j / 8, p, true); l.push(...p); }
    expect(l.every(Number.isFinite)).toBe(true);
    const n = { yer: l, n: l.length / 3 }, a = kabukKur(n, e.merkez, 7);
    expect(a).toHaveLength(KABUK_PARCA);
    // Kabuk eşyayı sarar: her eksende ondan geniştir.
    for (let q = 0; q < 3; q++) {
      const K = a.flatMap((c) => [...c.yer].filter((_, i) => i % 3 === q)), E = l.filter((_, i) => i % 3 === q);
      expect(Math.max(...K)).toBeGreaterThan(Math.max(...E) - 0.02);
      expect(Math.min(...K)).toBeLessThan(Math.min(...E) + 0.02);
    }
    expect([...kabukKur(n, e.merkez, 7)[3].yer]).toEqual([...a[3].yer]);
  });
});
