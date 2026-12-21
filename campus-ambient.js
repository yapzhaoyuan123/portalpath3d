// campus-ambient.js - warm sunset campus + living background (clouds, birds, fireflies, petals, fountain, students).
// Cosmetic only. Call buildCampusAmbient(scene) once after the environment, updateCampusAmbient(seconds) every frame.

const AMB = { ready: false, clouds: [], birds: [], people: [], pollen: null, petals: null, jet: null, water: null, ripples: [], stars: null };
const AMB_BLOCKS = [[-48, 0, 14], [-48, -24, 16], [42, -22, 14], [46, 14, 22], [0, -38, 12], [-18, -40, 15]];
const AMB_Q = window.PP_LOWQ ? 0.25 : 1;   // fewer animated pieces on weaker phones
let _ambSeed = 5;
const ambR = () => { _ambSeed = (_ambSeed * 9301 + 49297) % 233280; return _ambSeed / 233280; };
function ambCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function ambSkyTexture() {
  const c = ambCanvas(1024, 512), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  [[0, '#120c3a'], [0.22, '#2b1f6b'], [0.36, '#7a3a8c'], [0.45, '#e0607e'], [0.5, '#ffa05a'], [0.54, '#ffd08a'], [0.6, '#ffb070'], [0.7, '#5a3a60'], [1, '#1a1a30']].forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; return t;
}

function ambGroundTexture() {
  const S = window.PP_LOWQ ? 1024 : 2048, k = S / 420, c = ambCanvas(S, S), x = c.getContext('2d');
  const P = (wx, wz) => [(wx + 210) * k, (wz + 210) * k];
  x.fillStyle = '#3f7a47'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 1500; i++) {                       // lawn variation
    x.fillStyle = ambR() > 0.5 ? 'rgba(86,150,82,0.10)' : 'rgba(30,80,50,0.10)';
    x.beginPath(); x.arc(ambR() * S, ambR() * S, 12 + ambR() * 40, 0, 7); x.fill();
  }
  x.lineCap = 'round';
  const path = (x1, z1, x2, z2, w) => {
    const a = P(x1, z1), b = P(x2, z2);
    [['#b5a47e', w + 0.8], ['#d6c7a1', w], ['#e8dcc0', w * 0.18]].forEach(([col, lw]) => {
      x.strokeStyle = col; x.lineWidth = lw * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    });
  };
  AMB_BLOCKS.forEach(([bx, bz]) => path(bx, bz, 0, 0, 3.6));
  path(-48, 0, -48, -24, 3); path(-18, -40, 0, -38, 3); path(42, -22, 46, 14, 3);
  const o = P(0, 0);                                      // plaza around Block C
  [[31, '#b5a47e'], [30, '#d6c7a1'], [27, '#cdbd98'], [26.4, '#b5a47e'], [24, '#d6c7a1']].forEach(([r, col]) => { x.fillStyle = col; x.beginPath(); x.arc(o[0], o[1], r * k, 0, 7); x.fill(); });
  for (let i = 0; i < 260; i++) {                         // flowers
    const wx = (ambR() - 0.5) * 380, wz = (ambR() - 0.5) * 380, p = P(wx, wz);
    x.fillStyle = ['#f9a8d4', '#fde047', '#ffffff', '#fb923c'][i % 4];
    x.beginPath(); x.arc(p[0], p[1], 1.5 + ambR() * 2.5, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

function ambGlow(hex, size) {
  const c = ambCanvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, hex); g.addColorStop(0.25, hex); g.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
  s.scale.set(size, size, 1); return s;
}

let _ambDot = null;
function ambDot() {                                        // soft round dot so particles are circles, not squares
  if (_ambDot) return _ambDot;
  const c = ambCanvas(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); _ambDot = new THREE.CanvasTexture(c); return _ambDot;
}
function ambPoints(n, color, size, spread, yMin, yMax) {
  const arr = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { arr[i * 3] = (ambR() - 0.5) * spread; arr[i * 3 + 1] = yMin + ambR() * (yMax - yMin); arr[i * 3 + 2] = (ambR() - 0.5) * spread; ph[i] = ambR() * 6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: ambDot(), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.userData = { arr, ph, n, spread, yMin, yMax }; pts.frustumCulled = false; return pts;
}

function buildCampusAmbient(sc) {
  if (typeof THREE === 'undefined' || !sc || AMB.ready) return;
  AMB.ready = true; _ambSeed = 5;
  const root = new THREE.Group(); root.name = 'campus-ambient'; sc.add(root);

  const dome = sc.getObjectByName('portal-sky-dome'); if (dome) { if (dome.material.map) dome.material.map.dispose(); dome.material.map = ambSkyTexture(); }
  const ground = sc.getObjectByName('portal-campus-ground');
  if (ground) { const t = ambGroundTexture(); if (ground.material.map) ground.material.map.dispose(); ground.material.map = t; ground.material.roughness = 0.9; ground.material.metalness = 0; ground.material.needsUpdate = true; }
  sc.fog = new THREE.FogExp2(0x9a5a7a, 0.0014);

  sc.traverse((o) => {                                                  // warm up the blue lighting
    if (o.isAmbientLight) { o.color.set(0xfff0e0); o.intensity = 1.0; }
    if (o.isDirectionalLight) { const h = o.color.getHex(); if (h === 0x7dd3fc) { o.color.set(0xffd9a8); o.intensity = 1.5; } else { o.color.set(0xf0abfc); o.intensity = 0.6; } }
    if (o.isMesh && o.geometry && o.geometry.type === 'RingGeometry' && o.geometry.parameters.innerRadius === 25) o.material.color.set(0xf59e0b);
    if (o.name === 'portal-tree') o.visible = false;                    // replaced by the varied trees below
  });
  root.add(new THREE.HemisphereLight(0xffc9a8, 0x2f5d3a, 0.55));

  const sun = ambGlow('rgba(255,236,170,1)', 130); sun.position.set(-190, 38, -170); root.add(sun);   // setting sun

  const sp = new Float32Array(300 * 3);                                  // twinkling stars
  for (let i = 0; i < 300; i++) { const a = ambR() * 6.28, e = 0.35 + ambR() * 1.1, r = 330; sp[i * 3] = Math.cos(a) * Math.cos(e) * r; sp[i * 3 + 1] = Math.sin(e) * r; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  AMB.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, map: ambDot(), transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
  root.add(AMB.stars);

  for (let i = 0; i < Math.round(10 * AMB_Q); i++) {                      // clouds drifting around the horizon
    const c = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd9e8 : 0xfff1d6, transparent: true, opacity: 0.88, fog: false });
    for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(5 + ambR() * 3, 12, 8), m); s.scale.set(1.6, 0.65, 1); s.position.set((k - 2) * 6, ambR() * 2, ambR() * 3); c.add(s); }
    c.userData = { ang: ambR() * 6.28, rad: 130 + ambR() * 70, y: 40 + ambR() * 30, sp: 0.004 + ambR() * 0.006 };
    root.add(c); AMB.clouds.push(c);
  }

  const wingMat = new THREE.MeshBasicMaterial({ color: 0x1f2937, side: THREE.DoubleSide });
  for (let i = 0; i < Math.round(7 * AMB_Q); i++) {                       // flock of birds
    const b = new THREE.Group(), L = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.5), wingMat), R = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.5), wingMat);
    L.position.x = -0.75; R.position.x = 0.75; b.add(L, R); b.userData = { L, R, ph: ambR() * 6.28, rad: 70 + ambR() * 45, y: 36 + ambR() * 16, sp: 0.12 + ambR() * 0.06, a0: ambR() * 6.28 };
    root.add(b); AMB.birds.push(b);
  }

  AMB.pollen = ambPoints(Math.round(260 * AMB_Q), 0xffe9a8, 0.9, 240, 1, 24); root.add(AMB.pollen);     // fireflies
  AMB.petals = ambPoints(Math.round(220 * AMB_Q), 0xffc0d9, 0.8, 240, 0, 40); root.add(AMB.petals);     // falling petals

  // varied trees (round crowns: green, autumn gold, blossom pink)
  const N = Math.round(46 * AMB_Q), trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.5, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }), N);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, flatShading: true }), N);
  const d = new THREE.Object3D(), cols = [0x3f9b4a, 0x4caf50, 0x2e7d32, 0x66bb6a, 0xf4b942, 0xe9783c, 0xf8a5c2];
  let placed = 0, guard = 0;
  while (placed < N && guard++ < 800) {
    const x = (ambR() - 0.5) * 230, z = (ambR() - 0.5) * 230;
    if (Math.hypot(x, z) < 33 || Math.abs(Math.hypot(x, z) - 85.5) < 9 || (x > -2 && x < 46 && z > 48 && z < 80) || (Math.abs(x) < 17 && z > 28 && z < 60) || AMB_BLOCKS.some(([bx, bz, w]) => Math.abs(x - bx) < w / 2 + 12 && Math.abs(z - bz) < w / 2 + 12) || Math.hypot(x + 28, z - 30) < 9) continue;
    const s = 0.8 + ambR() * 0.7;
    d.position.set(x, 1.2 * s - 0.35, z); d.scale.set(s, s, s); d.rotation.set(0, 0, 0); d.updateMatrix(); trunks.setMatrixAt(placed, d.matrix);
    d.position.set(x, 4.4 * s - 0.35, z); d.updateMatrix(); crowns.setMatrixAt(placed, d.matrix);
    crowns.setColorAt(placed, new THREE.Color(cols[Math.floor(ambR() * cols.length)])); placed++;
  }
  root.add(trunks, crowns);

  // fountain with animated water jet
  const fx = -28, fz = 30, fg = new THREE.Group(); fg.position.set(fx, -0.3, fz);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.1, 0.7, 32), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.6 })); rim.position.set(0, 0.35, 0); fg.add(rim);
  AMB.water = new THREE.Mesh(new THREE.CircleGeometry(5.3, 32), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }));
  AMB.water.rotation.x = -Math.PI / 2; AMB.water.position.y = 0.72; fg.add(AMB.water);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 1.6, 12), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })); ped.position.set(0, 1.2, 0); fg.add(ped);
  for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.y = 0.75; fg.add(r); AMB.ripples.push(r); }
  AMB.jet = ambPoints(110, 0xe0f2fe, 0.55, 0.1, 0, 0); AMB.jet.userData.ang = Array.from({ length: 110 }, () => ambR() * 6.28); fg.add(AMB.jet);
  root.add(fg);

  const shirts = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7, 0xec4899, 0x14b8a6];      // students walking the paths
  AMB_BLOCKS.forEach(([bx, bz, w], bi) => {
    const len = Math.hypot(bx, bz), ux = -bx / len, uz = -bz / len, sx = bx + ux * (w / 2 + 9), sz = bz + uz * (w / 2 + 9);
    for (let k = 0; k < 2; k++) {
      const p = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.1, 10), new THREE.MeshStandardMaterial({ color: shirts[(bi * 2 + k) % shirts.length] }));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf1c27d }));
      body.position.y = 0.95; head.position.y = 1.78; p.add(body, head);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.26), new THREE.MeshStandardMaterial({ color: [0x1e293b, 0xb91c1c, 0x0f766e][k + bi % 2] })); pack.position.set(0, 1.0, -0.36); p.add(pack);
      if ((bi + k) % 3 === 0) {                                   // fresh graduate with a mortarboard
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 0.7), new THREE.MeshStandardMaterial({ color: 0x111827 })); cap.position.y = 2.1; cap.rotation.y = 0.78; p.add(cap);
        const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0x111827 })); cb.position.y = 2.02; p.add(cb);
      }
      p.userData = { sx, sz, ex: -ux * 29, ez: -uz * 29, off: ambR(), sp: 0.018 + ambR() * 0.014, lat: (k ? 0.9 : -0.9) };
      root.add(p); AMB.people.push(p);
    }
  });
}

function updateCampusAmbient(t) {
  if (!AMB.ready) return;
  AMB.stars.material.opacity = 0.55 + 0.35 * Math.sin(t * 1.7);
  AMB.clouds.forEach((c) => { const u = c.userData, a = u.ang + t * u.sp; c.position.set(Math.cos(a) * u.rad, u.y, Math.sin(a) * u.rad); c.rotation.y = -a; });
  AMB.birds.forEach((b) => {
    const u = b.userData, a = u.a0 + t * u.sp, r = u.rad + Math.sin(t * 0.3 + u.ph) * 8;
    b.position.set(Math.cos(a) * r, u.y + Math.sin(t * 0.7 + u.ph) * 2, Math.sin(a) * r); b.rotation.y = -a;
    const f = Math.sin(t * 9 + u.ph) * 0.6; u.L.rotation.z = f; u.R.rotation.z = -f;
  });
  [[AMB.pollen, 0.4, false], [AMB.petals, 1.1, true]].forEach(([p, fall, down]) => {
    const u = p.userData, a = u.arr;
    for (let i = 0; i < u.n; i++) {
      const j = i * 3;
      a[j] += Math.sin(t * 0.6 + u.ph[i]) * 0.02 + 0.01;
      a[j + 2] += Math.cos(t * 0.5 + u.ph[i]) * 0.02;
      a[j + 1] += down ? -0.025 * fall : Math.sin(t * 0.9 + u.ph[i]) * 0.012;
      if (a[j + 1] < u.yMin) a[j + 1] = u.yMax;
      if (a[j] > u.spread / 2) a[j] = -u.spread / 2;
    }
    p.geometry.attributes.position.needsUpdate = true;
  });
  AMB.water.material.emissiveIntensity = 0.3 + 0.15 * Math.sin(t * 2);
  AMB.ripples.forEach((r, i) => { const k = (t * 0.35 + i * 0.5) % 1; r.scale.set(1 + k * 4.5, 1 + k * 4.5, 1); r.material.opacity = 0.7 * (1 - k); });
  const jp = AMB.jet.userData, ja = jp.arr;
  for (let i = 0; i < jp.n; i++) { const u = (t * 0.8 + jp.ph[i] / 6.28) % 1, r = 3 * u; ja[i * 3] = Math.cos(jp.ang[i]) * r; ja[i * 3 + 1] = 1.9 + 4 * 3.2 * u * (1 - u); ja[i * 3 + 2] = Math.sin(jp.ang[i]) * r; }
  AMB.jet.geometry.attributes.position.needsUpdate = true;
  AMB.people.forEach((p) => {
    const u = p.userData, k = (t * u.sp + u.off) % 2, f = k < 1 ? k : 2 - k;
    const dx = u.ex - u.sx, dz = u.ez - u.sz, L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
    p.position.set(u.sx + dx * f + nx * u.lat, Math.abs(Math.sin(t * 7 + u.off * 9)) * 0.12 - 0.3, u.sz + dz * f + nz * u.lat);
    p.rotation.y = Math.atan2(dx, dz) + (k < 1 ? 0 : Math.PI);
  });
}