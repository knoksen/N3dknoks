import * as THREE from 'three';

export function createBimInspector({
  camera,
  domElement,
  card,
  closeButton,
  getModelRoot,
  isModelActive,
  isMeasureActive,
  refreshModel
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let highlightedMesh = null;
  let originalMaterials = null;
  let highlightMaterials = [];

  const nameElement = card.querySelector('[data-bim-name]');
  const materialElement = card.querySelector('[data-bim-material]');
  const dimensionsElement = card.querySelector('[data-bim-dimensions]');
  const propertiesElement = card.querySelector('[data-bim-properties]');

  function restoreHighlight() {
    if (!highlightedMesh || !originalMaterials) return;
    highlightedMesh.material = originalMaterials;
    for (const material of highlightMaterials) material.dispose();
    highlightedMesh = null;
    originalMaterials = null;
    highlightMaterials = [];
    refreshModel();
  }

  function clearSelection() {
    restoreHighlight();
    card.hidden = true;
  }

  function highlight(mesh) {
    restoreHighlight();
    highlightedMesh = mesh;
    originalMaterials = mesh.material;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    highlightMaterials = materials.map(material => {
      const clone = material.clone();
      clone.clippingPlanes = material.clippingPlanes;
      if (clone.emissive) {
        clone.emissive.setHex(0x63420b);
        clone.emissiveIntensity = Math.max(clone.emissiveIntensity ?? 0, 0.18);
      } else if (clone.color) {
        clone.color.lerp(new THREE.Color(0xffd166), 0.16);
      }
      return clone;
    });
    mesh.material = Array.isArray(originalMaterials) ? highlightMaterials : highlightMaterials[0];
    refreshModel();
  }

  function stringifyProperties(value) {
    const seen = new WeakSet();
    return JSON.stringify(value, (key, entry) => {
      if (typeof entry !== 'object' || entry === null) return entry;
      if (seen.has(entry)) return '[Sirkulær referanse]';
      seen.add(entry);
      return entry;
    }, 2);
  }

  function showProperties(mesh) {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const materialNames = materials.map(material => material?.name || 'Uten navn');
    const size = new THREE.Vector3();
    new THREE.Box3().setFromObject(mesh).getSize(size);
    const properties = {
      userData: mesh.userData ?? {},
      materials: materials.map(material => ({
        name: material?.name || '',
        userData: material?.userData ?? {}
      }))
    };

    nameElement.textContent = mesh.name || '(uten navn)';
    materialElement.textContent = materialNames.join(', ');
    dimensionsElement.textContent = `B ${size.x.toFixed(2)} × D ${size.z.toFixed(2)} × H ${size.y.toFixed(2)} m`;
    propertiesElement.textContent = Object.values(properties.userData).length
      || properties.materials.some(material => Object.keys(material.userData).length)
      ? stringifyProperties(properties)
      : 'Ingen userData/extras-egenskaper.';
    card.hidden = false;
  }

  function handleClick(event) {
    if (!isModelActive() || isMeasureActive()) return;
    event.stopImmediatePropagation();

    const root = getModelRoot();
    if (!root) {
      clearSelection();
      return;
    }

    const rect = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(root, true).find(result => result.object.isMesh);
    if (!hit) {
      clearSelection();
      return;
    }

    highlight(hit.object);
    showProperties(hit.object);
  }

  closeButton.addEventListener('click', clearSelection);
  domElement.addEventListener('click', handleClick);

  return { clearSelection };
}
