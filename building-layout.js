// building-layout.js - Surrounding campus blocks (A-G) with 3D labels & Block C Ground Floor blueprint shell

const CAMPUS_BLOCKS = {
  'Block-A': { label: 'Block A', x: -48, y: 0.2, z: 0 },
  'Block-B': { label: 'Block B', x: -48, y: 0.2, z: -24 },
  'Block-C': { label: 'Block C', x: 0,   y: 0.2, z: -16.5 },
  'Block-D': { label: 'Block D', x: 42,  y: 0.2, z: -22 },
  'Block-E': { label: 'Block E', x: 46,  y: 0.2, z: 14 },
  'Block-F': { label: 'Block F', x: 0,   y: 0.2, z: -38 },
  'Block-G': { label: 'Block G', x: -18, y: 0.2, z: -40 }
};

function createFloatingLabel(text, options = {}) {
  const {
    bgColor = 'rgba(15, 23, 42, 0.88)',
    borderColor = '#38bdf8',
    textColor = '#f8fafc',
    fontSize = 36,
    scaleX = 9,
    scaleY = 2.4
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');

  // Rounded badge background
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 24);
  ctx.fill();
  ctx.stroke();

  // Label text
  ctx.fillStyle = textColor;
  ctx.font = `bold ${fontSize}px Segoe UI, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false
  });

  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(scaleX, scaleY, 1);
  return sprite;
}

function makeWall(x, y, z, length, height, thickness, rotY, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, height, thickness), material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  return mesh;
}

function buildSurroundingCampus(scene) {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const focusMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.65, metalness: 0.15 });

  const blockSpecs = [
    { key: 'Block-A', name: 'Block A', x: -48, y: 6,   z: 0,   w: 14, h: 12, d: 14, mat: baseMat,  focused: false },
    { key: 'Block-B', name: 'Block B (Classes)', x: -48, y: 7.5, z: -24, w: 16, h: 15, d: 14, mat: focusMat, focused: true },
    { key: 'Block-D', name: 'Block D', x: 42,  y: 5,   z: -22, w: 14, h: 10, d: 14, mat: baseMat,  focused: false },
    { key: 'Block-E', name: 'Block E', x: 46,  y: 11,  z: 14,  w: 22, h: 22, d: 16, mat: baseMat,  focused: false },
    { key: 'Block-F', name: 'Block F', x: 0,   y: 6,   z: -38, w: 12, h: 12, d: 12, mat: baseMat,  focused: false },
    { key: 'Block-G', name: 'Block G', x: -18, y: 9,   z: -40, w: 15, h: 18, d: 15, mat: baseMat,  focused: false }
  ];

  blockSpecs.forEach((b) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), b.mat);
    mesh.position.set(b.x, b.y, b.z);
    group.add(mesh);

    const badge = createFloatingLabel(b.name, {
      borderColor: b.focused ? '#38bdf8' : '#64748b',
      textColor: b.focused ? '#7dd3fc' : '#e2e8f0',
      fontSize: b.focused ? 36 : 34,
      scaleX: b.focused ? 12 : 9.5,
      scaleY: 2.8
    });
    badge.position.set(b.x, b.h + 3.2, b.z);
    group.add(badge);
  });

  // Main Block C building banner above the ground floor structure
  const blockCBadge = createFloatingLabel('Block C (Ground Floor)', {
    bgColor: 'rgba(8, 47, 73, 0.92)',
    borderColor: '#06b6d4',
    textColor: '#67e8f9',
    fontSize: 38,
    scaleX: 15,
    scaleY: 3.4
  });
  blockCBadge.position.set(0, 7.5, 0);
  group.add(blockCBadge);

  scene.add(group);
  return group;
}

function buildBlockCGroundFloor(scene, yPos = 0) {
  const group = new THREE.Group();
  group.name = 'portal-block-c-ground';
  const radius = 19;
  const wallHeight = 2.6;
  const wallThick = 0.45;

  const slab = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.1 })
  );
  slab.position.set(0, yPos - 0.25, 0);
  group.add(slab);

  const annexSlab = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.5, 17),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.1 })
  );
  annexSlab.position.set(23.5, yPos - 0.25, -3.5);
  group.add(annexSlab);

  const grid = new THREE.GridHelper(38, 19, 0x06b6d4, 0x334155);
  grid.position.set(0, yPos + 0.01, 0);
  group.add(grid);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
  const segments = 24;

  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const mid = (a0 + a1) / 2;

    const topOpening = Math.abs(Math.sin(mid) + 1) < 0.14;
    const bottomOpening = Math.abs(Math.sin(mid) - 1) < 0.14;
    const rightOpening = Math.cos(mid) > 0.88 && Math.abs(Math.sin(mid)) < 0.35;
    if (topOpening || bottomOpening || rightOpening) continue;

    const segLen = 2 * radius * Math.sin(Math.PI / segments) + 0.12;
    const x = Math.cos(mid) * radius;
    const z = Math.sin(mid) * radius;
    group.add(makeWall(x, yPos + wallHeight / 2, z, segLen, wallHeight, wallThick, -mid + Math.PI / 2, wallMat));
  }

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(9.6, 10.0, 48),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.set(0, yPos + 0.03, 0);
  group.add(innerRing);

  group.add(makeWall(23.5, yPos + wallHeight / 2, -12, 13, wallHeight, 0.4, 0, wallMat));
  group.add(makeWall(23.5, yPos + wallHeight / 2, 5, 13, wallHeight, 0.4, 0, wallMat));
  group.add(makeWall(30, yPos + wallHeight / 2, -3.5, 0.4, wallHeight, 17, 0, wallMat));

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9, transparent: true, opacity: 0.25, roughness: 0.1, metalness: 0.6
  });
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35 });

  const stairs = [
    { x: 5.5, z: -9.5 },
    { x: 4.5, z: 11.5 },
    { x: -13.5, z: -2.0 }
  ];

  stairs.forEach((st) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, wallHeight, 3.4), coreMat);
    box.position.set(st.x, yPos + wallHeight / 2, st.z);
    group.add(box);

    for (let s = 0; s < 8; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.55), stepMat);
      step.position.set(st.x, yPos + 0.2 + s * 0.28, st.z - 1.1 + s * 0.3);
      group.add(step);
    }
  });

  const liftLobby = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, wallHeight, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.28 })
  );
  liftLobby.position.set(13.5, yPos + wallHeight / 2, -1.5);
  group.add(liftLobby);

  // Entrance C & Entrance F labels
  const entC = createFloatingLabel('Entrance C', {
    borderColor: '#22d3ee',
    textColor: '#a5f3fc',
    fontSize: 30,
    scaleX: 6.2,
    scaleY: 1.7
  });
  entC.position.set(0, yPos + 3.4, -19.5);
  group.add(entC);

  const entF = createFloatingLabel('Entrance F', {
    borderColor: '#22d3ee',
    textColor: '#a5f3fc',
    fontSize: 30,
    scaleX: 6.2,
    scaleY: 1.7
  });
  entF.position.set(0, yPos + 3.4, 19.5);
  group.add(entF);

  scene.add(group);
  return group;
}

function buildBlockCFirstFloor(scene, yPos = C1_FLOOR_Y) {
  const group = new THREE.Group();
  group.name = 'portal-block-c-c1';
  const radius = 19;
  const wallHeight = 2.4;
  const wallThick = 0.4;

  const slab = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.45, 48),
    new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.5, metalness: 0.15 })
  );
  slab.position.set(0, yPos - 0.225, 0);
  group.add(slab);

  const ringGuide = new THREE.Mesh(
    new THREE.RingGeometry(11.2, 11.6, 48),
    new THREE.MeshStandardMaterial({ color: 0x818cf8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
  );
  ringGuide.rotation.x = -Math.PI / 2;
  ringGuide.position.set(0, yPos + 0.02, 0);
  group.add(ringGuide);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.65 });
  const segments = 24;

  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const mid = (a0 + a1) / 2;

    const segLen = 2 * radius * Math.sin(Math.PI / segments) + 0.12;
    const x = Math.cos(mid) * radius;
    const z = Math.sin(mid) * radius;
    group.add(makeWall(x, yPos + wallHeight / 2, z, segLen, wallHeight, wallThick, -mid + Math.PI / 2, wallMat));
  }

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x6366f1, transparent: true, opacity: 0.28, roughness: 0.2, metalness: 0.5
  });

  const stair1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, wallHeight, 3.6), coreMat);
  stair1.position.set(8.5, yPos + wallHeight / 2, -13.5);
  group.add(stair1);

  const stair3 = new THREE.Mesh(new THREE.BoxGeometry(3.6, wallHeight, 3.6), coreMat);
  stair3.position.set(7.5, yPos + wallHeight / 2, 13.5);
  group.add(stair3);

  const liftC1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, wallHeight, 3.4), coreMat);
  liftC1.position.set(14.5, yPos + wallHeight / 2, 0);
  group.add(liftC1);

  const c1Badge = createFloatingLabel('Level C1 (FOSSLA / Music / Pre-U)', {
    bgColor: 'rgba(30, 27, 75, 0.92)',
    borderColor: '#818cf8',
    textColor: '#c7d2fe',
    fontSize: 30,
    scaleX: 14,
    scaleY: 2.8
  });
  c1Badge.position.set(0, yPos + 5.2, 0);
  group.add(c1Badge);

  scene.add(group);
  return group;
}