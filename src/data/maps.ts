import type { MapDef, Place } from '../types.ts';

/**
 * 地图随章回演变：
 * - Place.from / until 控制地点何时出现、何时消失；
 * - Place.variants 控制同一地点在不同章回的名字与说明。
 * “荣国府”一张目前只是骨架，用来演示大观园落成前后的变化，等第 2 回起写事件时再补全。
 */
export const MAPS: MapDef[] = [
  {
    id: 'xu',
    name: '大荒 · 太虚',
    from: 0,
    places: [
      { id: 'qinggeng', name: '青埂峰', sub: '大荒山无稽崖下', x: 190, y: 360 },
      { id: 'mengjing', name: '梦中幻途', sub: '一僧一道行处，通向太虚幻境', x: 560, y: 170, from: 1 },
    ],
    links: [['qinggeng', 'mengjing']],
  },
  {
    id: 'gusu',
    name: '姑苏',
    from: 1,
    places: [
      { id: 'changmen', name: '阊门 · 仁清巷', sub: '红尘中一二等富贵风流之地', x: 150, y: 190 },
      { id: 'hulumiao', name: '葫芦庙', sub: '贾雨村寄居之处', x: 330, y: 330 },
      { id: 'zhenfu', name: '甄家书房', sub: '乡宦甄士隐宅', x: 470, y: 150 },
      { id: 'jie', name: '街前', sub: '', x: 620, y: 330 },
      { id: 'fengjia', name: '封家 · 大如州', sub: '甄士隐岳丈家', x: 680, y: 140, from: 1 },
    ],
    links: [
      ['changmen', 'hulumiao'],
      ['changmen', 'zhenfu'],
      ['hulumiao', 'zhenfu'],
      ['hulumiao', 'jie'],
      ['jie', 'fengjia'],
    ],
  },
  {
    id: 'rong',
    name: '荣国府',
    from: 2,
    places: [
      { id: 'rongmen', name: '荣国府正门', sub: '敕造荣国府', x: 160, y: 380, from: 2 },
      { id: 'jiamu', name: '贾母院', sub: '', x: 400, y: 250, from: 3 },
      {
        id: 'huifang',
        name: '会芳园',
        sub: '宁国府的花园',
        x: 650,
        y: 170,
        until: 15,
      },
      {
        id: 'daguanyuan',
        name: '大观园',
        sub: '',
        x: 650,
        y: 170,
        from: 16,
        variants: [
          { from: 16, name: '大观园（兴建中）', sub: '圈入会芳园，并荣府东北角，为元春省亲而建' },
          { from: 17, name: '大观园', sub: '园成，众人试才题对额' },
        ],
      },
    ],
    links: [
      ['rongmen', 'jiamu'],
      ['jiamu', 'huifang'],
      ['jiamu', 'daguanyuan'],
    ],
  },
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

export function findPlace(id: string): { map: MapDef; place: Place } | null {
  for (const map of MAPS) {
    const place = map.places.find((p) => p.id === id);
    if (place) return { map, place };
  }
  return null;
}
