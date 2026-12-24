/** Tamir ettikçe dükkâna yerleşen eşyalar. Saat gerçek saati, takvim gerçek günü gösterir. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { OdulId } from '../sim/ilerleme';
import { rastgele } from '../sim/rastgele';
import { birlestir, mal } from './birlestir';
import { dokuYap, isikLekesi, tuval } from './dokular';

type N3 = [number, number, number];
const PANO = -3.27;
/** Yer ve kutlamada bakılacak yükseklik farkı, kadraj. */
export const ODUL_YER: Record<OdulId, { yer: N3; bak: number; en: number }> = {
  nazar: { yer: [-2.28, 4.55, PANO], bak: -0.3, en: 2.1 },
  cay: { yer: [1.95, 0, 0.7], bak: 0.25, en: 1.7 },
  saat: { yer: [-1.75, 2.72, PANO], bak: 0, en: 2.3 },
  sardunya: { yer: [1.4, 0, -1.5], bak: 0.6, en: 2.5 },
  belge: { yer: [1.75, 2.72, PANO], bak: 0, en: 2.3 },
  lamba: { yer: [-1.4, 0, -1.55], bak: 0.8, en: 3.4 },
  kilim: { yer: [0, 1.42, -3.37], bak: -0.55, en: 4.4 },
  takvim: { yer: [0, 3.08, PANO], bak: -0.35, en: 2.1 },
  kanarya: { yer: [2.12, 5.95, -2.62], bak: -0.7, en: 2.4 },
  heykel: { yer: [-1.76, 0, 0.85], bak: 0.55, en: 2.2 },
};

const PIRINC = () => mal(0xe0ac4c, 0.24, 1);
const CEVIZ = () => mal(0x5a3524, 0.5);
const lathe = (l: [number, number][], n = 36) => new THREE.LatheGeometry(l.map(([a, b]) => new THREE.Vector2(a, b)), n);
const boru = (l: N3[], r: number, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p))), n, r, 10);

const RENKLI = [[0.24, 1], [0.18, 0], [0.7, 0]].map(([roughness, metalness]) => new THREE.MeshStandardMaterial({ roughness, metalness, vertexColors: true }));
/** Düz renkli parçaların rengi köşeye yazılır; bütün eşya iki üç çizim çağrısına iner. */
function renkleriPisir(kok: THREE.Object3D): void {
  kok.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (m.map || m.transparent || m.vertexColors || m.side !== THREE.FrontSide || m.emissive.getHex() || !m.color || o.geometry.type === 'CircleGeometry' || o.geometry.type === 'PlaneGeometry') return;
    const g = (o.geometry as THREE.BufferGeometry).clone(), n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) m.color.toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    o.geometry = g;
    o.material = RENKLI[m.metalness > 0.5 ? 0 : m.roughness < 0.32 ? 1 : 2];
  });
}

export class Oduller {
  readonly g = new THREE.Group();
  private readonly l = new Map<OdulId, THREE.Group>();
  private akrep!: THREE.Group;
  private yelkovan!: THREE.Group;
  private readonly kus = new THREE.Group();
  private readonly kafes = new THREE.Group();
  private readonly buhar: THREE.Sprite[] = [];
  private kadran!: THREE.MeshStandardMaterial;
  private takvimM!: THREE.MeshStandardMaterial;
  private takvimGun = '';
  private z = 0;
  private saatT = 9;
  private yeni: THREE.Group | null = null;
  private yeniT = 0;

  constructor(private readonly hareketAz: boolean, private readonly dil: () => string) {
    const kur: Record<OdulId, (g: THREE.Group) => THREE.Object3D[]> = {
      nazar: (g) => this.nazar(g), cay: (g) => this.cay(g), saat: (g) => this.saat(g), sardunya: (g) => this.sardunya(g), belge: (g) => this.belge(g),
      lamba: (g) => this.lamba(g), kilim: (g) => this.kilim(g), takvim: (g) => this.takvim(g), kanarya: (g) => this.kanarya(g), heykel: (g) => this.heykel(g),
    };
    for (const id of Object.keys(kur) as OdulId[]) {
      const g = new THREE.Group(), ayri = kur[id](g);
      g.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) o.castShadow = o.receiveShadow = true; });
      renkleriPisir(g);
      birlestir(g, ayri);
      g.position.set(...ODUL_YER[id].yer);
      g.visible = false;
      this.l.set(id, g);
      this.g.add(g);
    }
  }

  /** Kazanılmış olanlar görünür. */
  goster(l: OdulId[]): void { this.l.forEach((g, id) => { g.visible = l.includes(id); }); }
  /** Yeni gelen yerine zıplayarak oturur. */
  gelsin(id: OdulId): void {
    this.yeni = this.l.get(id)!;
    this.yeni.visible = true;
    this.yeniT = 0;
    this.yeni.scale.setScalar(this.hareketAz ? 1 : 0.001);
  }

  guncelle(dt: number): void {
    this.z += dt;
    if (this.yeni) {
      this.yeniT += dt;
      const t = Math.min(1, this.yeniT / 0.55), q = t - 1;
      this.yeni.scale.setScalar(this.hareketAz ? 1 : Math.max(0.001, 1 + 2.7 * q * q * q + 1.7 * q * q));
      if (t >= 1) this.yeni = null;
    }
    this.saatT += dt;
    if (this.saatT > 1) {
      this.saatT = 0;
      const d = new Date(), dk = d.getMinutes() + d.getSeconds() / 60;
      this.yelkovan.rotation.z = (-dk / 60) * Math.PI * 2;
      this.akrep.rotation.z = (-((d.getHours() % 12) + dk / 60) / 12) * Math.PI * 2;
      if (this.l.get('takvim')!.visible) this.takvimYaz(d);
    }
    if (this.hareketAz) return;
    if (this.l.get('kanarya')!.visible) {
      // Kuş arada bir tüner değiştirir gibi seker, kafes hafifçe sallanır.
      const s = (this.z % 5.2) / 0.45;
      this.kus.position.y = -0.79 + (s < 1 ? Math.sin(s * Math.PI) * 0.07 : 0);
      this.kus.rotation.y = 0.5 + 0.75 * Math.sin(Math.floor(this.z / 2.6) * 2.4);
      this.kafes.rotation.z = Math.sin(this.z * 0.9) * 0.018;
    }
    if (this.l.get('cay')!.visible) this.buhar.forEach((b, i) => {
      const t = (this.z * 0.32 + i / 3) % 1;
      b.position.set(Math.sin(this.z * 1.3 + i * 2) * 0.03, 0.5 + t * 0.42, 0);
      b.scale.setScalar(0.12 + t * 0.2);
      b.material.opacity = 0.2 * Math.sin(t * Math.PI);
    });
  }

  private nazar(g: THREE.Group): THREE.Object3D[] {
    const daire = (r: number, y: number, z: number, m: THREE.Material, d = 0.05) => {
      const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.97, d, 40), m);
      k.rotation.x = Math.PI / 2;
      k.position.set(0, y, z);
      g.add(k);
    };
    g.add(new THREE.Mesh(boru([[0, 0.12, 0.02], [0.012, -0.02, 0.05], [0, -0.18, 0.05]], 0.011), mal(0xbe4228, 0.8)));
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), PIRINC());
    c.position.set(0, 0.12, 0.03);
    g.add(c);
    daire(0.25, -0.42, 0.06, mal(0x1f4fa0, 0.1), 0.08);
    daire(0.16, -0.42, 0.105, mal(0xf6f3ea, 0.15), 0.02);
    daire(0.105, -0.42, 0.115, mal(0x6fb3dd, 0.12), 0.02);
    daire(0.052, -0.42, 0.125, mal(0x14161c, 0.1), 0.02);
    return [];
  }

  private cay(g: THREE.Group): THREE.Object3D[] {
    g.add(new THREE.Mesh(lathe([[0, 0], [0.14, 0], [0.27, 0.045], [0.275, 0.055], [0.14, 0.02], [0, 0.02]], 48), mal(0xfff6e6, 0.2)));
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.009, 8, 48), mal(0xbe4228, 0.3));
    h.rotation.x = Math.PI / 2;
    h.position.y = 0.053;
    g.add(h);
    const dis: [number, number][] = [[0, 0.03], [0.095, 0.03], [0.125, 0.07], [0.13, 0.14], [0.1, 0.23], [0.098, 0.27], [0.135, 0.41]];
    const cay = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(dis.slice(0, 6).concat([[0.12, 0.355], [0, 0.356]]).map(([a, b]) => new THREE.Vector2(a * 0.93, b + 0.008))).getPoints(40), 36),
      new THREE.MeshStandardMaterial({ color: 0xa8330f, roughness: 0.12, emissive: 0x7a1c04, emissiveIntensity: 0.35 }));
    const cam = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(dis.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(40), 36),
      mal(0xeaf6f4, 0.04, 0, { transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
    const ag = new THREE.Mesh(new THREE.TorusGeometry(0.134, 0.006, 8, 40), PIRINC());
    ag.rotation.x = Math.PI / 2;
    ag.position.y = 0.41;
    const kasik = new THREE.Mesh(boru([[-0.2, 0.075, 0.13], [0, 0.066, 0.19], [0.2, 0.08, 0.12]], 0.012), mal(0xcfd2d6, 0.25, 1));
    const seker = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.06, 0.075, 2, 0.01), mal(0xffffff, 0.9));
    seker.position.set(0.19, 0.085, 0.02);
    g.add(cay, ag, kasik, seker, cam);
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: isikLekesi(), transparent: true, opacity: 0, depthWrite: false, color: 0xfff3e0 }));
      b.scale.setScalar(0.001);
      this.buhar.push(b);
      g.add(b);
    }
    return this.buhar;
  }

  private saat(g: THREE.Group): THREE.Object3D[] {
    const k = new THREE.Mesh(lathe([[0, 0], [0.5, 0], [0.52, 0.04], [0.5, 0.11], [0.45, 0.13], [0.43, 0.09], [0, 0.09]], 64), CEVIZ());
    k.rotation.x = Math.PI / 2;
    this.kadran = new THREE.MeshStandardMaterial({ roughness: 0.7 });
    const y = new THREE.Mesh(new THREE.CircleGeometry(0.435, 64), this.kadran);
    y.position.z = 0.095;
    g.add(k, y);
    const kol = (boy: number, en: number, z: number) => {
      const q = new THREE.Group(), m = new THREE.Mesh(new RoundedBoxGeometry(en, boy, 0.012, 2, 0.005), mal(0x3a2016, 0.5));
      m.position.y = boy / 2 - 0.05;
      q.add(m);
      q.position.z = z;
      g.add(q);
      return q;
    };
    this.akrep = kol(0.27, 0.034, 0.112);
    this.yelkovan = kol(0.39, 0.022, 0.126);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), PIRINC());
    t.position.z = 0.132;
    g.add(t);
    return [this.akrep, this.yelkovan];
  }
  /** Yazı tipi yüklenince kadran çizilir. */
  yaz(): void {
    const [c, x] = tuval(512, 512);
    x.fillStyle = '#FFF4DF';
    x.fillRect(0, 0, 512, 512);
    x.translate(256, 256);
    x.fillStyle = x.strokeStyle = '#3A2016';
    for (let i = 0; i < 60; i++) {
      x.save();
      x.rotate((i / 60) * Math.PI * 2);
      x.fillRect(i % 5 ? -1.5 : -4, -238, i % 5 ? 3 : 8, i % 5 ? 11 : 20);
      x.restore();
    }
    x.font = "700 62px 'Baloo 2', sans-serif";
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillText(String(i), Math.sin(a) * 180, -Math.cos(a) * 180 + 5); }
    this.kadran.map = dokuYap(c);
    this.kadran.needsUpdate = true;
  }

  private sardunya(g: THREE.Group): THREE.Object3D[] {
    const r = rastgele(77);
    // Yağ tenekesinden saksı.
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.5, 36), mal(0xf6b840, 0.4));
    s.position.y = 0.25;
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.274, 0.274, 0.2, 36, 1, true), mal(0xbe4228, 0.45));
    e.position.y = 0.25;
    g.add(s, e);
    for (const y of [0.02, 0.5]) {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.272, 0.014, 8, 40), mal(0xc9ccd0, 0.3, 1));
      h.rotation.x = Math.PI / 2;
      h.position.y = y;
      g.add(h);
    }
    const tp = new THREE.Mesh(new THREE.CircleGeometry(0.262, 30), mal(0x3a2419, 1));
    tp.rotation.x = -Math.PI / 2;
    tp.position.y = 0.505;
    g.add(tp);
    const yes = [mal(0x55803c, 0.75), mal(0x6b9447, 0.75)], sap = mal(0x5d7a3a, 0.8), yg = new THREE.SphereGeometry(1, 14, 8), cg = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 0.08 + Math.sqrt(i / 34) * 0.27, y = new THREE.Mesh(yg, yes[i % 2]);
      y.scale.set(0.095 + r() * 0.02, 0.018, 0.09);
      y.position.set(Math.cos(a) * R, 0.62 + (0.35 - R) * 0.55 + r() * 0.1, Math.sin(a) * R);
      y.rotation.set(Math.sin(a) * 0.7 + 0.15, 0, -Math.cos(a) * 0.7);
      g.add(y);
    }
    const cic = [mal(0xd8402f, 0.6), mal(0xe8604c, 0.6)];
    for (const [x, y, z] of [[-0.17, 1.0, 0.1], [0.1, 1.13, 0.02], [0.24, 0.93, 0.12]] as N3[]) {
      g.add(new THREE.Mesh(boru([[x * 0.3, 0.52, z * 0.3], [x * 0.8, 0.75, z], [x, y, z]], 0.012, 10), sap));
      for (let i = 0; i < 16; i++) {
        const c = new THREE.Mesh(cg, cic[i % 2]), u = 1 - (i / 15) * 1.5, q = Math.sqrt(Math.max(0, 1 - u * u)), a = i * 2.4;
        c.position.set(x + Math.cos(a) * q * 0.085, y + u * 0.06, z + Math.sin(a) * q * 0.085);
        c.scale.setScalar(0.04);
        g.add(c);
      }
    }
    return [];
  }

  /** Duvara asılan çerçeve; içi verilen tuvaldir. */
  private cerceve(g: THREE.Group, w: number, h: number, c: HTMLCanvasElement, m: THREE.Material): void {
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(new RoundedBoxGeometry(w + 0.14, 0.08, 0.09, 3, 0.02), m), b = new THREE.Mesh(new RoundedBoxGeometry(0.08, h + 0.14, 0.09, 3, 0.02), m);
      a.position.set(0, s * (h / 2 + 0.03), 0.045);
      b.position.set(s * (w / 2 + 0.03), 0, 0.045);
      g.add(a, b);
    }
    const y = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: dokuYap(c), roughness: 0.75 }));
    y.position.z = 0.03;
    g.add(y);
  }

  /** Yazı okunmaz: karalama satırlar her dilde aynıdır. */
  private belge(g: THREE.Group): THREE.Object3D[] {
    const [c, x] = tuval(640, 480), r = rastgele(12);
    x.fillStyle = '#F8E8C6';
    x.fillRect(0, 0, 640, 480);
    x.strokeStyle = '#B97A1C';
    x.lineWidth = 7;
    x.strokeRect(26, 26, 588, 428);
    x.lineWidth = 2;
    x.strokeRect(38, 38, 564, 404);
    x.strokeStyle = '#3A2016';
    x.lineCap = x.lineJoin = 'round';
    const karala = (x0: number, y: number, w: number, boy: number, kalin: number) => {
      x.lineWidth = kalin;
      x.beginPath();
      x.moveTo(x0, y);
      for (let q = 0; q < w; q += boy * 0.55) x.quadraticCurveTo(x0 + q + boy * 0.1, y - boy * (0.5 + r()), x0 + q + boy * 0.55, y + (r() - 0.5) * boy * 0.3);
      x.stroke();
    };
    karala(150, 130, 340, 46, 8);
    for (let i = 0; i < 3; i++) karala(110, 212 + i * 42, i === 2 ? 270 : 420, 17, 4);
    karala(110, 392, 150, 34, 4);
    x.fillStyle = '#BE4228';
    x.beginPath();
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, R = i % 2 ? 62 : 54; x.lineTo(505 + Math.cos(a) * R, 356 + Math.sin(a) * R); }
    x.fill();
    x.strokeStyle = '#F8E8C6';
    x.lineWidth = 5;
    x.beginPath();
    x.arc(505, 356, 38, 0, 7);
    x.moveTo(488, 356);
    x.lineTo(501, 370);
    x.lineTo(524, 341);
    x.stroke();
    this.cerceve(g, 1.06, 0.8, c, PIRINC());
    g.rotation.z = -0.03;
    return [];
  }

  private lamba(g: THREE.Group): THREE.Object3D[] {
    const m = mal(0x2f5d8a, 0.35, 0.1), p = PIRINC();
    g.add(new THREE.Mesh(lathe([[0, 0], [0.3, 0], [0.31, 0.04], [0.24, 0.085], [0.05, 0.1], [0, 0.1]]), m));
    g.add(new THREE.Mesh(boru([[0, 0.08, 0], [-0.03, 0.6, 0], [0, 1.1, 0], [0.18, 1.42, 0.05], [0.42, 1.42, 0.12]], 0.026, 40), p));
    const b = new THREE.Group();
    b.add(new THREE.Mesh(lathe([[0, 0.2], [0.05, 0.2], [0.07, 0.12], [0.16, 0.05], [0.29, -0.13], [0.3, -0.15]], 44), mal(0x2f5d8a, 0.35, 0.1, { side: THREE.DoubleSide })));
    const ag = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 8, 44), p);
    ag.rotation.x = Math.PI / 2;
    ag.position.y = -0.15;
    const am = new THREE.Mesh(new THREE.SphereGeometry(0.095, 22, 16), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffcf7a, emissiveIntensity: 1.9 }));
    am.position.y = -0.09;
    b.add(ag, am);
    b.position.set(0.47, 1.33, 0.14);
    b.rotation.set(0.12, 0, 0.16);
    g.add(b);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: isikLekesi(), color: 0xffc870, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending }));
    h.scale.setScalar(1.5);
    h.position.set(0.47, 1.1, 0.25);
    g.add(h);
    return [h];
  }

  private kilim(g: THREE.Group): THREE.Object3D[] {
    const [c, x] = tuval(1024, 480);
    x.fillStyle = '#7A2015';
    x.fillRect(0, 0, 1024, 480);
    // Dokuma: her motif basamaklı kenarla çizilir.
    const B = 8, bas = (cx: number, cy: number, w: number, h: number, renk: string) => {
      x.fillStyle = renk;
      for (let y = -h; y < h; y += B) { const g2 = Math.round((w * (1 - Math.abs(y + B / 2) / h)) / B) * B; x.fillRect(cx - g2, cy + y, g2 * 2, B); }
    };
    for (const y of [0, 424]) {
      x.fillStyle = '#FFF0D6';
      x.fillRect(0, y, 1024, 56);
      for (let i = 0; i < 16; i++) bas(32 + i * 64, y + 28, 28, 24, i % 2 ? '#2F5D8A' : '#BE4228');
    }
    for (const y of [56, 408]) { x.fillStyle = '#F6B840'; x.fillRect(0, y, 1024, 16); }
    for (let i = 0; i < 4; i++) {
      const cx = 128 + i * 256;
      bas(cx, 240, 120, 152, '#F6B840');
      bas(cx, 240, 96, 122, i % 2 ? '#2F5D8A' : '#3A2016');
      bas(cx, 240, 64, 82, '#FFF0D6');
      bas(cx, 240, 36, 46, '#BE4228');
      if (i < 3) for (const y of [136, 344]) bas(cx + 128, y, 40, 48, '#5F7A3C');
    }
    x.globalAlpha = 0.1;
    x.fillStyle = '#200';
    for (let y = 0; y < 480; y += 4) x.fillRect(0, y, 1024, 1.6);
    const w = 3.3, h = 1.25, p = new THREE.PlaneGeometry(w, h, 40, 6), q = p.attributes.position;
    for (let i = 0; i < q.count; i++) q.setZ(i, 0.07 + Math.sin(q.getX(i) * 5) * 0.022 * (0.6 - q.getY(i) / h));
    p.computeVertexNormals();
    const k = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ map: dokuYap(c), roughness: 0.98, side: THREE.DoubleSide }));
    k.position.y = -h / 2 - 0.03;
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, w + 0.25, 14), CEVIZ());
    cb.rotation.z = Math.PI / 2;
    cb.position.z = 0.09;
    g.add(k, cb);
    for (const s of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 14), PIRINC());
      t.position.set(s * (w / 2 + 0.14), 0, 0.09);
      g.add(t);
    }
    return [];
  }

  private takvim(g: THREE.Group): THREE.Object3D[] {
    const a = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.98, 0.05, 3, 0.03), mal(0x86261a, 0.55));
    a.position.set(0, -0.37, 0.03);
    const ust = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.09, 0.09, 3, 0.02), PIRINC());
    ust.position.set(0, -0.02, 0.09);
    const blok = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.74, 0.07, 2, 0.01), mal(0xf3e4c8, 0.95));
    blok.position.set(0, -0.42, 0.085);
    this.takvimM = new THREE.MeshStandardMaterial({ roughness: 0.9 });
    const y = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.73), this.takvimM);
    y.position.set(0, -0.42, 0.1225);
    g.add(a, ust, blok, y);
    return [];
  }
  private takvimYaz(d: Date): void {
    const a = d.toDateString();
    if (a === this.takvimGun) return;
    this.takvimGun = a;
    const [c, x] = tuval(330, 438), dil = this.dil();
    x.fillStyle = '#FFF8EA';
    x.fillRect(0, 0, 330, 438);
    x.textAlign = 'center';
    x.fillStyle = '#3A2016';
    x.font = "700 46px 'Baloo 2', sans-serif";
    x.fillText(d.toLocaleDateString(dil, { month: 'long' }), 165, 82, 300);
    x.fillStyle = '#BE4228';
    x.font = "800 210px 'Baloo 2', sans-serif";
    x.fillText(String(d.getDate()), 165, 290);
    x.fillStyle = '#3A2016';
    x.fillRect(40, 330, 250, 4);
    x.font = "700 40px 'Baloo 2', sans-serif";
    x.fillText(d.toLocaleDateString(dil, { weekday: 'long' }), 165, 392, 300);
    this.takvimM.map?.dispose();
    this.takvimM.map = dokuYap(c);
    this.takvimM.needsUpdate = true;
  }

  private kanarya(g: THREE.Group): THREE.Object3D[] {
    const p = PIRINC(), K = this.kafes;
    const tel = (l: N3[], r = 0.007) => K.add(new THREE.Mesh(boru(l, r, 20), p));
    tel([[0, 0.02, 0], [0, -0.12, 0], [0, -0.24, 0]], 0.012);
    const R = 0.34;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      tel([[0, -0.24, 0], [c * R * 0.55, -0.3, s * R * 0.55], [c * R * 0.95, -0.47, s * R * 0.95], [c * R, -0.65, s * R], [c * R, -1.06, s * R]]);
    }
    for (const [y, r] of [[-0.62, 0.012], [-0.86, 0.009], [-1.06, 0.016]]) {
      const h = new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, 44), p);
      h.rotation.x = Math.PI / 2;
      h.position.y = y;
      K.add(h);
    }
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R - 0.01, 0.07, 40), mal(0xbe4228, 0.45));
    tb.position.y = -1.1;
    const tn = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, R * 1.95, 10), CEVIZ());
    tn.rotation.z = Math.PI / 2;
    tn.position.y = -0.9;
    K.add(tb, tn);
    const sari = mal(0xf9cc3e, 0.8), top = (m: THREE.Material, x: number, y: number, z: number, a: number, b: number, c: number, rx = 0) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m);
      k.position.set(x, y, z);
      k.scale.set(a, b, c);
      k.rotation.x = rx;
      this.kus.add(k);
    };
    top(sari, 0, 0, 0, 0.085, 0.12, 0.095, 0.35);
    top(sari, 0, 0.13, 0.045, 0.068, 0.066, 0.068);
    top(mal(0xe0a52a, 0.85), 0, -0.12, -0.09, 0.03, 0.12, 0.018, 0.55);
    for (const s of [-1, 1]) {
      top(mal(0xe0a52a, 0.85), s * 0.078, -0.01, -0.015, 0.018, 0.09, 0.055, 0.4);
      top(mal(0x1b1412, 0.2), s * 0.048, 0.15, 0.093, 0.012, 0.013, 0.01);
    }
    const ga = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.055, 12), mal(0xe8804a, 0.6));
    ga.position.set(0, 0.125, 0.128);
    ga.rotation.x = Math.PI / 2;
    this.kus.add(ga);
    renkleriPisir(this.kus);
    birlestir(this.kus);
    this.kus.traverse((o) => { o.castShadow = true; });
    renkleriPisir(K);
    birlestir(K);
    this.kus.position.set(0, -0.79, 0);
    this.kus.rotation.y = 0.5;
    K.add(this.kus);
    g.add(K);
    return [K];
  }

  private heykel(g: THREE.Group): THREE.Object3D[] {
    const p = PIRINC(), k = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.16, 0.46, 4, 0.03), CEVIZ());
    k.position.y = 0.08;
    const pl = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.07, 0.012, 2, 0.005), p);
    pl.position.set(0, 0.08, 0.233);
    g.add(k, pl);
    const top = (x: number, y: number, z: number, a: number, b: number, c: number, rz = 0) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), p);
      m.position.set(x, y, z);
      m.scale.set(a, b, c);
      m.rotation.z = rz;
      g.add(m);
    };
    // Yandan duruş: gövde solda, boyun sağda yükselir.
    for (const s of [-1, 1]) {
      g.add(new THREE.Mesh(boru([[-0.02, 0.5, s * 0.06], [0.03, 0.36, s * 0.065], [-0.02, 0.17, s * 0.065]], 0.021, 16), p));
      for (const a of [-0.5, 0, 0.5]) g.add(new THREE.Mesh(boru([[-0.02, 0.172, s * 0.065], [0.04, 0.172, s * 0.065 + a * 0.05], [0.09, 0.168, s * 0.065 + a * 0.09]], 0.013, 6), p));
    }
    top(-0.04, 0.6, 0, 0.23, 0.16, 0.155, 0.12);
    top(-0.21, 0.54, 0, 0.1, 0.13, 0.09, -0.4);
    g.add(new THREE.Mesh(boru([[0.11, 0.62, 0], [0.19, 0.74, 0], [0.17, 0.9, 0], [0.2, 1.04, 0]], 0.042, 30), p));
    top(0.225, 1.06, 0, 0.075, 0.062, 0.058);
    const ga = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 16), p);
    ga.position.set(0.32, 1.045, 0);
    ga.rotation.z = -Math.PI / 2 - 0.12;
    ga.scale.z = 1.2;
    g.add(ga);
    for (let i = 0; i < 5; i++) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.09, 6), p);
      t.position.set(0.17 + i * 0.022, 1.14 - Math.abs(i - 2) * 0.006, 0);
      t.rotation.z = 0.5 - i * 0.22;
      g.add(t);
    }
    g.rotation.y = -0.35;
    return [];
  }
}
