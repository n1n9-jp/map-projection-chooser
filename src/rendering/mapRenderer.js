import { geoPath, geoGraticule, geoRotation } from 'd3-geo';

const SPHERE = { type: 'Sphere' };
const GRATICULE = geoGraticule()();

export function renderMap(canvas, projectionFactory, geoJSON, options = {}) {
  const {
    width = 200,
    height = 200,
    oceanColor = '#0a1628',
    landColor = '#2d5a3d',
    borderColor = 'rgba(255,255,255,0.15)',
    graticuleColor = 'rgba(255,255,255,0.08)',
    graticule = false,
    borderWidth = 0.5,
  } = options;

  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(devicePixelRatio, devicePixelRatio);

  const projection = projectionFactory()
    .fitSize([width, height], SPHERE);

  const path = geoPath(projection, ctx);

  // Ocean (sphere background)
  ctx.beginPath();
  path(SPHERE);
  ctx.fillStyle = oceanColor;
  ctx.fill();

  // Land
  ctx.beginPath();
  path(geoJSON);
  ctx.fillStyle = landColor;
  ctx.fill();

  // Borders
  ctx.beginPath();
  path(geoJSON);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  ctx.stroke();

  // Graticule
  if (graticule) {
    ctx.beginPath();
    path(GRATICULE);
    ctx.strokeStyle = graticuleColor;
    ctx.lineWidth = 0.3;
    ctx.stroke();
  }

  // Sphere outline
  ctx.beginPath();
  path(SPHERE);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Animated rotating map. Returns a stop() function.
 */
export function renderAnimatedMap(canvas, projectionFactory, geoJSON, options = {}) {
  const {
    width = 200,
    height = 200,
    oceanColor = '#0a1628',
    landColor = '#2d5a3d',
    borderColor = 'rgba(255,255,255,0.25)',
    graticuleColor = 'rgba(255,255,255,0.15)',
    borderWidth = 0.8,
    speed = 0.03, // degrees per ms
  } = options;

  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';

  const ctx = canvas.getContext('2d');
  const projection = projectionFactory().fitSize([width, height], SPHERE);
  const path = geoPath(projection, ctx);

  let animId = null;
  let startTime = null;

  function draw(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const lambda = (elapsed * speed) % 360;

    // Update rotation
    projection.rotate([-lambda, 0]);

    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Ocean
    ctx.beginPath();
    path(SPHERE);
    ctx.fillStyle = oceanColor;
    ctx.fill();

    // Land
    ctx.beginPath();
    path(geoJSON);
    ctx.fillStyle = landColor;
    ctx.fill();

    // Borders
    ctx.beginPath();
    path(geoJSON);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.stroke();

    // Graticule
    ctx.beginPath();
    path(GRATICULE);
    ctx.strokeStyle = graticuleColor;
    ctx.lineWidth = 0.4;
    ctx.stroke();

    // Sphere outline
    ctx.beginPath();
    path(SPHERE);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    animId = requestAnimationFrame(draw);
  }

  animId = requestAnimationFrame(draw);

  return function stop() {
    if (animId) cancelAnimationFrame(animId);
  };
}
