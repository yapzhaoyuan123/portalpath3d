// front-page.js - the new front page and the animations.
// Add it as the LAST script in index.html. If you remove that one line, the old front page comes back.
//   Part 1: styles          Part 2: page layout
//   Part 3: login campus    Part 4: camera, route and arrival animations

// The background video. The first one that works is used; if none works, the drawn campus shows.
const FRONT_PAGE_VIDEOS = [
  'campus.mp4',                                                                          // your own video, if you add one next to index.html
  'https://assets.mixkit.co/videos/4519/4519-720.mp4',                                   // "Students walking in a university", Mixkit
  'https://videos.pexels.com/video-files/8198509/8198509-hd_1920_1080_25fps.mp4'         // hallway, by Yan Krukau, Pexels
];

// ==================== Part 1: styles ====================
(function () {
  const style = document.createElement('style');
  style.textContent = `
#auth-gate { height: 100vh; height: 100dvh; min-height: 0; overflow-y: auto; background: #120c3a; padding: 0; align-items: stretch; }
#portal-card { position: relative; z-index: 10; width: 100%; min-height: 100%; display: grid; grid-template-columns: minmax(0, 1fr) 460px; }
#portal-intro { padding: 44px 48px; display: flex; flex-direction: column; justify-content: space-between; color: #fff; text-shadow: 0 1px 14px rgba(18, 12, 58, .7); pointer-events: none; }
#portal-intro h1 { font-size: 46px; line-height: 1.05; font-weight: 800; letter-spacing: -.02em; }
#portal-intro p { font-size: 17px; line-height: 1.5; max-width: 34ch; margin-top: 12px; color: #ece6ff; }
#login-route-caption { font-size: 15px !important; font-variant-numeric: tabular-nums; }
#login-video { position: fixed; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .8s ease; pointer-events: none; z-index: 0; }
.has-video #login-video { opacity: 1; }
.has-video #login-bg-canvas, .has-video #login-hint, .has-video #login-route-caption { display: none; }
.has-video #portal-card { background: linear-gradient(180deg, rgba(12, 10, 30, .72), rgba(12, 10, 30, .18) 45%, rgba(12, 10, 30, .3)); }
.has-video #portal-form { background: rgba(16, 12, 43, .94); }
#login-hint { font-size: 13px !important; margin-top: 2px !important; color: #c4b8f0 !important; }
#portal-form { background: #100c2b; padding: 40px 36px; display: flex; flex-direction: column; justify-content: center; }

@media (max-width: 1023px) {
  #portal-card { grid-template-columns: 1fr; grid-template-rows: minmax(430px, auto) auto; }
  #portal-intro { padding: 22px 20px 12px; }
  #portal-intro h1 { font-size: 30px; }
  #portal-intro p { font-size: 14px; margin-top: 6px; max-width: none; }
  #login-route-caption { font-size: 13px !important; }
  #portal-form { padding: 24px 20px; border-radius: 20px 20px 0 0; justify-content: flex-start; }
}

button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid #ffc46b; outline-offset: 2px; }
button { transition: transform .12s ease, background-color .2s ease; }
button:active { transform: scale(.96); }
[data-view].mo-active { background: #0891b2; color: #fff; }

@keyframes moSwap { from { opacity: 0; transform: translateX(18px); } }
@keyframes moShake { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
@keyframes moLeft { from { opacity: 0; transform: translateX(-40px); } }
@keyframes moDown { from { opacity: 0; transform: translateY(-30px); } }
@keyframes moDive { 60% { opacity: 1; } to { opacity: 0; transform: scale(5); } }
.mo-dive { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 60; pointer-events: none; animation: moDive .95s cubic-bezier(.6, 0, .9, .5) forwards; }
.mo-swap { animation: moSwap .28s ease-out; }
.mo-shake { animation: moShake .36s ease-in-out; }
#app-shell.mo-enter header { animation: moDown .6s .7s ease-out backwards; }
html:not(.pp-mobile) #app-shell.mo-enter aside { animation: moLeft .6s .9s ease-out backwards; }

#mo-arrival { position: fixed; left: 50%; bottom: 34px; z-index: 45; padding: 14px 24px; border-radius: 14px; background: #ffc46b; color: #1a1440; text-align: center; pointer-events: none;
  opacity: 0; transform: translate(-50%, 24px); transition: opacity .3s ease, transform .4s cubic-bezier(.2, 1.4, .4, 1); box-shadow: 0 10px 30px rgba(18, 12, 58, .45); max-width: calc(100vw - 32px); }
#mo-arrival.mo-show { opacity: 1; transform: translate(-50%, 0); }
#mo-arrival strong { display: block; font-size: 17px; } #mo-arrival span { font-size: 13px; }
html.pp-mobile #mo-arrival { bottom: auto; top: 70px; width: calc(100vw - 32px); }

/* phones: the level buttons must not cover the open route planner */
html.pp-mobile:has(aside.pp-open) #bc-level-hud[style*="block"] { display: none !important; }

@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;
  document.head.appendChild(style);
})();

// ==================== Part 2: page layout ====================
(function () {
  const gate = document.getElementById('auth-gate');
  const old = document.getElementById('login-bg-canvas');
  const form = document.getElementById('login-form');
  if (!gate || !form) return;
  const panel = form.closest('[class*="col-span-7"]');            // the panel that holds the login forms
  if (!panel) return;
  if (old) {                                                      // stop the old background drawing
    const c = old.getContext('2d');
    ['stroke', 'fill', 'fillRect', 'fillText', 'strokeRect'].forEach((name) => { c[name] = () => {}; });
  }
  const card = document.createElement('div');
  card.id = 'portal-card';
  card.innerHTML = `
    <div id="portal-intro">
      <div>
        <h1>PortalPath 3D</h1>
        <p>Find your UCSI classroom before you arrive. Pick a block, choose a room and watch the walk.</p>
      </div>
      <div>
        <p id="login-route-caption"></p>
        <p id="login-hint">Choose a building to start from there.</p>
      </div>
    </div>`;
  const canvas = document.createElement('canvas');
  canvas.id = 'login-bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  panel.id = 'portal-form';
  panel.className = '';
  card.appendChild(panel);
  gate.replaceChildren(canvas, card);

  // Real video background: try each video in the list above until one plays
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const video = document.createElement('video');
  video.id = 'login-video';
  video.muted = video.loop = video.playsInline = true;             // browsers only allow silent videos to start by themselves
  video.setAttribute('aria-hidden', 'true');
  const play = () => { if (!calm && !gate.classList.contains('hidden')) video.play().catch(() => {}); };
  video.addEventListener('loadeddata', () => { gate.classList.add('has-video'); play(); });
  let next = 0;
  const tryNext = () => { if (next < FRONT_PAGE_VIDEOS.length) video.src = FRONT_PAGE_VIDEOS[next++]; else video.remove(); };
  video.addEventListener('error', tryNext);
  tryNext();
  canvas.after(video);
  new MutationObserver(() => { if (gate.classList.contains('hidden')) video.pause(); else play(); }).observe(gate, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('button[onclick^="setCameraView"]').forEach((b) => { b.dataset.view = b.getAttribute('onclick').split("'")[1]; });
})();

// ==================== Part 3: login campus ====================
// The campus builds itself, then walks real routes from path-finder.js. Move the mouse to turn it, click a building to start there.
(function () {
  const canvas = document.getElementById('login-bg-canvas');
  const gate = document.getElementById('auth-gate');
  if (!canvas || !gate) return;
  const ctx = canvas.getContext('2d');
  const caption = document.getElementById('login-route-caption');
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FLOORS = [0, 6.5, 13, 19.5, 26];
  const BLOCKS = [['Block-A', 12, 9], ['Block-B', 15, 9], ['Block-D', 10, 9], ['Block-E', 22, 10], ['Block-F', 12, 9], ['Block-G', 18, 8]];
  const TRIPS = [['Block-E', 'C-405'], ['Block-A', 'C-207'], ['Block-D', 'C-314'], ['Block-B', 'CG-04'], ['Block-G', 'C-123'], ['Block-F', 'C-410']];
  const WALK = 5200, HOLD = 2200, FADE = 700;       // milliseconds: draw the route, show the arrival, fade out
  let W = 0, H = 0, cx = 0, cy = 0, scale = 6, yaw = 0.7, trip = 0, start = 0, route = [], last = 0;
  let tilt = 0.46, born = 0, from = '', room = '', hover = '', aimX = 0, aimY = 0, turn = 0;
  const BUILD = 2500;                                // milliseconds for the campus to build itself
  const clamp = (v) => Math.max(0, Math.min(1, v));
  function bounce(k) {                               // falls, then settles with two small bounces
    if (k < 0.6) return Math.pow(k / 0.6, 2);
    if (k < 0.85) return 1 - 0.09 * (1 - Math.pow((k - 0.725) / 0.125, 2));
    return 1 - 0.025 * (1 - Math.pow((k - 0.925) / 0.075, 2));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = W >= 1024;
    cx = wide ? W * 0.32 : W * 0.5;
    cy = wide ? H * 0.66 : Math.max(H * 0.32, 280);
    scale = wide ? Math.min(W * 0.62 / 118, H / 88) : Math.min(W / 118, H / 190);
    if (still) draw(0, 1);
  }
  function P(x, y, z) {                              // 3D point -> screen point
    const c = Math.cos(yaw), s = Math.sin(yaw), rx = x * c - z * s, rz = x * s + z * c;
    return { x: cx + rx * scale, y: cy + rz * scale * tilt - y * scale * 0.95, d: rz };
  }
  function poly(pts, fill, stroke) {
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function disc(y, r, fill, stroke) {
    const p = P(0, y, 0);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * scale, r * scale * tilt, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function makeRoute(block) {
    [from, room] = TRIPS[trip];
    if (block) from = block;                         // a building that the visitor clicked
    const b = CAMPUS_BLOCKS[from], way = DEFAULT_CORRIDOR_WAYPOINTS[room] || [];
    const pts = [b, { x: -22, y: 0.2, z: 0 }].concat(way);
    // the same smooth curve that the real route planner uses; straight lines if the 3D library has not loaded
    if (typeof THREE !== 'undefined') {
      route = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z)), false, 'catmullrom', 0.2).getSpacedPoints(160);
    } else {
      route = [];
      pts.slice(1).forEach((q, i) => { const p = pts[i]; for (let k = 0; k < 24; k++) route.push({ x: p.x + (q.x - p.x) * k / 24, y: p.y + (q.y - p.y) * k / 24, z: p.z + (q.z - p.z) * k / 24 }); });
      route.push(pts[pts.length - 1]);
    }
    if (caption) caption.textContent = 'Showing the way from ' + from.replace('-', ' ') + ' to ' + room;
  }

  function drawBlock(key, full, half, age) {
    const h = full * (1 - Math.pow(1 - clamp((age - 200 - key.charCodeAt(6) % 7 * 110) / 900), 3));   // rises out of the ground
    if (h < 0.2) return;
    const lit = clamp((age - 1700) / 900), hot = key === hover, on = hot || key === from;
    const b = CAMPUS_BLOCKS[key], x = b.x, z = b.z;
    const c = [[-half, -half], [half, -half], [half, half], [-half, half]];
    const lo = c.map(([a, e]) => P(x + a, 0, z + e)), hi = c.map(([a, e]) => P(x + a, h, z + e));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if (hi[j].x >= hi[i].x) continue;              // skip the walls that face away
      poly([lo[i], lo[j], hi[j], hi[i]], hot ? (i % 2 ? '#4a3c86' : '#5b4a9c') : (i % 2 ? '#2a2550' : '#352d60'));
      const rows = Math.floor(h / 3.4);
      for (let r = 0; r < rows; r++) for (let k = 0; k < 4; k++) {   // windows; a few are lit
        const u = (k + 0.28) / 4, u2 = (k + 0.74) / 4, y0 = 1 + r * 3.2, a = c[i], e = c[j];
        const w = (t, y) => P(x + a[0] + (e[0] - a[0]) * t, y, z + a[1] + (e[1] - a[1]) * t);
        poly([w(u, y0), w(u2, y0), w(u2, y0 + 1.7), w(u, y0 + 1.7)], (r * 7 + k * 5 + i * 3 + key.charCodeAt(6)) % (hot ? 2 : 4) === 0 && ((r * 13 + k * 29 + i * 17) % 20) / 20 < lit ? '#ffc46b' : '#1d1a3d');
      }
    }
    ctx.lineWidth = 2; poly(hi, hot ? '#7a68b8' : '#4b3f7a', on && age > BUILD ? '#22d3ee' : null);
    if (hot) {
      const p = P(x, h, z); ctx.font = '700 14px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.fillText(key.replace('-', ' '), p.x, p.y);
    }
  }

  function drawFloor(i, active, age) {
    const k0 = clamp((age - 350 - i * 260) / 800); if (k0 <= 0) return;
    const y = FLOORS[i] + (1 - bounce(k0)) * 32;      // each floor drops into place
    ctx.globalAlpha = clamp(k0 * 3);
    ctx.lineWidth = active ? 2.6 : 1.4;
    disc(y - 0.6, 21.5, '#1c2350');
    disc(y, 21.5, active ? 'rgba(74,92,160,.96)' : 'rgba(48,60,120,.86)', active ? '#ffd27a' : 'rgba(245,158,11,.75)');
    ctx.strokeStyle = 'rgba(200,214,255,.22)'; ctx.lineWidth = 1;
    if (i < 4 && age > 1250 + i * 260) for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2, p = P(Math.cos(a) * 21.5, y, Math.sin(a) * 21.5), q = P(Math.cos(a) * 21.5, y + 6.5, Math.sin(a) * 21.5);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function shootingStar(now, horizon) {
    const t = (now % 7000) / 900, n = Math.floor(now / 7000); if (t > 1 || n < 1) return;
    const x = (0.15 + (n * 0.37) % 0.6) * W + t * 260, y = horizon * 0.12 + (n * 31) % 40 + t * 90;
    const g = ctx.createLinearGradient(x - 110, y - 38, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + Math.sin(t * Math.PI) + ')');
    ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 110, y - 38); ctx.lineTo(x, y); ctx.stroke();
  }

  function draw(now, forced) {
    const age = forced ? 1e6 : now - born;
    // sky and ground, in the same sunset colours as the 3D campus
    const horizon = cy - 30 * scale * tilt;
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(horizon, 60));
    [[0, '#120c3a'], [0.4, '#2b1f6b'], [0.72, '#7a3a8c'], [0.9, '#e0607e'], [1, '#ffa05a']].forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(now * 0.0007 + i * 1.7));
      ctx.fillStyle = '#fff'; const a = Math.abs(Math.sin(i * 12.99) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.23) * 12543.1) % 1;
      ctx.fillRect(a * W, b * horizon * 0.6, 1.6, 1.6);
    }
    ctx.globalAlpha = 1; if (!forced) shootingStar(now, horizon);
    const e = ctx.createLinearGradient(0, horizon, 0, H);
    e.addColorStop(0, '#5a3568'); e.addColorStop(0.35, '#2a2150'); e.addColorStop(1, '#120e2c');
    ctx.fillStyle = e; ctx.fillRect(0, horizon, W, H - horizon);
    disc(0, 33, 'rgba(255,190,120,.10)', 'rgba(255,190,120,.25)');

    const t = forced ? WALK : now - start;
    const k = Math.min(1, t / WALK), prog = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const alpha = t > WALK + HOLD ? Math.max(0, 1 - (t - WALK - HOLD) / FADE) : 1;
    const n = Math.max(1, Math.floor(prog * (route.length - 1)));
    const tip = route[n], target = route[route.length - 1];
    const goal = FLOORS.reduce((b, y, i) => (Math.abs(y - target.y) < Math.abs(FLOORS[b] - target.y) ? i : b), 0);

    // far blocks, then Block C, then near blocks
    const order = BLOCKS.map((b) => [b, P(CAMPUS_BLOCKS[b[0]].x, 0, CAMPUS_BLOCKS[b[0]].z).d]).sort((a, b) => a[1] - b[1]);
    order.filter((o) => o[1] < 0).forEach((o) => drawBlock(...o[0], age));
    for (let i = 0; i < 5; i++) drawFloor(i, i === goal && k === 1 && alpha > 0.5, age);
    order.filter((o) => o[1] >= 0).forEach((o) => drawBlock(...o[0], age));
    if (age < BUILD) return;                         // the first route starts when the campus is ready

    // the route is always on top, so it can be followed through the building
    ctx.globalAlpha = alpha; ctx.lineJoin = ctx.lineCap = 'round';
    [[9, 'rgba(34,211,238,.22)'], [3.4, '#22d3ee']].forEach(([w, col]) => {
      ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath();
      for (let i = 0; i <= n; i++) { const p = P(route[i].x, route[i].y, route[i].z); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
      ctx.stroke();
    });
    const p = P(tip.x, tip.y, tip.z);
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 26);
    glow.addColorStop(0, 'rgba(165,243,252,.9)'); glow.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, 7); ctx.fill();
    if (k === 1) {
      const r = forced ? 0.4 : ((t - WALK) % 1100) / 1100;
      ctx.strokeStyle = 'rgba(255,255,255,' + (1 - r) * 0.9 + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 8 + r * 30, (8 + r * 30) * tilt, 0, 0, 7); ctx.stroke();
      const text = room; ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
      const w = ctx.measureText(text).width + 24;
      ctx.fillStyle = '#ffc46b'; ctx.beginPath(); ctx.rect(p.x - w / 2, p.y - 48, w, 28); ctx.fill();
      ctx.beginPath(); ctx.moveTo(p.x - 6, p.y - 21); ctx.lineTo(p.x + 6, p.y - 21); ctx.lineTo(p.x, p.y - 12); ctx.fill();
      ctx.fillStyle = '#1a1440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, p.x, p.y - 33);
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (gate.classList.contains('has-video')) return;                // the video is showing instead
    if (gate.classList.contains('hidden')) { start = 0; return; }   // no work while the campus is open
    if (now - last < 30) return;                                      // about 30 frames a second is enough here
    turn += Math.min(100, now - last) * 0.00006; last = now;
    yaw += (0.7 + turn + aimX * 0.9 - yaw) * 0.07; tilt += (0.46 + aimY * 0.14 - tilt) * 0.07;   // follow the mouse gently
    if (!born) born = now;
    if (!start) start = Math.max(now, born + BUILD);
    if (now - start > WALK + HOLD + FADE) { trip = (trip + 1) % TRIPS.length; makeRoute(); start = now; }
    draw(now, 0);
  }

  // ---- mouse and touch ----
  function blockAt(e) {
    if (gate.classList.contains('has-video') || (e.target.closest && e.target.closest('#portal-form'))) return '';
    let best = '', near = 1e9;
    BLOCKS.forEach(([key, h, half]) => {
      const b = CAMPUS_BLOCKS[key], p = P(b.x, h * 0.55, b.z), d = Math.hypot(e.clientX - p.x, (e.clientY - p.y) * 0.9);
      if (d < half * scale * 1.5 && d < near) { near = d; best = key; }
    });
    return best;
  }
  gate.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { aimX = e.clientX / W - 0.5; aimY = e.clientY / H - 0.5; hover = blockAt(e); }
    gate.style.cursor = hover ? 'pointer' : '';
  });
  gate.addEventListener('click', (e) => {
    const b = blockAt(e); if (!b) return;
    trip = (trip + 1) % TRIPS.length; makeRoute(b); start = Math.max(performance.now(), born + BUILD);
    if (still) draw(0, 1);
  });
  // where Block C is on the screen: motion.js zooms into this point after sign-in
  window.loginSceneFocus = () => {
    const v = document.getElementById('login-video');
    if (gate.classList.contains('has-video') && v) {                 // copy the current video picture
      const k = Math.max(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k;
      ctx.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
      return { canvas, x: W / 2, y: H / 2 };
    }
    const p = P(0, 13, 0); return { canvas, x: p.x, y: p.y };
  };

  makeRoute(); window.addEventListener('resize', resize); resize();
  if (!still) requestAnimationFrame(loop);
})();

// ==================== Part 4: camera, route and arrival animations ====================
const MO = { path: null, t0: 0, dots: [], beacon: null, ring: null, burst: null, arrived: false, card: null, cardTimer: 0, last: 0,
  still: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
const moEase = (k) => 1 - Math.pow(1 - k, 3);

// ---- camera: glide instead of jump ----
function moGlide(fromPos, fromTarget, ms) {
  if (MO.still || typeof bcTween === 'undefined' || !camera) return;
  const tp = camera.position.clone(), tt = controls.target.clone();
  camera.position.copy(fromPos); controls.target.copy(fromTarget);
  bcTween = { t0: performance.now(), ms, fp: fromPos.clone(), ft: fromTarget.clone(), tp, tt };
}
if (typeof setCameraView === 'function') {
  const jump = setCameraView;
  setCameraView = function (mode) {
    const p = camera && camera.position.clone(), t = controls && controls.target.clone();
    jump(mode);
    if (p && (mode === 'orbit' || mode === 'top')) moGlide(p, t, 1100);
    moHideCard();
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('mo-active', b.dataset.view === cameraMode));
  };
}
// Copy the login picture, then zoom into Block C while the real 3D campus appears behind it
function moDive() {
  if (MO.still || typeof loginSceneFocus !== 'function') return;
  const f = loginSceneFocus(), c = document.createElement('canvas');
  c.width = f.canvas.width; c.height = f.canvas.height; c.getContext('2d').drawImage(f.canvas, 0, 0);
  c.className = 'mo-dive'; c.style.transformOrigin = f.x + 'px ' + f.y + 'px';
  c.addEventListener('animationend', () => c.remove()); setTimeout(() => c.remove(), 2500);
  document.body.appendChild(c);
}
if (typeof portalEnterApp === 'function') {
  const open = portalEnterApp;
  portalEnterApp = function (account) {
    moDive();
    open(account);
    if (!camera) return;
    document.getElementById('app-shell').classList.add('mo-enter');
    setTimeout(() => document.getElementById('app-shell').classList.remove('mo-enter'), 1600);
    setCameraView('orbit');
    moGlide(new THREE.Vector3(-150, 26, 150), new THREE.Vector3(0, 22, 0), 2600);   // fly in from the edge of the campus
    if (!MO.hooked) {                                                               // dragging stops the flight at once
      MO.hooked = true;
      renderer.domElement.addEventListener('pointerdown', () => { if (cameraMode === 'orbit' || cameraMode === 'top') bcTween = null; });
      renderer.domElement.addEventListener('wheel', () => { bcTween = null; }, { passive: true });
    }
  };
}

// ---- route ----
function moDrop(list) { list.forEach((m) => { if (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }); }
function moClear() {
  moDrop([...MO.dots, MO.beacon, MO.ring, MO.burst]);
  MO.dots = []; MO.beacon = MO.ring = MO.burst = null; MO.arrived = false;
}
function moGlow(geo, color, opacity) {
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
}
function moNewPath(pc) {
  moClear(); moHideCard();
  MO.t0 = performance.now();
  const end = pc.curve.getPoint(1), n = window.PP_LOWQ ? 4 : 8;
  if (!MO.still) for (let i = 0; i < n; i++) { const d = moGlow(new THREE.SphereGeometry(0.42, 10, 8), 0xffffff, 0.95); scene.add(d); MO.dots.push(d); }
  MO.beacon = moGlow(new THREE.CylinderGeometry(0.35, 0.9, 9, 16, 1, true), pc.pathColor, 0.35);
  MO.beacon.position.set(end.x, end.y + 4.5, end.z);
  MO.ring = moGlow(new THREE.RingGeometry(0.8, 1.05, 40), pc.pathColor, 0.9);
  MO.ring.rotation.x = -Math.PI / 2; MO.ring.position.set(end.x, end.y + 0.12, end.z);
  scene.add(MO.beacon); scene.add(MO.ring);
}
function moArrive(pc) {
  const code = (document.getElementById('dest-location') || {}).value || '', room = CLASSROOMS[code];
  const level = /^CG/.test(code) ? 'Ground Floor, Block C' : /^C-(\d)/.test(code) ? 'Level ' + code[2] + ', Block C' : 'Block B';
  if (cameraMode === 'orbit' || cameraMode === 'top') moShowCard(code, room ? room.name : '', level);   // the walking views have their own message
  if (MO.still) return;
  const n = window.PP_LOWQ ? 40 : 110, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [], end = pc.curve.getPoint(1);
  const colors = [0xffc46b, 0x22d3ee, 0xf472b6, 0x34d399, 0xffffff].map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4.5;
    vel.push([Math.cos(a) * s, 6 + Math.random() * 7, Math.sin(a) * s]);
    pos.set([end.x, end.y + 1.5, end.z], i * 3); const c = colors[i % colors.length]; col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  MO.burst = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.95, vertexColors: true, transparent: true, depthWrite: false }));
  MO.burst.frustumCulled = false; MO.burst.userData = { vel, t0: performance.now() }; scene.add(MO.burst);
}
function moShowCard(code, name, level) {
  if (!MO.card) { MO.card = document.createElement('div'); MO.card.id = 'mo-arrival'; MO.card.setAttribute('role', 'status'); document.body.appendChild(MO.card); }
  MO.card.textContent = '';
  const h = document.createElement('strong'), p = document.createElement('span');
  h.textContent = 'You have arrived at ' + code; p.textContent = [name.replace(code, '').trim(), level].filter(Boolean).join(', ');
  MO.card.append(h, p); void MO.card.offsetWidth; MO.card.classList.add('mo-show');
  clearTimeout(MO.cardTimer); MO.cardTimer = setTimeout(moHideCard, 5000);
}
function moHideCard() { if (MO.card) MO.card.classList.remove('mo-show'); }

// called on every frame by the small loop below
function updateMotion() {
  const pc = pathController; if (!pc) return;
  const now = performance.now(), dt = Math.min(0.05, (now - (MO.last || now)) / 1000); MO.last = now;
  if (pc.pathMesh !== MO.path) { MO.path = pc.pathMesh; if (MO.path) moNewPath(pc); else moClear(); }
  if (!MO.path) return;

  const grown = MO.still ? 1 : Math.min(1, (now - MO.t0) / 1500), idx = MO.path.geometry.index;
  if (idx) MO.path.geometry.setDrawRange(0, grown >= 1 ? Infinity : Math.floor(idx.count * moEase(grown) / 6) * 6);   // the route draws itself
  MO.dots.forEach((d, i) => {                                                              // white dots flow towards the room
    const u = (now * 0.00009 + i / MO.dots.length) % 1;
    d.visible = u < moEase(grown); if (d.visible) d.position.copy(pc.curve.getPoint(u));
  });
  if (MO.ring) {
    const r = MO.still ? 0.3 : (now % 1600) / 1600;
    MO.ring.scale.setScalar(1 + r * 2.2); MO.ring.material.opacity = 0.9 * (1 - r);
    MO.beacon.material.opacity = 0.26 + (MO.still ? 0 : 0.12 * Math.sin(now * 0.004));
    MO.ring.material.color.set(pc.pathColor); MO.beacon.material.color.set(pc.pathColor);
    MO.beacon.visible = cameraMode === 'orbit' || cameraMode === 'top';                      // keep the walking views clear
  }
  if (pc.progress >= 1 && !MO.arrived) { MO.arrived = true; moArrive(pc); }
  if (pc.progress < 1 && MO.arrived) { MO.arrived = false; moHideCard(); }
  if (MO.burst) {
    const a = MO.burst.geometry.attributes.position, { vel, t0 } = MO.burst.userData, age = (now - t0) / 2600;
    for (let i = 0; i < vel.length; i++) { vel[i][1] -= 11 * dt; a.setXYZ(i, a.getX(i) + vel[i][0] * dt, a.getY(i) + vel[i][1] * dt, a.getZ(i) + vel[i][2] * dt); }
    a.needsUpdate = true; MO.burst.material.opacity = Math.max(0, 1 - age * age);
    if (age >= 1) { moDrop([MO.burst]); MO.burst = null; }
  }
}

(function moLoop() {
  requestAnimationFrame(moLoop);
  try { updateMotion(); } catch (e) { /* animations are optional */ }
})();

// ---- login forms: show what changed ----
(function () {
  const play = (el, cls) => { if (el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); } };
  if (typeof portalSwitchTab === 'function') { const f = portalSwitchTab; portalSwitchTab = function (tab) { f(tab); play(document.getElementById(tab === 'login' ? 'login-form' : 'register-form'), 'mo-swap'); }; }
  if (typeof portalAuthSubmit === 'function') {
    const f = portalAuthSubmit;
    portalAuthSubmit = function (e, mode) {
      const r = f(e, mode);
      if (!document.getElementById('auth-gate').classList.contains('hidden')) play(document.getElementById('portal-form'), 'mo-shake');   // rejected
      return r;
    };
  }
})();