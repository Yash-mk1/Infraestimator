/* scanner/static/scanner/js/main.js — shared utilities */

let _toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 3800);
}

(function () {
  // ── Mobile nav ────────────────────────────────────────────────
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  if (nav && toggle) {
    const set = open => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => set(!nav.classList.contains('open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) set(false); });
  }

  // ── Animated background (light pulses, dust, cursor spotlight) ──
  const fx = document.getElementById('fx');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fx && !calm) {
    const mk = (cls, css) => {
      const el = document.createElement('div');
      el.className = cls;
      el.style.cssText = css;
      fx.insertBefore(el, fx.lastElementChild);       // keep the vignette on top
    };
    // Pulses run exactly along the 48px grid lines
    [2, 5, 9, 12, 16, 21].forEach((row, i) =>
      mk('fx-pulse-h', `top:${row * 48}px;animation-duration:${7 + (i % 3) * 2}s;animation-delay:${-i * 2.3}s`));
    [6, 13, 20, 27].forEach((col, i) =>
      mk('fx-pulse-v', `left:${col * 48}px;animation-duration:${8 + (i % 2) * 3}s;animation-delay:${-i * 3.1}s`));

    // Dust: fewer particles on small screens
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const count = window.innerWidth < 640 ? 14 : 30;
    for (let i = 0; i < count; i++) {
      const size = rnd() < 0.8 ? 2 : 3;
      const color = rnd() < 0.75 ? 'rgba(255,138,76,.85)' : 'rgba(63,208,224,.8)';
      mk('fx-dot', `left:${(rnd() * 100).toFixed(1)}%;top:${(15 + rnd() * 85).toFixed(1)}%;` +
        `width:${size}px;height:${size}px;--dc:${color};` +
        `animation-duration:${(9 + rnd() * 10).toFixed(1)}s;animation-delay:${(-rnd() * 18).toFixed(1)}s`);
    }

    // Cursor spotlight (mouse only — no effect on touch screens)
    let frame = 0, x = 0, y = 0;
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!frame) frame = requestAnimationFrame(() => {
        fx.style.setProperty('--mx', x + 'px');
        fx.style.setProperty('--my', y + 'px');
        fx.classList.add('has-pointer');
        frame = 0;
      });
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => fx.classList.remove('has-pointer'));
  }

  // ── Reveal on scroll ──────────────────────────────────────────
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  } else {
    els.forEach(el => el.classList.add('in'));
  }
})();
