/** Tuvalde üretilen dokular: ahşap, delikli pano, ince gürültü, ışık lekesi. */
import * as THREE from 'three';
import { gurultu, katmanli, rastgele } from '../sim/rastgele';

export function tuval(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

export function dokuYap(c: HTMLCanvasElement, renk = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (renk) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Tahta kalaslar; damar x boyunca uzanır. */
export function ahsap(w: number, h: number, kalas: number, koyu: number[], acik: number[], tohum: number, asinma = 0): THREE.CanvasTexture {
  const [c, x] = tuval(w, h);
  const d = x.createImageData(w, h), r = rastgele(tohum);
  const kb = h / kalas;
  const ton = Array.from({ length: kalas }, () => [r() * 90, 0.86 + r() * 0.24, r() * 50]);
  for (let j = 0; j < h; j++) {
    const k = Math.min(kalas - 1, Math.floor(j / kb)), [o, t, budak] = ton[k];
    const yk = (j - k * kb) / kb;
    let bukul = 0, asin = 0;
    for (let i = 0; i < w; i++) {
      // Geniş desen yavaş değişir; dört pikselde bir hesaplamak yeter.
      if (i % 4 === 0) {
        const X = i / w * 6;
        bukul = katmanli(X * 0.7 + o, yk * 1.6 + o, 1, 3);
        if (asinma) asin = asinma * (katmanli(X * 1.3 + 7, j / h * 4, 5, 4) - 0.45);
      }
      const halka = Math.sin((yk * 9 + bukul * 11 + budak) * 2.1) * 0.5 + 0.5;
      const lif = gurultu(i * 0.05 + o * 9, j * 0.9, 3) * 0.65 + gurultu(i * 0.012 + o, j * 0.33, 8) * 0.35;
      let m = 0.2 + halka * 0.38 + (lif - 0.5) * 0.5;
      const kenar = Math.min(yk, 1 - yk) * kb;
      const ara = kenar < 1.6 ? 0.38 : kenar < 4 ? 0.82 : 1;
      m += asin;
      m = Math.min(1, Math.max(0, m));
      const p = (j * w + i) * 4;
      for (let e = 0; e < 3; e++) d.data[p + e] = (koyu[e] + (acik[e] - koyu[e]) * m) * t * ara;
      d.data[p + 3] = 255;
    }
  }
  x.putImageData(d, 0, 0);
  return dokuYap(c);
}

/** Boyalı delikli pano: bir karede bir delik, döşenerek kullanılır. */
export function pano(): THREE.CanvasTexture {
  const S = 512, n = 4, b = S / n;
  const [c, x] = tuval(S, S);
  const d = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const g = (gurultu(i * 0.4, j * 0.06, 2) - 0.5) * 9 + (gurultu(i / 64, j / 64, 5) - 0.5) * 7, p = (j * S + i) * 4;
    d.data[p] = 186 + g; d.data[p + 1] = 150 + g; d.data[p + 2] = 110 + g; d.data[p + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const X = (i + 0.5) * b, Y = (j + 0.5) * b, R = b * 0.105;
    x.fillStyle = 'rgba(255,232,196,.55)';
    x.beginPath(); x.arc(X, Y + 2.5, R + 1, 0, 7); x.fill();
    const g = x.createRadialGradient(X, Y + R * 0.5, 0, X, Y, R);
    g.addColorStop(0, '#5b3b22'); g.addColorStop(1, '#2c1a0f');
    x.fillStyle = g;
    x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill();
  }
  const t = dokuYap(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Döşenebilir ince gürültü (R kaba, G ince, B çizik). */
export function inceGurultu(): THREE.DataTexture {
  const S = 256, d = new Uint8Array(S * S * 4), r = rastgele(11);
  // Döşensin diye dört köşeyi karıştır.
  const dos = (f: (x: number, y: number) => number, i: number, j: number) => {
    const a = i / S, b = j / S;
    return (f(i, j) * (1 - a) + f(i - S, j) * a) * (1 - b) + (f(i, j - S) * (1 - a) + f(i - S, j - S) * a) * b;
  };
  const kaba = (x: number, y: number) => katmanli(x / 22, y / 22, 3, 3);
  const ince = (x: number, y: number) => katmanli(x / 5, y / 5, 9, 2);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const p = (j * S + i) * 4;
    d[p] = Math.min(255, Math.max(0, (dos(kaba, i, j) - 0.5) * 420 + 128));
    d[p + 1] = Math.min(255, Math.max(0, (dos(ince, i, j) - 0.5) * 380 + 128));
    d[p + 2] = 0; d[p + 3] = 255;
  }
  for (let k = 0; k < 190; k++) {
    let x = r() * S, y = r() * S;
    const a = r() * 7, boy = 15 + r() * 70, g = 60 + r() * 150;
    for (let s = 0; s < boy; s++) {
      const p = ((((y | 0) + S) % S) * S + (((x | 0) + S) % S)) * 4;
      d[p + 2] = Math.max(d[p + 2], g * Math.sin((s / boy) * Math.PI));
      x += Math.cos(a + s * 0.006); y += Math.sin(a + s * 0.006);
    }
  }
  const t = new THREE.DataTexture(d, S, S);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

export function isikLekesi(ic = 'rgba(255,255,255,1)', dis = 'rgba(255,255,255,0)', us = 0.4): THREE.CanvasTexture {
  const [c, x] = tuval(64, 64);
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, ic);
  g.addColorStop(us, ic.replace(/[\d.]+\)$/, '.35)'));
  g.addColorStop(1, dis);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return dokuYap(c);
}

/** Dört kollu parıltı. */
export function parilti(): THREE.CanvasTexture {
  const S = 128, [c, x] = tuval(S, S), d = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const a = Math.abs(i - S / 2 + 0.5) / (S / 2), b = Math.abs(j - S / 2 + 0.5) / (S / 2), q = Math.hypot(a, b);
    const kol = Math.exp(-b * 34) * Math.max(0, 1 - a) ** 2 + Math.exp(-a * 34) * Math.max(0, 1 - b) ** 2;
    const v = Math.min(1, kol + Math.exp(-q * q * 60)), p = (j * S + i) * 4;
    d.data[p] = 255; d.data[p + 1] = 246; d.data[p + 2] = 222; d.data[p + 3] = v * 255;
  }
  x.putImageData(d, 0, 0);
  return dokuYap(c);
}

/** Pencereden duvara düşen eğik ışık. */
export function pencereIsigi(): THREE.CanvasTexture {
  const [c, x] = tuval(512, 512);
  x.filter = 'blur(9px)';
  x.transform(1, 0.28, -0.42, 1, 130, -40);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
    x.fillStyle = `rgba(255,214,140,${0.95 - j * 0.12})`;
    x.fillRect(70 + i * 126, 70 + j * 116, 108, 98);
  }
  return dokuYap(c);
}

/** Havadaki ışık huzmesi: kenarları ve ucu eriyen şerit. */
export function huzme(): THREE.CanvasTexture {
  const [c, x] = tuval(256, 64), d = x.createImageData(256, 64);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 256; i++) {
    const p = (j * 256 + i) * 4, v = Math.sin((Math.PI * (j + 0.5)) / 64) ** 2.2, u = i / 256;
    d.data[p] = d.data[p + 1] = d.data[p + 2] = 255;
    d.data[p + 3] = 255 * v * Math.min(1, u * 6) * (1 - u) ** 1.2;
  }
  x.putImageData(d, 0, 0);
  return dokuYap(c);
}
