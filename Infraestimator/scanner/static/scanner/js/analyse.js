/* scanner/static/scanner/js/analyse.js — scan console */
(function () {
  const cameraBox    = document.getElementById('cameraBox');
  const uploadBox    = document.getElementById('uploadBox');
  if (!cameraBox || !uploadBox) return;           // logged-out view: links only

  const fileInput    = document.getElementById('fileInput');
  const cameraModal  = document.getElementById('cameraModal');
  const closeCamera  = document.getElementById('closeCamera');
  const cameraFeed   = document.getElementById('cameraFeed');
  const captureBtn   = document.getElementById('captureBtn');
  const snapCanvas   = document.getElementById('snapCanvas');
  const loadingEl    = document.getElementById('loadingOverlay');
  const scanForm     = document.getElementById('scanForm');
  const materialHid  = document.getElementById('materialHidden');
  const imageB64     = document.getElementById('imageB64');
  const imageFileHid = document.getElementById('imageFileHidden');

  const ALLOWED  = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp'];
  const MAX_SIZE = 20 * 1024 * 1024;
  let mediaStream = null;
  let busy = false;

  const material = () =>
    (document.querySelector('input[name="mat"]:checked') || {}).value || 'general';

  // ── Loading overlay with staged log ───────────────────────────
  function startLoading() {
    busy = true;
    loadingEl.classList.add('open');
    const items = [...document.querySelectorAll('#loadLog li')];
    const timer = document.getElementById('loadTimer');
    const t0 = performance.now();
    let i = 0;
    const step = () => {
      if (i > 0) { items[i - 1].classList.remove('on'); items[i - 1].classList.add('done'); }
      if (i < items.length) { items[i].classList.add('on'); i++; }
    };
    step();
    setInterval(() => { if (i < items.length) step(); }, 1400);
    setInterval(() => {
      timer.textContent = ((performance.now() - t0) / 1000).toFixed(1).padStart(4, '0') + 's';
    }, 100);
  }

  function submit() {
    materialHid.value = material();
    startLoading();
    setTimeout(() => scanForm.submit(), 250);
  }

  // ── Camera flow ───────────────────────────────────────────────
  cameraBox.addEventListener('click', openCamera);

  function openCamera() {
    if (busy) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Camera not supported here — try uploading a photo instead.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(stream => {
        mediaStream = stream;
        cameraFeed.srcObject = stream;
        cameraModal.classList.add('open');
        document.body.style.overflow = 'hidden';
      })
      .catch(err => showToast('Camera access denied: ' + err.message));
  }

  function stopCamera() {
    if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null; }
    cameraFeed.srcObject = null;
    cameraModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeCamera.addEventListener('click', stopCamera);
  cameraModal.addEventListener('click', e => { if (e.target === cameraModal) stopCamera(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cameraModal.classList.contains('open')) stopCamera();
  });

  captureBtn.addEventListener('click', () => {
    const vw = cameraFeed.videoWidth, vh = cameraFeed.videoHeight;
    if (!vw || !vh) { showToast('Camera is still starting — try again in a moment.'); return; }
    snapCanvas.width = vw;
    snapCanvas.height = vh;
    snapCanvas.getContext('2d').drawImage(cameraFeed, 0, 0, vw, vh);
    imageB64.value = snapCanvas.toDataURL('image/jpeg', 0.92);
    imageB64.disabled = false;
    imageFileHid.disabled = true;               // send only the base64 image
    stopCamera();
    submit();
  });

  // ── Upload flow (click + drag & drop) ─────────────────────────
  uploadBox.addEventListener('click', () => { if (!busy) fileInput.click(); });
  fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

  ['dragenter', 'dragover'].forEach(ev => uploadBox.addEventListener(ev, e => {
    e.preventDefault(); uploadBox.classList.add('dragover');
  }));
  ['dragleave', 'drop'].forEach(ev => uploadBox.addEventListener(ev, e => {
    e.preventDefault(); uploadBox.classList.remove('dragover');
  }));
  uploadBox.addEventListener('drop', e => handleFile(e.dataTransfer.files[0]));

  function handleFile(file) {
    if (!file || busy) return;
    if (!ALLOWED.includes(file.type)) { showToast('Unsupported format. Use JPG, PNG, WEBP or BMP.'); return; }
    if (file.size > MAX_SIZE)         { showToast('File too large — maximum 20 MB.'); return; }

    const dt = new DataTransfer();
    dt.items.add(file);
    imageFileHid.files = dt.files;
    imageFileHid.disabled = false;
    imageB64.value = '';
    imageB64.disabled = true;                   // send only the file
    showToast(`✓ ${file.name} (${(file.size / 1048576).toFixed(1)} MB)`);
    submit();
  }

  // Reset state if the user comes back via the browser's back button
  window.addEventListener('pageshow', e => {
    if (e.persisted) { busy = false; loadingEl.classList.remove('open'); }
  });
})();
