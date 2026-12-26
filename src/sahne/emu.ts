/** Müşteri emu: tüylü gövde, kıvrılan boyun, kırpan gözler. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { birlestir, mal } from './birlestir';
import type { Musteri } from '../esya/hepsi';
import { rastgele } from '../sim/rastgele';

/** Boy, tüy rengi ve ses kalınlığı; aksesuarlar aşağıda kurulur. */
const HUY: Record<Musteri, { boy: number; tuy: number; ses: number }> = {
  sukran: { boy: 1, tuy: 0xffffff, ses: 1.12 },
  nuri: { boy: 1.02, tuy: 0xffe2b8, ses: 0.95 },
  kaptan: { boy: 1.07, tuy: 0xd2d6da, ses: 0.8 },
  defne: { boy: 0.72, tuy: 0xffd9ae, ses: 1.7 },
  hikmet: { boy: 0.97, tuy: 0xc8a58c, ses: 1.0 },
};


function tuy(): THREE.BufferGeometry {
  // Ucu kıvrık ince yaprak.
  const g = new THREE.SphereGeometry(1, 8, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (1 - p.getY(i)) / 2, en = 0.15 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.8;
    p.setXYZ(i, p.getX(i) * en, -t, p.getZ(i) * en * 0.4 + t * (1 - t) * 0.5 - t * t * 0.12);
  }
  g.computeVertexNormals();
  return g;
}

export class Emu {
  readonly g = new THREE.Group();
  private readonly bas = new THREE.Group();
  private readonly alt = new THREE.Group();
  private readonly boyun: THREE.Mesh;
  private readonly kapak: THREE.Mesh[] = [];
  private readonly inci: THREE.Mesh[] = [];
  /** Müşteriye göre görünen baş ve boyun takıları. */
  private readonly basTaki = {} as Record<Musteri, THREE.Group>;
  private readonly boyunTaki = {} as Record<Musteri, THREE.Group>;
  private readonly tuyM = [mal(0xffffff, 0.95).clone(), mal(0xffffff, 0.95).clone()] as THREE.MeshStandardMaterial[];
  kim: Musteri = 'sukran';
  private readonly boyunTuy: THREE.InstancedMesh;
  private readonly boyunTuyV: { t: number; a: number; b: number }[] = [];
  private z = Math.random() * 9;
  private kirp = 2;
  private konus = 0;
  private hedefX = 6;
  private neredeX = 6;
  private hiz = 0;
  /** Başın dünya konumu; konuşma balonu bunu izler. */
  readonly basYeri = new THREE.Vector3();
  private readonly taban = new THREE.Vector3(0, 1.72, 0.32);
  private readonly tepe = new THREE.Vector3(0, 3.28, 0.62);

  constructor() {
    const r = rastgele(21);
    const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), mal(0x3d2a1f, 1));
    govde.scale.set(0.98, 1.0, 1.0);
    govde.position.y = 0.85;
    // Tüyler alttan üste sıralanır, kiremit gibi üst üste biner.
    const N = 760, tg = tuy();
    const tuyler = new THREE.InstancedMesh(tg, this.tuyM[0], N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), n = new THREE.Vector3(), asagi = new THREE.Vector3();
    const x = new THREE.Vector3(), y = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const h = 1 - (i / N) * 1.75, a = i * 2.39996 + r() * 0.3, s = Math.sqrt(1 - Math.min(1, h * h));
      n.set(Math.cos(a) * s, h, Math.sin(a) * s).normalize();
      asagi.set(0, -1, 0).addScaledVector(n, n.y);
      if (asagi.lengthSq() < 0.01) asagi.set(n.x, -0.2, n.z);
      asagi.normalize();
      y.copy(asagi).negate().addScaledVector(n, -0.2).normalize();
      x.crossVectors(y, n).normalize();
      const z = new THREE.Vector3().crossVectors(x, y);
      q.setFromRotationMatrix(m.makeBasis(x, y, z));
      p.copy(n).multiplyScalar(0.96);
      p.y += 0.85;
      const b = 0.5 + r() * 0.3;
      tuyler.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(b, b, b)));
      c.setHex(0x9a7252).lerp(new THREE.Color(0x5d412f), r() * 0.8);
      if (r() < 0.12) c.setHex(0xbd9770);
      tuyler.setColorAt(i, c);
    }
    tuyler.castShadow = true;

    this.boyun = new THREE.Mesh(new THREE.BufferGeometry(), mal(0x9db4bb, 0.8));
    this.boyun.frustumCulled = false;
    const S = 20, U = 16, ix: number[] = [];
    for (let j = 0; j < S; j++) for (let i = 0; i < U; i++) {
      const a = j * (U + 1) + i, b = a + U + 1;
      ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
    this.boyun.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array((S + 1) * (U + 1) * 3), 3));
    this.boyun.geometry.setIndex(ix);
    const BT = 230;
    this.boyunTuy = new THREE.InstancedMesh(tg, this.tuyM[1], BT);
    this.boyunTuy.frustumCulled = false;
    for (let i = 0; i < BT; i++) {
      const t = (i / BT) ** 1.55 * 0.9;
      this.boyunTuyV.push({ t, a: i * 2.39996, b: 0.36 - t * 0.17 + r() * 0.05 });
      c.setHex(0x94704f).lerp(new THREE.Color(0x6d6a66), t * 0.9).multiplyScalar(0.75 + r() * 0.35);
      this.boyunTuy.setColorAt(i, c);
    }

    this.yapBas(r);
    this.takilar();
    birlestir(this.bas, [this.alt, ...this.kapak, ...Object.values(this.basTaki)]);
    for (const t of [...Object.values(this.basTaki), ...Object.values(this.boyunTaki)]) birlestir(t);
    this.g.add(govde, tuyler, this.boyun, this.boyunTuy, this.bas);
    // Şükran Hanım'ın inci kolyesi.
    const im = mal(0xf6ecdc, 0.22);
    for (let i = 0; i < 17; i++) {
      const k = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.062 : 0.045, 14, 10), im);
      this.inci.push(k);
      this.g.add(k);
    }
    this.g.add(...Object.values(this.boyunTaki));
    this.g.position.set(6, 0, -2.35);
    this.ol('sukran');
    this.guncelle(0.016);
  }

  private yapBas(r: () => number): void {
    const gz = new THREE.Group(), b = this.bas, deri = mal(0x9db4bb, 0.75), koyu = mal(0x2c211c, 0.95);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.33, 32, 24), deri);
    k.scale.set(0.95, 0.92, 1.12);
    k.castShadow = true;
    const kep = new THREE.Mesh(new THREE.SphereGeometry(0.338, 32, 16, 0, 7, 0, 1.15), koyu);
    kep.scale.set(0.97, 0.94, 1.13);
    kep.rotation.x = -0.28;
    b.add(k, kep);
    // Tepedeki dağınık tüyler
    const ic = new THREE.ConeGeometry(0.02, 1, 5);
    ic.translate(0, 0.5, 0);
    for (let i = 0; i < 46; i++) {
      const t = new THREE.Mesh(ic, koyu), a = i * 2.4, s = Math.sqrt(i / 46) * 0.24;
      t.position.set(Math.cos(a) * s, 0.27 - s * 0.35, Math.sin(a) * s - 0.06);
      t.rotation.set(Math.sin(a) * s * 3 - 0.35 + (r() - 0.5) * 0.4, 0, -Math.cos(a) * s * 3.4 + (r() - 0.5) * 0.4);
      t.scale.set(1, 0.17 + r() * 0.17, 1);
      b.add(t);
    }
    // Gaga: üst parça sabit, alt parça konuşunca açılır.
    const gaga = mal(0x4a3b36, 0.42);
    const sek = (boy: number, en: number, kal: number) => {
      const g = new THREE.SphereGeometry(1, 24, 16), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const z = (p.getZ(i) + 1) / 2;
        const w = (1 - z ** 1.7 * 0.8);
        p.setXYZ(i, p.getX(i) * en * w, p.getY(i) * kal * w - z * z * 0.035, z * boy);
      }
      g.computeVertexNormals();
      return new THREE.Mesh(g, gaga);
    };
    const ust = sek(0.36, 0.17, 0.085);
    ust.position.set(0, -0.045, 0.24);
    const a2 = sek(0.31, 0.15, 0.05);
    this.alt.add(a2);
    this.alt.position.set(0, -0.105, 0.24);
    b.add(ust, this.alt);
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), koyu);
      d.position.set(s * 0.05, 0.018, 0.42);
      b.add(d);
      const goz = new THREE.Group();
      goz.position.set(s * 0.185, 0.085, 0.225);
      goz.rotation.y = s * 0.5;
      const ak = new THREE.Mesh(new THREE.SphereGeometry(0.108, 24, 18), mal(0xfff4e2, 0.18));
      const ir = new THREE.Mesh(new THREE.SphereGeometry(0.0745, 24, 18), mal(0xb5561f, 0.15));
      ir.position.set(-s * 0.012, 0, 0.044);
      const bb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), mal(0x120c0a, 0.06));
      bb.position.set(-s * 0.014, 0, 0.074);
      const is = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      is.position.set(-0.026, 0.027, 0.117);
      const kp = new THREE.Mesh(new THREE.SphereGeometry(0.116, 24, 12, 0, 7, 0, Math.PI / 2), deri);
      goz.add(ak, ir, bb, is, kp);
      this.kapak.push(kp);
      b.add(goz);
      // Gözlük
      const cam = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.013, 10, 40), mal(0xe0ac4c, 0.25, 1));
      cam.position.set(s * 0.178, 0.068, 0.385);
      cam.rotation.y = s * 0.28;
      const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 8), cam.material);
      sap.position.set(s * 0.325, 0.09, 0.18);
      sap.rotation.x = Math.PI / 2;
      gz.add(cam, sap);
    }
    const kopru = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 8, 16, Math.PI), mal(0xe0ac4c, 0.25, 1));
    kopru.position.set(0, 0.075, 0.4);
    gz.add(kopru);
    // Yakasına değil tepesine taktığı kırmızı çiçek
    const cic = new THREE.Group(), yp = mal(0xbe4228, 0.7);
    for (let i = 0; i < 6; i++) {
      const y = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), yp), a = (i / 6) * 6.283;
      y.scale.set(1, 1, 0.45);
      y.position.set(Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0);
      cic.add(y);
    }
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), mal(0xf6b840, 0.6));
    o.position.z = 0.03;
    cic.add(o);
    cic.position.set(0.25, 0.24, 0.1);
    cic.rotation.set(-0.35, 0.75, 0);
    gz.add(cic);
    this.basTaki.sukran = gz;
    b.add(gz);
  }

  /** Öteki müşterilerin takıları. Baş takıları baş, boyun takıları boyun halkası uzayındadır. */
  private takilar(): void {
    const ag = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, k?: (m: THREE.Mesh) => void) => {
      const a = new THREE.Mesh(g, m);
      a.position.set(x, y, z);
      k?.(a);
      return a;
    };
    const torna = (n: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(n.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(36), 36);
    const grup = () => new THREE.Group();
    const KIREMIT = mal(0xbe4228, 0.75), KREM = mal(0xfff0d6, 0.75), LACI = mal(0x2f5d8a, 0.7), ALTIN = mal(0xf6b840, 0.6), PIR = mal(0xe0ac4c, 0.25, 1), KECE = mal(0x5a3524, 0.9);

    // Nuri: kiremit-krem çizgili atkı ve bere
    const nb = grup(), bere = torna([[0, 0.4], [0.16, 0.38], [0.29, 0.26], [0.345, 0.1], [0.335, 0.04]]);
    nb.add(ag(bere, KIREMIT, 0, 0.05, -0.03, (m) => { m.rotation.x = -0.24; }), ag(new THREE.TorusGeometry(0.335, 0.045, 12, 40), KREM, 0, 0.12, -0.035, (m) => { m.rotation.x = Math.PI / 2 - 0.24; }),
      ag(new THREE.IcosahedronGeometry(0.085, 2), KREM, 0, 0.48, -0.14));
    this.basTaki.nuri = nb;
    const na = grup();
    for (let i = 0; i < 3; i++) na.add(ag(new THREE.TorusGeometry(0.33 + i * 0.012, 0.075, 12, 40), i % 2 ? KREM : KIREMIT, 0, 0.1 - i * 0.105, 0, (m) => { m.rotation.x = Math.PI / 2; }));
    for (let i = 0; i < 8; i++) na.add(ag(new RoundedBoxGeometry(0.2, 0.115, 0.05, 2, 0.02), i % 2 ? KREM : KIREMIT, 0.13 + i * 0.008, -0.2 - i * 0.105, 0.4 + Math.min(i, 4) * 0.035, (m) => { m.rotation.set(-0.25, 0, 0.07); }));
    this.boyunTaki.nuri = na;

    // Kaptan: beyaz şapka, lacivert fular
    const kb = grup();
    kb.add(ag(torna([[0, 0.3], [0.3, 0.29], [0.43, 0.24], [0.42, 0.18], [0.335, 0.12]]), mal(0xf7f0e4, 0.6), 0, 0.06, -0.04, (m) => { m.rotation.x = -0.12; }),
      ag(new THREE.CylinderGeometry(0.338, 0.338, 0.12, 40, 1, true), mal(0x1f3550, 0.7), 0, 0.14, -0.035, (m) => { m.rotation.x = -0.12; }),
      ag(new THREE.TorusGeometry(0.339, 0.014, 8, 40), PIR, 0, 0.1, -0.03, (m) => { m.rotation.x = Math.PI / 2 - 0.12; }),
      ag(new THREE.SphereGeometry(0.34, 32, 10, 0.35, Math.PI - 0.7, 1.35, 0.3), mal(0x1a1614, 0.25, 0, { side: THREE.DoubleSide }), 0, 0.02, 0.09, (m) => { m.scale.set(1, 0.6, 1.25); m.rotation.x = 0.1; }));
    // Şapkanın önünde küçük çapa
    const cp = grup();
    cp.add(ag(new THREE.CylinderGeometry(0.01, 0.01, 0.11, 8), PIR, 0, 0, 0), ag(new THREE.TorusGeometry(0.018, 0.007, 8, 16), PIR, 0, 0.066, 0), ag(new THREE.TorusGeometry(0.045, 0.01, 8, 18, Math.PI), PIR, 0, -0.012, 0, (m) => { m.rotation.z = Math.PI; }), ag(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), PIR, 0, 0.035, 0, (m) => { m.rotation.z = Math.PI / 2; }));
    cp.position.set(0, 0.245, 0.35);
    cp.rotation.x = 0.12;
    kb.add(cp);
    this.basTaki.kaptan = kb;
    const ka = grup();
    ka.add(ag(new THREE.TorusGeometry(0.31, 0.06, 12, 40), LACI, 0, 0, 0, (m) => { m.rotation.x = Math.PI / 2 + 0.12; }), ag(new THREE.SphereGeometry(0.08, 16, 12), LACI, 0, -0.05, 0.36),
      ...[-1, 1].map((s) => ag(new THREE.ConeGeometry(0.1, 0.3, 14), LACI, s * 0.08, -0.2, 0.4, (m) => { m.scale.z = 0.35; m.rotation.set(-0.2, 0, s * 0.4); })));
    this.boyunTaki.kaptan = ka;

    // Defne: kocaman kurdele, boynunda düdük
    const db = grup();
    for (const s of [-1, 1]) db.add(ag(new THREE.SphereGeometry(0.17, 20, 16), KIREMIT, s * 0.17, 0.42, 0.02, (m) => { m.scale.set(1, 0.72, 0.42); m.rotation.z = s * 0.42; }), ag(new THREE.ConeGeometry(0.075, 0.2, 12), KIREMIT, s * 0.07, 0.31, 0.06, (m) => { m.scale.z = 0.4; m.rotation.z = s * 0.5; }));
    db.add(ag(new THREE.SphereGeometry(0.066, 16, 12), ALTIN, 0, 0.4, 0.06));
    this.basTaki.defne = db;
    const da = grup();
    da.add(ag(new THREE.TorusGeometry(0.31, 0.02, 10, 40), ALTIN, 0, 0, 0, (m) => { m.rotation.x = Math.PI / 2 + 0.25; }), ag(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 20), PIR, 0, -0.16, 0.38, (m) => { m.rotation.z = Math.PI / 2; }), ag(new RoundedBoxGeometry(0.06, 0.05, 0.15, 2, 0.01), PIR, 0, -0.12, 0.45));
    this.boyunTaki.defne = da;

    // Hikmet: fötr şapka, tek gözlük, papyon
    const hb = grup();
    hb.add(ag(torna([[0, 0.36], [0.17, 0.4], [0.25, 0.36], [0.29, 0.14], [0.33, 0.1], [0.5, 0.12], [0.52, 0.1], [0.5, 0.085], [0.3, 0.07]]), KECE, 0, 0.1, -0.05, (m) => { m.rotation.set(-0.16, 0, 0.09); }),
      ag(new THREE.CylinderGeometry(0.283, 0.296, 0.08, 36, 1, true), KIREMIT, -0.015, 0.265, -0.075, (m) => { m.rotation.set(-0.16, 0, 0.09); }),
      ag(new THREE.TorusGeometry(0.142, 0.014, 10, 40), PIR, 0.178, 0.068, 0.385, (m) => { m.rotation.y = 0.28; }));
    const zn = new THREE.CatmullRomCurve3([[0.31, 0.03, 0.35], [0.36, -0.15, 0.3], [0.32, -0.38, 0.2]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    hb.add(ag(new THREE.TubeGeometry(zn, 20, 0.008, 6), PIR, 0, 0, 0));
    this.basTaki.hikmet = hb;
    const ha = grup();
    for (const s of [-1, 1]) ha.add(ag(new THREE.ConeGeometry(0.115, 0.2, 18), LACI, s * 0.11, -0.03, 0.38, (m) => { m.rotation.z = s * Math.PI / 2; m.scale.z = 0.5; }));
    ha.add(ag(new THREE.SphereGeometry(0.052, 14, 10), ALTIN, 0, -0.03, 0.4), ag(new THREE.TorusGeometry(0.3, 0.028, 10, 40), LACI, 0, 0, 0, (m) => { m.rotation.x = Math.PI / 2 + 0.1; }));
    this.boyunTaki.hikmet = ha;
    this.boyunTaki.sukran = grup();
    for (const [k, t] of Object.entries(this.basTaki)) if (k !== 'sukran') this.bas.add(t);
  }

  /** Sahneye giren müşteriyi seçer. */
  ol(kim: Musteri): void {
    this.kim = kim;
    for (const t of [this.basTaki, this.boyunTaki]) for (const [k, g] of Object.entries(t)) g.visible = k === kim;
    for (const i of this.inci) i.visible = kim === 'sukran';
    this.g.scale.setScalar(HUY[kim].boy);
    for (const m of this.tuyM) m.color.setHex(HUY[kim].tuy);
  }
  get ses(): number { return HUY[this.kim].ses; }

  /** Gövde, boyun ve başın, yerel (x, y) hizasında en öne çıktığı yer; tüy ve takı payı dahil. */
  private on(x: number, y: number): number {
    let z = -9;
    const kure = (ky: number, kz: number, r: number) => { const k = r * r - x * x - (y - ky) ** 2; if (k > 0) z = Math.max(z, kz + Math.sqrt(k)); };
    kure(0.85, 0, 1.12);
    for (let i = 0; i <= 12; i++) { const t = i / 12, e = this.boyunEgri.getPoint(t); kure(e.y, e.z, 0.56 - 0.2 * t); }
    kure(3.2, 0.95, 0.4);
    return z;
  }
  /** Önünde taşıdığı eşyanın yerel uzaklığı: `n` (eşya merkezli x, y, z dizisi) `y` yüksekliğindeyken hiçbir yerine girmez. */
  tasimaUzakligi(n: ArrayLike<number>, y: number): number {
    let d = 0;
    for (let i = 0; i < n.length; i += 3) d = Math.max(d, this.on(n[i], y + n[i + 1]) - n[i + 2]);
    return d + 0.2;
  }

  /** Yürümeden, olduğu yerde belirir ya da kaybolur; sahne değişirken. */
  burada(v: boolean): void { this.hedefX = this.neredeX = v ? 0 : 6; this.hiz = 0; }
  gel(): void { this.hedefX = 0; }
  git(): void { this.hedefX = 6; }
  get geldi(): boolean { return Math.abs(this.neredeX) < 0.05; }
  get gitti(): boolean { return this.neredeX > 5.5; }
  soyle(sn: number): void { this.konus = sn; }

  guncelle(dt: number): void {
    this.z += dt;
    const z = this.z;
    const f = this.hedefX - this.neredeX;
    this.hiz += (THREE.MathUtils.clamp(f * 2.4, -3.4, 3.4) - this.hiz) * Math.min(1, dt * 6);
    this.neredeX += this.hiz * dt;
    this.g.visible = !this.gitti;
    if (!this.g.visible) return;
    const yuru = Math.min(1, Math.abs(this.hiz) / 2);
    const adim = Math.abs(Math.sin(z * 7.5)) * 0.13 * yuru;
    this.g.position.x = this.neredeX;
    this.g.position.y = adim;
    this.g.rotation.y += (THREE.MathUtils.clamp(this.hiz * 0.42, -1.1, 1.1) - this.g.rotation.y) * Math.min(1, dt * 7);
    this.g.rotation.z = Math.sin(z * 7.5) * 0.045 * yuru;

    this.konus = Math.max(0, this.konus - dt);
    const k = this.konus > 0 ? 1 : 0;
    // Baş, kuş gibi küçük ve ani hareketlerle bakınır.
    const bak = Math.sin(Math.floor(z * 0.45) * 12.9) * 0.34 * (1 - yuru) * (1 - k * 0.6);
    const s = Math.min(1, dt * 7);
    this.bas.rotation.y += (bak - this.bas.rotation.y) * s;
    this.bas.rotation.z += (Math.sin(Math.floor(z * 0.6) * 7.7) * 0.17 - this.bas.rotation.z) * s;
    this.bas.rotation.x += (0.13 + Math.sin(z * 9) * 0.045 * k - this.bas.rotation.x) * s;
    this.alt.rotation.x = k * (0.2 + 0.18 * Math.sin(z * 17));
    const t = this.tepe;
    t.set(Math.sin(z * 0.9) * 0.05 + bak * 0.12, 3.28 + Math.sin(z * 1.8) * 0.02, 0.62 + Math.sin(z * 7.5) * 0.12 * yuru);
    this.bas.position.copy(t);

    this.kirp -= dt;
    if (this.kirp < -0.16) this.kirp = 1.6 + Math.random() * 3;
    const kap = this.kirp < 0 ? 1 : 0.2;
    for (const e of this.kapak) e.rotation.x = -1.15 + kap * 1.75;

    this.boyunCiz();
    this.bas.getWorldPosition(this.basYeri);
  }

  private boyunEgri = new THREE.CubicBezierCurve3();
  private boyunCiz(): void {
    const p = this.boyun.geometry.attributes.position as THREE.BufferAttribute, S = 20, U = 16;
    const a = this.taban, d = this.tepe;
    const b = new THREE.Vector3(a.x, a.y + 0.55, a.z + 0.42), c = new THREE.Vector3(d.x, d.y - 0.75, d.z - 0.38);
    const e = (this.boyunEgri = new THREE.CubicBezierCurve3(a, b, c, d)), o = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
    const cap = (s: number) => 0.44 - 0.27 * Math.min(1, s * 1.35) + 0.03 * s;
    const yer = (s: number, f: number, r: number, h: THREE.Vector3) => {
      e.getPoint(s, o);
      e.getTangent(s, t);
      n.crossVectors(X, t).normalize();
      return h.copy(o).addScaledVector(X, Math.cos(f) * r).addScaledVector(n, Math.sin(f) * r);
    };
    const h = new THREE.Vector3();
    for (let j = 0; j <= S; j++) for (let i = 0; i <= U; i++) {
      yer(j / S, (i / U) * Math.PI * 2, cap(j / S), h);
      p.setXYZ(j * (U + 1) + i, h.x, h.y, h.z);
    }
    p.needsUpdate = true;
    this.boyun.geometry.computeVertexNormals();
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), dis = new THREE.Vector3(), y = new THREE.Vector3(), x = new THREE.Vector3(), zz = new THREE.Vector3(), bo = new THREE.Vector3();
    this.boyunTuyV.forEach((v, i) => {
      yer(v.t, v.a, cap(v.t) * 0.98, h);
      dis.copy(h).sub(o).normalize();
      y.copy(t).addScaledVector(dis, -0.13).normalize();
      x.crossVectors(y, dis).normalize();
      zz.crossVectors(x, y);
      q.setFromRotationMatrix(m.makeBasis(x, y, zz));
      this.boyunTuy.setMatrixAt(i, m.compose(h, q, bo.setScalar(v.b)));
    });
    this.boyunTuy.instanceMatrix.needsUpdate = true;
    const tk = this.boyunTaki[this.kim];
    if (tk) {
      yer(0.6, 0, 0, h);
      tk.position.copy(o);
      y.copy(t).normalize();
      zz.crossVectors(X, y).normalize();
      tk.quaternion.setFromRotationMatrix(m.makeBasis(X, y, zz));
    }
    if (this.kim === 'sukran') this.inci.forEach((k, i) => {
      const f = (i / this.inci.length) * Math.PI * 2 - Math.PI / 2;
      yer(0.5 - 0.055 * Math.sin(f) * -1, f, cap(0.5) + 0.085, h);
      k.position.copy(h);
      // Öne doğru sarkar.
      k.position.y -= 0.13 * Math.max(0, h.z - o.z) / 0.3;
    });
  }
}
