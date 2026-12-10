/**
 * 场景插画（SVG，坐标 1600×900），手绘水墨淡彩风格。
 *
 * - 每个场景由若干图层组成：'*' 为底图（始终显示），其余图层由旁白的 show 逐步打开。
 * - 手绘感来自：位移滤镜（线条微微抖动）、墨线勾边、淡彩渐变、皴法笔触；宣纸纹理在 CSS 里叠加。
 * - 器物与服饰参照《红楼梦》的时代背景：清代江南民居与京城贵族府邸，士人方巾长衫，
 *   僧人袈裟念珠，道士道冠拂尘，丫鬟双丫髻袄裙，官员乌纱圆领，衙役红黑帽。
 * - 若 public/art/<场景id>.webp（或 .jpg/.png）存在，会直接用手绘原图替换这里的矢量画，见 main.ts。
 */

let uid = 0;

/** 勾边：墨线，略透明 */
const O = 'stroke="#2b221b" stroke-opacity=".62" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const OT = 'stroke="#2b221b" stroke-opacity=".5" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';

const L = (name: string, body: string, u = 0) =>
  `<g class="layer${name === '*' ? ' on' : ''}" data-l="${name}"${u ? ` filter="url(#hd${u})"` : ''}>${body}</g>`;

function rng(seed: number) {
  let r = seed;
  return () => (r = (r * 16807) % 2147483647) / 2147483647;
}

/* ───────────── 通用元素 ───────────── */

/** 远山：连绵山脊 + 皴法短笔触 */
function mount(y: number, amp: number, seed: number, fill: string, op = 1, step = 120): string {
  const rnd = rng(seed);
  const pts: [number, number][] = [];
  for (let x = -40; x <= 1640; x += step) pts.push([x, y - rnd() * amp]);
  let d = `M-40 900 L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    d += ` Q${px + step * 0.5} ${Math.min(py, yy) - amp * 0.3} ${x} ${yy}`;
  }
  d += ' L1640 900Z';
  let cun = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, yy] = pts[i];
    for (let k = 0; k < 4; k++) {
      const cx = x + rnd() * step, cy = yy + 14 + rnd() * amp * 0.7;
      cun += `M${cx.toFixed(0)} ${cy.toFixed(0)} q${(rnd() * 10 - 3).toFixed(0)} ${(10 + rnd() * 14).toFixed(0)} ${(rnd() * 8 - 2).toFixed(0)} ${(18 + rnd() * 12).toFixed(0)} `;
    }
  }
  return `<path d="${d}" fill="${fill}" opacity="${op}"/><path d="${cun}" fill="none" stroke="#2b221b" stroke-opacity="${(op * 0.22).toFixed(2)}" stroke-width="2" stroke-linecap="round"/>`;
}

function stars(n: number, seed: number, maxY: number): string {
  const rnd = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${(rnd() * 1600) | 0}" cy="${(rnd() * maxY) | 0}" r="${(rnd() * 1.8 + 0.5).toFixed(1)}" fill="#fff" opacity="${(rnd() * 0.6 + 0.3).toFixed(2)}"/>`;
  }
  return s;
}

/** 祥云：团云加卷云纹 */
function cloud(x: number, y: number, s: number, fill = '#fff', op = 0.85): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><g class="drift">
    <path d="M-110 8 Q-120 -22 -84 -24 Q-76 -52 -36 -44 Q-6 -74 34 -46 Q76 -58 90 -22 Q124 -16 112 8 Q60 22 -10 16 Q-70 22 -110 8Z" fill="${fill}" ${OT}/>
    <path d="M-60 -6 q-16 -10 -4 -20 q12 -6 14 6 M10 -14 q-18 -14 0 -26 q16 -6 18 8 M64 -4 q-12 -8 -2 -16 q10 -4 12 4" fill="none" ${OT}/>
  </g></g>`;
}

/** 云海：低处的横向云带 */
function seaOfClouds(y: number, seed: number, fill = '#fff', op = 0.7): string {
  const rnd = rng(seed);
  let s = '';
  for (let i = 0; i < 9; i++) s += cloud(60 + i * 190 + rnd() * 60, y + rnd() * 40, 1.1 + rnd() * 0.9, fill, op);
  return s;
}

/** 松：虬曲树干 + 松针团 */
function pine(x: number, y: number, s: number, fill = '#33503f'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <path d="M-12 0 Q-30 -90 -4 -150 Q18 -200 0 -270 L12 -270 Q30 -200 8 -148 Q-14 -90 14 0Z" fill="#4a3526"/>
    <path d="M-2 -150 Q-60 -170 -96 -150" fill="none" stroke="#4a3526" stroke-width="9"/>
    <path d="M4 -200 Q60 -214 96 -190" fill="none" stroke="#4a3526" stroke-width="9"/>
    ${[[-100, -156, 76], [92, -194, 80], [-6, -286, 84], [-46, -230, 62], [50, -250, 60]].map(([cx, cy, r]) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.36}" fill="${fill}"/>`).join('')}
    ${[[-100, -156], [92, -194], [-6, -286]].map(([cx, cy]) => `<path d="M${cx - 50} ${cy} l16 -10 M${cx - 20} ${cy - 6} l12 -12 M${cx + 14} ${cy - 4} l14 -10 M${cx + 40} ${cy} l16 -8" stroke="#1f3328" stroke-width="2" fill="none"/>`).join('')}
  </g>`;
}

/** 太湖石：瘦、皱、漏、透 */
function taihu(x: number, y: number, s: number, fill = '#9a9a94'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <path d="M-70 0 Q-92 -60 -60 -110 Q-76 -150 -30 -190 Q-6 -232 30 -196 Q66 -170 46 -120 Q86 -70 62 0Z" fill="${fill}"/>
    <ellipse cx="-14" cy="-120" rx="12" ry="22" fill="#3a3a38" opacity=".8"/><ellipse cx="22" cy="-70" rx="10" ry="16" fill="#3a3a38" opacity=".8"/><ellipse cx="-30" cy="-50" rx="8" ry="12" fill="#3a3a38" opacity=".7"/>
    <path d="M-50 -150 q10 10 4 24 M30 -170 q-8 12 0 22 M40 -100 q-10 8 -6 20 M-56 -80 q10 4 8 18" fill="none" ${OT}/>
  </g>`;
}

/** 芭蕉 */
function banana(x: number, y: number, s: number): string {
  const leaf = (a: number, l: number) => `<g transform="rotate(${a})"><path d="M0 0 Q${l * 0.5} -${l * 0.18} ${l} 0 Q${l * 0.5} ${l * 0.2} 0 0Z" fill="#7fae6b" ${OT}/><path d="M0 0 L${l} 0" stroke="#3f6a3a" stroke-width="2"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0 Q-2 -90 0 -150" stroke="#6f8f5a" stroke-width="12" stroke-linecap="round" fill="none"/>
    <g transform="translate(0 -150)"><g class="sway">${leaf(-70, 150)}${leaf(-110, 140)}${leaf(-30, 140)}${leaf(-150, 120)}${leaf(10, 120)}</g></g></g>`;
}

/** 海棠花枝 */
function blossom(x: number, y: number, s: number, color = '#e87c9a'): string {
  const rnd = rng(Math.abs(x * 7 + y) | 1);
  let d = '';
  for (let i = 0; i < 14; i++) {
    const cx = (rnd() - 0.5) * 150, cy = (rnd() - 0.5) * 90;
    d += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(8 + rnd() * 8).toFixed(0)}" fill="${color}" opacity=".9"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 60 Q-30 20 20 -10 Q60 -30 90 -50 M-20 30 Q-10 0 -30 -30" stroke="#4a3526" stroke-width="6" fill="none"/>${d}</g>`;
}

function crane(x: number, y: number, s: number, flip = false): string {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="bob" ${OT}>
    <path d="M-60 6 Q-10 -34 46 -8 Q90 -26 118 -64 Q84 4 46 20 Q-4 40 -60 6Z" fill="#fbf8ef"/>
    <path d="M-44 4 Q-96 -26 -150 -56 Q-96 -4 -34 18Z" fill="#fbf8ef"/>
    <path d="M40 -8 Q76 -54 108 -92 Q76 -38 34 4Z" fill="#2c2c2c"/>
    <path d="M118 -64 L176 -66 L122 -54Z" fill="#c8503e"/><path d="M-60 6 L-118 40 M-52 12 L-104 52" stroke="#4a3526" stroke-width="3" fill="none"/>
  </g></g>`;
}

/** 红灯笼（可摇） */
function lantern(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway"><line y1="-34" y2="0" stroke="#4a362a" stroke-width="2"/>
    <path d="M-6 0 h12 l4 6 h-20Z" fill="#7a4a1a"/><ellipse cy="26" rx="24" ry="28" fill="#c63b2e" ${O}/>
    <path d="M-24 26 Q0 44 24 26 M-24 26 Q0 8 24 26 M0 -2 V54" fill="none" stroke="#7a1d14" stroke-width="2" opacity=".7"/>
    <rect x="-9" y="52" width="18" height="7" fill="#7a4a1a"/><path d="M0 59 v22 M-5 59 v16 M5 59 v16" stroke="#e8b04a" stroke-width="3"/></g></g>`;
}

/** 宫灯（六角，贵族府邸） */
function palaceLantern(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway"><line y1="-40" y2="0" stroke="#4a362a" stroke-width="2"/>
    <path d="M-30 0 L30 0 L24 -8 L-24 -8Z" fill="#c9a24a" ${OT}/><path d="M-28 0 L28 0 L34 60 L-34 60Z" fill="#d94a3a" ${O}/>
    <path d="M-10 0 L-12 60 M10 0 L12 60" stroke="#c9a24a" stroke-width="3"/><path d="M-34 60 h68 l-6 8 h-56Z" fill="#c9a24a" ${OT}/>
    <path d="M-20 68 v34 M-8 68 v44 M4 68 v38 M16 68 v44" stroke="#d94a3a" stroke-width="3"/><circle cx="0" cy="30" r="10" fill="#ffe9a8" opacity=".7"/></g></g>`;
}

/** 门前挑的酒旗 */
function wineFlag(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><line x1="0" y1="0" x2="0" y2="-210" stroke="#5b4636" stroke-width="7"/><g class="sway"><path d="M0 -206 h70 v90 h-70Z" fill="#f2e6b8" ${O}/>
    <text x="35" y="-140" text-anchor="middle" font-size="46" font-family="serif" fill="#7a2a24">酒</text></g></g>`;
}

/** 窗格纹样：冰裂 / 万字 / 方格 */
function lattice(x: number, y: number, w: number, h: number, kind: 'grid' | 'bing' | 'wan' = 'grid'): string {
  let g = '';
  if (kind === 'grid') {
    for (let i = 1; i < 5; i++) g += `M${x + (w * i) / 5} ${y} v${h} `;
    for (let j = 1; j < 7; j++) g += `M${x} ${y + (h * j) / 7} h${w} `;
  } else if (kind === 'bing') {
    const rnd = rng(Math.floor(x + y) | 1);
    for (let i = 0; i < 16; i++) {
      const ax = x + rnd() * w, ay = y + rnd() * h;
      g += `M${ax.toFixed(0)} ${ay.toFixed(0)} L${(x + rnd() * w).toFixed(0)} ${(y + rnd() * h).toFixed(0)} `;
    }
  } else {
    // 菱花：斜向交叉的菱形格
    const n = Math.max(3, Math.round(w / 26));
    for (let i = -n; i <= n * 2; i++) {
      const x0 = x + (w * i) / n;
      g += `M${x0.toFixed(0)} ${y} L${(x0 + h * 0.55).toFixed(0)} ${y + h} M${x0.toFixed(0)} ${y + h} L${(x0 + h * 0.55).toFixed(0)} ${y} `;
    }
    g = g.replace(/M-?\d+ \d+ L-?\d+ \d+/g, (m) => m); // 超出范围的线由外层 clip 裁掉
    return `<clipPath id="lc${Math.abs(x * 31 + y * 17) | 0}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><path d="${g}" clip-path="url(#lc${Math.abs(x * 31 + y * 17) | 0})" stroke="#5b2f22" stroke-width="3" fill="none"/>`;
  }
  return `<path d="${g}" stroke="#5b2f22" stroke-width="3" fill="none"/>`;
}

/* ───────────── 人物 ───────────── */

type Kind = 'scholar' | 'monk' | 'daoist' | 'maid' | 'official' | 'servant' | 'guard' | 'lady';
interface Person {
  robe: string;
  trim?: string;
  arms?: 'up' | 'hold';
  staff?: boolean;
  whisk?: boolean;
  flip?: boolean;
  ragged?: boolean;
  baby?: boolean;
  cls?: string;
}

/** 长袍人物：脚在 (x,y)，身高约 230*s。按 kind 画不同的发式、冠帽与衣饰。 */
function person(x: number, y: number, s: number, k: Kind, o: Person): string {
  const skin = '#ecd2b0';
  const trim = o.trim ?? '#3b3532';
  const sx = o.flip ? -s : s;
  const barefoot = k === 'monk' || (k === 'daoist' && o.ragged);
  const skirt = k === 'maid' || k === 'lady';
  const body = skirt
    ? `<path d="M-40 0 Q-44 -50 -22 -96 L22 -96 Q44 -50 40 0Z" fill="${trim}" ${O}/><path d="M-20 0 L-14 -92 M0 0 V-94 M20 0 L14 -92" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
       <path d="M-28 -90 Q-34 -140 -22 -170 Q0 -180 22 -170 Q34 -140 28 -90Z" fill="${o.robe}" ${O}/>`
    : `<path d="M-30 0 Q-38 -90 -26 -168 Q0 -182 26 -168 Q38 -90 30 0Z" fill="${o.robe}" ${O}/><path d="M-30 0 L30 0 L31 -14 L-31 -14Z" fill="#000" opacity=".12"/>
       <path d="M-14 -40 q4 -30 -2 -60 M12 -30 q-3 -26 4 -52" stroke="#000" stroke-opacity=".15" stroke-width="2" fill="none"/>`;
  let cassock = '';
  if (k === 'monk')
    cassock = `<path d="M-26 -168 L26 -92 L26 -60 L-26 -140Z" fill="#b8742f" ${O}/><path d="M-6 -130 l22 24 M-14 -150 l30 32" stroke="#6b3d12" stroke-width="2"/>${o.ragged ? '<path d="M-20 -60 l8 8 M10 -80 l8 6 M-10 -110 l6 10" stroke="#3b2a1a" stroke-width="3"/>' : ''}`;
  const collar = k === 'lady' || k === 'maid' ? '' : `<path d="M-10 -172 L2 -130 L13 -172Z" fill="#f3ead3" ${OT}/>`;
  const belt = k === 'lady' || k === 'maid' || k === 'monk' ? '' : `<rect x="-29" y="-104" width="58" height="9" fill="${k === 'official' ? '#d9b44a' : trim}" ${OT}/>`;
  const sleeve = (m: number) => `<path d="M${m * 24} -166 Q${m * 54} -140 ${m * 50} -80 L${m * 32} -76 Q${m * 30} -126 ${m * 18} -150Z" fill="${o.robe}" ${O}/>`;
  let arms = sleeve(-1) + sleeve(1);
  if (o.arms === 'up')
    arms = `<path d="M-18 -166 Q-62 -190 -52 -256 L-36 -252 Q-42 -204 -6 -150Z" fill="${o.robe}" ${O}/><path d="M18 -166 Q62 -190 52 -256 L36 -252 Q42 -204 6 -150Z" fill="${o.robe}" ${O}/><circle cx="-44" cy="-260" r="9" fill="${skin}" ${OT}/><circle cx="44" cy="-260" r="9" fill="${skin}" ${OT}/>`;
  else if (o.arms === 'hold')
    arms = `<path d="M-24 -164 Q-50 -130 -26 -100 L14 -104 Q6 -124 -4 -140Z" fill="${o.robe}" ${O}/><path d="M24 -164 Q50 -130 26 -100 L-6 -98 Q4 -120 6 -140Z" fill="${o.robe}" ${O}/>`;
  const head = `<ellipse cx="0" cy="-192" rx="17" ry="19" fill="${skin}" ${O}/><path d="M-9 -194 q3 -3 6 0 M3 -194 q3 -3 6 0 M-3 -182 q3 2 6 0" stroke="#2b221b" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  let hat = '';
  switch (k) {
    case 'scholar':
      hat = `<path d="M-17 -204 L-15 -232 L15 -232 L17 -204 Q0 -212 -17 -204Z" fill="#2c3040" ${O}/><path d="M-4 -206 q-6 20 -4 40 M6 -206 q8 18 6 36" stroke="#2c3040" stroke-width="5" fill="none"/>`;
      break;
    case 'official':
      hat = `<path d="M-18 -206 L-14 -236 L14 -236 L18 -206Z" fill="#1d1d22" ${O}/><ellipse cx="-34" cy="-224" rx="20" ry="6" fill="#1d1d22" ${OT}/><ellipse cx="34" cy="-224" rx="20" ry="6" fill="#1d1d22" ${OT}/>`;
      break;
    case 'monk':
      hat = `<path d="M-6 -208 l3 3 M8 -204 l3 3 M-10 -200 l3 3 M2 -212 l3 3" stroke="#a65d3a" stroke-width="3"/><path d="M-22 -150 Q0 -130 22 -150" fill="none" stroke="#5a3a1c" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round"/>`;
      break;
    case 'daoist':
      hat = o.ragged
        ? `<path d="M-19 -196 Q-30 -228 -6 -230 Q20 -234 20 -196 Q10 -216 -4 -214 Q-16 -212 -19 -196Z" fill="#2a211c"/><path d="M-22 -200 q-12 14 -6 34 M20 -200 q14 12 8 32 M0 -232 q6 -14 16 -12" stroke="#2a211c" stroke-width="4" fill="none"/>`
        : `<path d="M-14 -206 L-12 -226 L12 -226 L14 -206Z" fill="#d9b44a" ${OT}/><path d="M-10 -226 L0 -244 L10 -226Z" fill="#d9b44a" ${OT}/><path d="M-19 -196 Q-20 -210 -14 -206" stroke="#2a211c" stroke-width="5" fill="none"/>`;
      break;
    case 'maid':
      hat = `<path d="M-18 -196 Q0 -226 18 -196 Q0 -208 -18 -196Z" fill="#1f1a18" ${OT}/><circle cx="-18" cy="-214" r="11" fill="#1f1a18" ${OT}/><circle cx="18" cy="-214" r="11" fill="#1f1a18" ${OT}/><path d="M-18 -224 l-4 -8 M18 -224 l4 -8" stroke="#c63b2e" stroke-width="4"/>`;
      break;
    case 'lady':
      hat = `<path d="M-19 -196 Q-24 -236 0 -240 Q24 -236 19 -196 Q0 -212 -19 -196Z" fill="#1f1a18" ${OT}/><path d="M-4 -238 l14 -14 M2 -236 l22 -6" stroke="#d9b44a" stroke-width="4"/>`;
      break;
    case 'guard':
      hat = `<path d="M-16 -206 L-12 -238 L12 -238 L16 -206Z" fill="#b02f27" ${O}/><path d="M-16 -206 h32 v8 h-32Z" fill="#1d1d22" ${OT}/><path d="M0 -238 q6 -16 14 -10" stroke="#b02f27" stroke-width="5" fill="none"/>`;
      break;
    default:
      hat = `<path d="M-17 -204 Q0 -230 17 -204 Z" fill="#3b3a3c" ${O}/>`;
  }
  const feet = barefoot
    ? `<ellipse cx="-12" cy="3" rx="11" ry="5" fill="${skin}" ${OT}/><ellipse cx="12" cy="3" rx="11" ry="5" fill="${skin}" ${OT}/>`
    : `<path d="M-26 0 q-2 -6 10 -6 h8 q2 6 -2 10 h-16Z M26 0 q2 -6 -10 -6 h-8 q-2 6 2 10 h16Z" fill="#26211f" ${OT}/>`;
  const staff = o.staff ? `<line x1="54" y1="-228" x2="46" y2="4" stroke="#6b4a2f" stroke-width="6" stroke-linecap="round"/><path d="M54 -228 q10 -14 22 -4" stroke="#6b4a2f" stroke-width="5" fill="none"/>` : '';
  const whisk = o.whisk ? `<path d="M30 -100 l34 -50" stroke="#6b4a2f" stroke-width="4"/><path d="M62 -148 q30 -6 34 40 M62 -148 q20 10 14 44 M62 -148 q-6 20 -10 40" fill="none" stroke="#f4efe4" stroke-width="4"/>` : '';
  const baby = o.baby ? `<ellipse cx="2" cy="-118" rx="22" ry="16" fill="#f4cfd0" ${O}/><circle cx="-12" cy="-124" r="10" fill="${skin}" ${OT}/>` : '';
  const hair = k === 'lady' ? `<path d="M-24 -192 Q-30 -236 0 -238 Q30 -236 24 -192 L34 -80 Q10 -110 0 -140 Q-10 -110 -34 -80Z" fill="#1f1a18" ${OT}/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${sx} ${s})"><g class="${o.cls ?? ''}">
    ${hair}${feet}${body}${cassock}${collar}${belt}${arms}${baby}${staff}${whisk}${head}${hat}
  </g></g>`;
}

/* ───────────── 建筑与物件 ───────────── */

/** 歇山顶殿宇：台基、红柱、格扇、斗拱、飞檐、鸱吻 */
function hall(x: number, y: number, s: number, o: { w?: number; roof?: string; col?: string; plaque?: string; wall?: string } = {}): string {
  const w = o.w ?? 320, h = w / 2;
  const col = o.col ?? '#a8362c', roof = o.roof ?? '#3d4047';
  const cols = [-h + 14, -h / 3, h / 3, h - 14];
  const tiles = (x1: number, x2: number, y1: number, y2: number, n: number) =>
    Array.from({ length: n }, (_, i) => `<line x1="${x1 + ((x2 - x1) * i) / n}" y1="${y1}" x2="${x1 + ((x2 - x1) * i) / n}" y2="${y2}" stroke="#000" stroke-opacity=".28" stroke-width="2"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <rect x="${-h - 30}" y="-26" width="${w + 60}" height="26" fill="#d4cdbc"/><rect x="${-h - 18}" y="-40" width="${w + 36}" height="14" fill="#e4dece"/>
    <path d="M-44 0 h88 M-36 -10 h72 M-28 -20 h56" stroke="#9a9484" stroke-width="3" fill="none"/>
    <rect x="${-h}" y="-186" width="${w}" height="146" fill="${o.wall ?? '#4a2a22'}"/>
    ${[0, 1, 2].map((i) => `<rect x="${cols[i] + 12}" y="-176" width="${cols[i + 1] - cols[i] - 14}" height="130" fill="#ead9a8" opacity=".92" stroke="none"/>${lattice(cols[i] + 12, -176, cols[i + 1] - cols[i] - 14, 130, i === 1 ? 'wan' : 'grid')}`).join('')}
    ${cols.map((c) => `<rect x="${c - 8}" y="-190" width="16" height="152" fill="${col}"/>`).join('')}
    <rect x="${-h - 6}" y="-206" width="${w + 12}" height="20" fill="#2f6258"/>${Array.from({ length: Math.floor(w / 30) }, (_, i) => `<circle cx="${-h + 10 + i * 30}" cy="-196" r="5" fill="#e8c862" stroke="none"/>`).join('')}
    ${Array.from({ length: Math.floor(w / 26) }, (_, i) => `<path d="M${-h + i * 26} -206 l5 -14 h12 l5 14Z" fill="#9a5a30"/>`).join('')}
    <path d="M${-h - 78} -196 Q${-h - 40} -204 ${-h + 8} -250 L${h - 8} -250 Q${h + 40} -204 ${h + 78} -196 L${h + 60} -182 Q${h + 14} -196 ${h - 6} -226 L${-h + 6} -226 Q${-h - 14} -196 ${-h - 60} -182Z" fill="${roof}"/>
    ${tiles(-h + 10, h - 10, -246, -230, Math.floor(w / 18))}
    <path d="M${-h + 24} -250 Q${-h + 40} -270 ${-h + 80} -300 L${h - 80} -300 Q${h - 40} -270 ${h - 24} -250Z" fill="${roof}"/>
    <path d="M${-h + 70} -300 Q${-h + 40} -312 ${-h + 36} -334 Q${-h + 56} -322 ${-h + 84} -314Z M${h - 70} -300 Q${h - 40} -312 ${h - 36} -334 Q${h - 56} -322 ${h - 84} -314Z" fill="#d9b44a"/>
    ${o.plaque ? `<rect x="-40" y="-246" width="80" height="38" fill="#2a1a12" stroke="#d9b44a" stroke-width="3"/><text x="0" y="-219" text-anchor="middle" font-size="24" font-family="serif" fill="#e8c862" letter-spacing="2" stroke="none">${o.plaque}</text>` : ''}
  </g>`;
}

/** 江南民居：白墙黛瓦，马头墙 */
function jiangnanHouse(x: number, y: number, s: number, o: { w?: number; wall?: string; door?: boolean } = {}): string {
  const w = o.w ?? 220, h = w / 2;
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <path d="M${-h} 0 V-150 L${-h + 30} -150 L${-h + 30} -170 L${-h + 60} -170 L${-h + 60} -190 L${-h + 90} -190 L${h - 90} -190 L${h - 60} -190 L${h - 60} -170 L${h - 30} -170 L${h - 30} -150 L${h} -150 V0Z" fill="${o.wall ?? '#f1ebdb'}"/>
    <path d="M${-h - 14} -150 Q${-h + 20} -154 ${-h + 40} -176 L${h - 40} -176 Q${h - 20} -154 ${h + 14} -150 L${h + 4} -138 Q${h - 30} -146 ${h - 44} -160 L${-h + 44} -160 Q${-h + 30} -146 ${-h - 4} -138Z" fill="#3f4147"/>
    ${Array.from({ length: Math.floor(w / 14) }, (_, i) => `<line x1="${-h + 40 + i * 14}" y1="-174" x2="${-h + 40 + i * 14}" y2="-160" stroke="#000" stroke-opacity=".3"/>`).join('')}
    <rect x="${-h + 24}" y="-122" width="46" height="46" fill="#5b4636"/>${lattice(-h + 24, -122, 46, 46, 'bing')}
    ${o.door === false ? '' : `<rect x="-24" y="-92" width="48" height="92" fill="#4a362a"/><path d="M-30 -96 h60" stroke="#2f2a26" stroke-width="8"/><circle cx="-8" cy="-44" r="4" fill="#d9b44a" stroke="none"/><circle cx="8" cy="-44" r="4" fill="#d9b44a" stroke="none"/>`}
    <path d="M${-h} -6 h${w}" stroke="#a9a496" stroke-width="10"/>
  </g>`;
}

/** 石拱桥 */
function archBridge(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <path d="M-240 20 L-240 -24 Q-170 -30 -120 -80 Q0 -150 120 -80 Q170 -30 240 -24 L240 20Z" fill="#b8b2a2"/>
    <path d="M-110 20 Q0 -100 110 20Z" fill="#5f8c8a" opacity=".85"/>
    <path d="M-170 -34 Q0 -190 170 -34" fill="none" stroke="#8d877a" stroke-width="12"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${-200 + i * 40}" y="${-60 - Math.sin(((i + 0.5) / 11) * Math.PI) * 84}" width="8" height="26" fill="#d4cdbc"/>`).join('')}
    <path d="M-170 -40 Q0 -200 170 -40" fill="none" stroke="#d4cdbc" stroke-width="7"/>
  </g>`;
}

/** 乌篷船 */
function boat(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob" ${O}>
    <path d="M-130 0 Q-110 30 -60 32 L60 32 Q120 30 140 -6 Q80 6 0 6 Q-70 6 -130 0Z" fill="#2c2420"/>
    <path d="M-60 0 Q-60 -56 0 -60 Q60 -56 60 0Z" fill="#3b3430"/><path d="M-30 -2 V-50 M0 -2 V-58 M30 -2 V-50" stroke="#6b5a48" stroke-width="2" fill="none"/>
    <line x1="150" y1="-70" x2="104" y2="30" stroke="#6b4a2f" stroke-width="5"/>
  </g></g>`;
}

/** 屏风 */
function screen(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    ${[0, 1, 2].map((i) => `<rect x="${i * 110 - 165}" y="-300" width="104" height="300" fill="#f2e8c8"/><rect x="${i * 110 - 165}" y="-300" width="104" height="300" fill="none" stroke="#5b2f22" stroke-width="8"/>`).join('')}
    <path d="M-150 -90 Q-110 -150 -70 -110 Q-40 -190 0 -130 Q50 -200 100 -120 Q130 -150 150 -100" fill="none" stroke="#6f8c86" stroke-width="12" stroke-opacity=".6"/>
    <path d="M-150 -60 Q-90 -80 -20 -60 Q60 -80 150 -56 V-10 H-150Z" fill="#8fb0a4" opacity=".5" stroke="none"/>
    <path d="M-30 -200 l60 0 M-20 -230 l40 0" stroke="#9a4a3a" stroke-width="4" opacity=".7"/>
    <rect x="-175" y="-4" width="350" height="14" fill="#5b2f22"/>
  </g>`;
}

/** 书案与文房四宝 */
function desk(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <rect x="-210" y="-120" width="420" height="22" fill="#6b3d22"/><rect x="-190" y="-98" width="22" height="98" fill="#5b3220"/><rect x="168" y="-98" width="22" height="98" fill="#5b3220"/>
    <rect x="-170" y="-90" width="340" height="14" fill="#7a4a2a"/>
    <rect x="-150" y="-146" width="110" height="26" fill="#3f5a7a"/><rect x="-146" y="-168" width="104" height="22" fill="#a4302a"/><rect x="-142" y="-186" width="96" height="18" fill="#e8dcc0"/>
    <rect x="60" y="-132" width="70" height="12" fill="#2f2a26"/><path d="M60 -132 q35 -14 70 0" fill="#3a3430"/>
    <path d="M10 -120 l0 -56 q-12 -10 -22 0 M24 -120 l4 -60 M-4 -120 l-10 -50" stroke="#6b3d22" stroke-width="5" fill="none"/><rect x="-6" y="-134" width="38" height="14" fill="#c9a24a"/>
    <rect x="140" y="-150" width="46" height="30" fill="#d9c9a0"/><path d="M143 -150 h40" stroke="#3a3430"/>
    <path d="M-200 -118 q-24 -2 -26 18 q2 12 18 12" fill="#f2e8c8"/>
  </g>`;
}

/** 香炉与青烟 */
function censer(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}><path d="M-34 0 L34 0 L28 -34 Q0 -48 -28 -34Z" fill="#b08a3a"/><path d="M-40 -34 h80 v8 h-80Z" fill="#8a6a28"/><path d="M-26 0 l-8 18 M26 0 l8 18" stroke="#8a6a28" stroke-width="7"/>
    <path class="smoke-up" d="M0 -48 Q-24 -90 0 -130 Q22 -170 -4 -210" fill="none" stroke="#8c8478" stroke-width="6" stroke-opacity=".5" stroke-linecap="round"/></g>`;
}

/** 博古架 */
function bogu(x: number, y: number, s: number): string {
  const vase = (cx: number, cy: number, c: string) => `<path d="M${cx - 8} ${cy} Q${cx - 22} ${cy - 20} ${cx - 8} ${cy - 40} L${cx - 6} ${cy - 54} h12 L${cx + 8} ${cy - 40} Q${cx + 22} ${cy - 20} ${cx + 8} ${cy}Z" fill="${c}" ${OT}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}><rect x="-150" y="-380" width="300" height="380" fill="#5b3220"/><rect x="-140" y="-370" width="280" height="360" fill="#3a2418"/>
    ${[-250, -125].map((yy) => `<rect x="-140" y="${yy}" width="280" height="10" fill="#7a4a2a"/>`).join('')}
    <path d="M-40 -370 v360 M60 -250 v240 M-90 -370 v120" stroke="#7a4a2a" stroke-width="8"/>
    ${vase(-100, -258, '#6f9bb0')}${vase(10, -258, '#c8503e')}${vase(100, -258, '#e8dcc0')}${vase(-90, -134, '#d9b44a')}${vase(40, -134, '#6f9a66')}
    <rect x="70" y="-160" width="60" height="30" fill="#e8dcc0"/><rect x="74" y="-186" width="52" height="26" fill="#3f5a7a"/><rect x="-100" y="-20" width="80" height="12" fill="#a4302a"/><rect x="-96" y="-44" width="72" height="22" fill="#e8dcc0"/>
  </g>`;
}

/** 牌坊：须弥座、四柱三楼、琉璃瓦、抱鼓石 */
function pailou(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    ${[-190, -64, 64, 190].map((c) => `<rect x="${c - 16}" y="-290" width="32" height="290" fill="#efe9dc"/><rect x="${c - 22}" y="-30" width="44" height="30" fill="#d4cdbc"/><path d="M${c - 22} -30 q-26 4 -26 30 h26Z M${c + 22} -30 q26 4 26 30 h-26Z" fill="#cfc8b8"/>`).join('')}
    <rect x="-212" y="-300" width="424" height="22" fill="#c9c2ac"/><rect x="-80" y="-340" width="160" height="22" fill="#c9c2ac"/>
    <path d="M-250 -300 Q-206 -304 -178 -340 L-76 -340 Q-70 -304 -60 -300 L-60 -286 L-250 -286Z M60 -300 Q70 -304 76 -340 L178 -340 Q206 -304 250 -300 L250 -286 L60 -286Z" fill="#3e8f7a"/>
    <path d="M-106 -340 Q-70 -350 -50 -400 L50 -400 Q70 -350 106 -340 L106 -322 L-106 -322Z" fill="#3e8f7a"/>
    <path d="M-50 -400 q10 -22 22 -14 M50 -400 q-10 -22 -22 -14" fill="none" stroke="#d9b44a" stroke-width="6"/>
    <rect x="-52" y="-318" width="104" height="104" fill="#f2ead0" stroke="#7c4a3a" stroke-width="4"/>
    <text x="0" y="-300" text-anchor="middle" font-size="30" font-family="serif" fill="#7a2a24" writing-mode="vertical-rl" letter-spacing="2" stroke="none">太虚幻境</text>
    <text x="-190" y="-250" font-size="22" font-family="serif" fill="#7a2a24" writing-mode="vertical-rl" stroke="none">假作真时真亦假</text><text x="190" y="-250" font-size="22" font-family="serif" fill="#7a2a24" writing-mode="vertical-rl" stroke="none">无为有处有还无</text>
  </g>`;
}

function moon(x: number, y: number, r: number): string {
  return `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#fff6c8" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="#fff6c8" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cf"/>
    <path d="M${x - r * 0.5} ${y - r * 0.2} q${r * 0.3} ${r * 0.3} ${r * 0.6} 0 M${x + r * 0.1} ${y + r * 0.3} q${r * 0.3} ${r * 0.3} ${r * 0.5} -0.1" fill="none" stroke="#e8d9a0" stroke-width="3"/>`;
}

function flame(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path class="flick" d="M0 0 C-60 -20 -50 -90 -10 -150 C-6 -100 20 -110 24 -150 C70 -90 60 -20 0 0Z" fill="#e8582a"/>
    <path class="flick f2" d="M0 0 C-34 -10 -30 -56 -4 -96 C0 -64 14 -68 16 -92 C44 -52 36 -10 0 0Z" fill="#ffb347"/>
    <path class="flick" d="M0 0 C-14 -6 -12 -26 0 -44 C12 -26 14 -6 0 0Z" fill="#fff3c0"/>
  </g>`;
}

function stone(x: number, y: number, s: number, fill = '#6f675c'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" ${O}>
    <path d="M-92 0 C-112 -62 -70 -124 -10 -134 C52 -144 104 -92 92 -20 C90 2 60 8 0 8Z" fill="${fill}"/>
    <path d="M-66 -70 Q-40 -112 8 -116" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="7"/>
    <path d="M-50 -40 q10 -8 22 -2 M20 -60 q12 -6 24 4 M-10 -20 q14 -4 26 2" fill="none" ${OT}/>
  </g>`;
}

function jade(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob">
    <circle r="70" fill="url(#jg)" opacity=".9"/>
    <ellipse rx="30" ry="38" fill="#cfe9d2" ${O}/><ellipse rx="22" ry="29" fill="none" stroke="#7fb094" stroke-width="2"/>
    <path d="M-10 -8 q10 -12 20 0 M-8 6 h16" stroke="#7fb094" stroke-width="2" fill="none"/>
    <circle cy="-44" r="5" fill="none" stroke="#a4302a" stroke-width="3"/><path d="M0 -40 Q-10 -20 -4 4 M0 -40 Q10 -20 5 8" stroke="#a4302a" stroke-width="3" fill="none"/>
  </g></g>`;
}

const defs = (u: number) => `<defs>
  <filter id="hd${u}" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves="2" seed="${u % 9}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="6"/></filter>
  <filter id="gl${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <radialGradient id="jg"><stop offset="0" stop-color="#fff8d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient>
  <radialGradient id="hz${u}"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
</defs>`;

const sky = (u: number, a: string, b: string, c?: string) =>
  `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient></defs><rect width="1600" height="900" fill="url(#sk${u})"/>`;

/* ───────────── 各场景 ───────────── */

function crack(pts: [number, number][], hw: number): string {
  const left = pts.map(([x, y], i) => `${x - hw * (1 - i * 0.12)},${y}`);
  const right = [...pts].reverse().map(([x, y], i) => `${x + hw * (0.3 + i * 0.12)},${y}`);
  return `M${left.join(' L')} L${right.join(' L')}Z`;
}

function nuwa(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  const stoneColors = ['#c8503e', '#e0a23c', '#5b9a78', '#4f7fb8', '#e8e4d8'];
  const skyStones = [0, 1, 2, 3, 4, 0, 1, 2]
    .map((c, i) => {
      const t = i / 7;
      const x = 400 + t * 400 + Math.sin(t * 3) * 30;
      const y = 650 - t * 480 - Math.sin(t * 3.14) * 90;
      return `<g class="rise" style="animation-delay:${i * 0.25}s"><ellipse cx="${x}" cy="${y}" rx="24" ry="18" fill="${stoneColors[c]}" filter="url(#gl${u})"/></g>`;
    })
    .join('');
  const pile = Array.from({ length: 12 }, (_, i) => `<ellipse cx="${250 + (i % 6) * 44 + (i > 5 ? 22 : 0)}" cy="${790 - Math.floor(i / 6) * 32}" rx="25" ry="18" fill="${stoneColors[i % 5]}" ${OT}/>`).join('');
  const rift = crack([[790, -10], [735, 90], [805, 160], [745, 250], [835, 320], [780, 400]], 24);
  return (
    defs(u) +
    `<defs><radialGradient id="rf${u}"><stop offset="0" stop-color="#fff6d6"/><stop offset=".55" stop-color="#f4b860"/><stop offset="1" stop-color="#c8503e"/></radialGradient>
     <radialGradient id="pt${u}"><stop offset="0" stop-color="#2f2746" stop-opacity="1"/><stop offset=".78" stop-color="#2f2746" stop-opacity="1"/><stop offset="1" stop-color="#2f2746" stop-opacity="0"/></radialGradient></defs>` +
    sky(u, '#141a38', '#4a2f4c', '#c2603f') +
    l('*', `${stars(70, 7, 380)}${mount(640, 140, 11, '#2a2438', 0.95, 130)}${mount(710, 100, 23, '#1d1a28', 1, 100)}
      <path d="M1000 900 L1100 720 Q1130 676 1180 668 L1290 668 Q1330 676 1360 720 L1480 900Z" fill="#14121c" ${OT}/>
      <path d="M1060 780 q30 -30 60 -10 M1240 720 q30 -20 60 6 M1180 800 q20 -20 50 -6" stroke="#fff" stroke-opacity=".1" stroke-width="4" fill="none"/>
      <rect y="800" width="1600" height="100" fill="#0f0d14"/>${cloud(300, 220, 1.2, '#7a5a7a', 0.4)}${cloud(1300, 300, 1, '#7a5a7a', 0.35)}`) +
    l('rift', `<path d="${rift}" fill="url(#rf${u})" filter="url(#gl${u})" class="pulse"/><path d="${rift}" fill="none" stroke="#fff2c8" stroke-width="2" opacity=".8"/>`, false) +
    l('fire', `<g transform="translate(400 790)" ${O}><path d="M-84 -76 Q-96 0 -64 0 L64 0 Q96 0 84 -76Z" fill="#3a2e26"/><ellipse cy="-76" rx="90" ry="20" fill="#1a1512"/><path d="M-70 -50 h140 M-74 -30 h148" stroke="#c9a24a" stroke-width="3" opacity=".6"/><path d="M-50 -64 q10 -10 20 0 q10 10 20 0 q10 -10 20 0 q10 10 20 0" stroke="#c9a24a" stroke-width="3" fill="none" opacity=".7"/><path d="M-64 0 l-8 30 M64 0 l8 30" stroke="#3a2e26" stroke-width="16"/><path d="M-96 -76 q-14 -16 0 -30 M96 -76 q14 -16 0 -30" stroke="#3a2e26" stroke-width="9" fill="none"/></g>${flame(400, 728, 1.3)}${flame(352, 736, 0.8)}${flame(450, 738, 0.9)}<circle cx="400" cy="690" r="200" fill="url(#hz${u})" class="pulse"/>`, false) +
    l('nuwa', `<g class="sway">${person(720, 800, 1.35, 'lady', { robe: '#c9593c', trim: '#8f3a2a', arms: 'up' })}</g>
      <path d="M640 600 Q560 540 480 590 Q540 560 600 620 M800 600 Q880 540 960 590 Q900 560 840 620" stroke="#ffd98a" stroke-width="5" fill="none" opacity=".85"/>
      <circle cx="720" cy="510" r="64" fill="none" stroke="#ffd98a" stroke-width="4" opacity=".7"/><circle cx="720" cy="510" r="78" fill="none" stroke="#ffd98a" stroke-width="2" opacity=".4"/>
      ${stone(720, 452, 0.4, '#e0a23c')}<circle cx="720" cy="410" r="70" fill="url(#hz${u})" class="pulse"/>`) +
    l('stones', pile) +
    l('sky_stones', skyStones, false) +
    l('patched', `<ellipse cx="790" cy="200" rx="330" ry="240" fill="url(#pt${u})"/>${['#c8503e', '#4f7fb8', '#e0a23c', '#5b9a78', '#e8e4d8']
      .map((c, i) => {
        const [x, y, r] = [[720, 150, 130], [860, 150, 130], [790, 250, 140], [680, 240, 100], [900, 245, 100]][i];
        return `<radialGradient id="bc${u}${i}"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bc${u}${i})" class="pulse"/>`;
      })
      .join('')}${cloud(790, 180, 1.4, '#ffe9b0', 0.5)}`, false) +
    l('lone', `<circle cx="1235" cy="630" r="120" fill="url(#hz${u})" class="pulse"/>${stone(1235, 668, 0.9, '#8a8174')}`)
  );
}

function peak(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  return (
    defs(u) +
    sky(u, '#cfdad4', '#f3e8cd') +
    l('*', `<circle cx="1190" cy="220" r="86" fill="#f4c9a0" opacity=".75"/>${cloud(280, 160, 1.3, '#fff', 0.8)}${cloud(1340, 330, 1, '#fff', 0.7)}
      ${crane(560, 250, 0.5)}${crane(680, 190, 0.38, true)}${crane(470, 320, 0.3)}
      ${mount(520, 150, 5, '#a3b9b2', 0.65, 140)}${mount(600, 130, 9, '#7c9a94', 0.8, 120)}
      <g opacity=".95"><rect x="1280" y="400" width="70" height="230" fill="#e9f0ee" opacity=".8"/>${Array.from({ length: 8 }, (_, i) => `<line x1="${1288 + i * 8}" y1="400" x2="${1286 + i * 8}" y2="630" stroke="#fff" stroke-width="2"/>`).join('')}</g>
      ${seaOfClouds(600, 3, '#fff', 0.8)}
      ${mount(720, 110, 17, '#4f6e62', 1, 100)}
      <path d="M520 900 Q760 730 1000 650 Q1100 620 1200 570" stroke="#dccaa0" stroke-width="60" fill="none" opacity=".65" stroke-linecap="round"/>
      ${taihu(1450, 800, 1.5, '#8e938c')}${taihu(120, 830, 1.2, '#8e938c')}${pine(230, 810, 1.55)}${pine(1500, 790, 1.2)}
      <g transform="translate(900 850)">${Array.from({ length: 18 }, (_, i) => `<path d="M${i * 22 - 200} ${(i % 3) * 8} q4 -26 10 -34 M${i * 22 - 196} ${(i % 3) * 8} q8 -22 18 -26" stroke="#4d6a46" stroke-width="3" fill="none"/>`).join('')}</g>`) +
    l('inscr', `<g transform="translate(560 700)" ${O}><path d="M-120 0 L-104 -300 Q-60 -370 0 -358 Q70 -356 112 -292 L132 0Z" fill="#5f5850"/>
      <path d="M-90 -250 q20 10 30 40 M70 -270 q-10 30 -6 70 M-40 -120 q-10 20 -6 50" stroke="#2b221b" stroke-opacity=".3" stroke-width="3" fill="none"/>
      ${Array.from({ length: 6 }, (_, i) => `<g stroke="#f0d890" stroke-width="6" stroke-dasharray="9 8" opacity=".9"><line x1="${-70 + i * 28}" y1="-290" x2="${-70 + i * 28}" y2="-40"/></g>`).join('')}</g>`) +
    l('kong', person(1020, 770, 1.15, 'daoist', { robe: '#2f3a4e', whisk: true, trim: '#c9a24a', arms: 'hold' })) +
    l('monks', `<g class="walk">${person(1010, 735, 1.05, 'monk', { robe: '#8c8478', ragged: true })}${person(1135, 728, 1.05, 'daoist', { robe: '#6b6b60', ragged: true, staff: true })}</g>`) +
    l('stone', `<g ${O}><ellipse cx="800" cy="1000" rx="520" ry="230" fill="#4a443c"/><path d="M360 880 Q520 800 800 790 Q1080 800 1240 880" stroke="#fff" stroke-opacity=".2" stroke-width="10" fill="none"/><path d="M420 940 q40 -30 90 -20 M900 900 q60 -24 120 -4 M640 960 q40 -20 80 -6" stroke="#2b221b" stroke-opacity=".4" stroke-width="3" fill="none"/></g>`) +
    l('glow', `<circle cx="800" cy="640" r="320" fill="url(#hz${u})" class="pulse"/>${jade(800, 640, 1.4)}${Array.from({ length: 10 }, (_, i) => `<circle class="spark" style="animation-delay:${i * 0.3}s" cx="${600 + i * 40}" cy="${700 - (i % 3) * 60}" r="4" fill="#fff6c8"/>`).join('')}`, false)
  );
}

function town(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  const willow = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-14 -120 8 -240" stroke="#4a3526" stroke-width="16" fill="none" ${O}/><g class="sway">${Array.from({ length: 12 }, (_, i) => `<path d="M${-70 + i * 14} ${-250 + Math.abs(i - 6) * -4} Q${-80 + i * 14} -140 ${-76 + i * 14} -60" stroke="#7aa56c" stroke-width="4" fill="none"/>`).join('')}<ellipse cx="0" cy="-262" rx="86" ry="26" fill="#7aa56c" ${OT}/></g></g>`;
  return (
    defs(u) +
    sky(u, '#b9d1d8', '#f3ead3') +
    l('*', `${cloud(420, 150, 1.1, '#fff', 0.85)}${cloud(1200, 230, 0.9, '#fff', 0.75)}${mount(480, 80, 31, '#b2c3c0', 0.55, 150)}
      ${[90, 330, 560].map((x, i) => jiangnanHouse(x, 650, 1 + (i % 2) * 0.12, { w: 210 + i * 14 })).join('')}
      ${[1040, 1270, 1500].map((x, i) => jiangnanHouse(x, 650, 1.08 - (i % 2) * 0.08, { w: 220 - i * 8, wall: i === 1 ? '#ece4cf' : undefined })).join('')}
      ${wineFlag(450, 650, 1)}
      <rect y="656" width="1600" height="74" fill="#d2c3a2"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${i * 70}" y="${662 + (i % 2) * 24}" width="62" height="18" fill="#c4b48e" opacity=".7" ${OT}/>`).join('')}
      <rect y="730" width="1600" height="170" fill="#7fa6a6"/>${archBridge(800, 668, 1.15)}
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 300 - 80} ${790 + (i % 2) * 44} q60 -14 120 0 t120 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" class="drift"/>`).join('')}
      ${boat(1180, 800, 1.1)}${willow(60, 700, 1.1)}${willow(1560, 700, 1)}${willow(740, 690, 0.8)}`) +
    l('baby', `${person(580, 726, 1.1, 'scholar', { robe: '#4d6b8a', arms: 'hold', baby: true })}${person(470, 728, 1, 'maid', { robe: '#b8605a', trim: '#7a4a6a' })}`) +
    l('monks', `<g class="walk">${person(960, 728, 1.12, 'monk', { robe: '#8c8478', ragged: true })}${person(1075, 724, 1.12, 'daoist', { robe: '#6b6b60', ragged: true, staff: true })}</g>`) +
    l('taoist', `<rect width="1600" height="900" fill="#ffb066" opacity=".18"/>${person(1000, 728, 1.2, 'daoist', { robe: '#7c6a4a', ragged: true, staff: true })}`) +
    l('lamps', `<rect width="1600" height="900" fill="#101a38" opacity=".55"/>${stars(30, 3, 200)}<path d="M0 140 Q400 230 800 140 T1600 140" stroke="#4a362a" stroke-width="3" fill="none"/>${Array.from({ length: 11 }, (_, i) => (i % 2 ? palaceLantern : lantern)(70 + i * 148, 150 + Math.sin(i * 0.6) * 40 + 30, 1.05)).join('')}`, false)
  );
}

function study(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  return (
    defs(u) +
    `<rect width="1600" height="900" fill="#e0cfa8"/>` +
    l('*', `<path d="M0 0 h1600 v120 h-1600Z" fill="#c9b78c" opacity=".5"/>${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 110}" y1="0" x2="${i * 110}" y2="120" stroke="#9a8858" stroke-opacity=".4" stroke-width="3"/>`).join('')}
      <rect y="690" width="1600" height="210" fill="#a98558"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 140 - 20}" y="690" width="136" height="210" fill="${i % 2 ? '#a07c50' : '#b08a5c'}" ${OT}/>`).join('')}
      <g transform="translate(600 130)" ${O}><rect width="470" height="500" fill="#5b3220"/><rect x="20" y="20" width="430" height="460" fill="#cfe6dc"/>
        <rect x="20" y="320" width="430" height="160" fill="#7fae6b"/>${banana(120, 480, 1.1)}${blossom(330, 360, 1.1)}${taihu(400, 480, 0.6)}
        ${lattice(20, 20, 430, 460, 'bing')}<rect x="20" y="20" width="430" height="460" fill="none" stroke="#5b3220" stroke-width="12"/></g>
      ${bogu(300, 700, 1.15)}
      <g transform="translate(1460 160)" ${O}><rect width="70" height="400" fill="#f2e8c8"/><rect width="70" height="400" fill="none" stroke="#5b2f22" stroke-width="8"/><text x="35" y="60" font-size="40" font-family="serif" fill="#2b221b" writing-mode="vertical-rl" stroke="none" letter-spacing="8">读书明理</text></g>
      <g transform="translate(130 160)" ${O}><rect width="70" height="400" fill="#f2e8c8"/><rect width="70" height="400" fill="none" stroke="#5b2f22" stroke-width="8"/><text x="35" y="60" font-size="40" font-family="serif" fill="#2b221b" writing-mode="vertical-rl" stroke="none" letter-spacing="8">风月闲情</text></g>
      ${screen(1060, 640, 0.95)}${desk(1230, 760, 1.05)}${censer(1530, 760, 0.8)}${palaceLantern(800, 20, 1.2)}`) +
    l('sleeper', `<g transform="translate(1190 650)">${person(0, 28, 1.05, 'scholar', { robe: '#6f8aa8', arms: 'hold' }).replace('scale(1.05 1.05)', 'scale(1.05 1.05) rotate(68 0 -100)')}</g><text x="1270" y="470" font-size="44" fill="#6f6a60" opacity=".8" class="drift" font-family="serif">z z z</text>`) +
    l('thunder', `<rect width="1600" height="900" fill="#fff" class="flash"/><path d="M820 0 L760 240 L840 250 L740 520" stroke="#fff6c8" stroke-width="12" fill="none" filter="url(#gl${u})" class="flash"/>`, false) +
    l('yucun', person(420, 790, 1.25, 'scholar', { robe: '#76806a', trim: '#5a5a48' })) +
    l('maid', `<g transform="translate(640 150)">${person(160, 470, 0.95, 'maid', { robe: '#d98a8a', trim: '#8a5a7a', arms: 'hold' })}<circle cx="116" cy="352" r="12" fill="#e56a8c"/></g>`)
  );
}

function dream(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  return (
    defs(u) +
    sky(u, '#6a6fa6', '#c9b3d6', '#f6dfe0') +
    l('*', `${stars(40, 5, 300)}${cloud(300, 220, 1.7, '#fff', 0.6)}${cloud(1250, 160, 1.5, '#fff', 0.6)}${cloud(900, 330, 1.2, '#fff', 0.5)}
      ${mount(560, 90, 41, '#b6a8d0', 0.6, 160)}
      <g opacity=".75" transform="translate(300 470) scale(.5)">${hall(0, 0, 1, { w: 280, roof: '#5f7f78', col: '#c0584a' })}</g>
      <g opacity=".7" transform="translate(1300 450) scale(.42)">${hall(0, 0, 1, { w: 300, roof: '#5f7f78', col: '#c0584a' })}</g>
      ${crane(300, 380, 0.4)}${crane(1180, 300, 0.34, true)}
      ${seaOfClouds(610, 9, '#fff', 0.75)}
      <path d="M520 900 Q760 650 800 560 Q840 650 1080 900Z" fill="#f3e6cf" opacity=".9" ${OT}/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M${640 + i * 6 - 40} ${880 - i * 40} h${400 - i * 12}" stroke="#d6c7a8" stroke-width="3" opacity=".6"/>`).join('')}
      ${seaOfClouds(840, 21, '#fff', 0.65)}`) +
    l('pailou', `<g class="pulse2">${pailou(800, 590, 1.55)}</g>`) +
    l('monks', `<g class="walk" opacity=".96">${person(760, 700, 0.8, 'monk', { robe: '#8c8478', ragged: true })}${person(850, 696, 0.8, 'daoist', { robe: '#6b6b60', ragged: true, staff: true })}</g>`) +
    l('glow', `<circle cx="800" cy="520" r="260" fill="url(#hz${u})" class="pulse"/>${jade(800, 520, 1.1)}`, false)
  );
}

function temple(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  return (
    defs(u) +
    sky(u, '#2a2f55', '#a5527a', '#f0a15f') +
    l('*', `${stars(40, 9, 260)}${mount(560, 100, 51, '#4d3a5e', 0.85, 150)}${mount(680, 80, 61, '#2d2538', 1, 110)}
      <rect y="700" width="1600" height="200" fill="#2d2538"/>
      <g transform="translate(800 0)"><path d="M-520 700 V560 H520 V700Z" fill="#9a3f33" ${O}/><path d="M-540 560 H540 V540 H-540Z" fill="#3d4047" ${O}/>${Array.from({ length: 36 }, (_, i) => `<line x1="${-530 + i * 30}" y1="540" x2="${-530 + i * 30}" y2="560" stroke="#000" stroke-opacity=".35"/>`).join('')}</g>
      ${hall(800, 700, 1.05, { w: 340, plaque: '葫芦庙' })}
      <g transform="translate(800 330)" ${O}><circle cy="-4" r="20" fill="#d9a441"/><circle cy="-40" r="14" fill="#d9a441"/><rect x="-4" y="-62" width="8" height="12" fill="#d9a441"/></g>
      ${censer(520, 840, 1.1)}${censer(1080, 840, 1.1)}${pine(210, 820, 1.4, '#2a3b34')}${pine(1430, 810, 1.25, '#2a3b34')}
      <g transform="translate(1250 700)"><path d="M0 0 v-210" stroke="#5b4636" stroke-width="7"/><path d="M0 -200 h56 v70 h-56Z" fill="#d9b44a" ${O}/><text x="28" y="-150" font-size="36" font-family="serif" fill="#7a2a24" text-anchor="middle">佛</text></g>`) +
    l('moon', `<rect width="1600" height="560" fill="#101a38" opacity=".5"/>${stars(60, 21, 300)}${moon(1180, 180, 80)}${cloud(1000, 300, 1, '#9aa0c8', 0.4)}
      <g transform="translate(340 760)"><path d="M0 0 Q-6 -100 4 -190" stroke="#4a3526" stroke-width="14" fill="none"/>${[[0, -210, 70], [-50, -170, 50], [50, -160, 54]].map(([cx, cy, r]) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.7}" fill="#4d7a52"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<circle cx="${-60 + i * 9}" cy="${-190 + (i % 4) * 20}" r="4" fill="#f3d36a"/>`).join('')}</g>`, false) +
    l('scholar', person(500, 820, 1.25, 'scholar', { robe: '#76806a', trim: '#5a5a48' })) +
    l('fire', `<rect width="1600" height="900" fill="#e8582a" opacity=".22"/>${[600, 700, 800, 900, 1000].map((x, i) => flame(x, 560 + (i % 2) * 20, 1.6 + (i % 3) * 0.4)).join('')}${[-60, 40, 150].map((d, i) => `<path class="smoke" style="animation-delay:${i * 0.7}s" d="M${800 + d} 420 Q${760 + d} 300 ${820 + d} 180 Q${880 + d} 60 ${820 + d} -40" stroke="#2c2430" stroke-width="70" opacity=".5" fill="none" stroke-linecap="round"/>`).join('')}`, false)
  );
}

function farm(u: number): string {
  const l = (n: string, b: string, hand = true) => L(n, b, hand ? u : 0);
  return (
    defs(u) +
    sky(u, '#b4b0a2', '#e3dcc6') +
    l('*', `${cloud(400, 160, 1.4, '#e8e4d8', 0.8)}${cloud(1200, 220, 1.2, '#e8e4d8', 0.7)}${mount(560, 80, 71, '#a29c8c', 0.65, 150)}
      <rect y="640" width="1600" height="260" fill="#b09a6e"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${690 + i * 28} Q400 ${680 + i * 28} 800 ${694 + i * 28} T1600 ${690 + i * 28}" stroke="#8d7a52" stroke-width="3" fill="none"/>`).join('')}
      <g transform="translate(420 690)" ${O}><path d="M-140 0 V-100 H140 V0Z" fill="#cdb98e"/><path d="M-130 -100 h260" stroke="#8d7a52" stroke-width="3"/>
        <path d="M-190 -96 Q-140 -150 0 -196 Q140 -150 190 -96 Q140 -112 0 -122 Q-140 -112 -190 -96Z" fill="#9a8048"/>
        ${Array.from({ length: 14 }, (_, i) => `<path d="M${-170 + i * 26} -100 l${(i % 3) * 6 - 6} -${30 + (i % 4) * 10}" stroke="#6f5a2e" stroke-width="3" fill="none"/>`).join('')}
        <rect x="-32" y="-74" width="64" height="74" fill="#4a362a"/><rect x="-100" y="-74" width="40" height="36" fill="#5b4636"/>${lattice(-100, -74, 40, 36, 'grid')}</g>
      <g transform="translate(1250 700)" ${O}><path d="M0 0 Q-10 -120 4 -240 M4 -150 L-70 -230 M2 -190 L80 -270 M3 -100 L66 -150" stroke="#4a3b2e" stroke-width="12" fill="none"/></g>
      <g transform="translate(160 720)" ${O}><path d="M-60 0 Q-70 -70 0 -90 Q70 -70 60 0Z" fill="#c9a85a"/><path d="M-30 -20 q30 -20 60 0 M-20 -50 q20 -14 40 0" stroke="#8d7a52" fill="none"/></g>
      <path d="M700 764 L1040 764" stroke="#7a6844" stroke-width="10"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${700 + i * 68} 722 l4 50" stroke="#6b5a3a" stroke-width="7"/>`).join('')}`) +
    l('official', `<g class="walk"><g transform="translate(1000 764)" ${O}><rect x="-76" y="-200" width="152" height="150" fill="#3e6a52"/><path d="M-96 -200 L0 -262 L96 -200Z" fill="#2d4a3a"/><path d="M-76 -150 h152 M-76 -110 h152" stroke="#c9a24a" stroke-width="3"/><rect x="-52" y="-170" width="104" height="90" fill="#1f1a18" opacity=".7"/><line x1="-130" y1="-40" x2="130" y2="-40" stroke="#6b4a2f" stroke-width="9"/><line x1="-130" y1="-40" x2="-130" y2="0" stroke="#6b4a2f" stroke-width="6"/><line x1="130" y1="-40" x2="130" y2="0" stroke="#6b4a2f" stroke-width="6"/></g>
      ${person(860, 790, 0.95, 'guard', { robe: '#2a2a30', trim: '#b02f27', staff: true })}${person(1150, 790, 0.95, 'guard', { robe: '#2a2a30', trim: '#b02f27', staff: true })}${person(740, 800, 0.95, 'guard', { robe: '#2a2a30', trim: '#b02f27', staff: true })}${person(1270, 800, 0.95, 'servant', { robe: '#3f3a36' })}</g>`)
  );
}

const SCENES: Record<string, (u: number) => string> = { nuwa, peak, town, study, dream, temple, farm };

/** 生成场景 SVG（含全部图层，用 setLayers 控制显示） */
export function sceneSvg(id: string): string {
  const f = SCENES[id] ?? peak;
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="scene-svg" aria-hidden="true"><g class="cam">${f(++uid)}</g></svg>`;
}

export function setLayers(root: Element, on: Set<string>): void {
  root.querySelectorAll<SVGGElement>('.layer[data-l]').forEach((g) => {
    const n = g.dataset.l!;
    g.classList.toggle('on', n === '*' || on.has(n));
  });
}

/** 镜头：把 (cx,cy) 放到画面中心，放大 z 倍 */
export function setCam(root: Element, cam: [number, number, number]): void {
  const g = root.querySelector<SVGGElement>('.cam');
  if (!g) return;
  const [cx, cy, z] = cam;
  g.style.transform = `translate(${800 - cx * z}px, ${450 - cy * z}px) scale(${z})`;
}

export const SCENE_IDS = Object.keys(SCENES);
