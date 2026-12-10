import { h, esc } from './dom.ts';
import type { Chapter, Save } from './types.ts';
import { LINKS, PLACES, REGIONS, WORLD, placeAt } from './data/maps.ts';
import { openByPlace } from './game.ts';

export interface WorldOpts {
  ch: Chapter;
  save: Save;
  /** 当前所在地点 */
  current: string;
  /** 提示要去的地点（会发光，镜头自动推过去） */
  dests: string[];
  /** 仅浏览（剧情进行中）：不能从这里进入别处 */
  browseOnly?: boolean;
  onEnter: (placeId: string) => void;
  onClose: () => void;
}

interface VB { x: number; y: number; w: number; h: number }

function regionArt(kind: string, r: { x: number; y: number; w: number; h: number }): string {
  const { x, y, w, h: hh } = r;
  const cx = x + w / 2, cy = y + hh / 2;
  switch (kind) {
    case 'peak':
      return `<path d="M${x} ${y + hh} L${x + w * 0.2} ${y + hh * 0.35} L${x + w * 0.34} ${y + hh * 0.6} L${x + w * 0.5} ${y + hh * 0.12} L${x + w * 0.7} ${y + hh * 0.62} L${x + w * 0.84} ${y + hh * 0.38} L${x + w} ${y + hh}Z" class="art-fill"/>
        <path d="M${x + w * 0.15} ${y + hh} L${x + w * 0.4} ${y + hh * 0.5} L${x + w * 0.62} ${y + hh}Z" class="art-fill2"/>`;
    case 'sky':
      return [0, 1, 2, 3].map((i) => `<ellipse cx="${x + 90 + i * 130}" cy="${y + 90 + (i % 2) * 90}" rx="${90 - i * 6}" ry="${30}" class="art-fill"/>`).join('') +
        `<ellipse cx="${cx}" cy="${cy + 60}" rx="${w * 0.4}" ry="40" class="art-fill2"/>`;
    case 'city':
      return `<rect x="${x + 50}" y="${y + 40}" width="${w * 0.36}" height="${hh * 0.62}" rx="6" class="art-fill"/><rect x="${x + w * 0.5}" y="${y + 40}" width="${w * 0.36}" height="${hh * 0.62}" rx="6" class="art-fill"/>
        <rect x="${x + w * 0.28}" y="${y + hh * 0.66}" width="${w * 0.4}" height="${hh * 0.3}" rx="30" class="art-fill2"/>`;
    default:
      return `<path d="M${x} ${y + hh * 0.5} q60 -26 120 0 t120 0 t120 0 t120 0 t100 0 V${y + hh} H${x}Z" class="art-fill2"/>` +
        [0, 1, 2, 3].map((i) => `<rect x="${x + 40 + i * 120}" y="${y + 70 + (i % 2) * 50}" width="70" height="46" class="art-fill"/>`).join('');
  }
}

/** 打开总图：全屏浮层，可滚轮缩放、拖动；去新地点时自动推近到目的地 */
export function openWorld(o: WorldOpts): () => void {
  const { ch, save } = o;
  const open = openByPlace(ch, save);
  const overlay = h('div', { class: 'world' });
  const stage = h('div', { class: 'world-stage' });
  const card = h('div', { class: 'world-card' });
  const hint = h('div', { class: 'world-hint' });
  const closeBtn = h('button', { class: 'wbtn close', 'aria-label': '关闭总图', onclick: () => close() }, '✕');
  const ctrl = h('div', { class: 'world-ctrl' },
    h('button', { class: 'wbtn', 'aria-label': '放大', onclick: () => zoomBy(0.7) }, '＋'),
    h('button', { class: 'wbtn', 'aria-label': '缩小', onclick: () => zoomBy(1.4) }, '－'),
    h('button', { class: 'wbtn', onclick: () => animateTo(full(), 700) }, '全图'),
    h('button', { class: 'wbtn', onclick: () => focus(o.current, 520) }, '当前'));
  overlay.append(stage, hint, card, ctrl, closeBtn);
  document.body.append(overlay);

  const W = () => stage.clientWidth || window.innerWidth;
  const H = () => stage.clientHeight || window.innerHeight;
  const aspect = () => H() / W();
  const full = (): VB => {
    const a = aspect();
    let w = WORLD.w, hh = w * a;
    if (hh < WORLD.h) { hh = WORLD.h; w = hh / a; }
    return { x: (WORLD.w - w) / 2, y: (WORLD.h - hh) / 2, w, h: hh };
  };
  let vb = full();

  /* 地点状态：去过的点亮；尚未去过的是灰的 */
  const views = PLACES.map((p) => placeAt(p, ch.n)).filter((v): v is NonNullable<typeof v> => !!v);
  const byId = new Map(views.map((v) => [v.place.id, v]));
  const regionLit = (rid: string) => views.some((v) => v.place.region === rid && (save.visited[v.place.id] || v.place.id === o.current));

  const regions = REGIONS.map((r) => `<g class="region ${regionLit(r.id) ? 'lit' : ''} ${r.kind}">${regionArt(r.kind, r)}<text class="region-name" x="${r.x + r.w / 2}" y="${r.y + r.h + 26}" text-anchor="middle">${esc(r.name)}</text></g>`).join('');
  const links = LINKS.filter(([a, b]) => byId.has(a) && byId.has(b)).map(([a, b]) => {
    const A = byId.get(a)!.place, B = byId.get(b)!.place;
    const lit = save.visited[a] && save.visited[b];
    return `<line class="wlink ${lit ? 'lit' : ''}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`;
  }).join('');
  const nodes = views.map((v) => {
    const p = v.place;
    const isHere = p.id === o.current;
    const visited = !!save.visited[p.id] || isHere;
    const canGo = open.has(p.id) && !isHere;
    const isDest = o.dests.includes(p.id);
    const cls = ['wplace', visited ? 'visited' : 'gray', canGo ? 'can' : '', isDest ? 'dest' : '', isHere ? 'here' : ''].join(' ');
    return `<g class="${cls}" data-id="${p.id}" tabindex="0">
      ${isDest ? `<circle class="wring" cx="${p.x}" cy="${p.y}" r="26"/>` : ''}
      ${isHere ? `<circle class="wring here" cx="${p.x}" cy="${p.y}" r="24"/>` : ''}
      <circle class="wdot" cx="${p.x}" cy="${p.y}" r="14"/>
      <text class="wlabel" x="${p.x}" y="${p.y + 40}" text-anchor="middle">${esc(v.name)}</text>
    </g>`;
  }).join('');

  const svg = `<svg class="world-svg" xmlns="http://www.w3.org/2000/svg"><rect x="-400" y="-400" width="2400" height="1700" class="world-bg"/>
    <g class="wgrid">${Array.from({ length: 17 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="900"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="1600" y2="${i * 100}"/>`).join('')}</g>
    ${regions}${links}${nodes}</svg>`;
  stage.innerHTML = svg;
  const svgEl = stage.querySelector('svg')!;
  const setVB = (b: VB) => { vb = b; svgEl.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`); };

  let raf = 0;
  function animateTo(to: VB, ms = 900) {
    cancelAnimationFrame(raf);
    const from = { ...vb };
    const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const k = ease(t);
      setVB({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, w: from.w + (to.w - from.w) * k, h: from.h + (to.h - from.h) * k });
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function focus(id: string, width = 520, ms = 900) {
    const p = byId.get(id)?.place;
    if (!p) return;
    animateTo({ x: p.x - width / 2, y: p.y - (width * aspect()) / 2, w: width, h: width * aspect() }, ms);
  }
  function fitPlaces(ids: string[]) {
    const ps = ids.map((i) => byId.get(i)?.place).filter((p): p is NonNullable<typeof p> => !!p);
    if (!ps.length) return;
    const minX = Math.min(...ps.map((p) => p.x)) - 220, maxX = Math.max(...ps.map((p) => p.x)) + 220;
    const minY = Math.min(...ps.map((p) => p.y)) - 160, maxY = Math.max(...ps.map((p) => p.y)) + 200;
    let w = Math.max(maxX - minX, 520), hh = w * aspect();
    if (hh < maxY - minY) { hh = maxY - minY; w = hh / aspect(); }
    animateTo({ x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - hh / 2, w, h: hh });
  }
  function zoomBy(k: number, cx?: number, cy?: number) {
    const w = Math.max(300, Math.min(full().w, vb.w * k));
    const f = w / vb.w;
    const px = cx ?? vb.x + vb.w / 2, py = cy ?? vb.y + vb.h / 2;
    animateTo({ x: px - (px - vb.x) * f, y: py - (py - vb.y) * f, w, h: vb.h * f }, 250);
  }

  /* 交互：滚轮缩放、拖动平移 */
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    const px = vb.x + ((e.clientX - r.left) / r.width) * vb.w, py = vb.y + ((e.clientY - r.top) / r.height) * vb.h;
    zoomBy(e.deltaY > 0 ? 1.18 : 0.85, px, py);
  }, { passive: false });
  let drag: { x: number; y: number; vx: number; vy: number; moved: boolean } | null = null;
  stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, moved: false }; });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  function onMove(e: PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
    if (!drag.moved) return;
    cancelAnimationFrame(raf);
    setVB({ ...vb, x: drag.vx - (dx / W()) * vb.w, y: drag.vy - (dy / H()) * vb.h });
  }
  function onUp() { setTimeout(() => { drag = null; }, 0); }

  /* 点地点：弹出说明；有事可探则可“进入” */
  let selected = '';
  function select(id: string) {
    selected = id;
    const v = byId.get(id)!;
    const p = v.place;
    const evs = open.get(id) ?? [];
    const isHere = id === o.current;
    svgEl.querySelectorAll('.wplace').forEach((g) => g.classList.toggle('sel', (g as SVGGElement).dataset.id === id));
    const visited = !!save.visited[id] || isHere;
    card.replaceChildren(
      h('h3', {}, visited ? v.name : '？？？'),
      h('p', { class: 'wsub' }, visited ? (v.sub || ' ') : '此地你还没有到过。'),
      evs.length && !o.browseOnly
        ? h('button', { class: 'btn primary', onclick: () => { close(); o.onEnter(id); } }, isHere ? '留在此处' : `进入 · ${v.name}`)
        : h('p', { class: 'whint' }, isHere ? '你的灵识正在此处。' : o.browseOnly && evs.length ? '这里的事，待眼前之事了结后再去。' : '此刻这里没有可探之事。'));
    card.classList.add('on');
    focus(id, 460, 700);
  }
  stage.addEventListener('click', (e) => {
    if (drag?.moved) return;
    const g = (e.target as Element).closest<SVGGElement>('.wplace');
    if (g) select(g.dataset.id!);
  });

  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  function close() {
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    overlay.classList.add('out');
    setTimeout(() => overlay.remove(), 250);
    o.onClose();
  }

  /* 开场镜头：先停在当前所在处；有目的地则缓缓拉远、推向目的地 */
  const here = byId.get(o.current)?.place;
  if (here) setVB({ x: here.x - 260, y: here.y - (260 * 2 * aspect()) / 2, w: 520, h: 520 * aspect() });
  if (o.dests.length) {
    hint.textContent = o.dests.length === 1 ? `下一处：${byId.get(o.dests[0])?.name ?? ''}` : '请选择下一个去处（亮圈处）';
    setTimeout(() => animateTo(full(), 900), 500);
    setTimeout(() => {
      if (o.dests.length === 1) select(o.dests[0]);
      else fitPlaces([o.current, ...o.dests]);
    }, 1500);
  } else {
    hint.textContent = '滚轮缩放，拖动平移，点击地点查看';
  }
  return close;
}
