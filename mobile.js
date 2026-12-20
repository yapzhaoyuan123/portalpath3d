// mobile.js - detects phones/tablets, chooses a quality level, adds the Route button, Quality button and optional stats.
//   Quality levels:  lite (phones: minimal scenery, fastest)  |  low (reduced)  |  full (laptops: everything)
//   Address options: ?q=lite  ?q=low  ?q=full  (remembered on this device)   ?stats=1 shows FPS and scene numbers
(function () {
  const q = new URLSearchParams(location.search);
  const coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const isMobileNow = () => window.innerWidth <= 820 || (coarse && window.innerWidth <= 1100);
  window.PP_MOBILE = isMobileNow();

  let saved = null; try { saved = localStorage.getItem('pp_quality'); } catch (e) { /* storage blocked */ }
  let quality = q.get('q') || (q.get('low') === '1' ? 'lite' : q.get('low') === '0' ? 'full' : null) || saved;
  if (['full', 'low', 'lite'].indexOf(quality) < 0) quality = window.PP_MOBILE ? 'lite' : 'full';
  if (q.get('q')) { try { localStorage.setItem('pp_quality', quality); } catch (e) { /* ignore */ } }
  window.PP_QUALITY = quality;
  window.PP_LOWQ = quality !== 'full';
  window.PP_LITE = quality === 'lite';

  const apply = () => { window.PP_MOBILE = isMobileNow(); document.documentElement.classList.toggle('pp-mobile', window.PP_MOBILE); };
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);

  function init() {
    const shell = document.getElementById('app-shell');
    const aside = shell && shell.querySelector('aside');
    if (!aside) return;

    const btn = document.createElement('button');                      // Route sheet button (phone layout)
    btn.id = 'pp-route-toggle'; btn.type = 'button';
    btn.innerHTML = '<i class="fa-solid fa-route"></i> <span>Route</span>';
    document.body.appendChild(btn);
    const setOpen = (open) => {
      aside.classList.toggle('pp-open', open);
      btn.classList.toggle('pp-opened', open);
      btn.querySelector('span').textContent = open ? 'Close' : 'Route';
    };
    btn.addEventListener('click', () => setOpen(!aside.classList.contains('pp-open')));
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('button');
      if (b && window.PP_MOBILE && /show path/i.test(b.textContent)) setOpen(false);
    });
    setInterval(() => btn.classList.toggle('pp-hide', shell.classList.contains('hidden')), 400);

    const labels = document.getElementById('btn-labels');             // Quality button next to Labels
    if (labels && labels.parentNode) {
      const qb = document.createElement('button');
      qb.type = 'button'; qb.className = labels.className;
      const name = { lite: 'Lite', low: 'Medium', full: 'Full' };
      qb.innerHTML = '<i class="fa-solid fa-gauge-high me-1"></i> Quality: ' + name[quality];
      qb.title = 'Graphics quality: Lite is fastest. The page reloads when you change it.';
      qb.addEventListener('click', () => {
        const next = { lite: 'low', low: 'full', full: 'lite' }[quality];
        try { localStorage.setItem('pp_quality', next); } catch (e) { /* ignore */ }
        location.reload();
      });
      labels.parentNode.insertBefore(qb, labels.nextSibling);
    }

    if (q.get('stats') === '1') {                                      // performance counter for diagnosing slow devices
      const box = document.createElement('div');
      box.style.cssText = 'position:fixed;left:6px;top:70px;z-index:60;font:11px/1.35 monospace;background:rgba(0,0,0,.72);color:#86efac;padding:5px 7px;border-radius:6px;pointer-events:none;white-space:pre';
      document.body.appendChild(box);
      let frames = 0, last = performance.now();
      const tick = () => { frames++; requestAnimationFrame(tick); }; tick();
      setInterval(() => {
        const now = performance.now(), fps = Math.round(frames * 1000 / (now - last)); frames = 0; last = now;
        const r = (typeof renderer !== 'undefined' && renderer) ? renderer.info : null;
        box.textContent = 'quality ' + quality + '  fps ' + fps +
          (r ? '\ncalls ' + r.render.calls + '  tris ' + r.render.triangles + '\ngeo ' + r.memory.geometries + '  tex ' + r.memory.textures : '') +
          '\nscreen ' + innerWidth + 'x' + innerHeight + ' dpr ' + (window.devicePixelRatio || 1);
      }, 500);
    }

    if ('serviceWorker' in navigator && location.protocol === 'https:') {   // installable + offline (https only)
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
