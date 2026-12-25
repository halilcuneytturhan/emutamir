import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ARA, Reklam, type Eklenti } from '../src/reklam';

let usta = false, simdi = 0, duraklar: boolean[] = [];
let kazandi = true, hazir = true, olur = true;
let e: { [K in keyof Eklenti]: ReturnType<typeof vi.fn> };
const nefes = () => new Promise((c) => setTimeout(c, 0));
it('kimlik yoksa reklam kurulu sayılmaz', () => {
  expect(new Reklam({ usta: () => false, dur: () => {}, eklenti: null }).kurulu).toBe(false);
  expect(new Reklam({ usta: () => false, dur: () => {}, eklenti: {} as unknown as Eklenti, birim: { odul: '', gecis: '' } }).kurulu).toBe(false);
  expect(new Reklam({ usta: () => false, dur: () => {}, eklenti: {} as unknown as Eklenti, birim: { odul: 'o', gecis: 'g' } }).kurulu).toBe(true);
});
const kur = () => new Reklam({ usta: () => usta, dur: (v) => duraklar.push(v), eklenti: e as unknown as Eklenti, birim: { odul: 'o', gecis: 'g' }, saat: () => simdi });

beforeEach(() => {
  usta = false; simdi = 1e12; duraklar = []; kazandi = hazir = olur = true;
  e = {
    baslat: vi.fn(async () => ({ olur, gizlilik: false })),
    gizlilik: vi.fn(async () => {}),
    yukle: vi.fn(async () => ({ hazir })),
    goster: vi.fn(async (o: { odullu: boolean }) => ({ gosterildi: true, kazandi: o.odullu && kazandi })),
  };
});

describe('reklam', () => {
  it('Usta Kart varken SDK hiç başlatılmaz, reklam gösterilmez', async () => {
    usta = true;
    const r = kur();
    await r.baslat();
    simdi += ARA * 2;
    expect(await r.gecis()).toBe(false);
    expect(await r.odul()).toBe('yok');
    expect(e.baslat).not.toHaveBeenCalled();
    expect(e.goster).not.toHaveBeenCalled();
  });
  it('oturum içinde kart alınınca reklam kesilir', async () => {
    const r = kur();
    await r.baslat();
    simdi += ARA;
    usta = true;
    expect(r.odulVar).toBe(false);
    expect(await r.gecis()).toBe(false);
  });
  it('ödül yalnız sonuna kadar izlenince verilir; oyun reklam boyunca durur', async () => {
    const r = kur();
    await r.baslat();
    expect(await r.odul()).toBe('kazandi');
    kazandi = false;
    expect(await r.odul()).toBe('yarida');
    expect(duraklar).toEqual([true, false, true, false]);
  });
  it('reklam yüklenemezse ödül de kesinti de olmaz', async () => {
    hazir = false;
    const r = kur();
    await r.baslat();
    simdi += ARA;
    expect(await r.odul()).toBe('yok');
    expect(await r.gecis()).toBe(false);
    expect(duraklar).toEqual([]);
  });
  it('geçiş reklamı açılışta ve ödüllü reklamın hemen ardından çıkmaz', async () => {
    const r = kur();
    await r.baslat();
    expect(await r.gecis()).toBe(false);
    await nefes();
    simdi += ARA;
    expect(await r.gecis()).toBe(true);
    await nefes();
    expect(await r.gecis()).toBe(false);
    simdi += ARA;
    await r.odul();
    expect(await r.gecis()).toBe(false);
  });
  it('ön yükleme sürerken basılan düğme ikinci kez reklam istemez', async () => {
    let coz!: (v: { hazir: boolean }) => void;
    e.yukle.mockImplementation(() => new Promise((c) => { coz = c; }));
    const r = kur();
    await r.baslat();
    e.yukle.mockClear();
    const o = r.odul();
    expect(e.yukle).not.toHaveBeenCalled();
    coz({ hazir: true });
    void o;
  });
  it('eklenti hata verirse oyun durmuş kalmaz', async () => {
    const r = kur();
    await r.baslat();
    e.goster.mockRejectedValue(new Error('x'));
    expect(await r.odul()).toBe('yok');
    expect(duraklar).toEqual([true, false]);
  });
  it('onay verilmezse reklam yok; sonra yeniden denenebilir', async () => {
    olur = false;
    const r = kur();
    await r.baslat();
    expect(r.odulVar).toBe(false);
    olur = true;
    await r.baslat();
    expect(r.odulVar).toBe(true);
  });
});
