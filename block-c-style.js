// block-c-style.js - Clean "blueprint" look for Block C (all floors).
// Runs AFTER the floors/rooms are built. It never moves rooms or changes codes/data:
// it only restyles meshes and adds doors, windows, real staircases, glass lifts and curtain walls.

const BC_AMBER = 0xf59e0b;
const BC_GLASS = 0x93c5fd;

function bcEdges(mesh, color, opacity) {
  const l = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, 30),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity })
  );
  l.position.copy(mesh.position);
  l.rotation.copy(mesh.rotation);
  mesh.parent.add(l);
  return l;
}

function bcSolid(hex, factor) {
  const c = new THREE.Color(hex).multiplyScalar(factor);
  return new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, metalness: 0.05 });
}

function bcNearestLabel(mesh, labels) {
  let best = null, bd = 2.5;
  for (const s of labels) {
    const d = Math.hypot(s.position.x - mesh.position.x, s.position.z - mesh.position.z);
    if (d < bd) { bd = d; best = s; }
  }
  return best ? String(best.userData.labelText || '') : '';
}

// Door + two windows on the wall of a room that faces the building centre (the corridor).
function bcAddDoorAndWindows(room, w, d, h) {
  const p = room.position;
  const horizontal = Math.abs(p.x) > Math.abs(p.z);
  const nx = horizontal ? -Math.sign(p.x || 1) : 0;
  const nz = horizontal ? 0 : -Math.sign(p.z || 1);
  const half = horizontal ? w / 2 : d / 2;
  const theta = Math.atan2(nx, nz);
  const tx = Math.cos(theta), tz = -Math.sin(theta);
  const baseY = p.y - h / 2;
  const off = half + 0.03;

  const put = (pw, ph, hex, lateral, y, framed) => {
    const geo = new THREE.PlaneGeometry(pw, ph);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide }));
    m.position.set(p.x + nx * off + tx * lateral, y, p.z + nz * off + tz * lateral);
    m.rotation.y = theta;
    room.parent.add(m);
    if (framed) {
      const f = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: BC_AMBER }));
      f.position.copy(m.position);
      f.rotation.copy(m.rotation);
      room.parent.add(f);
    }
  };
  put(0.95, 1.55, 0x0b1220, 0, baseY + 0.78, true);                 // door
  if (!window.PP_LOWQ) {
  const hm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: BC_AMBER }));   // handle
  hm.position.set(p.x + nx * (off + 0.04) + tx * 0.3, baseY + 0.8, p.z + nz * (off + 0.04) + tz * 0.3); room.parent.add(hm);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.14), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));  // door step
  sill.position.set(p.x + nx * (off + 0.05), baseY + 0.04, p.z + nz * (off + 0.05)); sill.rotation.y = theta; room.parent.add(sill);
  }
  if (h >= 1.9) {
    const wl = Math.min(1.0, (horizontal ? d : w) / 2 - 0.6);
    if (wl > 0.35) {
      put(0.8, 0.55, BC_GLASS, -(0.95 + wl * 0.6), baseY + 1.35, true); // window left
      put(0.8, 0.55, BC_GLASS, 0.95 + wl * 0.6, baseY + 1.35, true);    // window right
      if (!window.PP_LOWQ) [-(0.95 + wl * 0.6), 0.95 + wl * 0.6].forEach((lat) => {          // window cross-bars + sill
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.03), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
        bar.position.set(p.x + nx * (off + 0.02) + tx * lat, baseY + 1.35, p.z + nz * (off + 0.02) + tz * lat); bar.rotation.y = theta; room.parent.add(bar);
        const ws = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.12), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
        ws.position.set(p.x + nx * (off + 0.04) + tx * lat, baseY + 1.05, p.z + nz * (off + 0.04) + tz * lat); ws.rotation.y = theta; room.parent.add(ws);
      });
    }
  }
}

function bcMakeStair(core, w, d, h) {
  const g = core.parent, p = core.position, baseY = p.y - h / 2;
  const steps = 9, run = d - 0.7, tread = run / steps, rise = (h - 0.3) / steps;
  const stepMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
  for (let i = 0; i < steps; i++) {
    const sh = rise * (i + 1);
    const s = new THREE.Mesh(new THREE.BoxGeometry(w - 0.9, sh, tread), stepMat);
    s.position.set(p.x, baseY + sh / 2, p.z - run / 2 + tread * (i + 0.5));
    g.add(s);
  }
  const railMat = new THREE.MeshStandardMaterial({ color: BC_AMBER, roughness: 0.4, metalness: 0.4 });
  const len = Math.hypot(run, h - 0.3), ang = Math.atan2(h - 0.3, run);
  [-1, 1].forEach((side) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, len), railMat);
    r.position.set(p.x + side * (w / 2 - 0.4), baseY + (h - 0.3) / 2 + 0.85, p.z);
    r.rotation.x = -ang;
    g.add(r);
  });
  [-1, 1].forEach((side) => {                                         // enclosed stairwell side walls
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, run + 0.4), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 }));
    wl.position.set(p.x + side * (w / 2 - 0.2), baseY + h / 2, p.z); g.add(wl);
  });
  const ex = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide }));  // EXIT sign
  ex.position.set(p.x, baseY + h - 0.1, p.z - d / 2 + 0.2); g.add(ex);
  core.visible = false;
  const shaft = new THREE.Mesh(core.geometry, core.material);
  shaft.position.copy(p); shaft.visible = false; g.add(shaft);
  bcEdges(shaft, BC_AMBER, 0.55);
}

function bcMakeLift(core, w, d, h) {
  const g = core.parent, p = core.position;
  core.material = new THREE.MeshStandardMaterial({ color: BC_GLASS, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.5, depthWrite: false });
  bcEdges(core, BC_AMBER, 0.9);
  const horizontal = Math.abs(p.x) > Math.abs(p.z);
  const nx = horizontal ? -Math.sign(p.x || 1) : 0, nz = horizontal ? 0 : -Math.sign(p.z || 1);
  const theta = Math.atan2(nx, nz), tx = Math.cos(theta), tz = -Math.sin(theta);
  const half = (horizontal ? w : d) / 2 + 0.03;
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.7 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.05), new THREE.MeshBasicMaterial({ color: BC_AMBER }));
  panel.position.set(p.x + nx * half + tx * 1.0, p.y - h / 2 + 1.1, p.z + nz * half + tz * 1.0); panel.rotation.y = theta; g.add(panel);
  [-0.5, 0.5].forEach((s) => {
    const dp = new THREE.Mesh(new THREE.BoxGeometry(0.55, h * 0.8, 0.06), doorMat);
    dp.position.set(p.x + nx * half + tx * s * 0.58, p.y - h / 2 + h * 0.4, p.z + nz * half + tz * s * 0.58);
    dp.rotation.y = theta;
    g.add(dp);
  });
}

function bcGlassWall(wall) {
  const g = wall.parent, r = wall.geometry.parameters.radiusTop, h = wall.geometry.parameters.height;
  wall.userData.bcBase = true;
  wall.material = new THREE.MeshStandardMaterial({ color: BC_GLASS, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, roughness: 0.1 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.22), postMat);
    post.position.set(Math.cos(a) * r, wall.position.y, Math.sin(a) * r);
    post.userData.bcBase = true;
    g.add(post);
  }
  [-h / 2, h / 2].forEach((dy, k) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(r, 0.1, 6, 64),
      new THREE.MeshStandardMaterial({ color: k ? BC_AMBER : 0x475569, roughness: 0.5 }));
    rail.rotation.x = Math.PI / 2;
    rail.position.set(0, wall.position.y + dy, 0);
    rail.userData.bcBase = true;
    g.add(rail);
  });
}

function bcGroundEntrances(group) {
  [-1, 1].forEach((sgn) => {                                          // Entrance C (z -19) and Entrance F (z +19)
    const z = 19.2 * sgn, mk = (geo, mat, x, y, zz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); group.add(m); return m; };
    mk(new THREE.BoxGeometry(7, 0.28, 3.4), new THREE.MeshStandardMaterial({ color: BC_AMBER, metalness: 0.3 }), 0, 3.1, z + sgn * 1.2);
    [-3.2, 3.2].forEach((x) => mk(new THREE.BoxGeometry(0.4, 3.1, 0.4), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }), x, 1.55, z + sgn * 2.4));
    [-1.4, -0.45, 0.45, 1.4].forEach((x) => mk(new THREE.PlaneGeometry(0.85, 2.5), new THREE.MeshBasicMaterial({ color: x < 0 ? 0x1e3a5f : 0x0b1220, side: THREE.DoubleSide }), x, 1.3, z));
  });
}

function bcRestyleGroup(group, labels) {
  if (!group || group.userData.bcStyled) return;
  group.userData.bcStyled = true;
  if (group.name === 'portal-block-c-ground') { try { bcGroundEntrances(group); } catch (e) { /* cosmetic */ } }
  const meshes = [];
  group.traverse((o) => { if (o.isMesh && o.geometry) meshes.push(o); });

  meshes.forEach((m) => {
    const gt = m.geometry.type, pr = m.geometry.parameters || {};
    if (gt === 'CylinderGeometry' && pr.openEnded) { bcGlassWall(m); return; }
    if (gt === 'CylinderGeometry' && pr.height <= 0.6) {            // floor slab
      m.material = bcSolid(0x1b2a47, 1);
      m.userData.bcBase = true;
      bcEdges(m, BC_AMBER, 0.9).userData.bcBase = true;
      return;
    }
    if ((gt === 'RingGeometry' || gt === 'PlaneGeometry') && m.material && m.material.transparent) {
      m.material.opacity = Math.min(m.material.opacity, 0.14);      // soften glowing corridor rings
      return;
    }
    if (gt !== 'BoxGeometry') return;
    const w = pr.width, h = pr.height, d = pr.depth;
    if (h < 0.3) return;                                            // floor tints stay as they are
    if (h <= 0.6 && w >= 8) {                                       // annex / wide slabs
      m.material = bcSolid(0x1b2a47, 1); m.userData.bcBase = true;
      bcEdges(m, BC_AMBER, 0.9).userData.bcBase = true;
      return;
    }
    const thin = Math.min(w, d) < 0.6;
    const transparent = m.material && m.material.transparent && m.material.opacity < 0.5;
    const label = bcNearestLabel(m, labels);

    if (thin) { m.material = bcSolid(0x64748b, 0.7); return; }      // walls and dividers

    const isCore = /stair|lift/i.test(label) || (transparent && w <= 4.1 && d <= 4.1 && h >= 2.0);
    if (isCore) {                                                   // stair / lift cores
      const lift = /lift/i.test(label) || (m.material.color && m.material.color.getHex() === 0x0284c7) || (w === 3.8 && d === 3.4);
      if (lift) bcMakeLift(m, w, d, h); else bcMakeStair(m, w, d, h);
      return;
    }
    // classrooms and zones
    const orig = m.material && m.material.color ? m.material.color.getHex() : 0x2563eb;
    m.material = bcSolid(orig, 0.55);
    bcEdges(m, BC_AMBER, 0.75);
    if (h >= 1.8 && w >= 3 && d >= 3) bcAddDoorAndWindows(m, w, d, h);
  });
}

function restyleBlockC(sceneRef) {
  if (typeof THREE === 'undefined' || !sceneRef) return;
  const labels = (typeof ROOM_LABELS !== 'undefined') ? ROOM_LABELS : [];
  sceneRef.children.forEach((c) => {
    if (c.isGroup && c.name && c.name.indexOf('portal-block-c') === 0) {
      try { bcRestyleGroup(c, labels.filter((s) => s.parent === c)); } catch (e) { console.warn('Block C restyle skipped:', e); }
    }
  });
  try { bcIndexScene(sceneRef); } catch (e) { console.warn('Level explorer skipped:', e); }
}


// =====================================================================
// LEVEL EXPLORER: overview shows 5 clean floors; click a floor to zoom in
// =====================================================================
const BC_LEVEL_NAMES = ['Level G', 'Level 1', 'Level 2', 'Level 3', 'Level 4'];
let bcSel = null;            // null = overview, 0..4 = selected level
let bcKey = null, bcTween = null, bcAll = [], bcPick = [], bcTags = [], bcHud = null, bcInited = false, bcTick = 0;

function bcLevelY(i) {
  return [0, (typeof C1_FLOOR_Y !== 'undefined' ? C1_FLOOR_Y : 6.5), C2_FLOOR_Y, C3_FLOOR_Y, C4_FLOOR_Y][i];
}
function bcLevelOfY(y) {
  let b = 0, bd = 1e9;
  for (let i = 0; i < 5; i++) { const d = Math.abs(y - (bcLevelY(i) + 1.0)); if (d < bd) { bd = d; b = i; } }
  return b;
}
function bcWalking() { return cameraMode === 'first' || cameraMode === 'follow'; }

function bcIndexScene(sceneRef) {
  bcAll = [];
  sceneRef.children.forEach((g) => {
    if (!(g.isGroup && g.name && g.name.indexOf('portal-block-c') === 0)) return;
    g.traverse((o) => {
      if (o === g) return;
      if (Math.abs(o.position.x) > 34 || Math.abs(o.position.z) > 26) return; // other blocks stay as they are
      const level = bcLevelOfY(o.position.y);
      o.userData.bcLevel = level;
      bcAll.push({ o, level, base: !!o.userData.bcBase || o.type === 'GridHelper' });
    });
  });
  bcInitExplorer(sceneRef);
  bcKey = null; // force re-apply
}

function bcInitExplorer(sceneRef) {
  if (bcInited || typeof renderer === 'undefined' || !renderer) return;
  bcInited = true;
  for (let i = 0; i < 5; i++) {   // invisible click zones + big level tags
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(21.5, 21.5, 5.5, 32),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.set(0, bcLevelY(i) + 1.5, 0);
    hit.userData.bcPickLevel = i;
    sceneRef.add(hit); bcPick.push(hit);
    if (typeof createFloatingLabel === 'function') {
      const tag = createFloatingLabel(BC_LEVEL_NAMES[i], { bgColor: 'rgba(15,23,42,0.92)', borderColor: '#f59e0b', textColor: '#fde68a', fontSize: 52, scaleX: 9, scaleY: 2.5 });
      tag.position.set(-27, bcLevelY(i) + 1.5, 0);
      tag.userData.bcPickLevel = i;
      sceneRef.add(tag); bcPick.push(tag); bcTags.push(tag);
    }
  }
  const el = renderer.domElement;
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  el.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    if (bcWalking()) return;
    const lvl = bcPickLevelAt(e);
    if (lvl !== null) bcSelect(lvl);
  });
  el.addEventListener('pointermove', (e) => { if (!bcWalking()) el.style.cursor = bcPickLevelAt(e) !== null ? 'pointer' : ''; });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') bcSelect(null); });
  bcBuildHud();
}

function bcPickLevelAt(e) {
  const r = renderer.domElement.getBoundingClientRect();
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hits = ray.intersectObjects(bcPick, false);
  for (const h of hits) {
    const lvl = h.object.userData.bcPickLevel;
    if (h.object.visible && (bcSel === null || lvl <= bcSel)) return lvl;
  }
  return null;
}

function bcBuildHud() {
  bcHud = document.createElement('div');
  bcHud.id = 'bc-level-hud';
  bcHud.style.cssText = 'position:fixed;right:16px;top:110px;z-index:40;display:none;padding:12px;border-radius:16px;background:rgba(15,23,42,.92);border:1px solid rgba(245,158,11,.45);font-family:inherit;color:#e2e8f0;box-shadow:0 8px 30px rgba(0,0,0,.4);min-width:150px';
  const t = document.createElement('div');
  t.textContent = 'BLOCK C LEVELS';
  t.style.cssText = 'font-size:11px;font-weight:700;letter-spacing:.12em;color:#f59e0b;margin-bottom:8px';
  bcHud.appendChild(t);
  const mk = (label, lvl) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.dataset.level = String(lvl);
    b.style.cssText = 'display:block;width:100%;text-align:left;margin-top:6px;padding:7px 12px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;font-size:13px;cursor:pointer';
    b.onclick = () => { if (bcWalking()) setCameraView('orbit'); bcSelect(lvl); };
    bcHud.appendChild(b);
  };
  for (let i = 4; i >= 0; i--) mk(BC_LEVEL_NAMES[i], i);
  mk('All levels', 'all');
  const hint = document.createElement('div');
  hint.textContent = 'Click a level to zoom in. Esc = back.';
  hint.style.cssText = 'font-size:11px;color:#94a3b8;margin-top:10px;max-width:150px';
  bcHud.appendChild(hint);
  document.body.appendChild(bcHud);
}

function bcSelect(i) {
  if (i === 'all') i = null;
  bcSel = i;
  if (cameraMode === 'orbit' && camera && controls) {
    const fp = camera.position.clone(), ft = controls.target.clone();
    let tp, tt;
    if (i === null) { tp = new THREE.Vector3(68, 54, 78); tt = new THREE.Vector3(0, 0, 0); }
    else { const y = bcLevelY(i); tt = new THREE.Vector3(0, y + 1, 0); tp = new THREE.Vector3(22, y + 31, 25); }
    bcTween = { t0: performance.now(), ms: 900, fp, ft, tp, tt };
  }
}

function bcSelectForCode(code) {
  if (!code || bcWalking()) return;
  let lvl = null;
  if (/^CG-/i.test(code)) lvl = 0;
  else { const m = /^C-(\d)/i.exec(code); if (m) lvl = Number(m[1]); }
  if (lvl !== null && lvl >= 0 && lvl <= 4) bcSelect(lvl);
}

function bcOnCameraMode(mode) {
  bcTween = null;
  if (mode === 'orbit') bcSel = null;     // pressing Orbit returns to the clean overview
  bcKey = null;
}

function bcForceLabel(s) {
  return typeof roomLabelMode !== 'undefined' && roomLabelMode !== 'off' && !bcWalking() && bcSel !== null && s.userData.bcLevel === bcSel;
}

function bcApply() {
  const walking = bcWalking();
  const walkLvl = (walking && window.PP_LOWQ && typeof avatar !== 'undefined' && avatar) ? bcLevelOfY(avatar.position.y) : null;
  bcAll.forEach(({ o, level, base }) => {
    let vis = true;
    if (walking && walkLvl !== null) vis = base || level === walkLvl;   // phones: only the level you are walking on
    if (!walking) {
      if (bcSel === null) vis = base;
      else if (level > bcSel) vis = false;
      else if (!base && level !== bcSel) vis = false;
    }
    o.userData.bcHide = !vis;
    o.visible = vis;
  });
  bcTags.forEach((t, i) => { t.visible = !walking && (bcSel === null || i === bcSel); });   // one level selected: show only its own tag
  scene.traverse((o) => { if (o.isSprite && (o.scale.x === 15 || o.scale.x === 14) && Math.abs(o.position.x) < 1 && Math.abs(o.position.z) < 1) o.visible = walking || (bcSel === null && o.scale.x === 15); });   // big signs in the middle of Block C: hidden while a level is open
  if (bcHud) bcHud.querySelectorAll('button').forEach((b) => {
    const on = (b.dataset.level === 'all' && bcSel === null) || b.dataset.level === String(bcSel);
    b.style.background = on ? '#f59e0b' : '#1e293b';
    b.style.color = on ? '#0f172a' : '#e2e8f0';
    b.style.fontWeight = on ? '700' : '400';
  });
}

function bcStep() {
  if (!bcInited) return;
  if (bcTween && camera && controls) {
    const k = Math.min(1, (performance.now() - bcTween.t0) / bcTween.ms);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    camera.position.lerpVectors(bcTween.fp, bcTween.tp, e);
    controls.target.lerpVectors(bcTween.ft, bcTween.tt, e);
    if (k >= 1) bcTween = null;
  }
  const wl = (bcWalking() && window.PP_LOWQ && typeof avatar !== 'undefined' && avatar) ? bcLevelOfY(avatar.position.y) : '';
  const key = cameraMode + '|' + bcSel + '|' + wl;
  if (key !== bcKey) { bcKey = key; bcApply(); }
  if (bcHud && (bcTick++ % 20) === 0) {
    const p = document.getElementById('dest-location');
    bcHud.style.display = (p && p.offsetParent !== null) ? 'block' : 'none';
  }
}