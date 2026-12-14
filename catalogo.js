const links = document.querySelectorAll('[data-viewer]');

if (links.length && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-labelledby', 'viewer-title');
  viewer.innerHTML = `
    <div class="viewer-inner">
      <header class="viewer-bar">
        <h2 class="viewer-title" id="viewer-title"></h2>
        <button class="button button-quiet viewer-close" type="button" aria-label="Cerrar catálogo" autofocus>×</button>
      </header>
      <div class="viewer-stage">
        <img class="viewer-image" alt="" draggable="false">
        <p class="viewer-error" role="status" hidden>No se pudo cargar esta página.</p>
      </div>
      <div class="viewer-footer">
        <div class="viewer-pages">
          <button class="button button-quiet viewer-nav" type="button" data-direction="-1" aria-label="Página anterior">←</button>
          <span class="viewer-counter" role="status" aria-atomic="true"></span>
          <button class="button button-quiet viewer-nav" type="button" data-direction="1" aria-label="Página siguiente">→</button>
        </div>
        <p class="viewer-help">Usa ← y → para cambiar de página</p>
        <div class="button-row">
          <button class="button button-quiet viewer-zoom" type="button" aria-pressed="false">Ampliar</button>
          <a class="button button-primary viewer-catalog-link" hidden>Ver catálogo <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  `;

  document.body.append(viewer);

  const title = viewer.querySelector('.viewer-title');
  const stage = viewer.querySelector('.viewer-stage');
  const image = viewer.querySelector('.viewer-image');
  const counter = viewer.querySelector('.viewer-counter');
  const error = viewer.querySelector('.viewer-error');
  const zoomButton = viewer.querySelector('.viewer-zoom');
  const catalogLink = viewer.querySelector('.viewer-catalog-link');
  const pageButtons = viewer.querySelectorAll('[data-direction]');
  const help = viewer.querySelector('.viewer-help');
  const savedPages = new Map();
  let opener = null;
  let current = 0;
  let total = 1;
  let gesture = null;

  function setZoom(zoomed) {
    stage.classList.toggle('is-zoomed', zoomed);
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.textContent = zoomed ? 'Ajustar' : 'Ampliar';
    if (zoomed) {
      stage.style.setProperty('--zoom-width', `${Math.max(image.naturalWidth, stage.clientWidth * 1.5)}px`);
      stage.tabIndex = 0;
    } else {
      stage.removeAttribute('tabindex');
      stage.scrollTo(0, 0);
    }
  }

  function renderPage() {
    const { image: firstImage, pagePrefix } = opener.dataset;
    const src = pagePrefix ? `${pagePrefix}${current + 1}.webp` : firstImage;
    const url = new URL(src, document.baseURI).href;
    const alreadyLoaded = image.src === url && image.complete && image.naturalWidth > 0;

    setZoom(false);
    image.alt = `Catálogo de ${title.textContent}, página ${current + 1} de ${total}`;
    counter.textContent = `${current + 1} / ${total}`;
    counter.setAttribute('aria-label', `Página ${current + 1} de ${total}`);
    error.hidden = true;
    zoomButton.disabled = !alreadyLoaded;
    image.setAttribute('aria-busy', String(!alreadyLoaded));

    if (!alreadyLoaded) {
      image.removeAttribute('src');
      image.src = src;
    }
  }

  function openViewer(link) {
    const { title: label, image: firstImage, pageCount, catalogUrl } = link.dataset;
    opener = link;
    current = savedPages.get(firstImage) ?? 0;
    total = Number(pageCount || 1);
    title.textContent = label;
    catalogLink.hidden = !catalogUrl;
    if (catalogUrl) catalogLink.href = catalogUrl;
    pageButtons.forEach((button) => { button.hidden = total === 1; });
    help.hidden = total === 1;
    renderPage();
    viewer.showModal();
  }

  function movePage(direction) {
    if (total === 1) return;
    current = (current + direction + total) % total;
    savedPages.set(opener.dataset.image, current);
    renderPage();
  }

  links.forEach((link) => link.addEventListener('click', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    openViewer(link);
  }));

  document.querySelectorAll('[data-alt-preview]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      openViewer(link.closest('.platform-card').querySelector('[data-viewer]'));
    });
  });

  pageButtons.forEach((button) => button.addEventListener('click', () => {
    movePage(Number(button.dataset.direction));
  }));

  image.addEventListener('load', () => {
    image.setAttribute('aria-busy', 'false');
    zoomButton.disabled = false;
  });

  image.addEventListener('error', () => {
    image.setAttribute('aria-busy', 'false');
    zoomButton.disabled = true;
    error.hidden = false;
  });

  zoomButton.addEventListener('click', () => setZoom(!stage.classList.contains('is-zoomed')));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    gesture = null;
    opener?.focus();
  });

  viewer.addEventListener('keydown', (event) => {
    if (total === 1 || stage.classList.contains('is-zoomed')) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

    event.preventDefault();
    const direction = { ArrowLeft: -1, ArrowRight: 1, Home: -current, End: total - current - 1 };
    if (direction[event.key]) movePage(direction[event.key]);
  });

  stage.addEventListener('pointerdown', (event) => {
    if (total === 1 || !event.isPrimary || event.button !== 0 || stage.classList.contains('is-zoomed')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });

  stage.addEventListener('pointerup', (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) movePage(dx < 0 ? 1 : -1);
  });

  stage.addEventListener('lostpointercapture', () => { gesture = null; });
}

const audio = document.querySelector('#site-audio');
const audioButton = document.querySelector('[data-audio-toggle]');
const audioStatus = document.querySelector('.audio-status');
const equalizer = document.querySelector('[data-equalizer]');
let audioGraph;

function prepareEqualizer() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (audioGraph || !equalizer || !AudioContext || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = equalizer.getContext('2d');
  if (!canvas) return;

  const context = new AudioContext();
  const analyzer = context.createAnalyser();
  analyzer.fftSize = 64;
  const source = context.createMediaElementSource(audio);
  source.connect(analyzer).connect(context.destination);
  audioGraph = { context, canvas, analyzer, bins: new Uint8Array(analyzer.frequencyBinCount), frame: 0 };
}

function drawEqualizer() {
  const { canvas, analyzer, bins } = audioGraph;
  analyzer.getByteFrequencyData(bins);
  canvas.clearRect(0, 0, equalizer.width, equalizer.height);
  canvas.fillStyle = '#88e8a3';
  for (let bar = 0; bar < 16; bar += 1) {
    const height = Math.max(2, (bins[bar] / 255) * equalizer.height);
    canvas.fillRect(bar * 7, (equalizer.height - height) / 2, 4, height);
  }
  audioGraph.frame = requestAnimationFrame(drawEqualizer);
}

function syncAudio() {
  const playing = !audio.paused && !audio.ended && !audio.error;
  audioButton.setAttribute('aria-pressed', String(playing));

  if (!audioGraph) return;
  equalizer.hidden = !playing;
  cancelAnimationFrame(audioGraph.frame);
  if (playing) drawEqualizer();
}

if (audio && audioButton) {
  audioButton.hidden = false;
  audio.volume = 0.42;

  audioButton.addEventListener('click', async () => {
    if (audioButton.hasAttribute('aria-busy')) {
      audio.pause();
      if (audio.hasAttribute('data-stream')) audio.load();
      return;
    }

    audioStatus.textContent = '';
    if (!audio.paused) {
      audio.pause();
      if (audio.hasAttribute('data-stream')) audio.load();
      return;
    }

    audioButton.setAttribute('aria-busy', 'true');
    try {
      prepareEqualizer();
      if (audioGraph) await audioGraph.context.resume();
      await audio.play();
    } catch (error) {
      if (error.name !== 'AbortError') audioStatus.textContent = 'El audio no está disponible en este momento.';
    } finally {
      audioButton.removeAttribute('aria-busy');
      syncAudio();
    }
  });

  ['playing', 'pause', 'ended'].forEach((event) => audio.addEventListener(event, syncAudio));
  audio.addEventListener('error', () => {
    syncAudio();
    audioStatus.textContent = 'El audio no está disponible en este momento.';
  });
}

const extras = document.querySelector('[data-catalog-tools]');

if (extras) {
  const status = extras.querySelector('.tool-status');
  const achievement = extras.querySelector('[data-achievement]');
  const welcome = extras.querySelector('[data-welcome]');

  extras.hidden = false;
  if (achievement) {
    const isXbox = achievement.dataset.achievement === 'xbox';
    const names = isXbox ? ['Collector Pro', 'Pitch Master', 'Neon Seller'] : ['Blue Pulse', 'DualSense Pitch', 'Console Closer'];
    const key = `${achievement.dataset.achievement}_gamerscore_demo`;
    const scoreLabel = extras.querySelector('[data-score]');
    let score = 0;

    try {
      const stored = Number(localStorage.getItem(key));
      if (Number.isFinite(stored) && stored >= 0) score = stored;
    } catch {
      // The score can still be used during this visit when storage is unavailable.
    }

    scoreLabel.textContent = `Gamerscore · ${score} G`;
    achievement.addEventListener('click', () => {
      const index = Math.floor(Math.random() * names.length);
      const points = 10 + index * 5;
      score += points;

      try {
        localStorage.setItem(key, String(score));
      } catch {
        // Retain the score in memory if the browser prevents writing to storage.
      }

      scoreLabel.textContent = `Gamerscore · ${score} G`;
      status.textContent = `Logro desbloqueado: ${names[index]} (+${points} G).`;
    });
  } else if (welcome) {
    welcome.hidden = typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal;
    const dialog = document.querySelector('#welcome');
    welcome.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('close', () => welcome.focus());

    extras.querySelector('[data-secret]').addEventListener('click', () => {
      status.textContent = '¡Encontraste el secreto! Gracias por ser parte de esta aventura Nintendo.';
    });
  }
}

const livePage = new URL(window.location.href);

if (livePage.searchParams.get('en-vivo') === '1') {
  const revisionUrl = new URL('revision.json', document.baseURI);
  let publishedRevision = livePage.searchParams.get('version');

  async function checkForPublish() {
    if (document.visibilityState === 'visible') {
      try {
        revisionUrl.searchParams.set('check', String(Date.now()));
        const response = await fetch(revisionUrl, { cache: 'no-store' });
        if (response.ok) {
          const { revision } = await response.json();
          if (typeof revision === 'string' && /^[a-f0-9]{40}$/.test(revision)) {
            if (publishedRevision && publishedRevision !== revision) {
              livePage.searchParams.set('version', revision);
              window.location.replace(livePage);
              return;
            }
            publishedRevision = revision;
          }
        }
      } catch {
        // Retry on the next check if Pages or the network is temporarily unavailable.
      }
    }
    window.setTimeout(checkForPublish, 15000);
  }

  checkForPublish();
}
