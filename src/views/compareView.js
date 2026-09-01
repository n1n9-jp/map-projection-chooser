import { renderInteractiveMap } from '../rendering/mapRenderer.js';
import {
  allProjections,
  findProjection,
} from '../data/projections.js';
import {
  createBackButton,
  createPropertyBadges,
  createToggle,
} from '../ui/controls.js';

function pane(label, projection, category, onChangeId, onOpenDetail) {
  const col = document.createElement('div');
  col.className = 'compare-pane';

  const select = document.createElement('select');
  select.className = 'compare-select';
  select.setAttribute('aria-label', label);
  allProjections().forEach(({ projection: p, category: c }) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.label}（${c.label}）`;
    if (p.id === projection.id) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => onChangeId(select.value));
  col.appendChild(select);

  const canvas = document.createElement('canvas');
  canvas.className = 'compare-canvas';
  canvas.setAttribute('aria-label', `${projection.label}の地図`);
  col.appendChild(canvas);

  const meta = document.createElement('div');
  meta.className = 'compare-meta';
  const name = document.createElement('h2');
  name.className = 'compare-title';
  name.textContent = projection.label;
  meta.appendChild(name);
  const sub = document.createElement('p');
  sub.className = 'compare-subtitle';
  sub.textContent = `${projection.subtitle} · ${category.label}`;
  meta.appendChild(sub);
  meta.appendChild(createPropertyBadges(projection.properties, projection.scale));
  col.appendChild(meta);

  const detailBtn = document.createElement('button');
  detailBtn.type = 'button';
  detailBtn.className = 'action-button action-secondary';
  detailBtn.textContent = '詳細を見る';
  detailBtn.addEventListener('click', () => {
    onOpenDetail(category.id, projection.id);
  });
  col.appendChild(detailBtn);

  return { col, canvas, projection, category };
}

export function renderCompare(container, leftId, rightId, worldGeoJSON, { onBack, onChange, onOpenDetail }) {
  const leftFound = findProjection(leftId);
  const rightFound = findProjection(rightId);
  if (!leftFound || !rightFound) {
    onBack();
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'view compare-view fade-in';
  wrapper.appendChild(createBackButton('戻る', onBack));

  const heading = document.createElement('h1');
  heading.className = 'view-title compare-heading';
  heading.textContent = '図法を比べる';
  wrapper.appendChild(heading);

  const lead = document.createElement('p');
  lead.className = 'view-subtitle';
  lead.textContent = 'グリーンランドやアフリカの大きさ、指示楕円の形の違いを見てください。';
  wrapper.appendChild(lead);

  const toggles = document.createElement('div');
  toggles.className = 'map-toggles compare-toggles';
  wrapper.appendChild(toggles);

  const grid = document.createElement('div');
  grid.className = 'compare-grid';

  const maps = [];

  function mountPane(found, which) {
    const built = pane(
      which === 'left' ? '左の図法' : '右の図法',
      found.projection,
      found.category,
      (id) => {
        const nextLeft = which === 'left' ? id : leftId;
        const nextRight = which === 'right' ? id : rightId;
        onChange(nextLeft, nextRight);
      },
      onOpenDetail,
    );
    grid.appendChild(built.col);
    return built;
  }

  const leftPane = mountPane(leftFound, 'left');
  const rightPane = mountPane(rightFound, 'right');
  wrapper.appendChild(grid);
  container.replaceChildren(wrapper);

  let showTissot = true;
  let showGraticule = true;

  function attach(paneObj, spec) {
    const rect = paneObj.canvas.parentElement.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width));
    const height = Math.max(200, Math.round(width * 0.62));
    const map = renderInteractiveMap(paneObj.canvas, spec, worldGeoJSON, {
      width,
      height,
      tissot: showTissot,
      graticule: showGraticule,
    });
    maps.push(map);
  }

  requestAnimationFrame(() => {
    attach(leftPane, leftFound.projection);
    attach(rightPane, rightFound.projection);
  });

  toggles.append(
    createToggle('compare-tissot', '指示楕円', true, (on) => {
      showTissot = on;
      maps.forEach((m) => m.setTissot(on));
    }),
    createToggle('compare-graticule', '経緯線', true, (on) => {
      showGraticule = on;
      maps.forEach((m) => m.setGraticule(on));
    }),
  );

  const onKeydown = (e) => {
    if (e.key === 'Escape') onBack();
  };
  document.addEventListener('keydown', onKeydown);

  wrapper._cleanup = () => {
    document.removeEventListener('keydown', onKeydown);
    maps.forEach((m) => m.destroy());
  };
}
