import { expect, test } from 'vitest';
import kaynak from '../plugins/reklam/ios/Sources/ReklamPlugin/ReklamPlugin.swift?raw';

test('yerel eklentide her reklam isteği mağaza kurulumu denetiminden geçer', () => {
  const istekler = [...kaynak.matchAll(/(\w+)Ad\.load\(with: (.+?), request/g)].map((m) => [m[1], m[2]]);
  expect(istekler).toEqual([
    ['Rewarded', 'ReklamGuvenligi.birim(birim, odullu: true)'],
    ['Interstitial', 'ReklamGuvenligi.birim(birim, odullu: false)'],
  ]);
});

test('gerçek birim yalnız App Store makbuzuyla açılır', () => {
  expect(kaynak).toContain('appStoreReceiptURL?.lastPathComponent == "receipt"');
});
