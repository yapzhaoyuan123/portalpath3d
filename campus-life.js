// campus-life.js - university-themed animated life around the campus:
// welcome gate, Malaysian + UCSI flags, graduation-cap sculpture with tossed caps, sports field with runners and a ball,
// campus shuttle bus + bus stop. Cosmetic only. buildCampusLife(scene) once, updateCampusLife(seconds) every frame.

const LIFE = { ready: false, flags: [], buses: [], runners: [], ball: null, caps: [], sculpture: null, last: 0, stopAng: 0.62 };
const LIFE_ROAD_R = 85.5;
const lifeMat = (hex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.7 }, o));
function lifeBox(w, h, d, mat, x, y, z, g) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; }
function lifeTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); }
function lifePlane(w, h, tex, x, y, z, rotY, g, segW, segH) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, segW || 1, segH || 1), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }));
  m.position.set(x, y, z); m.rotation.y = rotY || 0; g.add(m); return m;
}
function lifeBanner(x, w, h, text, sub) {
  x.fillStyle = '#0f172a'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#f59e0b'; x.fillRect(0, 0, w, h * 0.08); x.fillRect(0, h * 0.92, w, h * 0.08);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const fit = (str, size, minSize) => { let s = size; x.font = 'bold ' + s + 'px Arial'; while (x.measureText(str).width > w * 0.9 && s > minSize) { s -= 2; x.font = 'bold ' + s + 'px Arial'; } };
  fit(text, Math.floor(h * 0.36), 12); x.fillText(text, w / 2, h * 0.42);
  if (sub) { x.fillStyle = '#fde68a'; fit(sub, Math.floor(h * 0.16), 10); x.fillText(sub, w / 2, h * 0.72); }
}
function lifeMalaysia(x, w, h) {                                  // Jalur Gemilang
  const sh = h / 14;
  for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; x.fillRect(0, i * sh, w, sh + 1); }
  x.fillStyle = '#010066'; x.fillRect(0, 0, w * 0.5, sh * 8);
  x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(w * 0.19, sh * 4, sh * 2.6, 0, 7); x.fill();
  x.fillStyle = '#010066'; x.beginPath(); x.arc(w * 0.225, sh * 4, sh * 2.1, 0, 7); x.fill();
  x.fillStyle = '#ffcc00'; x.beginPath();
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283 - 1.57, r = i % 2 ? sh * 1.1 : sh * 2.3; x.lineTo(w * 0.33 + Math.cos(a) * r, sh * 4 + Math.sin(a) * r); }
  x.closePath(); x.fill();
}
function lifeStadium(s, R) {                                     // point on a running-track lane (straights 14, radius R)
  const L = 14, tot = 2 * L + 2 * Math.PI * R; let d = ((s % 1) + 1) % 1 * tot, f;
  if (d < L) return { x: -7 + d, z: -R, hx: 1, hz: 0 }; d -= L;
  if (d < Math.PI * R) { f = -Math.PI / 2 + d / R; return { x: 7 + R * Math.cos(f), z: R * Math.sin(f), hx: -Math.sin(f), hz: Math.cos(f) }; } d -= Math.PI * R;
  if (d < L) return { x: 7 - d, z: R, hx: -1, hz: 0 }; d -= L;
  f = Math.PI / 2 + d / R; return { x: -7 + R * Math.cos(f), z: R * Math.sin(f), hx: -Math.sin(f), hz: Math.cos(f) };
}
function lifeCap(scale) {                                         // graduation cap (mortarboard)
  const g = new THREE.Group(), dark = lifeMat(0x111827);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.8, 16), dark); base.position.y = 0;
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 3.2), dark); board.position.y = 0.5; board.rotation.y = Math.PI / 4;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6), lifeMat(0xf59e0b)); cord.position.set(1.5, 0.0, 0); 
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lifeMat(0xf59e0b)); tip.position.set(1.5, -0.7, 0);
  g.add(base, board, cord, tip); g.scale.set(scale, scale, scale); return g;
}

function buildCampusLife(sc) {
  if (typeof THREE === 'undefined' || !sc || LIFE.ready) return;
  LIFE.ready = true;
  const root = new THREE.Group(); root.name = 'campus-life'; sc.add(root);

  // 1. Welcome gate
  const gate = new THREE.Group(); gate.position.set(0, -0.3, 47);
  [-9, 9].forEach((x) => lifeBox(1.3, 7, 1.3, lifeMat(0xe2e8f0), x, 3.5, 0, gate));
  lifeBox(20.6, 2.8, 1.3, lifeMat(0x0f172a), 0, 8.2, 0, gate);
  lifeBox(21.2, 0.35, 1.5, lifeMat(0xf59e0b), 0, 9.75, 0, gate);
  const sign = lifeTex(1024, 256, (x, w, h) => { lifeBanner(x, w, h, 'WELCOME TO UCSI UNIVERSITY', 'Kuala Lumpur Campus  •  Blocks A to G'); });
  lifePlane(20, 2.5, sign, 0, 8.2, 0.68, 0, gate); lifePlane(20, 2.5, sign, 0, 8.2, -0.68, Math.PI, gate);
  root.add(gate);

  // 2. Flags: Malaysia, UCSI banner, Malaysia
  [-13, 0, 13].forEach((fx, i) => {
    const pole = new THREE.Group(); pole.position.set(fx, -0.3, 37 + (i === 1 ? 1.5 : 0));
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 12, 8), lifeMat(0xcbd5e1, { metalness: 0.5 })); p.position.y = 6; pole.add(p);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lifeMat(0xf59e0b)); ball.position.y = 12.1; pole.add(ball);
    const tex = i === 1 ? lifeTex(512, 256, (x, w, h) => lifeBanner(x, w, h, 'UCSI', 'UNIVERSITY')) : lifeTex(512, 256, lifeMalaysia);
    const f = lifePlane(5.4, 2.7, tex, 2.8, 10.4, 0, 0, pole, 14, 6); f.userData.base = Array.from(f.geometry.attributes.position.array);
    LIFE.flags.push(f); root.add(pole);
  });

  // 3. Graduation sculpture + tossed caps
  const sc1 = new THREE.Group(); sc1.position.set(0, -0.3, 30.5);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 1.4, 20), lifeMat(0xcbd5e1)); ped.position.y = 0.7; sc1.add(ped);
  LIFE.sculpture = lifeCap(1.25); LIFE.sculpture.position.y = 3.2; sc1.add(LIFE.sculpture);
  root.add(sc1);
  for (let i = 0; i < 9; i++) {
    const c = lifeCap(0.3), a = (i / 9) * 6.283;
    c.userData = { x: Math.cos(a) * (4 + (i % 3)), z: 30.5 + Math.sin(a) * (4 + (i % 3)), off: i / 9, spin: 3 + (i % 4) };
    root.add(c); LIFE.caps.push(c);
  }

  // 4. Sports field with running track
  const field = new THREE.Group(); field.position.set(22, -0.3, 64);
  const tex = lifeTex(720, 440, (x, w, h) => {
    const k = 20; x.translate(w / 2, h / 2);
    const st = (R, lw, col) => { x.strokeStyle = col; x.lineWidth = lw * k; x.beginPath(); x.arc(-7 * k, 0, R * k, Math.PI / 2, Math.PI * 1.5); x.lineTo(7 * k, -R * k); x.arc(7 * k, 0, R * k, -Math.PI / 2, Math.PI / 2); x.closePath(); x.stroke(); };
    st(9, 3.2, '#b45a3c'); [8.4, 9, 9.6].forEach((r) => st(r, 0.12, 'rgba(255,255,255,0.85)'));
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#4c9a52' : '#438f49'; x.fillRect((-8 + i * 2) * k, -5 * k, 2 * k, 10 * k); }
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(-8 * k, -5 * k, 16 * k, 10 * k);
    x.beginPath(); x.moveTo(0, -5 * k); x.lineTo(0, 5 * k); x.stroke(); x.beginPath(); x.arc(0, 0, 1.4 * k, 0, 7); x.stroke();
  });
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(36, 22), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0.05; field.add(pitch);
  [-8, 8].forEach((gx) => { lifeBox(0.15, 1.6, 3.2, lifeMat(0xffffff), gx, 0.8, 0, field); });
  LIFE.ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), lifeMat(0xffffff)); field.add(LIFE.ball);
  const jerseys = [0xef4444, 0x3b82f6, 0xf59e0b, 0x22c55e, 0xa855f7, 0xec4899];
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 1.0, 10), lifeMat(jerseys[i])), h = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), lifeMat(0xf1c27d));
    b.position.y = 0.85; h.position.y = 1.62; r.add(b, h); r.userData = { lane: [8.4, 9, 9.6][i % 3], off: i / 6, sp: 0.018 + (i % 3) * 0.004 }; field.add(r); LIFE.runners.push(r);
  }
  root.add(field);

  // 5. Road ring, campus shuttle buses and bus stop
  const road = new THREE.Mesh(new THREE.RingGeometry(82, 89, 128), lifeMat(0x2b2f3a, { roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.y = -0.31; root.add(road);
  const line = new THREE.Mesh(new THREE.RingGeometry(85.35, 85.65, 128), new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.8 })); line.rotation.x = -Math.PI / 2; line.position.y = -0.3; root.add(line);
  const busTex = lifeTex(512, 128, (x, w, h) => { x.fillStyle = '#0f172a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f59e0b'; x.fillRect(0, h * 0.78, w, h * 0.22); x.fillStyle = '#fff'; x.font = 'bold 64px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('UCSI SHUTTLE', w / 2, h * 0.4); });
  [0, 3.4].forEach((a0, bi) => {
    const bus = new THREE.Group();
    lifeBox(6, 2.4, 2.4, lifeMat(bi ? 0xf59e0b : 0x1e3a8a), 0, 1.5, 0, bus);
    lifeBox(5.6, 0.8, 2.46, lifeMat(0x0b1220), 0, 1.9, 0, bus);
    [-1, 1].forEach((s) => lifePlane(4.2, 1.05, busTex, 0, 1.25, s * 1.22, s > 0 ? 0 : Math.PI, bus));
    [[-2, -1.2], [-2, 1.2], [2, -1.2], [2, 1.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 14), lifeMat(0x111827)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.45, z); bus.add(w); });
    bus.userData = { a: a0, r: LIFE_ROAD_R + (bi ? 2.2 : -2.2), sp: 0.075 };
    root.add(bus); LIFE.buses.push(bus);
  });
  const stop = new THREE.Group(), sa = LIFE.stopAng;
  stop.position.set(Math.cos(sa) * 92.5, -0.3, Math.sin(sa) * 92.5); stop.rotation.y = Math.atan2(-Math.cos(sa), -Math.sin(sa));
  lifeBox(4.4, 0.2, 2.2, lifeMat(0xf59e0b), 0, 3.0, 0, stop);
  [-2, 2].forEach((x) => lifeBox(0.15, 3, 0.15, lifeMat(0xe2e8f0), x, 1.5, 0.9, stop));
  lifeBox(4, 1.6, 0.08, lifeMat(0x7dd3fc, { transparent: true, opacity: 0.35 }), 0, 1.7, -0.9, stop);
  lifeBox(3.2, 0.12, 0.6, lifeMat(0x92400e), 0, 0.6, -0.5, stop);
  const stx = lifeTex(256, 96, (x, w, h) => lifeBanner(x, w, h, 'BUS STOP', '')); lifePlane(2.6, 0.9, stx, 0, 3.7, 0, 0, stop);
  root.add(stop);
}

function updateCampusLife(t) {
  if (!LIFE.ready) return;
  const dt = LIFE.last ? Math.min(0.1, t - LIFE.last) : 0.016; LIFE.last = t;
  LIFE.flags.forEach((f, i) => {                                           // waving flags
    const pos = f.geometry.attributes.position, b = f.userData.base;
    for (let k = 0; k < pos.count; k++) { const x = b[k * 3], w = (x + 2.7) / 5.4; pos.array[k * 3 + 2] = Math.sin(x * 1.3 - t * 4 + i) * 0.35 * w; }
    pos.needsUpdate = true;
  });
  LIFE.sculpture.rotation.y = t * 0.5;
  LIFE.caps.forEach((c) => {                                               // caps tossed in celebration
    const u = (t * 0.4 + c.userData.off) % 1;
    c.position.set(c.userData.x, 1.5 + 4 * 9 * u * (1 - u), c.userData.z); c.rotation.set(u * c.userData.spin, u * 6, 0);
  });
  LIFE.runners.forEach((r) => {
    const u = r.userData; u.off += u.sp * dt * 0.6; const p = lifeStadium(u.off, u.lane);
    r.position.set(p.x, Math.abs(Math.sin(t * 9 + u.lane * 3)) * 0.12, p.z); r.rotation.y = Math.atan2(p.hx, p.hz);
  });
  LIFE.ball.position.set(7 * Math.sin(t * 0.7), 0.3 + Math.abs(Math.sin(t * 5)) * 0.5, 3 * Math.sin(t * 1.4));
  LIFE.buses.forEach((b) => {                                              // shuttle slows down at the bus stop
    const u = b.userData; let d = Math.abs(((u.a - LIFE.stopAng + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
    u.a += dt * u.sp * (0.2 + 0.8 * Math.min(1, d / 0.4));
    b.position.set(Math.cos(u.a) * u.r, -0.3, Math.sin(u.a) * u.r); b.rotation.y = -(u.a + Math.PI / 2);
  });
}