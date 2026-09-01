import { PROPERTY_KEYS, PROPERTY_MARKS } from '../data/projections.js';

export function createPropertyBadges(properties, scale) {
  const list = document.createElement('ul');
  list.className = 'property-badges';

  PROPERTY_KEYS.forEach(({ key, label }) => {
    const value = properties[key];
    const item = document.createElement('li');
    item.className = `property-badge property-${value}`;
    item.innerHTML = `<span class="property-mark" aria-hidden="true">${PROPERTY_MARKS[value]}</span><span class="property-label">${label}</span>`;
    list.appendChild(item);
  });

  if (scale) {
    const item = document.createElement('li');
    item.className = 'property-badge property-scale';
    item.textContent = scale === 'regional' ? '地域' : '世界';
    list.appendChild(item);
  }

  return list;
}

export function createBackButton(label, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-button';
  btn.textContent = `← ${label}`;
  btn.addEventListener('click', onClick);
  return btn;
}

export function createToggle(id, label, checked, onChange) {
  const wrap = document.createElement('label');
  wrap.className = 'map-toggle';
  wrap.setAttribute('for', id);

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = id;
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));

  const text = document.createElement('span');
  text.textContent = label;

  wrap.append(input, text);
  return wrap;
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
