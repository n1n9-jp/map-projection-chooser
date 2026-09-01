import {
  geoMercator,
  geoTransverseMercator,
  geoStereographic,
  geoConicConformal,
  geoEquirectangular,
  geoAzimuthalEquidistant,
  geoConicEquidistant,
  geoEqualEarth,
  geoNaturalEarth1,
  geoAlbers,
} from 'd3-geo';

import {
  geoMollweide,
  geoHammer,
  geoEckert4,
  geoSinusoidal,
  geoRobinson,
  geoWinkel3,
} from 'd3-geo-projection';

export const PROPERTY_MARKS = {
  preserved: '○',
  partial: '△',
  distorted: '×',
};

export const PROPERTY_KEYS = [
  { key: 'angle', label: '角度' },
  { key: 'area', label: '面積' },
  { key: 'distance', label: '距離' },
];

const CONFORMAL = { angle: 'preserved', area: 'distorted', distance: 'distorted' };
const EQUAL_AREA = { angle: 'distorted', area: 'preserved', distance: 'distorted' };
const EQUIDISTANT = { angle: 'distorted', area: 'distorted', distance: 'partial' };
const COMPROMISE = { angle: 'partial', area: 'partial', distance: 'partial' };

const JAPAN = [122, 24, 154, 46];
const CONUS = [-125, 24, -66, 50];
const EUROPE = [-12, 35, 40, 72];

export const categories = [
  {
    id: 'conformal',
    label: '正角',
    subtitle: 'Conformal',
    description: '角度・形状の正確さを重視',
    representativeId: 'mercator',
    properties: CONFORMAL,
    examples: [
      '航路・航空路の地図',
      '気象図・天気予報の背景地図',
      'Web地図（Google Maps等）',
      '地形図・測量用地図',
    ],
    projections: [
      {
        id: 'mercator',
        label: 'メルカトル図法',
        subtitle: 'Mercator',
        factory: geoMercator,
        d3Name: 'geoMercator',
        properties: CONFORMAL,
        scale: 'world',
        description: '航海用に開発された図法。任意の2点間の等角航路が直線になるため、航海図や Web 地図の標準として広く使われる。高緯度ほど面積が大きく歪む。',
      },
      {
        id: 'transverse-mercator',
        label: '横メルカトル図法',
        subtitle: 'Transverse Mercator',
        factory: geoTransverseMercator,
        d3Name: 'geoTransverseMercator',
        properties: CONFORMAL,
        scale: 'regional',
        rotate: [-135, 0],
        extent: JAPAN,
        description: 'メルカトル図法を90度回転させた図法。南北に細長い地域の地形図に適し、UTM座標系の基盤として世界中の測量に使用される。',
      },
      {
        id: 'stereographic',
        label: 'ステレオ図法',
        subtitle: 'Stereographic',
        factory: geoStereographic,
        d3Name: 'geoStereographic',
        properties: CONFORMAL,
        scale: 'world',
        rotate: [0, -90],
        clipAngle: 90,
        description: '球面上の円が地図上でも円として描かれる唯一の図法。極地方の地図や気象図に多用され、天文学でも星図に使われる。',
      },
      {
        id: 'lambert-conformal',
        label: 'ランベルト正角円錐図法',
        subtitle: 'Lambert Conformal Conic',
        factory: geoConicConformal,
        d3Name: 'geoConicConformal',
        properties: CONFORMAL,
        scale: 'regional',
        parallels: [33, 45],
        rotate: [96, 0],
        extent: CONUS,
        description: '中緯度地域の航空図・気象図に最適。2本の標準緯線付近で歪みが最小となり、東西に広がる国や地域の地図に適する。',
      },
    ],
  },
  {
    id: 'equal-area',
    label: '正積',
    subtitle: 'Equal-Area',
    description: '面積の正確さを重視',
    representativeId: 'mollweide',
    properties: EQUAL_AREA,
    examples: [
      '人口密度・GDP等の統計地図',
      '選挙報道の地域別結果マップ',
      '感染症・疫学の分布図',
      '環境問題（森林面積・CO₂排出量）の比較',
    ],
    projections: [
      {
        id: 'mollweide',
        label: 'モルワイデ図法',
        subtitle: 'Mollweide',
        factory: geoMollweide,
        d3Name: 'geoMollweide',
        properties: EQUAL_AREA,
        scale: 'world',
        description: '楕円形の枠内に全世界を描く正積図法。大陸の面積比較や人口分布図など、主題図に広く使用される。中央子午線付近の形状が最も正確。',
      },
      {
        id: 'hammer',
        label: 'ハンメル図法',
        subtitle: 'Hammer',
        factory: geoHammer,
        d3Name: 'geoHammer',
        properties: EQUAL_AREA,
        scale: 'world',
        description: 'モルワイデ図法を改良し、楕円枠内で形状の歪みを軽減した図法。天文学の全天マップや地球全体の主題図によく使われる。',
      },
      {
        id: 'eckert4',
        label: 'エケルト第4図法',
        subtitle: 'Eckert IV',
        factory: geoEckert4,
        d3Name: 'geoEckert4',
        properties: EQUAL_AREA,
        scale: 'world',
        description: '極が直線として表現される正積図法。緯線が等間隔に近く、教科書や統計地図で面積の正確な比較に適する。',
      },
      {
        id: 'sinusoidal',
        label: 'サンソン図法',
        subtitle: 'Sinusoidal',
        factory: geoSinusoidal,
        d3Name: 'geoSinusoidal',
        properties: EQUAL_AREA,
        scale: 'world',
        description: '最も古い正積図法のひとつ。中央子午線上では距離も正確で、アフリカや南米など赤道付近の大陸地図に向く。周辺部は大きく歪む。',
      },
      {
        id: 'equal-earth',
        label: 'イコールアース図法',
        subtitle: 'Equal Earth',
        factory: geoEqualEarth,
        d3Name: 'geoEqualEarth',
        properties: EQUAL_AREA,
        scale: 'world',
        description: '2018年に発表された新しい正積図法。大陸の形状を自然に見せつつ面積を正確に保つ。ロビンソン図法の見た目と正積性を両立。',
      },
      {
        id: 'albers',
        label: 'アルベルス正積円錐図法',
        subtitle: 'Albers',
        factory: geoAlbers,
        d3Name: 'geoAlbers',
        properties: EQUAL_AREA,
        scale: 'regional',
        extent: CONUS,
        description: '2本の標準緯線を持つ正積円錐図法。米国センサスなど、中緯度の東西に広い地域の統計地図で標準的に使われる。',
      },
    ],
  },
  {
    id: 'equidistant',
    label: '等距',
    subtitle: 'Equidistant',
    description: '距離の正確さを重視',
    representativeId: 'azimuthal-equidistant',
    properties: EQUIDISTANT,
    examples: [
      '災害報道の震源地からの距離圏',
      'ミサイル射程・避難圏の可視化',
      '都市間の距離比較マップ',
      '通信・放送の電波到達範囲',
    ],
    projections: [
      {
        id: 'equirectangular',
        label: '正距円筒図法',
        subtitle: 'Equirectangular',
        factory: geoEquirectangular,
        d3Name: 'geoEquirectangular',
        properties: { angle: 'distorted', area: 'distorted', distance: 'partial' },
        scale: 'world',
        description: '緯度・経度をそのままX・Y座標に対応させた最もシンプルな図法。GISのデータ格納形式として標準的。全方位の距離は正確ではないが、子午線上の距離は正しい。',
      },
      {
        id: 'azimuthal-equidistant',
        label: '正距方位図法',
        subtitle: 'Azimuthal Equidistant',
        factory: geoAzimuthalEquidistant,
        d3Name: 'geoAzimuthalEquidistant',
        properties: { angle: 'distorted', area: 'distorted', distance: 'preserved' },
        scale: 'world',
        rotate: [0, -90],
        description: '中心点からの距離と方位が正確に表現される。国連旗のデザインにも採用。無線通信の方位計算や、特定都市からの距離地図に使用される。地図をドラッグして中心を移せる。',
      },
      {
        id: 'conic-equidistant',
        label: '正距円錐図法',
        subtitle: 'Equidistant Conic',
        factory: geoConicEquidistant,
        d3Name: 'geoConicEquidistant',
        properties: EQUIDISTANT,
        scale: 'regional',
        parallels: [40, 60],
        rotate: [-10, 0],
        extent: EUROPE,
        description: '円錐面に投影し、子午線に沿った距離を正確に保つ図法。中緯度の東西に広い地域に適し、歴史的な地図帳で多く使われてきた。',
      },
    ],
  },
  {
    id: 'compromise',
    label: '折衷',
    subtitle: 'Compromise',
    description: 'いちばん大事な性質を決めない。見た目のバランスを重視',
    representativeId: 'robinson',
    properties: COMPROMISE,
    examples: [
      '教科書の世界地図',
      'ニュースの概観図',
      'アトラス・百科事典の地図',
      'プレゼンの背景地図',
    ],
    projections: [
      {
        id: 'robinson',
        label: 'ロビンソン図法',
        subtitle: 'Robinson',
        factory: geoRobinson,
        d3Name: 'geoRobinson',
        properties: COMPROMISE,
        scale: 'world',
        description: '1963年にランドマクネーリー社のために作られた折衷図法。面積も角度も厳密には正しくないが、大陸の見た目を自然に保つ。教科書の世界地図で長く標準だった。',
      },
      {
        id: 'winkel-tripel',
        label: 'ヴィンケル図法（第3）',
        subtitle: 'Winkel Tripel',
        factory: geoWinkel3,
        d3Name: 'geoWinkel3',
        properties: COMPROMISE,
        scale: 'world',
        description: '正距円筒図法とエイトフ図法の算術平均。歪みの総和が小さいとされる。1998年以降、ナショナルジオグラフィックの世界地図の標準図法。',
      },
      {
        id: 'natural-earth',
        label: 'ナチュラルアース図法',
        subtitle: 'Natural Earth',
        factory: geoNaturalEarth1,
        d3Name: 'geoNaturalEarth1',
        properties: COMPROMISE,
        scale: 'world',
        description: 'ロビンソン図法に近い見た目で、極付近の潰れを抑えた折衷図法。主題図の背景や、画面上の世界地図に向く。',
      },
    ],
  },
];

export const DEFAULT_COMPARE = ['mercator', 'equal-earth'];

export function findCategory(id) {
  return categories.find((cat) => cat.id === id) ?? null;
}

export function findProjection(id) {
  for (const cat of categories) {
    const proj = cat.projections.find((p) => p.id === id);
    if (proj) return { projection: proj, category: cat };
  }
  return null;
}

export function allProjections() {
  return categories.flatMap((cat) =>
    cat.projections.map((projection) => ({ projection, category: cat })),
  );
}

export function representativeOf(category) {
  return category.projections.find((p) => p.id === category.representativeId)
    ?? category.projections[0];
}

export function counterpartFor(id) {
  if (id === 'mercator') return 'equal-earth';
  if (id === 'equal-earth') return 'mercator';
  const found = findProjection(id);
  if (!found) return DEFAULT_COMPARE[1];
  if (found.category.id === 'conformal') return 'equal-earth';
  if (found.category.id === 'equal-area') return 'mercator';
  return 'mercator';
}

export function buildD3Code(projection, rotate) {
  const parts = [`d3.${projection.d3Name}()`];
  if (projection.parallels) {
    parts.push(`  .parallels([${projection.parallels.join(', ')}])`);
  }
  const usedRotate = rotate ?? projection.rotate;
  if (usedRotate) {
    const values = usedRotate.map((n) => Number(Number(n).toFixed(1))).join(', ');
    parts.push(`  .rotate([${values}])`);
  }
  if (projection.clipAngle) {
    parts.push(`  .clipAngle(${projection.clipAngle})`);
  }
  return parts.join('\n') + ';';
}
