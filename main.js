// main.js - Three.js scene setup, Block C Ground + C1 + Level 2 + Level 3 + Level 4, camera controls, Block A-G & Admin hooks

let scene = null;
let camera = null;
let renderer = null;
let controls = null;
let avatar = null;
let pathController = null;
let currentUserBlock = 'Block-C';
let cameraMode = 'orbit';

const C2_FLOOR_Y = 13.0;
const C3_FLOOR_Y = 19.5;
const C4_FLOOR_Y = 26.0;

const LEVEL2_CLASSROOMS = {
  'C-201': { code: 'C-201', name: 'Classroom C-201', block: 'Block-C', floor: 'C2', x: -5.5, y: C2_FLOOR_Y + 0.2, z: -7.5 },
  'C-202': { code: 'C-202', name: 'Classroom C-202', block: 'Block-C', floor: 'C2', x: -3.5, y: C2_FLOOR_Y + 0.2, z: -1.0 },
  'C-203': { code: 'C-203', name: 'Classroom C-203', block: 'Block-C', floor: 'C2', x: -3.5, y: C2_FLOOR_Y + 0.2, z: 5.5 },
  'C-204': { code: 'C-204', name: 'Classroom C-204', block: 'Block-C', floor: 'C2', x: -3.5, y: C2_FLOOR_Y + 0.2, z: 11.5 },
  'C-205': { code: 'C-205', name: 'Classroom C-205', block: 'Block-C', floor: 'C2', x: -9.5, y: C2_FLOOR_Y + 0.2, z: 5.5 },
  'C-206': { code: 'C-206', name: 'Classroom C-206', block: 'Block-C', floor: 'C2', x: -9.5, y: C2_FLOOR_Y + 0.2, z: -1.0 },
  'C-207': { code: 'C-207', name: 'Lecture Room 1 (C-207)', block: 'Block-C', floor: 'C2', x: 5.5, y: C2_FLOOR_Y + 0.2, z: -7.5 },
  'C-208': { code: 'C-208', name: 'Lecture Room 2 (C-208)', block: 'Block-C', floor: 'C2', x: 7.5, y: C2_FLOOR_Y + 0.2, z: -0.5 },
  'C-209': { code: 'C-209', name: 'Lecture Room 3 (C-209)', block: 'Block-C', floor: 'C2', x: 7.5, y: C2_FLOOR_Y + 0.2, z: 5.5 },
  'C-210': { code: 'C-210', name: 'Lecture Room 4 (C-210)', block: 'Block-C', floor: 'C2', x: 5.5, y: C2_FLOOR_Y + 0.2, z: 11.5 },
  'C-211': { code: 'C-211', name: 'Classroom C-211', block: 'Block-C', floor: 'C2', x: 1.5, y: C2_FLOOR_Y + 0.2, z: 2.5 },
  'C-214': { code: 'C-214', name: 'Faculty of Applied Sciences (C-214)', block: 'Block-C', floor: 'C2', x: 1.0, y: C2_FLOOR_Y + 0.2, z: -18.5 },
  'C-215': { code: 'C-215', name: 'Faculty of Applied Sciences (C-215)', block: 'Block-C', floor: 'C2', x: 15.5, y: C2_FLOOR_Y + 0.2, z: -8.5 },
  'C-216': { code: 'C-216', name: 'Microbiology Laboratory (C-216)', block: 'Block-C', floor: 'C2', x: 13.5, y: C2_FLOOR_Y + 0.2, z: 13.5 },
  'C-217': { code: 'C-217', name: 'Chemistry Laboratory (C-217)', block: 'Block-C', floor: 'C2', x: -2.5, y: C2_FLOOR_Y + 0.2, z: 19.5 },
  'C-218': { code: 'C-218', name: 'Chemistry Laboratory (C-218)', block: 'Block-C', floor: 'C2', x: -15.5, y: C2_FLOOR_Y + 0.2, z: 11.5 },
  'C-219': { code: 'C-219', name: 'FOMHS / Nursing Office (C-219)', block: 'Block-C', floor: 'C2', x: -16.5, y: C2_FLOOR_Y + 0.2, z: -6.5 }
};

const LEVEL3_CLASSROOMS = {
  'C-301': { code: 'C-301', name: 'Auditorium (C-301)', block: 'Block-C', floor: 'C3', x: 0.0, y: C3_FLOOR_Y + 0.2, z: -6.5 },
  'C-302': { code: 'C-302', name: 'Recital Hall (C-302)', block: 'Block-C', floor: 'C3', x: 0.0, y: C3_FLOOR_Y + 0.2, z: 6.5 },
  'C-307': { code: 'C-307', name: 'Ensemble Hall (C-307)', block: 'Block-C', floor: 'C3', x: 14.5, y: C3_FLOOR_Y + 0.2, z: 10.5 },
  'C-308': { code: 'C-308', name: 'Ensemble Hall (C-308)', block: 'Block-C', floor: 'C3', x: 15.5, y: C3_FLOOR_Y + 0.2, z: -8.5 },
  'C-309': { code: 'C-309', name: 'Fashion Production Room (C-309)', block: 'Block-C', floor: 'C3', x: 3.5, y: C3_FLOOR_Y + 0.2, z: -18.5 },
  'C-310': { code: 'C-310', name: 'Fashion Design Studio (C-310)', block: 'Block-C', floor: 'C3', x: -3.5, y: C3_FLOOR_Y + 0.2, z: -18.5 },
  'C-311': { code: 'C-311', name: 'Physics Laboratory (C-311)', block: 'Block-C', floor: 'C3', x: -16.5, y: C3_FLOOR_Y + 0.2, z: -8.5 },
  'C-313': { code: 'C-313', name: 'FOSSLA News Room (C-313)', block: 'Block-C', floor: 'C3', x: -17.5, y: C3_FLOOR_Y + 0.2, z: 4.5 },
  'C-314': { code: 'C-314', name: 'FOSSLA Editing Suite (C-314)', block: 'Block-C', floor: 'C3', x: -16.5, y: C3_FLOOR_Y + 0.2, z: 9.5 },
  'C-315': { code: 'C-315', name: 'FOSSLA Psychology Lab (C-315)', block: 'Block-C', floor: 'C3', x: -13.5, y: C3_FLOOR_Y + 0.2, z: 14.5 },
  'C-316': { code: 'C-316', name: 'Pathology Museum (C-316)', block: 'Block-C', floor: 'C3', x: 0.0, y: C3_FLOOR_Y + 0.2, z: 19.5 }
};

const LEVEL4_CLASSROOMS = {
  'C-401': { code: 'C-401', name: 'Screening Room (C-401)', block: 'Block-C', floor: 'C4', x: 6.5, y: C4_FLOOR_Y + 0.2, z: -2.0 },
  'C-402': { code: 'C-402', name: 'FAS Research Lab (C-402)', block: 'Block-C', floor: 'C4', x: 15.5, y: C4_FLOOR_Y + 0.2, z: -9.5 },
  'C-404': { code: 'C-404', name: 'FAS Research Lab (C-404)', block: 'Block-C', floor: 'C4', x: 13.5, y: C4_FLOOR_Y + 0.2, z: -11.5 },
  'C-405': { code: 'C-405', name: 'Lecture Hall C-405', block: 'Block-C', floor: 'C4', x: -4.5, y: C4_FLOOR_Y + 0.2, z: -8.5 },
  'C-406': { code: 'C-406', name: 'Classroom C-406', block: 'Block-C', floor: 'C4', x: -16.5, y: C4_FLOOR_Y + 0.2, z: 9.5 },
  'C-407': { code: 'C-407', name: 'Lecture Hall C-407', block: 'Block-C', floor: 'C4', x: -7.5, y: C4_FLOOR_Y + 0.2, z: -1.0 },
  'C-409': { code: 'C-409', name: 'Lecture Hall C-409', block: 'Block-C', floor: 'C4', x: -6.5, y: C4_FLOOR_Y + 0.2, z: 8.5 },
  'C-410': { code: 'C-410', name: 'FAS Research Lab (C-410)', block: 'Block-C', floor: 'C4', x: 13.5, y: C4_FLOOR_Y + 0.2, z: 11.5 },
  'C-411': { code: 'C-411', name: 'Classroom C-411', block: 'Block-C', floor: 'C4', x: 2.5, y: C4_FLOOR_Y + 0.2, z: 10.5 },
  'C-412': { code: 'C-412', name: 'FAS Research Lab (C-412)', block: 'Block-C', floor: 'C4', x: 15.5, y: C4_FLOOR_Y + 0.2, z: 13.5 },
  'C-413': { code: 'C-413', name: 'Classroom C-413', block: 'Block-C', floor: 'C4', x: 6.5, y: C4_FLOOR_Y + 0.2, z: 4.5 },
  'C-414': { code: 'C-414', name: 'Store C-414', block: 'Block-C', floor: 'C4', x: -1.5, y: C4_FLOOR_Y + 0.2, z: 3.5 },
  'C-415': { code: 'C-415', name: 'Classroom C-415', block: 'Block-C', floor: 'C4', x: 2.5, y: C4_FLOOR_Y + 0.2, z: 4.5 },
  'C-417': { code: 'C-417', name: 'Classroom C-417', block: 'Block-C', floor: 'C4', x: 2.5, y: C4_FLOOR_Y + 0.2, z: -2.0 },
  'C-418': { code: 'C-418', name: 'Store C-418', block: 'Block-C', floor: 'C4', x: -1.5, y: C4_FLOOR_Y + 0.2, z: -2.5 },
  'C-433': { code: 'C-433', name: 'Classroom C-433', block: 'Block-C', floor: 'C4', x: 2.5, y: C4_FLOOR_Y + 0.2, z: -8.5 },
  'C-450': { code: 'C-450', name: 'FOMHS Faculty Office (C-450)', block: 'Block-C', floor: 'C4', x: -1.0, y: C4_FLOOR_Y + 0.2, z: -19.5 },
  'C-470': { code: 'C-470', name: 'FOMHS Anatomy Museum (C-470)', block: 'Block-C', floor: 'C4', x: -16.5, y: C4_FLOOR_Y + 0.2, z: -8.5 },
  'C-480': { code: 'C-480', name: 'FOPS Pharmaceutical Sciences (C-480)', block: 'Block-C', floor: 'C4', x: -1.0, y: C4_FLOOR_Y + 0.2, z: 19.5 }
};

function registerUpperFloorRooms() {
  if (typeof CLASSROOMS === 'undefined') return;
  [LEVEL2_CLASSROOMS, LEVEL3_CLASSROOMS, LEVEL4_CLASSROOMS].forEach((floorMap) => {
    Object.entries(floorMap).forEach(([code, room]) => {
      if (!CLASSROOMS[code]) {
        CLASSROOMS[code] = { ...room };
      } else {
        CLASSROOMS[code].block = CLASSROOMS[code].block || room.block;
        CLASSROOMS[code].floor = CLASSROOMS[code].floor || room.floor;
        CLASSROOMS[code].x = typeof CLASSROOMS[code].x === 'number' ? CLASSROOMS[code].x : room.x;
        CLASSROOMS[code].y = typeof CLASSROOMS[code].y === 'number' ? CLASSROOMS[code].y : room.y;
        CLASSROOMS[code].z = typeof CLASSROOMS[code].z === 'number' ? CLASSROOMS[code].z : room.z;
      }
    });
  });
}

// ---- Room label declutter: labels fade in only when the camera is close ----
const ROOM_LABELS = [];
let roomLabelMode = 'auto'; // 'auto' | 'on' | 'off'
const LABEL_NEAR = 30;      // fully visible closer than this
const LABEL_FAR = 48;       // fully hidden farther than this
let _labelPos = null; // created lazily so a slow/blocked THREE CDN can never break script loading

function updateRoomLabels() {
  if (typeof THREE === 'undefined' || !camera || !ROOM_LABELS.length) return;
  if (!_labelPos) _labelPos = new THREE.Vector3();
  const destCode = document.getElementById('dest-location')?.value || '';
  for (const s of ROOM_LABELS) {
    if (s.userData.bcHide) { s.visible = false; continue; }
    const lf = (cameraMode === 'first' || cameraMode === 'follow') ? 0.5 : 1;   // smaller labels when walking
    s.scale.set(5.2 * lf, 1.3 * lf, 1);
    let op = 1;
    if (roomLabelMode === 'off') op = 0;
    else if (roomLabelMode === 'auto') {
      s.getWorldPosition(_labelPos);
      const d = camera.position.distanceTo(_labelPos);
      const walkingNow = (cameraMode === 'first' || cameraMode === 'follow');
      const near = walkingNow ? 7 : LABEL_NEAR, far = walkingNow ? 17 : LABEL_FAR;
      op = d <= near ? 1 : d >= far ? 0 : 1 - (d - near) / (far - near);
    }
    if (destCode && s.userData.labelText === destCode) op = 1; // always show the chosen destination
    if (typeof bcForceLabel === 'function' && bcForceLabel(s)) op = 1; // selected level: show every room code
    s.visible = op > 0.02;
    s.material.opacity = op;
  }
}

function cycleRoomLabels() {
  roomLabelMode = roomLabelMode === 'auto' ? 'on' : roomLabelMode === 'on' ? 'off' : 'auto';
  const btn = document.getElementById('btn-labels');
  if (btn) btn.innerHTML = '<i class="fa-solid fa-tags me-1"></i> Labels: ' + roomLabelMode.charAt(0).toUpperCase() + roomLabelMode.slice(1);
}

function makeRoomLabelSprite(text, bgColor = 'rgba(15, 23, 42, 0.88)', borderColor = '#38bdf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(6, 8, 244, 48, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(5.2, 1.3, 1);
  sprite.userData.labelText = text;
  ROOM_LABELS.push(sprite);
  return sprite;
}

function buildBlockCSecondFloor(targetScene, yLevel = C2_FLOOR_Y) {
  if (!targetScene || typeof THREE === 'undefined') return;

  const existing = targetScene.getObjectByName('portal-block-c-level2');
  if (existing) targetScene.remove(existing);

  const level2Group = new THREE.Group();
  level2Group.name = 'portal-block-c-level2';

  const outerSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 21.5, 0.35, 48),
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      emissive: 0x172554,
      emissiveIntensity: 0.25,
      roughness: 0.5,
      metalness: 0.2
    })
  );
  outerSlab.position.y = yLevel - 0.15;
  level2Group.add(outerSlab);

  const innerCorridor = new THREE.Mesh(
    new THREE.RingGeometry(12.2, 14.5, 48),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22
    })
  );
  innerCorridor.rotation.x = -Math.PI / 2;
  innerCorridor.position.y = yLevel + 0.04;
  level2Group.add(innerCorridor);

  const perimeterWall = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 21.5, 2.8, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.45,
      metalness: 0.25,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    })
  );
  perimeterWall.position.y = yLevel + 1.4;
  level2Group.add(perimeterWall);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });

  const cores = [
    { name: 'Lift Lobby', x: 16.5, z: 3.5, w: 3.6, d: 3.6 },
    { name: 'Stair 1', x: 10.5, z: -15.5, w: 3.4, d: 3.4 },
    { name: 'Stair 2', x: -16.5, z: 2.5, w: 3.4, d: 3.8 },
    { name: 'Stair 3', x: 6.5, z: 17.5, w: 3.4, d: 3.4 }
  ];

  cores.forEach((c) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(c.w, 2.2, c.d), coreMat);
    mesh.position.set(c.x, yLevel + 1.1, c.z);
    level2Group.add(mesh);

    const label = makeRoomLabelSprite(c.name, 'rgba(8, 47, 73, 0.9)', '#22d3ee');
    label.position.set(c.x, yLevel + 2.8, c.z);
    level2Group.add(label);
  });

  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1e40af,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const labMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    emissive: 0x115e59,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });

  Object.values(LEVEL2_CLASSROOMS).forEach((room) => {
    const data = (typeof CLASSROOMS !== 'undefined' && CLASSROOMS[room.code]) ? CLASSROOMS[room.code] : room;
    const isLab = data.code === 'C-216' || data.code === 'C-217' || data.code === 'C-218';
    const w = data.code.startsWith('C-21') ? 4.4 : 4.2;
    const d = data.code.startsWith('C-21') ? 3.8 : 4.2;

    const blockMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 2.1, d), isLab ? labMat : innerMat);
    blockMesh.position.set(data.x, yLevel + 1.05, data.z);
    level2Group.add(blockMesh);

    const tag = makeRoomLabelSprite(data.code, 'rgba(15, 23, 42, 0.9)', isLab ? '#2dd4bf' : '#60a5fa');
    tag.position.set(data.x, yLevel + 2.6, data.z);
    level2Group.add(tag);
  });

  targetScene.add(level2Group);
}

function buildBlockCThirdFloor(targetScene, yLevel = C3_FLOOR_Y) {
  if (!targetScene || typeof THREE === 'undefined') return;

  const existing = targetScene.getObjectByName('portal-block-c-level3');
  if (existing) targetScene.remove(existing);

  const level3Group = new THREE.Group();
  level3Group.name = 'portal-block-c-level3';

  const slab = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 21.5, 0.35, 48),
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.25,
      roughness: 0.45,
      metalness: 0.22
    })
  );
  slab.position.y = yLevel - 0.15;
  level3Group.add(slab);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 21.5, 2.8, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      roughness: 0.4,
      metalness: 0.25,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide
    })
  );
  wall.position.y = yLevel + 1.4;
  level3Group.add(wall);

  const avCore = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 2.0, 3.2),
    new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x4338ca,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.72
    })
  );
  avCore.position.set(0, yLevel + 1.0, 0);
  level3Group.add(avCore);

  const avLabel = makeRoomLabelSprite('Control / Studio', 'rgba(30, 27, 75, 0.92)', '#a5b4fc');
  avLabel.position.set(0, yLevel + 2.5, 0);
  level3Group.add(avLabel);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const cores = [
    { name: 'Lift Lobby L3', x: 16.5, z: 3.5, w: 3.6, d: 3.6 },
    { name: 'Stair 1 L3', x: 10.5, z: -15.5, w: 3.4, d: 3.4 },
    { name: 'Stair 2 L3', x: -16.5, z: 2.5, w: 3.4, d: 3.8 },
    { name: 'Stair 3 L3', x: 6.5, z: 17.5, w: 3.4, d: 3.4 }
  ];
  cores.forEach((c) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(c.w, 2.2, c.d), coreMat);
    mesh.position.set(c.x, yLevel + 1.1, c.z);
    level3Group.add(mesh);

    const label = makeRoomLabelSprite(c.name, 'rgba(8, 47, 73, 0.9)', '#22d3ee');
    label.position.set(c.x, yLevel + 2.8, c.z);
    level3Group.add(label);
  });

  const hallMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.68
  });
  const studioMat = new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    emissive: 0x6d28d9,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const labMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x047857,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });

  Object.values(LEVEL3_CLASSROOMS).forEach((room) => {
    const data = (typeof CLASSROOMS !== 'undefined' && CLASSROOMS[room.code]) ? CLASSROOMS[room.code] : room;
    const isHall = data.code === 'C-301' || data.code === 'C-302' || data.code === 'C-307' || data.code === 'C-308';
    const isLab = data.code === 'C-311' || data.code === 'C-315' || data.code === 'C-316';
    const mat = isHall ? hallMat : (isLab ? labMat : studioMat);
    const w = (data.code === 'C-301' || data.code === 'C-302') ? 7.5 : 4.4;
    const d = (data.code === 'C-301' || data.code === 'C-302') ? 5.2 : 3.8;

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), mat);
    mesh.position.set(data.x, yLevel + 1.1, data.z);
    level3Group.add(mesh);

    const tag = makeRoomLabelSprite(data.code, 'rgba(15, 23, 42, 0.9)', isLab ? '#34d399' : '#c4b5fd');
    tag.position.set(data.x, yLevel + 2.7, data.z);
    level3Group.add(tag);
  });

  targetScene.add(level3Group);
}

function buildBlockCFourthFloor(targetScene, yLevel = C4_FLOOR_Y) {
  if (!targetScene || typeof THREE === 'undefined') return;

  const existing = targetScene.getObjectByName('portal-block-c-level4');
  if (existing) targetScene.remove(existing);

  const level4Group = new THREE.Group();
  level4Group.name = 'portal-block-c-level4';

  const slab = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 21.5, 0.35, 48),
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x1e40af,
      emissiveIntensity: 0.25,
      roughness: 0.45,
      metalness: 0.22
    })
  );
  slab.position.y = yLevel - 0.15;
  level4Group.add(slab);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 21.5, 2.8, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.4,
      metalness: 0.25,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide
    })
  );
  wall.position.y = yLevel + 1.4;
  level4Group.add(wall);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const cores = [
    { name: 'Lift Lobby L4', x: 16.5, z: 3.5, w: 3.6, d: 3.6 },
    { name: 'Stair 1 L4', x: 10.5, z: -15.5, w: 3.4, d: 3.4 },
    { name: 'Stair 2 L4', x: -16.5, z: 2.5, w: 3.4, d: 3.8 },
    { name: 'Stair 3 L4', x: 6.5, z: 17.5, w: 3.4, d: 3.4 }
  ];
  cores.forEach((c) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(c.w, 2.2, c.d), coreMat);
    mesh.position.set(c.x, yLevel + 1.1, c.z);
    level4Group.add(mesh);

    const label = makeRoomLabelSprite(c.name, 'rgba(8, 47, 73, 0.9)', '#22d3ee');
    label.position.set(c.x, yLevel + 2.8, c.z);
    level4Group.add(label);
  });

  const lectureMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const labMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0f766e,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const facultyMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.65
  });

  Object.values(LEVEL4_CLASSROOMS).forEach((room) => {
    const data = (typeof CLASSROOMS !== 'undefined' && CLASSROOMS[room.code]) ? CLASSROOMS[room.code] : room;
    const isLab = data.code === 'C-402' || data.code === 'C-404' || data.code === 'C-410' || data.code === 'C-412';
    const isFaculty = data.code === 'C-450' || data.code === 'C-470' || data.code === 'C-480';
    const mat = isLab ? labMat : (isFaculty ? facultyMat : lectureMat);
    const w = (data.code === 'C-405' || data.code === 'C-407' || data.code === 'C-409') ? 6.2 : 4.2;
    const d = (data.code === 'C-405' || data.code === 'C-407' || data.code === 'C-409') ? 4.8 : 3.8;

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), mat);
    mesh.position.set(data.x, yLevel + 1.1, data.z);
    level4Group.add(mesh);

    const tag = makeRoomLabelSprite(
      data.code,
      'rgba(15, 23, 42, 0.9)',
      isLab ? '#2dd4bf' : (isFaculty ? '#fbbf24' : '#38bdf8')
    );
    tag.position.set(data.x, yLevel + 2.7, data.z);
    level4Group.add(tag);
  });

  targetScene.add(level4Group);
}

const FALLBACK_CAMPUS_BLOCKS = {
  'Block-A': { x: 26, y: 0.2, z: -18, label: 'Block A' },
  'Block-B': { x: -28, y: 0.2, z: -12, label: 'Block B' },
  'Block-C': { x: 0, y: 0.2, z: 0, label: 'Block C' },
  'Block-D': { x: 24, y: 0.2, z: 14, label: 'Block D' },
  'Block-E': { x: -20, y: 0.2, z: 22, label: 'Block E' },
  'Block-F': { x: 12, y: 0.2, z: 28, label: 'Block F' },
  'Block-G': { x: -34, y: 0.2, z: 10, label: 'Block G' }
};

function getBlockStartInfo(blockKey) {
  const fromGlobal = (typeof CAMPUS_BLOCKS !== 'undefined' && CAMPUS_BLOCKS[blockKey])
    ? CAMPUS_BLOCKS[blockKey]
    : null;
  const fallback = FALLBACK_CAMPUS_BLOCKS[blockKey] || FALLBACK_CAMPUS_BLOCKS['Block-C'];
  return {
    x: fromGlobal && typeof fromGlobal.x === 'number' ? fromGlobal.x : fallback.x,
    y: fromGlobal && typeof fromGlobal.y === 'number' ? fromGlobal.y : fallback.y,
    z: fromGlobal && typeof fromGlobal.z === 'number' ? fromGlobal.z : fallback.z,
    label: (fromGlobal && fromGlobal.label) || fallback.label
  };
}

function makeSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0.0, '#090d26');
  sky.addColorStop(0.35, '#1b2856');
  sky.addColorStop(0.62, '#1e4d7b');
  sky.addColorStop(0.82, '#1f8a8a');
  sky.addColorStop(1.0, '#132a3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  const glow = ctx.createRadialGradient(512, 390, 20, 512, 390, 520);
  glow.addColorStop(0, 'rgba(110, 231, 183, 0.32)');
  glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
  glow.addColorStop(1, 'rgba(9, 13, 38, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 220; i++) {
    const x = (i * 193) % 1024;
    const y = (i * 83) % 240;
    ctx.fillStyle = i % 3 === 0 ? '#a5f3fc' : '#f8fafc';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 1.8 : 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

function makeGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#13283c';
  ctx.fillRect(0, 0, 1024, 1024);

  const parks = [
    { x: 250, y: 250, r: 210, c: 'rgba(16, 185, 129, 0.24)' },
    { x: 770, y: 250, r: 210, c: 'rgba(20, 184, 166, 0.22)' },
    { x: 250, y: 770, r: 210, c: 'rgba(52, 211, 153, 0.20)' },
    { x: 770, y: 770, r: 210, c: 'rgba(16, 185, 129, 0.24)' }
  ];
  parks.forEach((p) => {
    const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
    g.addColorStop(0, p.c);
    g.addColorStop(1, 'rgba(19, 40, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#25435e';
  ctx.fillRect(466, 0, 92, 1024);
  ctx.fillRect(0, 466, 1024, 92);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(466, 0, 92, 1024);
  ctx.strokeRect(0, 466, 1024, 92);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function buildCampusEnvironment(targetScene) {
  if (!targetScene) return;

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(360, 32, 24),
    new THREE.MeshBasicMaterial({
      map: makeSkyTexture(),
      side: THREE.BackSide,
      depthWrite: false
    })
  );
  skyDome.name = 'portal-sky-dome';
  targetScene.add(skyDome);

  targetScene.fog = new THREE.FogExp2(0x13283c, 0.0018);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshStandardMaterial({
      map: makeGroundTexture(),
      roughness: 0.78,
      metalness: 0.12
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.35;
  ground.name = 'portal-campus-ground';
  targetScene.add(ground);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(25, 26.5, 64),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.25;
  targetScene.add(ring);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65 });
  const treeSpots = [
    [-18, -26], [18, -26], [-44, -22], [38, -12],
    [-16, 28], [26, 26], [-46, 22], [44, 18]
  ];

  treeSpots.forEach(([x, z]) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 2.5, 8), trunkMat);
    trunk.position.y = 1.25;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.0, 7), leafMat);
    crown.position.y = 4.3;
    tree.add(trunk, crown);
    tree.name = 'portal-tree';
    tree.position.set(x, -0.3, z);
    targetScene.add(tree);
  });
}

function initThreeJS() {
  if (renderer) return;

  const container = document.getElementById('canvas-container');
  if (!container) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x13283c);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(68, 54, 78);

  renderer = new THREE.WebGLRenderer({ antialias: !window.PP_LOWQ });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.PP_LITE ? 0.85 : window.PP_LOWQ ? 1 : Math.min(window.devicePixelRatio, window.PP_MOBILE ? 1.25 : 2));
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  scene.add(new THREE.AmbientLight(0xe0f2fe, 1.1));
  const dirLight = new THREE.DirectionalLight(0x7dd3fc, 1.6);
  dirLight.position.set(35, 55, 35);
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.75);
  rimLight.position.set(-35, 30, -30);
  scene.add(rimLight);

  buildCampusEnvironment(scene);
  if (typeof buildCampusAmbient === 'function') buildCampusAmbient(scene);
  if (typeof buildCampusLife === 'function') buildCampusLife(scene);
  registerUpperFloorRooms();

  if (typeof applySavedRoomRenames === 'function') {
    applySavedRoomRenames();
  }

  buildSurroundingCampus(scene);
  if (typeof decorateCampusBlocks === 'function') decorateCampusBlocks(scene);
  buildBlockCGroundFloor(scene, 0);
  if (typeof buildBlockCFirstFloor === 'function') {
    buildBlockCFirstFloor(scene, typeof C1_FLOOR_Y !== 'undefined' ? C1_FLOOR_Y : 6.5);
  }
  buildBlockCSecondFloor(scene, C2_FLOOR_Y);
  buildBlockCThirdFloor(scene, C3_FLOOR_Y);
  buildBlockCFourthFloor(scene, C4_FLOOR_Y);
  buildClassroomsAndZones(scene);
  if (typeof restyleBlockC === 'function') restyleBlockC(scene);
  refreshDestinationDropdown();

  const startBlock = getBlockStartInfo(currentUserBlock);
  avatar = createHumanMesh(new THREE.Vector3(startBlock.x, startBlock.y, startBlock.z));
  scene.add(avatar);

  pathController = new PathFinderController(scene, avatar, () => {
    const statusLabel = document.getElementById('route-status');
    const destCode = document.getElementById('dest-location')?.value || '';
    if (statusLabel) {
      statusLabel.textContent = destCode ? `Arrived at ${destCode}` : 'Arrived';
    }
  });

  if (typeof applyAdminSettingsToScene === 'function') {
    applyAdminSettingsToScene();
  }

  syncLocationUI();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  renderLoop();
}

function rebuildCampusRooms() {
  if (!scene) return;
  registerUpperFloorRooms();
  buildBlockCSecondFloor(scene, C2_FLOOR_Y);
  buildBlockCThirdFloor(scene, C3_FLOOR_Y);
  buildBlockCFourthFloor(scene, C4_FLOOR_Y);
  if (typeof buildClassroomsAndZones === 'function') {
    buildClassroomsAndZones(scene);
  }
  if (typeof restyleBlockC === 'function') restyleBlockC(scene);
}

function applyDollPresetToAvatar(presetId) {
  if (!scene || !avatar || typeof DOLL_PRESETS === 'undefined') return;
  const preset = DOLL_PRESETS[presetId] || DOLL_PRESETS.explorer;

  const prevPos = avatar.position.clone();
  const prevRotY = avatar.rotation.y || 0;
  const wasPlaying = pathController ? pathController.playing : false;
  const prevProgress = pathController ? pathController.progress : 0;

  scene.remove(avatar);
  avatar = createHumanMesh(prevPos);
  avatar.rotation.y = prevRotY;
  avatar.scale.setScalar(preset.scale || 1.0);

  avatar.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      const matName = (child.name || '').toLowerCase();
      if (matName.includes('head') || matName.includes('face') || matName.includes('skin')) {
        child.material.color.setHex(preset.skinColor);
      } else if (matName.includes('hair')) {
        child.material.color.setHex(preset.hairColor);
      } else if (matName.includes('leg') || matName.includes('pant')) {
        child.material.color.setHex(preset.pantsColor);
      } else {
        child.material.color.setHex(preset.shirtColor);
      }
      if (child.material.emissive) {
        child.material.emissive.setHex(preset.accentColor).multiplyScalar(0.15);
      }
    }
  });

  scene.add(avatar);

  if (pathController) {
    pathController.avatar = avatar;
    pathController.playing = wasPlaying;
    pathController.progress = prevProgress;
  }
}

function refreshDestinationDropdown(selectedCode) {
  const destSelect = document.getElementById('dest-location');
  if (!destSelect || typeof CLASSROOMS === 'undefined') return;

  const prev = selectedCode || destSelect.value;
  const upperFloors = ['C1', 'C2', 'C3', 'C4'];
  const groundCRooms = Object.values(CLASSROOMS).filter((r) => r.block === 'Block-C' && !upperFloors.includes(r.floor));
  const c1Rooms = Object.values(CLASSROOMS).filter((r) => r.block === 'Block-C' && r.floor === 'C1');
  const c2Rooms = Object.values(CLASSROOMS).filter((r) => r.block === 'Block-C' && r.floor === 'C2');
  const c3Rooms = Object.values(CLASSROOMS).filter((r) => r.block === 'Block-C' && r.floor === 'C3');
  const c4Rooms = Object.values(CLASSROOMS).filter((r) => r.block === 'Block-C' && r.floor === 'C4');
  const blockBRooms = Object.values(CLASSROOMS).filter((r) => r.block !== 'Block-C');

  let html = '';
  if (groundCRooms.length > 0) {
    html += `<optgroup label="Block C (Ground Floor)">`;
    html += groundCRooms.map((r) => `<option value="${r.code}">${r.code} (${r.name})</option>`).join('');
    html += `</optgroup>`;
  }
  if (c1Rooms.length > 0) {
    html += `<optgroup label="Block C (Level C1)">`;
    html += c1Rooms.map((r) => `<option value="${r.code}">${r.code} (${r.name})</option>`).join('');
    html += `</optgroup>`;
  }
  if (c2Rooms.length > 0) {
    html += `<optgroup label="Block C (Level 2)">`;
    html += c2Rooms.map((r) => `<option value="${r.code}">${r.code} (${r.name})</option>`).join('');
    html += `</optgroup>`;
  }
  if (c3Rooms.length > 0) {
    html += `<optgroup label="Block C (Level 3)">`;
    html += c3Rooms.map((r) => `<option value="${r.code}">${r.code} (${r.name})</option>`).join('');
    html += `</optgroup>`;
  }
  if (c4Rooms.length > 0) {
    html += `<optgroup label="Block C (Level 4)">`;
    html += c4Rooms.map((r) => `<option value="${r.code}">${r.code} (${r.name})</option>`).join('');
    html += `</optgroup>`;
  }
  if (blockBRooms.length > 0) {
    html += `<optgroup label="Block B">`;
    html += blockBRooms.map((r) => `<option value="${r.code}">${r.code} (${r.name})</option>`).join('');
    html += `</optgroup>`;
  }

  destSelect.innerHTML = html;
  if (prev && CLASSROOMS[prev]) {
    destSelect.value = prev;
  }
}

function updateBlockButtonsUI(activeKey) {
  const buttons = document.querySelectorAll('#block-selector-grid [data-block]');
  buttons.forEach((btn) => {
    const blockAttr = btn.getAttribute('data-block');
    const isActive = blockAttr === activeKey;
    const spanClass = blockAttr === 'Block-G' ? 'col-span-2 ' : '';
    btn.className = isActive
      ? `${spanClass}block-pill py-1.5 rounded-xl text-xs font-semibold bg-cyan-600 text-white border border-cyan-400/50 transition`
      : `${spanClass}block-pill py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-gray-300 hover:bg-slate-700 hover:text-white border border-slate-700/70 transition`;
  });
}

function selectStartingBlock(blockKey) {
  if (!FALLBACK_CAMPUS_BLOCKS[blockKey]) return;
  currentUserBlock = blockKey;
  syncLocationUI();

  if (!scene) initThreeJS();
  calculateCampusRoute();
}

function onDestinationClassroomChange() {
  if (!scene) initThreeJS();
  calculateCampusRoute();
}

function setCurrentBlock(blockKey) {
  if (!FALLBACK_CAMPUS_BLOCKS[blockKey]) return;
  currentUserBlock = blockKey;

  const info = getBlockStartInfo(currentUserBlock);
  if (avatar && typeof moveHumanTo === 'function') {
    moveHumanTo(avatar, new THREE.Vector3(info.x, info.y, info.z));
  }

  if (pathController) {
    pathController.clearPath();
  }

  const statusLabel = document.getElementById('route-status');
  if (statusLabel) {
    statusLabel.textContent = 'Ready';
  }

  syncLocationUI();
}

function syncLocationUI() {
  const locText = document.getElementById('detected-location-text');
  const locSelect = document.getElementById('start-location');
  const info = getBlockStartInfo(currentUserBlock);

  if (locText) {
    locText.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${info.label}`;
  }
  if (locSelect && locSelect.value !== currentUserBlock) {
    locSelect.value = currentUserBlock;
  }
  updateBlockButtonsUI(currentUserBlock);
}

function calculateCampusRoute() {
  const destSelect = document.getElementById('dest-location');
  const destCode = destSelect && destSelect.value
    ? destSelect.value
    : (typeof CLASSROOMS !== 'undefined' ? Object.keys(CLASSROOMS)[0] : null);
  const statusLabel = document.getElementById('route-status');

  if (!scene) initThreeJS();
  if (!pathController || !destCode) return;

  const startInfo = getBlockStartInfo(currentUserBlock);
  if (avatar && typeof moveHumanTo === 'function') {
    moveHumanTo(avatar, new THREE.Vector3(startInfo.x, startInfo.y, startInfo.z));
  }

  pathController.planRoute(currentUserBlock, destCode);
  syncLocationUI();

  if (statusLabel) {
    statusLabel.textContent = `${currentUserBlock} → ${destCode}`;
  }
  if (typeof bcSelectForCode === 'function') bcSelectForCode(destCode);
}

function togglePlayback() {
  if (pathController) pathController.togglePlay();
}

function reloadRoute() {
  if (!pathController) return;
  const replayed = pathController.replay();
  const statusLabel = document.getElementById('route-status');
  const destCode = document.getElementById('dest-location')?.value || '';

  if (replayed && statusLabel) {
    statusLabel.textContent = `${currentUserBlock} → ${destCode} (Replaying)`;
  } else if (!replayed && typeof calculateCampusRoute === 'function') {
    calculateCampusRoute();
  }
}

function resetSimulation() {
  if (pathController) pathController.reset();
}

function updateCameraFollow() {
  if (!camera || !controls || !avatar) return;
  if (typeof updateWalkCamera === 'function' && (cameraMode === 'first' || cameraMode === 'follow')) { updateWalkCamera(); return; }

  if (cameraMode === 'first') {
    const eye = typeof getHumanEyePosition === 'function'
      ? getHumanEyePosition(avatar)
      : new THREE.Vector3(avatar.position.x, avatar.position.y + 1.65, avatar.position.z);

    const lookTarget = typeof getHumanForwardTarget === 'function'
      ? getHumanForwardTarget(avatar, 7)
      : new THREE.Vector3(avatar.position.x, avatar.position.y + 1.5, avatar.position.z + 7);

    camera.position.copy(eye);
    controls.target.copy(lookTarget);
  } else if (cameraMode === 'follow') {
    const yaw = avatar.rotation.y || 0;
    const backDist = 7.5;
    const desiredCamPos = new THREE.Vector3(
      avatar.position.x - Math.sin(yaw) * backDist,
      avatar.position.y + 4.2,
      avatar.position.z - Math.cos(yaw) * backDist
    );
    const targetPos = new THREE.Vector3(
      avatar.position.x,
      avatar.position.y + 1.4,
      avatar.position.z
    );

    camera.position.lerp(desiredCamPos, 0.14);
    controls.target.lerp(targetPos, 0.18);
  }
}

function setCameraView(mode) {
  if (!camera || !controls) return;
  cameraMode = mode;

  if (mode === 'top') {
    camera.position.set(0, 96, 0);
    controls.target.set(0, 0, 0);
    controls.update();
  } else if (mode === 'first' && avatar) {
    updateCameraFollow();
    controls.update();
  } else if (mode === 'follow' && avatar) {
    const yaw = avatar.rotation.y || 0;
    camera.position.set(
      avatar.position.x - Math.sin(yaw) * 7.5,
      avatar.position.y + 4.2,
      avatar.position.z - Math.cos(yaw) * 7.5
    );
    controls.target.set(avatar.position.x, avatar.position.y + 1.4, avatar.position.z);
    controls.update();
  } else {
    cameraMode = 'orbit';
    camera.position.set(68, 54, 78);
    controls.target.set(0, 0, 0);
    controls.update();
  }
  if (typeof bcOnCameraMode === 'function') bcOnCameraMode(cameraMode);
  if (typeof walkCamOnMode === 'function') walkCamOnMode(cameraMode);
}

let _ppSkip = false;
function renderLoop() {
  requestAnimationFrame(renderLoop);
  if (pathController) pathController.update();
  if (cameraMode === 'first' || cameraMode === 'follow') {
    updateCameraFollow();
  }
  if (controls) controls.update();
  try { if (typeof bcStep === 'function') bcStep(); } catch (e) { /* level explorer is optional */ }
  if (window.PP_LOWQ) { _ppSkip = !_ppSkip; if (_ppSkip) return; }   // phones: draw every other frame (about 30 fps) to stay cool and smooth
  try { if (typeof updateCampusAmbient === 'function') updateCampusAmbient(performance.now() / 1000); } catch (e) { /* background is optional */ }
  try { if (typeof updateCampusLife === 'function') updateCampusLife(performance.now() / 1000); } catch (e) { /* campus life is optional */ }
  try { updateRoomLabels(); } catch (e) { /* labels are cosmetic */ }
  if (renderer && scene && camera) renderer.render(scene, camera);
}