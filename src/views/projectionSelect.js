import { renderMap } from '../rendering/mapRenderer.js';

export function renderProjectionSelect(container, category, worldGeoJSON, onSelect, onBack) {
  const wrapper = document.createElement('div');
  wrapper.className = 'view projection-view fade-in';

  // Back button
  const backBtn = document.createElement('button');
  backBtn.className = 'back-button';
  backBtn.innerHTML = '← 戻る';
  backBtn.addEventListener('click', onBack);
  wrapper.appendChild(backBtn);

  // Category heading
  const heading = document.createElement('h1');
  heading.className = 'view-title';
  heading.innerHTML = `<span class="heading-label">${category.label}</span> <span class="heading-subtitle">${category.subtitle}</span>`;
  wrapper.appendChild(heading);

  const subheading = document.createElement('p');
  subheading.className = 'view-subtitle';
  subheading.textContent = '投影法を選択してください';
  wrapper.appendChild(subheading);

  // Card grid
  const grid = document.createElement('div');
  grid.className = 'card-grid projection-grid';
  wrapper.appendChild(grid);

  category.projections.forEach((proj, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${index * 0.08}s`;

    const canvas = document.createElement('canvas');
    canvas.className = 'card-canvas';
    card.appendChild(canvas);

    const label = document.createElement('div');
    label.className = 'card-label card-label-small';
    label.textContent = proj.label;
    card.appendChild(label);

    const subtitle = document.createElement('div');
    subtitle.className = 'card-subtitle';
    subtitle.textContent = proj.subtitle;
    card.appendChild(subtitle);

    if (proj.description) {
      const desc = document.createElement('div');
      desc.className = 'card-hover-description';
      desc.textContent = proj.description;
      card.appendChild(desc);
    }

    grid.appendChild(card);

    // Render thumbnail
    requestAnimationFrame(() => {
      renderMap(canvas, proj.factory, worldGeoJSON, {
        width: 200,
        height: 200,
        graticule: true,
        graticuleColor: 'rgba(255,255,255,0.12)',
      });
    });

    card.addEventListener('click', () => onSelect(proj));
  });

  container.innerHTML = '';
  container.appendChild(wrapper);

  // Keyboard: Escape to go back
  const onKeydown = (e) => {
    if (e.key === 'Escape') {
      document.removeEventListener('keydown', onKeydown);
      onBack();
    }
  };
  document.addEventListener('keydown', onKeydown);

  // Store cleanup ref
  wrapper._cleanup = () => document.removeEventListener('keydown', onKeydown);
}
