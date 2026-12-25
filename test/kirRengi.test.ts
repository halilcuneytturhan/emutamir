import { expect, test } from 'vitest';
import { kirDegeri } from '../src/sahne/esyaGorunum';
import { KIRLER } from '../src/sim/istek';

test('özel kir yokken pasın kendi rengi görünür', () => {
  expect(kirDegeri(null).w).toBe(0);
});

test('özel kir pasın rengini tümüyle alır', () => {
  for (const k of KIRLER) expect(kirDegeri(k).w).toBe(1);
});
