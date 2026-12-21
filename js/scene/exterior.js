import * as THREE from 'three';

const builders = {
  nidaros(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x28382c);
    const stone = mat(0x767f88, 0.88, 0.05, 0x000000, true, true);
    const dark = mat(0x525a63, 0.9, 0.04);
    const roof = mat(0x3a6e5e, 0.42, 0.45);
    const gold = mat(0xd9a84e, 0.25, 0.85);
    const glass = mat(0x2a52be, 0.15, 0.2, 0x4a3208);

    // Vestfront med nisjeverk
    addBox(exteriorGroup, 5.2, 22, 22, -26, 11, 0, stone);
    addBox(exteriorGroup, 5.8, 1.0, 23, -26, 8, 0, dark);
    addBox(exteriorGroup, 5.8, 1.0, 23, -26, 15, 0, dark);
    addBox(exteriorGroup, 6.2, 33, 6.2, -26, 16.5, 10, stone);
    addBox(exteriorGroup, 6.2, 33, 6.2, -26, 16.5, -10, stone);
    addCone(exteriorGroup, 4.4, 16, 4, -26, 41, 10, roof, Math.PI/4);
    addCone(exteriorGroup, 4.4, 16, 4, -26, 41, -10, roof, Math.PI/4);
    const roseFrame = addCyl(exteriorGroup, 4.3, 4.3, 1.0, 24, -28.4, 14.5, 0, dark); roseFrame.rotation.z = Math.PI/2;
    const rose = addCyl(exteriorGroup, 3.6, 3.6, 1.2, 24, -28.5, 14.5, 0, glass); rose.rotation.z = Math.PI/2;

    // Skip + sideskip + strebebuer
    addBox(exteriorGroup, 30, 17, 13, -10, 8.5, 0, stone);
    addBox(exteriorGroup, 28, 9, 5, -10, 4.5, 9, dark);
    addBox(exteriorGroup, 28, 9, 5, -10, 4.5, -9, dark);
    for (let x = -21; x <= 0; x += 4.2) {
      addBox(exteriorGroup, 1.1, 11.5, 2.0, x, 5.75, 12.2, stone);
      addBox(exteriorGroup, 1.1, 11.5, 2.0, x, 5.75, -12.2, stone);
      const b1 = addBox(exteriorGroup, 0.85, 0.85, 5.2, x, 11.5, 9.6, stone); b1.rotation.x = 0.25;
      const b2 = addBox(exteriorGroup, 0.85, 0.85, 5.2, x, 11.5, -9.6, stone); b2.rotation.x = -0.25;
    }
    const r1 = addCyl(exteriorGroup, 0.1, 9.2, 31, 4, -10, 21.5, 0, roof); r1.rotation.z = Math.PI/2; r1.rotation.x = Math.PI/4;

    // Tverrskip + hovedtårn + gullkors
    addBox(exteriorGroup, 11, 18, 34, 6, 9, 0, stone);
    addBox(exteriorGroup, 11, 30, 11, 6, 20, 0, stone);
    addCone(exteriorGroup, 6.8, 32, 4, 6, 51, 0, roof, Math.PI/4);
    addBox(exteriorGroup, 0.45, 3.6, 0.45, 6, 68.5, 0, gold);
    addBox(exteriorGroup, 0.45, 0.45, 2.2, 6, 69.2, 0, gold);

    // Kor + Oktogon + lanterne
    addBox(exteriorGroup, 14, 17, 13, 18, 8.5, 0, stone);
    addCyl(exteriorGroup, 9.5, 9.5, 16, 8, 29, 8, 0, stone);
    addCone(exteriorGroup, 10.2, 15, 8, 29, 23.5, 0, roof);
    addCyl(exteriorGroup, 2.8, 3.2, 6.5, 8, 29, 31, 0, dark);
    addCone(exteriorGroup, 3.1, 8.5, 8, 29, 38.5, 0, roof);

  },
  borgund(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x2a3e25);
    const wood = mat(0x452b1b, 0.88, 0.04, 0x000000, true, true), dark = mat(0x27180f, 0.92, 0.04, 0x000000, true, false);
    // Svalgang
    addBox(exteriorGroup, 18.5, 4.2, 16.5, 0, 2.1, 0, dark);
    addBox(exteriorGroup, 16, 6, 14, 0, 3, 0, wood);
    addBox(exteriorGroup, 14, 3, 12, 0, 7.5, 0, dark);
    addBox(exteriorGroup, 11, 5, 9, 0, 11, 0, wood);
    addCone(exteriorGroup, 8.5, 5, 4, 0, 15.5, 0, dark, Math.PI/4);
    // Dragehoder
    addBox(exteriorGroup, 1.4, 2.2, 0.5, -5.8, 14.5, 0, dark);
    addBox(exteriorGroup, 1.4, 2.2, 0.5, 5.8, 14.5, 0, dark);
    addBox(exteriorGroup, 7, 4, 6, 0, 17, 0, wood);
    addCone(exteriorGroup, 5, 6, 4, 0, 21.5, 0, dark, Math.PI/4);
    addCyl(exteriorGroup, 0.4, 0.6, 5, 8, 0, 25, 0, dark);
    addCyl(exteriorGroup, 3.5, 3.5, 6, 12, 3, 0, wood);
    addCone(exteriorGroup, 4, 4, 12, 0, 8, 0, dark).position.set(8.5, 8, 0);

  },
  bryggen(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x1b3c54, true);
    addBox(exteriorGroup, 74, 1.4, 24, 0, 0.7, -4, mat(0x63594b, 0.94, 0.02, 0x000000, true, false));
    const colors = [0xb53c2f, 0xd8a13a, 0xe8dfd1, 0xc95b38, 0xd29c43, 0xa8382c, 0xded5c5];
    const winMat = mat(0x1f2a36, 0.2, 0.6);
    for (let i = 0; i < 7; i++) {
      const x = -24 + i * 8, h = 11 + (i % 2) * 2;
      addBox(exteriorGroup, 6.8, h, 14, x, h/2 + 1.4, -5, mat(colors[i], 0.85, 0.02, 0x000000, true, true));
      const r = addCone(exteriorGroup, 5.0, 5.5, 4, x, h + 4.1, -5, mat(0x4a2c20, 0.9), Math.PI/4); r.scale.set(1, 1, 2.2);
      // Vinduer på gavl
      for (let y = 4.5; y <= h - 1; y += 3.2) {
        addBox(exteriorGroup, 1.2, 1.5, 0.2, x - 1.5, y, 2.1, winMat);
        addBox(exteriorGroup, 1.2, 1.5, 0.2, x + 1.5, y, 2.1, winMat);
      }
      // Pullert på brygga
      addCyl(exteriorGroup, 0.35, 0.4, 1.2, 8, x, 2.0, 7.2, mat(0x2b2e30, 0.5, 0.6));
    }

  },
  akershus(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x2a3c2d);
    const wall = mat(0x706c64, 0.92, 0.04, 0x000000, true, false), brick = mat(0x8c4a38, 0.85, 0.04, 0x000000, true, true), roof = mat(0x3a6a5e, 0.48, 0.35);
    addBox(exteriorGroup, 44, 9, 32, 0, 4.5, 0, wall); addBox(exteriorGroup, 28, 13, 14, -2, 13, -2, brick); addBox(exteriorGroup, 22, 12, 12, 6, 12, 8, brick);
    addBox(exteriorGroup, 6, 22, 6, -15, 11, -9, wall); addCone(exteriorGroup, 4.5, 12, 8, -15, 28, -9, roof);
    addBox(exteriorGroup, 5.5, 20, 5.5, 14, 10, -8, wall); addCone(exteriorGroup, 4.2, 10, 8, 14, 25, -8, roof);
    addBox(exteriorGroup, 6, 18, 6, 15, 9, 12, wall); addCone(exteriorGroup, 4.5, 9, 8, 15, 22.5, 12, roof);

  },
  operaen(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x163d58, true);
    const marble = mat(0xf0f2f5, 0.32, 0.06, 0x000000, true, false), oak = mat(0xa36c38, 0.65, 0.04, 0x000000, true, true), glass = mat(0x5f8ea8, 0.12, 0.72);
    addBox(exteriorGroup, 42, 4, 28, 0, 2, 0, marble);
    const ramp = addBox(exteriorGroup, 36, 1.5, 22, -4, 6.5, 4, marble); ramp.rotation.x = 0.28;
    addBox(exteriorGroup, 18, 16, 18, 6, 10, -6, marble); addBox(exteriorGroup, 16, 9, 1, 0, 6.5, 10, glass); addBox(exteriorGroup, 14, 7, 10, 0, 5.5, 2, oak);

  },
  slottet(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x2f462d);
    const plaster = mat(0xebe3cc, 0.82, 0.02, 0x000000, true, false), roof = mat(0x3a3e42, 0.62, 0.18);
    addBox(exteriorGroup, 48, 15, 16, 0, 7.5, 0, plaster); addBox(exteriorGroup, 12, 16, 18, -18, 8, 2, plaster); addBox(exteriorGroup, 12, 16, 18, 18, 8, 2, plaster);
    addBox(exteriorGroup, 49, 2, 17, 0, 16, 0, roof);
    for (let x = -7.5; x <= 7.5; x += 3) addCyl(exteriorGroup, 0.55, 0.6, 13, 12, x, 6.5, 9.5, plaster);
    addBox(exteriorGroup, 19, 2, 3.5, 0, 14, 9.5, plaster);
    const ped = addCone(exteriorGroup, 10.5, 4.2, 3, 0, 16.5, 9.5, plaster); ped.scale.set(1.25, 1, 0.35);

  },
  ishavs(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0xdce6ed);
    const white = mat(0xf4f7fa, 0.42, 0.04, 0x000000, true, false), glass = mat(0x2c6eb5, 0.16, 0.5, 0x102845), gold = mat(0xd9a84e, 0.3, 0.8);
    for (let i = 0; i < 6; i++) { const s = 1 - i * 0.08; const p = addCone(exteriorGroup, 11 * s, 22 * s, 3, 0, 11 * s, -10 + i * 4.5, white); p.scale.set(1.1, 1, 0.25); }
    const fg = addCone(exteriorGroup, 9.5, 19.5, 3, 0, 9.8, 12.6, glass); fg.scale.set(1.05, 1, 0.12);
    addBox(exteriorGroup, 0.4, 15, 0.4, 0, 8.5, 13.8, gold);
    addBox(exteriorGroup, 7, 0.4, 0.4, 0, 10.5, 13.8, gold);

  },
  holmenkollen(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x2c3e2e);
    const steel = mat(0xdce2e8, 0.28, 0.78), concrete = mat(0x888f96, 0.88, 0.04, 0x000000, true, false);
    addBox(exteriorGroup, 10, 28, 8, -14, 14, 0, concrete);
    const ramp = addBox(exteriorGroup, 42, 2.2, 8, 2, 24, 0, steel); ramp.rotation.z = -0.45;
    const tail = addBox(exteriorGroup, 14, 2.5, 8, -19, 36, 0, steel); tail.rotation.z = -0.18;
    const slope = addBox(exteriorGroup, 50, 2, 16, 26, 4, 0, mat(0x4a5b4e, 0.92)); slope.rotation.z = -0.35;

  },
  sverd(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x1f4964, true);
    addCyl(exteriorGroup, 18, 24, 6, 16, 0, 1, 0, mat(0x5b6166, 0.95, 0.02, 0x000000, true, false));
    const bronze = mat(0x735638, 0.3, 0.85);
    [[-4.5, 16, 0, -0.06], [0, 18, -1.5, 0], [4.5, 14, 0.8, 0.08]].forEach(([x, h, z, tilt]) => {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 0.4), bronze); b.position.y = h/2; b.castShadow = true;
      const gu = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.6, 0.8), bronze); gu.position.y = h - 3.2; gu.castShadow = true;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 12), bronze); p.position.y = h; p.castShadow = true;
      g.add(b, gu, p); g.position.set(x, 3, z); g.rotation.z = tilt; exteriorGroup.add(g);
    });

  },
  preikestolen(context) {
    const { exteriorGroup, mat, addBox, addCyl, addCone, addGround } = context;
    addGround(exteriorGroup, 0x163d54, true);
    const rock = mat(0x6c7175, 0.94, 0.02, 0x000000, true, false), rockDark = mat(0x4d5154, 0.98, 0.02, 0x000000, true, false);
    addBox(exteriorGroup, 24, 24, 26, -10, 12, 0, rockDark); addBox(exteriorGroup, 18, 22, 16, 6, 11, 0, rock);
    addBox(exteriorGroup, 18.2, 1.2, 16.2, 6, 22.2, 0, mat(0x7c8287, 0.9, 0.02, 0x000000, true, false));

  },
};

export function buildExterior(buildingId, group, helpers) {
  const build = builders[buildingId];
  if (!build) throw new Error(`Unknown building: ${buildingId}`);
  build({ ...helpers, exteriorGroup: group });
}
