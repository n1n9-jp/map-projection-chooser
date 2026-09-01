import { geoCircle } from 'd3-geo';

const circle = geoCircle().precision(4);

export function createTissot({ radius = 9, step = 20 } = {}) {
  const coordinates = [];
  for (let lat = -70; lat <= 70; lat += step) {
    for (let lon = -180; lon < 180; lon += step) {
      coordinates.push(circle.center([lon, lat]).radius(radius)().coordinates);
    }
  }
  return { type: 'MultiPolygon', coordinates };
}
