import { expect, it } from 'vitest';
import sayfa from '../index.html?raw';
import stil from '../src/stil.css?raw';

it('arayüzün sınıfları splash logosuna karışmaz', () => {
  const splash = new Set([...sayfa.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(' ')));
  expect(splash).toContain('kilit');
  expect(stil).toContain('#splash .kilit');
  const seciciler = [...stil.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(',')).map((s) => s.trim());
  const karisan = seciciler.filter((s) => !s.includes('#') && [...s.matchAll(/\.([\w-]+)/g)].some((m) => splash.has(m[1])));
  expect(karisan).toEqual([]);
});
