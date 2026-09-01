import './styles/style.css';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  categories,
  findCategory,
  findProjection,
} from './data/projections.js';
import { renderCategorySelect } from './views/categorySelect.js';
import { renderProjectionSelect } from './views/projectionSelect.js';
import { renderPreview } from './views/projectionPreview.js';
import { renderCompare } from './views/compareView.js';

const app = document.getElementById('app');
const worldGeoJSON = feature(worldAtlas, worldAtlas.objects.countries);

function parseHash() {
  const parts = location.hash.replace(/^#/, '').split('/').filter(Boolean);
  if (parts[0] === 'compare') {
    return {
      view: 'compare',
      left: parts[1] || 'mercator',
      right: parts[2] || 'equal-earth',
    };
  }
  if (parts.length === 0) return { view: 'categories' };
  const category = findCategory(parts[0]);
  if (!category) return { view: 'categories' };
  if (parts[1]) {
    const found = findProjection(parts[1]);
    if (found) {
      return { view: 'preview', category: found.category, projection: found.projection };
    }
  }
  return { view: 'projections', category };
}

function setHash(path) {
  const next = path ? `#${path}` : '';
  const current = location.hash === '#' ? '' : location.hash;
  if (current === next) {
    render();
    return;
  }
  location.hash = path;
}

function cleanup() {
  const current = app.firstElementChild;
  current?._cleanup?.();
}

function render() {
  cleanup();
  const state = parseHash();
  if (state.view === 'preview') {
    document.title = `${state.projection.label} — 投影法の選び方`;
  } else if (state.view === 'projections') {
    document.title = `${state.category.label} — 投影法の選び方`;
  } else if (state.view === 'compare') {
    document.title = '図法を比べる — 投影法の選び方';
  } else {
    document.title = '投影法の選び方';
  }

  if (state.view === 'compare') {
    const leftOk = findProjection(state.left);
    const rightOk = findProjection(state.right);
    if (!leftOk || !rightOk) {
      setHash('');
      return;
    }
    renderCompare(app, state.left, state.right, worldGeoJSON, {
      onBack() {
        const found = findProjection(state.left);
        setHash(found ? found.category.id : '');
      },
      onChange(left, right) {
        setHash(`compare/${left}/${right}`);
      },
      onOpenDetail(categoryId, projectionId) {
        setHash(`${categoryId}/${projectionId}`);
      },
    });
    return;
  }

  if (state.view === 'preview') {
    renderPreview(app, state.projection, state.category, worldGeoJSON, {
      onBack() {
        setHash(state.category.id);
      },
      onCompare(left, right) {
        setHash(`compare/${left}/${right}`);
      },
    });
    return;
  }

  if (state.view === 'projections') {
    renderProjectionSelect(app, state.category, worldGeoJSON, {
      onSelect(projection) {
        setHash(`${state.category.id}/${projection.id}`);
      },
      onBack() {
        setHash('');
      },
      onCompare(left, right) {
        setHash(`compare/${left}/${right}`);
      },
    });
    return;
  }

  renderCategorySelect(app, categories, worldGeoJSON, {
    onSelect(category) {
      setHash(category.id);
    },
    onCompare(left, right) {
      setHash(`compare/${left}/${right}`);
    },
  });
}

function showError(message) {
  const wrap = document.createElement('div');
  wrap.className = 'view error-view';
  wrap.innerHTML = `<h1 class="view-title">地図を読み込めませんでした</h1><p class="view-subtitle">${message}</p>`;
  app.replaceChildren(wrap);
}

try {
  window.addEventListener('hashchange', render);
  render();
} catch (err) {
  showError('ページを再読み込みしてください。');
  console.error(err);
}
