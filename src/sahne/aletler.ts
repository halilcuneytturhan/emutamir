/** Panoda asılı aletler. Her aletin ucu kendi başlangıç noktasındadır, sapı +Y'ye uzar. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { birlestir, mal } from './birlestir';
import type { Kesim } from '../sim/aletYeri';
import type { AletIslem } from '../sim/islem';
export type { AletIslem };
import { gurultu } from '../sim/rastgele';


const CELIK = mal(0xc9ccd0, 0.28, 1);
const PIRINC = mal(0xe0ac4c, 0.25, 1);
const KIREMIT = mal(0xb23a22, 0.38);
const CEVIZ = mal(0x7a4a2e, 0.5);
const MAVI = mal(0x2f5d8a, 0.35);
const KIL = mal(0xe9d3a4, 0.8);
const BEZ = mal(0xf0b23a, 0.92), BEZ_IP = mal(0xb23a22, 0.38);

function torna(n: [number, number][], m: THREE.Material): THREE.Mesh {
  const e = new THREE.SplineCurve(n.map(([r, y]) => new THREE.Vector2(r, y)));
  const g = new THREE.Mesh(new THREE.LatheGeometry(e.getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 28), m);
  g.castShadow = true;
  return g;
}

function kaziyici(): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.2, 0); s.lineTo(0.2, 0); s.lineTo(0.19, 0.06); s.lineTo(0.085, 0.46); s.lineTo(-0.085, 0.46); s.lineTo(-0.19, 0.06);
  const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), CELIK);
  b.position.z = -0.006;
  const y = torna([[0, 0.4], [0.088, 0.4], [0.09, 0.43], [0.082, 0.56], [0.075, 0.6], [0, 0.6]], PIRINC);
  const k = torna([[0, 0.575], [0.07, 0.58], [0.085, 0.68], [0.115, 0.88], [0.105, 1.1], [0.088, 1.22], [0.108, 1.36], [0.075, 1.44], [0, 1.455]], KIREMIT);
  k.scale.z = y.scale.z = 0.72;
  g.add(b, y, k);
  return g;
}

function kopukFircasi(): THREE.Group {
  const g = new THREE.Group();
  const kil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.011, 0.016, 0.24, 5), KIL, 130);
  const m = new THREE.Matrix4(), e = new THREE.Euler();
  for (let i = 0; i < 130; i++) {
    const a = i * 2.39996, r = Math.sqrt(i / 130) * 0.17;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    m.makeRotationFromEuler(e.set(z * -1.3, 0, x * 1.3));
    m.setPosition(x * 1.12, 0.12, z * 1.12);
    kil.setMatrixAt(i, m);
  }
  kil.castShadow = true;
  const bas = torna([[0, 0.2], [0.2, 0.205], [0.225, 0.25], [0.2, 0.32], [0.1, 0.37], [0.075, 0.45], [0, 0.46]], CEVIZ);
  const sap = torna([[0, 0.42], [0.066, 0.44], [0.055, 0.62], [0.085, 0.95], [0.092, 1.2], [0.06, 1.38], [0, 1.4]], CEVIZ);
  const bant = torna([[0, 0.43], [0.078, 0.43], [0.08, 0.46], [0.076, 0.5], [0, 0.5]], PIRINC);
  const kopuk = new THREE.Group();
  kopuk.name = 'kopuk';
  const km = mal(0xfffaf0, 0.35, 0, { emissive: 0xfff2dd, emissiveIntensity: 0.12 });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 0.06 + 0.15 * Math.sqrt(i / 26), k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035 + ((i * 37) % 10) * 0.004, 2), km);
    k.position.set(Math.cos(a) * r, 0.05 + ((i * 17) % 7) * 0.012, Math.sin(a) * r);
    kopuk.add(k);
  }
  g.add(kil, bas, sap, bant, kopuk);
  return g;
}

function suBasligi(): THREE.Group {
  const g = new THREE.Group();
  const bas = torna([[0, 0.012], [0.15, 0.01], [0.17, 0.035], [0.16, 0.1], [0.085, 0.24], [0.07, 0.34], [0, 0.35]], MAVI);
  const yuz = torna([[0, -0.012], [0.12, -0.01], [0.138, 0.01], [0.138, 0.03], [0, 0.03]], PIRINC);
  const delik = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), mal(0x3a2616, 0.8), 19);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 19; i++) {
    const a = i * 2.39996, r = Math.sqrt(i / 19) * 0.108;
    m.setPosition(Math.cos(a) * r, -0.01, Math.sin(a) * r);
    delik.setMatrixAt(i, m);
  }
  const yol = new THREE.CatmullRomCurve3([[0, 0.3, 0], [0, 0.48, -0.02], [0, 0.72, -0.1], [0, 1.02, -0.12], [0, 1.2, -0.1]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  const sap = new THREE.Mesh(new THREE.TubeGeometry(yol, 30, 0.072, 16), MAVI);
  sap.castShadow = true;
  const son = torna([[0, 1.15], [0.088, 1.16], [0.092, 1.2], [0.085, 1.3], [0.05, 1.34], [0, 1.345]], PIRINC);
  son.position.z = -0.1;
  const tetik = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.26, 0.04, 3, 0.018), PIRINC);
  tetik.position.set(0, 0.62, 0.06);
  tetik.rotation.x = -0.28;
  g.add(bas, yuz, delik, sap, son, tetik);
  return g;
}

function bez(): THREE.Group {
  const g = new THREE.Group();
  // Tülbent gibi toplanmış cila bezi: altı yassı, üstü büzgülü.
  const k = new THREE.SphereGeometry(1, 72, 48), p = k.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), h = (y + 1) / 2;
    const bog = 1 - 0.8 * Math.max(0, (h - 0.35) / 0.65) ** 0.75;
    const bz = 1 + 0.085 * Math.sin(a * 11 + gurultu(x * 2, y * 2, z * 2) * 5) * h;
    const r = 0.25 * bog * bz;
    const yy = h < 0.22 ? h * 0.12 : 0.026 + (h - 0.22) * 0.42;
    p.setXYZ(i, x * r, yy, z * r);
  }
  k.computeVertexNormals();
  const govde = new THREE.Mesh(k, BEZ);
  const e = new THREE.ConeGeometry(0.17, 0.3, 60, 10, true), q = e.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), t = 0.5 - y / 0.3;
    const r = (0.045 + t * 0.13) * (1 + 0.22 * Math.sin(a * 7) * t);
    q.setXYZ(i, Math.cos(a) * r, 0.34 + t * (0.24 + 0.05 * Math.sin(a * 5 + 1)), Math.sin(a) * r);
  }
  e.computeVertexNormals();
  const etek = new THREE.Mesh(e, BEZ.clone());
  (etek.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const ip = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.019, 10, 24), BEZ_IP);
  ip.rotation.x = Math.PI / 2;
  ip.position.y = 0.345;
  // Askı ilmeği
  const ilmek = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.013, 8, 30), KIREMIT);
  ilmek.scale.set(0.5, 1.5, 1);
  ilmek.position.y = 0.64;
  ilmek.name = 'ilmek';
  for (const x of [govde, etek, ip]) x.castShadow = true;
  g.add(govde, etek, ip, ilmek);
  return g;
}

function tornavida(): THREE.Group {
  const g = new THREE.Group();
  const uc = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.12, 0.024, 2, 0.008), CELIK);
  uc.position.y = 0.05;
  const mil = torna([[0, 0.08], [0.034, 0.085], [0.036, 0.3], [0.036, 0.7], [0, 0.71]], CELIK);
  const bilezik = torna([[0, 0.66], [0.07, 0.665], [0.075, 0.7], [0.07, 0.75], [0, 0.755]], PIRINC);
  const sap = torna([[0, 0.72], [0.075, 0.73], [0.12, 0.84], [0.125, 1.05], [0.1, 1.2], [0.12, 1.29], [0.07, 1.36], [0, 1.365]], KIREMIT);
  uc.castShadow = true;
  g.add(uc, mil, bilezik, sap);
  for (let i = 0; i < 8; i++) {
    const o = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.36, 0.022, 2, 0.009), mal(0x8e2a18, 0.4)), a = (i / 8) * 6.283;
    o.position.set(Math.cos(a) * 0.119, 0.98, Math.sin(a) * 0.119);
    o.rotation.y = -a;
    g.add(o);
  }
  return g;
}

function boyaFircasi(): THREE.Group {
  const g = new THREE.Group(), N = 150;
  const kil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.007, 0.34, 5), KIL, N);
  const m = new THREE.Matrix4(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) {
    const x = ((i % 25) / 24 - 0.5) * 0.3, z = (Math.floor(i / 25) / 5 - 0.5) * 0.085;
    m.makeRotationFromEuler(e.set(z * 1.1, 0, -x * 0.35));
    m.setPosition(x * 0.94, 0.19 - Math.abs(x) * 0.09 + ((i * 7) % 5) * 0.004, z);
    kil.setMatrixAt(i, m);
  }
  kil.castShadow = true;
  const bilezik = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.17, 0.14, 3, 0.03), PIRINC);
  bilezik.position.y = 0.41;
  const sap = torna([[0, 0.46], [0.15, 0.48], [0.16, 0.56], [0.075, 0.72], [0.07, 0.9], [0.1, 1.12], [0.075, 1.3], [0, 1.34]], CEVIZ);
  sap.scale.z = 0.5;
  bilezik.castShadow = true;
  // Boyaya batmış uç; rengi eşyadan gelir.
  const uc = new THREE.Mesh(new RoundedBoxGeometry(0.29, 0.15, 0.1, 4, 0.045), new THREE.MeshStandardMaterial({ roughness: 0.16 }));
  uc.position.y = 0.075;
  uc.name = 'uc';
  g.add(kil, bilezik, sap, uc);
  return g;
}

/** Tahta tokmak: vuran yüzün ortası başlangıç noktasında, baş +X'e, sap +Y'ye uzar. */
function tokmak(): THREE.Group {
  const g = new THREE.Group();
  const bas = torna([[0, 0], [0.13, 0.002], [0.155, 0.03], [0.165, 0.12], [0.165, 0.3], [0.155, 0.39], [0.13, 0.418], [0, 0.42]], CEVIZ);
  bas.rotation.z = -Math.PI / 2;
  g.add(bas);
  for (const x of [0.06, 0.36]) {
    const b = torna([[0, -0.025], [0.17, -0.025], [0.176, 0], [0.17, 0.025], [0, 0.025]], PIRINC);
    b.rotation.z = -Math.PI / 2;
    b.position.x = x;
    g.add(b);
  }
  const sap = torna([[0, -0.19], [0.05, -0.185], [0.052, 0.2], [0.046, 0.6], [0.07, 0.95], [0.078, 1.12], [0.05, 1.2], [0, 1.205]], KIREMIT);
  sap.position.x = 0.21;
  g.add(sap);
  return g;
}

const YAP: Record<AletIslem, () => THREE.Group> = { kazima: kaziyici, kopuk: kopukFircasi, yikama: suBasligi, vida: tornavida, cekic: tokmak, boya: boyaFircasi, parlatma: bez };
const BOY: Record<AletIslem, number> = { kazima: 1.36, kopuk: 1.32, yikama: 1.26, vida: 1.28, cekic: 1.2, boya: 1.26, parlatma: 0.92 };
/** Uç ile temas noktası arası: su uzaktan gelir. */
export const UZAK: Record<AletIslem, number> = { kazima: 0, kopuk: 0.03, yikama: 0.78, vida: 0, cekic: 0, boya: -0.02, parlatma: 0.0 };
/** Çarpma için kaba biçimleri; yüzeye bilerek değen uç dışarıda kalır. */
export const KESIM: Record<AletIslem, Kesim> = {
  kazima: [[0.45, 0.06], [0.88, 0.1], [1.42, 0.1]], kopuk: [[0.27, 0.18], [0.36, 0.09], [0.6, 0.06], [1.38, 0.09]],
  yikama: [[0, 0.15], [0.1, 0.16], [0.34, 0.07], [0.5, 0.09], [1.32, 0.1]], vida: [[0.7, 0.08], [1.34, 0.12]], cekic: [],
  boya: [[0.36, 0.13], [0.55, 0.13], [0.72, 0.075], [1.32, 0.09]], parlatma: [[0.12, 0.2], [0.2, 0.15], [0.3, 0.08], [0.35, 0.06], [0.6, 0.21]],
};
/** Panoda yedisi yan yana sığsın diye biraz küçük durur. */
const YUVA_BOY = 0.29;
const PANO_BOY = 0.84;
const ALTIN = mal(0xf0b94a, 0.16, 1), ALTIN_SAP = mal(0x86261a, 0.3);

export class Alet {
  readonly g = new THREE.Group();
  /** Ucunun çevresinde dönen iç gövde (tornavida). */
  readonly ic: THREE.Group;
  readonly hedef: THREE.Mesh;
  readonly asili = new THREE.Vector3();
  private readonly kanca: THREE.Mesh;
  /** Asılı boy. Yakın bakışta pano daralır, aletler de onunla küçülür. */
  private asiliBoy = PANO_BOY;
  private dikkat = 0;
  private salla = 0;
  private boy = PANO_BOY;
  /** Eşyaya değerken hep onun önünde çizilir: dokunulan yer görünen yüzdür, araya giren kenar aleti kesmesin. */
  onde = false;
  private readonly yerQ = new THREE.Quaternion();
  private readonly yer = new THREE.Vector3();

  constructor(readonly islem: AletIslem, x: number, y: number, z: number, ebeveyn: THREE.Object3D) {
    this.ic = YAP[islem]();
    const ayri = ['kopuk', 'ilmek', 'uc'].map((a) => this.ic.getObjectByName(a)).filter((a) => a !== undefined);
    for (const a of ayri) if (a instanceof THREE.Group) birlestir(a);
    birlestir(this.ic, ayri);
    this.g.add(this.ic);
    this.ic.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      // Derinliğin en ön dilimi yalnız eldeki alete ayrılır; kendi parçaları birbirini doğru örter.
      o.onBeforeRender = (r) => { if (this.onde) r.getContext().depthRange(0, 0.1); };
      o.onAfterRender = (r) => { if (this.onde) r.getContext().depthRange(0, 1); };
    });
    this.asili.z = z + 0.14;
    const kanca = (this.kanca = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 20, Math.PI * 1.25), CELIK));
    kanca.position.z = z + 0.1;
    kanca.rotation.set(0, Math.PI / 2, 0);
    // Parmak için geniş görünmez hedef.
    this.hedef = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.6, 0.4), new THREE.MeshBasicMaterial({ visible: false }));
    this.hedef.position.z = z + 0.2;
    this.as(x, y, 1);
    this.g.position.copy(this.asili);
    this.g.scale.setScalar(PANO_BOY);
    ebeveyn.add(this.g, kanca, this.hedef);
    this.kopuklu(false);
  }

  /** Usta takımı: metal yerleri pirinç, sapları kiremit. Pazardan alınan sap rengi ikisinin de üstüne geçer. */
  giy(v: boolean, sap: number | null): void {
    const boyali = sap === null ? null : mal(sap, 0.35);
    this.ic.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const m = (o.userData.asil ??= o.material) as THREE.Material;
      const sapMi = m === CEVIZ || m === MAVI || m === KIREMIT;
      o.material = sapMi && boyali ? boyali : !v ? m : m === CELIK ? ALTIN : sapMi ? ALTIN_SAP : m;
    });
  }

  boyaRengi(c: THREE.Color): void {
    const u = this.ic.getObjectByName('uc');
    if (u instanceof THREE.Mesh) (u.material as THREE.MeshStandardMaterial).color.copy(c);
  }

  kopuklu(v: boolean): void {
    const k = this.g.getObjectByName('kopuk');
    if (k) k.visible = v;
    const i = this.g.getObjectByName('ilmek');
    if (i) i.visible = !v;
    const u = this.g.getObjectByName('uc');
    if (u) u.visible = v;
  }

  /** Panodaki yeri: çengelin noktası ve boy çarpanı. */
  as(x: number, y: number, olcek: number): void {
    const b = (this.asiliBoy = PANO_BOY * olcek);
    this.asili.set(x - (this.islem === 'cekic' ? 0.21 * b : 0), y - BOY[this.islem] * b, this.asili.z);
    this.kanca.position.set(x, y + 0.02 * olcek, this.kanca.position.z);
    this.hedef.position.set(x, y - 0.58 * olcek, this.hedef.position.z);
    this.kanca.scale.setScalar(olcek);
    this.hedef.scale.setScalar(olcek);
  }

  uyar(): void { this.salla = 1; }

  /** Panodayken: sıradaki alet hafif hafif sallanır. */
  panoda(dt: number, z: number, sirada: boolean): void {
    this.dikkat += ((sirada ? 1 : 0) - this.dikkat) * Math.min(1, dt * 5);
    this.salla = Math.max(0, this.salla - dt * 1.8);
    const a = Math.sin(z * 5) * 0.085 * this.dikkat + Math.sin(z * 26) * 0.12 * this.salla;
    this.yerQ.setFromEuler(new THREE.Euler(0, 0, a));
    // Kancadan asılı salınım: dönme merkezi üst uçta.
    const b = BOY[this.islem] * this.asiliBoy;
    this.boy += (this.asiliBoy - this.boy) * Math.min(1, dt * 8);
    this.g.scale.setScalar(this.boy);
    this.yer.set(this.asili.x + Math.sin(a) * b, this.asili.y + (1 - Math.cos(a)) * b, this.asili.z + 0.1 * this.dikkat);
    this.git(this.yer, this.yerQ, dt, 9);
  }

  tut(yer: THREE.Vector3, yon: THREE.Vector3, goz: THREE.Vector3, dt: number, hizli: boolean): void {
    const y = yon.clone().normalize();
    const z = goz.clone().addScaledVector(y, -goz.dot(y)).normalize();
    const x = y.clone().cross(z);
    this.yerQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    this.yer.copy(yer).addScaledVector(y, UZAK[this.islem]);
    this.boy += (1 - this.boy) * Math.min(1, dt * 8);
    this.g.scale.setScalar(this.boy);
    this.git(this.yer, this.yerQ, dt, hizli ? 38 : 9);
  }

  /** Tokmak: vuran yüz `yer`de, yüzeyin normaline dik; sap sağ alta uzanır. */
  vur(yer: THREE.Vector3, n: THREE.Vector3, dt: number): void {
    const y = new THREE.Vector3(0.75, -0.6, 0.35).addScaledVector(n, 0.25);
    y.addScaledVector(n, -y.dot(n)).normalize();
    this.yerQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, y, n.clone().cross(y)));
    this.boy += (1 - this.boy) * Math.min(1, dt * 12);
    this.g.scale.setScalar(this.boy);
    this.git(yer, this.yerQ, dt, 60);
  }

  /** Yuvada: aletin ortası verilen noktaya gelir, bütünü görünür. */
  yuvada(yer: THREE.Vector3, yon: THREE.Vector3, bakis: THREE.Vector3, dt: number): void {
    const y = yon.clone().normalize(), z = bakis.clone().negate();
    z.addScaledVector(y, -z.dot(y)).normalize();
    this.yerQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
    this.boy += (YUVA_BOY - this.boy) * Math.min(1, dt * 8);
    this.g.scale.setScalar(this.boy);
    this.kutu ??= new THREE.Box3().setFromObject(this.ic, true).applyMatrix4(this.g.matrixWorld.clone().invert()).getCenter(new THREE.Vector3());
    this.yer.copy(yer).sub(this.v.copy(this.kutu).multiplyScalar(this.boy).applyQuaternion(this.yerQ));
    this.git(this.yer, this.yerQ, dt, 12);
  }
  private kutu: THREE.Vector3 | null = null;
  private readonly v = new THREE.Vector3();

  private git(p: THREE.Vector3, q: THREE.Quaternion, dt: number, k: number): void {
    const f = 1 - Math.exp(-k * dt);
    this.g.position.lerp(p, f);
    this.g.quaternion.slerp(q, Math.min(1, f * 0.8));
  }
}
