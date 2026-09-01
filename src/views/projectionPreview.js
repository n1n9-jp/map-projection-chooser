import { renderInteractiveMap } from '../rendering/mapRenderer.js';
import { downloadDesignSvg } from '../rendering/svgExport.js';
import { buildD3Code, counterpartFor } from '../data/projections.js';
import {
  createBackButton,
  createPropertyBadges,
  createToggle,
} from '../ui/controls.js';

export function renderPreview(container, projection, category, worldGeoJSON, { onBack, onCompare }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'view preview-view fade-in';

  wrapper.appendChild(createBackButton(`${category.label}の図法`, onBack));

  const panel = document.createElement('div');
  panel.className = 'observe-panel';

  const mapCol = document.createElement('div');
  mapCol.className = 'observe-map';

  const canvas = document.createElement('canvas');
  canvas.className = 'preview-canvas';
  canvas.setAttribute('aria-label', `${projection.label}の地図。ドラッグで中心を動かせます`);
  mapCol.appendChild(canvas);

  const hint = document.createElement('p');
  hint.className = 'map-hint';
  hint.textContent = 'ドラッグして中心を動かす';
  mapCol.appendChild(hint);

  const toggles = document.createElement('div');
  toggles.className = 'map-toggles';
  mapCol.appendChild(toggles);

  const info = document.createElement('div');
  info.className = 'observe-info';

  const kicker = document.createElement('p');
  kicker.className = 'preview-kicker';
  kicker.textContent = `${category.label} · ${category.subtitle}`;
  info.appendChild(kicker);

  const title = document.createElement('h1');
  title.className = 'preview-title';
  title.textContent = projection.label;
  info.appendChild(title);

  const subtitle = document.createElement('p');
  subtitle.className = 'preview-subtitle';
  subtitle.textContent = projection.subtitle;
  info.appendChild(subtitle);

  info.appendChild(createPropertyBadges(projection.properties, projection.scale));

  const actions = document.createElement('div');
  actions.className = 'observe-actions';

  const svgBtn = document.createElement('button');
  svgBtn.type = 'button';
  svgBtn.className = 'action-button';
  svgBtn.textContent = 'SVGをダウンロード';
  svgBtn.addEventListener('click', () => {
    downloadDesignSvg(projection, worldGeoJSON, map?.getRotate());
  });
  actions.appendChild(svgBtn);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'action-button action-secondary';
  copyBtn.textContent = 'D3コードをコピー';
  actions.appendChild(copyBtn);

  const compareBtn = document.createElement('button');
  compareBtn.type = 'button';
  compareBtn.className = 'action-button action-secondary';
  compareBtn.textContent = '別の図法と比べる';
  compareBtn.addEventListener('click', () => {
    onCompare(projection.id, counterpartFor(projection.id));
  });
  actions.appendChild(compareBtn);

  info.appendChild(actions);

  const exportHint = document.createElement('p');
  exportHint.className = 'map-hint';
  exportHint.textContent = 'SVGは素材用です。海・陸・国境・経緯線がレイヤーに分かれています。';
  info.appendChild(exportHint);

  const desc = document.createElement('p');
  desc.className = 'preview-description';
  desc.textContent = projection.description;
  info.appendChild(desc);

  const tissotHelp = document.createElement('p');
  tissotHelp.className = 'preview-legend';
  tissotHelp.textContent = '黄色い円はティソーの指示楕円です。円が大きければ面積が誇張され、楕円なら形状が歪んでいます。正角では円のまま、正積では面積がほぼ一定です。';
  info.appendChild(tissotHelp);

  if (category.examples) {
    const examplesTitle = document.createElement('h2');
    examplesTitle.className = 'observe-heading';
    examplesTitle.textContent = 'こんなときに使う';
    info.appendChild(examplesTitle);

    const ul = document.createElement('ul');
    ul.className = 'card-examples info-examples';
    category.examples.forEach((ex) => {
      const li = document.createElement('li');
      li.textContent = ex;
      ul.appendChild(li);
    });
    info.appendChild(ul);
  }

  const codeBlock = document.createElement('pre');
  codeBlock.className = 'code-block';
  const code = document.createElement('code');
  code.textContent = buildD3Code(projection);
  codeBlock.appendChild(code);
  info.appendChild(codeBlock);

  panel.append(mapCol, info);
  wrapper.appendChild(panel);
  container.replaceChildren(wrapper);

  let map = null;
  let copyReset = null;

  function copyCode() {
    const snippet = buildD3Code(projection, map?.getRotate());
    code.textContent = snippet;
    navigator.clipboard.writeText(snippet).then(() => {
      copyBtn.textContent = 'コピーしました';
      clearTimeout(copyReset);
      copyReset = setTimeout(() => {
        copyBtn.textContent = 'D3コードをコピー';
      }, 1600);
    }).catch(() => {
      copyBtn.textContent = 'コピーできませんでした';
    });
  }
  copyBtn.addEventListener('click', copyCode);

  function sizeFromCol() {
    const rect = mapCol.getBoundingClientRect();
    const width = Math.max(280, Math.round(rect.width));
    const height = Math.max(220, Math.round(Math.min(rect.height - 72, width * 0.72, window.innerHeight * 0.7)));
    return { width, height };
  }

  requestAnimationFrame(() => {
    const { width, height } = sizeFromCol();
    map = renderInteractiveMap(canvas, projection, worldGeoJSON, {
      width,
      height,
      tissot: true,
      graticule: true,
      onRotate(rotate) {
        code.textContent = buildD3Code(projection, rotate);
      },
    });
  });

  toggles.append(
    createToggle('toggle-tissot', '指示楕円', true, (on) => map?.setTissot(on)),
    createToggle('toggle-graticule', '経緯線', true, (on) => map?.setGraticule(on)),
  );

  const onKeydown = (e) => {
    if (e.key === 'Escape') onBack();
  };
  document.addEventListener('keydown', onKeydown);

  const ro = new ResizeObserver(() => {
    if (!map) return;
    const { width, height } = sizeFromCol();
    map.resize(width, height);
  });
  ro.observe(mapCol);

  wrapper._cleanup = () => {
    document.removeEventListener('keydown', onKeydown);
    ro.disconnect();
    map?.destroy();
    clearTimeout(copyReset);
  };
}
