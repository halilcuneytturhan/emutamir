/** Eşyaya yapışmış eski etiketler ve bantlar. Ucundan tutulunca kıvrılarak sökülür. */
import * as THREE from 'three';
import { metin } from '../metin/metin';
import { rastgele } from '../sim/rastgele';
import { yerNokta, yukseklik, type Yer } from '../sim/yerBul';
import type { V3 } from '../sim/yuzey';
import { dokuYap, tuval } from './dokular';

type C = CanvasRenderingContext2D;
/** En/boy oranı ve çizimi; tuval 256 birim eninde. */
interface Tur { oran: number; ciz: (c: C, h: number) => void }
const yaz = (c: C, s: string, x: number, y: number, boy: number, renk: string, enCok = 210) => {
  c.fillStyle = renk;
  c.font = `800 ${boy}px "Baloo 2", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(s, x, y + boy * 0.06, enCok);
};
const kagit = (c: C, h: number, renk: string, r = 14) => { c.fillStyle = renk; c.beginPath(); c.roundRect(0, 0, 256, h, r); c.fill(); };
const cerceve = (c: C, h: number, renk: string, k = 6) => { c.strokeStyle = renk; c.lineWidth = k; c.beginPath(); c.roundRect(12, 12, 232, h - 24, 8); c.stroke(); };
const TURLER: Tur[] = [
  { oran: 0.62, ciz: (c, h) => { kagit(c, h, '#f6b840'); c.fillStyle = '#be4228'; c.fillRect(0, 0, 256, 34); yaz(c, metin.etiket.fiyat, 128, h / 2 + 18, 84, '#3a1f14'); } },
  { oran: 0.6, ciz: (c, h) => { kagit(c, h, '#be4228'); cerceve(c, h, '#fff0d6'); yaz(c, metin.etiket.kirilir, 128, h / 2, 56, '#fff0d6'); } },
  { oran: 0.42, ciz: (c, h) => {
    // Koli bandı: uçları testere dişli.
    c.fillStyle = '#cfa468';
    c.beginPath();
    for (let i = 0; i <= 8; i++) c.lineTo(i % 2 ? 9 : 0, (i / 8) * h);
    for (let i = 8; i >= 0; i--) c.lineTo(i % 2 ? 247 : 256, (i / 8) * h);
    c.fill();
    c.fillStyle = 'rgba(255,240,214,.22)';
    c.fillRect(0, h * 0.18, 256, 7); c.fillRect(0, h * 0.66, 256, 4);
  } },
  { oran: 0.6, ciz: (c, h) => { kagit(c, h, '#fff0d6'); c.strokeStyle = '#7db4d8'; c.lineWidth = 3; for (let y = 34; y < h; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } c.strokeStyle = '#be4228'; c.beginPath(); c.moveTo(34, 0); c.lineTo(34, h); c.stroke(); yaz(c, metin.etiket.ad, 142, h / 2, 70, '#2f5d8a', 200); } },
  { oran: 0.56, ciz: (c, h) => { kagit(c, h, '#efe2c4'); cerceve(c, h, '#5a3524', 5); yaz(c, metin.etiket.depo, 128, h / 2, 60, '#5a3524'); } },
  { oran: 0.6, ciz: (c, h) => { kagit(c, h, '#2f5d8a'); cerceve(c, h, '#fff0d6', 4); const k = metin.etiket.satilik.split(' '), a = Math.ceil(k.length / 2); yaz(c, k.slice(0, a).join(' '), 128, h * 0.34, 44, '#fff0d6'); yaz(c, k.slice(a).join(' '), 128, h * 0.67, 44, '#fff0d6'); } },
  { oran: 0.4, ciz: (c, h) => {
    // Yara bandı
    kagit(c, h, '#e3a983', h / 2);
    c.fillStyle = '#f3cdb0'; c.fillRect(84, 0, 88, h);
    c.fillStyle = '#b97c58';
    for (const x of [32, 52, 72, 184, 204, 224]) for (let y = 24; y < h - 14; y += 18) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  } },
];
const dokular = new Map<number, THREE.Texture>();
function doku(i: number): THREE.Texture {
  let t = dokular.get(i);
  if (!t) { const h = Math.round(256 * TURLER[i].oran), [c, x] = tuval(256, h); TURLER[i].ciz(x, h); t = dokuYap(c); dokular.set(i, t); }
  return t;
}

const S = 26, W = 6;

export class Etiket {
  readonly ag: THREE.Mesh;
  private readonly en: number;
  private readonly boy: number;
  private readonly aci: number;
  private cizilen = -1;
  private cikis = 0;
  private bitti = false;

  constructor(readonly yer: Yer, private readonly merkez: V3, tur: number, aci: number, bolme: { value: number }) {
    // Köşesi düzgün bölgenin dışına taşmaz.
    const o = TURLER[tur].oran, r = yer.r * 0.98;
    this.en = (2 * r) / Math.hypot(1, o);
    this.boy = this.en * o;
    this.aci = aci;
    const g = new THREE.PlaneGeometry(1, 1, S, W);
    g.attributes.position = new THREE.BufferAttribute(new Float32Array((S + 1) * (W + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const m = new THREE.MeshStandardMaterial({ map: doku(tur), roughness: 0.72, side: THREE.DoubleSide, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (s) => {
      s.uniforms.bolme = bolme;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float bolme;')
        // Önce/sonra karşılaştırmasında yalnız "önce" yanında durur. Arka yüzü yapışkanlı kâğıttır.
        .replace('#include <map_fragment>', 'if (bolme >= 0. && gl_FragCoord.x > bolme) discard;\n#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(.74, .66, .5);');
    };
    this.ag = new THREE.Mesh(g, m);
    this.ag.castShadow = true;
    this.ag.frustumCulled = false;
    this.kur(0);
  }

  /** `t` kadarı sökülmüş biçim: sökülen kısım bir silindire sarılıp geriye uzanır. */
  private kur(t: number): void {
    if (Math.abs(t - this.cizilen) < 0.001) return;
    this.cizilen = t;
    const { yer, en, boy, merkez } = this, p = this.ag.geometry.attributes.position as THREE.BufferAttribute;
    const cs = Math.cos(this.aci), sn = Math.sin(this.aci), RO = 0.055 + 0.05 * t, SON = 2.7;
    // Söküm sağ kenardan başlar; ucu hep biraz kalkıktır.
    const cephe = en / 2 - en * (0.1 + 0.92 * t);
    for (let j = 0; j <= W; j++) for (let i = 0; i <= S; i++) {
      let s = (i / S - 0.5) * en;
      const w = (0.5 - j / W) * boy, a = s - (cephe - (w / boy) * 0.1 * en);
      let h = 0.014;
      if (a > 0) {
        const f = Math.min(SON, a / RO), duz = Math.max(0, a - SON * RO);
        s = s - a + RO * Math.sin(f) + duz * Math.cos(SON);
        h += RO * (1 - Math.cos(f)) + duz * Math.sin(SON);
      }
      const u = s * cs - w * sn, v = s * sn + w * cs, q = Math.min(1, (yer.r * 1.05) / Math.hypot(u, v));
      // Yüzey yalnız ölçülen bölgede bilinir; dışına uzanan sökülmüş uç kenardaki yükseklikte kalır.
      const e = yerNokta(yer, u, v, h + yukseklik(yer, u * q, v * q) - yukseklik(yer, u, v));
      p.setXYZ(j * (S + 1) + i, e[0] - merkez[0], e[1] - merkez[1], e[2] - merkez[2]);
    }
    p.needsUpdate = true;
    this.ag.geometry.computeVertexNormals();
  }

  /** Eldeki pay 1 olunca etiket yüzeyden ayrılıp düşer. */
  guncelle(pay: number, dt: number, once: boolean): void {
    const n = this.yer.n;
    if (once) { this.kur(0); this.ag.visible = true; this.ag.position.set(0, 0, 0); this.ag.scale.setScalar(1); return; }
    this.bitti = pay >= 1;
    if (!this.bitti) { this.cikis = 0; this.ag.visible = true; this.ag.position.set(0, 0, 0); this.ag.scale.setScalar(1); this.kur(pay * 0.86); return; }
    this.cikis += dt;
    const c = Math.min(1, this.cikis / 0.55);
    this.ag.visible = c < 1;
    if (c < 1) this.kur(Math.min(1, 0.86 + c));
    // Küçülürken kendi yerine doğru değil, dışarı doğru gider.
    const k = 1 - c ** 3, y = this.yer.yer, m = this.merkez;
    this.ag.scale.setScalar(k);
    this.ag.position.set(...([0, 1, 2].map((e) => (y[e] - m[e]) * (1 - k) + n[e] * 0.9 * (1 - (1 - c) ** 2) + (e === 1 ? 0.3 * c - 1.1 * c * c : 0)) as V3));
  }
  /** Sökülmüş olarak başlat; düşüş bir daha oynamaz. */
  sokuk(): void { this.cikis = 1; }
  yokEt(): void { this.ag.geometry.dispose(); (this.ag.material as THREE.Material).dispose(); }
}

/** Yerlere, tohumdan çıkan karışık bir sırayla etiket dağıtır. */
export function etiketler(yerler: Yer[], merkez: V3, tohum: number, bolme: { value: number }): Etiket[] {
  const r = rastgele(tohum + 97), l = TURLER.map((_, i) => i);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return yerler.map((y, i) => new Etiket(y, merkez, l[i % l.length], (r() - 0.5) * 0.7, bolme));
}
