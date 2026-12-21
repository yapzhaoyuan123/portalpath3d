// mobile.js - detects phones/tablets, sets the quality level, and adds the "Route" button for the mobile layout.
//   ?low=1 in the address forces low quality, ?low=0 forces high quality (handy for testing).
(function () {
  const q = new URLSearchParams(location.search);
  const coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const isMobileNow = () => window.innerWidth <= 820 || (coarse && window.innerWidth <= 1100);
  window.PP_MOBILE = isMobileNow();
  let low = window.PP_MOBILE;                                // phones always get the light version
  if (q.get('low') === '1') low = true;
  if (q.get('low') === '0') low = false;
  window.PP_LOWQ = low;
  const apply = () => { window.PP_MOBILE = isMobileNow(); document.documentElement.classList.toggle('pp-mobile', window.PP_MOBILE); };
  apply();
  window.addEventListener('resize', apply);                 // phone layout follows the window width
  window.addEventListener('orientationchange', apply);

  function init() {
    const shell = document.getElementById('app-shell');
    const aside = shell && shell.querySelector('aside');
    if (!aside) return;
    const btn = document.createElement('button');
    btn.id = 'pp-route-toggle'; btn.type = 'button';
    btn.innerHTML = '<i class="fa-solid fa-route"></i> <span>Route</span>';
    document.body.appendChild(btn);
    const setOpen = (open) => {
      aside.classList.toggle('pp-open', open);
      btn.classList.toggle('pp-opened', open);
      btn.querySelector('span').textContent = open ? 'Close' : 'Route';
    };
    btn.addEventListener('click', () => setOpen(!aside.classList.contains('pp-open')));
    document.addEventListener('click', (e) => {            // hide the sheet after pressing Show Path, so the 3D view is visible
      const b = e.target.closest && e.target.closest('button');
      if (b && window.PP_MOBILE && /show path/i.test(b.textContent)) setOpen(false);
    });
    setInterval(() => btn.classList.toggle('pp-hide', shell.classList.contains('hidden')), 400);   // hide on the login screen
  }
  // Offline / installable support. Only on https (e.g. GitHub Pages), so local development never shows stale cached files.
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();