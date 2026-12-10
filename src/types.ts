/** 原文引用：在某回的干净原文里，从 from 到 to（含）截取一段。 */
export interface Excerpt {
  /** 取自第几回的原文，缺省为所在章回 */
  ch?: number;
  from: string;
  /** 缺省则只取 from 本身 */
  to?: string;
  /** 诗词/偈语：居中分行显示 */
  verse?: boolean;
}

export interface CodexEntry {
  id: string;
  name: string;
  note: string;
}

/** 一句旁白（石头的第一人称），逐字显示，点击进入下一句 */
export interface Beat {
  text: string;
  kind?: 'voice' | 'after';
  /** 从这一句起，场景里再显示这些图层 */
  show?: string[];
  /** 镜头：[中心x, 中心y, 放大倍数]，场景坐标 1600×900 */
  cam?: [number, number, number];
}

export interface EventNode {
  id: string;
  title: string;
  /** 事件发生的地点 id */
  loc: string;
  /** main 必经（全部完成才能过关）；side 旁支；hidden 隐藏（前置满足前不显示） */
  kind: 'main' | 'side' | 'hidden';
  /** 前置事件 */
  needs?: string[];
  /** 宝玉在场（仅 anchor === 'baoyu' 的章回使用：随玉模式只显示在场事件，离体模式显示其余） */
  withBaoyu?: boolean;
  /** 场景插画 id（见 scenes.ts） */
  scene: string;
  /** 场景里一开始就显示的图层 */
  show?: string[];
  /** 石头的第一人称心语（自撰）；没有写 beats 时按句拆成旁白 */
  voice: string;
  /** 手写的旁白分句（可带图层与镜头）；缺省由 voice 与 after 自动拆分 */
  beats?: Beat[];
  /** 原文页（按顺序翻阅） */
  pages: Excerpt[];
  /** 读完后的感悟 */
  after?: string;
  collect?: CodexEntry;
}

export interface Chapter {
  n: number;
  /** 如“第一回”“序章” */
  label: string;
  title: string;
  subtitle?: string;
  /** 进入本回时的开场白，一段一行 */
  intro: string[];
  /** none：石头独自行动；baoyu：灵识可随玉或离体 */
  anchor: 'none' | 'baoyu';
  /** 石头不能动：只有一个地点 */
  immobile?: boolean;
  start: string;
  events: EventNode[];
}

export interface Region {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'peak' | 'sky' | 'city' | 'town';
}

/** 地图上只作点缀、暂不可进入的名城 */
export interface Landmark {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface PlaceVariant {
  from: number;
  name?: string;
  sub?: string;
}

export interface Place {
  id: string;
  name: string;
  sub?: string;
  x: number;
  y: number;
  region: string;
  /** 地图上的图标类型 */
  icon?: 'peak' | 'cloud' | 'gate' | 'house' | 'temple' | 'hall' | 'garden' | 'street' | 'dream';
  /** 自第几回起存在 / 至第几回止 */
  from?: number;
  until?: number;
  /** 随章回改变的名称与说明（取 from 不超过当前回的最后一项） */
  variants?: PlaceVariant[];
}

export interface Save {
  v: 1;
  current: number;
  done: Record<string, 1>;
  collected: Record<string, 1>;
  seen: Record<number, 1>;
  mode: 'baoyu' | 'free';
  /** 去过的地点（总图上点亮） */
  visited: Record<string, 1>;
  /** 当前所在地点 */
  at: string;
}

export interface ChapterText {
  ch: number;
  title: string;
  blocks: { t: 'p' | 'v'; s: string }[];
}
