import { renderAnimatedMap } from '../rendering/mapRenderer.js';

export function renderPreview(container, projection, worldGeoJSON, onClose) {
  const overlay = document.createElement('div');
  overlay.className = 'preview-overlay';

  const content = document.createElement('div');
  content.className = 'preview-content';

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'preview-close';
  closeBtn.innerHTML = '✕';
  closeBtn.addEventListener('click', close);
  content.appendChild(closeBtn);

  // Projection name
  const title = document.createElement('h2');
  title.className = 'preview-title';
  title.textContent = projection.label;
  content.appendChild(title);

  const subtitle = document.createElement('p');
  subtitle.className = 'preview-subtitle';
  subtitle.textContent = projection.subtitle;
  content.appendChild(subtitle);

  // Large canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'preview-canvas';
  content.appendChild(canvas);

  overlay.appendChild(content);
  container.appendChild(overlay);

  // Start animated map
  let stopAnimation = null;
  requestAnimationFrame(() => {
    const size = Math.min(window.innerWidth * 0.7, window.innerHeight * 0.6, 700);
    stopAnimation = renderAnimatedMap(canvas, projection.factory, worldGeoJSON, {
      width: size,
      height: size,
    });
  });

  // Animate in
  requestAnimationFrame(() => {
    overlay.classList.add('preview-visible');
  });

  // Click backdrop to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // Escape to close
  const onKeydown = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKeydown);

  function close() {
    if (stopAnimation) stopAnimation();
    document.removeEventListener('keydown', onKeydown);
    overlay.classList.remove('preview-visible');
    overlay.addEventListener('transitionend', () => {
      overlay.remove();
    }, { once: true });
    onClose();
  }
}
