/** Bir eşyanın ağı, kir gölgelendiricisi ve köpüğü. */
import * as THREE from 'three';
import type { Esya } from '../esya/esya';
import { Kir } from '../sim/kir';
import { rastgele } from '../sim/rastgele';
import { yamaNormali, type V3, type Yuzey } from '../sim/yuzey';

/** Eşyanın tek geometrisi. `oran` parça sayısını ölçekler, `kaba` ince ayrıntıyı atlar. */
export function esyaGeometrisi(esya: Esya, y: Yuzey | null, oran: number, kaba: boolean): THREE.BufferGeometry {
  const yer: number[] = [], yon: number[] = [], uv: number[] = [], renk: number[] = [], oz: number[] = [], ix: number[] = [];
  const p: V3 = [0, 0, 0], n: V3 = [0, 0, 0];
  esya.yamalar.forEach((ym, yi) => {
    const U = Math.max(8, Math.round(ym.segU * oran)), V = Math.max(5, Math.round(ym.segV * oran));
    const b = yer.length / 3;
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const u = i / U, v = j / V;
      ym.fn(ym.sarU && i === U ? 0 : u, v, p, kaba);
      yamaNormali(ym, u, v, n, kaba);
      yer.push(p[0] - esya.merkez[0], p[1] - esya.merkez[1], p[2] - esya.merkez[2]);
      yon.push(...n);
      if (y) uv.push(...y.uv(yi, u, v));
      renk.push(...ym.malzeme.renk);
      oz.push(ym.malzeme.metal, ym.malzeme.parlak, ym.malzeme.donuk);
    }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
      const a = b + j * (U + 1) + i, c = a + U + 1;
      if (ym.ters) ix.push(a, c, a + 1, a + 1, c, c + 1);
      else ix.push(a, a + 1, c, a + 1, c + 1, c);
    }
  });
  const g = new THREE.BufferGeometry();
  const ek = (ad: string, d: number[], k: number) => g.setAttribute(ad, new THREE.Float32BufferAttribute(d, k));
  ek('position', yer, 3); ek('normal', yon, 3); if (y) ek('uv', uv, 2); ek('temiz', renk, 3); ek('oz', oz, 3);
  g.setIndex(ix);
  return g;
}

export interface Degerler {
  maske: { value: THREE.Texture };
  desen: { value: THREE.Texture };
  ince: { value: THREE.Texture };
  /** Ekranda (piksel) önce/sonra sınırı; -1 kapalı. */
  bolme: { value: number };
  ipucu: { value: THREE.Vector4 };
  islak: { value: number };
  zaman: { value: number };
}

const ORTAK = /* glsl */ `
uniform sampler2D maske, desen, ince;
uniform float bolme, islak, zaman;
uniform vec4 ipucu;
varying vec2 vKir;
varying vec3 vTemiz, vOz;
`;

function esyaMalzemesi(d: Degerler): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, envMapIntensity: 1.15 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 temiz, oz;
varying vec2 vKir;
varying vec3 vTemiz, vOz;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKir = uv; vTemiz = temiz; vOz = oz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>${ORTAK}
float pasOrt(float r, float g) { return smoothstep(.22, .42, r + (g - .5) * .22); }
// Pas kabuğunun yüksekliği; kabartma bundan türetilir.
float kabuk(vec2 k, vec2 ek, float oncesi) {
  vec4 d = texture2D(desen, k + ek);
  float r = max(texture2D(maske, k + ek).r, oncesi);
  float g = texture2D(ince, (k + ek) * 5.).r;
  float ort = pasOrt(r, g);
  float zayif = 1. - smoothstep(.6, 1., r);
  return ort * (.55 + d.g * .55 + d.r * .3 + g * .22 + smoothstep(0., .5, d.b) * (.16 + .5 * zayif));
}`)
      .replace('#include <map_fragment>', `
vec4 mk = texture2D(maske, vKir);
float oncesi = step(gl_FragCoord.x, bolme);
mk = mix(mk, vec4(1., 0., 1., 0.), oncesi);
vec4 ds = texture2D(desen, vKir);
vec3 nc = texture2D(ince, vKir * 5.).rgb;
vec3 nc2 = texture2D(ince, vKir * 2.3 + .37).rgb;
float pas = pasOrt(mk.r, nc.r);
float zayif = (1. - smoothstep(.6, 1., mk.r)) * pas;
// Kabuk: koyu kahve taban, turuncu pas, çukurlarda bakır yeşili.
vec3 pasRenk = mix(vec3(.052, .022, .012), vec3(.27, .095, .032), smoothstep(.2, .8, ds.r * .55 + nc.r * .45));
pasRenk = mix(pasRenk, vec3(.40, .17, .055), smoothstep(.62, .9, ds.g) * .7);
float yesil = smoothstep(.5, .72, ds.a + (nc.r - .5) * .34);
pasRenk = mix(pasRenk, mix(vec3(.055, .20, .155), vec3(.23, .47, .37), nc.g * .5 + ds.g * .6), yesil * .92);
float catlak = 1. - smoothstep(.0, .3, ds.b);
pasRenk *= 1. - catlak * (.32 + .5 * zayif);
pasRenk = mix(pasRenk, pasRenk * 1.5 + vec3(.05, .035, .025), zayif * .75);
// Leke: pasın altından çıkan isli film. Köpük bunu söker.
float lekeDesen = .5 + .5 * smoothstep(.25, .75, ds.a * .6 + ds.g * .4);
float leke = smoothstep(.12, .8, mk.b + (ds.g - .5) * .35 * step(.02, mk.b)) * lekeDesen;
// Donuk metal yıkanınca, parlak metal bezle ortaya çıkar.
float par = smoothstep(.05, .92, mk.a + (nc2.r - .5) * .16 * step(.01, mk.a) * (1. - mk.a));
vec3 donukRenk = mix(vTemiz, vec3(dot(vTemiz, vec3(.35, .5, .15))), .22) * (.5 + .16 * ds.r);
vec3 metalRenk = mix(donukRenk, vTemiz, par);
vec3 lekeRenk = mix(vec3(.030, .020, .015), vTemiz * .16, .45 + .3 * nc.r);
vec3 taban = mix(metalRenk, lekeRenk, leke * .93);
float iz = nc.b * (1. - par * .75);
float puruz = mix(mix(vOz.z + (ds.r - .5) * .16, vOz.y, par) + iz * .12, .74, leke);
float metalik = mix(vOz.x, vOz.x * .45, leke);
puruz = mix(puruz, puruz * .42, islak * (1. - par) * (1. - oncesi));
taban = mix(taban, pasRenk, pas);
puruz = mix(puruz, .93 - yesil * .08, pas);
metalik *= 1. - pas;
// Kabuğun metale düşen gölgesi: kalınlık hissi.
float komsu = max(max(texture2D(maske, vKir + vec2(.004, 0.)).r, texture2D(maske, vKir - vec2(.004, 0.)).r),
  max(texture2D(maske, vKir + vec2(0., .004)).r, texture2D(maske, vKir - vec2(0., .004)).r));
taban *= 1. - .5 * (1. - pas) * smoothstep(.3, .7, komsu) * (1. - oncesi);
// İnce köpük filmi (kabaran kısmı ayrı ağ çizer).
float film = smoothstep(.04, .5, mk.g + (nc.r - .5) * .3 * step(.01, mk.g));
taban = mix(taban, vec3(.86, .83, .78), film * .85);
puruz = mix(puruz, .5, film); metalik *= 1. - film;
diffuseColor.rgb = taban;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(puruz, .04, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalik;')
      .replace('#include <normal_fragment_maps>', `
{
  vec2 ex = dFdx(vKir), ey = dFdy(vKir);
  float h0 = kabuk(vKir, vec2(0.), oncesi);
  vec2 dh = vec2(kabuk(vKir, ex, oncesi) - h0, kabuk(vKir, ey, oncesi) - h0) * .036;
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1) * faceDirection;
  vec3 gr = sign(det) * (dh.x * r1 + dh.y * r2);
  normal = normalize(abs(det) * normal - gr);
}`)
      .replace('#include <emissivemap_fragment>', `
float kalan = clamp(ipucu.x * smoothstep(.2, .5, mk.r) + ipucu.y * (1. - smoothstep(.3, .6, mk.g))
  + ipucu.z * smoothstep(.4, .7, mk.b) + ipucu.w * (1. - smoothstep(.3, .6, mk.a)), 0., 1.) * (1. - oncesi);
totalEmissiveRadiance += vec3(1., .62, .18) * kalan * (.16 + .12 * sin(zaman * 3.4));`);
  };
  return m;
}

/** Raftaki temiz eşya: maske taşımaz, onlarcası yan yana durabilir. */
export function rafMalzemesi(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, envMapIntensity: 1.15 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 temiz, oz; varying vec3 vTemiz, vOz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTemiz = temiz; vOz = oz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTemiz, vOz;')
      .replace('#include <map_fragment>', 'diffuseColor.rgb = vTemiz;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vOz.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vOz.x;');
  };
  return m;
}

/** Köpük kabuğu: aynı ağ, köpük maskesi kadar şişer. */
function kopukMalzemesi(d: Degerler): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, envMapIntensity: 0.75, emissive: 0xfff2dd, emissiveIntensity: 0.1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 temiz, oz;
uniform sampler2D maske, ince;
varying vec2 vKir;
varying vec3 vTemiz, vOz;`)
      .replace('#include <begin_vertex>', `
vKir = uv; vTemiz = temiz; vOz = oz;
float kp = texture2D(maske, uv).g;
float kb = texture2D(ince, uv * 3.).r;
vec3 transformed = position + normal * (kp * (.012 + kb * .05) - .008);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>${ORTAK}`)
      .replace('#include <map_fragment>', `
float kp = texture2D(maske, vKir).g;
vec3 kn = texture2D(ince, vKir * 9.).rgb;
if (gl_FragCoord.x < bolme || kp < .3 + kn.r * .32) discard;
diffuseColor.rgb = mix(vec3(.80, .77, .72), vec3(.99, .97, .93), kn.r * .6 + kn.g * .4);`)
      .replace('#include <normal_fragment_maps>', `
{
  vec2 ex = dFdx(vKir), ey = dFdy(vKir);
  float h0 = kn.r;
  vec2 dh = vec2(texture2D(ince, (vKir + ex) * 9.).r - h0, texture2D(ince, (vKir + ey) * 9.).r - h0) * .02;
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1) * faceDirection;
  normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2));
}`);
  };
  return m;
}

export class EsyaGorunum {
  readonly grup = new THREE.Group();
  readonly ag: THREE.Mesh;
  /** Işın atılan sade ağ; ekrana çizilmez. */
  readonly vekil: THREE.Mesh;
  readonly d: Degerler;
  private readonly maskeDoku: THREE.DataTexture;
  private readonly kopuk: THREE.Mesh;
  private readonly kabarcik: THREE.InstancedMesh;
  private readonly kabNokta: Int32Array;
  private readonly kabBoy: Float32Array;
  private readonly kabHedef: Float32Array;
  private readonly kabHiz: Float32Array;
  private readonly kabYer: Float32Array;

  constructor(readonly esya: Esya, readonly kir: Kir, ince: THREE.Texture) {
    const y = kir.yuzey, N = y.N;
    const dt = (v: Uint8Array) => {
      const t = new THREE.DataTexture(v, N, N);
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    this.maskeDoku = dt(kir.maske);
    // Kirli satırlar ancak ekran kartına gerçekten yüklenince unutulur.
    this.maskeDoku.onUpdate = () => kir.temizlendi();
    this.d = {
      maske: { value: this.maskeDoku }, desen: { value: dt(kir.desen) }, ince: { value: ince },
      bolme: { value: -1 }, ipucu: { value: new THREE.Vector4(0, 0, 0, 0) }, islak: { value: 0 }, zaman: { value: 0 },
    };
    const g = esyaGeometrisi(esya, y, 1, false);
    this.ag = new THREE.Mesh(g, esyaMalzemesi(this.d));
    this.ag.castShadow = true;
    this.kopuk = new THREE.Mesh(g, kopukMalzemesi(this.d));
    this.vekil = new THREE.Mesh(esyaGeometrisi(esya, y, 0.2, true), new THREE.MeshBasicMaterial());
    this.vekil.visible = false;

    // Köpük topakları: yüzeye serpilmiş noktalarda maskeye göre şişip söner.
    const K = 1500, r = rastgele(kir.tohum + 3);
    this.kabNokta = new Int32Array(K);
    this.kabYer = new Float32Array(K * 4);
    for (let i = 0; i < K; i++) {
      let t = 0;
      do t = Math.floor(r() * y.n); while (y.agirlik[t] === 0);
      this.kabNokta[i] = t;
      const j = t * 3, b = 0.014 + r() ** 3 * 0.05;
      for (let e = 0; e < 3; e++) this.kabYer[i * 4 + e] = y.yer[j + e] - esya.merkez[e] + y.yon[j + e] * (0.012 + b * 0.25);
      this.kabYer[i * 4 + 3] = b;
    }
    this.kabBoy = new Float32Array(K);
    this.kabHiz = new Float32Array(K);
    this.kabHedef = new Float32Array(K);
    this.kabarcik = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({
      color: 0xfffaf0, roughness: 0.2, envMapIntensity: 0.8, emissive: 0xfff2dd, emissiveIntensity: 0.12,
    }), K);
    this.kabarcik.frustumCulled = false;
    this.kabarcik.castShadow = false;
    this.grup.add(this.ag, this.kopuk, this.kabarcik, this.vekil);
    this.guncelle(1);
  }

  /** Eşya uzayındaki bir noktayı grubun yerel uzayına taşır. */
  yerel(p: V3): THREE.Vector3 {
    const m = this.esya.merkez;
    return new THREE.Vector3(p[0] - m[0], p[1] - m[1], p[2] - m[2]);
  }

  guncelle(dt: number): void {
    const k = this.kir;
    if (k.kirliMax >= k.kirliMin) {
      const N = k.yuzey.N, t = this.maskeDoku;
      t.clearUpdateRanges();
      // three her aralığı tek satır olarak yükler; çoğu satır değiştiyse hepsini yollamak daha ucuz.
      if (k.kirliMax - k.kirliMin < 180) for (let s = k.kirliMin; s <= k.kirliMax; s++) t.addUpdateRange(s * N * 4, N * 4);
      t.needsUpdate = true;
    }
    this.d.zaman.value += dt;
    const acik = k.islem === 'kopuk' || k.islem === 'yikama';
    this.kopuk.visible = acik;
    let var_ = false;
    const m = new THREE.Matrix4(), M = k.maske, P = k.yuzey.piksel, z = this.d.zaman.value;
    for (let i = 0; i < this.kabNokta.length; i++) {
      this.kabHedef[i] = acik ? Math.max(0, M[P[this.kabNokta[i]] * 4 + 1] / 255 - 0.35) / 0.65 : 0;
      // Yaylı büyüme: topaklar hafifçe zıplayarak kabarır.
      const f = this.kabHedef[i] - this.kabBoy[i], h = Math.min(dt, 0.034);
      this.kabHiz[i] = (this.kabHiz[i] + f * 190 * h) * Math.exp(-13 * h);
      this.kabBoy[i] = Math.max(0, this.kabBoy[i] + this.kabHiz[i] * h);
      const b = this.kabBoy[i] * this.kabYer[i * 4 + 3] * (1 + 0.05 * Math.sin(z * 1.7 + i));
      if (b > 0.001) var_ = true;
      m.makeScale(b, b, b);
      m.setPosition(this.kabYer[i * 4], this.kabYer[i * 4 + 1], this.kabYer[i * 4 + 2]);
      this.kabarcik.setMatrixAt(i, m);
    }
    this.kabarcik.visible = var_;
    this.kabarcik.instanceMatrix.needsUpdate = var_;
  }

  yokEt(): void {
    this.grup.removeFromParent();
    this.ag.geometry.dispose();
    this.vekil.geometry.dispose();
    this.kabarcik.geometry.dispose();
    for (const m of [this.ag, this.kopuk, this.vekil, this.kabarcik]) (m.material as THREE.Material).dispose();
    this.maskeDoku.dispose();
    this.d.desen.value.dispose();
  }
}
