import * as THREE from 'three';

const AXES = [
  { axis: 'x', normal: new THREE.Vector3(1, 0, 0) },
  { axis: 'y', normal: new THREE.Vector3(0, 1, 0) },
  { axis: 'z', normal: new THREE.Vector3(0, 0, 1) }
];

export function createSectionBox({ renderer, button, panel, closeButton, sliders, resetButton }) {
  renderer.localClippingEnabled = true;

  const planes = AXES.map(({ normal }) => new THREE.Plane(normal.clone(), 0));
  const originalPlanes = new Map();
  let modelRoot = null;
  let bounds = new THREE.Box3();
  let enabled = false;

  function restoreMaterials() {
    for (const [material, clippingPlanes] of originalPlanes) {
      material.clippingPlanes = clippingPlanes;
      material.needsUpdate = true;
    }
    originalPlanes.clear();
  }

  function updatePlanes() {
    AXES.forEach(({ axis }, index) => {
      const percent = Number(sliders[axis].value);
      sliders[axis].previousElementSibling.querySelector('span').textContent = `${percent}%`;
      if (bounds.isEmpty()) {
        planes[index].constant = 0;
        return;
      }
      const { min, max } = bounds;
      const range = axis === 'x'
        ? [min.x, max.x]
        : axis === 'y'
          ? [min.y, max.y]
          : [min.z, max.z];
      const coordinate = range[0] + ((percent + 100) / 200) * (range[1] - range[0]);
      planes[index].constant = -coordinate;
    });
  }

  function applyToModel() {
    if (!enabled || !modelRoot || bounds.isEmpty()) return;
    modelRoot.traverse(object => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (!material || originalPlanes.has(material)) continue;
        const existingPlanes = material.clippingPlanes ?? [];
        const basePlanes = existingPlanes.filter(plane => !planes.includes(plane));
        originalPlanes.set(material, basePlanes.length ? basePlanes : null);
        material.clippingPlanes = [...basePlanes, ...planes];
        material.needsUpdate = true;
      }
    });
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    if (enabled) {
      updatePlanes();
      applyToModel();
    } else {
      restoreMaterials();
    }
    button.classList.toggle('active', enabled);
    button.setAttribute('aria-pressed', String(enabled));
  }

  function setModel(root) {
    restoreMaterials();
    modelRoot = root;
    bounds = root ? new THREE.Box3().setFromObject(root) : new THREE.Box3();
    updatePlanes();
    applyToModel();
  }

  function reset() {
    for (const slider of Object.values(sliders)) slider.value = '-100';
    updatePlanes();
  }

  button.addEventListener('click', () => {
    if (enabled && panel.hidden) {
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      return;
    }
    const nextEnabled = !enabled;
    setEnabled(nextEnabled);
    panel.hidden = !nextEnabled;
    button.setAttribute('aria-expanded', String(nextEnabled));
  });
  closeButton.addEventListener('click', () => {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  });
  for (const slider of Object.values(sliders)) {
    slider.addEventListener('input', updatePlanes);
  }
  resetButton.addEventListener('click', reset);
  updatePlanes();

  return {
    setModel,
    setEnabled,
    reset,
    isEnabled: () => enabled
  };
}
