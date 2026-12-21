import * as THREE from 'three';

export function makeNoiseTex(baseHex, variance = 24, scale = 128, lines = false) {
  const canvas = document.createElement('canvas');
  canvas.width = scale;
  canvas.height = scale;
  const ctx = canvas.getContext('2d');
  const color = new THREE.Color(baseHex);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, scale, scale);
  for (let i = 0; i < scale * 20; i++) {
    const variation = (Math.random() - 0.5) * variance;
    ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + variation))},${Math.max(0, Math.min(255, g + variation))},${Math.max(0, Math.min(255, b + variation))},0.55)`;
    ctx.fillRect(Math.random() * scale, Math.random() * scale, Math.random() * 3 + 1, Math.random() * 3 + 1);
  }
  if (lines) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < scale; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(scale, y);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function mat(color, rough = 0.78, metal = 0.08, emissive = 0x000000, useTex = false, lines = false) {
  const options = { color: useTex ? 0xffffff : color, roughness: rough, metalness: metal, emissive };
  if (useTex) {
    options.map = makeNoiseTex(color, 26, 128, lines);
    options.bumpMap = options.map;
    options.bumpScale = 0.09;
  }
  return new THREE.MeshStandardMaterial(options);
}

export function addBox(group, width, height, depth, x, y, z, material, rotationY = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotationY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function addCyl(group, radiusTop, radiusBottom, height, segments, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function addCone(group, radius, height, segments, x, y, z, material, rotationY = 0) {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, segments), material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotationY;
  mesh.castShadow = true;
  group.add(mesh);
  return mesh;
}

export function addGround(group, color = 0x2a3b2e, isWater = false) {
  const material = isWater
    ? new THREE.MeshStandardMaterial({ color, roughness: 0.14, metalness: 0.58 })
    : mat(color, 0.96, 0.02, 0x000000, true, false);
  addCyl(group, 125, 125, 1.2, 64, 0, -0.6, 0, material);
}
