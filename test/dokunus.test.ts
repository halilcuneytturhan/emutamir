import { expect, it } from 'vitest';
import { ESYALAR } from '../src/esya/hepsi';
import { sertlik } from '../src/sim/dokunus';

it('metal en sert, keçe ve lastik en yumuşak; her eşyada 0..1 kalır', () => {
  const taban = { renk: [0, 0, 0] as [number, number, number], donuk: 0.9, kir: 'toz' as const };
  const m = (metal: number, parlak: number) => sertlik({ ...taban, metal, parlak });
  expect(m(1, 0.15)).toBe(1);
  expect(m(0, 0.2)).toBeGreaterThan(m(0, 0.34));
  expect(m(0, 0.34)).toBeGreaterThan(m(0, 0.6));
  expect(m(0, 0.85)).toBe(0);
  for (const e of Object.values(ESYALAR)) for (const y of e.yamalar) { const s = sertlik(y.malzeme); expect(s >= 0 && s <= 1).toBe(true); }
});
it('oyunun istediği döngü ve splash sesleri yerinde', () => {
  const var_ = Object.keys(import.meta.glob('../public/ses/*.mp3'));
  for (const ad of ['kazima', 'kopuk', 'yikama', 'boya', 'bez_sert', 'bez_yumusak', 'splash']) expect(var_.includes(`../public/ses/${ad}.mp3`)).toBe(true);
});
