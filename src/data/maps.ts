import type { Landmark, Place, Region } from '../types.ts';

/**
 * 总图：一张 1600×900 的大地图，所有地点都在上面。
 * - 没去过的地点在图上是灰的；
 * - Place.from / until 控制地点何时存在，Place.variants 控制不同章回的名字与说明
 *   （例：大观园第 16 回前只是会芳园，第 16 回“兴建中”，第 17 回起才是大观园）。
 */
export const WORLD = { w: 1600, h: 900 };

/** 总图按“北在上”的古地图排：神京在北，长江横贯，姑苏在江南，大荒山在西，太虚幻境在云上。 */
export const REGIONS: Region[] = [
  { id: 'dahuang', name: '大荒山', x: 50, y: 270, w: 380, h: 330, kind: 'peak' },
  { id: 'taixu', name: '太虚幻境', x: 1040, y: 30, w: 520, h: 240, kind: 'sky' },
  { id: 'jing', name: '神京', x: 470, y: 250, w: 440, h: 310, kind: 'city' },
  { id: 'gusu', name: '姑苏', x: 1000, y: 580, w: 560, h: 290, kind: 'town' },
  { id: 'yangzhou', name: '扬州', x: 900, y: 380, w: 300, h: 100, kind: 'town' },
  { id: 'nongcun', name: '乡村', x: 310, y: 610, w: 230, h: 110, kind: 'town' },
  { id: 'jiaowai', name: '城郊', x: 920, y: 250, w: 190, h: 110, kind: 'town' },
  { id: 'jinling', name: '金陵', x: 680, y: 640, w: 170, h: 90, kind: 'town' },
];

/** 暂时只作点缀的名城（后文会用到） */
export const LANDMARKS: Landmark[] = [
];

export const PLACES: Place[] = [
  // 大荒山
  { id: 'qinggeng', name: '青埂峰', sub: '大荒山无稽崖下', x: 235, y: 440, region: 'dahuang', icon: 'peak' },
  // 太虚幻境与通往它的梦途
  { id: 'mengjing', name: '梦中幻途', sub: '一僧一道行处，通向太虚幻境', x: 800, y: 120, region: 'taixu', icon: 'dream', from: 1 },
  { id: 'taixu', name: '太虚幻境', sub: '警幻仙子所司，薄命司在其中', x: 1290, y: 150, region: 'taixu', icon: 'cloud' },
  // 姑苏
  { id: 'changmen', name: '阊门 · 仁清巷', sub: '红尘中一二等富贵风流之地', x: 1090, y: 700, region: 'gusu', icon: 'gate' },
  { id: 'zhenfu', name: '甄家书房', sub: '乡宦甄士隐宅', x: 1220, y: 650, region: 'gusu', icon: 'house' },
  { id: 'hulumiao', name: '葫芦庙', sub: '贾雨村寄居之处', x: 1230, y: 780, region: 'gusu', icon: 'temple' },
  { id: 'jie', name: '街前', sub: '', x: 1370, y: 720, region: 'gusu', icon: 'street' },
  { id: 'fengjia', name: '封家 · 大如州', sub: '甄士隐岳丈家', x: 1480, y: 650, region: 'gusu', icon: 'house' },
  { id: 'fuya', name: '大如州府衙', sub: '新任知府贾雨村', x: 1400, y: 570, region: 'gusu', icon: 'gate', from: 2 },
  // 扬州
  { id: 'linfu', name: '巡盐御史林府', sub: '扬州，林如海宅', x: 1010, y: 500, region: 'yangzhou', icon: 'hall', from: 2 },
  { id: 'zhitong', name: '智通寺', sub: '郭外，门巷倾颓', x: 930, y: 440, region: 'yangzhou', icon: 'temple', from: 2 },
  { id: 'cunsi', name: '村肆', sub: '山环水旋处的小酒店', x: 1120, y: 450, region: 'yangzhou', icon: 'house', from: 2 },
  // 神京：宁荣二府与大观园
  { id: 'rongmen', name: '荣国府', sub: '敕造荣国府', x: 570, y: 410, region: 'jing', icon: 'hall', from: 2 },
  { id: 'jiamu', name: '贾母院', sub: '荣国府正院', x: 570, y: 490, region: 'jing', icon: 'hall', from: 3 },
  { id: 'ningfu', name: '宁国府', sub: '敕造宁国府', x: 810, y: 410, region: 'jing', icon: 'hall', from: 2 },
  { id: 'huifang', name: '会芳园', sub: '宁国府的花园', x: 700, y: 500, region: 'jing', icon: 'garden', until: 15 },
  { id: 'xingyuan', name: '贾赦院', sub: '荣府花园隔断出来的另一所院落', x: 520, y: 335, region: 'jing', icon: 'hall', from: 3 },
  { id: 'rongxi', name: '荣禧堂', sub: '荣国府正堂，王夫人东耳房', x: 680, y: 350, region: 'jing', icon: 'hall', from: 3 },
  { id: 'lixiang', name: '梨香院', sub: '荣府东北角，当日荣公养静之所', x: 820, y: 505, region: 'jing', icon: 'house', from: 4 },
  { id: 'liujia', name: '刘姥姥家', sub: '城外乡下，狗儿家', x: 420, y: 660, region: 'nongcun', icon: 'house', from: 6 },
  { id: 'fengyuan', name: '凤姐院', sub: '王熙凤的住处，贾琏夫妇', x: 690, y: 440, region: 'jing', icon: 'hall', from: 6 },
  { id: 'jiashu', name: '贾家家塾', sub: '族中子弟的义学', x: 860, y: 555, region: 'jing', icon: 'house', from: 9 },
  { id: 'jinjia', name: '金荣家', sub: '璜大奶奶的娘家', x: 470, y: 545, region: 'jing', icon: 'street', from: 10 },
  { id: 'jidian', name: '城外路祭处', sub: '送殡的大路', x: 960, y: 310, region: 'jiaowai', icon: 'street', from: 14 },
  { id: 'tiejian', name: '铁槛寺', sub: '宁荣二公香火院', x: 1040, y: 290, region: 'jiaowai', icon: 'temple', from: 15 },
  { id: 'mantou', name: '馒头庵', sub: '水月庵，智能儿所在', x: 1010, y: 340, region: 'jiaowai', icon: 'temple', from: 15 },
  // 金陵
  { id: 'yingtian', name: '应天府衙', sub: '金陵，新任知府贾雨村', x: 760, y: 690, region: 'jinling', icon: 'gate', from: 3 },
  // 太虚幻境内
  { id: 'bomingsi', name: '薄命司', sub: '金陵十二钗的册籍都在这里', x: 1390, y: 200, region: 'taixu', icon: 'cloud', from: 5 },
  { id: 'xiangdong', name: '遣香洞', sub: '放春山，警幻仙姑的住处', x: 1180, y: 235, region: 'taixu', icon: 'cloud', from: 5 },
  { id: 'mijin', name: '迷津', sub: '深有万丈，遥亘千里', x: 1470, y: 110, region: 'taixu', icon: 'cloud', from: 5 },
  {
    id: 'daguanyuan',
    name: '大观园',
    sub: '',
    x: 700,
    y: 500,
    region: 'jing',
    icon: 'garden',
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
  ['fengjia', 'fuya'],
  ['linfu', 'zhitong'],
  ['linfu', 'cunsi'],
  ['zhitong', 'cunsi'],
  ['rongmen', 'jiamu'],
  ['rongmen', 'fengyuan'],
  ['rongmen', 'jiashu'],
  ['rongmen', 'liujia'],
  ['ningfu', 'jiashu'],
  ['ningfu', 'jidian'],
  ['jidian', 'tiejian'],
  ['tiejian', 'mantou'],
  ['rongmen', 'xingyuan'],
  ['rongmen', 'rongxi'],
  ['ningfu', 'lixiang'],
  ['rongmen', 'lixiang'],
  ['linfu', 'yingtian'],
  ['taixu', 'bomingsi'],
  ['taixu', 'xiangdong'],
  ['xiangdong', 'mijin'],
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
