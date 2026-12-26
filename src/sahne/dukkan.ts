/** Dükkân: tezgâh, alet panosu, raflar, pencere, emaye leğen, zil. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { malBul, type MalId } from '../sim/pazar';
import { rastgele } from '../sim/rastgele';
import { birlestir, mal } from './birlestir';
import { ahsap, dokuYap, huzme, isikLekesi, pano, pencereIsigi, tuval } from './dokular';
import type { Zemin } from './parcacik';

export const DUVAR_Z = -3.4;
export const RAF_Y = [6.0, 7.2, 8.4];
const LEGEN_R = 1.5, LEGEN_H = 0.4, LEGEN_Z = 0.15;

export const RAF_SAYFA = 12;
/** Sayfadaki sırası (0-11) → raf üstündeki yeri. */
export function rafYeri(i: number): THREE.Vector3 {
  // Önce orta raf, göz hizası dolsun.
  const kat = [1, 0, 2][Math.floor(i / 4) % 3];
  return new THREE.Vector3(-1.62 + (i % 4) * 1.08, RAF_Y[kat] + 0.045, DUVAR_Z + 0.5);
}


/** Krem, adaçayı, gül kurusu, gece mavisi. */
const DUVARLAR = [0xcdb08c, 0x9fae88, 0xcf9a86, 0x3f5a78];

export class Dukkan implements Zemin {
  readonly g = new THREE.Group();
  readonly zil = new THREE.Group();
  readonly zilHedef: THREE.Mesh;
  readonly rafHedef: THREE.Mesh;
  private readonly su: THREE.Mesh;
  private readonly suM: THREE.MeshStandardMaterial;
  private suSeviye = 0;
  private suHedef = 0;
  private suTemiz = 0;
  private readonly toz: THREE.Points;
  private readonly tozHiz: Float32Array;
  private zilT = 9;
  private readonly dolgu: THREE.Group[] = [];
  private z = 0;
  private readonly sivaM: THREE.MeshStandardMaterial;
  private readonly isiklar = new THREE.Group();
  private readonly ampul: THREE.MeshStandardMaterial[] = [];
  private readonly kedi = new THREE.Group();
  private readonly kediGovde = new THREE.Group();
  private kuyruk!: THREE.Mesh;
  private readonly legenM = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.22, side: THREE.DoubleSide });
  private readonly agizM = new THREE.MeshStandardMaterial({ color: 0x2f5d8a, roughness: 0.25 });

  constructor(private readonly hareketAz: boolean) {
    const g = this.g;
    const kutu = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, r = 0.04) => {
      const k = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
      k.position.set(x, y, z);
      k.castShadow = k.receiveShadow = true;
      g.add(k);
      return k;
    };

    // Duvar: alt yarısı kiremit lambri, üstü krem sıva.
    this.sivaM = new THREE.MeshStandardMaterial({ color: DUVARLAR[0], roughness: 0.95 });
    const siva = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), this.sivaM);
    siva.position.set(0, 9.6, DUVAR_Z);
    siva.receiveShadow = true;
    const alt = new THREE.Mesh(new THREE.PlaneGeometry(26, 6), mal(0x86261a, 0.8));
    alt.position.set(0, -1.4, DUVAR_Z);
    g.add(siva, alt);
    kutu(26, 0.16, 0.1, mal(0x5a3524, 0.6), 0, 1.6, DUVAR_Z + 0.05);

    // Tezgâh
    const ustDoku = ahsap(1024, 512, 5, [92, 52, 30], [196, 130, 80], 4, 0.35);
    ustDoku.wrapS = THREE.RepeatWrapping;
    const ust = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.3), new THREE.MeshStandardMaterial({ map: ustDoku, roughness: 0.62 }));
    ust.rotation.x = -Math.PI / 2;
    ust.position.set(0, 0, 0.25);
    ust.receiveShadow = true;
    g.add(ust);
    const onDoku = ahsap(1024, 256, 1, [74, 40, 24], [156, 96, 58], 8);
    const onM = new THREE.MeshStandardMaterial({ map: onDoku, roughness: 0.6 });
    kutu(12, 0.34, 0.2, onM, 0, -0.172, 2.36, 0.07);
    kutu(12, 4, 0.2, mal(0x4a2a1c, 0.75), 0, -2.3, 2.1);
    const cekmece = new THREE.MeshStandardMaterial({ map: onDoku, roughness: 0.58, color: 0xd8b8a0 });
    for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) {
      kutu(2.0, 0.92, 0.14, cekmece, i * 2.2, -0.98 - j * 1.12, 2.24, 0.06);
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), mal(0xe0ac4c, 0.25, 1));
      t.position.set(i * 2.2, -0.98 - j * 1.12, 2.4);
      g.add(t);
    }

    // Delikli pano ve çerçevesi
    const pd = pano();
    pd.repeat.set(5.3 / 1.05, 3 / 1.05);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 3), new THREE.MeshStandardMaterial({ map: pd, roughness: 0.85 }));
    p.position.set(0, 3.6, DUVAR_Z + 0.1);
    p.receiveShadow = true;
    g.add(p);
    const cer = new THREE.MeshStandardMaterial({ map: onDoku, roughness: 0.55 });
    kutu(5.6, 0.17, 0.18, cer, 0, 5.16, DUVAR_Z + 0.12);
    kutu(5.6, 0.17, 0.18, cer, 0, 2.04, DUVAR_Z + 0.12);
    kutu(0.17, 3.2, 0.18, cer, -2.72, 3.6, DUVAR_Z + 0.12);
    kutu(0.17, 3.2, 0.18, cer, 2.72, 3.6, DUVAR_Z + 0.12);

    // Raflar
    const rafM = new THREE.MeshStandardMaterial({ map: ahsap(1024, 128, 1, [84, 46, 27], [178, 112, 68], 15), roughness: 0.55 });
    for (const y of RAF_Y) {
      kutu(4.9, 0.09, 0.86, rafM, 0, y, DUVAR_Z + 0.45, 0.025);
      for (const x of [-2.1, 2.1]) kutu(0.07, 0.32, 0.5, mal(0x3a2219, 0.5, 0.4), x, y - 0.18, DUVAR_Z + 0.27, 0.02);
    }
    this.rafHedef = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    this.rafHedef.position.set(0, 7.4, DUVAR_Z + 0.45);
    g.add(this.rafHedef);
    this.dolgular();

    // Rafların üstünde dükkân tabelası
    const tb0 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.14, 64), mal(0x5a3524, 0.55));
    const tb1 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.04, 64), mal(0x86261a, 0.5));
    for (const [t, z] of [[tb0, 0.1], [tb1, 0.185]] as const) {
      t.rotation.x = Math.PI / 2;
      t.position.set(0, 10.35, DUVAR_Z + z);
      t.castShadow = true;
      g.add(t);
    }
    const lg0 = new THREE.TextureLoader().load('./brand/logo.png');
    lg0.colorSpace = THREE.SRGBColorSpace;
    lg0.anisotropy = 8;
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), new THREE.MeshStandardMaterial({ map: lg0, transparent: true, roughness: 0.5 }));
    logo.position.set(0, 10.36, DUVAR_Z + 0.215);
    g.add(logo);

    // Pencere: solda, dışarısı öğleden sonra güneşi.
    const gun = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.22, 0.82) }));
    gun.position.set(-4.65, 4.2, DUVAR_Z + 0.03);
    g.add(gun);
    const krem = mal(0xffe9c9, 0.6);
    for (const x of [-5.95, -4.65, -3.35]) kutu(0.15, 4.4, 0.16, krem, x, 4.2, DUVAR_Z + 0.1);
    for (const y of [2.05, 3.5, 4.95, 6.35]) kutu(2.75, 0.13, 0.15, krem, -4.65, y, DUVAR_Z + 0.1);

    // Duvara düşen pencere ışığı ve havadaki huzme
    const leke = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({
      map: pencereIsigi(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.26, color: 0xffd8a0,
    }));
    leke.position.set(0.5, 4.3, DUVAR_Z + 0.24);
    g.add(leke);
    const huz = huzme();
    for (let i = 0; i < 3; i++) {
      const hz = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1.5 + i * 0.3), new THREE.MeshBasicMaterial({
        map: huz, color: 0xffd9a0, transparent: true, opacity: 0.17 - i * 0.025, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      hz.position.set(-0.7, 4.4 - i * 1.15, -2.9 + i * 0.12);
      hz.rotation.z = -0.5;
      g.add(hz);
    }

    // Emaye leğen: beyaz, lacivert ağızlı.
    const e = new THREE.SplineCurve([[0, 0.03], [0.95, 0.03], [1.13, 0.07], [1.36, 0.3], [1.44, 0.385], [1.53, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)));
    const lg = new THREE.LatheGeometry(e.getPoints(36), 72);
    const l = new THREE.Mesh(lg, this.legenM);
    const ag = new THREE.Mesh(new THREE.TorusGeometry(1.53, 0.034, 12, 80), this.agizM);
    ag.rotation.x = Math.PI / 2;
    ag.position.y = LEGEN_H;
    const lgr = new THREE.Group();
    l.castShadow = l.receiveShadow = ag.castShadow = true;
    lgr.add(l, ag);
    lgr.position.z = LEGEN_Z;
    this.suM = new THREE.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.08, transparent: true, opacity: 0.9 });
    this.su = new THREE.Mesh(new THREE.CircleGeometry(1, 56), this.suM);
    this.su.rotation.x = -Math.PI / 2;
    this.su.visible = false;
    lgr.add(this.su);
    g.add(lgr);

    // Pirinç zil
    const zp = mal(0xe6b04a, 0.16, 1);
    const kub = new THREE.Mesh(new THREE.SphereGeometry(0.27, 36, 18, 0, 7, 0, Math.PI / 2), zp);
    kub.scale.y = 0.82;
    kub.position.y = 0.1;
    kub.name = 'kubbe';
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 0.09, 36), mal(0x5a3524, 0.5));
    tb.position.y = 0.045;
    const dg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.09, 18), zp);
    dg.position.y = 0.35;
    dg.name = 'dugme';
    kub.castShadow = tb.castShadow = true;
    this.zil.add(kub, tb, dg);
    this.zil.position.set(1.55, 0, 1.75);
    this.zilHedef = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    this.zilHedef.position.y = 0.3;
    this.zil.add(this.zilHedef);
    g.add(this.zil);

    // Tezgâhın arka köşesinde duran ıvır zıvır
    this.kavanoz(2.05, 0, -1.25, 0.9, 1);
    this.yagdanlik(-2.3, 0, -1.2);

    // Toz zerreleri
    const n = 90, r = rastgele(5), tp = new Float32Array(n * 3);
    this.tozHiz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      tp.set([(r() - 0.5) * 7, r() * 7.5, -3 + r() * 5.5], i * 3);
      this.tozHiz[i] = 0.5 + r();
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
    this.toz = new THREE.Points(tg, new THREE.PointsMaterial({ map: isikLekesi(), size: 0.045, transparent: true, opacity: 0.5, color: 0xffdca4, depthWrite: false, blending: THREE.AdditiveBlending }));
    g.add(this.toz);
    this.susKur();
    birlestir(g, [this.isiklar, this.kedi, this.zil, this.rafHedef, this.su, this.toz, l, ag, leke, logo, ...this.dolgu]);
  }

  /** Boş raf yerlerinde duran atölye eşyası; tamir edilen eşya gelince yerini verir. */
  private dolgular(): void {
    const kur = [0, 3, 1, 2, 0, 1, 3, 0, 2, 1, 0, 3];
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group(), y = rafYeri(i);
      const r = rastgele(i * 31 + 5), t = kur[i];
      if (i === 0) { this.dolgu.push(g); continue; }
      if (t === 0) {
        const renk = [0xbe4228, 0x2f5d8a, 0xf6b840][i % 3];
        const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 28), mal(renk, 0.45));
        k.position.y = 0.21;
        const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.212, 0.212, 0.05, 28), mal(0xc9ccd0, 0.35, 1));
        kp.position.y = 0.43;
        const et = new THREE.Mesh(new THREE.CylinderGeometry(0.203, 0.203, 0.17, 28, 1, true), mal(0xffe9c9, 0.8));
        et.position.y = 0.2;
        g.add(k, kp, et);
      } else if (t === 1) {
        let x = -0.2;
        for (let b = 0; b < 4; b++) {
          const en = 0.08 + r() * 0.05, bo = 0.46 + r() * 0.16;
          const k = new THREE.Mesh(new RoundedBoxGeometry(en, bo, 0.4, 2, 0.015), mal([0x5a3524, 0xbe4228, 0xc99a5a, 0x2f5d8a][(b + i) % 4], 0.8));
          k.position.set(x + en / 2, bo / 2, 0);
          if (b === 3) { k.rotation.z = 0.2; k.position.x += 0.06; }
          x += en + 0.008;
          g.add(k);
        }
      } else if (t === 2) {
        const s = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.2, 0.26], [0.23, 0.27], [0.23, 0.32], [0.18, 0.32], [0.17, 0.28], [0, 0.28]].map(([a, b]) => new THREE.Vector2(a, b)), 30), mal(0xbe5a34, 0.85));
        g.add(s);
        const yp = mal(0x5f7a3c, 0.7), yg = new THREE.SphereGeometry(1, 12, 8);
        for (let k = 0; k < 30; k++) {
          const a = k * 2.4, h = 0.06 + r() * 0.32, y2 = new THREE.Mesh(yg, yp);
          y2.scale.set(0.075, 0.022, 0.13);
          y2.position.set(Math.cos(a) * (0.08 + r() * 0.18), 0.28 + h, Math.sin(a) * (0.08 + r() * 0.18));
          y2.rotation.set(0.5 + r() * 0.4, -a + 1.57, 0, 'YXZ');
          g.add(y2);
        }
      } else {
        g.position.y = 0;
        this.kavanoz(0, 0, 0, 0.62, i, g);
      }
      const p = g.position;
      p.set(y.x, y.y, y.z);
      g.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
      birlestir(g);
      this.dolgu.push(g);
      this.g.add(g);
    }
  }

  /** Usta Kart süsleri: pano üstünde ampul dizisi, tezgâhın köşesinde uyuyan kedi. */
  private susKur(): void {
    const tel = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(-2.75 + i * 0.6875, i % 2 ? 5.02 : 5.36, DUVAR_Z + 0.42)));
    this.isiklar.add(new THREE.Mesh(new THREE.TubeGeometry(tel, 90, 0.014, 6), mal(0x2b1a13, 0.7)));
    const ag = new THREE.LatheGeometry(new THREE.SplineCurve([[0, -0.15], [0.055, -0.125], [0.075, -0.07], [0.04, 0], [0, 0.005]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(16), 16);
    [0xffc65a, 0xff9a4a, 0xffe2a0].forEach((r) => this.ampul.push(new THREE.MeshStandardMaterial({ color: r, emissive: r, emissiveIntensity: 1.1, roughness: 0.3 })));
    for (let i = 0; i < 15; i++) {
      const p = tel.getPointAt((i + 0.5) / 15), a = new THREE.Mesh(ag, this.ampul[i % 3]);
      a.position.copy(p).add(new THREE.Vector3(0, -0.05, 0));
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 10), mal(0x2b1a13, 0.7));
      d.position.copy(p).add(new THREE.Vector3(0, -0.03, 0));
      this.isiklar.add(a, d);
    }
    birlestir(this.isiklar);
    // Kıvrılmış tekir
    const post = mal(0xd98a45, 0.95), koyu = mal(0xa85f2a, 0.95), ak = mal(0xfff0d6, 0.95), pembe = mal(0xd98a80, 0.7);
    const top = (g: THREE.Group, m: THREE.Material, x: number, y: number, z: number, a: number, b: number, c: number, rz = 0, ry = 0) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), m);
      k.position.set(x, y, z);
      k.scale.set(a, b, c);
      k.rotation.set(0, ry, rz);
      k.castShadow = true;
      g.add(k);
      return k;
    };
    const G = this.kediGovde, B = new THREE.Group();
    top(G, post, 0, 0.17, 0, 0.42, 0.21, 0.32);
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.028, 8, 24, Math.PI * 0.8), koyu);
      s.position.set(-0.2 + i * 0.13, 0.17, 0);
      s.scale.set(1.45 - Math.abs(i - 1.5) * 0.08, 1.05, 1);
      s.rotation.set(0, Math.PI / 2, 0.31);
      G.add(s);
    }
    top(B, post, 0.31, 0.16, 0.19, 0.18, 0.15, 0.165);
    for (const s of [-1, 1]) {
      const k = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), post);
      k.position.set(0.31 + s * 0.1, 0.3, 0.15);
      k.rotation.set(-0.15, 0.78, -s * 0.22);
      B.add(k);
      const g = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0075, 6, 14, Math.PI), mal(0x2b1a13, 0.7));
      g.position.set(0.31 + s * 0.072, 0.17, 0.345);
      g.rotation.z = Math.PI;
      B.add(g);
    }
    top(B, ak, 0.31, 0.12, 0.31, 0.075, 0.05, 0.055);
    top(B, pembe, 0.31, 0.142, 0.363, 0.018, 0.013, 0.012);
    top(B, ak, 0.16, 0.045, 0.33, 0.12, 0.045, 0.055, 0, 0.3);
    const ky = new THREE.CatmullRomCurve3([[-0.36, 0.1, -0.1], [-0.5, 0.07, 0.12], [-0.34, 0.07, 0.34], [-0.05, 0.07, 0.4], [0.05, 0.08, 0.37]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    this.kuyruk = new THREE.Mesh(new THREE.TubeGeometry(ky, 30, 0.055, 12), koyu);
    this.kuyruk.castShadow = true;
    birlestir(G);
    birlestir(B);
    // Minder
    const mn = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.12, 0.85, 4, 0.055), mal(0x2f5d8a, 0.95));
    mn.position.y = 0.05;
    mn.castShadow = mn.receiveShadow = true;
    const ic = new THREE.Group();
    ic.position.y = 0.09;
    ic.add(G, B, this.kuyruk);
    this.kedi.add(mn, ic);
    this.kedi.position.set(-1.62, 0, 1.72);
    this.kedi.rotation.y = 0.3;
    this.g.add(this.isiklar, this.kedi);
    this.susle(null);
  }

  private legenId: MalId | null = null;
  /** Bit pazarından alınan leğen; null: beyaz emaye. */
  legenKur(id: MalId | null): void {
    if (id === this.legenId) return;
    this.legenId = id;
    const m = malBul(id), { legenM: l, agizM: a } = this, desenli = id === 'cizgili' || id === 'puanli', hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
    l.map?.dispose();
    l.map = null;
    if (m && desenli) {
      const [c, x] = tuval(1024, 256);
      x.fillStyle = hex(m.renk); x.fillRect(0, 0, 1024, 256);
      x.fillStyle = hex(m.ikinci);
      if (id === 'cizgili') for (let i = 0; i < 32; i += 2) x.fillRect(i * 32, 0, 32, 150);
      else for (let j = 0; j < 4; j++) for (let i = 0; i < 24; i++) { x.beginPath(); x.ellipse((i + 0.5 * (j % 2) + 0.25) * 42.67, 22 + j * 38, 6.5, 9, 0, 0, 7); x.fill(); }
      l.map = dokuYap(c);
    }
    l.color.setHex(desenli ? 0xffffff : (m?.renk ?? 0xf7efe0));
    l.metalness = a.metalness = id === 'altin' ? 1 : 0;
    a.color.setHex(m?.ikinci ?? 0x2f5d8a);
    l.needsUpdate = true;
  }

  /** null: kart yok, sade dükkân. */
  susle(s: { duvar: number; isik: boolean; kedi: boolean } | null): void {
    this.sivaM.color.setHex(DUVARLAR[s?.duvar ?? 0]);
    this.isiklar.visible = !!s?.isik;
    this.kedi.visible = !!s?.kedi;
  }

  rafDolu(kac: number): void {
    this.dolgu.forEach((d, i) => { d.visible = i >= kac; });
  }

  private kavanoz(x: number, y: number, z: number, s: number, t: number, ebeveyn: THREE.Object3D = this.g): void {
    const g = new THREE.Group(), r = rastgele(t * 7 + 1);
    const c = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.24, 0], [0.27, 0.04], [0.27, 0.46], [0.22, 0.54], [0.22, 0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 32),
      mal(0xdfeee8, 0.08, 0, { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
    const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.1, 32), mal(0xbe4228, 0.4));
    kp.position.y = 0.63;
    const vg = new THREE.CylinderGeometry(0.02, 0.014, 0.15, 6), bg = new THREE.CylinderGeometry(0.045, 0.045, 0.02, 6);
    const pm = mal(0xd9a24a, 0.35, 1), cm = mal(0xb9bcc0, 0.4, 1);
    for (let i = 0; i < 46; i++) {
      const v = new THREE.Group(), m = r() < 0.5 ? pm : cm;
      const b = new THREE.Mesh(vg, m), h = new THREE.Mesh(bg, m);
      h.position.y = 0.08;
      v.add(b, h);
      const a = r() * 6.3, R = Math.sqrt(r()) * 0.19;
      v.position.set(Math.cos(a) * R, 0.06 + (i / 46) * 0.3, Math.sin(a) * R);
      v.rotation.set(r() * 6, r() * 6, r() * 6);
      g.add(v);
    }
    g.add(c, kp);
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    ebeveyn.add(g);
  }

  private yagdanlik(x: number, y: number, z: number): void {
    const g = new THREE.Group(), m = mal(0x2f5d8a, 0.3, 0.2);
    const k = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.32, 0.03], [0.32, 0.3], [0.07, 0.5], [0.05, 0.56], [0, 0.56]].map(([a, b]) => new THREE.Vector2(a, b)), 36), m);
    const u = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.5, 0], [0.02, 0.75, 0], [0.16, 0.98, 0], [0.4, 1.12, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), 24, 0.026, 10), mal(0xe0ac4c, 0.25, 1));
    k.castShadow = u.castShadow = true;
    g.add(k, u);
    g.position.set(x, y, z);
    g.rotation.y = 0.5;
    this.g.add(g);
  }

  yukseklik(x: number, z: number): number {
    const r = Math.hypot(x, z - LEGEN_Z);
    if (r < 1.32) return Math.max(this.suSeviye > 0.005 ? 0.04 + this.suSeviye : 0, 0.04 + (r > 1.05 ? (r - 1.05) * 0.9 : 0));
    if (r < LEGEN_R + 0.03) return LEGEN_H * ((r - 0.95) / (LEGEN_R - 0.95));
    if (Math.abs(x) < 6 && z < 2.45 && z > -1.9) return 0;
    return -9;
  }

  suyuYuzey(x: number, z: number): boolean {
    return this.suSeviye > 0.01 && Math.hypot(x, z - LEGEN_Z) < 1.3;
  }

  /** Leğendeki su: kir aktıkça bulanır, iş ilerledikçe berraklaşır. */
  suAyarla(seviye: number, temiz: number): void {
    this.suHedef = seviye;
    this.suTemiz = temiz;
  }

  zilCal(): void { this.zilT = 0; }

  guncelle(dt: number): void {
    this.z += dt;
    if (this.kedi.visible) {
      const n = Math.sin(this.z * 1.5) * 0.5 + 0.5;
      this.kediGovde.scale.set(1, 1 + n * 0.045, 1 + n * 0.02);
      this.kuyruk.rotation.y = 0.05 * Math.sin(this.z * 0.6) ** 9;
    }
    if (this.isiklar.visible && !this.hareketAz) this.ampul.forEach((a, i) => { a.emissiveIntensity = 0.95 + 0.25 * Math.sin(this.z * 1.1 + i * 2.1); });
    this.suSeviye += (this.suHedef - this.suSeviye) * Math.min(1, dt * 1.6);
    this.su.visible = this.suSeviye > 0.006;
    if (this.su.visible) {
      const s = this.suSeviye;
      this.su.position.y = 0.035 + s + Math.sin(this.z * 3) * 0.003;
      this.su.scale.setScalar(1.06 + s * 1.05);
      this.suM.color.setRGB(0.16 + this.suTemiz * 0.42, 0.09 + this.suTemiz * 0.62, 0.05 + this.suTemiz * 0.66);
      this.suM.opacity = 0.93 - this.suTemiz * 0.52;
    }
    this.zilT += dt;
    const k = Math.exp(-this.zilT * 7);
    this.zil.getObjectByName('dugme')!.position.y = 0.35 - 0.05 * k;
    this.zil.getObjectByName('kubbe')!.rotation.z = Math.sin(this.zilT * 60) * 0.05 * k;
    if (this.hareketAz) return;
    const t = this.toz.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < t.count; i++) {
      const h = this.tozHiz[i];
      let y = t.getY(i) - h * 0.05 * dt;
      if (y < 0) y = 7.5;
      t.setXYZ(i, t.getX(i) + Math.sin(this.z * 0.35 * h + i) * 0.045 * dt, y, t.getZ(i) + Math.cos(this.z * 0.28 * h + i * 2) * 0.04 * dt);
    }
    t.needsUpdate = true;
  }
}
