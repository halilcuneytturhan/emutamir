/** Metalin yansıttığı atölye: kodla kurulan küçük bir ışık odası. */
import * as THREE from 'three';

export function ortamHaritasi(r: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene();
  const ic = (renk: number, guc = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(guc), side: THREE.DoubleSide });
  const kutu = (x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material) => {
    const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    k.position.set(x, y, z);
    s.add(k);
    return k;
  };
  // Oda: koyu ahşap duvarlar, sıcak tavan, tezgâh rengi zemin.
  kutu(0, 5, -8, 20, 12, 0.1, ic(0xa87450, 0.8));
  kutu(0, 5, 9, 20, 12, 0.1, ic(0x9a6a48, 1.0));
  kutu(-8, 5, 0, 0.1, 12, 18, ic(0x8a5638, 0.8));
  kutu(8, 5, 0, 0.1, 12, 18, ic(0x7a4630, 0.8));
  kutu(0, 10, 0, 20, 0.1, 18, ic(0xd9b080, 0.9));
  // Zemin: ortada tepsinin aydınlığı, çevresinde tahtalar; kenarda duvarın rengine karışır.
  // Tek renk olursa eşyanın altı parlayınca mat boya gibi durur, ufukta da keskin bir çizgi çıkar.
  const zg = new THREE.PlaneGeometry(20, 18, 160, 144).rotateX(-Math.PI / 2), zp = zg.attributes.position, zr = new Float32Array(zp.count * 3);
  const tepsi = new THREE.Color(0xffdcae).multiplyScalar(1.45), tahta = new THREE.Color(0x7a4528), duvar = new THREE.Color(0x94603f).multiplyScalar(0.8), c = new THREE.Color();
  for (let i = 0; i < zp.count; i++) {
    const x = zp.getX(i), z = zp.getZ(i), u = Math.hypot(x, z);
    c.copy(tahta).multiplyScalar(0.75 + 0.35 * Math.sin(z * 2.6) ** 2);
    c.lerp(duvar, THREE.MathUtils.smoothstep(u, 3, 8)).lerp(tepsi, 1 - THREE.MathUtils.smoothstep(u, 0.5, 2.4));
    c.toArray(zr, i * 3);
  }
  zg.setAttribute('color', new THREE.BufferAttribute(zr, 3));
  const zemin = new THREE.Mesh(zg, new THREE.MeshBasicMaterial({ vertexColors: true }));
  zemin.position.y = -1.55;
  s.add(zemin);
  // Sol pencere ve çıtaları: parlayan metalde okunan asıl biçim bu.
  const gun = ic(0xfff0d8, 13);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) kutu(-7.6, 3.4 + j * 1.9, 0.6 + i * 2.2, 0.1, 1.65, 1.95, gun);
  // Tezgâh lambası ve sağdan yumuşak dolgu.
  kutu(3.2, 8.4, 3.6, 3.4, 0.1, 2.4, ic(0xffd9a0, 9));
  kutu(7.6, 4, 2.5, 0.1, 5, 1.1, ic(0xffc58a, 3));
  kutu(-1, 3.6, 8.6, 4.5, 5, 0.1, ic(0xfff0d6, 3));
  const p = new THREE.PMREMGenerator(r);
  const t = p.fromScene(s, 0.012, 0.1, 40).texture;
  p.dispose();
  s.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  return t;
}
