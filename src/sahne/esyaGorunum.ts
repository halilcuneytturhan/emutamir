/** Bir eşyanın ağı, kir gölgelendiricisi ve köpüğü. */
import * as THREE from 'three';
import { pazarMi } from '../esya/pazar';
import type { Esya, VidaYeri } from '../esya/esya';
import { rnk } from '../esya/kit';
import type { KirId } from '../sim/istek';
import { Kir } from '../sim/kir';
import { rastgele } from '../sim/rastgele';
import { dokuYap, tuval } from './dokular';
import { vidaBoy, vidaOturt } from '../sim/vidaYeri';
import { etiketler, type Etiket } from './etiket';
import { etiketYeri, GOCUK_AZAMI, gocukYeri, type Yer } from '../sim/yerBul';
import { yamaNormali, type V3, type Yuzey } from '../sim/yuzey';

const KIR_NO = { bakir: 0, demir: 1, toz: 2 } as const;

/** Çizimli yamalar tek dokuda kare hücrelere dizilir. */
function resimHucre(e: Esya, yi: number): [number, number, number] | null {
  if (!e.yamalar[yi].resim) return null;
  const l = resimler(e), i = l.indexOf(e.yamalar[yi].resim!.ciz), k = Math.ceil(Math.sqrt(l.length));
  return [(i % k) / k, Math.floor(i / k) / k, 1 / k];
}
const resimler = (e: Esya) => [...new Set(e.yamalar.flatMap((y) => (y.resim ? [y.resim.ciz] : [])))];

const resimOnbellek = new Map<string, THREE.Texture>();
let bosResim: THREE.Texture | null = null;
export function resimDokusu(e: Esya): THREE.Texture {
  const l = resimler(e);
  if (!l.length) return (bosResim ??= dokuYap(tuval(2, 2)[0]));
  let t = resimOnbellek.get(e.id);
  if (t) return t;
  const k = Math.ceil(Math.sqrt(l.length)), S = Math.min(512, Math.floor((k === 1 ? 512 : 1024) / k)), [c, x] = tuval(S * k, S * k);
  l.forEach((ciz, i) => {
    x.save();
    x.beginPath();
    x.rect((i % k) * S, Math.floor(i / k) * S, S, S);
    x.clip();
    x.translate((i % k) * S, Math.floor(i / k) * S);
    ciz(x, S);
    x.restore();
  });
  t = dokuYap(c);
  t.flipY = false;
  // Pazardan çıkan eşyanın sonu yok; eskilerin resmi atılır (gerekirse yeniden çizilir).
  if (pazarMi(e.id)) { const p = [...resimOnbellek.keys()].filter(pazarMi); if (p.length > 24) { resimOnbellek.get(p[0])!.dispose(); resimOnbellek.delete(p[0]); } }
  resimOnbellek.set(e.id, t);
  return t;
}

/** Boyalı eşyanın ana rengi: ilk boya yamasının malzemesi. */
const anaBoya = (e: Esya) => e.yamalar.find((y) => y.malzeme.boya)?.malzeme;
/** Eşyanın ana boyası istenen renkte olan kopyası; biçimi ve atlası aynıdır. */
export function boyali(e: Esya, renk: number | null): Esya {
  const ana = anaBoya(e);
  if (renk === null || !ana) return e;
  const yeni = { ...ana, renk: rnk(renk) };
  return { ...e, yamalar: e.yamalar.map((y) => (y.malzeme === ana ? { ...y, malzeme: yeni } : y)) };
}

/** Eşyanın tek geometrisi. `parca` verilirse yalnız o parça (0: gövde). `oran` parça sayısını ölçekler, `kaba` ince ayrıntıyı atlar. */
export function esyaGeometrisi(esya: Esya, y: Yuzey | null, oran: number, kaba: boolean, parca = -1): THREE.BufferGeometry {
  const yer: number[] = [], yon: number[] = [], uv: number[] = [], renk: number[] = [], oz: number[] = [], tur: number[] = [], ruv: number[] = [], ix: number[] = [];
  const p: V3 = [0, 0, 0], n: V3 = [0, 0, 0];
  const ana = anaBoya(esya);
  esya.yamalar.forEach((ym, yi) => {
    if (parca >= 0 && (ym.parca ?? 0) !== parca) return;
    const hucre = resimHucre(esya, yi);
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
      tur.push(KIR_NO[ym.malzeme.kir], ym.malzeme === ana ? 2 : ym.malzeme.boya ? 1 : 0, ym.parca ? 1 : 0);
      if (hucre && ym.resim) {
        const [a, b] = ym.resim.uv(u, v);
        ruv.push(hucre[0] + (0.012 + a * 0.976) * hucre[2], hucre[1] + (0.012 + b * 0.976) * hucre[2]);
      } else ruv.push(-1, -1);
    }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
      const a = b + j * (U + 1) + i, c = a + U + 1;
      if (ym.ters) ix.push(a, c, a + 1, a + 1, c, c + 1);
      else ix.push(a, a + 1, c, a + 1, c + 1, c);
    }
  });
  const g = new THREE.BufferGeometry();
  const ek = (ad: string, d: number[], k: number) => g.setAttribute(ad, new THREE.Float32BufferAttribute(d, k));
  ek('position', yer, 3); ek('normal', yon, 3); if (y) ek('uv', uv, 2); ek('temiz', renk, 3); ek('oz', oz, 3); ek('tur', tur, 3); ek('ruv', ruv, 2);
  g.setIndex(ix);
  return g;
}

export interface Degerler {
  maske: { value: THREE.Texture };
  desen: { value: THREE.Texture };
  ince: { value: THREE.Texture };
  resim: { value: THREE.Texture };
  /** 0 boya bekliyor, 1 boyanıyor, 2 boyandı. */
  boyaModu: { value: number };
  /** Önceki hal: pas, köpük, leke, parlaklık. */
  eski: { value: THREE.Vector4 };
  /** Yeniden boyanmadan önceki ana renk. */
  eskiRenk: { value: THREE.Vector3 };
  /** Pasın yerini alan kir: renk ve gücü. */
  kirRenk: { value: THREE.Vector4 };
  /** Göçüklerin yeri ve derinliği, yönü ve yarıçapı. */
  goc: { value: THREE.Vector4[] };
  gocN: { value: THREE.Vector4[] };
  /** "Önce" yanındaki derinlik ve sınırın ekrandaki oranı. */
  gocEski: { value: number };
  /** Sırası gelince göçüğün kenarı hafifçe parlar. */
  gocIpucu: { value: number };
  bolOran: { value: number };
  /** Ekranda (piksel) önce/sonra sınırı; -1 kapalı. */
  bolme: { value: number };
  ipucu: { value: THREE.Vector4 };
  islak: { value: number };
  zaman: { value: number };
}

const ORTAK = /* glsl */ `
uniform sampler2D maske, desen, ince, resim;
uniform float bolme, islak, zaman, boyaModu;
uniform vec4 ipucu, eski, kirRenk;
uniform vec3 eskiRenk;
varying vec2 vKir, vRuv;
varying vec3 vTemiz, vOz, vTur;
varying float vGoc;
uniform float gocIpucu;
`;

/** Göçük: yüzey içeri çöker, normal de çukurun yamacına döner. */
const GOCUK_BAS = /* glsl */ `
uniform vec4 goc[${GOCUK_AZAMI}], gocN[${GOCUK_AZAMI}];
uniform float gocEski, bolOran;
varying float vGoc;
vec3 gocKay;
vec3 gocuk(vec3 p, vec3 n) {
  gocKay = vec3(0.); vGoc = 0.;
  vec3 e = n;
  if (gocEski <= 0.) return n;
  vec4 c = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  float once = step(c.x / c.w * .5 + .5, bolOran);
  for (int i = 0; i < ${GOCUK_AZAMI}; i++) {
    float R = gocN[i].w, w = mix(goc[i].w, gocEski * R, once);
    vec3 d = p - goc[i].xyz, y = gocN[i].xyz;
    float q = dot(d, d) / max(R * R, 1e-5);
    if (R <= 0. || w == 0. || q >= 1. || dot(n, y) < .05) continue;
    float a = 1. - q;
    gocKay -= y * (w * a * a);
    vGoc += a * a * w / (gocEski * R);
    e -= (d - y * dot(d, y)) * (4. * w * a / (R * R));
  }
  return normalize(e);
}`;
const GOCUK_NORMAL = '#include <beginnormal_vertex>\nobjectNormal = gocuk(position, objectNormal);';

function esyaMalzemesi(d: Degerler): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, envMapIntensity: 1.15 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 temiz, oz, tur;
attribute vec2 ruv;
varying vec2 vKir, vRuv;
varying vec3 vTemiz, vOz, vTur;${GOCUK_BAS}`)
      .replace('#include <beginnormal_vertex>', GOCUK_NORMAL)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += gocKay;\nvKir = uv; vTemiz = temiz; vOz = oz; vTur = tur; vRuv = ruv;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>${ORTAK}
float pasOrt(float r, float g) { return smoothstep(.22, .42, r + (g - .5) * .22); }
// Pas kabuğunun yüksekliği; kabartma bundan türetilir.
float kabuk(vec2 k, vec2 ek, float oncesi) {
  vec4 d = texture2D(desen, k + ek);
  float r = mix(texture2D(maske, k + ek).r, eski.r, oncesi);
  float g = texture2D(ince, (k + ek) * 5.).r;
  float ort = pasOrt(r, g);
  float zayif = 1. - smoothstep(.6, 1., r);
  return ort * (.55 + d.g * .55 + d.r * .3 + g * .22 + smoothstep(0., .5, d.b) * (.16 + .5 * zayif));
}`)
      .replace('#include <map_fragment>', `
vec4 mk = texture2D(maske, vKir);
float oncesi = step(gl_FragCoord.x, bolme);
if (oncesi > .5 && vTur.z > .5) discard;
mk = mix(mk, eski, oncesi);
float bMod = mix(boyaModu, 0., oncesi);
float boyama = step(.5, bMod) * (1. - step(1.5, bMod));
float boyaliMi = step(.5, vTur.y);
float boyaO = boyaliMi * mix(step(1.5, bMod), smoothstep(.12, .5, mk.g + (texture2D(ince, vKir * 5.).r - .5) * .2 * step(.02, mk.g)), boyama);
float yas = boyama * mk.a;
mk.a *= 1. - boyama;
mk.g *= 1. - boyama;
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
// Demir pası yeşermez; kuru kir ise boz renkli ve daha tekdüzedir.
float demirMi = 1. - smoothstep(.4, .6, abs(vTur.x - 1.)), tozMu = smoothstep(1.4, 1.6, vTur.x);
vec3 demirRenk = mix(mix(vec3(.060, .022, .012), vec3(.30, .092, .026), smoothstep(.2, .8, ds.r * .5 + nc.r * .5)), vec3(.46, .20, .055), smoothstep(.55, .85, ds.a * .6 + ds.g * .4) * .75);
vec3 tozRenk = mix(vec3(.075, .054, .040), vec3(.235, .180, .128), smoothstep(.2, .85, ds.r * .5 + ds.g * .35 + nc.g * .15));
pasRenk = mix(pasRenk, demirRenk, demirMi);
pasRenk = mix(pasRenk, tozRenk, tozMu);
yesil *= (1. - demirMi) * (1. - tozMu);
pasRenk = mix(pasRenk, kirRenk.rgb * (.45 + 1.1 * (ds.r * .5 + nc.r * .5)), kirRenk.a);
yesil *= 1. - kirRenk.a;
float catlak = 1. - smoothstep(.0, .3, ds.b);
pasRenk *= 1. - catlak * (.32 + .5 * zayif);
pasRenk = mix(pasRenk, pasRenk * 1.5 + vec3(.05, .035, .025), zayif * .75);
// Leke: pasın altından çıkan isli film. Köpük bunu söker.
float lekeDesen = .5 + .5 * smoothstep(.25, .75, ds.a * .6 + ds.g * .4);
float leke = smoothstep(.12, .8, mk.b + (ds.g - .5) * .35 * step(.02, mk.b)) * lekeDesen;
// Donuk metal yıkanınca, parlak metal bezle ortaya çıkar.
float par = smoothstep(.05, .92, mk.a + (nc2.r - .5) * .16 * step(.01, mk.a) * (1. - mk.a));
vec4 cizim = vRuv.x >= 0. ? texture2D(resim, vRuv) : vec4(0.);
vec3 temizR = mix(vTemiz, cizim.rgb, cizim.a);
// Boyanmamış yüzey: boyası atmış, yer yer astarı ve demiri görünen eski kat.
float soyuk = smoothstep(.56, .66, ds.g * .5 + ds.a * .35 + nc.r * .2);
vec3 eskiR = mix(temizR, mix(eskiRenk, cizim.rgb, cizim.a), step(1.5, vTur.y));
vec3 eskiBoya = mix(mix(eskiR, vec3(dot(eskiR, vec3(.3, .5, .2))), .35) * .6 + .055, mix(vec3(.20, .165, .14), vec3(.10, .075, .062), smoothstep(.5, .75, ds.g * .6 + nc.g * .4)), soyuk);
temizR = mix(temizR, eskiBoya, boyaliMi * (1. - boyaO));
vec3 donukRenk = mix(temizR, vec3(dot(temizR, vec3(.35, .5, .15))), .22) * (mix(.8, .5, vOz.x) + .16 * ds.r);
donukRenk = mix(donukRenk, temizR, boyaO * .85);
vec3 metalRenk = mix(donukRenk, temizR, par);
vec3 lekeRenk = mix(vec3(.030, .020, .015), mix(temizR * .34, temizR * .16, vOz.x), .45 + .3 * nc.r);
vec3 taban = mix(metalRenk, lekeRenk, leke * .93);
// Kazınmayan eşyada özel kiri yalnız bu film taşır.
lekeRenk = mix(lekeRenk, kirRenk.rgb * (.5 + .5 * nc.r), kirRenk.a * .7);
float iz = nc.b * (1. - par * .75);
float puruz = mix(mix(vOz.z + (ds.r - .5) * .16, vOz.y, par) + iz * .12, .74, leke);
float metalik = mix(vOz.x, vOz.x * .45, leke);
puruz = mix(puruz, .09, yas * boyaO);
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
taban *= 1. - .42 * vGoc;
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
float kalan = clamp(ipucu.x * smoothstep(.2, .5, mk.r) + ipucu.y * mix(1. - smoothstep(.3, .6, mk.g), boyaliMi * (1. - boyaO), boyama)
  + ipucu.z * smoothstep(.4, .7, mk.b) + ipucu.w * (1. - smoothstep(.3, .6, mk.a)), 0., 1.) * (1. - oncesi) * (1. - vTur.z);
totalEmissiveRadiance += vec3(1., .62, .18) * kalan * (.16 + .12 * sin(zaman * 3.4));
totalEmissiveRadiance += vec3(1., .62, .18) * gocIpucu * smoothstep(.02, .2, vGoc) * (1. - smoothstep(.2, .55, vGoc)) * (1. - oncesi) * (.24 + .16 * sin(zaman * 3.4));`);
  };
  return m;
}

/** Önce/sonra sınırının solunda görünmeyen malzeme: önceki halde vida ve parça yoktu. */
function sinirli(d: Degerler, m: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  m.onBeforeCompile = (s) => {
    s.uniforms.bolme = d.bolme;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float bolme;')
      .replace('#include <map_fragment>', 'if (gl_FragCoord.x < bolme) discard;');
  };
  return m;
}

function vidaGeo(): [THREE.BufferGeometry, THREE.BufferGeometry] {
  // Yarıçapı 1, ekseni +Y; başı düz yarıklı. Noktalar aşağıdan yukarı gider, yoksa yüzler içeri bakar.
  const g = new THREE.LatheGeometry([[0, -2.1], [0.4, -1.9], [0.42, -0.1], [0.98, -0.06], [1, 0.02], [0.86, 0.2], [0.55, 0.32], [0, 0.34]].map(([a, b]) => new THREE.Vector2(a, b)), 28);
  const y = new THREE.BoxGeometry(1.75, 0.1, 0.24);
  y.translate(0, 0.32, 0);
  return [g, y];
}

function camMalzemesi(d: Degerler, renk: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.04, transparent: true, opacity: 0.2, envMapIntensity: 1.7, depthWrite: false, side: THREE.DoubleSide });
  const kir = (m.userData.kir = { value: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { bolme: d.bolme, camKir: kir });
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float bolme, camKir;')
      .replace('#include <map_fragment>', 'float ck = max(camKir, step(gl_FragCoord.x, bolme));\ndiffuseColor = mix(diffuseColor, vec4(.20, .15, .10, .72), ck);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .8, ck);');
  };
  return m;
}
export const rafCami = (renk: number) => new THREE.MeshStandardMaterial({ color: renk, roughness: 0.04, transparent: true, opacity: 0.2, envMapIntensity: 1.7, depthWrite: false, side: THREE.DoubleSide });

/** Göçüğün yarıçapına göre derinliği. */
const DERIN = 0.34;
const YUKARI = new THREE.Vector3(0, 1, 0), donQ = new THREE.Quaternion();

/** Raftaki temiz eşya: maske taşımaz, onlarcası yan yana durabilir. */
export function rafMalzemesi(resim: THREE.Texture): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1, envMapIntensity: 1.15 });
  m.onBeforeCompile = (s) => {
    s.uniforms.resim = { value: resim };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 temiz, oz; attribute vec2 ruv; varying vec3 vTemiz, vOz; varying vec2 vRuv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTemiz = temiz; vOz = oz; vRuv = ruv;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D resim; varying vec3 vTemiz, vOz; varying vec2 vRuv;')
      .replace('#include <map_fragment>', 'vec4 cizim = vRuv.x >= 0. ? texture2D(resim, vRuv) : vec4(0.); diffuseColor.rgb = mix(vTemiz, cizim.rgb, cizim.a);')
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
uniform sampler2D maske, ince;
varying vec2 vKir, vRuv;
varying vec3 vTemiz, vOz, vTur;${GOCUK_BAS}`)
      .replace('#include <beginnormal_vertex>', GOCUK_NORMAL)
      .replace('#include <begin_vertex>', `
vKir = uv; vRuv = uv; vTemiz = vOz = vTur = vec3(0.);
float kp = texture2D(maske, uv).g;
float kb = texture2D(ince, uv * 3.).r;
vec3 transformed = position + normal * (kp * (.012 + kb * .05) - .008) + gocKay;`);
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

const KIR_RENK: Record<KirId, [number, number, number]> = { camur: [0.17, 0.1, 0.052], tuz: [0.68, 0.67, 0.62], is: [0.012, 0.012, 0.015], recel: [0.34, 0.028, 0.045] };
/** Kir rengi ve gücü. Boş `Vector4`ün dördüncü değeri 1'dir; kir yokken güç açıkça 0 verilmezse pas simsiyah olur. */
export const kirDegeri = (kir: KirId | null) => (kir ? new THREE.Vector4(...KIR_RENK[kir], 1) : new THREE.Vector4(0, 0, 0, 0));
/** Günün işinin görünüşü: eski rengi ve kiri. */
export interface Kilik { eskiRenk: number | null; kir: KirId | null }

export class EsyaGorunum {
  readonly grup = new THREE.Group();
  readonly ag: THREE.Mesh;
  /** Işın atılan sade ağ; ekrana çizilmez. */
  readonly vekil: THREE.Mesh;
  /** Takılacak parçaların ağları; takılınca yerlerine oturur. */
  readonly parcaAg: THREE.Mesh[];
  readonly camlar: THREE.Mesh[];
  readonly d: Degerler;
  private readonly maskeDoku: THREE.DataTexture;
  private readonly kopuk: THREE.Mesh;
  private readonly kabarcik: THREE.InstancedMesh;
  private readonly kabNokta: Int32Array;
  private readonly kabBoy: Float32Array;
  private readonly kabHedef: Float32Array;
  private readonly kabHiz: Float32Array;
  private readonly kabYer: Float32Array;

  constructor(readonly esya: Esya, readonly kir: Kir, ince: THREE.Texture, kilik: Kilik = { eskiRenk: null, kir: null }) {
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
      maske: { value: this.maskeDoku }, desen: { value: dt(kir.desen) }, ince: { value: ince }, resim: { value: resimDokusu(esya) }, boyaModu: { value: 0 },
      eski: { value: new THREE.Vector4(esya.islemler.includes('kazima') ? 1 : 0, 0, 1, 0) },
      eskiRenk: { value: new THREE.Vector3(...(kilik.eskiRenk === null ? (anaBoya(esya)?.renk ?? [0, 0, 0]) : rnk(kilik.eskiRenk))) },
      kirRenk: { value: kirDegeri(kilik.kir) },
      goc: { value: Array.from({ length: GOCUK_AZAMI }, () => new THREE.Vector4(0, 0, 0, 0)) }, gocN: { value: Array.from({ length: GOCUK_AZAMI }, () => new THREE.Vector4(0, 1, 0, 0)) }, gocEski: { value: 0 }, gocIpucu: { value: 0 }, bolOran: { value: -9 },
      bolme: { value: -1 }, ipucu: { value: new THREE.Vector4(0, 0, 0, 0) }, islak: { value: 0 }, zaman: { value: 0 },
    };
    const g = esyaGeometrisi(esya, y, 1, false, 0);
    const em = esyaMalzemesi(this.d);
    this.ag = new THREE.Mesh(g, em);
    this.ag.castShadow = true;
    this.parcaAg = esya.parcalar.map((p, i) => {
      const a = new THREE.Mesh(esyaGeometrisi(esya, y, 1, false, i + 1), em);
      // Parça kendi ortasından taşınır; yuvası gövdeye göre sabittir.
      const o = this.yerel(p.merkez);
      a.geometry.translate(-o.x, -o.y, -o.z);
      a.position.copy(o);
      a.castShadow = true;
      this.grup.add(a);
      return a;
    });
    this.camlar = esya.camlar.map((c) => {
      const a = new THREE.Mesh(esyaGeometrisi({ ...esya, yamalar: [c.yama] }, null, 1, true), camMalzemesi(this.d, c.renk));
      a.renderOrder = 2;
      this.grup.add(a);
      return a;
    });
    this.kopuk = new THREE.Mesh(g, kopukMalzemesi(this.d));
    this.vekil = new THREE.Mesh(esyaGeometrisi(esya, y, 0.3, true, 0), new THREE.MeshBasicMaterial());
    this.vekil.visible = false;

    this.vidaKur();
    if (esya.islemler.includes('cekic')) {
      this.gocukler = gocukYeri(y, kir.tohum);
      this.d.gocEski.value = DERIN;
      this.gocukler.forEach((g, i) => {
        const p = this.yerel(g.yer);
        this.d.goc.value[i].set(p.x, p.y, p.z, 0);
        this.d.gocN.value[i].set(...g.n, g.r);
      });
    }
    if (esya.islemler.includes('sokme')) {
      this.etiket = etiketler(etiketYeri(y, kir.tohum), esya.merkez, kir.tohum, this.d.bolme);
      for (const e of this.etiket) this.grup.add(e.ag);
    }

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

  gocukler: Yer[] = [];
  etiket: Etiket[] = [];
  /** Göçüklerin düzelen payı, 0 → 1. */
  gocukGoster(pay: number[]): void { pay.forEach((p, i) => { this.d.goc.value[i].w = DERIN * this.gocukler[i].r * (1 - p); }); }
  /** Vida başları; tur 0'da dışarı çıkık, 1'de oturmuş. */
  readonly vidalar: THREE.Group[] = [];
  /** Vidaların yüzeye oturtulmuş yerleri. */
  vidaYeri: VidaYeri[] = [];
  private hayaletAg: THREE.Mesh | null = null;
  private readonly hayaletM = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.3, depthWrite: false });

  private vidaKur(): void {
    if (!this.esya.islemler.includes('vida')) return;
    const [g, y] = vidaGeo(), m = sinirli(this.d, new THREE.MeshStandardMaterial({ color: 0xe8c47a, metalness: 1, roughness: 0.2 })), k = sinirli(this.d, new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.9 }));
    this.vidaYeri = this.esya.vidalar.map((v) => vidaOturt(this.kir.yuzey, v));
    for (const v of this.vidaYeri) {
      const t = new THREE.Group(), a = new THREE.Mesh(g, m);
      a.castShadow = true;
      t.add(a, new THREE.Mesh(y, k));
      t.scale.setScalar(vidaBoy(v.r));
      t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...v.yon));
      t.userData.q = t.quaternion.clone();
      this.grup.add(t);
      this.vidalar.push(t);
    }
    this.vidaGoster(null);
  }
  vidaGoster(tur: number[] | null): void {
    this.vidalar.forEach((t, i) => {
      t.visible = !!tur;
      if (!tur) return;
      const v = this.vidaYeri[i], b = vidaBoy(v.r), n = (1 - tur[i]) * b * 1.7 + b * 0.05;
      t.position.copy(this.yerel([v.yer[0] + v.yon[0] * n, v.yer[1] + v.yon[1] * n, v.yer[2] + v.yon[2] * n]));
      t.quaternion.copy(t.userData.q as THREE.Quaternion).multiply(donQ.setFromAxisAngle(YUKARI, -tur[i] * Math.PI * 5.2));
    });
  }
  /** Parçanın oturacağı yerde nabız gibi atan iz. */
  hayalet(i: number, guc: number): void {
    if (i < 0) { if (this.hayaletAg) this.hayaletAg.visible = false; return; }
    const p = this.parcaAg[i];
    if (!this.hayaletAg) { this.hayaletAg = new THREE.Mesh(p.geometry, this.hayaletM); this.hayaletAg.renderOrder = 3; this.grup.add(this.hayaletAg); }
    this.hayaletAg.geometry = p.geometry;
    this.hayaletAg.visible = true;
    this.hayaletAg.position.copy(this.yerel(this.esya.parcalar[i].merkez));
    this.hayaletM.opacity = guc;
  }

  kopuklu = true;
  /** Camın kirliliği, 1 → 0. */
  camKiri(v: number): void { for (const c of this.camlar) (c.material as THREE.MeshStandardMaterial).userData.kir.value = v; }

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
    const acik = this.kopuklu && (k.islem === 'kopuk' || k.islem === 'yikama');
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
    for (const p of [...this.parcaAg, ...this.camlar]) p.geometry.dispose();
    for (const m of [this.ag, this.kopuk, this.vekil, this.kabarcik, ...this.camlar]) (m.material as THREE.Material).dispose();
    this.maskeDoku.dispose();
    for (const e of this.etiket) e.yokEt();
    this.d.desen.value.dispose();
  }
}
