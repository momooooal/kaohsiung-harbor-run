// Three r128 only exposes the shared source geometry's box for an InstancedMesh.
// Include every transformed placement once, before a static model starts streaming.
export function fixedModelBounds(root) {
  root.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3(), part = new THREE.Box3();
  const placement = new THREE.Matrix4(), world = new THREE.Matrix4();
  root.traverse(object => {
    if (object.isSprite) {
      const center = object.getWorldPosition(new THREE.Vector3());
      const size = object.getWorldScale(new THREE.Vector3());
      const radius = Math.max(Math.abs(size.x), Math.abs(size.y));
      bounds.union(part.set(center.clone().addScalar(-radius), center.clone().addScalar(radius)));
      return;
    }
    const geometry = object.geometry;
    if (!geometry) return;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    if (!object.isInstancedMesh) {
      bounds.union(part.copy(geometry.boundingBox).applyMatrix4(object.matrixWorld));
      return;
    }
    for (let i = 0; i < object.count; i++) {
      object.getMatrixAt(i, placement);
      world.multiplyMatrices(object.matrixWorld, placement);
      bounds.union(part.copy(geometry.boundingBox).applyMatrix4(world));
    }
  });
  return bounds;
}
