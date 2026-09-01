import { renderMap } from '../rendering/mapRenderer.js';
import { createBackButton, createPropertyBadges } from '../ui/controls.js';

export function renderProjectionSelect(container, category, worldGeoJSON, { onSelect, onBack, onCompare }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'view projection-view fade-in';

  wrapper.appendChild(createBackButton('用途を選ぶ', onBack));

  const heading = document.createElement('h1');
  heading.className = 'view-title';
  heading.innerHTML = `<span class="heading-label">${category.label}</span> <span class="heading-subtitle">${category.subtitle}</span>`;
  wrapper.appendChild(heading);

  const subheading = document.createElement('p');
  subheading.className = 'view-subtitle';
  subheading.textContent = category.description;
  wrapper.appendChild(subheading);

  const grid = document.createElement('div');
  grid.className = 'card-grid projection-grid';
  wrapper.appendChild(grid);

  category.projections.forEach((proj, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.style.animationDelay = `${index * 40}ms`;

    const canvas = document.createElement('canvas');
    canvas.className = 'card-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    card.appendChild(canvas);

    const label = document.createElement('div');
    label.className = 'card-label card-label-small';
    label.textContent = proj.label;
    card.appendChild(label);

    const subtitle = document.createElement('div');
    subtitle.className = 'card-subtitle';
    subtitle.textContent = proj.subtitle;
    card.appendChild(subtitle);

    card.appendChild(createPropertyBadges(proj.properties, proj.scale));

    if (proj.description) {
      const desc = document.createElement('p');
      desc.className = 'card-description';
      desc.textContent = proj.description;
      card.appendChild(desc);
    }

    grid.appendChild(card);

    requestAnimationFrame(() => {
      const rect = canvas.getBoundingClientRect();
      const size = Math.max(160, Math.round(rect.width || 200));
      renderMap(canvas, proj, worldGeoJSON, {
        width: size,
        height: Math.round(size * 0.72),
        graticule: true,
      });
    });

    card.addEventListener('click', () => onSelect(proj));
  });

  if (category.projections.length >= 2) {
    const compareLink = document.createElement('button');
    compareLink.type = 'button';
    compareLink.className = 'text-action';
    compareLink.textContent = 'この分類の図法を並べて比べる';
    compareLink.addEventListener('click', () => {
      onCompare(category.projections[0].id, category.projections[1].id);
    });
    wrapper.appendChild(compareLink);
  }

  container.replaceChildren(wrapper);

  const onKeydown = (e) => {
    if (e.key === 'Escape') onBack();
  };
  document.addEventListener('keydown', onKeydown);
  wrapper._cleanup = () => document.removeEventListener('keydown', onKeydown);
}
