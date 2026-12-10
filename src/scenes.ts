/**
 * 场景插画（SVG，坐标 1600×900）。
 * 每个场景由若干图层组成：'*' 为底图（始终显示），其余图层由旁白的 show 逐步打开。
 * 剪影风格：没有 AI 手绘图的场景先用代码画；有图（public/art/<id>.*）的场景由 main.ts 直接换成图。
 */

let uid = 0;
const L = (name: string, body: string) => `<g class="layer${name === '*' ? ' on' : ''}" data-l="${name}">${body}</g>`;

/** 确定性的伪随机，保证每次画出来一样 */
function rng(seed: number) {
  let r = seed;
  return () => (r = (r * 16807) % 2147483647) / 2147483647;
}

function ridge(y: number, amp: number, seed: number, fill: string, step = 110, op = 1): string {
  const rnd = rng(seed);
  const pts: [number, number][] = [];
  for (let x = -40; x <= 1640; x += step) pts.push([x, y - rnd() * amp]);
  let d = `M-40 900 L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    d += ` Q${px + step / 2} ${Math.min(py, yy) - amp * 0.25} ${x} ${yy}`;
  }
  d += ' L1640 900Z';
  return `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
}

function stars(n: number, seed: number, maxY: number): string {
  const rnd = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${(rnd() * 1600) | 0}" cy="${(rnd() * maxY) | 0}" r="${(rnd() * 1.8 + 0.5).toFixed(1)}" fill="#fff" opacity="${(rnd() * 0.6 + 0.3).toFixed(2)}"/>`;
  }
  return s;
}

function cloud(x: number, y: number, s: number, fill = '#fff', op = 0.8): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" opacity="${op}"><g class="drift"><ellipse cx="0" cy="0" rx="90" ry="26"/><ellipse cx="-50" cy="-14" rx="46" ry="26"/><ellipse cx="22" cy="-26" rx="58" ry="32"/><ellipse cx="66" cy="-6" rx="42" ry="22"/></g></g>`;
}

interface FigOpts {
  hair?: 'bald' | 'knot' | 'long' | 'cap';
  skin?: string;
  arms?: 'up' | 'down' | 'hold';
  staff?: boolean;
  halo?: boolean;
  flip?: boolean;
  cls?: string;
}

/** 长袍人物剪影。脚在 (x,y)，身高约 210 * s */
function figure(x: number, y: number, s: number, robe: string, o: FigOpts = {}): string {
  const skin = o.skin ?? '#ead3b3';
  const sx = o.flip ? -s : s;
  let hair = '';
  if (o.hair === 'knot') hair = `<path d="M-19 -196 Q-20 -226 0 -228 Q20 -226 19 -196 Q0 -208 -19 -196Z" fill="#2a211c"/><circle cx="0" cy="-236" r="9" fill="#2a211c"/>`;
  let hairBack = '';
  if (o.hair === 'long') {
    hairBack = `<path d="M-24 -192 Q-30 -236 0 -238 Q30 -236 24 -192 L34 -80 Q10 -110 0 -140 Q-10 -110 -34 -80Z" fill="#1f1a18"/>`;
    hair = `<path d="M-21 -198 Q0 -230 21 -198 Q0 -210 -21 -198Z" fill="#1f1a18"/>`;
  }
  else if (o.hair === 'cap') hair = `<path d="M-22 -200 Q0 -232 22 -200 Z" fill="#2c3a4e"/>`;
  let arms = '';
  if (o.arms === 'up') arms = `<path d="M-16 -168 Q-62 -190 -52 -252 L-38 -250 Q-42 -200 -6 -152Z" fill="${robe}"/><path d="M16 -168 Q62 -190 52 -252 L38 -250 Q42 -200 6 -152Z" fill="${robe}"/><circle cx="-45" cy="-256" r="9" fill="${skin}"/><circle cx="45" cy="-256" r="9" fill="${skin}"/>`;
  else if (o.arms === 'hold') arms = `<path d="M-20 -160 Q-44 -120 -10 -100 L10 -104 Q40 -130 20 -160Z" fill="${robe}" opacity=".85"/>`;
  const staff = o.staff ? `<line x1="52" y1="-215" x2="46" y2="4" stroke="#6b4a2f" stroke-width="6" stroke-linecap="round"/>` : '';
  const halo = o.halo ? `<circle cx="0" cy="-196" r="52" fill="none" stroke="#ffd98a" stroke-width="5" opacity=".9"/><circle cx="0" cy="-196" r="64" fill="none" stroke="#ffd98a" stroke-width="2" opacity=".5"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${sx} ${s})" class="${o.cls ?? ''}">
    ${halo}${hairBack}
    <path d="M-38 0 Q-46 -110 -20 -178 L20 -178 Q46 -110 38 0Z" fill="${robe}"/>
    <path d="M-38 0 Q-46 -110 -20 -178 L-6 -178 Q-24 -100 -22 0Z" fill="#000" opacity=".12"/>
    ${arms}${staff}
    <circle cx="0" cy="-196" r="21" fill="${skin}"/>${hair}
  </g>`;
}

function stone(x: number, y: number, s: number, fill = '#6f675c'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-92 0 C-112 -62 -70 -124 -10 -134 C52 -144 104 -92 92 -20 C90 2 60 8 0 8Z" fill="${fill}"/>
    <path d="M-66 -70 Q-40 -112 8 -116" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>
    <path d="M-92 0 C-60 10 40 12 92 -2 L92 8 L-92 8Z" fill="#000" opacity=".2"/>
  </g>`;
}

function jade(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob">
    <circle r="70" fill="url(#jg)" opacity=".9"/>
    <ellipse rx="30" ry="38" fill="#cfe9d2" stroke="#fff" stroke-width="2"/>
    <ellipse rx="22" ry="29" fill="none" stroke="#8fc2a0" stroke-width="2"/>
    <circle cy="-44" r="5" fill="none" stroke="#a4302a" stroke-width="3"/>
    <path d="M0 -40 Q-10 -20 -4 4 M0 -40 Q10 -20 5 8" stroke="#a4302a" stroke-width="3" fill="none"/>
  </g></g>`;
}

function flame(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path class="flick" d="M0 0 C-60 -20 -50 -90 -10 -150 C-6 -100 20 -110 24 -150 C70 -90 60 -20 0 0Z" fill="#e8582a"/>
    <path class="flick f2" d="M0 0 C-34 -10 -30 -56 -4 -96 C0 -64 14 -68 16 -92 C44 -52 36 -10 0 0Z" fill="#ffb347"/>
    <path class="flick" d="M0 0 C-14 -6 -12 -26 0 -44 C12 -26 14 -6 0 0Z" fill="#fff3c0"/>
  </g>`;
}

function pine(x: number, y: number, s: number, fill = '#2f4a3a'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-10 0 Q-6 -120 -2 -260 L8 -260 Q6 -120 14 0Z" fill="#3b2c22"/>
    <ellipse cx="-50" cy="-230" rx="88" ry="26" fill="${fill}"/><ellipse cx="46" cy="-190" rx="92" ry="24" fill="${fill}"/>
    <ellipse cx="-34" cy="-148" rx="80" ry="22" fill="${fill}"/><ellipse cx="30" cy="-270" rx="64" ry="20" fill="${fill}"/>
  </g>`;
}

function house(x: number, y: number, s: number, wall = '#efe9da', roof = '#3b3a3c'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-100" y="-96" width="200" height="96" fill="${wall}"/>
    <path d="M-100 -96 L-100 0 L-90 0 L-90 -96Z" fill="#000" opacity=".06"/>
    <path d="M-134 -90 Q-100 -96 -84 -140 L84 -140 Q100 -96 134 -90 L120 -80 Q92 -86 80 -104 L-80 -104 Q-92 -86 -120 -80Z" fill="${roof}"/>
    <rect x="-28" y="-62" width="56" height="62" fill="#4a362a"/><rect x="-72" y="-74" width="30" height="30" fill="#5b4636"/><rect x="42" y="-74" width="30" height="30" fill="#5b4636"/>
  </g>`;
}

function pailou(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-170" y="-250" width="18" height="250" fill="#d9d4c4"/><rect x="-6" y="-270" width="12" height="270" fill="#d9d4c4"/><rect x="152" y="-250" width="18" height="250" fill="#d9d4c4"/>
    <rect x="-186" y="-262" width="372" height="18" fill="#c9c2ac"/>
    <path d="M-200 -262 Q-170 -266 -150 -296 L150 -296 Q170 -266 200 -262 L190 -250 L-190 -250Z" fill="#7c4a3a"/>
    <path d="M-70 -296 Q-40 -300 -20 -336 L20 -336 Q40 -300 70 -296Z" fill="#7c4a3a"/>
    <rect x="-70" y="-248" width="140" height="62" fill="#f2ead0" stroke="#7c4a3a" stroke-width="4"/>
    <text x="0" y="-204" text-anchor="middle" font-size="36" font-family="serif" fill="#7a2a24" letter-spacing="6">太虚幻境</text>
  </g>`;
}

function moon(x: number, y: number, r: number): string {
  return `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#fff6c8" opacity=".14"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#fff6c8" opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cf"/>`;
}

function lantern(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway"><line y1="-30" y2="0" stroke="#4a362a"/><ellipse cy="22" rx="20" ry="26" fill="#c63b2e"/><ellipse cy="22" rx="20" ry="26" fill="#ffcf6a" opacity=".25"/><rect x="-8" y="46" width="16" height="6" fill="#6b3a1a"/><line x1="0" y1="52" x2="0" y2="70" stroke="#e8b04a" stroke-width="3"/></g></g>`;
}

const defs = (u: number) => `<defs>
  <filter id="gl${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <radialGradient id="jg"><stop offset="0" stop-color="#fff8d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient>
  <radialGradient id="hz${u}"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
</defs>`;

const sky = (u: number, a: string, b: string, c?: string) =>
  `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient></defs><rect width="1600" height="900" fill="url(#sk${u})"/>`;

/* ───────────── 场景 ─────────────
 * 已有手绘/AI 图的场景（见 ART_SCENES）不再画矢量，只留一块墨底，图加载后由 main.ts 盖上。 */

export const ART_SCENES = ['nuwa', 'peak', 'town', 'study', 'dream', 'temple', 'farm'];

function inkBase(u: number): string {
  return sky(u, '#2a2620', '#4a4034') + L('*', '');
}

const spoke = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;

/** 石狮子（门前） */
function lion(x: number, y: number, s: number, flip = false): string {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="#8c8678">
    <rect x="-34" y="-8" width="68" height="14"/><path d="M-22 -8 Q-26 -60 -6 -66 Q4 -88 20 -70 Q34 -62 26 -8Z"/><circle cx="12" cy="-72" r="14"/><path d="M-4 -86 q10 -16 24 -6" stroke="#8c8678" stroke-width="6" fill="none"/>
  </g>`;
}

function yamen(u: number): string {
  return (
    defs(u) +
    sky(u, '#b8b4a2', '#e4dcc2') +
    L('*', `${ridge(560, 70, 71, '#a29c8c', 150, 0.6)}<rect y="700" width="1600" height="200" fill="#b8ab8a"/>
      <g transform="translate(800 700)">
        <rect x="-420" y="-110" width="840" height="110" fill="#d8d0bc"/>
        <rect x="-300" y="-230" width="600" height="230" fill="#9a3f33"/>
        ${[-210, -70, 70, 210].map((x) => `<rect x="${x - 14}" y="-230" width="28" height="230" fill="#7a2a24"/>`).join('')}
        <rect x="-110" y="-200" width="220" height="200" fill="#4a2a22"/>${[-80, -40, 0, 40, 80].map((x) => `<circle cx="${x}" cy="-100" r="5" fill="#d9b44a"/>`).join('')}
        <path d="M-350 -230 Q-300 -240 -270 -290 L270 -290 Q300 -240 350 -230 L340 -214 L-340 -214Z" fill="#3b3a3c"/>
        <path d="M-200 -290 Q-150 -300 -120 -350 L120 -350 Q150 -300 200 -290Z" fill="#3b3a3c"/>
        <rect x="-70" y="-286" width="140" height="44" fill="#2a1a12" stroke="#d9b44a" stroke-width="4"/>
        <text x="0" y="-254" text-anchor="middle" font-size="30" font-family="serif" fill="#e8c862" letter-spacing="6">府衙</text>
      </g>
      ${lion(400, 700, 1.3)}${lion(1200, 700, 1.3, true)}
      <g transform="translate(1320 690)"><rect x="-30" y="-110" width="8" height="110" fill="#5b3220"/><rect x="22" y="-110" width="8" height="110" fill="#5b3220"/><circle cx="0" cy="-70" r="46" fill="#a4302a" stroke="#5b3220" stroke-width="8"/></g>
      <g transform="translate(260 690)"><line y1="0" y2="-240" stroke="#5b4636" stroke-width="7"/><path d="M0 -236 h70 l-14 24 l14 24 h-70Z" fill="#b02f27"/></g>`) +
    L('yucun', figure(800, 860, 1.4, '#7a2a2a', { hair: 'cap', arms: 'hold' }) + figure(660, 850, 1.05, '#2a2a30', { hair: 'cap', staff: true }) + figure(940, 850, 1.05, '#2a2a30', { hair: 'cap', staff: true, flip: true })) +
    L('sedan', `<rect width="1600" height="900" fill="#101a38" opacity=".55"/>${stars(30, 4, 300)}<g transform="translate(560 800)"><rect x="-60" y="-150" width="120" height="110" fill="#b02f27"/><path d="M-76 -150 L0 -200 L76 -150Z" fill="#7a1d14"/><rect x="-34" y="-124" width="68" height="62" fill="#1f1a18" opacity=".7"/><line x1="-120" y1="-30" x2="120" y2="-30" stroke="#6b4a2f" stroke-width="8"/>
      ${figure(-120, 4, 0.8, '#2a2a30', { hair: 'cap' })}${figure(120, 4, 0.8, '#2a2a30', { hair: 'cap', flip: true })}</g>${lantern(420, 560, 1.2)}${lantern(720, 540, 1.2)}`)
  );
}

function lin(u: number): string {
  const bamboo = (x: number, y: number, h: number) =>
    `<g stroke="#3f6a4a" stroke-width="9" stroke-linecap="round"><path d="M${x} ${y} V${y - h}"/><path d="M${x + 36} ${y} V${y - h * 0.86}"/></g>` +
    [0.3, 0.55, 0.8].map((k) => `<path d="M${x} ${y - h * k} l-52 -14 M${x} ${y - h * k} l50 -20 M${x + 36} ${y - h * k * 0.9} l44 -16" stroke="#5f9a68" stroke-width="7" stroke-linecap="round"/>`).join('');
  return (
    defs(u) +
    sky(u, '#c5d6d4', '#f1ead3') +
    L('*', `${cloud(300, 150, 1, '#fff', 0.8)}${cloud(1250, 200, 0.9, '#fff', 0.7)}
      <rect y="680" width="1600" height="220" fill="#c8bc9a"/>
      <g transform="translate(260 680)"><rect x="-120" y="-260" width="240" height="260" fill="#f1ebdb"/><path d="M-150 -250 Q-120 -256 -100 -300 L100 -300 Q120 -256 150 -250 L140 -236 Q112 -244 98 -262 L-98 -262 Q-112 -244 -140 -236Z" fill="#3b3a3c"/><rect x="-44" y="-200" width="88" height="88" fill="#5b4636"/><path d="M-44 -156 H44 M0 -200 V-112" stroke="#d9c9a0" stroke-width="5"/>
        <rect x="-44" y="-100" width="88" height="14" fill="#4a362a"/></g>
      <g transform="translate(900 680)"><path d="M-380 0 V-210 L-340 -210 V-240 L-300 -240 V-270 L300 -270 V-240 L340 -240 V-210 L380 -210 V0Z" fill="#f1ebdb"/>
        <path d="M-400 -205 Q-340 -214 -300 -262 L300 -262 Q340 -214 400 -205 L388 -190 Q330 -204 296 -238 L-296 -238 Q-330 -204 -388 -190Z" fill="#3b3a3c"/>
        <circle cx="0" cy="-90" r="120" fill="#d7e4dc"/><circle cx="0" cy="-90" r="120" fill="none" stroke="#9a9484" stroke-width="14"/><path d="M-120 0 H120 V-8 H-120Z" fill="#9a9484"/>
        <g opacity=".8"><path d="M-30 -70 Q-10 -120 20 -90 Q40 -130 60 -100" stroke="#6f8c86" stroke-width="12" fill="none"/></g></g>
      ${bamboo(1280, 720, 240)}${bamboo(1380, 726, 190)}${bamboo(130, 730, 200)}
      <g transform="translate(560 730)" fill="#8e938c"><path d="M-50 0 Q-66 -50 -40 -90 Q-50 -130 -10 -150 Q24 -160 38 -120 Q60 -80 38 0Z"/><ellipse cx="-8" cy="-90" rx="9" ry="16" fill="#3a3a38"/><ellipse cx="14" cy="-44" rx="7" ry="12" fill="#3a3a38"/></g>`) +
    L('tutor', figure(1080, 700, 1.15, '#76806a', { hair: 'cap' })) +
    L('girl', `${figure(900, 676, 0.5, '#e9b5bc', { hair: 'long', arms: 'hold' })}`) +
    L('mourn', `<rect width="1600" height="900" fill="#e8eef0" opacity=".28"/>${[430, 640, 1130, 1330].map((x, i) => `<g transform="translate(${x} ${300 + (i % 2) * 40})"><g class="sway"><line y1="-30" y2="0" stroke="#4a362a"/><ellipse cy="26" rx="24" ry="30" fill="#f4f1e8" stroke="#bbb" stroke-width="2"/><rect x="-9" y="54" width="18" height="7" fill="#9a9484"/></g></g>`).join('')}<path d="M300 220 Q800 330 1300 220" stroke="#dcdcdc" stroke-width="5" fill="none"/>`)
  );
}

function zhitong(u: number): string {
  return (
    defs(u) +
    sky(u, '#cfd4cc', '#ebe6d2') +
    L('*', `${ridge(470, 120, 81, '#a9b5ac', 140, 0.6)}${ridge(570, 90, 82, '#7f9488', 110, 0.8)}${cloud(300, 170, 1.2, '#fff', 0.75)}
      <rect y="720" width="1600" height="180" fill="#6f7f62"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${i * 76} 900 q6 -50 ${(i % 3) * 8} -86" stroke="#4d5f46" stroke-width="4" fill="none"/>`).join('')}
      <g transform="translate(800 720)">
        <path d="M-470 0 V-90 L-360 -120 L-300 -80 V0Z" fill="#8c8678"/><path d="M470 0 V-110 L380 -130 L330 -90 V0Z" fill="#8c8678"/>
        <rect x="-190" y="-250" width="380" height="250" fill="#a4857a"/><path d="M-190 -250 l60 70 l60 -70 M70 -250 l50 60 l70 -60" fill="#8f7268"/>
        <path d="M-230 -250 Q-190 -262 -150 -300 L-70 -300 L-50 -270 L80 -280 L150 -304 Q190 -262 230 -250 L220 -236 L-220 -236Z" fill="#4a4a48"/>
        <rect x="-110" y="-200" width="220" height="200" fill="#2a2220"/><path d="M-110 -200 L-60 -150 M110 -200 L70 -130" stroke="#5b4636" stroke-width="8"/>
        <g transform="rotate(-6 0 -240)"><rect x="-76" y="-290" width="152" height="46" fill="#4a3526" stroke="#8a6a3a" stroke-width="4"/><text x="0" y="-257" text-anchor="middle" font-size="30" font-family="serif" fill="#cbb98a" letter-spacing="8">智通寺</text></g>
        <rect x="-235" y="-232" width="30" height="232" fill="#6b4a3a"/><rect x="205" y="-232" width="30" height="232" fill="#6b4a3a"/>
        <text x="-220" y="-218" font-size="23" font-family="serif" fill="#e8dcc0" writing-mode="vertical-rl" letter-spacing="2">身后有馀忘缩手</text><text x="220" y="-218" font-size="23" font-family="serif" fill="#e8dcc0" writing-mode="vertical-rl" letter-spacing="2">眼前无路想回头</text>
      </g>
      <g stroke="#4d5f46" stroke-width="10" stroke-linecap="round" fill="none"><path d="M130 800 V560"/><path d="M180 800 V610"/></g>${pine(1440, 800, 1.2, '#2f4a3a')}
      <g class="drift"><path d="M0 800 Q400 750 800 790 T1600 780 V900 H0Z" fill="#fff" opacity=".35"/></g>`) +
    L('monk', `<g transform="translate(790 800)"><ellipse cy="0" rx="46" ry="12" fill="#2a2220" opacity=".6"/><path d="M-30 0 Q-34 -34 0 -38 Q34 -34 30 0Z" fill="#3a3430"/><path d="M-26 -34 Q0 -50 26 -34" fill="none" stroke="#8c8478" stroke-width="5"/>
      <path class="smoke" d="M0 -40 Q-14 -80 6 -120" stroke="#fff" stroke-opacity=".6" stroke-width="10" fill="none"/></g>${figure(850, 796, 0.7, '#8c8478', { hair: 'bald' })}`) +
    L('yucun', figure(1010, 820, 1.2, '#76806a', { hair: 'cap', arms: 'hold' }))
  );
}

function inn(u: number): string {
  return (
    defs(u) +
    sky(u, '#d8c9a6', '#f0e2bc') +
    L('*', `${ridge(540, 90, 91, '#b6a98a', 140, 0.55)}${pine(120, 780, 1.1, '#4d5f46')}${pine(1500, 780, 1, '#4d5f46')}
      <rect y="720" width="1600" height="180" fill="#b09a6e"/>
      <g transform="translate(800 720)">
        <path d="M-420 0 V-220 H420 V0Z" fill="#cdb98e"/>
        <path d="M-500 -200 Q-420 -230 0 -330 Q420 -230 500 -200 Q420 -216 0 -250 Q-420 -216 -500 -200Z" fill="#9a8048"/>
        ${Array.from({ length: 24 }, (_, i) => `<path d="M${-460 + i * 40} -210 l${(i % 3) * 4 - 4} -${30 + (i % 4) * 8}" stroke="#6f5a2e" stroke-width="3" fill="none"/>`).join('')}
        <rect x="-400" y="-170" width="30" height="170" fill="#6b4a2f"/><rect x="370" y="-170" width="30" height="170" fill="#6b4a2f"/>
        <rect x="-340" y="-110" width="680" height="16" fill="#8a5a30"/>${[-290, -130, 30, 190].map((x) => `<rect x="${x}" y="-94" width="16" height="94" fill="#6b4a2f"/>`).join('')}
        ${[-260, 60, 240].map((x) => `<g transform="translate(${x} -110)"><path d="M-22 0 Q-30 -34 -14 -48 L14 -48 Q30 -34 22 0Z" fill="#7a5a3a"/><rect x="-10" y="-58" width="20" height="10" fill="#a4302a"/></g>`).join('')}
      </g>
      <g transform="translate(1320 720)"><line y1="0" y2="-300" stroke="#5b4636" stroke-width="8"/><g class="sway"><path d="M0 -296 h80 v110 h-80Z" fill="#f2e6b8" stroke="#6b4a2f" stroke-width="3"/><text x="40" y="-218" text-anchor="middle" font-size="56" font-family="serif" fill="#7a2a24">酒</text></g></g>`) +
    L('yucun', figure(660, 760, 1.1, '#76806a', { hair: 'cap', arms: 'hold' })) +
    L('zixing', figure(900, 760, 1.1, '#6a5a8a', { hair: 'cap', arms: 'hold', flip: true })) +
    L('dusk', `<rect width="1600" height="900" fill="#f08a4a" opacity=".3"/><rect width="1600" height="900" fill="#2a1a3a" opacity=".25"/>`) +
    L('caller', figure(1120, 800, 1, '#4d6b8a', { hair: 'cap', arms: 'up' }))
  );
}

function mansion(u: number): string {
  const gate = (x: number, name: string, id: string) => `<g transform="translate(${x} 720)">
      <rect x="-250" y="-70" width="500" height="70" fill="#d4cdbc"/>
      <rect x="-190" y="-250" width="380" height="180" fill="#9a3f33"/>${[-120, 0, 120].map((c) => `<rect x="${c - 46}" y="-210" width="92" height="140" fill="#4a2a22"/>${[-24, 24].map((d) => `<circle cx="${c + d}" cy="-140" r="6" fill="#d9b44a"/>`).join('')}`).join('')}
      <path d="M-240 -250 Q-190 -260 -150 -316 L150 -316 Q190 -260 240 -250 L226 -232 L-226 -232Z" fill="#3b3a3c"/>
      <rect x="-90" y="-300" width="180" height="48" fill="#2a1a12" stroke="#d9b44a" stroke-width="4"/><text x="0" y="-266" text-anchor="middle" font-size="30" font-family="serif" fill="#e8c862" letter-spacing="4">${name}</text>
      ${lion(-250, 0, 1.0)}${lion(250, 0, 1.0, true)}</g>`;
  return (
    defs(u) +
    sky(u, '#c2cdd2', '#efe6cf') +
    L('*', `${cloud(300, 150, 1.1, '#fff', 0.8)}${cloud(1250, 190, 1, '#fff', 0.7)}${ridge(520, 90, 101, '#a8b4b0', 140, 0.5)}
      <rect y="720" width="1600" height="180" fill="#c8bc9a"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 110}" y="${740 + (i % 2) * 26}" width="100" height="18" fill="#b9ad8a" opacity=".7"/>`).join('')}
      <rect x="50" y="580" width="1500" height="140" fill="#e4dcc6"/>
      ${gate(420, '宁国府', 'ning')}${gate(1180, '荣国府', 'rong')}
      <path d="M0 580 h1600" stroke="#9a9484" stroke-width="5"/>`) +
    L('garden', `<g opacity=".9">${[300, 560, 820, 1060, 1340].map((x, i) => `<g transform="translate(${x} 580)"><path d="M0 0 Q-4 -50 0 -90" stroke="#4a3526" stroke-width="10" fill="none"/><ellipse cy="-110" rx="${60 + (i % 3) * 12}" ry="40" fill="#5f8a62"/></g>`).join('')}</g>`) +
    L('ning', `<rect x="170" y="420" width="500" height="300" fill="#ffe9b0" opacity=".18" class="pulse"/>${figure(420, 760, 0.9, '#6b6b60', { hair: 'knot', staff: true })}`) +
    L('rong', `<rect x="930" y="420" width="500" height="300" fill="#ffe9b0" opacity=".18" class="pulse"/>${figure(1180, 760, 0.9, '#8a3f4a', { hair: 'cap' })}`) +
    L('jade', `<rect width="1600" height="900" fill="#2a2620" opacity=".45"/><circle cx="800" cy="440" r="220" fill="url(#hz${u})" class="pulse"/>${jade(800, 440, 1.6)}<g transform="translate(800 640)"><path d="M-140 0 Q-120 -70 0 -80 Q120 -70 140 0Z" fill="#c9593c"/><path d="M-90 -40 q90 -26 180 0" stroke="#e8b04a" stroke-width="4" fill="none"/></g>`, ) +
    L('zhuazhou', `<rect width="1600" height="900" fill="#2a2620" opacity=".45"/><g transform="translate(800 700)"><ellipse rx="420" ry="62" fill="#a4302a"/><ellipse rx="400" ry="52" fill="#c9593c"/>
      ${[[-300, '#6f9bb0'], [-200, '#d9b44a'], [-100, '#e8dcc0'], [100, '#e87c9a'], [200, '#c8503e'], [300, '#6f9a66']].map(([x, c]) => `<rect x="${(x as number) - 24}" y="-34" width="48" height="26" fill="${c}"/>`).join('')}
      <circle cx="0" cy="-24" r="30" fill="#e8dcc0" stroke="#8a6f48" stroke-width="3"/></g>${figure(800, 560, 0.7, '#f4cfd0', {})}`)
  );
}

const SCENES: Record<string, (u: number) => string> = { ...Object.fromEntries(ART_SCENES.map((id) => [id, inkBase])), yamen, lin, zhitong, inn, mansion };

/** 生成场景 SVG（含全部图层，用 setLayers 控制显示） */
export function sceneSvg(id: string): string {
  const f = SCENES[id] ?? inkBase;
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
