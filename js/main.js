import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildings } from './data/buildings.js';
import { addBox, addCone, addCyl, addGround, mat } from './scene/textures.js';
import { buildInteriorHall } from './scene/interior.js';
import { buildExterior } from './scene/exterior.js';
import { createClimateEffects, snowCoefficient } from './scene/climate.js';
import { createSectionBox } from './scene/sectionBox.js';
import { createMeasureTool } from './scene/measureTool.js';
import { createBimInspector } from './ui/bimInspector.js';
import { createRoleplay } from './ui/roleplay.js';
import { createPersistence } from './ui/persistence.js';

const persistence = createPersistence();

const scene = new THREE.Scene();
const climateEffects = createClimateEffects(scene);
scene.background = new THREE.Color(0x1b2838);
scene.fog = new THREE.FogExp2(0x1b2838, 0.0046);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.2, 800);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.localClippingEnabled = true;
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.getElementById('canvas-container').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
const orbitKeysEnabled = controls.enableKeys;

const hemi = new THREE.HemisphereLight(0xb8d4f0, 0x3b4238, 0.78);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffdfb0, 2.3);
sun.position.set(-60, 72, 48);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -75; sun.shadow.camera.right = 75;
sun.shadow.camera.top = 75; sun.shadow.camera.bottom = -75;
scene.add(sun);

const rim = new THREE.DirectionalLight(0x88b4e6, 0.5);
rim.position.set(55, 35, -55);
scene.add(rim);

const exteriorGroup = new THREE.Group();
const interiorGroup = new THREE.Group();
const customGroup = new THREE.Group();
const hotspotGroup = new THREE.Group();
scene.add(exteriorGroup, interiorGroup, customGroup, hotspotGroup);
interiorGroup.visible = false;
customGroup.visible = false;
hotspotGroup.visible = false;

function clearGroup(group) {
  while (group.children.length > 0) group.remove(group.children[0]);
}
function clearAll() {
  clearGroup(exteriorGroup);
  clearGroup(interiorGroup);
}
const helpers = { mat, addBox, addCyl, addCone, addGround };

let activeB = buildings[0];
const validTabs = new Set(['overview', 'struct', 'energy', 'research', 'documents']);
let activeTab = validTabs.has(persistence.getSetting('activeTab')) ? persistence.getSetting('activeTab') : 'overview';
let activeHotspot = null;
let activeProjectKey = `building:${activeB.id}`;
let isInside = false;
let isCustom = false;
let customModelRoot = null;
let walkMode = false;
let walkEyeHeight = 3.5;
let hotspotsEnabled = persistence.getSetting('hotspotsEnabled', true) !== false;
const projectData = new Map();
const walkKeys = new Set();
const walkKeyDirections = new Map([
  ['w', 'forward'], ['arrowup', 'forward'],
  ['s', 'backward'], ['arrowdown', 'backward'],
  ['a', 'left'], ['arrowleft', 'left'],
  ['d', 'right'], ['arrowright', 'right']
]);
const clampSetting = (value, min, max, fallback) => (Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback);
let windSpeed = clampSetting(persistence.getSetting('windSpeed'), 0, 40, 16);
let snowDepth = clampSetting(persistence.getSetting('snowDepth'), 0, 200, 45);
let customCamPos = new THREE.Vector3(35, 22, 35);
let customCamTarget = new THREE.Vector3(0, 8, 0);
let camGoalPos = null, camGoalTarget = null;

const listEl = document.getElementById('building-list');
const tabContentEl = document.getElementById('tab-content');
const btnInterior = document.getElementById('btn-interior');
const walkToggle = document.getElementById('btn-walk');
const walkHelp = document.getElementById('walk-help');
const hotspotTooltip = document.getElementById('hotspot-tooltip');
const hotspotToggle = document.getElementById('btn-hotspots');
const gltfLoader = new GLTFLoader();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const previewDialog = document.getElementById('document-preview');
const previewTitle = document.getElementById('document-preview-title');
const previewMeta = document.getElementById('document-preview-meta');
const previewContent = document.getElementById('document-preview-content');
const sectionBox = createSectionBox({
  renderer,
  button: document.getElementById('btn-section-box'),
  panel: document.getElementById('section-controls'),
  closeButton: document.getElementById('section-controls-close'),
  sliders: {
    x: document.getElementById('section-x'),
    y: document.getElementById('section-y'),
    z: document.getElementById('section-z')
  },
  resetButton: document.getElementById('section-reset')
});
const measureTool = createMeasureTool({
  scene,
  camera,
  domElement: renderer.domElement,
  button: document.getElementById('btn-measure'),
  card: document.getElementById('measure-card'),
  details: document.getElementById('measure-details'),
  clearButton: document.getElementById('measure-clear'),
  getModelRoots: () => [getCurrentModelRoot()]
});
const bimInspector = createBimInspector({
  camera,
  domElement: renderer.domElement,
  card: document.getElementById('bim-inspector'),
  closeButton: document.getElementById('bim-inspector-close'),
  getModelRoot: () => customModelRoot,
  isModelActive: () => isCustom && Boolean(customModelRoot),
  isMeasureActive: () => measureTool.isActive(),
  refreshModel: () => sectionBox.setModel(customModelRoot)
});
const roleplay = createRoleplay({
  container: document.getElementById('roleplay-root'),
  onNavigate: navigateRoleplay
});

const glowCanvas = document.createElement('canvas');
glowCanvas.width = 128;
glowCanvas.height = 128;
const glowContext = glowCanvas.getContext('2d');
const glowGradient = glowContext.createRadialGradient(64, 64, 2, 64, 64, 64);
glowGradient.addColorStop(0, 'rgba(255, 247, 205, 1)');
glowGradient.addColorStop(0.18, 'rgba(255, 190, 75, 0.8)');
glowGradient.addColorStop(1, 'rgba(255, 151, 34, 0)');
glowContext.fillStyle = glowGradient;
glowContext.fillRect(0, 0, 128, 128);
const glowTexture = new THREE.CanvasTexture(glowCanvas);
glowTexture.colorSpace = THREE.SRGBColorSpace;
const glowMaterial = new THREE.SpriteMaterial({
  map: glowTexture,
  transparent: true,
  depthWrite: false
});
const hotspotCoreGeometry = new THREE.SphereGeometry(0.32, 16, 16);
const hotspotCoreMaterial = new THREE.MeshBasicMaterial({ color: 0xffd77a });

function getCurrentModelRoot() {
  if (isCustom) return customModelRoot;
  return isInside ? interiorGroup : exteriorGroup;
}

function navigateRoleplay(destination) {
  if (activeB.id !== 'nidaros' || isCustom) return;
  if (isInside) {
    isInside = false;
    activeHotspot = null;
    renderHotspots();
    applyViewMode(false);
  }

  const hotspotNames = {
    westfront: 'Rosevindu',
    nave: 'Strebebue',
    octagon: 'Oktogonen'
  };
  const hotspot = activeB.hotspots.exterior.find(item => item.name === hotspotNames[destination]);
  const position = hotspot?.position ?? [6, 35, 0];
  const cameraOffset = hotspot?.cameraOffset ?? [13, 9, 18];
  camGoalPos = new THREE.Vector3(...position).add(new THREE.Vector3(...cameraOffset));
  camGoalTarget = new THREE.Vector3(...position);
  updateWalkModeUI();
}

function renderTab() {
  if (activeTab === 'documents') {
    renderDocumentsTab();
  } else if (isCustom) {
    const heading = document.createElement('h3');
    heading.textContent = 'Lastet inn lokalt';
    const description = document.createElement('p');
    description.textContent = `Modellen ${document.getElementById('b-title').textContent} er lastet inn og sentrert automatisk.`;
    tabContentEl.replaceChildren(heading, description);
  } else {
    tabContentEl.innerHTML = activeB.tabs[activeTab];
    if (activeHotspot && activeHotspot.tab === activeTab) {
      const heading = document.createElement('h3');
      heading.textContent = `${activeHotspot.name} · Teknisk detalj`;
      const description = document.createElement('p');
      description.textContent = activeHotspot.description;
      tabContentEl.append(heading, description);
    }
    if (activeTab === 'struct') {
      tabContentEl.append(createClimateSimulatorPanel());
    }
  }
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === activeTab));
  updateClimateScene();
}

function getActiveProject() {
  let project = projectData.get(activeProjectKey);
  if (!project) {
    project = { notes: persistence.getNotes(activeProjectKey), documents: [] };
    projectData.set(activeProjectKey, project);
  }
  return project;
}

function renderDocumentsTab() {
  const project = getActiveProject();
  const section = document.createElement('section');
  section.className = 'documents-panel';

  const heading = document.createElement('h3');
  heading.textContent = 'Prosjektdokumenter';
  section.append(heading);

  const dropzone = document.createElement('div');
  dropzone.className = 'documents-dropzone';
  dropzone.tabIndex = 0;
  dropzone.setAttribute('role', 'group');
  dropzone.setAttribute('aria-label', 'Slipp PDF-er eller bilder her');

  const prompt = document.createElement('span');
  prompt.textContent = 'Slipp fasader, snitt eller knutepunktdetaljer her';
  const fileInput = document.createElement('input');
  fileInput.className = 'documents-file-input';
  fileInput.type = 'file';
  fileInput.accept = 'application/pdf,image/*';
  fileInput.multiple = true;
  fileInput.setAttribute('aria-label', 'Velg PDF-er eller bilder');
  const browseButton = document.createElement('button');
  browseButton.className = 'ctrl-btn';
  browseButton.type = 'button';
  browseButton.textContent = 'Velg dokumenter';
  browseButton.addEventListener('click', () => fileInput.click());
  const feedback = document.createElement('span');
  feedback.className = 'documents-feedback';
  feedback.setAttribute('role', 'status');
  dropzone.append(prompt, browseButton, fileInput, feedback);

  fileInput.addEventListener('change', () => {
    addProjectDocuments(fileInput.files, project);
    fileInput.value = '';
  });
  dropzone.addEventListener('dragenter', event => {
    event.preventDefault();
    event.stopPropagation();
    overlay.classList.remove('show');
    dragDepth = 0;
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragover', event => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', event => {
    if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('is-dragover');
  });
  dropzone.addEventListener('drop', event => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.remove('is-dragover');
    addProjectDocuments(event.dataTransfer.files, project);
  });
  section.append(dropzone);

  const notes = document.createElement('div');
  notes.className = 'documents-notes';
  const notesLabel = document.createElement('label');
  notesLabel.htmlFor = 'project-notes';
  notesLabel.textContent = 'Prosjektnotater';
  const notesInput = document.createElement('textarea');
  notesInput.id = 'project-notes';
  notesInput.placeholder = 'Skriv notater knyttet til denne modellen …';
  notesInput.value = project.notes;
  const projectKey = activeProjectKey;
  notesInput.addEventListener('input', () => {
    project.notes = notesInput.value;
    persistence.setNotes(projectKey, notesInput.value);
  });
  notes.append(notesLabel, notesInput);
  section.append(notes);

  const documentsList = document.createElement('div');
  documentsList.className = 'documents-list';
  if (project.documents.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'documents-empty';
    emptyMessage.textContent = 'Ingen dokumenter lagt til ennå.';
    documentsList.append(emptyMessage);
  } else {
    for (const documentRecord of project.documents) {
      const row = document.createElement('div');
      row.className = 'document-item';
      const openButton = document.createElement('button');
      openButton.className = 'document-open';
      openButton.type = 'button';
      openButton.title = `Forhåndsvis ${documentRecord.file.name}`;
      const name = document.createElement('strong');
      name.textContent = documentRecord.file.name;
      const details = document.createElement('small');
      details.textContent = `${documentRecord.kind === 'pdf' ? 'PDF' : 'Bilde'} · ${formatFileSize(documentRecord.file.size)}`;
      openButton.append(name, details);
      openButton.addEventListener('click', () => openDocumentPreview(documentRecord));

      const removeButton = document.createElement('button');
      removeButton.className = 'document-remove';
      removeButton.type = 'button';
      removeButton.textContent = 'Fjern';
      removeButton.setAttribute('aria-label', `Fjern ${documentRecord.file.name}`);
      removeButton.addEventListener('click', () => {
        URL.revokeObjectURL(documentRecord.url);
        project.documents = project.documents.filter(item => item !== documentRecord);
        renderTab();
      });
      row.append(openButton, removeButton);
      documentsList.append(row);
    }
  }
  section.append(documentsList);

  const exportButton = document.createElement('button');
  exportButton.className = 'ctrl-btn documents-export';
  exportButton.type = 'button';
  exportButton.textContent = 'Eksporter prosjektdata (JSON)';
  exportButton.addEventListener('click', exportProjectData);
  section.append(exportButton);
  tabContentEl.replaceChildren(section);
}

function addProjectDocuments(files, project) {
  const added = [];
  const rejected = [];
  for (const file of files) {
    const kind = getDocumentKind(file);
    if (!kind) {
      rejected.push(file.name);
      continue;
    }
    project.documents.push({
      file,
      kind,
      url: URL.createObjectURL(file),
      addedAt: new Date().toISOString()
    });
    added.push(file.name);
  }
  const message = rejected.length
    ? `La til ${added.length}; støtter kun PDF og bilder. Ignorert: ${rejected.join(', ')}`
    : added.length ? `La til ${added.length} dokument${added.length === 1 ? '' : 'er'}.` : '';
  renderTab();
  const currentFeedback = tabContentEl.querySelector('.documents-feedback');
  if (currentFeedback) currentFeedback.textContent = message;
}

function getDocumentKind(file) {
  const name = file.name.toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (file.type.startsWith('image/') || /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(name)) return 'image';
  return null;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function openDocumentPreview(documentRecord) {
  previewTitle.textContent = documentRecord.file.name;
  previewMeta.textContent = `${documentRecord.kind === 'pdf' ? 'PDF-dokument' : 'Bildefil'} · ${formatFileSize(documentRecord.file.size)}`;
  const preview = documentRecord.kind === 'pdf'
    ? document.createElement('iframe')
    : document.createElement('img');
  preview.src = documentRecord.url;
  preview.title = documentRecord.file.name;
  if (preview instanceof HTMLImageElement) preview.alt = documentRecord.file.name;
  previewContent.replaceChildren(preview);
  previewDialog.showModal();
}

function exportProjectData() {
  const project = getActiveProject();
  const data = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    model: {
      id: activeProjectKey,
      name: document.getElementById('b-title').textContent,
      source: isCustom ? 'local-glb-gltf' : 'built-in'
    },
    notes: project.notes,
    drawings: project.documents.map(({ file, kind, addedAt }) => ({
      name: file.name,
      kind,
      mimeType: file.type || (kind === 'pdf' ? 'application/pdf' : 'image/*'),
      sizeBytes: file.size,
      lastModified: file.lastModified ? new Date(file.lastModified).toISOString() : null,
      addedAt
    }))
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const filename = `${document.getElementById('b-title').textContent.replace(/[^\w.-]+/g, '-')}-prosjektdata.json`;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function updateClimateScene() {
  climateEffects.setConditions({
    windSpeed,
    snowDepth,
    active: activeTab === 'struct' && !isCustom,
    inside: isInside
  });
}

function updateWalkModeUI() {
  const available = isInside || isCustom;
  walkToggle.hidden = !available;
  walkToggle.disabled = Boolean(camGoalPos);
  walkToggle.textContent = walkMode ? 'Avslutt gå rundt' : 'Gå rundt (WASD)';
  walkToggle.classList.toggle('active', walkMode);
  walkToggle.setAttribute('aria-pressed', String(walkMode));
  walkHelp.hidden = !walkMode;
}

function constrainWalkHeight() {
  camera.position.y = walkEyeHeight;
}

function setWalkMode(enabled) {
  const nextMode = enabled && (isInside || isCustom) && !camGoalPos;
  if (nextMode === walkMode) {
    updateWalkModeUI();
    return;
  }

  walkMode = nextMode;
  walkKeys.clear();
  controls.enableKeys = walkMode ? false : orbitKeysEnabled;

  if (walkMode) {
    const previousHeight = camera.position.y;
    walkEyeHeight = THREE.MathUtils.clamp(previousHeight, 1.7, 4);
    camera.position.y = walkEyeHeight;
    if (isCustom) controls.target.y = walkEyeHeight;
    else controls.target.y += walkEyeHeight - previousHeight;
    controls.update();
    constrainWalkHeight();
  }
  updateWalkModeUI();
}

function updateWalkMovement(delta) {
  if (!walkMode || camGoalPos) return;

  const forwardAmount = Number(walkKeys.has('forward')) - Number(walkKeys.has('backward'));
  const strafeAmount = Number(walkKeys.has('right')) - Number(walkKeys.has('left'));
  if (forwardAmount === 0 && strafeAmount === 0) return;

  const forward = camera.getWorldDirection(new THREE.Vector3());
  forward.y = 0;
  if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const movement = forward.multiplyScalar(forwardAmount).addScaledVector(right, strafeAmount);
  movement.normalize().multiplyScalar(8 * Math.min(delta, 0.05));
  camera.position.add(movement);
  controls.target.add(movement);
  camera.position.y = walkEyeHeight;
}

function isTextEntryTarget(target) {
  return target instanceof HTMLElement
    && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
}

function handleWalkKeyDown(event) {
  const direction = walkKeyDirections.get(event.key.toLowerCase());
  if (!walkMode || !direction || event.altKey || event.ctrlKey || event.metaKey || isTextEntryTarget(event.target)) return;
  walkKeys.add(direction);
  event.preventDefault();
  event.stopPropagation();
}

function handleWalkKeyUp(event) {
  const direction = walkKeyDirections.get(event.key.toLowerCase());
  if (!walkMode || !direction) return;
  walkKeys.delete(direction);
  event.preventDefault();
  event.stopPropagation();
}

function createClimateSimulatorPanel() {
  const section = document.createElement('section');
  section.className = 'load-simulator';

  const title = document.createElement('h3');
  title.textContent = 'Vind- og snølast · forenklet';
  section.append(title);

  const direction = document.createElement('div');
  direction.className = 'simulator-direction';
  direction.innerHTML = '<span aria-hidden="true">→</span><span>Vind mot fasaden (forenklet retning)</span>';
  section.append(direction);

  const windControl = createSimulatorSlider({
    id: 'wind-speed-slider',
    label: 'Vindstyrke (m/s)',
    min: 0,
    max: 40,
    step: 1,
    value: windSpeed,
    format: value => `${value} m/s`,
    onInput: value => {
      windSpeed = value;
      persistence.setSetting('windSpeed', value);
      updateClimateScene();
      updateCalculation();
    }
  });
  const snowControl = createSimulatorSlider({
    id: 'snow-depth-slider',
    label: 'Snømengde (cm)',
    min: 0,
    max: 200,
    step: 1,
    value: snowDepth,
    format: value => `${value} cm`,
    onInput: value => {
      snowDepth = value;
      persistence.setSetting('snowDepth', value);
      updateClimateScene();
      updateCalculation();
    }
  });
  section.append(windControl, snowControl);

  const calculation = document.createElement('div');
  calculation.className = 'calculation-card';

  const formulaTitle = document.createElement('strong');
  formulaTitle.textContent = 'Eksempel på snølast';
  const formula = document.createElement('p');
  const roofStatus = document.createElement('p');
  roofStatus.className = 'roof-status';
  const status = document.createElement('span');
  status.className = 'load-status';
  const note = document.createElement('small');
  note.textContent = 'Illustrerende verdier, ikke dimensjonering.';
  calculation.append(formulaTitle, formula, roofStatus, status, note);
  section.append(calculation);

  function updateCalculation() {
    const mu = snowCoefficient(activeB.loads.roofSlope);
    const sk = snowDepth * 0.0196;
    const snowLoad = mu * activeB.loads.ce * activeB.loads.ct * sk;
    const color = snowLoad < 1.5 ? 'green' : snowLoad < 3 ? 'yellow' : 'red';
    const slideState = activeB.loads.roofSlope >= 60
      ? 'snøen glir av'
      : activeB.loads.roofSlope >= 30
        ? 'snø kan gli delvis av'
        : 'snø blir liggende';

    formula.textContent = `s = μ × Ce × Ct × sk = ${mu.toFixed(2)} × ${activeB.loads.ce.toFixed(2)} × ${activeB.loads.ct.toFixed(2)} × ${sk.toFixed(2)} = ${snowLoad.toFixed(2)} kN/m²`;
    roofStatus.textContent = `Takvinkel ca. ${activeB.loads.roofSlope}° · ${slideState}`;
    status.textContent = color === 'green' ? 'Grønn' : color === 'yellow' ? 'Gul' : 'Rød';
    status.className = `load-status status-${color}`;
  }
  updateCalculation();
  return section;
}

function createSimulatorSlider({ id, label, min, max, step, value, format, onInput }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'simulator-control';

  const row = document.createElement('div');
  row.className = 'slider-label';
  const labelElement = document.createElement('label');
  labelElement.htmlFor = id;
  labelElement.textContent = label;
  const output = document.createElement('strong');
  output.textContent = format(value);
  row.append(labelElement, output);

  const input = document.createElement('input');
  input.id = id;
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  input.addEventListener('input', () => {
    const nextValue = Number(input.value);
    output.textContent = format(nextValue);
    onInput(nextValue);
  });

  wrapper.append(row, input);
  return wrapper;
}

function hideHotspotTooltip() {
  hotspotTooltip.textContent = '';
  hotspotTooltip.classList.remove('show');
  renderer.domElement.style.cursor = '';
}

function findHotspot(event) {
  if (!hotspotsEnabled || isCustom) return null;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(hotspotGroup.children, true)
    .find(intersection => intersection.object.userData.hotspot);
  return hit?.object.userData.hotspot ?? null;
}

function renderHotspots() {
  clearGroup(hotspotGroup);
  const mode = isInside ? 'interior' : 'exterior';
  for (const hotspot of activeB.hotspots?.[mode] ?? []) {
    const marker = new THREE.Group();
    marker.position.set(...hotspot.position);
    if (hotspot.markerOffset) marker.position.add(new THREE.Vector3(...hotspot.markerOffset));

    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(3.2, 3.2, 1);
    glow.userData.hotspot = hotspot;
    const core = new THREE.Mesh(hotspotCoreGeometry, hotspotCoreMaterial);
    core.userData.hotspot = hotspot;
    marker.add(glow, core);
    hotspotGroup.add(marker);
  }
  hotspotGroup.visible = hotspotsEnabled && !isCustom;
  hideHotspotTooltip();
}

function showHotspotTooltip(hotspot, event) {
  hotspotTooltip.textContent = hotspot.name;
  hotspotTooltip.style.left = `${Math.max(8, Math.min(event.clientX + 14, window.innerWidth - 220))}px`;
  hotspotTooltip.style.top = `${Math.max(8, Math.min(event.clientY + 14, window.innerHeight - 48))}px`;
  hotspotTooltip.classList.add('show');
}

renderer.domElement.addEventListener('pointermove', (event) => {
  if (measureTool.isActive()) {
    hideHotspotTooltip();
    renderer.domElement.style.cursor = 'crosshair';
    return;
  }
  const hotspot = findHotspot(event);
  renderer.domElement.style.cursor = hotspot ? 'pointer' : '';
  if (hotspot) showHotspotTooltip(hotspot, event);
  else hideHotspotTooltip();
});
renderer.domElement.addEventListener('pointerleave', hideHotspotTooltip);
renderer.domElement.addEventListener('pointerdown', (event) => {
  if (measureTool.isActive()) return;
  if (findHotspot(event)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
renderer.domElement.addEventListener('click', (event) => {
  if (measureTool.isActive()) return;
  const hotspot = findHotspot(event);
  if (!hotspot) return;

  event.preventDefault();
  event.stopPropagation();
  hideHotspotTooltip();
  activeHotspot = hotspot;
  activeTab = hotspot.tab;
  renderTab();
  document.body.classList.remove('zen-mode');
  document.getElementById('btn-zen').classList.remove('active');
  camGoalPos = new THREE.Vector3(...hotspot.position).add(new THREE.Vector3(...hotspot.cameraOffset));
  camGoalTarget = new THREE.Vector3(...hotspot.position);
});

function applyViewMode(instant = false) {
  if (isCustom) {
    exteriorGroup.visible = false; interiorGroup.visible = false; customGroup.visible = true;
    sectionBox.setModel(customModelRoot);
    hotspotGroup.visible = false;
    hideHotspotTooltip();
    updateClimateScene();
    btnInterior.style.display = 'none'; controls.maxPolarAngle = Math.PI - 0.05;
    if (instant) { camera.position.copy(customCamPos); controls.target.copy(customCamTarget); controls.update(); }
    else { camGoalPos = customCamPos.clone(); camGoalTarget = customCamTarget.clone(); }
    updateWalkModeUI();
    return;
  }
  btnInterior.style.display = 'inline-block'; customGroup.visible = false;
  exteriorGroup.visible = !isInside; interiorGroup.visible = isInside;
  btnInterior.textContent = isInside ? 'Gå ut av bygget' : 'Gå inn i bygget';
  btnInterior.classList.toggle('active', isInside);
  controls.maxPolarAngle = isInside ? Math.PI - 0.1 : Math.PI / 2 - 0.02;
  sectionBox.setModel(isInside ? interiorGroup : exteriorGroup);

  const pos = isInside ? activeB.inCam : activeB.cam;
  const tgt = isInside ? activeB.inTarget : activeB.target;
  if (instant) { camera.position.set(...pos); controls.target.set(...tgt); controls.update(); }
  else { camGoalPos = new THREE.Vector3(...pos); camGoalTarget = new THREE.Vector3(...tgt); }
  updateWalkModeUI();
}

function loadBuilding(b, instant = false) {
  setWalkMode(false);
  measureTool.setActive(false);
  measureTool.clear();
  bimInspector.clearSelection();
  isCustom = false;
  customModelRoot = null;
  activeB = b;
  activeProjectKey = `building:${b.id}`;
  persistence.setSetting('lastBuildingId', b.id);
  roleplay.setVisible(b.id === 'nidaros');
  activeHotspot = null;
  clearAll();
  buildExterior(b.id, exteriorGroup, helpers);
  buildInteriorHall(b.inStyle, interiorGroup, helpers);
  climateEffects.setBuilding(b.loads);
  document.getElementById('b-title').textContent = b.name;
  document.getElementById('b-tag').textContent = `${b.loc}  •  ${b.tag}`;
  renderTab();
  renderHotspots();
  applyViewMode(instant);
  document.querySelectorAll('.b-item').forEach(btn => btn.classList.toggle('active', btn.dataset.id === b.id));
}

function loadCustomGLB(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  gltfLoader.load(url, (gltf) => {
    clearGroup(customGroup);
    measureTool.setActive(false);
    measureTool.clear();
    bimInspector.clearSelection();
    const model = gltf.scene;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3(); box.getSize(size);
    const center = new THREE.Vector3(); box.getCenter(center);
    const scale = 40 / (Math.max(size.x, size.y, size.z) || 1);
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    addGround(customGroup, 0x26313c, false);
    customGroup.add(model);
    customModelRoot = model;
    const h = (size.y * scale) * 0.45;
    customCamTarget.set(0, h, 0); customCamPos.set(42, Math.max(18, h * 2.1), 46);
    setWalkMode(false);
    isCustom = true; isInside = false;
    activeProjectKey = `model:${file.name}:${file.size}:${file.lastModified}`;
    roleplay.setVisible(false);
    activeHotspot = null;
    document.getElementById('b-tag').textContent = 'Egen BIM / 3D-modell (.glb)';
    document.getElementById('b-title').textContent = file.name.replace(/\.(glb|gltf)$/i, '');
    renderTab();
    document.querySelectorAll('.b-item').forEach(btn => btn.classList.remove('active'));
    applyViewMode(false);
    URL.revokeObjectURL(url);
  });
}

document.getElementById('file-input').addEventListener('change', (e) => {
  if (e.target.files.length > 0) loadCustomGLB(e.target.files[0]);
  e.target.value = '';
});
const overlay = document.getElementById('drop-overlay');
let dragDepth = 0;
function isOverDocumentsDropzone(target) {
  return target instanceof Element && target.closest('.documents-dropzone') !== null;
}
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  if (isOverDocumentsDropzone(e.target)) return;
  dragDepth++; overlay.classList.add('show');
});
window.addEventListener('dragleave', (e) => {
  e.preventDefault();
  if (isOverDocumentsDropzone(e.target)) return;
  dragDepth--;
  if (dragDepth <= 0) { dragDepth = 0; overlay.classList.remove('show'); }
});
window.addEventListener('dragover', (e) => { e.preventDefault(); });
window.addEventListener('drop', (e) => {
  e.preventDefault(); dragDepth = 0; overlay.classList.remove('show');
  if (isOverDocumentsDropzone(e.target)) return;
  const file = e.dataTransfer.files[0];
  if (file && /\.(glb|gltf)$/i.test(file.name)) loadCustomGLB(file);
});

buildings.forEach((b, idx) => {
  const btn = document.createElement('button');
  btn.className = 'b-item'; btn.dataset.id = b.id;
  btn.innerHTML = `<span><span class="b-num">${String(idx+1).padStart(2,'0')}</span>${b.name}</span><span class="loc">${b.loc}</span>`;
  btn.onclick = () => loadBuilding(b);
  listEl.appendChild(btn);
});

btnInterior.onclick = () => {
  setWalkMode(false);
  measureTool.setActive(false);
  measureTool.clear();
  isInside = !isInside;
  activeHotspot = null;
  renderHotspots();
  renderTab();
  applyViewMode(false);
};
walkToggle.addEventListener('click', () => setWalkMode(!walkMode));
window.addEventListener('keydown', handleWalkKeyDown, true);
window.addEventListener('keyup', handleWalkKeyUp, true);
window.addEventListener('blur', () => walkKeys.clear());
function syncHotspotToggle() {
  hotspotToggle.textContent = `Hotspots: ${hotspotsEnabled ? 'På' : 'Av'}`;
  hotspotToggle.classList.toggle('active', hotspotsEnabled);
  hotspotToggle.setAttribute('aria-pressed', String(hotspotsEnabled));
}
hotspotToggle.onclick = () => {
  hotspotsEnabled = !hotspotsEnabled;
  persistence.setSetting('hotspotsEnabled', hotspotsEnabled);
  hotspotToggle.textContent = `Hotspots: ${hotspotsEnabled ? 'På' : 'Av'}`;
  hotspotToggle.classList.toggle('active', hotspotsEnabled);
  hotspotToggle.setAttribute('aria-pressed', String(hotspotsEnabled));
  hotspotGroup.visible = hotspotsEnabled && !isCustom;
  renderer.domElement.style.cursor = '';
  hideHotspotTooltip();
};
document.querySelectorAll('.tab-btn').forEach(btn => { btn.onclick = () => { activeTab = btn.dataset.tab; persistence.setSetting('activeTab', activeTab); renderTab(); }; });
document.getElementById('document-preview-close').addEventListener('click', () => previewDialog.close());
previewDialog.addEventListener('click', event => {
  if (event.target === previewDialog) previewDialog.close();
});
document.getElementById('btn-zen').onclick = (e) => { document.body.classList.toggle('zen-mode'); e.target.classList.toggle('active'); };
document.getElementById('btn-rotate').onclick = (e) => { controls.autoRotate = !controls.autoRotate; controls.autoRotateSpeed = 0.65; e.target.classList.toggle('active', controls.autoRotate); };

const timePresets = [
  { label: 'Blåtime / Natt', bg: 0x0a101a, sunInt: 0.45, sunCol: 0x9ab8ff, hemiInt: 0.35, sunPos: [-40, 50, -30] },
  { label: 'Soloppgang', bg: 0x2b3445, sunInt: 1.7, sunCol: 0xffc899, hemiInt: 0.65, sunPos: [65, 38, 30] },
  { label: 'Kveldssol', bg: 0x1b2838, sunInt: 2.3, sunCol: 0xffdfb0, hemiInt: 0.78, sunPos: [-60, 72, 48] },
  { label: 'Klar Dag', bg: 0x7ba4cc, sunInt: 2.6, sunCol: 0xffffff, hemiInt: 1.0, sunPos: [-35, 95, 55] }
];
const timeSlider = document.getElementById('time-slider');
timeSlider.oninput = (e) => {
  const p = timePresets[+e.target.value];
  persistence.setSetting('timePreset', +e.target.value);
  document.getElementById('time-label').textContent = p.label;
  scene.background.setHex(p.bg); scene.fog.color.setHex(p.bg);
  sun.intensity = p.sunInt; sun.color.setHex(p.sunCol); sun.position.set(...p.sunPos); hemi.intensity = p.hemiInt;
};

let audioCtx = null, nodes = [], playing = false;
document.getElementById('btn-audio').onclick = (e) => {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (playing) { nodes.forEach(n => n.stop()); nodes = []; playing = false; e.target.textContent = 'Stemningslyd'; e.target.classList.remove('active'); return; }
  const g = audioCtx.createGain(); g.gain.value = 0.05; g.connect(audioCtx.destination);
  [110, 164.8, 220, 277.2].forEach(f => { const o = audioCtx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); o.start(); nodes.push(o); });
  playing = true; e.target.textContent = 'Stopp lyd'; e.target.classList.add('active');
};

document.getElementById('btn-speak').onclick = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${document.getElementById('b-title').textContent}. ${tabContentEl.innerText}`);
    u.lang = 'nb-NO'; window.speechSynthesis.speak(u);
  }
};

document.getElementById('btn-reset').onclick = () => applyViewMode(false);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const climateClock = new THREE.Clock();
const savedTimePreset = persistence.getSetting('timePreset');
if (Number.isInteger(savedTimePreset) && timePresets[savedTimePreset]) {
  timeSlider.value = String(savedTimePreset);
  timeSlider.dispatchEvent(new Event('input'));
}
syncHotspotToggle();
const savedBuilding = buildings.find(b => b.id === persistence.getSetting('lastBuildingId'));
loadBuilding(savedBuilding ?? buildings[0], true);
function animate() {
  requestAnimationFrame(animate);
  const delta = climateClock.getDelta();
  climateEffects.update(delta, climateClock.elapsedTime);
  if (camGoalPos && camGoalTarget) {
    camera.position.lerp(camGoalPos, 0.07);
    controls.target.lerp(camGoalTarget, 0.07);
    if (camera.position.distanceTo(camGoalPos) < 0.35) {
      camGoalPos = null; camGoalTarget = null;
      updateWalkModeUI();
    }
  }
  controls.update();
  if (walkMode) {
    constrainWalkHeight();
    updateWalkMovement(delta);
    controls.update();
  }
  renderer.render(scene, camera);
}
animate();
