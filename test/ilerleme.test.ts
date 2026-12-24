import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Bildirim, type Eklenti } from '../src/bildirim';
import { BOYALI, ESYALAR, ICERIK } from '../src/esya/hepsi';
import en from '../src/metin/en';
import tr from '../src/metin/tr';
import { basladi } from '../src/sim/erisim';
import { gunEkle, haberler, yarinki } from '../src/sim/haber';
import { gelenler, ODULLER, RUTBE, rutbe, sonrakiOdul, tamirSayisi, yeniOdul } from '../src/sim/ilerleme';
import { bosKayit, kayitOku, rafaKoy, type Kayit } from '../src/sim/kayit';

const B = '2026-12-31';
const dolu = (l: string[]): Kayit => { const k = bosKayit(); l.forEach((e, i) => rafaKoy(k, e, i + 1, B)); return k; };

describe('büyüyen dükkân', () => {
  it('ödüller artan sırada, her biri bir kez gelir', () => {
    const gelen: string[] = [];
    for (let n = 1; n <= 60; n++) { const y = yeniOdul(n); if (y) gelen.push(y); expect(gelenler(n)).toEqual(gelen); }
    expect(gelen).toEqual(ODULLER.map((o) => o.id));
  });
  it('sıradaki ödül ve yol', () => {
    expect(sonrakiOdul(0)).toEqual({ id: 'nazar', kalan: 1, oran: 0 });
    expect(sonrakiOdul(1)).toEqual({ id: 'cay', kalan: 2, oran: 0 });
    expect(sonrakiOdul(2)!.oran).toBe(0.5);
    expect(sonrakiOdul(ODULLER.at(-1)!.kac)).toBeNull();
  });
  it('aynı eşyanın yeniden tamiri de sayılır', () => {
    const k = dolu(['cezve', 'cezve', 'radyo']);
    expect(k.raf).toHaveLength(2);
    expect(tamirSayisi(k)).toBe(3);
  });
  it('rütbe adları iki dilde tamam', () => {
    expect(rutbe(0)).toBe(0);
    expect(rutbe(500)).toBe(RUTBE.length - 1);
    for (const m of [tr, en]) expect(m.rutbeler).toHaveLength(RUTBE.length);
  });
});

describe('yarının müşterisi', () => {
  it('gün ay ve yıl sonunu aşar', () => expect(gunEkle(B, 1)).toBe('2027-01-01'));
  it('günlük hak dolunca yarın yine biri gelir', () => {
    const k = dolu(ICERIK.sandik);
    k.koliBas = B;
    basladi(k, ICERIK, ICERIK.koliler[0].esyalar[0], B);
    rafaKoy(k, ICERIK.koliler[0].esyalar[0], 1, B);
    expect(yarinki(k, ICERIK, BOYALI, false, B)).toBeTruthy();
  });
  it('yarım iş varken müşteri değil iş hatırlatılır', () => {
    const k = dolu(['cezve']);
    k.is = { esya: 'radyo', tohum: 1, adim: 2, veri: null };
    expect(haberler(k, ICERIK, BOYALI, false, B)[0]).toEqual({ gun: 1, tur: 'yarim', esya: 'radyo' });
  });
  it('günde en çok bir haber; koli açılan gün koliyi söyler, sonra susar', () => {
    const k = dolu(ICERIK.sandik);
    for (let g = 0; g < 70; g++) {
      k.koliBas = B;
      const l = haberler(k, ICERIK, BOYALI, true, gunEkle(B, g)), gunler = l.map((h) => h.gun);
      expect(new Set(gunler).size).toBe(gunler.length);
      expect(Math.max(...gunler)).toBeLessThanOrEqual(7);
    }
    expect(haberler(k, ICERIK, BOYALI, true, B).at(-1)).toEqual({ gun: 7, tur: 'koli', koli: ICERIK.koliler[1].id });
  });
});

describe('bildirim', () => {
  let izin: 'granted' | 'denied', e: Record<keyof Eklenti, ReturnType<typeof vi.fn>>;
  const kur = (k: Kayit) => new Bildirim(k, e as unknown as Eklenti, () => new Date(2026, 11, 31, 23, 50));
  beforeEach(() => {
    izin = 'granted';
    e = { checkPermissions: vi.fn(async () => ({ display: izin })), requestPermissions: vi.fn(async () => ({ display: izin })), schedule: vi.fn(async () => ({})), cancel: vi.fn(async () => {}) };
  });
  it('oyuncu istemeden izin sorulmaz, bildirim kurulmaz', async () => {
    await kur(dolu(['cezve'])).kur();
    expect(e.requestPermissions).not.toHaveBeenCalled();
    expect(e.schedule).not.toHaveBeenCalled();
  });
  it('izin çıkmazsa ayar kapalı kalır', async () => {
    izin = 'denied';
    const k = bosKayit();
    expect(await kur(k).ayarla(true)).toBe(false);
    expect(k.ayar.bildirim).toBe(false);
  });
  it('yarın 18.30’a kurar, değişiklik yoksa yinelemez, kapatınca siler', async () => {
    const k = dolu(['cezve']), b = kur(k);
    expect(await b.ayarla(true)).toBe(true);
    const l = e.schedule.mock.calls[0][0].notifications;
    expect(l[0].schedule.at).toEqual(new Date(2027, 0, 1, 18, 30));
    await b.kur();
    expect(e.schedule).toHaveBeenCalledTimes(1);
    await b.ayarla(false);
    expect(e.schedule).toHaveBeenCalledTimes(1);
    expect(e.cancel).toHaveBeenCalledTimes(2);
  });
  it('eski kayıtta kapalı gelir, açılınca saklanır', () => {
    expect(kayitOku('{"ayar":{"ses":false}}', ESYALAR).ayar.bildirim).toBe(false);
    const k = bosKayit();
    k.ayar.bildirim = k.haberSoruldu = true;
    expect(kayitOku(JSON.stringify(k), ESYALAR)).toEqual(k);
  });
});
