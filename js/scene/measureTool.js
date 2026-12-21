import * as THREE from 'three';

export function createMeasureTool({
  scene,
  camera,
  domElement,
  button,
  card,
  details,
  clearButton,
  getModelRoots
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const marks = new THREE.Group();
  const pointGeometry = new THREE.SphereGeometry(0.24, 16, 12);
  const pointMaterial = new THREE.MeshBasicMaterial({ color: 0xffd166, depthTest: false });
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffd166, depthTest: false });
  let active = false;
  let points = [];

  scene.add(marks);

  function updateCard() {
    card.hidden = !active && points.length === 0;
    if (points.length === 0) details.textContent = 'Klikk på modellen for å velge første punkt.';
  }

  function clearMarks() {
    for (const mark of marks.children) {
      if (mark.geometry !== pointGeometry) mark.geometry.dispose();
    }
    marks.clear();
    points = [];
    updateCard();
  }

  function addPoint(point) {
    const marker = new THREE.Mesh(pointGeometry, pointMaterial);
    marker.position.copy(point);
    marker.renderOrder = 20;
    marks.add(marker);
  }

  function showMeasurement() {
    const [start, end] = points;
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    const line = new THREE.Line(lineGeometry, lineMaterial);
    line.renderOrder = 19;
    marks.add(line);

    const distance = start.distanceTo(end);
    const deltaY = end.y - start.y;
    const horizontalDistance = Math.hypot(end.x - start.x, end.z - start.z);
    const angle = THREE.MathUtils.radToDeg(Math.atan2(Math.abs(deltaY), horizontalDistance));
    const signedDelta = deltaY >= 0 ? `+${deltaY.toFixed(2)}` : deltaY.toFixed(2);
    details.textContent = `Avstand ${distance.toFixed(2)} m · ΔY ${signedDelta} m · Helning ${angle.toFixed(1)}°`;
  }

  function handleClick(event) {
    if (!active) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const rect = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const roots = getModelRoots().filter(Boolean);
    const hit = raycaster.intersectObjects(roots, true).find(result => result.object.isMesh);
    if (!hit) return;

    if (points.length === 2) clearMarks();
    points.push(hit.point.clone());
    addPoint(hit.point);
    if (points.length === 2) showMeasurement();
    else details.textContent = 'Punkt 1 valgt — klikk for å velge punkt 2.';
    card.hidden = false;
  }

  function setActive(value) {
    active = Boolean(value);
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
    updateCard();
  }

  button.addEventListener('click', () => setActive(!active));
  clearButton.addEventListener('click', clearMarks);
  domElement.addEventListener('click', handleClick, true);

  return {
    isActive: () => active,
    setActive,
    clear: clearMarks
  };
}
