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

/* ───────────── 各场景 ───────────── */

function crack(pts: [number, number][], hw: number): string {
  const left = pts.map(([x, y], i) => `${x - hw * (1 - i * 0.12)},${y}`);
  const right = [...pts].reverse().map(([x, y], i) => `${x + hw * (0.3 + i * 0.12)},${y}`);
  return `M${left.join(' L')} L${right.join(' L')}Z`;
}

function nuwa(u: number): string {
  const stoneColors = ['#c8503e', '#e0a23c', '#5b9a78', '#4f7fb8', '#e8e4d8'];
  const skyStones = [0, 1, 2, 3, 4, 0, 1, 2]
    .map((c, i) => {
      const t = i / 7;
      const x = 400 + t * 400 + Math.sin(t * 3) * 30;
      const y = 650 - t * 480 - Math.sin(t * 3.14) * 90;
      return `<g class="rise" style="animation-delay:${i * 0.25}s"><ellipse cx="${x}" cy="${y}" rx="24" ry="18" fill="${stoneColors[c]}" filter="url(#gl${u})"/></g>`;
    })
    .join('');
  const pile = Array.from({ length: 12 }, (_, i) => `<ellipse cx="${250 + (i % 6) * 44 + (i > 5 ? 22 : 0)}" cy="${790 - Math.floor(i / 6) * 32}" rx="25" ry="18" fill="${stoneColors[i % 5]}"/>`).join('');
  const rift = crack([[790, -10], [735, 90], [805, 160], [745, 250], [835, 320], [780, 400]], 24);
  return (
    defs(u) +
    `<defs><radialGradient id="rf${u}"><stop offset="0" stop-color="#fff6d6"/><stop offset=".55" stop-color="#f4b860"/><stop offset="1" stop-color="#c8503e"/></radialGradient>
     <radialGradient id="pt${u}"><stop offset="0" stop-color="#2f2746" stop-opacity="1"/><stop offset=".78" stop-color="#2f2746" stop-opacity="1"/><stop offset="1" stop-color="#2f2746" stop-opacity="0"/></radialGradient></defs>` +
    sky(u, '#141a38', '#4a2f4c', '#c2603f') +
    L('*', `${stars(70, 7, 380)}${ridge(640, 120, 11, '#2a2438', 130, 0.9)}${ridge(700, 90, 23, '#1d1a28', 100)}
      <path d="M1000 900 L1120 700 Q1150 668 1190 664 L1280 664 Q1320 668 1350 710 L1480 900Z" fill="#14121c"/>
      <rect y="800" width="1600" height="100" fill="#0f0d14"/>`) +
    L('rift', `<path d="${rift}" fill="url(#rf${u})" filter="url(#gl${u})" class="pulse"/><path d="${rift}" fill="none" stroke="#fff2c8" stroke-width="2" opacity=".8"/>`) +
    L('fire', `<g transform="translate(400 790)"><path d="M-80 -70 Q-90 0 -60 0 L60 0 Q90 0 80 -70Z" fill="#2c2420"/><ellipse cy="-70" rx="86" ry="20" fill="#1a1512"/><rect x="-60" y="0" width="16" height="30" fill="#2c2420"/><rect x="44" y="0" width="16" height="30" fill="#2c2420"/></g>${flame(400, 728, 1.3)}${flame(352, 736, 0.8)}${flame(450, 738, 0.9)}<circle cx="400" cy="690" r="200" fill="url(#hz${u})" class="pulse"/>`) +
    L('nuwa', `<g class="sway">${figure(720, 800, 1.3, '#c9593c', { hair: 'long', arms: 'up', halo: true })}</g><path d="M660 560 Q580 520 520 570 M780 560 Q860 520 920 570" stroke="#ffd98a" stroke-width="4" fill="none" opacity=".7"/>${stone(720, 440, 0.4, '#e0a23c')}<circle cx="720" cy="400" r="70" fill="url(#hz${u})" class="pulse"/>`) +
    L('stones', pile) +
    L('sky_stones', skyStones) +
    L('patched', `<ellipse cx="790" cy="200" rx="330" ry="240" fill="url(#pt${u})"/>${['#c8503e', '#4f7fb8', '#e0a23c', '#5b9a78', '#e8e4d8']
      .map((c, i) => {
        const [x, y, r] = [[720, 150, 130], [860, 150, 130], [790, 250, 140], [680, 240, 100], [900, 245, 100]][i];
        return `<radialGradient id="bc${u}${i}"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bc${u}${i})" class="pulse"/>`;
      })
      .join('')}`) +
    L('lone', `<circle cx="1235" cy="630" r="120" fill="url(#hz${u})" class="pulse"/>${stone(1235, 668, 0.9, '#8a8174')}`)
  );
}

function peak(u: number): string {
  return (
    defs(u) +
    sky(u, '#c9d6d2', '#efe6cd') +
    L('*', `<circle cx="1180" cy="230" r="90" fill="#fff3cf" opacity=".7"/>${cloud(300, 170, 1.2, '#fff', 0.7)}${cloud(1300, 320, 0.9, '#fff', 0.6)}
      ${ridge(520, 140, 5, '#9fb5b0', 140, 0.6)}${ridge(600, 120, 9, '#7c9a94', 120, 0.8)}
      <rect y="560" width="1600" height="80" fill="#fff" opacity=".25"/>${ridge(700, 100, 17, '#4f6e62', 100)}
      ${pine(160, 800, 1.5)}${pine(1480, 780, 1.2)}
      <path d="M520 900 Q760 720 1000 640 Q1100 610 1200 560" stroke="#d9c9a0" stroke-width="60" fill="none" opacity=".6" stroke-linecap="round"/>`) +
    L('inscr', `<g transform="translate(560 700)"><path d="M-120 0 L-100 -300 Q-60 -360 0 -350 Q70 -350 110 -290 L130 0Z" fill="#5b5348"/>${Array.from({ length: 6 }, (_, i) => `<line x1="${-70 + i * 30}" y1="-290" x2="${-70 + i * 30}" y2="-30" stroke="#f0d890" stroke-width="5" stroke-dasharray="9 7" opacity=".85"/>`).join('')}</g>`) +
    L('kong', figure(1010, 760, 1.15, '#2f3a4e', { hair: 'knot', staff: true })) +
    L('monks', `<g class="walk">${figure(1010, 730, 1, '#8c8478', { hair: 'bald', arms: 'hold' })}${figure(1130, 722, 1, '#3f5f8a', { hair: 'knot', staff: true })}</g>`) +
    L('stone', `<g><ellipse cx="800" cy="1000" rx="520" ry="230" fill="#4a443c"/><path d="M360 880 Q520 800 800 790 Q1080 800 1240 880" stroke="#fff" stroke-opacity=".18" stroke-width="10" fill="none" stroke-linecap="round"/></g>`) +
    L('glow', `<circle cx="800" cy="640" r="320" fill="url(#hz${u})" class="pulse"/>${jade(800, 640, 1.4)}${Array.from({ length: 10 }, (_, i) => `<circle class="spark" style="animation-delay:${i * 0.3}s" cx="${600 + i * 40}" cy="${700 - (i % 3) * 60}" r="4" fill="#fff6c8"/>`).join('')}`)
  );
}

function town(u: number): string {
  const rowL = [160, 380, 600].map((x, i) => house(x, 640, 1 + (i % 2) * 0.12, i % 2 ? '#f3ecdb' : '#e8e0cc')).join('');
  const rowR = [1010, 1230, 1450].map((x, i) => house(x, 640, 1.05 - (i % 2) * 0.1, i % 2 ? '#f3ecdb' : '#e8e0cc')).join('');
  return (
    defs(u) +
    sky(u, '#bcd3dc', '#f3ead3') +
    L('*', `${cloud(420, 150, 1.1, '#fff', 0.8)}${cloud(1200, 230, 0.9, '#fff', 0.7)}${ridge(470, 80, 31, '#b7c7c4', 140, 0.5)}
      ${rowL}${rowR}
      <g transform="translate(800 640)"><path d="M-170 0 Q0 -150 170 0Z" fill="#a9a396"/><path d="M-170 0 Q0 -150 170 0" stroke="#6f695d" stroke-width="8" fill="none"/><rect x="-200" y="-4" width="400" height="12" fill="#8b8574"/></g>
      <rect y="660" width="1600" height="70" fill="#cdbf9f"/><rect y="730" width="1600" height="170" fill="#7fa6a6"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${i * 340 - 80} ${780 + (i % 2) * 40} q60 -14 120 0 t120 0" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" class="drift"/>`).join('')}
      <g class="sway"><path d="M60 700 Q40 480 100 400 M60 700 Q130 520 190 470 M60 700 Q-10 540 -40 480" stroke="#4d6a46" stroke-width="10" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${40 + i * 20} ${420 + (i % 3) * 20} Q${30 + i * 20} 560 ${24 + i * 20} 620" stroke="#7aa56c" stroke-width="4" fill="none"/>`).join('')}</g>`) +
    L('baby', `${figure(560, 720, 1.05, '#4d6b8a', { hair: 'cap', arms: 'hold' })}<ellipse cx="560" cy="612" rx="18" ry="22" fill="#f6dcdc"/><circle cx="560" cy="596" r="12" fill="#ead3b3"/>${figure(450, 722, 0.95, '#b8605a', { hair: 'long' })}`) +
    L('monks', `<g class="walk">${figure(960, 724, 1.1, '#8c8478', { hair: 'bald' })}${figure(1070, 720, 1.1, '#5a6f8a', { hair: 'knot', staff: true })}</g>`) +
    L('taoist', `<rect width="1600" height="900" fill="#ffb066" opacity=".16"/>${figure(1000, 722, 1.15, '#7c6a4a', { hair: 'knot', staff: true })}`) +
    L('lamps', `<rect width="1600" height="900" fill="#101a38" opacity=".55"/>${stars(30, 3, 200)}<path d="M0 140 Q400 220 800 140 T1600 140" stroke="#4a362a" stroke-width="3" fill="none"/>${Array.from({ length: 12 }, (_, i) => lantern(70 + i * 130, 150 + Math.sin(i * 0.6) * 40 + 30, 1.1)).join('')}`)
  );
}

function study(u: number): string {
  return (
    defs(u) +
    `<rect width="1600" height="900" fill="#e4d3ae"/>` +
    L('*', `<rect y="680" width="1600" height="220" fill="#a98558"/>${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 180}" y1="680" x2="${i * 240 - 300}" y2="900" stroke="#8a6a42" stroke-width="3"/>`).join('')}
      <g transform="translate(540 150)"><rect width="460" height="470" fill="#5b3f2b"/><rect x="18" y="18" width="424" height="434" fill="#bfe0d6"/>
        <rect x="18" y="300" width="424" height="152" fill="#7fae6e"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${50 + i * 34}" cy="${330 + (i % 3) * 30}" r="${9 + (i % 2) * 4}" fill="${['#e56a8c', '#f3c34a', '#fff'][i % 3]}"/>`).join('')}
        <ellipse cx="110" cy="120" rx="70" ry="26" fill="#fff" opacity=".8"/>
        <line x1="230" y1="18" x2="230" y2="452" stroke="#5b3f2b" stroke-width="10"/><line x1="18" y1="235" x2="442" y2="235" stroke="#5b3f2b" stroke-width="10"/></g>
      <g transform="translate(180 170)"><rect width="260" height="400" fill="#f3ead0" stroke="#5b3f2b" stroke-width="10"/><path d="M60 360 Q120 250 130 100 M130 360 Q130 250 170 120" stroke="#3f5f46" stroke-width="8" fill="none"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${120 + (i % 2) * 40} ${110 + i * 30} l${i % 2 ? 36 : -36} -14" stroke="#4d6a46" stroke-width="6"/>`).join('')}</g>
      <g transform="translate(1100 560)"><rect width="440" height="26" fill="#6b4a2f"/><rect x="20" y="26" width="26" height="170" fill="#6b4a2f"/><rect x="394" y="26" width="26" height="170" fill="#6b4a2f"/>
        <rect x="40" y="-44" width="120" height="44" fill="#4a5f7a"/><rect x="46" y="-74" width="110" height="30" fill="#a4302a"/><rect x="300" y="-30" width="100" height="30" fill="#e8dcc0"/></g>
      <g transform="translate(1480 540)"><path d="M0 0 L0 -30 Q-14 -50 0 -70 Q14 -90 0 -120" stroke="#8c8478" stroke-width="3" fill="none" class="drift"/><rect x="-14" y="-4" width="28" height="30" fill="#7a5a3a"/></g>`) +
    L('sleeper', `<g transform="translate(1180 560)">${figure(0, 40, 1.05, '#6f8aa8', { hair: 'cap' }).replace('scale(1.05 1.05)', 'scale(1.05 1.05) rotate(70 0 -100)')}</g><text x="1260" y="420" font-size="44" fill="#8c8478" opacity=".7" class="drift" font-family="serif">z z z</text>`) +
    L('thunder', `<rect width="1600" height="900" fill="#fff" class="flash"/><path d="M820 0 L760 240 L840 250 L740 520" stroke="#fff6c8" stroke-width="12" fill="none" filter="url(#gl${u})" class="flash"/>`) +
    L('yucun', figure(380, 780, 1.2, '#7a7a68', { hair: 'knot' })) +
    L('maid', `<g transform="translate(640 150)">${figure(150, 440, 0.9, '#d98a8a', { hair: 'long', arms: 'hold' })}<circle cx="104" cy="326" r="10" fill="#e56a8c"/></g>`)
  );
}

function dream(u: number): string {
  return (
    defs(u) +
    sky(u, '#6a6fa6', '#c9b3d6', '#f6dfe0') +
    L('*', `${stars(40, 5, 300)}${cloud(300, 220, 1.6, '#fff', 0.5)}${cloud(1250, 160, 1.4, '#fff', 0.5)}${cloud(900, 330, 1.1, '#fff', 0.45)}
      ${ridge(560, 60, 41, '#b6a8d0', 160, 0.6)}${cloud(480, 600, 2, '#fff', 0.7)}${cloud(1150, 640, 2.2, '#fff', 0.7)}
      <path d="M560 900 Q780 640 800 540 Q820 640 1040 900Z" fill="#f3e6cf" opacity=".85"/>
      ${cloud(800, 840, 2.6, '#fff', 0.55)}${cloud(300, 860, 2.2, '#fff', 0.6)}${cloud(1350, 850, 2.4, '#fff', 0.6)}`) +
    L('pailou', `<g class="pulse2">${pailou(800, 560, 1.9)}</g>`) +
    L('monks', `<g class="walk" opacity=".95">${figure(770, 660, 0.7, '#8c8478', { hair: 'bald' })}${figure(850, 656, 0.7, '#3f5f8a', { hair: 'knot', staff: true })}</g>`) +
    L('glow', `<circle cx="800" cy="500" r="260" fill="url(#hz${u})" class="pulse"/>${jade(800, 500, 1.1)}`)
  );
}

function temple(u: number): string {
  return (
    defs(u) +
    sky(u, '#2a2f55', '#a5527a', '#f0a15f') +
    L('*', `${stars(40, 9, 260)}${ridge(560, 90, 51, '#4d3a5e', 150, 0.8)}${ridge(680, 70, 61, '#2d2538', 110)}
      <g transform="translate(800 700)"><rect x="-260" y="-190" width="520" height="190" fill="#8a3a32"/><rect x="-60" y="-130" width="120" height="130" fill="#2c1f1a"/>
        <path d="M-330 -180 Q-280 -190 -240 -260 L240 -260 Q280 -190 330 -180 L300 -160 Q250 -176 220 -216 L-220 -216 Q-250 -176 -300 -160Z" fill="#2d2d33"/>
        <path d="M-150 -260 Q-100 -270 -80 -320 L80 -320 Q100 -270 150 -260Z" fill="#2d2d33"/>
        <g transform="translate(0 -320)"><circle cy="-10" r="22" fill="#d9a441"/><circle cy="-46" r="15" fill="#d9a441"/><rect x="-4" y="-66" width="8" height="12" fill="#d9a441"/></g></g>
      <path d="M0 700 L1600 700 L1600 900 L0 900Z" fill="#2d2538"/><rect x="0" y="690" width="1600" height="14" fill="#cdbf9f" opacity=".35"/>${pine(210, 800, 1.3, '#2a3b34')}${pine(1420, 790, 1.2, '#2a3b34')}`) +
    L('moon', `<rect width="1600" height="560" fill="#101a38" opacity=".5"/>${stars(60, 21, 300)}${moon(1180, 180, 80)}`) +
    L('scholar', figure(480, 800, 1.2, '#7a7a68', { hair: 'knot' })) +
    L('fire', `<rect width="1600" height="900" fill="#e8582a" opacity=".22" class="pulse"/>${[600, 700, 800, 900, 1000].map((x, i) => flame(x, 560 + (i % 2) * 20, 1.6 + (i % 3) * 0.4)).join('')}${[-60, 40, 150].map((d, i) => `<path class="smoke" style="animation-delay:${i * 0.7}s" d="M${800 + d} 420 Q${760 + d} 300 ${820 + d} 180 Q${880 + d} 60 ${820 + d} -40" stroke="#2c2430" stroke-width="70" opacity=".5" fill="none" stroke-linecap="round"/>`).join('')}`)
  );
}

function farm(u: number): string {
  return (
    defs(u) +
    sky(u, '#b4b0a2', '#e3dcc6') +
    L('*', `${cloud(400, 160, 1.4, '#e8e4d8', 0.7)}${cloud(1200, 220, 1.2, '#e8e4d8', 0.6)}${ridge(560, 70, 71, '#a29c8c', 150, 0.6)}
      <rect y="640" width="1600" height="260" fill="#b09a6e"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${690 + i * 28} Q400 ${680 + i * 28} 800 ${694 + i * 28} T1600 ${690 + i * 28}" stroke="#8d7a52" stroke-width="3" fill="none"/>`).join('')}
      <g transform="translate(420 680)"><rect x="-130" y="-100" width="260" height="100" fill="#cdb98e"/><path d="M-170 -96 Q-130 -150 0 -190 Q130 -150 170 -96 Q120 -110 0 -118 Q-120 -110 -170 -96Z" fill="#8a7040"/><rect x="-30" y="-70" width="60" height="70" fill="#4a362a"/></g>
      <g transform="translate(1250 700)"><path d="M0 0 Q-10 -120 4 -240 M4 -150 L-70 -230 M2 -190 L80 -270 M3 -100 L66 -150" stroke="#4a3b2e" stroke-width="12" fill="none" stroke-linecap="round"/></g>
      <path d="M700 760 L1000 760" stroke="#7a6844" stroke-width="10"/>${Array.from({ length: 6 }, (_, i) => `<line x1="${700 + i * 60}" y1="720" x2="${700 + i * 60}" y2="770" stroke="#6b5a3a" stroke-width="7"/>`).join('')}`) +
    L('official', `<g class="walk"><g transform="translate(1000 760)"><rect x="-70" y="-190" width="140" height="150" fill="#b02f27"/><path d="M-90 -190 L0 -250 L90 -190Z" fill="#2d2d33"/><rect x="-50" y="-160" width="100" height="90" fill="#2c1f1a" opacity=".8"/><line x1="-120" y1="-30" x2="120" y2="-30" stroke="#6b4a2f" stroke-width="8"/></g>${figure(870, 780, 0.9, '#3f3a36', { hair: 'cap', staff: true })}${figure(1130, 780, 0.9, '#3f3a36', { hair: 'cap', staff: true })}${figure(760, 790, 0.9, '#3f3a36', { hair: 'cap', staff: true })}</g>`)
  );
}



/** 有 AI/手绘图时用图盖住矢量画的场景 id（留空 = 全部用代码画的剪影）；图文件在 public/art/ */
export const ART_SCENES: string[] = [];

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
    L('sedan', `<g transform="translate(800 800)"><rect x="-60" y="-150" width="120" height="110" fill="#3e6a52"/><path d="M-76 -150 L0 -200 L76 -150Z" fill="#2d4a3a"/><rect x="-34" y="-124" width="68" height="62" fill="#1f1a18" opacity=".7"/><line x1="-130" y1="-30" x2="130" y2="-30" stroke="#6b4a2f" stroke-width="8"/>${figure(-130, 4, 0.8, '#2a2a30', { hair: 'cap' })}${figure(130, 4, 0.8, '#2a2a30', { hair: 'cap', flip: true })}</g>`) +
    L('jade', `<rect width="1600" height="900" fill="#2a2620" opacity=".45"/><circle cx="800" cy="440" r="220" fill="url(#hz${u})" class="pulse"/>${jade(800, 440, 1.6)}<g transform="translate(800 640)"><path d="M-140 0 Q-120 -70 0 -80 Q120 -70 140 0Z" fill="#c9593c"/><path d="M-90 -40 q90 -26 180 0" stroke="#e8b04a" stroke-width="4" fill="none"/></g>`, ) +
    L('zhuazhou', `<rect width="1600" height="900" fill="#2a2620" opacity=".45"/><g transform="translate(800 700)"><ellipse rx="420" ry="62" fill="#a4302a"/><ellipse rx="400" ry="52" fill="#c9593c"/>
      ${[[-300, '#6f9bb0'], [-200, '#d9b44a'], [-100, '#e8dcc0'], [100, '#e87c9a'], [200, '#c8503e'], [300, '#6f9a66']].map(([x, c]) => `<rect x="${(x as number) - 24}" y="-34" width="48" height="26" fill="${c}"/>`).join('')}
      <circle cx="0" cy="-24" r="30" fill="#e8dcc0" stroke="#8a6f48" stroke-width="3"/></g>${figure(800, 560, 0.7, '#f4cfd0', {})}`)
  );
}


/* ───────────── 第 3–5 回的场景 ───────────── */

function ship(u: number): string {
  const boat = (x: number, y: number, sc: number, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc})"><g class="bob"><path d="M-150 0 Q-130 34 -70 36 L80 36 Q140 34 160 -8 Q90 8 0 8 Q-80 8 -150 0Z" fill="#3b2c22"/><path d="M-70 4 Q-70 -66 0 -70 Q70 -66 70 4Z" fill="#4a3a2e"/><line x1="170" y1="-90" x2="120" y2="34" stroke="#6b4a2f" stroke-width="5"/></g></g>`;
  return (
    defs(u) +
    sky(u, '#c9d2d8', '#f0e2c4', '#e9b98a') +
    L('*', `${ridge(520, 80, 111, '#a9b5b0', 150, 0.6)}${ridge(590, 60, 112, '#8aa098', 120, 0.8)}${cloud(300, 160, 1.2, '#fff', 0.8)}<circle cx="1180" cy="400" r="90" fill="#f4c9a0" opacity=".7"/>
      <rect y="600" width="1600" height="300" fill="#7fa6a6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 180 - 40} ${650 + (i % 3) * 70} q40 -12 80 0 t80 0" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" class="drift"/>`).join('')}
      <rect y="800" width="1600" height="100" fill="#b8a880"/>${pine(130, 820, 1.1, '#3a5a4a')}`) +
    L('boat', boat(760, 700, 1.15) + figure(730, 690, 0.7, '#e9b5bc', { hair: 'long', arms: 'hold' }) + figure(810, 690, 0.7, '#8a6f6f', { hair: 'cap' })) +
    L('yucun', boat(1130, 740, 0.95, true) + figure(1140, 730, 0.6, '#76806a', { hair: 'cap' })) +
    L('farewell', figure(290, 880, 1.2, '#4a4a60', { hair: 'cap', arms: 'up' }))
  );
}

function hall(u: number): string {
  return (
    defs(u) +
    `<rect width="1600" height="900" fill="#d9bf92"/>` +
    L('*', `<rect y="0" width="1600" height="140" fill="#9a5a3a"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 140}" y="0" width="12" height="140" fill="#7a4228"/>`).join('')}
      <rect y="720" width="1600" height="180" fill="#8a6a4a"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 170}" y="720" width="166" height="180" fill="${i % 2 ? '#80623f' : '#8f704d'}"/>`).join('')}
      <g transform="translate(800 720)"><rect x="-420" y="-520" width="840" height="520" fill="#e8d6a6"/>${[-300, -100, 100, 300].map((x) => `<rect x="${x - 90}" y="-470" width="180" height="440" fill="#dcc690" stroke="#8a5a3a" stroke-width="6"/>`).join('')}
        <path d="M-260 -300 Q-200 -380 -140 -320 Q-80 -420 0 -330 Q80 -430 140 -320 Q200 -380 260 -300" stroke="#6f8c86" stroke-width="10" fill="none" opacity=".6"/></g>
      <g transform="translate(800 740)"><rect x="-180" y="-70" width="360" height="70" fill="#7a3a2a"/><rect x="-200" y="-90" width="400" height="26" fill="#a4523a"/><rect x="-190" y="-150" width="380" height="64" fill="#b8654a"/></g>
      <g transform="translate(260 740)"><rect x="-60" y="-210" width="120" height="210" fill="#6b3d22"/><rect x="-46" y="-190" width="92" height="40" fill="#e8d6a6"/><rect x="-46" y="-120" width="92" height="30" fill="#e8d6a6"/></g>
      ${lantern(430, 140, 1.3)}${lantern(1170, 140, 1.3)}
      <g transform="translate(1400 160)"><line y1="-30" y2="40" stroke="#4a362a"/><ellipse cy="86" rx="40" ry="26" fill="none" stroke="#6b4a2f" stroke-width="4"/><path d="M-30 80 q30 -30 60 0" fill="#6f9a66"/></g>`) +
    L('jiamu', figure(800, 740, 1.3, '#7a2a3a', { hair: 'knot', arms: 'hold' }) + `<path d="M770 530 q30 -26 60 0" stroke="#e8e4d8" stroke-width="10" fill="none"/>`) +
    L('sisters', figure(560, 800, 0.95, '#e9b5bc', { hair: 'long', arms: 'hold' }) + figure(470, 800, 0.9, '#a8c4d8', { hair: 'long', arms: 'hold' }) + figure(380, 800, 0.8, '#b8d8a8', { hair: 'long', arms: 'hold' })) +
    L('xifeng', figure(1050, 800, 1.1, '#c8383a', { hair: 'long', arms: 'hold' }) + `<g transform="translate(1050 560)"><circle cx="-14" cy="-24" r="6" fill="#d9b44a"/><circle cx="14" cy="-24" r="6" fill="#d9b44a"/></g>`) +
    L('baoyu', figure(1230, 800, 1.1, '#c8383a', { hair: 'cap', arms: 'hold' }) + `<circle cx="1230" cy="640" r="12" fill="#d9b44a"/>`) +
    L('jade', `<circle cx="1230" cy="640" r="90" fill="url(#hz${u})" class="pulse"/>${jade(1230, 640, 0.9)}`, ) +
    L('dinner', `<g transform="translate(800 790)"><ellipse rx="380" ry="46" fill="#7a3a2a"/><ellipse rx="360" ry="38" fill="#a4523a"/>${[-240, -120, 0, 120, 240].map((x) => `<ellipse cx="${x}" cy="-4" rx="34" ry="12" fill="#e8dcc0"/>`).join('')}</g>`) +
    L('bed', `<rect width="1600" height="900" fill="#1a1a2a" opacity=".5"/><g transform="translate(800 740)"><rect x="-300" y="-360" width="600" height="360" fill="#6f9a8a" opacity=".7"/>${Array.from({ length: 12 }, (_, i) => `<line x1="${-300 + i * 55}" y1="-360" x2="${-300 + i * 55}" y2="0" stroke="#9ac0b0" stroke-width="3"/>`).join('')}<rect x="-240" y="-90" width="480" height="90" fill="#b87868"/></g>${lantern(560, 230, 1.0)}`, ) +
    L('night', `<rect width="1600" height="900" fill="#14183a" opacity=".55"/><circle cx="800" cy="500" r="260" fill="url(#hz${u})" class="pulse"/>`)
  );
}

function rongxi(u: number): string {
  return (
    defs(u) +
    `<rect width="1600" height="900" fill="#3a2a22"/>` +
    L('*', `<rect y="760" width="1600" height="140" fill="#2a1e18"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 170}" y="760" width="166" height="140" fill="${i % 2 ? '#2a1e18' : '#33261e'}"/>`).join('')}
      ${[200, 520, 1080, 1400].map((x) => `<rect x="${x - 26}" y="60" width="52" height="700" fill="#8a2a22"/><rect x="${x - 36}" y="720" width="72" height="40" fill="#d4cdbc"/>`).join('')}
      <rect x="360" y="90" width="880" height="70" fill="#6a1f1a"/>
      <g transform="translate(800 230)"><rect x="-250" y="-70" width="500" height="150" fill="#1f1a16" stroke="#d9b44a" stroke-width="8"/><text x="0" y="28" text-anchor="middle" font-size="96" font-family="serif" fill="#e8c862" letter-spacing="18">荣禧堂</text><path d="M-250 -70 q40 -30 80 0 M170 -70 q40 -30 80 0" stroke="#d9b44a" stroke-width="6" fill="none"/></g>
      <g transform="translate(800 520)"><rect x="-230" y="-40" width="460" height="40" fill="#4a2a1e"/><rect x="-250" y="-60" width="500" height="26" fill="#5b3220"/><path d="M-60 -60 q0 -80 60 -80 q60 0 60 80Z" fill="#6a8a66"/>
        <path d="M-120 -60 h40 v-40 h-40Z M80 -60 h40 v-50 h-40Z" fill="#b8a050"/></g>
      <g transform="translate(800 400)" opacity=".85"><rect x="-120" y="-120" width="240" height="240" fill="#2a1e18"/><path d="M-90 80 Q-30 -60 0 -20 Q40 -100 90 80Z" fill="#3a2a22" stroke="#d9b44a" stroke-width="3"/></g>
      <text x="380" y="520" font-size="30" font-family="serif" fill="#d9b44a" writing-mode="vertical-rl" letter-spacing="6">座上珠玑昭日月</text><text x="1220" y="520" font-size="30" font-family="serif" fill="#d9b44a" writing-mode="vertical-rl" letter-spacing="6">堂前黼黻焕烟霞</text>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${280 + (i % 4) * 280}" y="${600 + Math.floor(i / 4) * 80}" width="70" height="50" fill="#5b3220"/>`).join('')}`) +
    L('wang', figure(1060, 790, 1.15, '#4a5a7a', { hair: 'long', arms: 'hold' })) +
    L('lin', figure(560, 800, 0.85, '#e9b5bc', { hair: 'long', arms: 'hold' }))
  );
}

function garden(u: number): string {
  const plum = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-20 -90 10 -170 M0 -80 Q-80 -110 -120 -190 M6 -120 Q70 -150 120 -230" stroke="#4a3526" stroke-width="12" fill="none" stroke-linecap="round"/>${Array.from({ length: 30 }, (_, i) => { const a = i * 2.4; return `<circle cx="${(Math.cos(a) * (40 + (i % 5) * 20)).toFixed(0)}" cy="${(-180 + Math.sin(a * 1.3) * (30 + (i % 4) * 14)).toFixed(0)}" r="${7 + (i % 3) * 2}" fill="${i % 3 ? '#f4c8d2' : '#fff'}" opacity=".95"/>`; }).join('')}</g>`;
  return (
    defs(u) +
    sky(u, '#d4dcdc', '#f4ecd6') +
    L('*', `${cloud(300, 150, 1, '#fff', 0.8)}${ridge(560, 70, 121, '#b8c4bc', 150, 0.5)}
      <rect y="700" width="1600" height="200" fill="#c8c0a0"/><path d="M0 800 Q400 760 800 800 T1600 790 V900 H0Z" fill="#b8b090"/>
      <g transform="translate(1180 700)"><rect x="-150" y="-20" width="300" height="20" fill="#d4cdbc"/>${[-120, 120].map((x) => `<rect x="${x - 10}" y="-200" width="20" height="180" fill="#a8362c"/>`).join('')}<path d="M-190 -200 Q-120 -216 -90 -270 L90 -270 Q120 -216 190 -200 L180 -186 Q100 -200 70 -240 L-70 -240 Q-100 -200 -180 -186Z" fill="#3d4047"/><path d="M-110 -150 H110" stroke="#a8362c" stroke-width="8"/></g>
      ${taihuLike(300, 760)}${plum(560, 760, 1.4)}${plum(860, 770, 1.2)}${plum(120, 780, 1.0)}
      <g fill="#fff" opacity=".8">${Array.from({ length: 24 }, (_, i) => `<circle class="spark" style="animation-delay:${i * 0.2}s" cx="${100 + i * 62}" cy="${300 + (i % 5) * 80}" r="3"/>`).join('')}</g>`) +
    L('party', figure(700, 840, 1.1, '#8a3f4a', { hair: 'long', arms: 'hold' }) + figure(810, 850, 1.05, '#4a5a7a', { hair: 'long', arms: 'hold' }) + figure(920, 845, 1.0, '#6a4a7a', { hair: 'long', arms: 'hold' }) + figure(1030, 850, 0.9, '#c9593c', { hair: 'long', arms: 'hold' }))
  );
}
function taihuLike(x: number, y: number): string {
  return `<g transform="translate(${x} ${y}) scale(1.3)" fill="#8e938c"><path d="M-50 0 Q-66 -50 -40 -90 Q-50 -130 -10 -150 Q24 -160 38 -120 Q60 -80 38 0Z"/><ellipse cx="-8" cy="-90" rx="9" ry="16" fill="#3a3a38"/><ellipse cx="14" cy="-44" rx="7" ry="12" fill="#3a3a38"/></g>`;
}

function archive(u: number): string {
  return (
    defs(u) +
    sky(u, '#2a2a4a', '#4a3a5a', '#6a4a6a') +
    L('*', `${stars(50, 12, 360)}${cloud(300, 180, 1.4, '#9a8ab0', 0.5)}${cloud(1300, 220, 1.4, '#9a8ab0', 0.5)}
      <rect y="720" width="1600" height="180" fill="#2a2038"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${160 + i * 250} 720)"><rect x="-90" y="-420" width="180" height="420" fill="#3a2a22" stroke="#d9b44a" stroke-width="4"/><rect x="-76" y="-406" width="152" height="392" fill="#2a1e18"/>${[0, 1, 2, 3].map((r) => `<rect x="-70" y="${-398 + r * 98}" width="140" height="10" fill="#6a4a32"/>${Array.from({ length: 5 }, (_, k) => `<rect x="${-62 + k * 26}" y="${-380 + r * 98}" width="20" height="76" fill="${['#c8503e', '#e0a23c', '#6a8a66', '#4f7fb8', '#e8e4d8'][(k + r + i) % 5]}" opacity=".85"/>`).join('')}`).join('')}<rect x="-40" y="-436" width="80" height="22" fill="#d9b44a"/></g>`).join('')}
      <g transform="translate(800 150)"><rect x="-120" y="-40" width="240" height="70" fill="#1f1a16" stroke="#d9b44a" stroke-width="5"/><text x="0" y="12" text-anchor="middle" font-size="44" font-family="serif" fill="#e8c862" letter-spacing="10">薄命司</text></g>`) +
    L('fairy', figure(560, 800, 1.2, '#e8e4f0', { hair: 'long', arms: 'hold' }) + `<circle cx="560" cy="560" r="70" fill="none" stroke="#ffd98a" stroke-width="4" opacity=".7"/>`) +
    L('ce', `<circle cx="1000" cy="620" r="240" fill="url(#hz${u})" class="pulse"/><g transform="translate(1000 700)"><rect x="-170" y="-170" width="340" height="190" fill="#f2ead0" stroke="#5b3220" stroke-width="6"/><path d="M-110 -110 Q-60 -150 -30 -100 Q10 -170 50 -110 Q80 -140 120 -100" stroke="#2a2438" stroke-width="12" fill="none" opacity=".7"/><path d="M-130 -40 h260 M-130 -10 h200" stroke="#5b3220" stroke-width="3" opacity=".6"/></g>${figure(820, 800, 1.0, '#c8383a', { hair: 'cap', arms: 'hold' })}`)
  );
}

function cave(u: number): string {
  return (
    defs(u) +
    sky(u, '#d8b8c8', '#f0d4d0', '#f6e6d0') +
    L('*', `${cloud(260, 150, 1.5, '#fff', 0.7)}${cloud(1340, 190, 1.5, '#fff', 0.7)}${ridge(560, 90, 131, '#d4a8c0', 150, 0.5)}
      <rect y="740" width="1600" height="160" fill="#e8d0c0"/>
      ${[160, 440, 1160, 1440].map((x) => `<rect x="${x - 24}" y="80" width="48" height="660" fill="#c8503e" stroke="#7a2a24" stroke-width="3"/><rect x="${x - 36}" y="700" width="72" height="40" fill="#f0e4d0"/>`).join('')}
      <path d="M130 100 Q800 190 1470 100 L1470 160 Q800 250 130 160Z" fill="#e8b8c8" opacity=".9"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${200 + i * 80} ${150 + Math.sin(i) * 14} v${160 + (i % 3) * 30}" stroke="#e8b8c8" stroke-width="5" opacity=".7"/>`).join('')}
      <g transform="translate(800 740)"><rect x="-300" y="-60" width="600" height="60" fill="#8a3f4a"/><rect x="-320" y="-80" width="640" height="26" fill="#b8605a"/>
        <g transform="translate(-180 -80)"><path d="M-30 0 L30 0 L24 -40 Q0 -54 -24 -40Z" fill="#b08a3a"/><path class="smoke-up" d="M0 -50 Q-20 -100 0 -150 Q20 -190 0 -230" stroke="#d8c8d8" stroke-width="8" fill="none" opacity=".6"/></g>
        <g transform="translate(180 -80)"><path d="M-12 0 Q-26 -22 -10 -44 L-8 -58 h16 L10 -44 Q26 -22 12 0Z" fill="#6f9bb0"/><ellipse cx="60" cy="-6" rx="26" ry="8" fill="#e8dcc0"/></g></g>`) +
    L('dancers', [300, 420, 540, 1060, 1180, 1300].map((x, i) => figure(x, 840, 0.95, ['#e8b8c8', '#b8d8e8', '#f0e4a8', '#d8b8e8', '#b8e8d0', '#f4c8a8'][i], { hair: 'long', arms: 'up', cls: i % 2 ? 'sway' : 'bob' })).join('')) +
    L('fairy', figure(800, 800, 1.25, '#f4f0fa', { hair: 'long', arms: 'hold' }) + `<circle cx="800" cy="580" r="74" fill="none" stroke="#ffd98a" stroke-width="4" opacity=".7"/>`) +
    L('baoyu', figure(980, 820, 1.0, '#c8383a', { hair: 'cap', arms: 'hold' })) +
    L('wine', `<g transform="translate(800 640)"><ellipse rx="120" ry="20" fill="#d8b8c8" opacity=".7"/><g transform="translate(-60 -10)"><path d="M-12 0 Q-26 -22 -10 -44 L-8 -58 h16 L10 -44 Q26 -22 12 0Z" fill="#c8503e"/></g><g transform="translate(40 -4)"><path d="M-14 0 l-6 -30 h40 l-6 30Z" fill="#e8dcc0"/></g></g>`)
  );
}

function mijin(u: number): string {
  return (
    defs(u) +
    sky(u, '#1a1a22', '#2a2a30', '#4a4038') +
    L('*', `${stars(24, 6, 260)}${ridge(560, 140, 141, '#1f1c22', 150, 1)}${ridge(640, 100, 142, '#14121a', 120, 1)}
      <rect y="640" width="1600" height="260" fill="#0a0a10"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 190} ${700 + (i % 3) * 50} q50 -16 100 0 t100 0" stroke="#4a4a60" stroke-width="4" fill="none" class="drift"/>`).join('')}
      <g stroke="#2a2628" stroke-width="6" fill="none">${Array.from({ length: 16 }, (_, i) => `<path d="M${60 + i * 24} 640 l${(i % 3) * 8 - 8} -${40 + (i % 5) * 18}"/><path d="M${1280 + i * 20} 640 l${(i % 3) * 8 - 8} -${40 + (i % 4) * 20}"/>`).join('')}</g>
      <g transform="translate(800 560)"><text x="0" y="-210" text-anchor="middle" font-size="64" font-family="serif" fill="#8a8a9a" letter-spacing="30" opacity=".8">迷津</text></g>`) +
    L('raft', `<g transform="translate(1200 700)"><rect x="-100" y="0" width="200" height="14" fill="#5b4636"/>${[-60, 0, 60].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="14" stroke="#2a2018" stroke-width="3"/>`).join('')}<line x1="80" y1="-60" x2="130" y2="30" stroke="#6b4a2f" stroke-width="5"/></g>${figure(1180, 700, 0.8, '#4a4a40', { hair: 'bald' })}`) +
    L('monsters', `${[400, 600, 800].map((x, i) => `<g class="bob" transform="translate(${x} ${690 + i * 20})"><path d="M-50 40 Q-40 -40 0 -50 Q40 -40 50 40Z" fill="#14121a"/><circle cx="-14" cy="-10" r="6" fill="#c8383a"/><circle cx="14" cy="-10" r="6" fill="#c8383a"/><path d="M-30 -48 l-10 -30 M30 -48 l10 -30" stroke="#14121a" stroke-width="8"/></g>`).join('')}`) +
    L('baoyu', figure(1000, 860, 1.1, '#c8383a', { hair: 'cap', arms: 'up' })) +
    L('fairy', figure(1120, 860, 1.2, '#f4f0fa', { hair: 'long', arms: 'up' }) + `<circle cx="1120" cy="620" r="70" fill="none" stroke="#ffd98a" stroke-width="4" opacity=".7"/>`)
  );
}

const SCENES: Record<string, (u: number) => string> = { nuwa, peak, town, study, dream, temple, farm, yamen, lin, zhitong, inn, mansion, ship, hall, rongxi, garden, archive, cave, mijin };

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
