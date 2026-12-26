/** Bit pazarı: çizgili tente, kilim örtülü tezgâh, üç çamurlu topak. Dükkânla aynı yerde durur, sırayla görünürler. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { kimlikOku, pazarEsyasi } from '../esya/pazar';
import { rastgele } from '../sim/rastgele';
import { birlestir, mal } from './birlestir';
import { ahsap, dokuYap, isikLekesi, tuval } from './dokular';
import { topakAg } from './kabuk';

/** Topakların tezgâhtaki yerleri. */
const YER: [number, number][] = [[-1.42, 0.75], [0, 1.2], [1.42, 0.75]];
/** Topağın tezgâhtaki eni. */
const EN = 1.3;

function kilim(): THREE.CanvasTexture {
  const [c, x] = tuval(1024, 512), R = ['#86261a', '#f6b840', '#2f5d8a', '#fff0d6', '#be4228'];
  x.fillStyle = R[0]; x.fillRect(0, 0, 1024, 512);
  [[30, 12, 3], [54, 26, 1], [92, 60, 2], [164, 10, 3], [330, 10, 3], [352, 60, 2], [424, 26, 1], [462, 12, 3]].forEach(([y, h, r]) => { x.fillStyle = R[r]; x.fillRect(0, y, 1024, h); });
  const e = (cx: number, cy: number, w: number, h: number, r: string) => { x.fillStyle = r; x.beginPath(); x.moveTo(cx - w, cy); x.lineTo(cx, cy - h); x.lineTo(cx + w, cy); x.lineTo(cx, cy + h); x.fill(); };
  for (let i = 0; i < 9; i++) { const q = i * 128; e(q, 252, 58, 66, R[1]); e(q, 252, 42, 48, R[4]); e(q, 252, 22, 26, R[3]); e(q + 64, 252, 14, 20, R[3]); }
  for (let i = 0; i < 17; i++) { e(i * 64, 122, 24, 20, R[1]); e(i * 64, 382, 24, 20, R[1]); }
  // Dokuma çizgileri
  x.globalAlpha = 0.12; x.fillStyle = '#1c0d08';
  for (let y = 0; y < 512; y += 4) x.fillRect(0, y, 1024, 1.5);
  x.globalAlpha = 1;
  return dokuYap(c);
}
/** Arkadaki sokak: açık gök, uzak dam ve tenteler; yumuşak ve soluk. */
function sokak(): THREE.CanvasTexture {
  const [c, x] = tuval(1024, 1024), g = x.createLinearGradient(0, 0, 0, 1024), r = rastgele(8);
  g.addColorStop(0, '#f3d9a6'); g.addColorStop(0.55, '#fbe9c8'); g.addColorStop(1, '#e8bf8a');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  const ev = (y: number, renk: string[], w0: number, dam: string) => {
    for (let q = -60; q < 1040;) {
      const w = w0 * (0.7 + r() * 0.7), h = 90 + r() * 170;
      x.fillStyle = renk[Math.floor(r() * renk.length)]; x.fillRect(q, y - h, w, h + 600);
      x.fillStyle = dam; x.beginPath(); x.moveTo(q - 10, y - h); x.lineTo(q + w / 2, y - h - 46 - r() * 20); x.lineTo(q + w + 10, y - h); x.fill();
      x.fillStyle = 'rgba(120,72,44,.35)';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) x.fillRect(q + w * (0.16 + i * 0.28), y - h + 26 + j * 60, w * 0.13, 32);
      q += w + 4;
    }
  };
  ev(560, ['#edcf9f', '#e9c390', '#f1d8ae'], 150, '#dba274');
  ev(680, ['#dfae7e', '#d9a87c', '#e6bd90'], 200, '#bf6f4c');
  [['#be4228', 40], ['#2f5d8a', 300], ['#8a9a5b', 640], ['#be4228', 880]].forEach(([a, q], i) => {
    const X = q as number, y = 690 + (i % 2) * 26;
    for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#fff0d6' : (a as string); x.beginPath(); x.moveTo(X + 20 + k * 20, y - 60); x.lineTo(X + 40 + k * 20, y - 60); x.lineTo(X + k * 25 + 25, y); x.arc(X + k * 25 + 12.5, y, 12.5, 0, Math.PI); x.fill(); }
    x.fillStyle = '#8a5a3a'; x.fillRect(X + 4, y, 7, 260); x.fillRect(X + 189, y, 7, 260);
    x.fillStyle = '#a8683f'; x.fillRect(X, y + 110, 200, 26);
  });
  x.fillStyle = 'rgba(251,233,200,.38)'; x.fillRect(0, 0, 1024, 1024);
  return dokuYap(c);
}

export class PazarYeri {
  readonly g = new THREE.Group();
  private readonly topak: { id: string; g: THREE.Group; boy: number; y: number; hedef: THREE.Mesh; k: number; s: number }[] = [];
  private z = 0;
  secili = -1;
  private kuruldu = false;

  constructor(private readonly ince: THREE.Texture) { this.g.visible = false; }

  /** İlk gidişte kurulur; açılışı yavaşlatmaz. */
  private kur(): void {
    if (this.kuruldu) return;
    this.kuruldu = true;
    const { g } = this;
    const at = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, d: [number, number, number] = [0, 0, 0], golge = true) => {
      const a = new THREE.Mesh(geo, m);
      a.position.set(x, y, z);
      a.rotation.set(...d);
      a.castShadow = golge;
      a.receiveShadow = true;
      g.add(a);
      return a;
    };
    const kutu = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, r = 0.03, q: [number, number, number] = [0, 0, 0]) => at(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, q);
    const arka = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), new THREE.MeshBasicMaterial({ map: sokak(), toneMapped: false }));
    arka.position.set(0, 3.2, -6);
    g.add(arka);

    const tahta = new THREE.MeshStandardMaterial({ map: ahsap(512, 256, 3, [92, 52, 30], [186, 122, 74], 21, 0.4), roughness: 0.75 });
    const koyu = mal(0x5a3524, 0.7);
    kutu(6.4, 0.16, 3.1, tahta, 0, -0.1, 0.7, 0.04);
    const kt = kilim();
    const ort = new THREE.MeshStandardMaterial({ map: kt, roughness: 0.95 });
    const ust = at(new THREE.PlaneGeometry(5.4, 2.7), ort, 0, -0.012, 0.86, [-Math.PI / 2, 0, 0], false);
    ust.receiveShadow = true;
    at(new THREE.PlaneGeometry(5.4, 2.7), ort, 0, -1.36, 2.262, [0, 0, 0], false);
    const pus = mal(0xf6b840, 0.95);
    for (let i = 0; i < 46; i++) at(new THREE.CylinderGeometry(0.02, 0.03, 0.2, 6), pus, -2.64 + i * 0.1174, -2.76, 2.28);

    // Tente: iki direk, çizgili bez, dilimli etek
    for (const x of [-2.62, 2.62]) at(new THREE.CylinderGeometry(0.075, 0.075, 9.4, 18), koyu, x, 2, -0.75);
    const kir = mal(0xbe4228, 0.92, 0, { side: THREE.DoubleSide }), kr = mal(0xfff0d6, 0.92, 0, { side: THREE.DoubleSide });
    const N = 14, w = 6.3 / N, eg = 0.42;
    for (let i = 0; i < N; i++) {
      const m = i % 2 ? kr : kir, x = -3.15 + w * (i + 0.5);
      at(new THREE.BoxGeometry(w, 0.03, 2.9), m, x, 6.72, -0.35, [eg, 0, 0]);
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -0.24); s.absarc(0, -0.24, w / 2, 0, Math.PI, true); s.lineTo(-w / 2, 0);
      at(new THREE.ShapeGeometry(s, 10), m, x, 6.13, 0.985);
    }
    at(new THREE.CylinderGeometry(0.045, 0.045, 6.4, 12), koyu, 0, 6.15, 0.95, [0, 0, Math.PI / 2]);

    // Arkada asılı ve yığılı pazar malı
    at(new THREE.CylinderGeometry(0.03, 0.03, 5.2, 8), koyu, 0, 5.3, -1.5, [0, 0, Math.PI / 2]);
    const asi = (x: number, m: THREE.Material, r: number) => {
      at(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), koyu, x, 5.1, -1.5);
      at(new THREE.LatheGeometry([[0, -r * 0.55], [r * 0.6, -r * 0.5], [r * 0.95, -r * 0.1], [r, r * 0.2], [r * 0.93, r * 0.2], [r * 0.85, -r * 0.08], [0, -r * 0.42]].map(([a, b]) => new THREE.Vector2(a, b)), 32), m, x, 4.62, -1.5, [1.25, 0, 0.2]);
    };
    asi(-2.0, mal(0xc06a3e, 0.3, 1), 0.42); asi(-1.2, mal(0xe0ac4c, 0.3, 1), 0.3); asi(1.3, mal(0xc9ccd0, 0.35, 1), 0.32); asi(2.05, mal(0xc06a3e, 0.3, 1), 0.38);
    const kasa = (x: number, y: number, z: number, b: number, q: number) => {
      const s = new THREE.Group();
      s.position.set(x, y, z);
      s.rotation.y = q;
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
        for (const yan of [0, 1]) {
          const t = new THREE.Mesh(new RoundedBoxGeometry(yan ? 0.05 : b, 0.2, yan ? b * 0.8 : 0.05, 1, 0.015), tahta);
          t.position.set(yan ? (k * b) / 2 : 0, 0.12 + i * 0.24, yan ? 0 : k * b * 0.4);
          t.castShadow = t.receiveShadow = true;
          s.add(t);
        }
      }
      g.add(s);
    };
    kasa(-2.05, 0, -0.35, 0.95, 0.2);
    kasa(2.1, 0, -0.35, 0.95, -0.25);
    const boya = [0x2f5d8a, 0xf6b840, 0xbe4228, 0x8a9a5b, 0xfff0d6];
    for (let i = 0; i < 9; i++) { const s = i < 5 ? -1 : 1, x = s * 2.07 + ((i % 3) - 1) * 0.26; at(new THREE.CylinderGeometry(0.1, 0.12, 0.5 + (i % 3) * 0.16, 20), mal(boya[i % 5], 0.4), x, 0.72, -0.35 + (i % 2) * 0.24, [0.12 * ((i % 3) - 1), 0, 0.2 * ((i % 2) - 0.5)]); }
    // Flama
    for (let i = 0; i < 15; i++) {
      const x = -2.6 + i * 0.371, y = 5.72 - 0.34 * Math.sin((i / 14) * Math.PI), s = new THREE.Shape();
      s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0, -0.34);
      at(new THREE.ShapeGeometry(s), mal(boya[i % 5], 0.9, 0, { side: THREE.DoubleSide }), x, y, 0.55, [0, 0, -0.18 * Math.cos((i / 14) * Math.PI)]);
    }
    const isik = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: isikLekesi(), transparent: true, opacity: 0.3, color: 0xffd8a0, depthWrite: false, blending: THREE.AdditiveBlending }));
    isik.position.set(-2.4, 5, -3);
    g.add(isik);
    birlestir(g, [arka, isik]);
  }

  /** Tezgâha yeni topakları dizer. */
  diz(idler: string[]): void {
    this.kur();
    this.secili = -1;
    if (this.topak.map((t) => t.id).join() === idler.join()) return;
    for (const t of this.topak) { t.g.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); t.g.removeFromParent(); }
    this.topak.length = 0;
    idler.forEach((id, i) => {
      const e = pazarEsyasi(id)!, a = topakAg(e, kimlikOku(id)!.tohum, this.ince), k = new THREE.Box3().setFromObject(a, true), o = k.getSize(new THREE.Vector3());
      const boy = EN / Math.max(o.x, o.z, o.y * 0.8), g = new THREE.Group();
      a.position.sub(k.getCenter(new THREE.Vector3())).multiplyScalar(boy);
      a.scale.setScalar(boy);
      g.add(a);
      const hedef = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.7, 1.4), new THREE.MeshBasicMaterial({ visible: false }));
      hedef.userData.topak = i;
      g.add(hedef);
      g.rotation.y = i * 1.3 + 0.4;
      const y = (o.y * boy) / 2 - 0.03;
      const Y = YER[idler.length === 1 ? 1 : idler.length === 2 ? i * 2 : i];
      g.position.set(Y[0], y, Y[1]);
      this.g.add(g);
      this.topak.push({ id, g, boy, y, hedef, k: 0, s: 0 });
    });
  }
  get hedefler(): THREE.Object3D[] { return this.topak.map((t) => t.hedef); }
  sec(i: number): string { this.secili = i; this.topak[i].s = 1; return this.topak[i].id; }
  ekranda(i: number): THREE.Vector3 { return this.topak[i].g.position.clone(); }

  guncelle(dt: number): void {
    if (!this.g.visible) return;
    this.z += dt;
    this.topak.forEach((t, i) => {
      t.k += ((i === this.secili ? 1 : 0) - t.k) * Math.min(1, dt * 9);
      t.s = Math.max(0, t.s - dt * 1.6);
      t.g.position.y = t.y + t.k * (0.34 + 0.03 * Math.sin(this.z * 2.4));
      t.g.rotation.z = Math.sin(this.z * 30) * 0.09 * t.s;
      if (i === this.secili) t.g.rotation.y += dt * 0.5;
    });
  }
}
