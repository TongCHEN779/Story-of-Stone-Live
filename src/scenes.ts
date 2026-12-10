/**
 * 场景插画（SVG，坐标 1600×900）。
 * 每个场景由若干图层组成：'*' 为底图（始终显示），其余图层由旁白的 show 逐步打开。
 * 画面刻意做成水墨淡彩的剪影风格，元素随剧情出现。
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
