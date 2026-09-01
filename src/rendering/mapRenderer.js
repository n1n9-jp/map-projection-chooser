import { geoPath, geoGraticule } from 'd3-geo';
import { createTissot } from '../data/tissot.js';

const SPHERE = { type: 'Sphere' };
const GRATICULE = geoGraticule()();
const TISSOT = createTissot();

function extentFeature(extent) {
  const [west, south, east, north] = extent;
  const coordinates = [];
  const steps = 4;
  for (let i = 0; i <= steps; i += 1) {
    const lon = west + ((east - west) * i) / steps;
    const lat = south + ((north - south) * i) / steps;
    coordinates.push([lon, south], [lon, north], [west, lat], [east, lat]);
  }
  coordinates.push([(west + east) / 2, (south + north) / 2]);
  return { type: 'MultiPoint', coordinates };
}

export function initialRotate(spec) {
  if (spec.rotate) return [...spec.rotate];
  const probe = spec.factory();
  return [...probe.rotate()];
}

export function configureProjection(factory, spec, width, height, rotateOverride) {
  const projection = factory();
  if (spec.parallels) projection.parallels(spec.parallels);
  if (spec.clipAngle) projection.clipAngle(spec.clipAngle);

  const rotate = rotateOverride ?? spec.rotate;
  if (rotate) projection.rotate(rotate);

  const fitFeature = spec.extent ? extentFeature(spec.extent) : SPHERE;
  projection.fitSize([width, height], fitFeature);
  return projection;
}

export function renderMap(canvas, spec, geoJSON, options = {}) {
  const {
    width = 200,
    height = 200,
    oceanColor = '#0a1628',
    landColor = '#2d5a3d',
    borderColor = 'rgba(255,255,255,0.15)',
    graticuleColor = 'rgba(255,255,255,0.12)',
    tissotColor = 'rgba(232, 196, 120, 0.85)',
    tissotFill = 'rgba(232, 196, 120, 0.12)',
    graticule = false,
    tissot = false,
    borderWidth = 0.5,
    rotate,
  } = options;

  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';

  const ctx = canvas.getContext('2d');
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

  const projection = configureProjection(spec.factory, spec, width, height, rotate);
  drawMap(ctx, projection, geoJSON, {
    width,
    height,
    oceanColor,
    landColor,
    borderColor,
    graticuleColor,
    tissotColor,
    tissotFill,
    graticule,
    tissot,
    borderWidth,
  });
}

function drawMap(ctx, projection, geoJSON, style) {
  const {
    width,
    height,
    oceanColor,
    landColor,
    borderColor,
    graticuleColor,
    tissotColor,
    tissotFill,
    graticule,
    tissot,
    borderWidth,
  } = style;

  const path = geoPath(projection, ctx);
  ctx.clearRect(0, 0, width, height);

  ctx.beginPath();
  path(SPHERE);
  ctx.fillStyle = oceanColor;
  ctx.fill();

  ctx.beginPath();
  path(geoJSON);
  ctx.fillStyle = landColor;
  ctx.fill();

  ctx.beginPath();
  path(geoJSON);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  ctx.stroke();

  if (graticule) {
    ctx.beginPath();
    path(GRATICULE);
    ctx.strokeStyle = graticuleColor;
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }

  if (tissot) {
    ctx.beginPath();
    path(TISSOT);
    ctx.fillStyle = tissotFill;
    ctx.fill();
    ctx.beginPath();
    path(TISSOT);
    ctx.strokeStyle = tissotColor;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  ctx.beginPath();
  path(SPHERE);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Interactive map: drag to rotate. Returns a controller.
 */
export function renderInteractiveMap(canvas, spec, geoJSON, options = {}) {
  const {
    oceanColor = '#0a1628',
    landColor = '#2d5a3d',
    borderColor = 'rgba(255,255,255,0.25)',
    graticuleColor = 'rgba(255,255,255,0.16)',
    tissotColor = 'rgba(232, 196, 120, 0.9)',
    tissotFill = 'rgba(232, 196, 120, 0.14)',
    borderWidth = 0.8,
    onRotate,
  } = options;

  let width = options.width ?? 200;
  let height = options.height ?? 200;
  let showGraticule = options.graticule ?? true;
  let showTissot = options.tissot ?? true;
  let rotate = initialRotate(spec);

  const ctx = canvas.getContext('2d');
  let projection = null;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let pointerId = null;

  function sizeCanvas() {
    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
  }

  function refit() {
    projection = configureProjection(spec.factory, spec, width, height, rotate);
  }

  function draw() {
    if (!projection) refit();
    projection.rotate(rotate);
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    drawMap(ctx, projection, geoJSON, {
      width,
      height,
      oceanColor,
      landColor,
      borderColor,
      graticuleColor,
      tissotColor,
      tissotFill,
      graticule: showGraticule,
      tissot: showTissot,
      borderWidth,
    });
  }

  function onPointerDown(event) {
    if (pointerId !== null) return;
    pointerId = event.pointerId;
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(pointerId);
    canvas.classList.add('is-dragging');
  }

  function onPointerMove(event) {
    if (!dragging || event.pointerId !== pointerId) return;
    const k = 0.35;
    rotate[0] += (event.clientX - lastX) * k;
    rotate[1] -= (event.clientY - lastY) * k;
    rotate[1] = Math.max(-90, Math.min(90, rotate[1]));
    lastX = event.clientX;
    lastY = event.clientY;
    draw();
    onRotate?.(rotate);
  }

  function onPointerUp(event) {
    if (event.pointerId !== pointerId) return;
    dragging = false;
    pointerId = null;
    canvas.classList.remove('is-dragging');
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  sizeCanvas();
  draw();

  return {
    getRotate() {
      return [...rotate];
    },
    setTissot(value) {
      showTissot = value;
      draw();
    },
    setGraticule(value) {
      showGraticule = value;
      draw();
    },
    resize(nextWidth, nextHeight) {
      width = nextWidth;
      height = nextHeight;
      sizeCanvas();
      refit();
      draw();
    },
    destroy() {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.classList.remove('is-dragging');
    },
  };
}
