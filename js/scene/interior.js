import * as THREE from 'three';

export function buildInteriorHall(style, interiorGroup, { mat, addBox, addCyl }) {
  const pLight1 = new THREE.PointLight(style.lightCol || 0xffcc88, 2.5, 60);
  pLight1.position.set(-4, 12, 0); interiorGroup.add(pLight1);
  const pLight2 = new THREE.PointLight(style.lightCol2 || 0xffaa55, 2.0, 50);
  pLight2.position.set(15, 9, 0); interiorGroup.add(pLight2);

  const floor = mat(style.floorCol, 0.68, 0.08, 0x000000, true, true);
  const wall = mat(style.wallCol, 0.88, 0.04, 0x000000, true, true);
  const colMat = mat(style.colCol || style.wallCol, 0.68, 0.12);
  const goldMat = mat(0xd9a84e, 0.28, 0.85);
  const glowMat = new THREE.MeshStandardMaterial({ color: style.windowCol || 0xffdd99, emissive: style.windowCol || 0xd4a656, emissiveIntensity: 0.9, roughness: 0.2 });

  const h = style.h || 16;
  addBox(interiorGroup, 46, 0.6, 22, 0, 0, 0, floor);
  addBox(interiorGroup, 46, 0.8, 22, 0, h, 0, wall);
  addBox(interiorGroup, 46, h, 0.8, 0, h/2, -10.6, wall);
  addBox(interiorGroup, 46, h, 0.8, 0, h/2, 10.6, wall);
  addBox(interiorGroup, 0.8, h, 22, -23, h/2, 0, wall);
  addBox(interiorGroup, 0.8, h, 22, 23, h/2, 0, wall);

  for (let x = -15; x <= 15; x += 6) {
    // Knippesøyler
    addCyl(interiorGroup, 0.55, 0.65, h, 12, x, h/2, -5.2, colMat);
    addCyl(interiorGroup, 0.55, 0.65, h, 12, x, h/2, 5.2, colMat);
    addBox(interiorGroup, 1.5, 0.8, 1.5, x, 0.6, -5.2, colMat);
    addBox(interiorGroup, 1.5, 0.8, 1.5, x, 0.6, 5.2, colMat);

    // Gotiske ribbebuer i taket
    const archL = addBox(interiorGroup, 0.6, 0.6, 6.8, x, h - 2.2, -2.6, colMat); archL.rotation.x = 0.48;
    const archR = addBox(interiorGroup, 0.6, 0.6, 6.8, x, h - 2.2, 2.6, colMat); archR.rotation.x = -0.48;

    // Høye vinduer med lys
    addBox(interiorGroup, 2.0, 6.2, 0.35, x, 8.2, -10.2, glowMat);
    addBox(interiorGroup, 2.0, 6.2, 0.35, x, 8.2, 10.2, glowMat);
  }

  // Rosevindu / gavllys
  const backWin = addCyl(interiorGroup, 3.8, 3.8, 0.5, 24, 22.5, h * 0.55, 0, glowMat); backWin.rotation.z = Math.PI / 2;
  // Alter og gullkors
  addBox(interiorGroup, 3.2, 1.4, 6.4, 16, 0.7, 0, mat(0xebe3d5, 0.5));
  addBox(interiorGroup, 0.25, 3.6, 0.25, 16.5, 3.2, 0, goldMat);
  addBox(interiorGroup, 0.25, 0.25, 1.8, 16.5, 4.1, 0, goldMat);

  // Benkerader
  for (let x = -14; x <= 6; x += 2.8) {
    addBox(interiorGroup, 0.85, 0.85, 3.6, x, 0.42, -2.6, mat(0x4a2f1d, 0.85));
    addBox(interiorGroup, 0.85, 0.85, 3.6, x, 0.42, 2.6, mat(0x4a2f1d, 0.85));
  }
    }
