import {
  geoMercator,
  geoTransverseMercator,
  geoStereographic,
  geoConicConformal,
  geoEquirectangular,
  geoAzimuthalEquidistant,
  geoConicEquidistant,
  geoEqualEarth,
} from 'd3-geo';

import {
  geoMollweide,
  geoHammer,
  geoEckert4,
  geoSinusoidal,
} from 'd3-geo-projection';

export const categories = [
  {
    id: 'conformal',
    label: '正角',
    subtitle: 'Conformal',
    description: '角度・形状の正確さを重視',
    examples: [
      '航路・航空路の地図',
      '気象図・天気予報の背景地図',
      'Web地図（Google Maps等）',
      '地形図・測量用地図',
    ],
    projections: [
      { id: 'mercator', label: 'メルカトル図法', subtitle: 'Mercator', factory: geoMercator, description: '航海用に開発された図法。任意の2点間の等角航路が直線になるため、航海図や Web 地図の標準として広く使われる。高緯度ほど面積が大きく歪む。' },
      { id: 'transverse-mercator', label: '横メルカトル図法', subtitle: 'Transverse Mercator', factory: geoTransverseMercator, description: 'メルカトル図法を90度回転させた図法。南北に細長い地域の地形図に適し、UTM座標系の基盤として世界中の測量に使用される。' },
      { id: 'stereographic', label: 'ステレオ図法', subtitle: 'Stereographic', factory: geoStereographic, description: '球面上の円が地図上でも円として描かれる唯一の図法。極地方の地図や気象図に多用され、天文学でも星図に使われる。' },
      { id: 'lambert-conformal', label: 'ランベルト正角円錐図法', subtitle: 'Lambert Conformal Conic', factory: geoConicConformal, description: '中緯度地域の航空図・気象図に最適。2本の標準緯線付近で歪みが最小となり、東西に広がる国や地域の地図に適する。' },
    ],
  },
  {
    id: 'equal-area',
    label: '正積',
    subtitle: 'Equal-Area',
    description: '面積の正確さを重視',
    examples: [
      '人口密度・GDP等の統計地図',
      '選挙報道の地域別結果マップ',
      '感染症・疫学の分布図',
      '環境問題（森林面積・CO₂排出量）の比較',
    ],
    projections: [
      { id: 'mollweide', label: 'モルワイデ図法', subtitle: 'Mollweide', factory: geoMollweide, description: '楕円形の枠内に全世界を描く正積図法。大陸の面積比較や人口分布図など、主題図に広く使用される。中央子午線付近の形状が最も正確。' },
      { id: 'hammer', label: 'ハンメル図法', subtitle: 'Hammer', factory: geoHammer, description: 'モルワイデ図法を改良し、楕円枠内で形状の歪みを軽減した図法。天文学の全天マップや地球全体の主題図によく使われる。' },
      { id: 'eckert4', label: 'エケルト第4図法', subtitle: 'Eckert IV', factory: geoEckert4, description: '極が直線として表現される正積図法。緯線が等間隔に近く、教科書や統計地図で面積の正確な比較に適する。' },
      { id: 'sinusoidal', label: 'サンソン図法', subtitle: 'Sinusoidal', factory: geoSinusoidal, description: '最も古い正積図法のひとつ。中央子午線上では距離も正確で、アフリカや南米など赤道付近の大陸地図に向く。周辺部は大きく歪む。' },
      { id: 'equal-earth', label: 'イコールアース図法', subtitle: 'Equal Earth', factory: geoEqualEarth, description: '2018年に発表された新しい正積図法。大陸の形状を自然に見せつつ面積を正確に保つ。ロビンソン図法の見た目と正積性を両立。' },
    ],
  },
  {
    id: 'equidistant',
    label: '等距',
    subtitle: 'Equidistant',
    description: '距離の正確さを重視',
    examples: [
      '災害報道の震源地からの距離圏',
      'ミサイル射程・避難圏の可視化',
      '都市間の距離比較マップ',
      '通信・放送の電波到達範囲',
    ],
    projections: [
      { id: 'equirectangular', label: '正距円筒図法', subtitle: 'Equirectangular', factory: geoEquirectangular, description: '緯度・経度をそのままX・Y座標に対応させた最もシンプルな図法。GISのデータ格納形式として標準的。全方位の距離は正確ではないが、子午線上の距離は正しい。' },
      { id: 'azimuthal-equidistant', label: '正距方位図法', subtitle: 'Azimuthal Equidistant', factory: geoAzimuthalEquidistant, description: '中心点からの距離と方位が正確に表現される。国連旗のデザインにも採用。無線通信の方位計算や、特定都市からの距離地図に使用される。' },
      { id: 'conic-equidistant', label: '正距円錐図法', subtitle: 'Equidistant Conic', factory: geoConicEquidistant, description: '円錐面に投影し、子午線に沿った距離を正確に保つ図法。中緯度の東西に広い地域に適し、歴史的な地図帳で多く使われてきた。' },
    ],
  },
];
