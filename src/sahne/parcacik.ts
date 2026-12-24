/** Tek ağ, çok kopya: pul, damla, köpük parçası ve parıltı havuzları. */
import * as THREE from 'three';

export interface Zemin { yukseklik(x: number, z: number): number }

interface Secenek {
  geo: THREE.BufferGeometry;
  malzeme: THREE.Material;
  adet: number;
  yercekimi: number;
  /** Yere inince kalsın mı, yok mu olsun. */
  kal: boolean;
  zemin?: Zemin;
  inince?: (x: number, y: number, z: number, hiz: number) => void;
  /** Hız yönünde uzasın (su çizgisi). */
  uza?: number;
  surtunme?: number;
}

const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), b = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);

export class Havuz {
  readonly ag: THREE.InstancedMesh;
  private readonly p: Float32Array;
  private readonly h: Float32Array;
  private readonly a: Float32Array;
  private readonly w: Float32Array;
  private readonly boy: Float32Array;
  private readonly omur: Float32Array;
  private readonly ilk: Float32Array;
  private readonly durgun: Uint8Array;
  private sira = 0;
  private supur = 0;

  constructor(private readonly s: Secenek) {
    const n = s.adet;
    this.ag = new THREE.InstancedMesh(s.geo, s.malzeme, n);
    this.ag.frustumCulled = false;
    this.p = new Float32Array(n * 3);
    this.h = new Float32Array(n * 3);
    this.a = new Float32Array(n * 3);
    this.w = new Float32Array(n * 3);
    this.boy = new Float32Array(n);
    this.omur = new Float32Array(n);
    this.ilk = new Float32Array(n);
    this.durgun = new Uint8Array(n);
    const beyaz = new THREE.Color(1, 1, 1);
    for (let i = 0; i < n; i++) {
      this.ag.setMatrixAt(i, m.makeScale(0, 0, 0));
      this.ag.setColorAt(i, beyaz);
    }
  }

  at(yer: THREE.Vector3, hiz: THREE.Vector3, boy: number, omur: number, renk?: THREE.Color): void {
    const i = this.sira;
    this.sira = (i + 1) % this.s.adet;
    yer.toArray(this.p, i * 3);
    hiz.toArray(this.h, i * 3);
    for (let k = 0; k < 3; k++) {
      this.a[i * 3 + k] = Math.random() * 6.3;
      this.w[i * 3 + k] = (Math.random() - 0.5) * 22;
    }
    this.boy[i] = boy;
    this.omur[i] = this.ilk[i] = omur;
    this.durgun[i] = 0;
    if (renk) {
      this.ag.setColorAt(i, renk);
      this.ag.instanceColor!.needsUpdate = true;
    }
  }

  /** Yerde birikenleri yavaşça yok eder. */
  temizle(): void { this.supur = 0.6; }

  guncelle(dt: number): void {
    const { yercekimi, kal, zemin, inince, uza, surtunme = 0 } = this.s;
    const supur = this.supur > 0;
    this.supur = Math.max(0, this.supur - dt);
    let canli = false;
    for (let i = 0; i < this.s.adet; i++) {
      if (this.omur[i] <= 0) continue;
      canli = true;
      const j = i * 3, P = this.p, H = this.h;
      if (this.durgun[i]) {
        if (!supur) continue;
        this.boy[i] *= Math.exp(-9 * dt);
        if (this.supur === 0) this.omur[i] = 0;
      } else {
        this.omur[i] -= dt;
        H[j + 1] -= yercekimi * dt;
        const f = Math.exp(-surtunme * dt);
        for (let k = 0; k < 3; k++) {
          H[j + k] *= f;
          P[j + k] += H[j + k] * dt;
          this.a[j + k] += this.w[j + k] * dt;
        }
        if (zemin && H[j + 1] < 0) {
          const y = zemin.yukseklik(P[j], P[j + 2]);
          if (P[j + 1] <= y && P[j + 1] > y - 0.5) {
            inince?.(P[j], y, P[j + 2], -H[j + 1]);
            P[j + 1] = y + 0.008;
            if (kal && H[j + 1] < -1.6) {
              H[j + 1] *= -0.28; H[j] *= 0.5; H[j + 2] *= 0.5;
            } else if (kal) {
              this.durgun[i] = 1;
              this.omur[i] = 1e9;
              this.a[j] = (Math.random() - 0.5) * 0.4;
              this.a[j + 2] = (Math.random() - 0.5) * 0.4;
            } else this.omur[i] = 0;
          }
        }
      }
      const o = this.omur[i];
      const g = o <= 0 ? 0 : kal ? Math.min(1, o * 4) : Math.min(1, (o / this.ilk[i]) * 2.5);
      const s = this.boy[i] * g;
      v.set(P[j], P[j + 1], P[j + 2]);
      if (uza) {
        b.set(H[j], H[j + 1], H[j + 2]);
        const l = b.length();
        q.setFromUnitVectors(Y, b.divideScalar(l || 1));
        m.compose(v, q, b.set(s, s * (1 + l * uza), s));
      } else {
        q.setFromEuler(e.set(this.a[j], this.a[j + 1], this.a[j + 2]));
        m.compose(v, q, b.set(s, s, s));
      }
      this.ag.setMatrixAt(i, m);
    }
    this.ag.visible = canli;
    if (canli) this.ag.instanceMatrix.needsUpdate = true;
  }
}

/** Kameraya dönük, kısa ömürlü parıltı ve toz bulutları. */
export class Isilti {
  readonly grup = new THREE.Group();
  private readonly l: { s: THREE.Sprite; t: number; o: number; boy: number; h: THREE.Vector3; ek: number }[] = [];
  private sira = 0;

  constructor(doku: THREE.Texture, adet: number, private readonly tur: 'parilti' | 'toz') {
    for (let i = 0; i < adet; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: doku, transparent: true, depthWrite: false, depthTest: tur === 'toz',
        blending: tur === 'parilti' ? THREE.AdditiveBlending : THREE.NormalBlending,
      }));
      s.visible = false;
      this.grup.add(s);
      this.l.push({ s, t: 0, o: 1, boy: 1, h: new THREE.Vector3(), ek: 0 });
    }
  }

  at(yer: THREE.Vector3, boy: number, omur: number, hiz?: THREE.Vector3, renk?: THREE.ColorRepresentation): void {
    const p = this.l[this.sira];
    this.sira = (this.sira + 1) % this.l.length;
    p.s.position.copy(yer);
    p.t = p.o = omur;
    p.boy = boy;
    p.ek = Math.random() * 0.6;
    if (hiz) p.h.copy(hiz); else p.h.set(0, 0, 0);
    if (renk !== undefined) p.s.material.color.set(renk);
    p.s.visible = true;
  }

  guncelle(dt: number): void {
    for (const p of this.l) {
      if (p.t <= 0) continue;
      p.t -= dt;
      if (p.t <= 0) { p.s.visible = false; continue; }
      const k = 1 - p.t / p.o;
      p.s.position.addScaledVector(p.h, dt);
      if (this.tur === 'parilti') {
        const b = p.boy * Math.sin(k * Math.PI);
        p.s.scale.set(b, b, b);
        p.s.material.rotation = p.ek + k * 0.7;
        p.s.material.opacity = 1;
      } else {
        const b = p.boy * (0.4 + k * 1.4);
        p.s.scale.set(b, b, b);
        p.s.material.opacity = 0.34 * (1 - k) ** 1.5;
      }
    }
  }
}
