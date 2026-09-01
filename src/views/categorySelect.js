import { renderMap } from '../rendering/mapRenderer.js';
import { representativeOf } from '../data/projections.js';
import { createPropertyBadges } from '../ui/controls.js';

export function renderCategorySelect(container, categories, worldGeoJSON, { onSelect, onCompare }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'view category-view fade-in';

  const title = document.createElement('h1');
  title.className = 'view-title';
  title.textContent = 'どんな地図を探していますか？';
  wrapper.appendChild(title);

  const lead = document.createElement('p');
  lead.className = 'view-subtitle';
  lead.textContent = '角度・面積・距離を、同時に正しくすることはできません。いちばん大事にしたい性質から選んでください。';
  wrapper.appendChild(lead);

  const grid = document.createElement('div');
  grid.className = 'card-grid category-grid';
  wrapper.appendChild(grid);

  categories.forEach((cat, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.style.animationDelay = `${index * 40}ms`;

    const canvas = document.createElement('canvas');
    canvas.className = 'card-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    card.appendChild(canvas);

    const label = document.createElement('div');
    label.className = 'card-label';
    label.textContent = cat.label;
    card.appendChild(label);

    const subtitle = document.createElement('div');
    subtitle.className = 'card-subtitle';
    subtitle.textContent = cat.subtitle;
    card.appendChild(subtitle);

    const desc = document.createElement('div');
    desc.className = 'card-description';
    desc.textContent = cat.description;
    card.appendChild(desc);

    card.appendChild(createPropertyBadges(cat.properties));

    if (cat.examples) {
      const ul = document.createElement('ul');
      ul.className = 'card-examples';
      cat.examples.forEach((ex) => {
        const li = document.createElement('li');
        li.textContent = ex;
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }

    grid.appendChild(card);

    const rep = representativeOf(cat);
    requestAnimationFrame(() => {
      const rect = canvas.getBoundingClientRect();
      const size = Math.max(160, Math.round(rect.width || 200));
      renderMap(canvas, rep, worldGeoJSON, {
        width: size,
        height: Math.round(size * 0.72),
        graticule: true,
      });
    });

    card.addEventListener('click', () => onSelect(cat));
  });

  const compareLink = document.createElement('button');
  compareLink.type = 'button';
  compareLink.className = 'text-action';
  compareLink.textContent = 'メルカトルとイコールアースを比べる';
  compareLink.addEventListener('click', () => onCompare('mercator', 'equal-earth'));
  wrapper.appendChild(compareLink);

  container.replaceChildren(wrapper);
}
