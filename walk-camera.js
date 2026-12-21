// walk-camera.js - smooth first-person and third-person cameras that follow the route.
//  * 1st person: eye-level camera (avatar body hidden), looks along the path, tilts on stairs, gentle head-bob
//  * 3rd person: smooth chase camera above and behind the avatar, looking over the rooms
//  * Routes walk around walls and rooms (A* search on a grid of each floor) and go straight up at the stairs or lift
//  * Only the level you are on is drawn in detail, with a flat arrow line on the floor and the next direction in words
//  * Drag the mouse to look around; the view eases back to the path direction when you let go
// main.js calls walkCamOnMode(mode) when the camera mode changes and updateWalkCamera() every frame while walking.

const WC = { active: false, mode: '', yaw: 0, pitch: 0, offYaw: 0, offPitch: 0, dragging: false, lastX: 0, lastY: 0,
  pos: null, look: null, fresh: true, last: 0, hud: null, bar: null, txt: null, txtVal: '', hooked: false };
const wcWrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const wcClamp = (v, a, b) => Math.max(a, Math.min(b, v));

function wcPathDir(av) {
  const pc = (typeof pathController !== 'undefined') ? pathController : null;
  if (pc && pc.curve && pc.progress < 0.999) {
    const n = pc.curve.points.length - 1;
    for (let u = pc.progress + 6 / n; u < pc.progress + 90 / n; u += 6 / n) {
      const ahead = pc.curve.getPoint(Math.min(1, u)).sub(av.position); ahead.y = 0;
      if (ahead.length() > 1.2) return ahead.normalize();
      if (u >= 1) break;
    }
  }
  const y = WC.yaw; return new THREE.Vector3(Math.sin(y), 0, Math.cos(y));
}

function wcBuildHud() {
  const h = document.createElement('div');
  h.id = 'wc-hud';
  h.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:40;display:none;min-width:280px;padding:10px 16px;border-radius:14px;background:rgba(15,23,42,.88);border:1px solid rgba(245,158,11,.45);color:#e2e8f0;font-family:inherit;font-size:13px;text-align:center;pointer-events:none';
  WC.txt = document.createElement('div');
  const track = document.createElement('div'); track.style.cssText = 'height:6px;border-radius:3px;background:#334155;margin-top:8px;overflow:hidden';
  WC.bar = document.createElement('div'); WC.bar.style.cssText = 'height:100%;width:0%;background:#f59e0b;transition:width .15s';
  track.appendChild(WC.bar); h.appendChild(WC.txt); h.appendChild(track); document.body.appendChild(h); WC.hud = h;
}

function wcHook() {
  if (WC.hooked || typeof renderer === 'undefined' || !renderer) return;
  WC.hooked = true;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { if (WC.active) { WC.dragging = true; WC.lastX = e.clientX; WC.lastY = e.clientY; } });
  window.addEventListener('pointerup', () => { WC.dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!WC.active || !WC.dragging) return;
    WC.offYaw = wcClamp(WC.offYaw - (e.clientX - WC.lastX) * 0.005, -2.6, 2.6);
    WC.offPitch = wcClamp(WC.offPitch - (e.clientY - WC.lastY) * 0.004, -0.8, 0.8);
    WC.lastX = e.clientX; WC.lastY = e.clientY;
  });
  wcBuildHud();
}

function walkCamOnMode(mode) {
  wcHook();
  const walking = (mode === 'first' || mode === 'follow');
  WC.active = walking; WC.mode = mode; WC.fresh = true; WC.offYaw = 0; WC.offPitch = 0; WC.dragging = false;
  if (controls) controls.enabled = !walking;                    // our own camera drives the view while walking
  if (avatar) avatar.visible = (mode !== 'first');              // no more seeing the inside of your own head
  if (camera) { camera.fov = mode === 'first' ? 72 : mode === 'follow' ? 58 : 45; camera.near = 0.05; camera.updateProjectionMatrix(); }
  if (WC.hud) WC.hud.style.display = walking ? 'block' : 'none';
  document.body.classList.toggle('wc-walking', walking);
  wcScene(walking);
  if (walking && avatar) { WC.yaw = avatar.rotation.y || 0; WC.pitch = 0; }
}

function updateWalkCamera() {
  if (!WC.active || !camera || !controls || !avatar) return;
  const now = performance.now(), dt = wcClamp((now - (WC.last || now)) / 1000, 0.001, 0.1); WC.last = now;
  const pcNow = (typeof pathController !== 'undefined') ? pathController : null;
  if (pcNow && pcNow.curve !== WC.curve) { WC.curve = pcNow.curve; WC.fresh = true; WC.yaw = avatar.rotation.y || 0; }   // new route: jump behind the student
  const dir = wcPathDir(avatar);
  const tYaw = Math.atan2(dir.x, dir.z), tPitch = wcClamp(Math.asin(wcClamp(dir.y, -1, 1)), -0.45, 0.45);
  if (WC.fresh) { WC.yaw = tYaw; WC.pitch = 0; }
  const k = 1 - Math.exp(-dt * 4.5);
  WC.yaw += wcWrap(tYaw - WC.yaw) * k;
  WC.pitch += (tPitch - 0.09 - WC.pitch) * k * 0.7;                                        // look slightly down, so the line on the floor stays in view
  if (!WC.dragging) { const r = Math.exp(-dt * 1.4); WC.offYaw *= r; WC.offPitch *= r; }    // ease back after looking around

  const yaw = WC.yaw + WC.offYaw, pitch = WC.pitch + WC.offPitch;
  const fx = Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch), fz = Math.cos(yaw) * Math.cos(pitch);
  const p = avatar.position;
  const walking = (typeof pathController !== 'undefined' && pathController && pathController.playing);

  if (WC.mode === 'first') {
    const bob = walking ? Math.sin(now * 0.009) * 0.035 : 0;
    const eye = new THREE.Vector3(p.x + Math.sin(WC.yaw) * 0.15, p.y + 1.62 + bob, p.z + Math.cos(WC.yaw) * 0.15);
    camera.position.copy(eye);
    controls.target.set(eye.x + fx * 5, eye.y + fy * 5, eye.z + fz * 5);
  } else {
    const back = 5.6, up = wcClamp(3.7 + WC.offPitch * 4, 1.2, 5.4);
    const want = new THREE.Vector3(p.x - Math.sin(yaw) * back, p.y + up, p.z - Math.cos(yaw) * back);
    const aim = new THREE.Vector3(p.x + Math.sin(yaw) * 2.4, p.y + 1.25, p.z + Math.cos(yaw) * 2.4);
    if (!WC.pos || WC.fresh) { WC.pos = want.clone(); WC.look = aim.clone(); }
    WC.pos.lerp(want, 1 - Math.exp(-dt * 6)); WC.look.lerp(aim, 1 - Math.exp(-dt * 9));
    camera.position.copy(WC.pos); controls.target.copy(WC.look);
  }
  WC.fresh = false;
  wcTick(now);

  if (WC.hud) {                                                  // route progress chip
    const pc = (typeof pathController !== 'undefined') ? pathController : null;
    const dest = (document.getElementById('dest-location') || {}).value || '';
    const prog = pc && pc.curve ? Math.round(pc.progress * 100) : 0;
    const msg = !pc || !pc.curve ? 'Press "Show Path to Classroom" to start walking'
      : prog >= 100 ? 'You have arrived at ' + dest + '!' : wcHint(pc, dest);
    if (msg !== WC.txtVal) { WC.txtVal = msg; WC.txt.textContent = msg; }
    WC.bar.style.width = prog + '%';
  }
}

// ==================== Routes that go around walls ====================
// planRoute() in path-finder.js gives the main points of a route. This part joins them: on each floor it finds the shortest
// free way with A* search, and between floors it goes straight up at the stairs or lift. If it fails, the original line is kept.
const WC_CELL = 0.5, WC_FLOOR = 6.5;
const wcLevel = (y) => wcClamp(Math.round((y - 0.2) / WC_FLOOR), 0, 4);

function wcSolids(y) {                                            // everything a person at height y could bump into
  const out = [], box = new THREE.Box3();
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry || o === pathController.pathMesh || o.userData.wcMine) return;
    if (o.userData.bcPickLevel !== undefined || (o.material && o.material.opacity === 0)) return;
    for (let q = o; q; q = q.parent) if (q === avatar) return;
    const t = o.geometry.type, pr = o.geometry.parameters || {};
    if (t !== 'BoxGeometry' && t !== 'CylinderGeometry') return;
    box.setFromObject(o);
    if (box.min.y > y + 1.6 || box.max.y < y + 0.45) return;
    if (box.max.x - box.min.x > 50 || box.max.z - box.min.z > 50) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    out.push({ o, box: box.clone(), local: o.geometry.boundingBox, inv: o.matrixWorld.clone().invert(), ring: t === 'CylinderGeometry' && pr.openEnded ? pr.radiusTop : 0 });
  });
  return out;
}
function wcInside(s, x, y, z) {
  if (x < s.box.min.x || x > s.box.max.x || z < s.box.min.z || z > s.box.max.z) return false;
  const v = new THREE.Vector3(x, wcClamp(y + 1, s.box.min.y + 0.01, s.box.max.y - 0.01), z).applyMatrix4(s.inv);
  if (s.ring) return Math.abs(Math.hypot(v.x, v.z) - s.ring) < 0.4;
  return v.x >= s.local.min.x && v.x <= s.local.max.x && v.z >= s.local.min.z && v.z <= s.local.max.z;
}

function wcFindWay(a, b, solids) {                                // A* on one floor, from a to b
  const y = a.y, x0 = Math.min(a.x, b.x, -26) - 8, x1 = Math.max(a.x, b.x, 32) + 8, z0 = Math.min(a.z, b.z, -26) - 8, z1 = Math.max(a.z, b.z, 26) + 8;
  const W = Math.ceil((x1 - x0) / WC_CELL), H = Math.ceil((z1 - z0) / WC_CELL), wall = new Uint8Array(W * H), near = new Uint8Array(W * H);
  const ends = [a, b], X = (i) => x0 + (i + 0.5) * WC_CELL, Z = (j) => z0 + (j + 0.5) * WC_CELL;
  solids.forEach((s) => {
    if (!s.ring && ends.some((e) => wcInside(s, e.x, y, e.z))) return;      // the room we leave or enter is not in the way
    for (let j = Math.max(0, Math.floor((s.box.min.z - z0) / WC_CELL)); j <= Math.min(H - 1, Math.floor((s.box.max.z - z0) / WC_CELL)); j++)
      for (let i = Math.max(0, Math.floor((s.box.min.x - x0) / WC_CELL)); i <= Math.min(W - 1, Math.floor((s.box.max.x - x0) / WC_CELL)); i++) {
        const c = X(i), d = Z(j), h = WC_CELL / 2;
        if (wcInside(s, c, y, d) || wcInside(s, c - h, y, d) || wcInside(s, c + h, y, d) || wcInside(s, c, y, d - h) || wcInside(s, c, y, d + h)) wall[j * W + i] = 1;
      }
  });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (wall[j * W + i])           // keep a body's width away from walls
    for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const u = i + p, v = j + q; if (u >= 0 && v >= 0 && u < W && v < H) near[v * W + u] = Math.max(near[v * W + u], Math.max(Math.abs(p), Math.abs(q)) < 2 ? 2 : 1); }
  const cell = (e) => [wcClamp(Math.floor((e.x - x0) / WC_CELL), 0, W - 1), wcClamp(Math.floor((e.z - z0) / WC_CELL), 0, H - 1)];
  const [ai, aj] = cell(a), [bi, bj] = cell(b), goal = bj * W + bi, first = aj * W + ai;
  const cost = (n) => {                                                                // walls close to both ends (stairs, doors) cost more but stay possible
    if (near[n] < 2) return near[n] ? 1.6 : 1;
    const x = X(n % W), z = Z(Math.floor(n / W));
    return ends.some((e) => Math.hypot(e.x - x, e.z - z) < 2.6) ? 4 : 0;
  };
  const g = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H), heap = [];
  const push = (f, n) => { let i = heap.push([f, n]) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top[1]; };
  const guess = (n) => Math.hypot(n % W - bi, Math.floor(n / W) - bj);
  g[first] = 0; push(guess(first), first);
  while (heap.length) {
    const n = pop(); if (n === goal) break; if (done[n]) continue; done[n] = 1;
    const i = n % W, j = Math.floor(n / W);
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
      const u = i + p, v = j + q; if ((!p && !q) || u < 0 || v < 0 || u >= W || v >= H) continue;
      const m = v * W + u, c = cost(m); if (!c || done[m]) continue;
      if (p && q && (!cost(j * W + u) || !cost(v * W + i))) continue;                     // no cutting through corners
      const t = g[n] + Math.hypot(p, q) * c; if (t < g[m]) { g[m] = t; from[m] = n; push(t + guess(m), m); }
    }
  }
  if (goal !== first && from[goal] < 0) return null;
  const cells = []; for (let n = goal; n >= 0; n = from[n]) { cells.push(n); if (n === first) break; } cells.reverse();
  const pts = cells.map((n) => new THREE.Vector3(X(n % W), y, Z(Math.floor(n / W)))); pts[0] = a.clone(); pts[pts.length - 1] = b.clone();
  const clear = (p, q) => {                                                             // can we walk straight from p to q?
    const d = p.distanceTo(q), k = Math.ceil(d / 0.25); let worst = 1, sum = 0;
    for (let i = 0; i <= k; i++) { const [u, v] = cell({ x: p.x + (q.x - p.x) * i / k, z: p.z + (q.z - p.z) * i / k }), c = cost(v * W + u); if (!c) return false; worst = Math.max(worst, c); sum += c; }
    return worst < 1.7 || sum / (k + 1) < 1.7;
  };
  const way = [pts[0]]; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !clear(pts[i], pts[j])) j--; way.push(pts[j]); i = j; }
  return way;
}

function wcBuildCurve(old, startKey) {
  let main = old.points.map((p) => p.clone());
  if (Math.abs(main[1].x + 22) < 0.01 && Math.abs(main[1].z) < 0.01) main.splice(1, 1);   // the fixed helper point west of Block C is not needed any more
  const cache = {}, solidsAt = (y) => cache[wcLevel(y)] || (cache[wcLevel(y)] = wcSolids(y));
  const line = [main[0]], marks = new Set();
  for (let i = 1; i < main.length; i++) {
    let a = line[line.length - 1]; const b = main[i];
    const foot = new THREE.Vector3(b.x, a.y, b.z);
    if (a.distanceTo(foot) > 0.3) { const way = wcFindWay(a, foot, solidsAt(a.y)); if (!way) return null; way.slice(1).forEach((p) => line.push(p)); a = foot; marks.add(line[line.length - 1]); }
    if (Math.abs(b.y - a.y) > 0.5) line.push(b.clone());
  }
  // no going past a point and coming back: cut sharp U-turns at the main points
  const flatAt = (i) => Math.abs(line[i - 1].y - line[i].y) < 0.1 && Math.abs(line[i + 1].y - line[i].y) < 0.1;
  for (let again = true; again;) {
    again = false;
    for (let i = 1; i < line.length - 1; i++) {
      if (!flatAt(i)) continue;
      const u = line[i].clone().sub(line[i - 1]), w = line[i + 1].clone().sub(line[i]), lu = u.length(), lw = w.length();
      if (lu < 1e-3 || lw < 1e-3) { line.splice(i, 1); again = true; break; }
      if (u.dot(w) / (lu * lw) < -0.17 && (marks.has(line[i]) || Math.min(lu, lw) < 1)) { line.splice(i, 1); again = true; break; }
    }
  }
  // start at the door, not in the middle of the building
  const home = solidsAt(line[0].y).filter((s) => !s.ring && s.box.max.y > 6 && wcInside(s, line[0].x, line[0].y, line[0].z));
  if (startKey !== 'Block-C' && home.length && line.length > 1) {
    const dir = line[1].clone().sub(line[0]), len = dir.length(); dir.normalize(); let d = 0;
    while (d < len - 1 && home.some((s) => wcInside(s, line[0].x + dir.x * d, line[0].y, line[0].z + dir.z * d))) d += 0.25;
    line[0].addScaledVector(dir, Math.min(d + 0.8, len - 0.5));
  }
  const round = [line[0]];                                                              // soft corners
  for (let i = 1; i < line.length - 1; i++) {
    const p = line[i], a = line[i - 1], b = line[i + 1], la = p.distanceTo(a), lb = p.distanceTo(b), flat = Math.abs(a.y - p.y) < 0.1 && Math.abs(b.y - p.y) < 0.1, k = flat ? Math.min(0.8, la / 2, lb / 2) : 0;
    if (k < 0.1) { round.push(p); continue; }
    const s = p.clone().lerp(a, k / la), e = p.clone().lerp(b, k / lb);
    for (let t = 0; t <= 1.001; t += 0.25) round.push(s.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(e, t * t));
  }
  const even = [round[0].clone()]; let left = 0;                                        // equal steps, so the walking speed is steady
  for (let i = 1; i < round.length; i++) {
    const a = round[i - 1], b = round[i], len = a.distanceTo(b); if (len < 1e-4) continue;
    const step = Math.abs(b.y - a.y) > 0.5 ? 0.7 : 0.4; let d = step - Math.min(left, step - 0.01);
    for (; d <= len; d += step) even.push(a.clone().lerp(b, d / len));
    left = len - (d - step);
  }
  const last = round[round.length - 1]; if (even[even.length - 1].distanceTo(last) > 0.05) even.push(last.clone());
  return even.length > 3 ? new WcLine(even) : null;
}
class WcLine extends THREE.Curve {                                  // straight steps between the points: no swinging out at the stairs
  constructor(points) { super(); this.points = points; }
  getPoint(t, out = new THREE.Vector3()) {
    const n = this.points.length - 1, f = wcClamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f));
    return out.copy(this.points[i]).lerp(this.points[i + 1], f - i);
  }
}

if (typeof PathFinderController !== 'undefined') {
  const plan = PathFinderController.prototype.planRoute, step = PathFinderController.prototype.update;
  PathFinderController.prototype.planRoute = function (startKey, code) {
    plan.call(this, startKey, code);
    try {
      const better = this.curve && wcBuildCurve(this.curve, startKey);
      if (better) {
        this.curve = better;
        this.pathMesh.geometry.dispose();
        this.pathMesh.geometry = new THREE.TubeGeometry(better, Math.min(400, better.points.length * 2), 0.2, 8, false);
        moveHumanTo(this.avatar, better.getPoint(0)); faceHumanToward(this.avatar, better.getPoint(0.02));
      }
    } catch (e) { console.warn('Route kept simple:', e); }
  };
  PathFinderController.prototype.update = function () {            // walk at a calmer pace when you are the one walking
    const v = this.speed; if (WC.active) this.speed = v * 0.6;
    try { step.call(this); } finally { this.speed = v; }
  };
}

// ==================== What you see while walking ====================
const WCS = { on: false, lights: [], signs: new Map(), ghosts: new Map(), solids: null, line: null, tex: null, lineCurve: null, lift: null, n: 0, level: -1 };
(function () {
  const st = document.createElement('style');
  st.textContent = 'body.wc-walking #bc-level-hud{display:none!important}#wc-hud{font-size:15px!important;font-weight:600}';
  document.head.appendChild(st);
})();

function wcScene(on) {
  if (typeof scene === 'undefined' || !scene || WCS.on === on) return;
  WCS.on = on; WCS.level = -1; WCS.n = 0;
  if (on) {
    WCS.lights = []; scene.traverse((o) => { if (o.isLight) { WCS.lights.push([o, o.intensity]); o.intensity *= 0.6; } });   // softer light: walls and floor keep their shape
    WCS.solids = null;
  } else {
    WCS.lights.forEach(([l, v]) => { l.intensity = v; });
    WCS.signs.forEach((v, s) => { s.visible = v.visible; s.material.depthTest = v.depth; s.scale.copy(v.scale); }); WCS.signs.clear();
    WCS.ghosts.forEach((m, o) => { o.material = m; }); WCS.ghosts.clear();
    if (WCS.line) WCS.line.visible = false;
    if (WCS.lift) WCS.lift.visible = false;
    if (pathController && pathController.pathMesh) pathController.pathMesh.visible = true;
    if (typeof MO !== 'undefined') MO.dots.forEach((d) => { d.material.opacity = 0.95; });
  }
}

function wcFloorLine(pc) {                                         // flat line with moving arrows on the floor
  WCS.lineCurve = pc.curve;
  if (WCS.line) { scene.remove(WCS.line); WCS.line.geometry.dispose(); WCS.line = null; }
  if (!pc.curve) return;
  if (!WCS.tex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineJoin = 'round'; x.beginPath(); x.moveTo(12, 42); x.lineTo(32, 22); x.lineTo(52, 42); x.stroke();
    WCS.tex = new THREE.CanvasTexture(c); WCS.tex.wrapS = WCS.tex.wrapT = THREE.RepeatWrapping;
  }
  const P = pc.curve.points, pos = [], uv = [], idx = []; let run = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, w = 0.34;
    if (i) run += P[i].distanceTo(P[i - 1]);
    pos.push(P[i].x + dz / l * w, P[i].y - 0.12, P[i].z - dx / l * w, P[i].x - dz / l * w, P[i].y - 0.12, P[i].z + dx / l * w); uv.push(0, run * 0.9, 1, run * 0.9);
    if (i && Math.abs(P[i].y - P[i - 1].y) < 0.1) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  WCS.line = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: WCS.tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  WCS.line.userData.wcMine = true; WCS.line.frustumCulled = false; scene.add(WCS.line);
}

function wcGoingUp(pc) {                                           // the level we are going to, or -1
  if (!pc || !pc.curve || pc.progress >= 1) return -1;
  const P = pc.curve.points, n = P.length - 1; let i = Math.min(n - 1, Math.floor(pc.progress * n));
  if (Math.abs(P[i + 1].y - P[i].y) < 0.2) return -1;
  while (i < n && Math.abs(P[i + 1].y - P[i].y) > 0.05) i++;
  return wcLevel(P[i].y);
}
function wcHint(pc, dest) {
  const names = ['Level G', 'Level 1', 'Level 2', 'Level 3', 'Level 4'], up = wcGoingUp(pc);
  if (up >= 0) return 'Going up to ' + names[up];
  const P = pc.curve.points, n = P.length - 1, i = Math.floor(pc.progress * n), at = (k) => P[Math.min(n, k)];
  if (n - i < 12) return dest + ' is just ahead';
  const h = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  for (let k = i + 2; k < i + 14 && k + 5 <= n; k++) {
    if (Math.abs(at(k + 1).y - at(k).y) > 0.2) return 'Stairs / lift just ahead';
    const t = wcWrap(h(at(k + 2), at(k + 5)) - h(at(i), at(i + 2)));
    if (Math.abs(t) > 0.6) return t > 0 ? 'Turn left ahead' : 'Turn right ahead';
  }
  return 'Go straight to ' + dest;
}

function wcTick(now) {
  const pc = pathController; if (!pc) return;
  if (WCS.lineCurve !== pc.curve) { wcFloorLine(pc); WCS.solids = null; }
  if (WCS.line) { WCS.line.visible = true; WCS.line.material.color.set(pc.pathColor); WCS.tex.offset.y = -(now * 0.0011) % 1; }
  if (pc.pathMesh) pc.pathMesh.visible = false;
  if (typeof MO !== 'undefined') MO.dots.forEach((d) => { d.material.opacity = 0; });
  const up = wcGoingUp(pc);
  if (!WCS.lift) {                                                 // light platform that carries you between floors
    WCS.lift = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }));
    WCS.lift.userData.wcMine = true; scene.add(WCS.lift);
  }
  WCS.lift.visible = up >= 0; if (up >= 0) { WCS.lift.position.set(avatar.position.x, avatar.position.y - 0.12, avatar.position.z); WCS.lift.material.color.set(pc.pathColor); }
  if (WCS.n++ % 4) return;

  // 1. draw only the rooms of the level we are on
  const level = wcLevel(avatar.position.y);
  if (typeof bcAll !== 'undefined') bcAll.forEach((e) => { const v = e.level === level || (e.base && e.level < level);   // floors above stay hidden, so the sky is open
    e.o.userData.bcHide = !v; if (!e.o.isSprite) e.o.visible = v; });

  // 2. signs: only the ones close by on this level, and walls hide them. The destination is always shown.
  const room = CLASSROOMS[(document.getElementById('dest-location') || {}).value], v = new THREE.Vector3();
  scene.traverse((s) => {
    if (!s.isSprite || !s.parent) return;
    if (!WCS.signs.has(s)) { const q = s.scale.x / s.scale.y; if (q < 2.5 || q > 6) return; WCS.signs.set(s, { visible: s.visible, depth: s.material.depthTest, scale: s.scale.clone() }); }
    const was = WCS.signs.get(s); s.getWorldPosition(v);
    const d = v.distanceTo(camera.position), same = wcClamp(Math.floor(v.y / WC_FLOOR), 0, 4) === level, outside = Math.abs(v.x) > 34 || Math.abs(v.z) > 26;
    const goal = room && same && Math.hypot(v.x - room.x, v.z - room.z) < 0.6;
    const show = goal ? d > 1.6 : was.scale.x < 13.5 && (outside ? level === 0 && d < 45 : same && d > 2.5 && d < 15);
    s.material.depthTest = !goal;
    if (s.userData.labelText) { s.userData.bcHide = !show; return; }         // room signs of main.js: it does the rest
    s.visible = !!show; if (!outside) s.scale.copy(was.scale).multiplyScalar(goal ? 0.6 : 0.5);
  });

  // 3. walls between the camera and the student turn to glass
  if (!WCS.solids || WCS.level !== level) { WCS.level = level; WCS.solids = wcSolids(level * WC_FLOOR + 0.2).filter((s) => !s.o.userData.bcBase); }
  if (!WCS.glass) WCS.glass = new THREE.MeshBasicMaterial({ color: 0x9fc5ff, transparent: true, opacity: 0.13, depthWrite: false });
  const head = new THREE.Vector3(avatar.position.x, avatar.position.y + 1.5, avatar.position.z), dir = head.clone().sub(camera.position), len = dir.length(), hit = new THREE.Vector3(), big = [];
  const ray = new THREE.Ray(camera.position, dir.normalize()), wide = new THREE.Box3();
  WCS.solids.forEach((s) => {
    wide.copy(s.box).expandByScalar(0.35);
    const reach = WC.mode === 'first' ? 3.2 : len, look = WC.mode === 'first' ? new THREE.Ray(camera.position, controls.target.clone().sub(camera.position).normalize()) : ray;
    if (wide.containsPoint(head) || wide.containsPoint(camera.position) || (reach > 1 && look.intersectBox(s.box, hit) && hit.distanceTo(camera.position) < reach)) big.push(wide.clone());
  });
  const want = new Set();
  if (big.length) WCS.solids.forEach((s) => { if (big.some((b) => b.containsBox(s.box) || b.expandByScalar(0).containsPoint(s.box.getCenter(hit)))) want.add(s.o); });
  WCS.ghosts.forEach((m, o) => { if (!want.has(o)) { o.material = m; WCS.ghosts.delete(o); } });
  want.forEach((o) => { if (!WCS.ghosts.has(o)) { WCS.ghosts.set(o, o.material); o.material = WCS.glass; } });
}

// ==================== The student ====================
function wcDress(av) {                                             // skin, hair, trousers, shoes and a school bag; the shirt keeps its chosen colour
  if (!av || av.userData.wcDressed || !av.userData.leftLeg) return;
  av.userData.wcDressed = true;
  const d = av.userData, mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
  const add = (parent, geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); parent.add(m); return m; };
  const head = av.children.find((c) => c.geometry && c.geometry.type === 'SphereGeometry');
  if (head) {
    head.material = mat(0xe0a878);
    const hair = add(av, new THREE.SphereGeometry(0.285, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), 0x1f1713, 0, head.position.y + 0.02, -0.03); hair.rotation.x = -0.35;
  }
  [d.leftArm, d.rightArm].forEach((a) => { a.geometry = a.geometry.clone().translate(0, -0.3, 0); a.position.y += 0.3; add(a, new THREE.BoxGeometry(0.17, 0.16, 0.19), 0xe0a878, 0, -0.74, 0); });   // swing from the shoulder
  [d.leftLeg, d.rightLeg].forEach((l) => { l.geometry = l.geometry.clone().translate(0, -0.34, 0); l.position.y += 0.34; l.material = mat(0x27324a); add(l, new THREE.BoxGeometry(0.26, 0.13, 0.4), 0xf1f5f9, 0, -0.66, 0.06); });   // swing from the hip
  add(av, new THREE.BoxGeometry(0.5, 0.62, 0.24), 0xf59e0b, 0, 1.24, -0.3); add(av, new THREE.BoxGeometry(0.36, 0.26, 0.1), 0xd97706, 0, 1.1, -0.46);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -0.09; av.add(sh);
}
(function wcDressLoop() { requestAnimationFrame(wcDressLoop); try { if (typeof avatar !== 'undefined') wcDress(avatar); } catch (e) { /* looks only */ } })();