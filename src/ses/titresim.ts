import { Haptics, ImpactStyle } from '@capacitor/haptics';

let son = 0;
export const titresim = {
  acik: true,
  /** Pul kopması gibi sık olaylar; art arda gelince seyreltilir. */
  tik(ara = 45): void {
    const t = performance.now();
    if (!this.acik || t - son < ara) return;
    son = t;
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  },
  vur(): void {
    if (!this.acik) return;
    son = performance.now();
    void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
  },
};
