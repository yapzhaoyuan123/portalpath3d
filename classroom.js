// classroom.js - Ground floor CG-01..CG-06, Block B, Level C1 rooms & blueprint zones

const DEFAULT_CLASSROOMS = {
  // Ground Floor Block C
  'CG-01': { code: 'CG-01', name: 'Classroom CG-01', floor: 'Ground', block: 'Block-C', x: 6.5,  y: 0.2, z: -13.5, color: 0x38bdf8 },
  'CG-02': { code: 'CG-02', name: 'Classroom CG-02', floor: 'Ground', block: 'Block-C', x: 13.5, y: 0.2, z: -6.5,  color: 0x22d3ee },
  'CG-03': { code: 'CG-03', name: 'Classroom CG-03', floor: 'Ground', block: 'Block-C', x: 13.5, y: 0.2, z: 4.5,   color: 0x34d399 },
  'CG-04': { code: 'CG-04', name: 'Classroom CG-04', floor: 'Ground', block: 'Block-C', x: 8.5,  y: 0.2, z: 12.5,  color: 0xa78bfa },
  'CG-05': { code: 'CG-05', name: 'Classroom CG-05', floor: 'Ground', block: 'Block-C', x: 2.0,  y: 0.2, z: 15.0,  color: 0xfbbf24 },
  'CG-06': { code: 'CG-06', name: 'Postgraduate Research Lab CG-06', floor: 'Ground', block: 'Block-C', x: -9.5, y: 0.2, z: 13.5, color: 0xf472b6 },

  // Level C1 (from blueprint)
  'C-101': { code: 'C-101', name: 'FOSSLA Music Studio C-101', floor: 'C1', block: 'Block-C', x: -12.5, y: 6.7, z: -10.5, color: 0x38bdf8 },
  'C-102': { code: 'C-102', name: 'FOSSLA Faculty of Social Science & Liberal Arts C-102', floor: 'C1', block: 'Block-C', x: -2.0, y: 6.7, z: -15.5, color: 0x60a5fa },
  'C-103': { code: 'C-103', name: 'FOSSLA School of Music C-103', floor: 'C1', block: 'Block-C', x: 14.5, y: 6.7, z: -7.5, color: 0x34d399 },
  'C-104': { code: 'C-104', name: 'Centre for Pre-U Studies C-104', floor: 'C1', block: 'Block-C', x: 13.5, y: 6.7, z: 11.5, color: 0xfbbf24 },
  'C-105': { code: 'C-105', name: 'FOSSLA English & MPW Department C-105', floor: 'C1', block: 'Block-C', x: -1.5, y: 6.7, z: 15.5, color: 0xa78bfa },
  'C-106': { code: 'C-106', name: 'FOSSLA De Institute of Art and Design Wet Studio C-106', floor: 'C1', block: 'Block-C', x: -12.5, y: 6.7, z: 11.0, color: 0xf472b6 },
  'C-107': { code: 'C-107', name: 'Classroom C-107', floor: 'C1', block: 'Block-C', x: -15.5, y: 6.7, z: 3.5, color: 0x22d3ee },
  'C-113': { code: 'C-113', name: 'Music Classroom C-113', floor: 'C1', block: 'Block-C', x: 3.0, y: 6.7, z: -6.5, color: 0x2dd4bf },
  'C-115': { code: 'C-115', name: 'Music Classroom C-115', floor: 'C1', block: 'Block-C', x: 3.0, y: 6.7, z: 0.5, color: 0x38bdf8 },
  'C-123': { code: 'C-123', name: 'Music Classroom C-123', floor: 'C1', block: 'Block-C', x: 3.5, y: 6.7, z: 6.5, color: 0x818cf8 },

  // Block B Target
  'B-01-01': { code: 'B-01-01', name: 'Block B Classroom', floor: 'Ground', block: 'Block-B', x: -48, y: 0.2, z: -24, color: 0x60a5fa }
};

let CLASSROOMS = JSON.parse(JSON.stringify(DEFAULT_CLASSROOMS));
let activeClassroomsGroup = null;

function createRoomCodeLabel(code, hexColor) {
  const cssHex = `#${(hexColor || 0x38bdf8).toString(16).padStart(6, '0')}`;
  if (typeof createFloatingLabel === 'function') {
    return createFloatingLabel(code, {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: cssHex,
      textColor: '#ffffff',
      fontSize: 42,
      scaleX: 4.8,
      scaleY: 1.45
    });
  }
  return null;
}

function buildClassroomsAndZones(scene) {
  if (activeClassroomsGroup && scene) {
    scene.remove(activeClassroomsGroup);
  }

  const group = new THREE.Group();
  group.name = 'portal-block-c-zones';
  const dividerMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65 });
  const groundZoneMat = new THREE.MeshStandardMaterial({ color: 0x283548, roughness: 0.75 });
  const c1ZoneMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.7 });

  Object.values(CLASSROOMS).forEach((info) => {
    if (['C2', 'C3', 'C4'].includes(info.floor)) return;   // Levels 2 to 4 are built by main.js on their own floors
    const isBlockB = info.block === 'Block-B';
    const isC1 = info.floor === 'C1' || info.y >= 5;
    const roomW = info.code === 'CG-06' ? 6.5 : 4.8;
    const roomD = 4.2;

    if (!isBlockB) {
      const baseFloorY = isC1 ? 6.5 : 0;
      const floorTint = new THREE.Mesh(
        new THREE.BoxGeometry(roomW, 0.08, roomD),
        new THREE.MeshStandardMaterial({ color: info.color || 0x38bdf8, transparent: true, opacity: 0.3 })
      );
      floorTint.position.set(info.x, baseFloorY + 0.04, info.z);
      group.add(floorTint);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, roomD), dividerMat);
      leftWall.position.set(info.x - roomW / 2, baseFloorY + 1.1, info.z);
      group.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, roomD), dividerMat);
      rightWall.position.set(info.x + roomW / 2, baseFloorY + 1.1, info.z);
      group.add(rightWall);
    }

    const markerY = isBlockB ? 15.5 : (isC1 ? 7.8 : 1.4);
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(isBlockB ? 0.9 : 0.52, 0),
      new THREE.MeshStandardMaterial({
        color: info.color || 0x38bdf8,
        emissive: info.color || 0x38bdf8,
        emissiveIntensity: 0.45
      })
    );
    marker.position.set(info.x, markerY, info.z);
    marker.userData = { roomCode: info.code };
    group.add(marker);

    const label = createRoomCodeLabel(info.code, info.color || 0x38bdf8);
    if (label) {
      if (isBlockB) label.scale.set(6.5, 1.9, 1);
      const labelY = isBlockB ? 17.5 : (isC1 ? 9.3 : 3.1);
      const labelZ = isBlockB ? info.z + 4.5 : info.z;
      label.position.set(info.x, labelY, labelZ);
      group.add(label);
    }
  });

  // Ground Floor blueprint zones (y = 0)
  const groundBlueprintZones = [
    { x: -13.5, z: -8.5,  w: 5.5,  d: 4.8, h: 2.2 },
    { x: -14.5, z: 5.5,   w: 5.5,  d: 5.2, h: 2.2 },
    { x: -7.5,  z: -2.0,  w: 5.0,  d: 4.5, h: 2.0 },
    { x: 1.5,   z: -2.5,  w: 5.8,  d: 5.0, h: 2.0 },
    { x: -4.5,  z: 2.5,   w: 4.6,  d: 3.6, h: 1.8 },
    { x: 1.2,   z: 3.8,   w: 5.6,  d: 3.8, h: 1.8 },
    { x: -3.2,  z: -6.8,  w: 3.8,  d: 3.2, h: 1.8 },
    { x: 1.5,   z: -6.8,  w: 4.2,  d: 3.2, h: 1.8 },
    { x: 8.5,   z: -5.0,  w: 3.2,  d: 3.2, h: 1.2 },
    { x: 9.0,   z: 5.5,   w: 3.2,  d: 3.2, h: 1.2 },
    { x: -3.5,  z: 12.5,  w: 3.4,  d: 3.0, h: 1.2 },
    { x: -2.5,  z: -13.5, w: 3.8,  d: 3.0, h: 1.2 },
    { x: 23.5,  z: -8.5,  w: 10.0, d: 4.2, h: 2.2 },
    { x: 23.5,  z: -3.5,  w: 10.0, d: 4.2, h: 2.2 },
    { x: 23.5,  z: 1.5,   w: 10.0, d: 4.2, h: 2.2 }
  ];

  groundBlueprintZones.forEach((z) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(z.w, z.h, z.d), groundZoneMat);
    block.position.set(z.x, z.h / 2, z.z);
    group.add(block);
  });

  // Level C1 blueprint zones (y = 6.5: Practice Room, Music Studios, Labs, Lobby 5/6)
  const c1BlueprintZones = [
    { x: -3.5,  z: 0.5,   w: 2.4,  d: 11.0, h: 1.8 },
    { x: -8.5,  z: -5.5,  w: 5.2,  d: 4.4,  h: 1.8 },
    { x: -8.5,  z: 4.5,   w: 5.2,  d: 5.0,  h: 1.8 },
    { x: 9.5,   z: -1.5,  w: 4.6,  d: 6.5,  h: 1.8 },
    { x: 9.5,   z: 6.5,   w: 4.4,  d: 4.4,  h: 1.8 },
    { x: -15.5, z: -4.5,  w: 3.6,  d: 4.2,  h: 1.6 },
    { x: -15.5, z: 8.5,   w: 3.6,  d: 3.6,  h: 1.6 }
  ];

  c1BlueprintZones.forEach((z) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(z.w, z.h, z.d), c1ZoneMat);
    block.position.set(z.x, 6.5 + z.h / 2, z.z);
    group.add(block);
  });

  activeClassroomsGroup = group;
  scene.add(group);
  return group;
}

function getClassroomPosition(code) {
  const room = CLASSROOMS[code] || Object.values(CLASSROOMS)[0];
  return new THREE.Vector3(room.x, room.y, room.z);
}