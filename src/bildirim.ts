/** Dükkândan haber: yalnız oyuncu isterse, yalnız cihazda kurulan bildirim. Sunucu yoktur. */
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { BOYALI, ICERIK, MUSTERI } from './esya/hepsi';
import { esyaYazi, istekMetni, metin } from './metin/metin';
import { tarihYaz } from './sim/erisim';
import { haberler, type Haber } from './sim/haber';
import type { Kayit } from './sim/kayit';

export type Eklenti = Pick<typeof LocalNotifications, 'checkPermissions' | 'requestPermissions' | 'schedule' | 'cancel'>;
/** Akşamüstü; sabah uyandırmaz, gece rahatsız etmez. */
const SAAT = 18, DAKIKA = 30;
const KIMLIK = [1, 2, 3, 4, 5, 6, 7];

export function haberYazi(h: Haber): string {
  if (h.tur === 'sessiz') return h.kac === 3 ? metin.haberUc : metin.haberYedi;
  if (h.tur === 'istek') return `${metin.musteri[h.istek.kim]}: ${istekMetni(h.istek).yarin}`;
  if (h.tur === 'musteri') return metin.haberMusteri[MUSTERI[h.esya]];
  if (h.tur === 'yarim') return metin.haberYarim(h.kapali ? metin.pz.topak : esyaYazi(h.esya).ad);
  return metin.haberKoli(metin.koliler[h.koli]);
}

export class Bildirim {
  private son = '';
  private sira: Promise<unknown> = Promise.resolve();
  private t: ReturnType<typeof setTimeout> | undefined;
  private readonly e: Eklenti | null;

  constructor(private readonly k: Kayit, e?: Eklenti | null, private readonly simdi = () => new Date()) {
    this.e = e !== undefined ? e : Capacitor.isNativePlatform() ? LocalNotifications : null;
  }

  /** Açılmak istenirse izin sorulur. İzin çıkmazsa false; tarayıcıda ayar değişir, bildirim gitmez. */
  async ayarla(v: boolean): Promise<boolean> {
    if (v && this.e) {
      const izin = await this.e.requestPermissions().then((r) => r.display === 'granted').catch(() => false);
      if (!izin) return false;
    }
    this.k.ayar.bildirim = v;
    this.son = '';
    await this.kur();
    return true;
  }

  /** Kayıt sık değişir; art arda gelenler tek kuruluma iner. */
  tazele(): void {
    clearTimeout(this.t);
    this.t = setTimeout(() => void this.kur(), 800);
  }

  /** Eskiler silinir, bugünden sonrası baştan kurulur; oynanan günün haberi böylece hiç gelmez. */
  kur(): Promise<unknown> {
    clearTimeout(this.t);
    const e = this.e;
    if (!e) return Promise.resolve();
    const d = this.simdi(), l = this.k.ayar.bildirim ? haberler(this.k, ICERIK, BOYALI, this.k.usta, tarihYaz(d)) : [];
    const notifications = l.map((h, i) => ({
      id: KIMLIK[i], title: 'Emu Tamir', body: haberYazi(h),
      schedule: { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + h.gun, SAAT, DAKIKA) },
    }));
    const a = JSON.stringify(notifications);
    if (a === this.son) return this.sira;
    this.son = a;
    return (this.sira = this.sira.then(async () => {
      await e.cancel({ notifications: KIMLIK.map((id) => ({ id })) });
      if (notifications.length && (await e.checkPermissions()).display === 'granted') await e.schedule({ notifications });
    }).catch(() => { this.son = ''; }));
  }
}
