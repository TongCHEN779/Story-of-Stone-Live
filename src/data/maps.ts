import type { Place, Region } from '../types.ts';

/**
 * 总图：一张 1600×900 的大地图，所有地点都在上面。
 * - 没去过的地点在图上是灰的；
 * - Place.from / until 控制地点何时存在，Place.variants 控制不同章回的名字与说明
 *   （例：大观园第 16 回前只是会芳园，第 16 回“兴建中”，第 17 回起才是大观园）。
 */
export const WORLD = { w: 1600, h: 900 };

export const REGIONS: Region[] = [
  { id: 'dahuang', name: '大荒山', x: 40, y: 60, w: 520, h: 360, kind: 'peak' },
  { id: 'taixu', name: '太虚幻境', x: 1000, y: 30, w: 560, h: 330, kind: 'sky' },
  { id: 'jing', name: '神京 · 宁荣二府', x: 160, y: 500, w: 720, h: 360, kind: 'city' },
  { id: 'gusu', name: '姑苏', x: 980, y: 460, w: 580, h: 400, kind: 'town' },
];

export const PLACES: Place[] = [
  // 大荒山
  { id: 'qinggeng', name: '青埂峰', sub: '大荒山无稽崖下', x: 300, y: 270, region: 'dahuang' },
  // 太虚幻境与通往它的梦途
  { id: 'mengjing', name: '梦中幻途', sub: '一僧一道行处，通向太虚幻境', x: 760, y: 190, region: 'taixu', from: 1 },
  { id: 'taixu', name: '太虚幻境', sub: '警幻仙子所司，薄命司在其中', x: 1290, y: 200, region: 'taixu' },
  // 姑苏
  { id: 'changmen', name: '阊门 · 仁清巷', sub: '红尘中一二等富贵风流之地', x: 1080, y: 640, region: 'gusu' },
  { id: 'zhenfu', name: '甄家书房', sub: '乡宦甄士隐宅', x: 1220, y: 560, region: 'gusu' },
  { id: 'hulumiao', name: '葫芦庙', sub: '贾雨村寄居之处', x: 1230, y: 710, region: 'gusu' },
  { id: 'jie', name: '街前', sub: '', x: 1370, y: 650, region: 'gusu' },
  { id: 'fengjia', name: '封家 · 大如州', sub: '甄士隐岳丈家', x: 1470, y: 560, region: 'gusu' },
  // 神京：宁荣二府与大观园
  { id: 'rongmen', name: '荣国府', sub: '敕造荣国府', x: 330, y: 650, region: 'jing', from: 2 },
  { id: 'jiamu', name: '贾母院', sub: '荣国府正院', x: 330, y: 760, region: 'jing', from: 3 },
  { id: 'ningfu', name: '宁国府', sub: '敕造宁国府', x: 700, y: 650, region: 'jing', from: 2 },
  { id: 'huifang', name: '会芳园', sub: '宁国府的花园', x: 515, y: 770, region: 'jing', until: 15 },
  {
    id: 'daguanyuan',
    name: '大观园',
    sub: '',
    x: 515,
    y: 770,
    region: 'jing',
    from: 16,
    variants: [
      { from: 16, name: '大观园（兴建中）', sub: '圈入会芳园，并荣府东北角，为元春省亲而建' },
      { from: 17, name: '大观园', sub: '园成，众人试才题对额' },
    ],
  },
];

export const LINKS: [string, string][] = [
  ['qinggeng', 'mengjing'],
  ['mengjing', 'taixu'],
  ['changmen', 'zhenfu'],
  ['changmen', 'hulumiao'],
  ['zhenfu', 'hulumiao'],
  ['hulumiao', 'jie'],
  ['jie', 'fengjia'],
  ['rongmen', 'jiamu'],
  ['rongmen', 'ningfu'],
  ['rongmen', 'huifang'],
  ['ningfu', 'huifang'],
  ['rongmen', 'daguanyuan'],
  ['ningfu', 'daguanyuan'],
];

export interface PlaceView {
  place: Place;
  name: string;
  sub: string;
}

/** 某回时地点的样子；该回不存在则返回 null。 */
export function placeAt(place: Place, ch: number): PlaceView | null {
  if (place.from != null && ch < place.from) return null;
  if (place.until != null && ch > place.until) return null;
  let name = place.name;
  let sub = place.sub ?? '';
  for (const v of place.variants ?? []) {
    if (v.from <= ch) {
      name = v.name ?? name;
      sub = v.sub ?? sub;
    }
  }
  return { place, name, sub };
}

export function findPlace(id: string): Place | null {
  return PLACES.find((p) => p.id === id) ?? null;
}
