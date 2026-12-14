/* scanner/static/scanner/js/result.js — report viewer */
(function () {
  const caption = document.getElementById('viewerCaption');

  // Image tab switcher
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', t === tab);
      });
      document.querySelectorAll('.img-panel').forEach(p =>
        p.classList.toggle('active', p.id === 'panel-' + tab.dataset.target)
      );
      if (caption) caption.textContent = tab.dataset.caption || '';
    });
  });

  // Animate sub-score bars and the gauge on load
  const fills = document.querySelectorAll('.sub-fill');
  const gauge = document.querySelector('.score-panel .g-fill');
  const target = gauge && gauge.getAttribute('stroke-dasharray');
  if (gauge) gauge.setAttribute('stroke-dasharray', '0 100');

  requestAnimationFrame(() => requestAnimationFrame(() => {
    fills.forEach(el => el.style.setProperty('--w', el.dataset.w));
    if (gauge) gauge.setAttribute('stroke-dasharray', target);
  }));
})();
