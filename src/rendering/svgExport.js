import { geoPath, geoGraticule } from 'd3-geo';
import { configureProjection } from './mapRenderer.js';

const SPHERE = { type: 'Sphere' };
const GRATICULE = geoGraticule()();

const ARTBOARD = { width: 1200, height: 800 };
const COLORS = {
  ocean: '#f7f5f0',
  land: '#111111',
  border: '#ffffff',
  graticule: '#9a958c',
  outline: '#111111',
};

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function layerId(name, fallback) {
  const raw = String(name || fallback)
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const id = raw || fallback;
  return /^[A-Za-z_]/.test(id) ? id : `c-${id}`;
}

function viewBoxFor(path, spec, width, height) {
  if (spec.extent) return { x: 0, y: 0, w: width, h: height };
  const bounds = path.bounds(SPHERE);
  const values = bounds.flat();
  if (!values.every(Number.isFinite)) return { x: 0, y: 0, w: width, h: height };
  const [[x0, y0], [x1, y1]] = bounds;
  const boxW = x1 - x0;
  const boxH = y1 - y0;
  if (boxW < 8 || boxH < 8 || boxW > width * 2 || boxH > height * 2) {
    return { x: 0, y: 0, w: width, h: height };
  }
  const pad = Math.max(boxW, boxH) * 0.012;
  return { x: x0 - pad, y: y0 - pad, w: boxW + pad * 2, h: boxH + pad * 2 };
}

export function buildDesignSvg(spec, geoJSON, rotate) {
  const { width, height } = ARTBOARD;
  const projection = configureProjection(spec.factory, spec, width, height, rotate);
  const path = geoPath(projection).digits(2);
  const box = viewBoxFor(path, spec, width, height);
  const sphereD = path(SPHERE);
  const graticuleD = path(GRATICULE);
  const bordersD = path(geoJSON);

  const countries = (geoJSON.features ?? [])
    .map((feature) => {
      const d = path(feature);
      if (!d) return null;
      const name = feature.properties?.name || `country-${feature.id}`;
      return { id: layerId(name, `country-${feature.id}`), name, d };
    })
    .filter(Boolean);

  const rotateText = (rotate ?? spec.rotate ?? [0, 0])
    .map((n) => Number(n).toFixed(1))
    .join(', ');

  const landPaths = countries
    .map((c) => `    <path id="${escapeAttr(c.id)}" data-name="${escapeAttr(c.name)}" d="${c.d}"/>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x.toFixed(2)} ${box.y.toFixed(2)} ${box.w.toFixed(2)} ${box.h.toFixed(2)}">
  <!-- ${escapeAttr(spec.label)} · ${escapeAttr(spec.subtitle)} · rotate [${rotateText}] -->
  <defs>
    <clipPath id="sphere-clip">
      <path d="${sphereD}"/>
    </clipPath>
  </defs>
  <g id="ocean" fill="${COLORS.ocean}">
    <path d="${sphereD}"/>
  </g>
  <g id="land" fill="${COLORS.land}" clip-path="url(#sphere-clip)">
${landPaths}
  </g>
  <g id="borders" fill="none" stroke="${COLORS.border}" stroke-width="0.6" clip-path="url(#sphere-clip)">
    <path d="${bordersD}"/>
  </g>
  <g id="graticule" fill="none" stroke="${COLORS.graticule}" stroke-width="0.4" clip-path="url(#sphere-clip)">
    <path d="${graticuleD}"/>
  </g>
  <g id="outline" fill="none" stroke="${COLORS.outline}" stroke-width="1.2">
    <path d="${sphereD}"/>
  </g>
</svg>
`;
}

export function downloadDesignSvg(spec, geoJSON, rotate) {
  const svg = buildDesignSvg(spec, geoJSON, rotate);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${spec.id}.svg`;
  link.click();
  URL.revokeObjectURL(url);
}
