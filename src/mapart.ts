/** 古地图底图：北在上；绢纸、回纹边框、山水、江河、城郭。区域是否“点亮”由 lit 决定（未到的显示为淡墨）。 */
import type { Place } from './types.ts';
import { LANDMARKS, REGIONS } from './data/maps.ts';

function rng(seed: number) {
  let r = seed;
  return () => (r = (r * 16807) % 2147483647) / 2147483647;
}

/** 墨线山峦：一座山 = 轮廓 + 几道皴 */
function hill(x: number, y: number, s: number, seed: number): string {
  const r = rng(seed);
  let c = '';
  for (let i = 0; i < 4; i++) c += `M${(x - 20 * s + r() * 40 * s).toFixed(0)} ${(y - 30 * s + r() * 20 * s).toFixed(0)} q${(4 * s).toFixed(0)} ${(12 * s).toFixed(0)} ${(-6 * s + r() * 12 * s).toFixed(0)} ${(22 * s).toFixed(0)} `;
  return `<path d="M${x - 60 * s} ${y} Q${x - 30 * s} ${y - 20 * s} ${x - 16 * s} ${y - 60 * s} Q${x} ${y - 84 * s} ${x + 14 * s} ${y - 58 * s} Q${x + 34 * s} ${y - 22 * s} ${x + 64 * s} ${y}Z" class="m-hill"/><path d="${c}" class="m-cun"/>`;
}
function tree(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" class="m-tree"><path d="M0 0 v-16" /><circle cy="-22" r="9"/><circle cx="-8" cy="-16" r="7"/><circle cx="8" cy="-16" r="7"/></g>`;
}
function wave(x: number, y: number, s = 1): string {
  return `<path d="M${x} ${y} q${10 * s} ${-8 * s} ${20 * s} 0 t${20 * s} 0 t${20 * s} 0" class="m-wave"/>`;
}
function cloudBand(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" class="m-cloud"><path d="M-70 8 Q-78 -14 -52 -16 Q-46 -38 -18 -30 Q4 -52 28 -30 Q58 -36 66 -12 Q88 -6 80 8 Q30 18 -20 12 Q-50 16 -70 8Z"/><path d="M-30 -2 q-10 -8 -2 -14 M16 -8 q-12 -10 0 -18" fill="none"/></g>`;
}
/** 城郭：城墙 + 门楼 */
function walls(x: number, y: number, w: number, h: number): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="m-wall"/><rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" class="m-wall2"/>
  ${[[x + w / 2, y], [x + w / 2, y + h], [x, y + h / 2], [x + w, y + h / 2]].map(([gx, gy]) => `<g transform="translate(${gx} ${gy})" class="m-gate"><rect x="-14" y="-10" width="28" height="12"/><path d="M-20 -10 L0 -26 L20 -10Z"/></g>`).join('')}`;
}
/** 地点小图标 */
export function icon(kind: Place['icon'] | undefined, x: number, y: number): string {
  const g = (b: string) => `<g transform="translate(${x} ${y})" class="m-icon">${b}</g>`;
  switch (kind) {
    case 'peak': return g('<path d="M-22 12 L-8 -14 L0 -2 L10 -20 L24 12Z"/>');
    case 'cloud': case 'dream': return g('<path d="M-22 10 Q-26 -4 -12 -4 Q-8 -18 6 -12 Q22 -14 22 2 Q28 10 16 12Z"/>');
    case 'gate': return g('<path d="M-22 12 V-8 H22 V12 M-26 -8 L0 -22 L26 -8M-8 12 V-2 H8 V12"/>');
    case 'temple': return g('<path d="M-20 12 V-4 H20 V12Z M-26 -4 L0 -22 L26 -4Z"/><circle cy="-26" r="3"/>');
    case 'hall': return g('<path d="M-22 12 V-2 H22 V12Z M-28 -2 Q-14 -6 0 -22 Q14 -6 28 -2Z"/>');
    case 'garden': return g('<path d="M-22 12 q4 -22 12 -4 q4 -24 12 -2 q4 -20 12 0 q4 -6 6 8Z"/>');
    case 'street': return g('<path d="M-22 12 V-4 H-4 V12Z M2 12 V-10 H22 V12Z"/>');
    default: return g('<path d="M-18 12 V-2 H18 V12Z M-24 -2 L0 -18 L24 -2Z"/>');
  }
}

export function mapBase(lit: (rid: string) => boolean): string {
  const r = rng(7);
  const border = [0, 1].map((k) => `<rect x="${20 + k * 14}" y="${20 + k * 14}" width="${1560 - k * 28}" height="${860 - k * 28}" class="m-frame${k}"/>`).join('');
  /* 回纹边饰 */
  let key = '';
  for (let x = 44; x < 1556; x += 22) key += `M${x} 44 h14 v14 h-8 v-8 M${x} 856 h14 v-14 h-8 v8 `;
  for (let y = 44; y < 856; y += 22) key += `M44 ${y} v14 h14 v-8 h-8 M1556 ${y} v14 h-14 v-8 h8 `;
  /* 海：东、南边缘 */
  const sea = `<path d="M1600 120 Q1500 260 1556 420 Q1480 560 1560 700 Q1500 800 1560 880 L1600 880Z" class="m-sea"/><path d="M880 880 Q1000 836 1100 870 L1100 880Z" class="m-sea"/>`;
  const waves = [[1530, 300], [1520, 460], [1530, 600], [1500, 760], [1460, 840], [980, 862]].map(([x, y]) => wave(x, y, 0.9)).join('');
  /* 长江 y≈610 自西向东入海；运河自神京南下经扬州、苏州 */
  const river = `<path d="M60 640 Q260 600 430 626 Q640 660 820 616 Q980 580 1140 560 Q1330 540 1560 580" class="m-river wide"/>`;
  const canal = `<path d="M690 560 Q700 600 760 640 Q900 640 960 560 Q1010 520 1020 520 Q1040 590 1060 640 Q1070 700 1110 740" class="m-river thin"/>`;
  const taihu = `<path d="M1180 700 q-40 -14 -50 24 q-8 40 40 54 q56 10 74 -24 q10 -34 -26 -50 q-20 -10 -38 -4Z" class="m-lake"/><text x="1190" y="760" class="m-note">太湖</text>`;
  const lakeCanal = `<path d="M1100 740 q30 -10 40 4" class="m-river thin"/>`;
  /* 山 */
  let hills = '';
  [[90, 330, 1.2], [180, 300, 1.5], [290, 330, 1.1], [90, 470, 1.3], [350, 520, 1.1], [150, 560, 1.4], [260, 560, 1.0], [400, 400, 1.0]].forEach(([x, y, s], i) => (hills += hill(x, y, s, 11 + i)));
  [[430, 140, 1.4], [520, 130, 1.1], [330, 170, 1.0], [100, 180, 1.2], [1000, 440, 0.9], [1110, 450, 0.7], [1480, 490, 0.8], [950, 840, 0.7], [1400, 860, 0.7], [610, 800, 1.0], [720, 790, 0.8], [220, 760, 1.1], [330, 780, 0.9]].forEach(([x, y, s], i) => (hills += hill(x, y, s, 31 + i)));
  /* 树丛 */
  let trees = '';
  for (let i = 0; i < 46; i++) {
    const x = 70 + r() * 1440, y = 70 + r() * 780;
    if ((y > 580 && y < 680) || x > 1520) continue;
    trees += tree(x, y, 0.7 + r() * 0.5);
  }
  /* 云带（太虚幻境一带） */
  const clouds = [[1060, 80, 1.1], [1200, 60, 1.3], [1380, 90, 1.2], [1500, 130, 1], [1130, 210, 1.2], [1360, 230, 1.3], [940, 130, 1], [680, 90, 1.2], [880, 80, 0.9], [760, 170, 1]].map(([x, y, s]) => cloudBand(x, y, s)).join('');
  /* 神京城郭与名城 */
  const city = walls(490, 290, 400, 290);
  const landmarks = LANDMARKS.map((l) => `<g class="m-land"><circle cx="${l.x}" cy="${l.y}" r="9"/><text x="${l.x}" y="${l.y + 28}" text-anchor="middle">${l.name}</text></g>`).join('');
  /* 姑苏城（阊门一带）*/
  const gusu = `<path d="M1030 650 q0 -50 60 -56 q70 -4 160 0 q60 6 60 56 q0 60 -70 66 q-90 6 -150 0 q-60 -8 -60 -66Z" class="m-wall3"/>`;
  /* 指南针与图签 */
  const compass = `<g transform="translate(130 760)" class="m-compass"><circle r="52"/><path d="M0 -52 L8 0 L0 52 L-8 0Z"/><path d="M-52 0 L0 -8 L52 0 L0 8Z"/><text y="-60" text-anchor="middle">北</text><text y="78" text-anchor="middle">南</text><text x="-64" y="8" text-anchor="middle">西</text><text x="64" y="8" text-anchor="middle">东</text></g>`;
  const title = `<g transform="translate(800 70)"><rect x="-150" y="-30" width="300" height="60" class="m-cart"/><text y="12" text-anchor="middle" class="m-title">红楼梦 · 舆地图</text></g>`;
  const wash = REGIONS.map((rg) => {
    const on = lit(rg.id);
    return `<g class="region ${on ? 'lit' : ''} ${rg.kind}"><ellipse cx="${rg.x + rg.w / 2}" cy="${rg.y + rg.h / 2}" rx="${rg.w / 2}" ry="${rg.h / 2}" class="m-wash"/><text class="region-name" x="${rg.x + rg.w / 2}" y="${rg.y + rg.h + 30}" text-anchor="middle">${rg.name}</text></g>`;
  }).join('');
  return `<rect x="-400" y="-400" width="2400" height="1700" class="world-bg"/><rect width="1600" height="900" class="m-paper"/>${wash}${sea}${waves}${river}${canal}${lakeCanal}${taihu}${clouds}${hills}${trees}${city}${gusu}${landmarks}${compass}${title}<path d="${key}" class="m-key"/>${border}`;
}
