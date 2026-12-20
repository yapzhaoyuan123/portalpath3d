// campus-background.js - Dedicated 3D sky dome, campus ground terrain, courtyard & surrounding environment

function createPortalSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Richer twilight / sunset-cyan-violet sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, '#070b1e');
  grad.addColorStop(0.32, '#162447');
  grad.addColorStop(0.58, '#1f4068');
  grad.addColorStop(0.78, '#1b6ca8');
  grad.addColorStop(0.92, '#2ec4b6');
  grad.addColorStop(1.0, '#0f2027');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Warm/cyan horizon glow
  const glow = ctx.createRadialGradient(
    canvas.width * 0.5,
    canvas.height * 0.76,
    25,
    canvas.width * 0.5,
    canvas.height * 0.76,
    canvas.width * 0.52
  );
  glow.addColorStop(0, 'rgba(94, 234, 212, 0.35)');
  glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.18)');
  glow.addColorStop(1, 'rgba(7, 11, 30, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Starfield in upper sky
  for (let i = 0; i < 200; i++) {
    const x = (i * 211) % canvas.width;
    const y = (i * 97) % Math.floor(canvas.height * 0.48);
    const r = i % 4 === 0 ? 1.8 : 1.0;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(165, 243, 252, 0.85)' : 'rgba(241, 245, 249, 0.65)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

function createPortalGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Campus terrain base
  ctx.fillStyle = '#0e1f30';
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft green campus lawns/quadrants
  const lawnZones = [
    { x: 256, y: 256, r: 190, color: 'rgba(16, 185, 129, 0.14)' },
    { x: 768, y: 256, r: 190, color: 'rgba(20, 184, 166, 0.14)' },
    { x: 256, y: 768, r: 190, color: 'rgba(56, 189, 248, 0.10)' },
    { x: 768, y: 768, r: 190, color: 'rgba(16, 185, 129, 0.14)' }
  ];
  lawnZones.forEach((z) => {
    const g = ctx.createRadialGradient(z.x, z.y, 15, z.x, z.y, z.r);
    g.addColorStop(0, z.color);
    g.addColorStop(1, 'rgba(14, 31, 48, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Main campus walkways
  ctx.fillStyle = '#1e354d';
  ctx.fillRect(468, 0, 88, 1024);
  ctx.fillRect(0, 468, 1024, 88);

  // Walkway edge highlights
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(468, 0, 88, 1024);
  ctx.strokeRect(0, 468, 1024, 88);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
  ctx.lineWidth = 1;
  for (let p = 0; p <= 1024; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function applyCampusBackground(targetScene) {
  if (!targetScene || typeof THREE === 'undefined') return;

  // Remove old background objects if re-applied
  ['portal-sky-dome', 'portal-campus-ground', 'portal-courtyard-ring', 'portal-campus-trees'].forEach((name) => {
    const existing = targetScene.getObjectByName(name);
    if (existing) targetScene.remove(existing);
  });

  // Sky dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(350, 32, 24),
    new THREE.MeshBasicMaterial({
      map: createPortalSkyTexture(),
      side: THREE.BackSide,
      depthWrite: false
    })
  );
  skyDome.name = 'portal-sky-dome';
  targetScene.add(skyDome);

  // Light fog so distant edges blend smoothly
  targetScene.fog = new THREE.FogExp2(0x10243b, 0.0022);

  // Textured ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(380, 380),
    new THREE.MeshStandardMaterial({
      map: createPortalGroundTexture(),
      roughness: 0.8,
      metalness: 0.1
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  ground.name = 'portal-campus-ground';
  targetScene.add(ground);

  // Courtyard accent ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(24, 25.4, 64),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.08;
  ring.name = 'portal-courtyard-ring';
  targetScene.add(ring);

  // Trees around campus perimeter
  const treesGroup = new THREE.Group();
  treesGroup.name = 'portal-campus-trees';
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 });

  const spots = [
    [-18, -26], [18, -26], [-42, -24], [38, -10],
    [-16, 28], [26, 26], [-44, 22], [42, 18]
  ];

  spots.forEach(([x, z]) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.4, 8), trunkMat);
    trunk.position.y = 1.1;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4.8, 7), leafMat);
    crown.position.y = 4.0;
    tree.add(trunk, crown);
    tree.position.set(x, -0.1, z);
    treesGroup.add(tree);
  });

  targetScene.add(treesGroup);
}