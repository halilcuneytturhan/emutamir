/** Dövme bakır cezve: kalaylı iç, pirinç sap. */
import { egri, percin, yumusak } from './bicim';
import type { Esya } from './esya';
import type { Malzeme, V3, Yama } from '../sim/yuzey';

const BAKIR: Malzeme = { renk: [0.92, 0.385, 0.215], metal: 1, parlak: 0.13, donuk: 0.5, kir: 'bakir' };
const KALAY: Malzeme = { renk: [0.66, 0.63, 0.58], metal: 1, parlak: 0.24, donuk: 0.55, kir: 'bakir' };
const PIRINC: Malzeme = { renk: [0.88, 0.60, 0.21], metal: 1, parlak: 0.15, donuk: 0.5, kir: 'bakir' };
const TAU = Math.PI * 2;

// Gövde kesiti (r, y): taban merkezinden ağız kenarına.
const dis = egri([
  [0, 0.015], [0.4, 0.0], [0.7, 0.0], [0.84, 0.05], [0.915, 0.2], [0.9, 0.42], [0.8, 0.68],
  [0.665, 0.92], [0.625, 1.06], [0.665, 1.2], [0.755, 1.335], [0.772, 1.365], [0.755, 1.385],
]);
const ic = egri([
  [0.755, 1.385], [0.73, 1.365], [0.63, 1.205], [0.59, 1.06], [0.63, 0.92], [0.765, 0.67],
  [0.86, 0.42], [0.865, 0.24], [0.77, 0.13], [0.42, 0.055], [0, 0.03],
]);

// Ağzın iki yanında akıtma ucu: cezve hangi elle tutulursa tutulsun dökülür.
function agiz(f: number, y: number): number {
  const k = yumusak(1.0, 1.385, y);
  if (k === 0) return 0;
  const d = Math.atan2(Math.sin(f - Math.PI / 2), Math.cos(f - Math.PI / 2));
  return k * (0.17 * Math.exp(-((d / 0.27) ** 2)) - 0.03 * Math.exp(-(((Math.abs(d) - 0.55) / 0.3) ** 2)));
}

/** İki çukurun birleştiği sırtın yumuşaklığı: ağın birkaç köşesine yayılmazsa parlayınca yansıma basamak basamak kırılır. */
const SIRT = 0.0017;

/** Çekiç izleri: kaydırılmış sıralar halinde sığ çukurlar. */
function dovme(f: number, y: number): number {
  const guc = yumusak(0.05, 0.14, y) * (1 - yumusak(0.84, 0.9, y));
  if (guc === 0) return 0;
  const satirB = 0.105, s = Math.round(y / satirB);
  let top = 0;
  for (let j = s - 1; j <= s + 1; j++) {
    const adet = 38, kay = (j & 1) * 0.5;
    const a = (f / TAU) * adet - kay, k = Math.round(a);
    for (let i = k - 1; i <= k + 1; i++) {
      const w = ((i % adet) + adet) % adet;
      const jx = Math.sin(w * 12.9 + j * 78.2) * 0.16, jy = Math.sin(w * 39.3 + j * 11.1) * 0.014;
      const dx = ((a - i - jx) / adet) * TAU * 0.85, dy = y - (j * satirB + jy);
      top += Math.exp(-(dx * dx + dy * dy) / SIRT);
    }
  }
  const en = Math.max(0, -SIRT * Math.log(top)) / 0.0058;
  return guc * (1 - Math.exp(-1.5 * en)) * 0.0155;
}

function govdeR(y: number): number {
  let a = 0.3, b = 1;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (dis.al(m, 1) < y) a = m; else b = m; }
  return dis.al(a, 0);
}

const disYama: Yama = {
  ad: 'dis', sarU: true, segU: 304, segV: 230, malzeme: BAKIR, ters: true,
  // Tabanın ortası çok az sayılır; oyuncuyu cezveyi ters çevirmeye zorlamayalım.
  agirlik: (_u, v) => (dis.al(v, 0) < 0.72 && v < 0.4 ? 0.25 : 1),
  fn: (u, v, o, kaba) => {
    const f = u * TAU;
    let r = dis.al(v, 0), y = dis.al(v, 1);
    const tr = dis.teget(v, 0), ty = dis.teget(v, 1), l = Math.hypot(tr, ty) || 1;
    let d = 0;
    if (!kaba && v > 0.3) {
      d = dovme(f, y);
      // Boyundaki iki ince oyma çizgi.
      for (const c of [0.93, 0.985]) d -= 0.011 * Math.exp(-(((y - c) / 0.011) ** 2));
    }
    r += agiz(f, y) + (ty / l) * d;
    y -= (tr / l) * d;
    o[0] = Math.cos(f) * r;
    o[1] = y;
    o[2] = Math.sin(f) * r;
  },
};

const icYama: Yama = {
  ad: 'ic', sarU: true, segU: 128, segV: 90, malzeme: KALAY, ters: true, yogunluk: 0.55,
  // Dar boğazdan parmak girmez: boynun altı kendiliğinden temizlenir.
  agirlik: (_u, v) => 0.6 * (1 - yumusak(0.13, 0.2, v)),
  aciklik: { eksen: [0, 1, 0], esik: 0.45 },
  fn: (u, v, o) => {
    const f = u * TAU, y = ic.al(v, 1), r = ic.al(v, 0) + (v < 0.5 ? agiz(f, y) : 0);
    o[0] = Math.cos(f) * r;
    o[1] = y;
    o[2] = Math.sin(f) * r;
  },
};

// Sapı gövdeye bağlayan yaprak biçimli levha.
const levha: Yama = {
  ad: 'levha', sarU: false, segU: 36, segV: 36, malzeme: PIRINC, ters: true,
  fn: (u, v, o) => {
    const a = u * 2 - 1, b = v * 2 - 1;
    const y = 0.93 + b * 0.235;
    const en = 0.215 * Math.sqrt(Math.max(0, 1 - b * b * 0.93)) * (1 - 0.18 * b);
    const f = a * en * 1.35;
    const kalin = 0.052 * (1 - Math.abs(a) ** 7) * (1 - Math.abs(b) ** 7) - 0.012;
    const r = govdeR(y) + kalin;
    o[0] = Math.cos(f) * r;
    o[1] = y;
    o[2] = Math.sin(f) * r;
  },
};

const sapEgri = egri([[0.62, 0.95], [0.78, 1.0], [1.05, 1.15], [1.35, 1.335], [1.66, 1.47]]);
const sap: Yama = {
  ad: 'sap', sarU: true, segU: 32, segV: 60, malzeme: PIRINC, yogunluk: 1.15, ters: true,
  fn: (u, v, o) => {
    const f = u * TAU, c = Math.cos(f), s = Math.sin(f);
    const x = sapEgri.al(v, 0), y = sapEgri.al(v, 1);
    const tx = sapEgri.teget(v, 0), ty = sapEgri.teget(v, 1), l = Math.hypot(tx, ty) || 1;
    // Ortada incelir, uçlarda açılır; kesit yumuşak köşeli.
    const en = 0.074 + 0.05 * (1 - yumusak(0, 0.4, v)) + 0.022 * yumusak(0.6, 0.95, v);
    const k = 0.04 + 0.012 * (1 - v);
    const p = 2 / 3.2;
    const w = Math.sign(c) * Math.abs(c) ** p * en, h = Math.sign(s) * Math.abs(s) ** p * k;
    o[0] = x - (ty / l) * h;
    o[1] = y + (tx / l) * h;
    o[2] = w;
  },
};

const HX = 1.765, HY = 1.51;
const halka: Yama = {
  ad: 'halka', sarU: true, segU: 24, segV: 48, malzeme: PIRINC,
  fn: (u, v, o) => {
    const a = v * TAU, f = u * TAU, R = 0.088;
    const e = R + Math.cos(f) * 0.043, h = Math.sin(f) * 0.04;
    const x = Math.cos(a) * e, z = Math.sin(a) * e, eg = 0.36;
    o[0] = HX + x * Math.cos(eg) - h * Math.sin(eg);
    o[1] = HY + x * Math.sin(eg) + h * Math.cos(eg);
    o[2] = z;
  },
};

const pr = (y: number, z: number, i: number): Yama => {
  const r = govdeR(y) + 0.03, f = z / r;
  const m: V3 = [Math.cos(f) * r, y, Math.sin(f) * r];
  return percin(`percin${i}`, m, [Math.cos(f), 0.1, Math.sin(f)], 0.042, { malzeme: BAKIR });
};

export const cezve: Esya = {
  id: 'cezve',
  yamalar: [disYama, icYama, levha, sap, halka, pr(0.78, 0, 1), pr(1.02, 0.15, 2), pr(1.02, -0.15, 3)],
  camlar: [],
  merkez: [0.4, 0.7, 0],
  alt: 0,
  boyut: [2.8, 1.55, 1.85],
  durus: -0.62,
  islemler: ['kazima', 'kopuk', 'yikama', 'parlatma'],
  vidalar: [],
  parcalar: [],
  imza: 'kaynar',
};
