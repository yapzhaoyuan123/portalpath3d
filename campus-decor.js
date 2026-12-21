// campus-decor.js - turns the plain Block A/B/D/E/F/G boxes into university-style buildings.
// Purely cosmetic: it ADDS meshes next to the original boxes and never moves or changes them.

const CD_SPECS = [
  { key: 'A', x: -48, z: 0,   w: 14, d: 14, h: 12, body: 0x475569, extra: 'wing' },
  { key: 'B', x: -48, z: -24, w: 16, d: 14, h: 15, body: 0x2563eb, extra: 'tower' },
  { key: 'D', x: 42,  z: -22, w: 14, d: 14, h: 10, body: 0x475569, extra: 'wingE' },
  { key: 'E', x: 46,  z: 14,  w: 22, d: 16, h: 22, body: 0x475569, extra: 'stepped' },
  { key: 'F', x: 0,   z: -38, w: 12, d: 12, h: 12, body: 0x475569, extra: 'dome' },
  { key: 'G', x: -18, z: -40, w: 15, d: 15, h: 18, body: 0x475569, extra: 'clock' }
];

let _cdSeed = 11;
function cdRand() { _cdSeed = (_cdSeed * 9301 + 49297) % 233280; return _cdSeed / 233280; }
const cdMat = (hex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.7, metalness: 0.1 }, o));
const cdBox = (w, h, d, mat, x, y, z, g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };

// Window grid on the four faces of a box (instanced = cheap even with hundreds of windows)
function cdFacade(g, s, y0, skip, entrance) {
  const faces = [
    { nx: 0, nz: 1, fw: s.w, rot: 0 }, { nx: 0, nz: -1, fw: s.w, rot: Math.PI },
    { nx: 1, nz: 0, fw: s.d, rot: Math.PI / 2 }, { nx: -1, nz: 0, fw: s.d, rot: -Math.PI / 2 }
  ];
  const rows = Math.max(1, Math.floor((s.h - 2.2) / 3));
  const spots = [];
  faces.forEach((f, fi) => {
    if (skip.indexOf(fi) >= 0) return;
    const cols = Math.max(2, Math.floor((f.fw - 1.6) / 2.6)), sp = (f.fw - 1.6) / cols;
    const half = (f.nx ? s.w : s.d) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lat = -f.fw / 2 + 0.8 + sp * (c + 0.5);
      if (entrance && entrance.nx === f.nx && entrance.nz === f.nz && r === 0 && Math.abs(lat) < 3.2) continue;
      const tz = f.nx ? -lat * f.nx : 0;
      spots.push({ x: s.x + f.nx * (half + 0.03) + (f.nz ? lat * f.nz : 0), y: y0 + 2.6 + r * 3, z: s.z + f.nz * (half + 0.03) + tz, rot: f.rot });
    }
  });
  if (!spots.length) return;
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), spots.length);
  const dummy = new THREE.Object3D(), dark = new THREE.Color(0x1e3a5f), lit = new THREE.Color(0xfcd34d);
  spots.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.rot, 0); dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, cdRand() < 0.22 ? lit : dark);
  });
  g.add(im);
  // floor bands + corner pilasters
  const band = cdMat(0x94a3b8);
  for (let r = 0; r <= rows; r++) cdBox(s.w + 0.35, 0.22, s.d + 0.35, band, s.x, y0 + 1.1 + r * 3, s.z, g);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cdBox(0.7, s.h, 0.7, cdMat(0x334155), s.x + a * s.w / 2, y0 + s.h / 2, s.z + b * s.d / 2, g));
}

function cdRoof(g, s, y) {
  const par = cdMat(0x64748b);
  cdBox(s.w + 0.4, 0.6, 0.35, par, s.x, y + 0.3, s.z + s.d / 2, g); cdBox(s.w + 0.4, 0.6, 0.35, par, s.x, y + 0.3, s.z - s.d / 2, g);
  cdBox(0.35, 0.6, s.d + 0.4, par, s.x + s.w / 2, y + 0.3, s.z, g); cdBox(0.35, 0.6, s.d + 0.4, par, s.x - s.w / 2, y + 0.3, s.z, g);
  const ac = cdMat(0xcbd5e1);
  cdBox(1.8, 0.9, 1.3, ac, s.x - s.w / 2 + 2, y + 0.45, s.z - s.d / 2 + 2, g);
  cdBox(1.8, 0.9, 1.3, ac, s.x + s.w / 2 - 2, y + 0.45, s.z + s.d / 2 - 2, g);
}

function cdEntrance(g, s) {
  const toX = Math.abs(s.x) > Math.abs(s.z);
  const nx = toX ? -Math.sign(s.x) : 0, nz = toX ? 0 : -Math.sign(s.z);
  const th = Math.atan2(nx, nz), tx = Math.cos(th), tz = -Math.sin(th), half = (toX ? s.w : s.d) / 2;
  const put = (geo, mat, lat, fwd, y) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(s.x + nx * (half + fwd) + tx * lat, y, s.z + nz * (half + fwd) + tz * lat); m.rotation.y = th; g.add(m); return m;
  };
  put(new THREE.BoxGeometry(6.4, 0.3, 3.2), cdMat(0xf59e0b, { metalness: 0.3 }), 0, 1.6, 3.9);      // canopy
  [-2.8, 2.8].forEach((l) => put(new THREE.BoxGeometry(0.4, 3.8, 0.4), cdMat(0xe2e8f0), l, 2.9, 1.9)); // columns
  put(new THREE.PlaneGeometry(3.2, 3.0), new THREE.MeshBasicMaterial({ color: 0x0b1220, side: THREE.DoubleSide }), 0, 0.04, 1.5); // glass doors
  put(new THREE.PlaneGeometry(0.06, 3.0), new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide }), 0, 0.06, 1.5);   // door split
  put(new THREE.BoxGeometry(5.6, 0.2, 1.4), cdMat(0x94a3b8), 0, 0.8, 0.1);                           // steps
  put(new THREE.BoxGeometry(2.8, 0.06, 11), cdMat(0x475569), 0, 6.5, 0.04);                          // walkway
  [-3.6, 3.6].forEach((l) => {                                                                       // lamp posts
    put(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), cdMat(0x334155), l, 4.2, 1.6);
    put(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfde68a }), l, 4.2, 3.3);
  });
  return { nx, nz };
}

function decorateCampusBlocks(sceneRef) {
  if (typeof THREE === 'undefined' || !sceneRef) return;
  const old = sceneRef.getObjectByName('campus-decor'); if (old) sceneRef.remove(old);
  _cdSeed = 11;
  const g = new THREE.Group(); g.name = 'campus-decor';
  CD_SPECS.forEach((s) => {
    try {
      const plinth = cdBox(s.w + 1.2, 0.5, s.d + 1.2, cdMat(0x1e293b), s.x, 0.25, s.z, g);
      const ent = cdEntrance(g, s);
      cdFacade(g, s, 0, [], ent);
      let roofY = s.h, lift = 0;
      if (s.extra === 'wing') { const w = { x: s.x - 11, z: s.z, w: 8, d: 10, h: 7 }; cdBox(w.w, w.h, w.d, cdMat(0x3b4a63), w.x, 3.5, w.z, g); cdFacade(g, w, 0, [2], null); cdRoof(g, w, 7); }
      if (s.extra === 'tower') { const t = { x: s.x - 10, z: s.z, w: 4, d: 4, h: 17 }; cdBox(t.w, t.h, t.d, cdMat(0x1d4ed8), t.x, 8.5, t.z, g); cdFacade(g, t, 0, [2], null); lift = 3; }
      if (s.extra === 'wingE') { const w = { x: s.x + 11, z: s.z, w: 8, d: 10, h: 6 }; cdBox(w.w, w.h, w.d, cdMat(0x3b4a63), w.x, 3, w.z, g); cdFacade(g, w, 0, [3], null); cdRoof(g, w, 6); }
      if (s.extra === 'stepped') { const t = { x: s.x, z: s.z, w: 14, d: 10, h: 5 }; cdBox(t.w, t.h, t.d, cdMat(0x3b4a63), t.x, s.h + 2.5, t.z, g); cdFacade(g, t, s.h, [], null); roofY = s.h + 5; lift = 5; }
      if (s.extra === 'dome') {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 1.6, 24), cdMat(0x64748b)); drum.position.set(s.x, s.h + 0.8, s.z); g.add(drum);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.4 }));
        dome.position.set(s.x, s.h + 1.6, s.z); g.add(dome); lift = 5;
      }
      if (s.extra === 'clock') {
        cdBox(6, 6, 6, cdMat(0x3b4a63), s.x, s.h + 3, s.z, g);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 3.5, 4), cdMat(0xf59e0b)); roof.position.set(s.x, s.h + 7.75, s.z); roof.rotation.y = Math.PI / 4; g.add(roof);
        [0, 1].forEach((k) => { const c = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide })); c.position.set(s.x + (k ? 3.03 : 0), s.h + 3.4, s.z + (k ? 0 : 3.03)); c.rotation.y = k ? Math.PI / 2 : 0; g.add(c); });
        lift = 6;
      }
      cdRoof(g, s, s.h);
      if (s.extra === 'stepped') cdRoof(g, { x: s.x, z: s.z, w: 14, d: 10 }, s.h + 5);
      if (lift) sceneRef.traverse((o) => {                       // lift the floating name badge above the new roof pieces
        if (o.isSprite && Math.abs(o.position.x - s.x) < 0.1 && Math.abs(o.position.z - s.z) < 0.1 && o.position.y >= s.h) o.position.y += lift;
      });
    } catch (e) { console.warn('Block decor skipped for', s.key, e); }
  });
  sceneRef.add(g);
}