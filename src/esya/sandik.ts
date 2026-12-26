/** "Dedenin Sandığı": başlangıç koleksiyonu (cezve ayrı dosyada). */
import { boya, cizgi, daire, disli, Kit, M, renkli, saatYuzu, yazi, zemin } from './kit';
import type { V3 } from '../sim/yuzey';

const D = Math.PI / 2, T = Math.PI * 2;
/** Öne bakan (ekseni Z olan) parça. */
const ON: V3 = [D, 0, 0];
/** Sağa bakan (ekseni X olan) parça. */
const SAG: V3 = [0, 0, -D];

export const SANDIK = [
  // Transistörlü radyo
  (() => {
    const k = new Kit().kutu(M.ceviz, 2.4, 1.45, 0.85, { r: 0.2 });
    k.levha(renkli(0xc99f62, 0.8), 1.2, 1.1, { y: [-0.5, 0.0, 0.425], r: 0.14, kalin: 0.05, resim: (c, S) => {
      zemin(c, S, '#c99f62');
      for (let i = 0; i < 40; i++) { cizgi(c, S, i / 39, 0, i / 39, 1, 0.007, '#a87c45'); cizgi(c, S, 0, i / 39, 1, i / 39, 0.007, '#e0bb82'); }
    } });
    for (let i = 0; i < 5; i++) k.kutu(M.pirinc, 1.16, 0.045, 0.05, { y: [-0.5, -0.4 + i * 0.2, 0.47], r: 0.02 });
    k.levha(M.krem, 0.82, 0.5, { y: [0.65, 0.3, 0.43], r: 0.06, kalin: 0.05, resim: (c, S) => {
      zemin(c, S, '#fbeecb');
      ['İST', 'ANK', 'İZM', 'KARS'].forEach((s, i) => yazi(c, S, s, 0.14 + i * 0.24, 0.25, 0.085, '#86261a'));
      for (let i = 0; i < 25; i++) cizgi(c, S, 0.06 + i * 0.0367, 0.5, 0.06 + i * 0.0367, i % 4 ? 0.6 : 0.68, 0.007);
      for (let i = 0; i < 7; i++) yazi(c, S, String(54 + i * 16), 0.1 + i * 0.133, 0.84, 0.062);
      cizgi(c, S, 0.62, 0.42, 0.62, 0.76, 0.016, '#be4228');
    } });
    k.torna(M.pirinc, [[0, 0], [0.19, 0], [0.19, 0.12], [0.15, 0.16], [0, 0.17]], { kose: 0.03, y: [0.42, -0.32, 0.42], d: ON });
    k.parca([0, 0, 1], (q) => q.prizma(M.bakalit, disli(0.2, 18, 0.07), 0.16, { y: [0.88, -0.32, 0.51], d: ON }).kadran(M.pirinc, 0.12, { y: [0.88, -0.32, 0.6] }));
    k.boru(M.deri, [[-0.85, 0.7, 0], [-0.7, 0.98, 0], [0, 1.06, 0], [0.7, 0.98, 0], [0.85, 0.7, 0]], 0.07, { yassi: 0.45 });
    for (const x of [-0.85, 0.85]) k.kutu(M.pirinc, 0.16, 0.1, 0.26, { y: [x, 0.73, 0] });
    for (const x of [-0.9, 0.9]) for (const z of [-0.25, 0.25]) k.silindir(M.lastik, 0.08, 0.1, { y: [x, -0.75, z] });
    for (const [x, y] of [[-1.05, 0.58], [1.08, 0.6], [1.08, -0.6], [-1.05, -0.6]]) k.vida([x, y, 0.425], [0, 0, 1], 0.05);
    return k.bitir('radyo', ['sokme', 'kazima', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'radyo', durus: -0.35 });
  })(),
  // Gaz lambası
  (() => {
    const k = new Kit().torna(boya(0x2f5d8a), [[0, 0], [0.62, 0], [0.66, 0.06], [0.6, 0.12], [0.3, 0.2], [0.24, 0.3], [0.5, 0.42], [0.62, 0.62], [0.5, 0.82], [0.2, 0.92], [0, 0.92]]);
    k.halka(M.pirinc, 0.63, 0.035, { y: [0, 0.62, 0] });
    k.torna(M.pirinc, [[0, 0.88], [0.2, 0.88], [0.22, 0.95], [0.3, 1.02], [0.34, 1.1], [0.32, 1.16], [0, 1.16]], { kose: 0.03 });
    k.tekrar(16, (a) => k.boru(M.pirinc, [[Math.cos(a) * 0.32, 1.1, Math.sin(a) * 0.32], [Math.cos(a) * 0.38, 1.2, Math.sin(a) * 0.38], [Math.cos(a) * 0.36, 1.32, Math.sin(a) * 0.36]], 0.02));
    k.parca([1, 0.1, 0.5], (q) => q.silindir(M.pirinc, 0.03, 0.3, { y: [0.42, 1.0, 0.1], d: SAG }).prizma(M.pirinc, disli(0.13, 12, 0.12), 0.05, { y: [0.58, 1.0, 0.1], d: SAG }));
    k.kutu(M.krem, 0.16, 0.2, 0.03, { y: [0, 1.22, 0], yogunluk: 1.2 });
    k.boru(renkli(0xf6b840, 0.5), [[0, 1.3, 0], [0.01, 1.44, 0], [-0.02, 1.58, 0], [0, 1.72, 0]], (t) => 0.08 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.16)), { agirlik: 0 });
    k.cam([[0.3, 1.14], [0.33, 1.25], [0.47, 1.5], [0.42, 1.75], [0.25, 2.05], [0.21, 2.4], [0.23, 2.55]]);
    k.boru(M.pirinc, [[-0.6, 0.62, 0], [-0.95, 0.75, 0], [-0.98, 0.48, 0], [-0.58, 0.5, 0]], 0.04);
    return k.bitir('gazlambasi', ['kazima', 'yikama', 'cekic', 'boya', 'takma', 'parlatma'], { imza: 'tok' });
  })(),
  // Daktilo
  (() => {
    const g = boya(0x2f6f62, 0.2), k = new Kit();
    k.kutu(g, 2.3, 0.28, 1.9, { y: [0, 0.14, 0.1], r: 0.22 }).kutu(g, 2.2, 0.75, 0.95, { y: [0, 0.6, -0.4], r: 0.25, dar: 0.92 });
    k.kutu(g, 1.7, 0.2, 0.36, { y: [0, 0.92, 0.0], d: [0.5, 0, 0], r: 0.1 });
    k.levha(M.pirinc, 0.8, 0.18, { y: [0, 0.62, 0.095], d: [-0.08, 0, 0], resim: (c, S) => { zemin(c, S, '#e2b250'); c.scale(1, 4.2); yazi(c, S, 'DAKTİLO', 0.5, 0.12, 0.19, '#5a3524'); } });
    const s = ['QWERTYUIOP', 'ASDFGHJKLŞ', 'ZXCVBNMÖÇ'];
    s.forEach((satir, j) => [...satir].forEach((h, i) => {
      const x = (i - (satir.length - 1) / 2) * 0.2 + (j - 1) * 0.05, y = 0.52 - j * 0.09, z = 0.3 + j * 0.23;
      const kur = (q: Kit) => q.torna(M.krem, [[0, -0.03], [0.075, -0.03], [0.085, 0], [0.075, 0.025], [0, 0.02]], { kose: 0.012, y: [x, y, z], d: [0.25, 0, 0], seg: [14, 10], resim: (c, S) => { zemin(c, S, '#fbf0d8'); daire(c, S, 0.5, 0.5, 0.46, '#c9963c', 0.05); yazi(c, S, h, 0.5, 0.5, 0.6); } })
        .silindir(M.celik, 0.016, 0.3, { y: [x, y - 0.17, z - 0.03], d: [0.2, 0, 0], seg: [8, 6], agirlik: 0 });
      if (h === 'E') k.parca([0, 0.75, 0.65], kur as (q: Kit) => void); else kur(k);
    }));
    k.kutu(M.krem, 1.1, 0.06, 0.12, { y: [0, 0.27, 0.99], r: 0.05 });
    // Şaryo
    k.silindir(M.lastik, 0.15, 2.3, { y: [0, 1.12, -0.35], d: SAG }).kutu(M.krom, 2.5, 0.08, 0.3, { y: [0, 0.97, -0.38] });
    for (const x of [-1.24, 1.24]) k.prizma(M.bakalit, disli(0.19, 16, 0.08), 0.16, { y: [x, 1.12, -0.35], d: SAG });
    k.boru(M.krom, [[-1.2, 1.2, -0.3], [-1.3, 1.45, -0.15], [-1.32, 1.6, 0.05]], 0.035);
    k.levha(renkli(0xfff6e2, 0.9), 1.3, 0.8, { y: [0, 1.58, -0.46], d: [-0.16, 0, 0], r: 0.02, resim: (c, S) => { zemin(c, S, '#fdf5e0'); for (let i = 0; i < 4; i++) cizgi(c, S, 0.12, 0.3 + i * 0.16, 0.86 - (i % 3) * 0.13, 0.3 + i * 0.16, 0.012, '#8d7b6b'); } });
    for (const x of [-0.95, 0.95]) k.vida([x, 0.28, 0.9], [0, 1, 0.12], 0.06);
    return k.bitir('daktilo', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'vida'], { imza: 'daktilo', durus: -0.3 });
  })(),
  // Kömürlü ütü
  (() => {
    const k = new Kit(), taban = (u: number): [number, number] => {
      const a = u * T, c = Math.cos(a), s = Math.sin(a);
      return [c * (c > 0 ? 1.35 : 0.95), Math.sign(s) * Math.abs(s) ** 0.9 * 0.62 * (c > 0 ? 1 - 0.55 * c * c * c : 1)];
    };
    k.prizma(M.demir, taban, 0.16, { y: [0, 0.08, 0], pah: 0.04 }).prizma(M.demir, (u) => { const [x, z] = taban(u); return [x * 0.92, z * 0.9]; }, 0.62, { y: [0, 0.45, 0], pah: 0.06 });
    k.prizma(M.pirinc, (u) => { const [x, z] = taban(u); return [x * 0.96, z * 0.95]; }, 0.1, { y: [0, 0.8, 0], pah: 0.04 });
    for (const x of [-0.55, -0.15, 0.25]) for (const z of [-1, 1]) k.kure(M.siyah, 0.11, { y: [x, 0.35, z * 0.555], o: [1, 1, 0.25] });
    k.boru(M.pirinc, [[-0.62, 0.82, 0], [-0.66, 1.15, 0], [-0.55, 1.36, 0]], 0.055).boru(M.pirinc, [[0.62, 0.82, 0], [0.62, 1.15, 0], [0.5, 1.36, 0]], 0.055);
    k.parca([0, 0.6, 0.8], (q) => q.torna(M.mese, [[0, -0.72], [0.1, -0.71], [0.15, -0.5], [0.13, -0.25], [0.16, 0], [0.13, 0.25], [0.15, 0.5], [0.1, 0.71], [0, 0.72]], { y: [-0.02, 1.4, 0], d: SAG }));
    k.torna(M.pirinc, [[0, 0], [0.1, 0], [0.07, 0.1], [0.13, 0.2], [0.09, 0.32], [0, 0.35]], { y: [1.02, 0.83, 0] });
    k.kure(M.pirinc, 0.09, { y: [1.15, 1.12, 0], o: [1.5, 0.9, 0.8] }).boru(M.pirinc, [[1.02, 1.1, 0], [0.9, 1.25, 0], [0.82, 1.15, 0]], 0.04);
    k.vida([-0.35, 0.85, 0.28], [0, 1, 0], 0.06).vida([-0.35, 0.85, -0.28], [0, 1, 0], 0.06);
    return k.bitir('utu', ['kazima', 'kopuk', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'buhar', durus: -0.5 });
  })(),
  // Çalar saat
  (() => {
    const k = new Kit(), g = boya(0xbe4228, 0.16);
    k.torna(g, [[0, -0.32], [0.78, -0.32], [0.95, -0.2], [0.98, 0], [0.95, 0.24], [0.86, 0.3], [0, 0.3]], { kose: 0.1, y: [0, 1.1, 0], d: ON });
    k.halka(M.krom, 0.9, 0.06, { y: [0, 1.1, 0.29], d: ON });
    k.kadran(M.krem, 0.86, { y: [0, 1.1, 0.3], resim: saatYuzu(true, '#fbf1dc', 7, 0) });
    for (const x of [-1, 1]) {
      k.torna(M.pirinc, [[0, 0.3], [0.16, 0.28], [0.3, 0.18], [0.38, 0.02], [0.4, 0], [0.36, 0], [0, 0.04]], { kose: 0.04, y: [x * 0.52, 2.0, 0], d: [0, 0, -x * 0.42] });
      k.silindir(M.krom, 0.035, 0.24, { y: [x * 0.49, 1.95, 0], d: [0, 0, -x * 0.42] });
      k.boru(M.krom, [[x * 0.55, 0.35, 0.05], [x * 0.68, 0.15, 0.08], [x * 0.78, 0.0, 0.1]], (t) => 0.06 + t * 0.03);
    }
    k.parca([0, 0.5, 0.8], (q) => q.silindir(M.krom, 0.03, 0.34, { y: [0, 2.16, 0] }).kure(M.krom, 0.1, { y: [0, 2.32, 0], o: [1.5, 0.8, 0.8] }));
    k.halka(M.krom, 0.26, 0.035, { y: [0, 2.62, 0], d: ON });
    k.vida([0.62, 1.72, 0.02], [0.6, 0.8, 0], 0.05).vida([-0.62, 1.72, 0.02], [-0.6, 0.8, 0], 0.05);
    return k.bitir('calarsaat', ['sokme', 'kazima', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'zil', durus: -0.3 });
  })(),
  // Kahve değirmeni
  (() => {
    const k = new Kit();
    k.kutu(M.ceviz, 1.35, 1.15, 1.35, { y: [0, 0.68, 0], r: 0.07 }).kutu(M.koyuAhsap, 1.6, 0.13, 1.6, { y: [0, 0.07, 0], r: 0.08 }).kutu(M.koyuAhsap, 1.52, 0.1, 1.52, { y: [0, 1.28, 0], r: 0.07 });
    k.parca([0, 0, 1], (q) => q.kutu(M.mese, 0.95, 0.44, 0.1, { y: [0, 0.45, 0.71], r: 0.03 }).kure(M.pirinc, 0.085, { y: [0, 0.45, 0.82] }));
    k.torna(M.pirinc, [[0, 1.3], [0.3, 1.3], [0.36, 1.42], [0.6, 1.62], [0.66, 1.78], [0.62, 1.79], [0.5, 1.64], [0, 1.56]], { kose: 0.03 });
    k.boru(M.pirinc, [[-0.6, 1.74, 0], [-0.35, 1.98, 0], [0, 2.06, 0], [0.35, 1.98, 0], [0.6, 1.74, 0]], 0.05, { yassi: 1.6 });
    k.torna(M.demir, [[0, 1.95], [0.1, 1.95], [0.1, 2.15], [0.06, 2.2], [0, 2.2]], { kose: 0.02 });
    k.boru(M.demir, [[0, 2.16, 0], [0.4, 2.2, 0.15], [0.95, 2.16, 0.36]], 0.045).torna(M.mese, [[0, 0], [0.08, 0.01], [0.09, 0.12], [0.14, 0.26], [0.08, 0.38], [0, 0.4]], { y: [0.95, 2.16, 0.36] });
    for (const x of [-0.55, 0.55]) k.vida([x, 1.33, 0.55], [0, 1, 0], 0.055);
    return k.bitir('kahvedegirmeni', ['sokme', 'kazima', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'cark', durus: -0.45 });
  })(),
  // Çevirmeli telefon
  (() => {
    const k = new Kit(), g = boya(0x8a2a22, 0.12, 'toz');
    k.kutu(g, 1.9, 0.75, 1.6, { y: [0, 0.38, 0.05], r: 0.3, pah: 0.12, dar: 0.72 }).kutu(g, 1.3, 0.4, 0.75, { y: [0, 0.88, -0.2], r: 0.2, dar: 0.9 });
    for (const x of [-0.42, 0.42]) k.kutu(M.krom, 0.16, 0.3, 0.6, { y: [x, 1.18, -0.2], r: 0.06 });
    // Ahize
    k.boru(g, [[-0.95, 1.36, -0.2], [-0.5, 1.5, -0.2], [0, 1.54, -0.2], [0.5, 1.5, -0.2], [0.95, 1.36, -0.2]], 0.12);
    for (const x of [-1, 1]) k.torna(g, [[0, 0], [0.24, 0], [0.29, 0.06], [0.26, 0.2], [0.14, 0.3], [0, 0.32]], { kose: 0.05, y: [x * 0.96, 1.1, -0.2], d: [0, 0, x * 0.18] });
    // Kadran: eğik ön yüzde, on delikli
    const e: V3 = [-0.62, 0, 0], m: V3 = [0, 0.56, 0.74];
    k.torna(g, [[0, -0.4], [0.6, -0.4], [0.56, -0.02], [0, -0.02]], { kose: 0.05, y: m, d: [e[0] + D, 0, 0] });
    k.kadran(M.krem, 0.5, { y: m, d: e, kalin: 0.1, resim: (c, S) => { zemin(c, S, '#fbf1dc'); for (let i = 0; i < 10; i++) { const a = -0.6 - i * 0.5; yazi(c, S, String((i + 1) % 10), 0.5 + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.36, 0.13); } } });
    k.parca([0, 0.58, 0.81], (q) => q.kadran(M.krom, 0.47, { y: [0, m[1] + 0.06, m[2] + 0.085], d: e, kalin: 0.035, resim: (c, S) => {
      for (let i = 0; i < 10; i++) { const a = -0.6 - i * 0.5; daire(c, S, 0.5 + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.36, 0.095, '#fbf1dc'); yazi(c, S, String((i + 1) % 10), 0.5 + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.36, 0.13); daire(c, S, 0.5 + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.36, 0.095, '#6b6258', 0.014); }
      daire(c, S, 0.5, 0.5, 0.17, '#fff0d6'); yazi(c, S, 'EMU', 0.5, 0.5, 0.12, '#86261a');
    } }));
    // Kıvırcık kordon: her sarımda en az on nokta, yoksa köşeli durur.
    k.boru(M.siyah, Array.from({ length: 111 }, (_, i): V3 => { const t = i / 110, a = t * Math.PI * 18; return [-0.95 - 0.12 * Math.sin(t * 3.1) + Math.cos(a) * 0.05, 1.02 - t * 0.92, -0.2 + Math.sin(a) * 0.05]; }), 0.026, { seg: [8, 216] });
    for (const x of [-0.75, 0.75]) k.vida([x, 0.2, 0.83], [0, 0.18, 1], 0.05);
    return k.bitir('telefon', ['sokme', 'kopuk', 'yikama', 'boya', 'takma', 'parlatma'], { imza: 'telefon', durus: -0.4 });
  })(),
  // Bisiklet zili
  (() => {
    const k = new Kit();
    k.torna(M.krom, [[0, 0.72], [0.35, 0.69], [0.72, 0.5], [0.93, 0.2], [0.98, 0.02], [0.93, 0.02], [0.86, 0.2], [0, 0.55]], { y: [0, 0.45, 0], seg: [96, 60] });
    k.kadran(M.pirinc, 0.17, { y: [0, 1.17, 0], d: [-D, 0, 0], kalin: 0.08, bombe: 0.05 });
    k.torna(M.celik, [[0, 0], [0.8, 0], [0.86, 0.08], [0.8, 0.16], [0, 0.16]], { kose: 0.04, y: [0, 0.3, 0] }).silindir(M.celik, 0.12, 0.5, { y: [0, 0.6, 0], agirlik: 0 });
    k.parca([0.7, 0.2, 0.7], (q) => q.boru(M.celik, [[0.55, 0.4, 0.55], [0.8, 0.4, 0.8], [0.98, 0.45, 1.0], [1.08, 0.62, 1.12]], 0.06, { yassi: 1.9 }));
    k.halka(M.celik, 0.36, 0.075, { y: [0, -0.12, 0], d: SAG, yassi: 2.4 }).kutu(M.celik, 0.36, 0.2, 0.3, { y: [0, 0.2, 0] });
    k.silindir(M.lastik, 0.29, 0.5, { y: [0, -0.12, 0], d: SAG });
    k.vida([0, -0.42, 0.1], [0, -0.35, 1], 0.09);
    return k.bitir('bisikletzili', ['kazima', 'kopuk', 'yikama', 'cekic', 'takma', 'parlatma'], { imza: 'zil', durus: -0.4 });
  })(),
  // Körüklü fotoğraf makinesi
  (() => {
    const k = new Kit();
    k.kutu(M.siyah, 1.9, 1.35, 0.5, { y: [0, 0.75, -0.35], r: 0.12 }).kutu(M.krom, 1.94, 0.07, 0.54, { y: [0, 1.4, -0.35], r: 0.08 }).kutu(M.krom, 1.94, 0.07, 0.54, { y: [0, 0.1, -0.35], r: 0.08 });
    k.kutu(M.ceviz, 1.3, 0.08, 1.05, { y: [0, 0.16, 0.4], r: 0.05 });
    // Körük: içe doğru küçülen kırmalar
    for (let i = 0; i < 7; i++) { const w = 1.08 - i * 0.075; k.kutu(M.kece, w, w * 0.92, 0.09, { y: [0, 0.78, -0.06 + i * 0.085], r: 0.05, pah: 0.03 }); }
    k.kutu(M.krom, 0.78, 0.86, 0.07, { y: [0, 0.72, 0.56], r: 0.08 });
    k.torna(M.siyah, [[0, 0], [0.31, 0], [0.31, 0.12], [0.26, 0.16], [0, 0.16]], { kose: 0.03, y: [0, 0.78, 0.59], d: ON });
    k.parca([0, 0, 1], (q) => q.torna(M.krom, [[0, 0], [0.24, 0], [0.25, 0.14], [0.22, 0.16], [0.17, 0.08], [0, 0.05]], { kose: 0.02, y: [0, 0.78, 0.74], d: ON }).kure(renkli(0x1c2c40, 0.05), 0.165, { y: [0, 0.78, 0.77], o: [1, 1, 0.4] }));
    k.kutu(M.krom, 0.46, 0.24, 0.3, { y: [0, 1.54, -0.32], r: 0.05 }).levha(renkli(0x24384a, 0.05), 0.3, 0.13, { y: [0, 1.55, -0.165] });
    k.silindir(M.krom, 0.12, 0.12, { y: [0.62, 1.49, -0.35] }).prizma(M.krom, disli(0.17, 20, 0.07), 0.1, { y: [-0.62, 1.48, -0.35] });
    k.boru(M.deri, [[-0.96, 1.2, -0.35], [-1.15, 1.6, -0.35], [-0.6, 2.05, -0.4], [0, 2.15, -0.4], [0.6, 2.05, -0.4], [1.15, 1.6, -0.35], [0.96, 1.2, -0.35]], 0.05, { yassi: 0.4 });
    for (const x of [-0.8, 0.8]) for (const y of [0.3, 1.2]) k.vida([x, y, -0.1], [0, 0, 1], 0.05);
    return k.bitir('fotomakinesi', ['kazima', 'kopuk', 'yikama', 'takma', 'vida', 'parlatma'], { imza: 'deklansor', durus: -0.45 });
  })(),
  // Dikiş makinesi
  (() => {
    const g = boya(0x2a2726, 0.1), k = new Kit(), altin = (c: CanvasRenderingContext2D, S: number) => { c.scale(1, 3.4); yazi(c, S, 'Şükufe', 0.5, 0.14, 0.2, '#e8b84e'); cizgi(c, S, 0.12, 0.25, 0.88, 0.25, 0.008, '#e8b84e'); };
    k.kutu(M.ceviz, 2.7, 0.26, 1.15, { y: [0, 0.13, 0], r: 0.08 }).kutu(g, 2.4, 0.12, 0.85, { y: [0, 0.31, 0], r: 0.08 });
    k.boru(g, [[0.82, 0.3, 0], [0.8, 0.8, 0], [0.7, 1.25, 0], [0.35, 1.42, 0], [-0.3, 1.42, 0], [-0.85, 1.36, 0]], (t) => 0.27 - 0.09 * Math.sin(t * 3.1));
    k.torna(g, [[0, 0], [0.4, 0], [0.38, 0.16], [0.27, 0.34], [0, 0.4]], { y: [0.82, 0.36, 0] }).kutu(g, 0.42, 0.62, 0.42, { y: [-0.92, 1.28, 0], r: 0.14 });
    k.levha(renkli(0x2a2726, 0.12), 0.95, 0.24, { y: [-0.2, 1.42, 0.2], kalin: 0.05, resim: altin, r: 0.14 });
    k.silindir(M.krom, 0.045, 0.62, { y: [-0.95, 0.85, 0.05] }).silindir(M.krom, 0.018, 0.34, { y: [-0.95, 0.45, 0.05] }).kutu(M.krom, 0.2, 0.05, 0.28, { y: [-0.95, 0.41, 0.08] }).kutu(M.krom, 0.6, 0.02, 0.6, { y: [-0.92, 0.385, 0] });
    // Çark ve kol
    k.halka(M.krom, 0.4, 0.075, { y: [1.28, 1.12, 0], d: SAG });
    k.tekrar(5, (a) => k.boru(M.krom, [[1.28, 1.12, 0], [1.28, 1.12 + Math.cos(a) * 0.2, Math.sin(a) * 0.2], [1.28, 1.12 + Math.cos(a) * 0.4, Math.sin(a) * 0.4]], 0.035));
    k.silindir(M.krom, 0.08, 0.6, { y: [1.1, 1.12, 0], d: SAG }).silindir(M.mese, 0.05, 0.22, { y: [1.42, 1.38, 0], d: SAG });
    k.parca([0, 1, 0.4], (q) => { q.silindir(M.krom, 0.025, 0.42, { y: [0.2, 1.78, 0] }).silindir(M.mese, 0.15, 0.05, { y: [0.2, 1.66, 0] }).silindir(M.mese, 0.15, 0.05, { y: [0.2, 1.97, 0] }).silindir(renkli(0xbe4228, 0.7), 0.12, 0.28, { y: [0.2, 1.815, 0] }); });
    k.vida([-0.92, 1.42, 0.21], [0, 0, 1], 0.05).vida([-0.92, 1.12, 0.21], [0, 0, 1], 0.05).vida([0.4, 0.37, 0.28], [0, 1, 0], 0.05);
    return k.bitir('dikismakinesi', ['kazima', 'kopuk', 'yikama', 'boya', 'takma', 'vida'], { imza: 'tiktak', durus: -0.3 });
  })(),
  // Teneke oyuncak tramvay
  (() => {
    const k = new Kit(), kir = boya(0xbe4228, 0.16), kr = boya(0xffe7bd, 0.2);
    k.kutu(kir, 2.6, 0.55, 1.0, { y: [0, 0.62, 0], r: 0.24 }).kutu(kr, 2.5, 0.62, 0.94, { y: [0, 1.15, 0], r: 0.22 }).kutu(kir, 2.64, 0.14, 1.06, { y: [0, 1.52, 0], r: 0.25 }).kutu(kr, 1.9, 0.18, 0.62, { y: [0, 1.67, 0], r: 0.14 });
    for (const z of [-1, 1]) for (let i = 0; i < 5; i++) k.levha(renkli(0x7fa9b8, 0.08), 0.35, 0.4, { y: [-0.88 + i * 0.44, 1.17, z * 0.475], d: [0, z < 0 ? Math.PI : 0, 0], r: 0.06, kalin: 0.03 });
    for (const x of [-1, 1]) k.levha(renkli(0x7fa9b8, 0.08), 0.52, 0.4, { y: [x * 1.255, 1.17, 0], d: [0, x * D, 0], r: 0.08, kalin: 0.03 }).kadran(M.pirinc, 0.1, { y: [x * 1.31, 0.68, 0], d: [0, x * D, 0], bombe: 0.05 });
    k.levha(M.krem, 0.62, 0.62, { y: [0, 0.63, 0.505], r: 0.31, kalin: 0.02, resim: (c, S) => { zemin(c, S, '#ffe7bd'); daire(c, S, 0.5, 0.5, 0.44, '#86261a', 0.03); yazi(c, S, '36', 0.5, 0.5, 0.5, '#86261a'); } });
    k.kutu(M.demir, 2.1, 0.16, 0.62, { y: [0, 0.3, 0], r: 0.05 });
    const teker = (q: Kit, x: number, z: number) => q.silindir(M.celik, 0.24, 0.1, { y: [x, 0.24, z], d: ON }).silindir(M.pirinc, 0.08, 0.16, { y: [x, 0.24, z], d: ON });
    teker(k, -0.72, 0.38); teker(k, -0.72, -0.38); teker(k, 0.72, -0.38);
    k.parca([0, 0, 1], (q) => teker(q, 0.72, 0.38));
    k.boru(M.demir, [[-0.2, 1.75, 0], [0.25, 2.0, 0], [-0.1, 2.26, 0]], 0.035).silindir(M.pirinc, 0.035, 0.6, { y: [-0.1, 2.28, 0], d: ON });
    k.vida([-1.08, 0.62, 0.5], [0, 0, 1], 0.05).vida([1.08, 0.62, 0.5], [0, 0, 1], 0.05);
    // Kurma anahtarı
    k.silindir(M.pirinc, 0.03, 0.3, { y: [0.35, 0.62, -0.6], d: ON }).halka(M.pirinc, 0.1, 0.035, { y: [0.25, 0.62, -0.78] }).halka(M.pirinc, 0.1, 0.035, { y: [0.45, 0.62, -0.78] });
    return k.bitir('tramvay', ['kazima', 'yikama', 'cekic', 'boya', 'takma', 'vida'], { imza: 'zil', durus: -0.35 });
  })(),
];
