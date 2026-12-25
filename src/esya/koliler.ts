/** Haftalık koliler. Her kolide üç eşya vardır; ilki herkese açıktır. */
import { boya, cizgi, daire, dikdortgen, disli, kapali, Kit, M, renkli, saatYuzu, yazi, zemin } from './kit';
import type { Esya } from './esya';
import type { V3 } from '../sim/yuzey';

const D = Math.PI / 2, T = Math.PI * 2, ON: V3 = [D, 0, 0], SAG: V3 = [0, 0, -D];
const c = Math.cos, s = Math.sin;
/** Üstten kurma anahtarı biçiminde kelebek başlı vida gövdesi gibi küçük ortaklar. */
const topuz = (k: Kit, m: typeof M.pirinc, r: number, y: V3) => k.kure(m, r, { y });

// --- 1. Mutfak -------------------------------------------------------------
const caydanlik = (): Esya => {
  const k = new Kit(), g = boya(0xbe4228, 0.12);
  k.torna(g, [[0, 0], [0.75, 0], [0.92, 0.12], [0.95, 0.45], [0.82, 0.8], [0.6, 0.92], [0, 0.92]]);
  k.torna(g, [[0, 0.95], [0.5, 0.95], [0.62, 1.05], [0.64, 1.3], [0.52, 1.58], [0.36, 1.66], [0, 1.66]]);
  k.halka(M.krom, 0.6, 0.035, { y: [0, 0.94, 0] }).torna(M.krom, [[0, 1.64], [0.38, 1.64], [0.36, 1.7], [0.15, 1.78], [0, 1.79]], { kose: 0.02 });
  k.parca([0.2, 0.8, 0.5], (q) => q.torna(M.bakalit, [[0, 1.78], [0.05, 1.78], [0.05, 1.84], [0.12, 1.9], [0.1, 1.99], [0, 2.02]]));
  k.boru(g, [[-0.8, 0.35, 0], [-1.12, 0.5, 0], [-1.22, 0.78, 0], [-1.4, 0.9, 0]], (t) => 0.15 - t * 0.075);
  k.boru(g, [[-0.55, 1.18, 0], [-0.78, 1.28, 0], [-0.86, 1.46, 0], [-1.0, 1.55, 0]], (t) => 0.1 - t * 0.05);
  k.boru(M.bakalit, [[0.85, 0.72, 0], [1.2, 0.78, 0], [1.28, 0.5, 0], [1.1, 0.2, 0]], 0.07).boru(M.bakalit, [[0.52, 1.5, 0], [0.88, 1.55, 0], [0.95, 1.32, 0], [0.82, 1.1, 0]], 0.06);
  return k.bitir('caydanlik', ['kazima', 'yikama', 'cekic', 'boya', 'takma', 'parlatma'], { imza: 'kaynar', durus: -0.25 });
};
const havan = (): Esya => {
  const k = new Kit();
  k.torna(M.pirinc, [[0, 0], [0.62, 0], [0.64, 0.12], [0.45, 0.22], [0.42, 0.34], [0.6, 0.7], [0.68, 1.2], [0.8, 1.4], [0.76, 1.45], [0.62, 1.38], [0.55, 1.1], [0.42, 0.6], [0, 0.5]]);
  k.halka(M.pirinc, 0.63, 0.035, { y: [0, 0.95, 0] }).halka(M.pirinc, 0.57, 0.03, { y: [0, 0.62, 0] });
  for (const x of [-1, 1]) k.boru(M.pirinc, [[x * 0.62, 1.12, 0], [x * 0.88, 1.12, 0], [x * 0.88, 0.8, 0], [x * 0.58, 0.8, 0]], 0.055);
  k.parca([0, 0.9, 0.4], (q) => q.torna(M.pirinc, [[0, 0], [0.17, 0.03], [0.19, 0.14], [0.09, 0.3], [0.075, 0.9], [0.09, 1.25], [0.17, 1.42], [0.13, 1.55], [0, 1.58]], { y: [-0.1, 0.62, 0], d: [0, 0, -0.32] }));
  return k.bitir('havan', ['kazima', 'kopuk', 'yikama', 'cekic', 'takma', 'parlatma'], { imza: 'gong' });
};
const semaver = (): Esya => {
  const k = new Kit();
  k.prizma(M.pirinc, dikdortgen(1.05, 1.05, 0.08), 0.12, { y: [0, 0.12, 0] });
  for (const x of [-1, 1]) for (const z of [-1, 1]) topuz(k, M.pirinc, 0.09, [x * 0.42, 0.05, z * 0.42]);
  k.torna(M.pirinc, [[0, 0.17], [0.42, 0.18], [0.3, 0.3], [0.26, 0.42], [0.42, 0.55], [0.7, 0.9], [0.74, 1.35], [0.66, 1.62], [0.7, 1.72], [0.5, 1.8], [0.3, 1.84], [0, 1.84]]);
  k.tekrar(14, (a) => k.boru(M.pirinc, [0.62, 0.95, 1.3, 1.58].map((y, i): V3 => { const r = [0.49, 0.73, 0.765, 0.7][i]; return [c(a) * r, y, s(a) * r]; }), 0.022));
  k.torna(M.pirinc, [[0, 1.8], [0.24, 1.8], [0.2, 1.95], [0.32, 2.08], [0.34, 2.14], [0, 2.14]]);
  k.torna(M.beyaz, [[0, 2.14], [0.22, 2.14], [0.34, 2.3], [0.32, 2.5], [0.2, 2.62], [0, 2.64]], { resim: undefined }).kure(M.pirinc, 0.055, { y: [0, 2.68, 0] });
  k.boru(M.beyaz, [[-0.28, 2.3, 0], [-0.48, 2.4, 0], [-0.54, 2.56, 0]], (t) => 0.07 - t * 0.03).boru(M.beyaz, [[0.28, 2.5, 0], [0.5, 2.5, 0], [0.48, 2.26, 0], [0.3, 2.24, 0]], 0.035);
  for (const x of [-1, 1]) k.boru(M.koyuAhsap, [[x * 0.72, 1.45, 0], [x * 1.0, 1.5, 0], [x * 1.0, 1.15, 0], [x * 0.72, 1.12, 0]], 0.06);
  k.silindir(M.pirinc, 0.07, 0.4, { y: [0, 0.78, 0.72], d: ON }).kure(M.pirinc, 0.1, { y: [0, 0.78, 0.92] }).boru(M.pirinc, [[0, 0.78, 0.92], [0, 0.7, 1.02], [0, 0.6, 1.02]], 0.045);
  k.parca([0, 0.3, 0.9], (q) => q.silindir(M.pirinc, 0.025, 0.24, { y: [0, 0.94, 0.92] }).kutu(M.pirinc, 0.3, 0.09, 0.05, { y: [0, 1.07, 0.92], r: 0.024 }));
  return k.bitir('semaver', ['kazima', 'kopuk', 'yikama', 'takma', 'parlatma'], { imza: 'kaynar', durus: -0.3 });
};

// --- 2. Okul Yılları -------------------------------------------------------
const kalemtiras = (): Esya => {
  const k = new Kit(), g = boya(0x2f5d8a, 0.15);
  k.kutu(g, 1.1, 0.16, 1.5, { y: [0, 0.08, 0], r: 0.2 }).kutu(g, 0.42, 0.7, 0.5, { y: [0, 0.45, 0.05], r: 0.12, dar: 0.8 });
  k.silindir(g, 0.48, 0.85, { y: [0, 1.08, 0.05], d: ON, pah: 0.1 }).torna(M.krom, [[0, 0], [0.32, 0], [0.3, 0.1], [0.1, 0.28], [0, 0.28]], { kose: 0.03, y: [0, 1.08, 0.46], d: ON });
  k.cam([[0, 0.1], [0.3, 0.1], [0.34, 0.16], [0.34, 0.6], [0, 0.62]], { y: [0, 0.14, -0.35], kose: 0.04 });
  k.boru(M.krom, [[0, 1.08, -0.38], [0, 1.08, -0.62], [0.25, 1.3, -0.66], [0.5, 1.56, -0.66]], 0.045);
  k.parca([0, 0.2, -1], (q) => q.torna(M.mese, [[0, 0], [0.09, 0.02], [0.13, 0.2], [0.1, 0.36], [0, 0.4]], { y: [0.52, 1.58, -0.64], d: [-D, 0, 0] }));
  k.prizma(renkli(0xf6b840, 0.35), disli(0.075, 6, 0.08), 0.9, { y: [0, 1.08, 1.12], d: ON }).torna(M.mese, [[0, 0], [0.07, 0], [0.02, 0.2], [0, 0.22]], { y: [0, 1.08, 0.68], d: [-D, 0, 0] }).silindir(renkli(0xd98a80, 0.6), 0.07, 0.14, { y: [0, 1.08, 1.62], d: ON });
  k.vida([-0.4, 0.17, 0.6], [0, 1, 0], 0.06).vida([0.4, 0.17, 0.6], [0, 1, 0], 0.06);
  return k.bitir('kalemtiras', ['sokme', 'kazima', 'kopuk', 'yikama', 'boya', 'takma'], { imza: 'cark', durus: 0.65 });
};
const kureDunya = (): Esya => {
  const k = new Kit();
  // Kabaca kıta lekeleri; gerçek harita iddiası yok, çocuk atlası gibi.
  k.kure(renkli(0x3f7fa3, 0.2), 0.95, { y: [0, 1.5, 0], d: [0, 0, -0.4], yogunluk: 1.05, resim: (x, S) => {
    zemin(x, S, '#4a8db0');
    const kita = (n: number[][], r: string) => { x.fillStyle = r; x.beginPath(); n.forEach(([a, b], i) => (i ? x.lineTo(a * S, b * S) : x.moveTo(a * S, b * S))); x.closePath(); x.fill(); x.strokeStyle = '#5a3524'; x.lineWidth = S * 0.004; x.lineJoin = 'round'; x.stroke(); };
    // v aşağıdan yukarı: 0 güney kutbu.
    kita([[0.06, 0.86], [0.2, 0.9], [0.27, 0.8], [0.22, 0.7], [0.17, 0.6], [0.14, 0.66], [0.07, 0.74]], '#e3b04b');
    kita([[0.2, 0.55], [0.28, 0.52], [0.31, 0.44], [0.25, 0.3], [0.22, 0.2], [0.2, 0.35], [0.18, 0.47]], '#8fae58');
    kita([[0.46, 0.82], [0.55, 0.88], [0.6, 0.76], [0.55, 0.7], [0.47, 0.71]], '#d97b4f');
    kita([[0.45, 0.66], [0.56, 0.67], [0.62, 0.56], [0.57, 0.45], [0.54, 0.31], [0.5, 0.33], [0.48, 0.47], [0.43, 0.55]], '#e8c36a');
    kita([[0.6, 0.86], [0.75, 0.92], [0.92, 0.88], [0.94, 0.76], [0.85, 0.66], [0.78, 0.56], [0.74, 0.66], [0.66, 0.63], [0.6, 0.74]], '#9fb765');
    kita([[0.82, 0.42], [0.9, 0.45], [0.95, 0.35], [0.88, 0.29], [0.81, 0.33]], '#d97b4f');
    x.fillStyle = '#f7f0e4'; x.fillRect(0, 0, S, S * 0.09); x.fillRect(0, S * 0.955, S, S * 0.05);
    for (let i = 1; i < 12; i++) cizgi(x, S, i / 12, 0, i / 12, 1, 0.0025, '#ffffff77');
    for (let i = 1; i < 6; i++) cizgi(x, S, 0, i / 6, 1, i / 6, i === 3 ? 0.006 : 0.0025, '#ffffff77');
  } });
  const e = 0.4;
  k.boru(M.pirinc, Array.from({ length: 13 }, (_, i): V3 => { const a = -D - e + (i / 12) * Math.PI; return [c(a) * 1.1, 1.5 + s(a) * 1.1, 0]; }), 0.05, { yassi: 1.5 });
  for (const q of [-1, 1]) k.silindir(M.pirinc, 0.05, 0.26, { y: [q * s(e) * 1.02, 1.5 + q * c(e) * 1.02, 0], d: [0, 0, -e] });
  k.torna(M.ceviz, [[0, 0], [0.7, 0], [0.72, 0.08], [0.45, 0.16], [0.14, 0.24], [0.1, 0.36], [0, 0.42]]);
  k.parca([0.4, 0.9, 0.3], (q) => q.torna(M.pirinc, [[0, 0], [0.09, 0], [0.05, 0.07], [0.1, 0.14], [0, 0.22]], { y: [s(e) * 1.13, 1.5 + c(e) * 1.13, 0], d: [0, 0, -e] }));
  k.vida([0.38, 0.17, 0.3], [0, 1, 0.2], 0.06);
  return k.bitir('kure', ['sokme', 'kazima', 'kopuk', 'yikama', 'takma', 'parlatma'], { imza: 'cark', durus: -0.1 });
};
const okulzili = (): Esya => {
  const k = new Kit();
  k.torna(M.pirinc, [[0, 1.1], [0.2, 1.1], [0.34, 0.98], [0.42, 0.6], [0.56, 0.25], [0.8, 0.05], [0.8, 0], [0.72, 0.02], [0.5, 0.22], [0.36, 0.6], [0.28, 0.92], [0, 1.0]]);
  k.halka(M.pirinc, 0.45, 0.025, { y: [0, 0.55, 0] }).halka(M.pirinc, 0.6, 0.025, { y: [0, 0.22, 0] });
  k.torna(M.ceviz, [[0, 1.08], [0.12, 1.1], [0.09, 1.25], [0.15, 1.5], [0.16, 1.8], [0.1, 2.05], [0.14, 2.18], [0.09, 2.3], [0, 2.32]]).halka(M.pirinc, 0.12, 0.035, { y: [0, 1.14, 0] });
  k.parca([0, 0.1, 1], (q) => q.silindir(M.demir, 0.025, 0.7, { y: [0, 0.35, 0] }).kure(M.demir, 0.13, { y: [0, -0.05, 0] }));
  return k.bitir('okulzili', ['kazima', 'kopuk', 'yikama', 'takma', 'parlatma'], { imza: 'gong' });
};

// --- 3. Balıkçı Barınağı ---------------------------------------------------
const fener = (): Esya => {
  const k = new Kit(), g = boya(0xbe4228, 0.16);
  k.torna(g, [[0, 0], [0.6, 0], [0.64, 0.08], [0.6, 0.38], [0.45, 0.48], [0, 0.48]], { kose: 0.05 }).torna(g, [[0, 1.42], [0.44, 1.42], [0.5, 1.5], [0.36, 1.66], [0.3, 1.85], [0.38, 1.9], [0.3, 2.0], [0, 2.04]], { kose: 0.03 });
  k.cam([[0.38, 0.48], [0.5, 0.66], [0.52, 0.95], [0.46, 1.25], [0.36, 1.43]]);
  k.boru(renkli(0xf6b840, 0.5), [[0, 0.62, 0], [0.02, 0.78, 0], [0, 1.02, 0]], (t) => 0.09 * s(Math.PI * Math.min(1, t * 0.8 + 0.16)), { agirlik: 0 }).silindir(M.pirinc, 0.14, 0.18, { y: [0, 0.54, 0] });
  for (const x of [-1, 1]) k.boru(g, [[x * 0.6, 0.3, 0], [x * 0.74, 0.6, 0], [x * 0.74, 1.35, 0], [x * 0.42, 1.62, 0]], 0.05);
  for (const y of [0.75, 1.15]) k.halka(M.celik, 0.56, 0.018, { y: [0, y, 0] });
  k.tekrar(4, (a) => k.boru(M.celik, [[c(a + 0.8) * 0.5, 0.48, s(a + 0.8) * 0.5], [c(a + 0.8) * 0.57, 0.95, s(a + 0.8) * 0.57], [c(a + 0.8) * 0.44, 1.44, s(a + 0.8) * 0.44]], 0.018));
  k.parca([0, 0.2, 1], (q) => q.torna(M.pirinc, [[0, 0], [0.13, 0], [0.13, 0.06], [0.06, 0.1], [0, 0.1]], { kose: 0.02, y: [0, 0.24, 0.62], d: ON }));
  k.boru(M.celik, [[-0.76, 1.3, 0], [-0.7, 2.0, 0.1], [0, 2.38, 0.15], [0.7, 2.0, 0.1], [0.76, 1.3, 0]], 0.028);
  return k.bitir('fener', ['kazima', 'yikama', 'cekic', 'boya', 'takma', 'parlatma'], { imza: 'dalga', durus: -0.3 });
};
const dumen = (): Esya => {
  const k = new Kit(), Y = 1.3;
  k.halka(M.ceviz, 0.86, 0.1, { y: [0, Y, 0], d: ON }).halka(M.pirinc, 0.86, 0.045, { y: [0, Y, 0.08], d: ON });
  k.torna(M.ceviz, [[0, -0.14], [0.24, -0.14], [0.26, 0], [0.24, 0.14], [0, 0.14]], { kose: 0.04, y: [0, Y, 0], d: ON }).kadran(M.pirinc, 0.19, { y: [0, Y, 0.15], bombe: 0.07 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * T, kur = (q: Kit) => q.torna(M.ceviz, [[0, 0.95], [0.05, 0.95], [0.05, 1.0], [0.085, 1.12], [0.06, 1.3], [0, 1.34]], { y: [0, Y, 0], d: [0, 0, -a] });
    k.torna(M.mese, [[0, 0.2], [0.05, 0.2], [0.07, 0.45], [0.045, 0.6], [0.06, 0.8], [0, 0.82]], { y: [0, Y, 0], d: [0, 0, -a] });
    if (i === 1) k.parca([0.4, 0.4, 0.8], kur as (q: Kit) => void); else kur(k);
  }
  for (const a of [0.4, 2, 3.5, 5.1]) k.vida([s(a) * 0.86, Y + c(a) * 0.86, 0.12], [0, 0, 1], 0.045);
  return k.bitir('dumen', ['kazima', 'kopuk', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'dalga', durus: -0.35 });
};
const oltamakinesi = (): Esya => {
  const k = new Kit(), g = boya(0x2f5d8a, 0.14);
  k.torna(g, [[0, -0.2], [0.62, -0.2], [0.68, -0.1], [0.66, 0.06], [0, 0.06]], { kose: 0.05, y: [0, 1, -0.32], d: ON });
  k.torna(M.krom, [[0, 0], [0.62, 0], [0.62, 0.06], [0.36, 0.1], [0.36, 0.42], [0.62, 0.46], [0.62, 0.52], [0, 0.52]], { kose: 0.02, y: [0, 1, -0.22], d: ON });
  k.torna(renkli(0xe8dcb6, 0.6), [[0, 0], [0.5, 0], [0.52, 0.15], [0.5, 0.3], [0, 0.3]], { y: [0, 1, -0.11], d: ON });
  k.tekrar(6, (a) => k.kadran(M.siyah, 0.1, { y: [c(a) * 0.46, 1 + s(a) * 0.46, 0.305], kalin: 0.015 }));
  k.kadran(M.pirinc, 0.2, { y: [0, 1, 0.33], bombe: 0.05, kalin: 0.08 });
  k.boru(M.krom, [[0, 1, 0.38], [0.25, 0.94, 0.42], [0.62, 0.85, 0.42]], 0.05, { yassi: 0.7 });
  k.parca([0, 0, 1], (q) => q.torna(M.mese, [[0, 0], [0.07, 0], [0.12, 0.12], [0.11, 0.26], [0, 0.32]], { y: [0.62, 0.85, 0.44], d: ON }));
  k.boru(g, [[0, 1.55, -0.38], [0, 1.85, -0.36], [0, 1.95, -0.2]], 0.1, { yassi: 0.8 }).kutu(M.celik, 0.24, 0.07, 1.4, { y: [0, 2.0, -0.2], r: 0.08 });
  k.vida([0.3, 1.5, -0.26], [0, 0, 1], 0.001).vida([0, 2.04, 0.3], [0, 1, 0], 0.05).vida([0, 2.04, -0.65], [0, 1, 0], 0.05);
  return k.bitir('oltamakinesi', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'cark', durus: -0.5 });
};

// --- 4. Plakçı -------------------------------------------------------------
const plak = (x: CanvasRenderingContext2D, S: number) => {
  zemin(x, S, '#1d1817');
  for (let i = 0; i < 26; i++) daire(x, S, 0.5, 0.5, 0.2 + i * 0.0112, i % 3 ? '#2c2523' : '#3b322f', 0.003);
  daire(x, S, 0.5, 0.5, 0.17, '#be4228'); daire(x, S, 0.5, 0.5, 0.14, '#fff0d6', 0.006); yazi(x, S, 'EMU', 0.5, 0.42, 0.075, '#fff0d6'); daire(x, S, 0.5, 0.5, 0.014, '#e8b84e');
};
const gramofon = (): Esya => {
  const k = new Kit();
  k.kutu(M.ceviz, 1.5, 0.5, 1.5, { y: [0, 0.3, 0], r: 0.07 }).kutu(M.koyuAhsap, 1.66, 0.1, 1.66, { y: [0, 0.06, 0], r: 0.07 }).kutu(M.koyuAhsap, 1.6, 0.07, 1.6, { y: [0, 0.56, 0], r: 0.07 });
  k.kadran(M.siyah, 0.64, { y: [0.0, 0.64, 0.05], d: [-D, 0, 0], kalin: 0.05, resim: plak });
  // Boru: arkadan kıvrılıp öne açılan çiçek
  const n: V3[] = [[0.0, 0.6, -0.72], [0, 1.0, -0.82], [0, 1.35, -0.66], [0, 1.55, -0.3], [0, 1.72, 0.12], [0, 1.86, 0.42]];
  k.boru(M.pirinc, n.slice(0, 4), (t) => 0.06 + t * 0.07);
  k.torna(M.pirinc, [[0, 0], [0.13, 0], [0.18, 0.3], [0.34, 0.62], [0.68, 0.84], [0.86, 0.9], [0.84, 0.94], [0.64, 0.88], [0.3, 0.68], [0.12, 0.35], [0, 0.32]], { y: [0, 1.5, -0.4], d: [1.12, 0, 0], seg: [72, 60] });
  k.boru(M.krom, [[0.62, 0.62, -0.5], [0.62, 0.82, -0.5], [0.5, 0.84, -0.1], [0.34, 0.74, 0.18]], 0.035);
  k.parca([1, 0.2, 0.2], (q) => q.boru(M.krom, [[0.72, 0.32, 0.1], [0.98, 0.32, 0.1], [1.02, 0.14, 0.1]], 0.035).silindir(M.mese, 0.055, 0.26, { y: [1.14, 0.12, 0.1], d: SAG }));
  k.vida([-0.62, 0.6, 0.62], [0, 1, 0], 0.05).vida([0.62, 0.6, 0.62], [0, 1, 0], 0.05);
  return k.bitir('gramofon', ['kazima', 'kopuk', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'plak', durus: -0.4 });
};
const pikap = (): Esya => {
  const k = new Kit(), g = boya(0xe0a035, 0.2, 'toz'), kap = boya(0xfff0d6, 0.24, 'toz');
  k.kutu(g, 2.2, 0.55, 1.7, { y: [0, 0.32, 0], r: 0.14 }).kutu(kap, 2.1, 0.05, 1.6, { y: [0, 0.6, 0], r: 0.12 });
  k.kutu(g, 2.2, 1.65, 0.3, { y: [0, 1.42, -0.98], d: [-0.2, 0, 0], r: 0.12, pah: 0.1 }).kutu(kap, 1.9, 1.35, 0.06, { y: [0, 1.42, -0.81], d: [-0.2, 0, 0], r: 0.05 });
  k.silindir(M.krom, 0.72, 0.08, { y: [-0.28, 0.65, 0.02] }).kadran(M.siyah, 0.68, { y: [-0.28, 0.71, 0.02], d: [-D, 0, 0], kalin: 0.04, resim: plak });
  k.silindir(M.krom, 0.13, 0.16, { y: [0.78, 0.7, -0.45] });
  k.parca([0, 1, 0.3], (q) => q.boru(M.krom, [[0.78, 0.82, -0.45], [0.74, 0.86, 0.05], [0.5, 0.82, 0.38]], 0.035).kutu(M.siyah, 0.12, 0.08, 0.2, { y: [0.47, 0.79, 0.42], d: [0, -0.7, 0] }));
  for (const z of [0.2, 0.52]) k.silindir(M.krom, 0.1, 0.12, { y: [0.84, 0.67, z] });
  for (let i = 0; i < 9; i++) k.kutu(M.krom, 0.04, 0.26, 0.04, { y: [-0.4 + i * 0.1, 0.32, 0.855], r: 0.015 });
  for (const x of [-0.95, 0.95]) k.vida([x, 0.63, 0.68], [0, 1, 0], 0.05);
  return k.bitir('pikap', ['sokme', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'plak', durus: -0.35 });
};
const metronom = (): Esya => {
  const k = new Kit();
  k.prizma(M.ceviz, dikdortgen(1.3, 1.1, 0.06), 2.0, { y: [0, 1.12, 0], dar: 0.45, pah: 0.04 }).kutu(M.koyuAhsap, 1.45, 0.14, 1.25, { y: [0, 0.07, 0], r: 0.06 });
  k.torna(M.pirinc, [[0, 2.12], [0.16, 2.12], [0.1, 2.2], [0.12, 2.28], [0, 2.36]]);
  const e: V3 = [-0.15, 0, 0];
  k.levha(M.krem, 0.5, 1.45, { y: [0, 1.12, 0.415], d: e, r: 0.05, kalin: 0.05, resim: (x, S) => { zemin(x, S, '#fbeecb'); for (let i = 0; i < 14; i++) { cizgi(x, S, 0.3, 0.1 + i * 0.06, 0.7, 0.1 + i * 0.06, 0.006); if (i % 2) yazi(x, S, String(40 + i * 12), 0.15, 0.1 + i * 0.06, 0.05); else yazi(x, S, String(40 + i * 12), 0.85, 0.1 + i * 0.06, 0.05); } } });
  k.parca([0, 0, 1], (q) => q.boru(M.celik, [[0.1, 0.38, 0.6], [-0.08, 1.2, 0.5], [-0.26, 2.0, 0.4]], 0.022).kutu(M.pirinc, 0.24, 0.2, 0.08, { y: [-0.14, 1.45, 0.47], d: [-0.15, 0, 0.22], dar: 0.8 }));
  k.silindir(M.pirinc, 0.035, 0.24, { y: [0.6, 0.7, 0], d: SAG }).kutu(M.pirinc, 0.05, 0.26, 0.14, { y: [0.74, 0.7, 0], r: 0.02 });
  k.vida([-0.46, 0.3, 0.55], [0, 0.1, 1], 0.05).vida([0.46, 0.3, 0.55], [0, 0.1, 1], 0.05);
  return k.bitir('metronom', ['sokme', 'kazima', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'tiktak', durus: -0.35 });
};

// --- 5. Bakkal -------------------------------------------------------------
const terazi = (): Esya => {
  const k = new Kit(), g = boya(0x2f6f62, 0.14);
  k.kutu(g, 1.9, 0.42, 0.9, { y: [0, 0.24, 0], r: 0.25, pah: 0.1 }).torna(g, [[0, 0.4], [0.3, 0.42], [0.18, 0.6], [0.15, 0.9], [0.2, 1.0], [0, 1.02]]);
  k.boru(M.pirinc, [[-1.05, 1.06, 0], [-0.5, 1.02, 0], [0, 1.08, 0], [0.5, 1.02, 0], [1.05, 1.06, 0]], (t) => 0.055 + 0.05 * s(t * Math.PI));
  const kefe = (q: Kit, x: number) => q.torna(M.pirinc, [[0, 0], [0.42, 0.02], [0.58, 0.14], [0.6, 0.18], [0.55, 0.17], [0.4, 0.07], [0, 0.05]], { y: [x, 1.2, 0] }).silindir(M.pirinc, 0.05, 0.2, { y: [x, 1.12, 0] });
  kefe(k, -1.0); k.parca([0.2, 0.9, 0.5], (q) => kefe(q, 1.0));
  k.boru(M.pirinc, [[0, 1.05, 0.05], [0, 1.3, 0.06], [0, 1.52, 0.05]], (t) => 0.05 - t * 0.03).kadran(M.krem, 0.24, { y: [0, 0.7, 0.2], resim: (x, S) => { zemin(x, S, '#fbf1dc'); for (let i = 0; i < 11; i++) { const a = -1 + i * 0.2; cizgi(x, S, 0.5 + s(a) * 0.42, 0.62 - c(a) * 0.42, 0.5 + s(a) * 0.33, 0.62 - c(a) * 0.33, 0.016); } cizgi(x, S, 0.5, 0.65, 0.5, 0.24, 0.03, '#be4228'); yazi(x, S, 'KG', 0.5, 0.8, 0.16); } });
  [[0.13, 0.26], [0.1, 0.2], [0.075, 0.15]].forEach(([r, h], i) => k.torna(M.pirinc, [[0, 0], [r, 0], [r, h * 0.7], [r * 0.4, h * 0.78], [r * 0.55, h], [0, h * 1.05]], { kose: 0.012, y: [-1.16 + i * 0.22, 1.25, 0.08] }));
  return k.bitir('terazi', ['kazima', 'yikama', 'cekic', 'boya', 'takma', 'parlatma'], { imza: 'kasa', durus: -0.25 });
};
const yazarkasa = (): Esya => {
  const k = new Kit(), g = boya(0x8a2a22, 0.14);
  k.kutu(M.ceviz, 2.0, 0.42, 1.7, { y: [0, 0.22, 0], r: 0.06 }).kutu(M.mese, 1.7, 0.26, 0.08, { y: [0, 0.22, 0.86], r: 0.03 }).kure(M.pirinc, 0.07, { y: [0, 0.22, 0.93] });
  const yan = kapali([[0.75, -0.62], [0.8, -0.35], [0.35, 0.1], [0.15, 0.6], [-0.45, 0.66], [-0.72, 0.5], [-0.76, -0.62]]);
  k.prizma(g, yan, 1.8, { y: [0, 1.06, 0], d: [D, 0, D], pah: 0.06 });
  // Tuşlar eğik ön yüzde sıra sıra
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
    const y = 1.02 - j * 0.17, z = 0.44 + j * 0.155;
    k.torna([M.krem, M.krem, renkli(0xf6b840, 0.25)][j === 2 ? 2 : 0], [[0, 0], [0.085, 0], [0.095, 0.05], [0.08, 0.09], [0, 0.1]], { kose: 0.012, y: [-0.62 + i * 0.25, y + 0.05, z], d: [0.72, 0, 0], seg: [16, 10], resim: j === 2 ? undefined : (x, S) => { zemin(x, S, '#fbf0d8'); yazi(x, S, String((j * 6 + i + 1) * 5), 0.5, 0.5, 0.52); } });
  }
  k.kutu(M.krom, 1.5, 0.5, 0.3, { y: [0, 1.86, -0.3], r: 0.08 }).levha(M.krem, 1.25, 0.32, { y: [0, 1.87, -0.14], kalin: 0.04, resim: (x, S) => { zemin(x, S, '#fbf1dc'); x.scale(1, 3.9); yazi(x, S, '12,50', 0.5, 0.13, 0.2, '#86261a'); } });
  k.parca([1, 0.2, 0.3], (q) => q.boru(M.krom, [[0.88, 1.0, -0.1], [1.1, 1.0, -0.1], [1.14, 1.35, 0.1], [1.14, 1.6, 0.22]], 0.045).kure(M.siyah, 0.11, { y: [1.14, 1.68, 0.26] }));
  k.vida([-0.85, 0.3, 0.86], [0, 0, 1], 0.045).vida([0.85, 0.3, 0.86], [0, 0, 1], 0.045);
  return k.bitir('yazarkasa', ['sokme', 'kazima', 'yikama', 'boya', 'takma', 'vida'], { imza: 'kasa', durus: -0.4 });
};
const biskuvi = (): Esya => {
  const k = new Kit(), g = boya(0xbe4228, 0.12);
  k.kutu(g, 1.5, 1.45, 1.1, { y: [0, 0.76, 0], r: 0.1 }).kutu(M.pirinc, 1.56, 0.07, 1.16, { y: [0, 0.06, 0], r: 0.1 }).kutu(M.pirinc, 1.56, 0.07, 1.16, { y: [0, 1.46, 0], r: 0.1 });
  k.levha(M.krem, 1.15, 1.05, { y: [0, 0.77, 0.56], r: 0.5, kalin: 0.02, resim: (x, S) => {
    zemin(x, S, '#ffe9c4'); daire(x, S, 0.5, 0.5, 0.47, '#86261a', 0.02); yazi(x, S, 'EMU', 0.5, 0.27, 0.19, '#86261a'); yazi(x, S, 'BİSKÜVİ', 0.5, 0.75, 0.125, '#2f5d8a');
    for (let i = 0; i < 3; i++) { const X = 0.28 + i * 0.22; x.fillStyle = '#d99a4e'; x.fillRect((X - 0.09) * S, 0.42 * S, 0.18 * S, 0.18 * S); for (let j = 0; j < 9; j++) daire(x, S, X - 0.05 + (j % 3) * 0.05, 0.46 + Math.floor(j / 3) * 0.05, 0.009, '#8a5a2a'); }
  } });
  k.parca([0, 1, 0.3], (q) => q.kutu(g, 1.58, 0.16, 1.18, { y: [0, 1.58, 0], r: 0.11, pah: 0.05 }).torna(M.pirinc, [[0, 1.65], [0.12, 1.65], [0.08, 1.72], [0.16, 1.8], [0, 1.88]]));
  for (const x of [-1, 1]) k.boru(M.pirinc, [[x * 0.76, 0.95, -0.28], [x * 0.95, 0.85, -0.2], [x * 0.95, 0.85, 0.2], [x * 0.76, 0.95, 0.28]], 0.035);
  return k.bitir('biskuvi', ['kazima', 'kopuk', 'yikama', 'cekic', 'boya', 'takma'], { imza: 'tok', durus: -0.4 });
};

// --- 6. Berber -------------------------------------------------------------
const fon = (): Esya => {
  const k = new Kit(), g = boya(0x7fb3a8, 0.16, 'toz');
  k.torna(g, [[0, -0.42], [0.36, -0.42], [0.52, -0.2], [0.52, 0.12], [0.36, 0.4], [0, 0.42]], { y: [0.15, 1.42, 0], d: SAG }).torna(M.krom, [[0, 0], [0.33, 0], [0.27, 0.35], [0.26, 0.85], [0.3, 0.98], [0.27, 0.98], [0.22, 0.85], [0, 0.5]], { kose: 0.03, y: [-0.18, 1.42, 0], d: [0, 0, D] });
  k.kadran(M.krom, 0.36, { y: [0.6, 1.42, 0], d: [0, D, 0], bombe: 0.05, resim: (x, S) => { zemin(x, S, '#c8c8c6'); for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { const a = (j / 12) * T + i * 0.26; daire(x, S, 0.5 + c(a) * (0.08 + i * 0.065), 0.5 + s(a) * (0.08 + i * 0.065), 0.018, '#2c2523'); } } });
  k.boru(M.bakalit, [[0.18, 1.1, 0], [0.26, 0.65, 0], [0.24, 0.1, 0]], (t) => 0.17 - 0.03 * s(t * 3), { yassi: 1.25 });
  k.parca([-0.4, 0, 0.9], (q) => q.kutu(M.kirmizi, 0.12, 0.26, 0.4, { y: [0.05, 0.86, 0.0], d: [0, 0, 0.12], r: 0.04 }));
  k.boru(M.siyah, [[0.24, 0.12, 0], [0.3, -0.12, 0], [0.7, -0.2, 0.1], [1.0, 0.1, 0.1], [1.15, 0.0, 0.0]], 0.04);
  k.vida([0.12, 1.42, 0.52], [0, 0, 1], 0.06).vida([0.3, 1.18, 0.42], [0, -0.5, 1], 0.045);
  return k.bitir('fon', ['sokme', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'motor', durus: -0.2 });
};
const berberkoltugu = (): Esya => {
  const k = new Kit(), g = boya(0xfff0d6, 0.12);
  k.torna(g, [[0, 0], [0.72, 0], [0.74, 0.1], [0.3, 0.2], [0.2, 0.32], [0.2, 0.62], [0, 0.62]]).torna(M.krom, [[0, 0.5], [0.13, 0.5], [0.13, 0.8], [0, 0.8]], { kose: 0.02 });
  k.kutu(M.krom, 1.2, 0.1, 1.05, { y: [0, 0.82, 0], r: 0.12 }).kutu(renkli(0xa8301f, 0.3), 1.12, 0.24, 1.0, { y: [0, 0.97, 0.02], r: 0.18, pah: 0.1 });
  k.kutu(renkli(0xa8301f, 0.3), 1.08, 1.1, 0.24, { y: [0, 1.62, -0.55], d: [-0.2, 0, 0], r: 0.11, pah: 0.1 }).kutu(M.krom, 0.9, 0.06, 0.1, { y: [0, 1.02, -0.52] });
  for (let i = 0; i < 9; i++) topuz(k, M.pirinc, 0.035, [-0.32 + (i % 3) * 0.32, 1.35 + Math.floor(i / 3) * 0.26, -0.375 - Math.floor(i / 3) * 0.052]);
  for (const x of [-1, 1]) k.boru(M.krom, [[x * 0.6, 0.85, 0.35], [x * 0.72, 1.1, 0.38], [x * 0.72, 1.34, 0.2], [x * 0.66, 1.36, -0.4]], 0.045).kutu(renkli(0xa8301f, 0.3), 0.2, 0.1, 0.7, { y: [x * 0.71, 1.4, 0.0], r: 0.08 });
  k.parca([0, 0.7, -0.4], (q) => q.kutu(renkli(0xa8301f, 0.3), 0.55, 0.3, 0.2, { y: [0, 2.42, -0.76], d: [-0.2, 0, 0], r: 0.09, pah: 0.09 }).silindir(M.krom, 0.04, 0.3, { y: [0, 2.22, -0.72], d: [-0.2, 0, 0] }));
  k.boru(M.krom, [[-0.32, 0.8, 0.45], [-0.32, 0.5, 0.75], [-0.32, 0.3, 0.85]], 0.04).boru(M.krom, [[0.32, 0.8, 0.45], [0.32, 0.5, 0.75], [0.32, 0.3, 0.85]], 0.04).kutu(M.krom, 0.85, 0.05, 0.32, { y: [0, 0.28, 0.93], d: [0.25, 0, 0], r: 0.06 });
  k.vida([-0.4, 0.13, 0.42], [0, 1, 0.2], 0.05).vida([0.4, 0.13, 0.42], [0, 1, 0.2], 0.05);
  return k.bitir('berberkoltugu', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'tok', durus: -0.45 });
};
const kolonya = (): Esya => {
  const k = new Kit();
  k.torna(M.gumus, [[0, 0], [0.58, 0], [0.6, 0.07], [0.52, 0.12], [0.55, 0.35], [0.6, 0.72], [0.5, 1.02], [0.22, 1.2], [0.18, 1.35], [0, 1.35]]);
  k.tekrar(12, (a) => k.boru(M.gumus, [0.2, 0.45, 0.75, 1.0].map((y, i): V3 => { const r = [0.53, 0.575, 0.605, 0.52][i]; return [c(a) * r, y, s(a) * r]; }), (t) => 0.045 * s(Math.PI * (0.15 + t * 0.7))));
  k.torna(M.pirinc, [[0, 1.33], [0.2, 1.33], [0.2, 1.42], [0.12, 1.46], [0.1, 1.6], [0, 1.62]], { kose: 0.02 }).boru(M.pirinc, [[0, 1.54, 0], [-0.3, 1.56, 0], [-0.42, 1.54, 0]], 0.045).kure(M.pirinc, 0.065, { y: [-0.45, 1.54, 0] });
  k.boru(renkli(0x86261a, 0.6), [[0.08, 1.54, 0], [0.45, 1.5, 0.1], [0.72, 1.15, 0.2]], 0.035);
  k.parca([0.6, 0.1, 0.7], (q) => { q.kure(renkli(0xbe4228, 0.45), 0.24, { y: [0.85, 0.92, 0.25], o: [1, 1.2, 1] }).halka(M.pirinc, 0.07, 0.025, { y: [0.78, 1.16, 0.22] }).boru(M.pirinc, [[0.85, 0.66, 0.25], [0.86, 0.52, 0.25], [0.86, 0.36, 0.25]], (t) => 0.02 + t * 0.05); });
  k.levha(M.krem, 0.55, 0.36, { y: [0, 0.58, 0.63], kalin: 0.05, r: 0.12, resim: (x, S) => { zemin(x, S, '#fff0d6'); cizgi(x, S, 0.1, 0.12, 0.9, 0.12, 0.02, '#c9963c'); cizgi(x, S, 0.1, 0.88, 0.9, 0.88, 0.02, '#c9963c'); yazi(x, S, 'LİMON', 0.5, 0.4, 0.24, '#2f5d8a'); yazi(x, S, 'kolonyası', 0.5, 0.68, 0.15, '#86261a'); } });
  return k.bitir('kolonya', ['kazima', 'kopuk', 'yikama', 'takma', 'parlatma'], { imza: 'buhar', durus: -0.25 });
};

// --- 7. Lunapark -----------------------------------------------------------
const donmedolap = (): Esya => {
  const k = new Kit(), g = boya(0x2f5d8a, 0.14), Y = 1.35, renk = [0xbe4228, 0xf6b840, 0x2f6f62, 0xd9774a];
  k.kutu(M.ceviz, 1.7, 0.14, 1.0, { y: [0, 0.07, 0], r: 0.1 });
  for (const z of [-0.36, 0.36]) for (const x of [-0.55, 0.55]) k.boru(g, [[x, 0.14, z], [x * 0.5, 0.75, z * 0.95], [0, Y, z * 0.9]], 0.045);
  k.silindir(M.pirinc, 0.07, 0.85, { y: [0, Y, 0], d: ON });
  for (const z of [-0.2, 0.2]) { k.halka(g, 0.95, 0.035, { y: [0, Y, z], d: ON }).halka(M.pirinc, 0.5, 0.022, { y: [0, Y, z], d: ON }); for (let i = 0; i < 4; i++) k.silindir(M.pirinc, 0.022, 1.9, { y: [0, Y, z], d: [0, 0, (i / 8) * T] }); }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * T, x = c(a) * 0.95, y = Y + s(a) * 0.95, m = boya(renk[i % 4], 0.16);
    const kur = (q: Kit) => q.torna(m, [[0, -0.3], [0.14, -0.3], [0.17, -0.2], [0.17, -0.13], [0.13, -0.13], [0, -0.2]], { kose: 0.02, y: [x, y, 0] }).torna(m, [[0, 0.06], [0.04, 0.05], [0.19, -0.02], [0, -0.02]], { kose: 0.015, y: [x, y, 0] }).silindir(M.pirinc, 0.014, 0.24, { y: [x, y - 0.1, 0] });
    if (i === 1) k.parca([0.5, 0.4, 0.8], kur as (q: Kit) => void); else kur(k);
  }
  k.kadran(M.pirinc, 0.16, { y: [0, Y, 0.42], bombe: 0.06 }).vida([-0.7, 0.14, 0.38], [0, 1, 0], 0.045).vida([0.7, 0.14, 0.38], [0, 1, 0], 0.045);
  return k.bitir('donmedolap', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'vida'], { imza: 'radyo', durus: -0.35 });
};
const carpisanaraba = (): Esya => {
  const k = new Kit(), g = boya(0xf6b840, 0.1), b = kapali([[1.15, 0], [0.9, 0.55], [0, 0.72], [-0.9, 0.62], [-1.05, 0], [-0.9, -0.62], [0, -0.72], [0.9, -0.55]]);
  const o = (q: number) => (u: number): [number, number] => { const [x, z] = b(u); return [x * q, z * q]; };
  k.prizma(M.lastik, o(1.1), 0.3, { y: [0, 0.2, 0], pah: 0.13 }).prizma(M.krom, o(1.115), 0.05, { y: [0, 0.2, 0], pah: 0.02 }).prizma(g, o(0.98), 0.5, { y: [0, 0.5, 0], pah: 0.18, dar: 0.9 });
  k.kure(g, 0.5, { y: [0.6, 0.66, 0], o: [1, 0.45, 1.0] }).kutu(M.siyah, 0.75, 0.05, 0.85, { y: [-0.2, 0.75, 0], r: 0.15, agirlik: 0.3 });
  k.kutu(M.deri, 0.5, 0.2, 0.8, { y: [-0.38, 0.82, 0], r: 0.14, pah: 0.08 }).kutu(M.deri, 0.2, 0.6, 0.85, { y: [-0.72, 1.02, 0], d: [0, 0, 0.18], r: 0.09, pah: 0.08 });
  k.boru(M.krom, [[0.25, 0.75, 0], [0.12, 0.95, 0], [0.0, 1.05, 0]], 0.035);
  k.parca([-0.6, 0.7, 0.3], (q) => q.halka(M.siyah, 0.22, 0.04, { y: [0, 1.07, 0], d: [0, 0, 0.7] }).silindir(M.krom, 0.07, 0.05, { y: [0, 1.06, 0], d: [0, 0, 0.7] }));
  for (const z of [-0.32, 0.32]) k.kadran(M.krom, 0.15, { y: [1.0, 0.6, z], d: [0, D, 0], kalin: 0.1, bombe: 0.05 });
  k.boru(M.celik, [[-0.98, 0.5, 0], [-1.05, 1.5, 0], [-0.98, 2.2, 0]], 0.028).torna(boya(0xbe4228, 0.2), [[0, 0], [0.02, 0], [0.02, 0.34], [0, 0.34]], { kose: 0.005, y: [-1.18, 1.95, 0], o: [9, 1, 1] });
  k.levha(M.krem, 0.42, 0.42, { y: [0.1, 0.52, 0.7], r: 0.2, d: [-0.12, 0, 0], kalin: 0.05, resim: (x, S) => { zemin(x, S, '#fff0d6'); daire(x, S, 0.5, 0.5, 0.45, '#86261a', 0.04); yazi(x, S, '7', 0.5, 0.52, 0.74, '#86261a'); } });
  k.vida([0.55, 0.88, 0.2], [0, 1, 0.1], 0.05).vida([0.55, 0.88, -0.2], [0, 1, -0.1], 0.05);
  return k.bitir('carpisanaraba', ['kazima', 'yikama', 'cekic', 'boya', 'takma', 'parlatma'], { imza: 'motor', durus: -0.55 });
};
const atlikarinca = (): Esya => {
  const k = new Kit(), g = boya(0xfff0d6, 0.12), y = boya(0xbe4228, 0.16), Y = 1.15;
  k.torna(y, [[0, 0], [0.72, 0], [0.74, 0.08], [0.6, 0.16], [0, 0.18]], { kose: 0.03 }).halka(M.pirinc, 0.68, 0.03, { y: [0, 0.13, 0] });
  k.silindir(M.pirinc, 0.045, 2.3, { y: [0.05, 1.3, 0] });
  k.boru(g, [[-0.62, Y, 0], [-0.3, Y - 0.02, 0], [0.1, Y - 0.04, 0], [0.5, Y + 0.05, 0]], (t) => 0.27 - 0.04 * s(t * 3.1) + (t < 0.25 ? 0.03 : 0));
  k.boru(g, [[0.42, Y + 0.08, 0], [0.62, Y + 0.36, 0], [0.7, Y + 0.62, 0]], (t) => 0.21 - t * 0.09).boru(g, [[0.62, Y + 0.7, 0], [0.82, Y + 0.6, 0], [1.02, Y + 0.42, 0]], (t) => 0.13 - t * 0.045);
  for (const z of [-1, 1]) k.boru(g, [[0.62, Y + 0.74, z * 0.06], [0.6, Y + 0.86, z * 0.08], [0.62, Y + 0.93, z * 0.08]], (t) => 0.04 - t * 0.025).kure(M.siyah, 0.028, { y: [0.76, Y + 0.68, z * 0.105] });
  k.boru(renkli(0x5a3524, 0.5), [[0.6, Y + 0.82, 0], [0.48, Y + 0.6, 0], [0.38, Y + 0.32, 0], [0.24, Y + 0.18, 0]], (t) => 0.07 + 0.05 * s(t * 3.1), { yassi: 0.7 }).boru(renkli(0x5a3524, 0.5), [[-0.6, Y + 0.12, 0], [-0.95, Y + 0.12, 0], [-1.06, Y - 0.3, 0], [-0.98, Y - 0.55, 0]], (t) => 0.05 + 0.07 * s(t * 3.1));
  const bacak = (x: number, z: number, d: number, e: number) => k.boru(g, [[x, Y - 0.12, z], [x + d, Y - 0.42, z], [x + d + e, Y - 0.72, z]], (t) => 0.105 - t * 0.055).kutu(M.siyah, 0.12, 0.08, 0.1, { y: [x + d + e, Y - 0.76, z], r: 0.03 });
  bacak(0.42, 0.13, 0.24, -0.2); bacak(0.42, -0.13, 0.12, 0.1); bacak(-0.55, 0.14, 0.05, -0.18); bacak(-0.55, -0.14, -0.1, -0.12);
  k.parca([0, 0.7, 0.7], (q) => q.kure(y, 0.3, { y: [-0.08, Y + 0.2, 0], o: [1.05, 0.42, 1.02] }).boru(M.pirinc, [[-0.38, Y + 0.28, 0], [-0.44, Y + 0.42, 0]], (t) => 0.09 - t * 0.03, { yassi: 2 }).kutu(boya(0x2f5d8a, 0.2), 0.42, 0.34, 0.05, { y: [-0.08, Y - 0.02, 0.27], r: 0.03 }).kutu(boya(0x2f5d8a, 0.2), 0.42, 0.34, 0.05, { y: [-0.08, Y - 0.02, -0.27], r: 0.03 }));
  topuz(k, M.pirinc, 0.1, [0.05, 2.48, 0]);
  return k.bitir('atlikarinca', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'radyo', durus: -0.25 });
};

// --- 8. Tren Garı ----------------------------------------------------------
const garsaati = (): Esya => {
  const k = new Kit(), g = boya(0x2f5148, 0.14), Y = 1.5;
  k.torna(g, [[0, -0.24], [0.88, -0.24], [0.96, -0.16], [0.96, 0.16], [0.88, 0.24], [0, 0.24]], { kose: 0.05, y: [0, Y, 0], d: ON });
  for (const z of [-1, 1]) k.halka(M.pirinc, 0.85, 0.055, { y: [0, Y, z * 0.24], d: ON });
  k.kadran(M.krem, 0.82, { y: [0, Y, 0.24], resim: saatYuzu(true, '#fff3da', 10, 8) }).kadran(M.krem, 0.82, { y: [0, Y, -0.24], d: [0, Math.PI, 0], resim: saatYuzu(true, '#fff3da', 10, 8) });
  k.kutu(g, 0.3, 0.26, 0.3, { y: [0, Y + 1.03, 0], r: 0.05 }).torna(g, [[0, 0], [0.2, 0], [0.12, 0.1], [0.07, 0.25], [0, 0.3]], { y: [0, Y + 1.14, 0] });
  k.boru(g, [[0, Y + 1.05, 0], [-0.6, Y + 1.08, 0], [-1.15, Y + 1.02, 0]], 0.06).boru(g, [[-1.15, Y + 0.3, 0], [-0.98, Y + 0.72, 0], [-0.62, Y + 0.98, 0], [-0.75, Y + 0.72, 0], [-0.92, Y + 0.84, 0]], 0.035).kutu(g, 0.1, 1.3, 0.42, { y: [-1.22, Y + 0.68, 0], r: 0.04 });
  k.parca([0, 0, 1], (q) => q.levha(M.pirinc, 0.95, 0.26, { y: [0, Y - 1.14, 0.03], r: 0.05, kalin: 0.05, resim: (x, S) => { zemin(x, S, '#e2b250'); x.scale(1, 3.6); yazi(x, S, 'PERON 1', 0.5, 0.14, 0.19, '#3a2016'); } }).silindir(M.pirinc, 0.02, 0.12, { y: [-0.36, Y - 0.97, 0.03] }).silindir(M.pirinc, 0.02, 0.12, { y: [0.36, Y - 0.97, 0.03] }));
  k.vida([-1.17, Y + 1.18, 0.13], [1, 0, 0.3], 0.05).vida([-1.17, Y + 0.12, 0.13], [1, 0, 0.3], 0.05);
  return k.bitir('garsaati', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'vida'], { imza: 'tiktak', durus: -0.2 });
};
const lokomotif = (): Esya => {
  const k = new Kit(), g = boya(0x2a2726, 0.12), kr = boya(0xa8301f, 0.14);
  k.kutu(kr, 2.7, 0.14, 0.72, { y: [0, 0.5, 0], r: 0.05 }).silindir(g, 0.42, 1.55, { y: [0.42, 1.0, 0], d: SAG, pah: 0.05 });
  for (const x of [-0.1, 0.4, 0.9]) k.halka(M.pirinc, 0.425, 0.022, { y: [x, 1.0, 0], d: SAG });
  k.kadran(M.pirinc, 0.34, { y: [1.21, 1.0, 0], d: [0, D, 0], bombe: 0.06 });
  k.kutu(g, 0.85, 1.1, 0.95, { y: [-0.8, 1.1, 0], r: 0.06 }).kutu(kr, 1.05, 0.09, 1.12, { y: [-0.8, 1.7, 0], r: 0.1 });
  for (const z of [-1, 1]) k.levha(renkli(0xf6c65a, 0.1), 0.4, 0.36, { y: [-0.8, 1.32, z * 0.48], d: [0, z < 0 ? Math.PI : 0, 0], r: 0.06 });
  k.torna(M.pirinc, [[0, 0], [0.12, 0], [0.12, 0.1], [0.2, 0.2], [0, 0.32]], { y: [0.15, 1.38, 0] }).torna(M.pirinc, [[0, 0], [0.09, 0], [0.08, 0.12], [0, 0.2]], { y: [0.55, 1.38, 0] });
  k.parca([0.3, 0.9, 0.3], (q) => q.torna(g, [[0, 0], [0.13, 0], [0.12, 0.35], [0.24, 0.55], [0.24, 0.62], [0.17, 0.6], [0, 0.4]], { kose: 0.03, y: [0.93, 1.36, 0] }));
  const teker = (x: number, r: number) => { for (const z of [-1, 1]) { k.silindir(kr, r, 0.1, { y: [x, r, z * 0.42], d: ON }).halka(M.celik, r * 0.96, 0.035, { y: [x, r, z * 0.44], d: ON }).silindir(M.pirinc, r * 0.25, 0.16, { y: [x, r, z * 0.42], d: ON }); } };
  teker(-0.85, 0.36); teker(-0.05, 0.36); teker(0.62, 0.24); teker(1.12, 0.24);
  for (const z of [-1, 1]) k.kutu(M.celik, 1.15, 0.07, 0.05, { y: [-0.4, 0.4, z * 0.53], r: 0.02 });
  k.prizma(kr, kapali([[0, 0.5], [0.42, 0.1], [0.42, -0.1], [0, -0.5], [-0.06, 0]]), 0.34, { y: [1.36, 0.28, 0], dar: 0.6 });
  k.vida([1.2, 0.58, 0.28], [0, 1, 0], 0.045).vida([0.3, 0.58, 0.32], [0, 1, 0.3], 0.001);
  return k.bitir('lokomotif', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'duduk', durus: -0.5 });
};
const bavul = (): Esya => {
  const k = new Kit();
  k.kutu(M.deri, 2.3, 1.5, 0.75, { y: [0, 0.85, 0], r: 0.16, pah: 0.12 });
  for (const x of [-0.7, 0.7]) k.kutu(M.koyuAhsap, 0.2, 1.54, 0.79, { y: [x, 0.85, 0], r: 0.05 }).kutu(M.pirinc, 0.28, 0.22, 0.06, { y: [x, 1.18, 0.4], r: 0.03 });
  for (const x of [-1, 1]) for (const y of [0.16, 1.54]) k.kutu(M.pirinc, 0.3, 0.2, 0.82, { y: [x * 1.04, y, 0], r: 0.08, pah: 0.08 });
  k.kutu(M.pirinc, 2.32, 0.05, 0.05, { y: [0, 1.0, 0.375], r: 0.02 });
  k.parca([0, 0.8, 0.5], (q) => q.boru(M.deri, [[-0.36, 1.64, 0], [-0.3, 1.86, 0], [0, 1.92, 0], [0.3, 1.86, 0], [0.36, 1.64, 0]], 0.065));
  for (const x of [-0.36, 0.36]) k.kutu(M.pirinc, 0.16, 0.1, 0.22, { y: [x, 1.62, 0], r: 0.03 });
  const et = (x: number, y: number, w: number, h: number, a: number, z: string, t: string, m: string, r = 0.04) => k.levha(M.krem, w, h, { y: [x, y, 0.385], d: [0, 0, a], r, kalin: 0.03, resim: (q, S) => { zemin(q, S, z); q.strokeStyle = m; q.lineWidth = S * 0.03; q.strokeRect(S * 0.06, S * 0.06, S * 0.88, S * 0.88); yazi(q, S, t, 0.5, 0.5, 0.95 / t.length, m); } });
  et(-0.18, 0.62, 0.5, 0.34, 0.14, '#fff0d6', 'KARS', '#86261a'); et(0.26, 0.5, 0.44, 0.32, -0.2, '#f6b840', 'İZMİR', '#5a3524'); et(0.12, 1.28, 0.42, 0.42, 0.1, '#7fb3a8', 'VAN', '#2c3f3a', 0.2);
  for (const x of [-0.7, 0.7]) k.vida([x, 0.42, 0.395], [0, 0, 1], 0.05);
  return k.bitir('bavul', ['sokme', 'kazima', 'kopuk', 'yikama', 'takma', 'parlatma'], { imza: 'tok', durus: -0.35 });
};

export const KOLI_ESYALARI: Esya[] = [
  caydanlik(), havan(), semaver(), kalemtiras(), kureDunya(), okulzili(), fener(), dumen(), oltamakinesi(), gramofon(), pikap(), metronom(),
  terazi(), yazarkasa(), biskuvi(), fon(), berberkoltugu(), kolonya(), donmedolap(), carpisanaraba(), atlikarinca(), garsaati(), lokomotif(), bavul(),
];
