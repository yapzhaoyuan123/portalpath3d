// walk-camera.js - smooth first-person and third-person cameras that follow the route.
//  * 1st person: eye-level camera (avatar body hidden), looks along the path, tilts on stairs, gentle head-bob
//  * 3rd person: smooth chase camera behind the avatar
//  * Drag the mouse to look around; the view eases back to the path direction when you let go
// main.js calls walkCamOnMode(mode) when the camera mode changes and updateWalkCamera() every frame while walking.

const WC = { active: false, mode: '', yaw: 0, pitch: 0, offYaw: 0, offPitch: 0, dragging: false, lastX: 0, lastY: 0,
  pos: null, look: null, fresh: true, last: 0, hud: null, bar: null, txt: null, txtVal: '', hooked: false };
const wcWrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const wcClamp = (v, a, b) => Math.max(a, Math.min(b, v));

function wcPathDir(av) {
  const pc = (typeof pathController !== 'undefined') ? pathController : null;
  if (pc && pc.curve && pc.progress < 0.999) {
    const ahead = pc.curve.getPoint(Math.min(1, pc.progress + 0.04)).sub(av.position);
    if (ahead.length() > 0.05) return ahead.normalize();
  }
  const y = av.rotation.y || 0;
  return new THREE.Vector3(Math.sin(y), 0, Math.cos(y));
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
  if (walking && avatar) { WC.yaw = avatar.rotation.y || 0; WC.pitch = 0; }
}

function updateWalkCamera() {
  if (!WC.active || !camera || !controls || !avatar) return;
  const now = performance.now(), dt = wcClamp((now - (WC.last || now)) / 1000, 0.001, 0.1); WC.last = now;
  const dir = wcPathDir(avatar);
  const tYaw = Math.atan2(dir.x, dir.z), tPitch = wcClamp(Math.asin(wcClamp(dir.y, -1, 1)), -0.45, 0.45);
  if (WC.fresh) { WC.yaw = tYaw; WC.pitch = 0; }
  const k = 1 - Math.exp(-dt * 4.5);
  WC.yaw += wcWrap(tYaw - WC.yaw) * k;
  WC.pitch += (tPitch - WC.pitch) * k * 0.7;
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
    const back = 6.0, up = 2.5 + WC.offPitch * 3;
    const want = new THREE.Vector3(p.x - Math.sin(yaw) * back, p.y + up, p.z - Math.cos(yaw) * back);
    const aim = new THREE.Vector3(p.x + Math.sin(WC.yaw) * 2.2, p.y + 1.4 + Math.tan(WC.pitch) * 2.2, p.z + Math.cos(WC.yaw) * 2.2);
    if (!WC.pos || WC.fresh) { WC.pos = want.clone(); WC.look = aim.clone(); }
    WC.pos.lerp(want, 1 - Math.exp(-dt * 6)); WC.look.lerp(aim, 1 - Math.exp(-dt * 9));
    camera.position.copy(WC.pos); controls.target.copy(WC.look);
  }
  WC.fresh = false;

  if (WC.hud) {                                                  // route progress chip
    const pc = (typeof pathController !== 'undefined') ? pathController : null;
    const dest = (document.getElementById('dest-location') || {}).value || '';
    const prog = pc && pc.curve ? Math.round(pc.progress * 100) : 0;
    const msg = !pc || !pc.curve ? 'Press "Show Path to Classroom" to start walking'
      : prog >= 100 ? 'You have arrived at ' + dest + '!' : 'Walking to ' + dest + ' - ' + prog + '%  (drag to look around)';
    if (msg !== WC.txtVal) { WC.txtVal = msg; WC.txt.textContent = msg; }
    WC.bar.style.width = prog + '%';
  }
}