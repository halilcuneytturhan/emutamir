/** Topağın kabuğu: çatlar, parça parça kopar, düşer. */
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Esya } from '../esya/esya';
import { kabukKur, type KabukParca } from '../sim/kabuk';
import type { V3 } from '../sim/yuzey';

/** Çamurun tonu topaktan topağa biraz değişir. */
const CAMUR = [0x8a6243, 0x7a5a45, 0x94704a, 0x6f5140];

/** Kabuğun saracağı noktalar: eşyanın bütün yüzeyi, takılacak parça dahil. Atlas kurmadan, doğrudan biçimden. */
function noktalar(e: Esya): { yer: Float32Array; n: number } {
  const l: number[] = [], p: V3 = [0, 0, 0];
  for (const y of [...e.yamalar, ...e.camlar.map((c) => c.yama)]) for (let i = 0; i < 18; i++) for (let j = 0; j <= 14; j++) { y.fn(i / 18, j / 14, p, true); if (p.every(Number.isFinite)) l.push(...p); }
  return { yer: new Float32Array(l), n: l.length / 3 };
}

export function camurMalzemesi(ince: THREE.Texture, tohum: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: CAMUR[tohum % CAMUR.length], roughness: 0.96, vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.ince = { value: ince };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D ince; varying vec3 vP, vN;
vec3 uc(float k) { vec3 w = abs(vN); w /= w.x + w.y + w.z; return texture2D(ince, vP.yz * k).rgb * w.x + texture2D(ince, vP.xz * k).rgb * w.y + texture2D(ince, vP.xy * k).rgb * w.z; }
float camurY;`)
      .replace('#include <map_fragment>', `
vec3 k1 = uc(.55), k2 = uc(1.9);
camurY = k1.r * .6 + k2.g * .4;
diffuseColor.rgb *= .58 + .85 * camurY;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .36, .27), smoothstep(.62, .8, k2.r) * .5);`)
      .replace('#include <normal_fragment_maps>', `
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
  float d = dot(sx, r1); normal = normalize(abs(d) * normal - sign(d) * .05 * (dFdx(camurY) * r1 + dFdy(camurY) * r2)); }`);
  };
  return m;
}

function geo(p: KabukParca, m: V3): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(), y = p.yer.slice();
  for (let i = 0; i < y.length; i += 3) { y[i] -= m[0]; y[i + 1] -= m[1]; y[i + 2] -= m[2]; }
  const c = new Float32Array(y.length);
  for (let i = 0; i < p.ton.length; i++) c.fill(p.ton[i], i * 3, i * 3 + 3);
  g.setAttribute('position', new THREE.BufferAttribute(y, 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return toCreasedNormals(g, 0.9);
}

/** Pazar tezgâhında duran bütün topak; eşya merkezinin çevresinde. */
export function topakAg(e: Esya, tohum: number, ince: THREE.Texture): THREE.Group {
  const g = new THREE.Group(), m = camurMalzemesi(ince, tohum);
  for (const p of kabukKur(noktalar(e), e.merkez, tohum)) { const a = new THREE.Mesh(geo(p, e.merkez), m); a.castShadow = a.receiveShadow = true; g.add(a); }
  return g;
}

export class Kabuk {
  readonly grup: THREE.Group;
  readonly parcalar: KabukParca[];
  private readonly ag: THREE.Mesh[];
  private readonly ucan: { a: THREE.Mesh; h: THREE.Vector3; d: THREE.Vector3; t: number }[] = [];
  private readonly mal: THREE.MeshStandardMaterial;

  constructor(e: Esya, tohum: number, ince: THREE.Texture, private readonly sahne: THREE.Object3D) {
    this.parcalar = kabukKur(noktalar(e), e.merkez, tohum);
    this.mal = camurMalzemesi(ince, tohum);
    this.grup = new THREE.Group();
    this.ag = this.parcalar.map((p, i) => {
      const a = new THREE.Mesh(geo(p, e.merkez), this.mal);
      a.castShadow = a.receiveShadow = true;
      a.userData.kabuk = i;
      this.grup.add(a);
      return a;
    });
  }
  get duran(): THREE.Mesh[] { return this.ag.filter((a) => a.parent === this.grup); }

  /** Vuruldukça parça yerinden oynar; 1 olan kopuktur. */
  goster(pay: number[]): void {
    pay.forEach((p, i) => {
      const a = this.ag[i], n = this.parcalar[i].n;
      if (a.parent !== this.grup) return;
      if (p >= 1) { a.removeFromParent(); return; }
      a.position.set(n[0], n[1], n[2]).multiplyScalar(p * 0.05);
      a.rotation.set(p * 0.03 * Math.sin(i * 3), p * 0.03 * Math.sin(i * 5), p * 0.03 * Math.sin(i * 7));
    });
  }
  /** Parça kopup düşer. */
  kopar(i: number, yon: THREE.Vector3): void {
    const a = this.ag[i];
    if (a.parent !== this.grup) return;
    this.sahne.attach(a);
    // Kendi ortası çevresinde dönsün.
    const o = new THREE.Box3().setFromObject(a).getCenter(new THREE.Vector3()), y = a.worldToLocal(o.clone());
    a.geometry.translate(-y.x, -y.y, -y.z);
    a.position.copy(o);
    const r = () => Math.random() - 0.5;
    this.ucan.push({ a, h: yon.clone().multiplyScalar(1.7 + Math.random()).add(new THREE.Vector3(r(), 1.3 + Math.random(), 0.4 + r() * 0.6)), d: new THREE.Vector3(r() * 9, r() * 9, r() * 9), t: 0 });
  }
  guncelle(dt: number): void {
    for (const u of this.ucan) {
      u.t += dt;
      u.h.y -= 9.5 * dt;
      u.a.position.addScaledVector(u.h, dt);
      // Leğende bir kez seker, sonra ufalanır.
      if (u.a.position.y < 0.3 && u.h.y < 0) { u.a.position.y = 0.3; u.h.multiplyScalar(0.35); u.h.y *= -0.8; u.d.multiplyScalar(0.4); }
      u.a.rotation.x += u.d.x * dt; u.a.rotation.y += u.d.y * dt; u.a.rotation.z += u.d.z * dt;
      if (u.t > 0.7) u.a.scale.multiplyScalar(Math.exp(-7 * dt));
      if (u.t > 1.4) { u.a.removeFromParent(); u.a.geometry.dispose(); }
    }
    while (this.ucan.length && this.ucan[0].t > 1.4) this.ucan.shift();
  }
  get ucuyor(): boolean { return this.ucan.length > 0; }
  yokEt(): void {
    this.grup.removeFromParent();
    for (const u of this.ucan) u.a.removeFromParent();
    for (const a of this.ag) a.geometry.dispose();
    this.mal.dispose();
  }
}
