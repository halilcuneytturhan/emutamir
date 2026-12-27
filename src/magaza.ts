/** App Store aboneliği (RevenueCat). Fiyat ve süre hep mağazadan okunur. */
import { Capacitor } from '@capacitor/core';
import type { CustomerInfo, PurchasesPackage } from '@revenuecat/purchases-capacitor';

export const HAK = 'usta';
const ANAHTAR: string = import.meta.env.VITE_REVENUECAT_IOS_KEY ?? '';

export interface Paket { sure: 'hafta' | 'ay' | 'yil'; fiyat: string; tutar: number; /** Yıllıkta aya düşen fiyat. */ aylik?: string; paket: PurchasesPackage | null; /** İlk dönem indirimi; yalnız mağaza bu hesaba tanıyorsa. */ tanisma?: Tanisma }
export interface Tanisma { fiyat: string; birim: 'gun' | 'hafta' | 'ay' | 'yil'; sayi: number }
const BIRIM: Record<string, Tanisma['birim']> = { DAY: 'gun', WEEK: 'hafta', MONTH: 'ay', YEAR: 'yil' };
/** RevenueCat: bu hesap ilk dönem fiyatını alabilir. */
const UYGUN = 2;
export type AlisSonucu = 'oldu' | 'vazgecti' | 'bekliyor' | 'hata';

export class Magaza {
  /** Tarayıcıda mağaza yoktur; geliştirmede ekranlar örnek fiyatla denenir. */
  readonly web = !Capacitor.isNativePlatform();
  /** Eklenti vekili `then` çağrısını da yakaladığından söz (promise) içinde çıplak taşınmaz. */
  private rc: Promise<{ P: typeof import('@revenuecat/purchases-capacitor').Purchases }> | null = null;
  private readonly deneme = import.meta.env.DEV ? new URLSearchParams(location.search).get('magaza') : null;

  constructor(private readonly degisti: (usta: boolean) => void) {}

  private baglan() {
    if (this.web || !ANAHTAR) return Promise.reject(new Error('mağaza yok'));
    this.rc ??= (async () => {
      const { Purchases } = await import('@revenuecat/purchases-capacitor');
      await Purchases.configure({ apiKey: ANAHTAR });
      await Purchases.addCustomerInfoUpdateListener((c) => this.degisti(varMi(c)));
      return { P: Purchases };
    })().catch((e) => { this.rc = null; throw e; });
    return this.rc;
  }

  /** Açılışta sessizce denetler; ulaşılamazsa son bilinen durum geçerli kalır. */
  async denetle(): Promise<void> {
    if (this.deneme === 'usta') { this.degisti(true); return; }
    try {
      const { customerInfo } = await (await this.baglan()).P.getCustomerInfo();
      this.degisti(varMi(customerInfo));
    } catch { /* çevrimdışı */ }
  }

  async paketler(): Promise<Paket[]> {
    if (this.deneme) return [{ sure: 'yil', fiyat: '₺899,99', tutar: 899.99, aylik: '₺74,99', paket: null }, { sure: 'ay', fiyat: '₺109,99', tutar: 109.99, paket: null, tanisma: { fiyat: '₺49,99', birim: 'ay', sayi: 1 } }, { sure: 'hafta', fiyat: '₺29,99', tutar: 29.99, paket: null }];
    const { P } = await this.baglan(), o = (await P.getOfferings()).current, l: Paket[] = [];
    if (o?.annual) l.push({ sure: 'yil', fiyat: o.annual.product.priceString, tutar: o.annual.product.price, aylik: o.annual.product.pricePerMonthString ?? undefined, paket: o.annual });
    if (o?.monthly) l.push({ sure: 'ay', fiyat: o.monthly.product.priceString, tutar: o.monthly.product.price, paket: o.monthly });
    if (o?.weekly) l.push({ sure: 'hafta', fiyat: o.weekly.product.priceString, tutar: o.weekly.product.price, paket: o.weekly });
    if (!l.length) throw new Error('teklif boş');
    const indirimli = l.filter((p) => p.paket!.product.introPrice);
    if (indirimli.length) {
      try {
        const u = await P.checkTrialOrIntroductoryPriceEligibility({ productIdentifiers: indirimli.map((p) => p.paket!.product.identifier) });
        for (const p of indirimli) {
          const i = p.paket!.product.introPrice!, birim = BIRIM[i.periodUnit];
          if (birim && Number(u[p.paket!.product.identifier]?.status) === UYGUN) p.tanisma = { fiyat: i.priceString, birim, sayi: i.periodNumberOfUnits * i.cycles };
        }
      } catch { /* öğrenilemezse yalnız normal fiyat yazılır; satın alırken Apple kendi gösterir */ }
    }
    return l;
  }

  async al(p: Paket): Promise<AlisSonucu> {
    if (!p.paket) { this.degisti(true); return 'oldu'; }
    try {
      const { customerInfo } = await (await this.baglan()).P.purchasePackage({ aPackage: p.paket });
      const v = varMi(customerInfo);
      this.degisti(v);
      return v ? 'oldu' : 'bekliyor';
    } catch (e) {
      const h = e as { code?: string | number; userCancelled?: boolean; data?: { userCancelled?: boolean } };
      if (h.userCancelled || h.data?.userCancelled || String(h.code) === '1') return 'vazgecti';
      return String(h.code) === '20' ? 'bekliyor' : 'hata';
    }
  }

  /** true: kart geri geldi, false: bu hesapta yok. Bağlantı hatasında fırlatır. */
  async geriYukle(): Promise<boolean> {
    if (this.deneme) return false;
    const { customerInfo } = await (await this.baglan()).P.restorePurchases();
    const v = varMi(customerInfo);
    this.degisti(v);
    return v;
  }
}

const varMi = (c: CustomerInfo) => HAK in c.entitlements.active;
