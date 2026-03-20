import './styles/style.css';
import { feature } from 'topojson-client';
import { categories } from './data/projections.js';
import { renderCategorySelect } from './views/categorySelect.js';
import { renderProjectionSelect } from './views/projectionSelect.js';
import { renderPreview } from './views/projectionPreview.js';

const app = document.getElementById('app');

async function init() {
  // Load world data
  const res = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
  const worldData = await res.json();
  const worldGeoJSON = feature(worldData, worldData.objects.countries);

  showCategorySelect(worldGeoJSON);
}

function showCategorySelect(worldGeoJSON) {
  renderCategorySelect(app, categories, worldGeoJSON, (category) => {
    showProjectionSelect(worldGeoJSON, category);
  });
}

function showProjectionSelect(worldGeoJSON, category) {
  renderProjectionSelect(
    app,
    category,
    worldGeoJSON,
    (projection) => {
      renderPreview(app, projection, worldGeoJSON, () => {
        // Preview closed — no action needed
      });
    },
    () => {
      // Back pressed
      showCategorySelect(worldGeoJSON);
    }
  );
}

init();
