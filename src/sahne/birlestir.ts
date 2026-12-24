/** Kıpırdamayan parçaları malzemesine göre tek ağda toplar; çizim çağrısını azaltır. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const onbellek = new Map<string, THREE.MeshStandardMaterial>();

/** Aynı ayarlı malzeme bir kez üretilir ki birleştirme işe yarasın. */
export function mal(color: number, roughness: number, metalness = 0, ek: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  const a = JSON.stringify([color, roughness, metalness, ek]);
  let m = onbellek.get(a);
  if (!m) onbellek.set(a, (m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...ek })));
  return m;
}

/** `ayri` listesindeki nesneler ve altları olduğu gibi kalır. */
export function birlestir(kok: THREE.Object3D, ayri: THREE.Object3D[] = []): void {
  kok.updateMatrixWorld(true);
  const ters = kok.matrixWorld.clone().invert(), kume = new Map<string, { m: THREE.Material; c: boolean; r: boolean; g: THREE.BufferGeometry[] }>();
  const sil: THREE.Mesh[] = [];
  const gez = (o: THREE.Object3D) => {
    if (ayri.includes(o)) return;
    if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && !Array.isArray(o.material) && (o.material as THREE.Material).visible) {
      const m = o.material as THREE.Material, a = `${m.uuid}${o.castShadow}${o.receiveShadow}`;
      let g = (o.geometry as THREE.BufferGeometry).clone();
      for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) g.deleteAttribute(n);
      if (g.index) g = g.toNonIndexed();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(ters, o.matrixWorld));
      if (!kume.has(a)) kume.set(a, { m, c: o.castShadow, r: o.receiveShadow, g: [] });
      kume.get(a)!.g.push(g);
      sil.push(o);
    }
    for (const c of o.children) gez(c);
  };
  gez(kok);
  for (const k of kume.values()) {
    const ag = new THREE.Mesh(mergeGeometries(k.g), k.m);
    ag.castShadow = k.c;
    ag.receiveShadow = k.r;
    kok.add(ag);
  }
  for (const m of sil) m.removeFromParent();
}
