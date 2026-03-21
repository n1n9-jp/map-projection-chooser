import { renderMap } from '../rendering/mapRenderer.js';

export function renderCategorySelect(container, categories, worldGeoJSON, onSelect) {
  const wrapper = document.createElement('div');
  wrapper.className = 'view category-view fade-in';

  const title = document.createElement('h1');
  title.className = 'view-title';
  title.textContent = 'どんな地図を探していますか？';
  wrapper.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'card-grid category-grid';
  wrapper.appendChild(grid);

  // Representative projection for each category thumbnail
  const representatives = {
    conformal: categories[0].projections[0],
    'equal-area': categories[1].projections[0],
    equidistant: categories[2].projections[0],
  };

  categories.forEach((cat, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${index * 0.1}s`;

    const canvas = document.createElement('canvas');
    canvas.className = 'card-canvas';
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

    if (cat.examples) {
      const hoverDesc = document.createElement('div');
      hoverDesc.className = 'card-hover-description';
      const ul = document.createElement('ul');
      ul.className = 'card-examples';
      cat.examples.forEach((ex) => {
        const li = document.createElement('li');
        li.textContent = ex;
        ul.appendChild(li);
      });
      hoverDesc.appendChild(ul);
      card.appendChild(hoverDesc);
    }

    grid.appendChild(card);

    // Render thumbnail
    const rep = representatives[cat.id];
    requestAnimationFrame(() => {
      renderMap(canvas, rep.factory, worldGeoJSON, { width: 200, height: 200 });
    });

    card.addEventListener('click', () => onSelect(cat));
  });

  container.innerHTML = '';
  container.appendChild(wrapper);
}
