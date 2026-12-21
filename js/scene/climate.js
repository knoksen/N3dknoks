import * as THREE from 'three';

const WIND_LINE_COUNT = 42;
const SNOWFLAKE_COUNT = 96;

function sample(index, salt = 0) {
  const value = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function snowCoefficient(slope) {
  if (slope <= 30) return 0.8;
  if (slope >= 60) return 0;
  return 0.8 * (60 - slope) / 30;
}

export function createClimateEffects(scene) {
  const windGroup = new THREE.Group();
  const snowGroup = new THREE.Group();

  const windPositions = new Float32Array(WIND_LINE_COUNT * 6);
  const windGeometry = new THREE.BufferGeometry();
  windGeometry.setAttribute('position', new THREE.BufferAttribute(windPositions, 3));
  const windLines = new THREE.LineSegments(
    windGeometry,
    new THREE.LineBasicMaterial({ color: 0x9bdcff, transparent: true, opacity: 0.68 })
  );
  windGroup.add(windLines);

  const windArrow = new THREE.ArrowHelper(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(),
    22,
    0x75d3ff,
    3.2,
    1.8
  );
  windGroup.add(windArrow);

  const snowCover = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      color: 0xf3f8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    })
  );
  snowCover.renderOrder = 2;
  snowGroup.add(snowCover);

  const snowPositions = new Float32Array(SNOWFLAKE_COUNT * 3);
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowfall = new THREE.Points(
    snowGeometry,
    new THREE.PointsMaterial({
      color: 0xf5f9ff,
      size: 0.48,
      transparent: true,
      opacity: 0.86,
      depthWrite: false
    })
  );
  snowGroup.add(snowfall);

  scene.add(windGroup, snowGroup);
  windGroup.visible = false;
  snowGroup.visible = false;

  let roofConfig = null;
  let windSpeed = 0;
  let snowDepth = 0;
  let active = false;
  let inside = false;

  function updateVisibility() {
    const exteriorActive = active && !inside;
    windGroup.visible = exteriorActive && windSpeed > 0;
    snowGroup.visible = exteriorActive && snowDepth > 0;
    snowCover.visible = snowGroup.visible && snowCoefficient(roofConfig.roofSlope) > 0;
  }

  function setBuilding(loads) {
    roofConfig = loads;
    const { position, width, depth } = roofConfig.roof;
    snowCover.position.set(position[0], position[1] + 0.18, position[2]);
    snowCover.rotation.set(-Math.PI / 2, 0, -THREE.MathUtils.degToRad(roofConfig.roofSlope));

    windArrow.position.set(position[0] - 34, Math.max(3, position[1] * 0.62), position[2]);

    for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
      snowPositions[i * 3] = position[0] + (sample(i, 1) - 0.5) * (width + 16);
      snowPositions[i * 3 + 1] = position[1] + 4 + sample(i, 2) * 22;
      snowPositions[i * 3 + 2] = position[2] + (sample(i, 3) - 0.5) * (depth + 18);
    }
    snowGeometry.attributes.position.needsUpdate = true;
    updateSnowCover();
    updateVisibility();
  }

  function updateSnowCover() {
    const { position, width, depth } = roofConfig.roof;
    const retention = snowCoefficient(roofConfig.roofSlope) / 0.8;
    const coverage = 0.12 + 0.88 * Math.min(snowDepth / 120, 1);
    snowCover.scale.set(width * coverage, depth * coverage, 1);
    snowCover.material.opacity = Math.min(0.9, 0.18 + snowDepth / 180) * retention;
    snowCover.position.set(position[0], position[1] + 0.18, position[2]);
  }

  function setConditions(conditions) {
    windSpeed = conditions.windSpeed;
    snowDepth = conditions.snowDepth;
    active = conditions.active;
    inside = conditions.inside;
    updateSnowCover();
    updateVisibility();
  }

  function update(delta, elapsed) {
    if (!active || inside) return;

    if (windSpeed > 0) {
      const { position, depth } = roofConfig.roof;
      const speed = elapsed * (2 + windSpeed * 0.35);
      for (let i = 0; i < WIND_LINE_COUNT; i++) {
        const index = i * 6;
        const offset = (sample(i, 4) * 90 + speed) % 90;
        const x = position[0] - 45 + offset;
        const y = 2 + sample(i, 5) * Math.max(10, position[1] + 8);
        const z = position[2] + (sample(i, 6) - 0.5) * (depth + 30);
        const length = 1.2 + sample(i, 7) * 3.2;
        windPositions[index] = x;
        windPositions[index + 1] = y;
        windPositions[index + 2] = z;
        windPositions[index + 3] = x + length;
        windPositions[index + 4] = y;
        windPositions[index + 5] = z;
      }
      windGeometry.attributes.position.needsUpdate = true;
    }

    if (snowDepth > 0) {
      const { position, width, depth } = roofConfig.roof;
      const snowfallPositions = snowGeometry.attributes.position.array;
      for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
        const index = i * 3;
        snowfallPositions[index + 1] -= delta * (1.8 + sample(i, 8) * 2.4);
        snowfallPositions[index] += delta * windSpeed * 0.025;
        if (snowfallPositions[index + 1] < position[1] - 2) {
          snowfallPositions[index] = position[0] + (sample(i, elapsed) - 0.5) * (width + 16);
          snowfallPositions[index + 1] = position[1] + 8 + sample(i, elapsed + 1) * 18;
          snowfallPositions[index + 2] = position[2] + (sample(i, elapsed + 2) - 0.5) * (depth + 18);
        }
      }
      snowGeometry.attributes.position.needsUpdate = true;
    }
  }

  return { setBuilding, setConditions, update };
}

export { snowCoefficient };
