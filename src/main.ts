import './style.css';
import { h, esc, openModal, toast } from './dom.ts';
import type { Chapter, EventNode, Save } from './types.ts';
import { CHAPTERS, TOTAL_CHAPTERS, getChapter } from './data/index.ts';
import { clearSave, emptySave, exportCode, importCode, loadSave, writeSave } from './store.ts';
import {
  codexEntries, eventsAt, isCleared, isDone, isUnlocked, loadText, loadTitles, mapsFor,
  nextChapter, progress, resolveExcerpt,
} from './game.ts';
import type { PlaceView } from './data/maps.ts';

const app = document.getElementById('app')!;
let save: Save = loadSave() ?? emptySave();
const ui = { place: '' as string, map: '' as string };

const persist = () => writeSave(save);

/* ───────────── 首页 ───────────── */

function showTitle(): void {
  const existing = loadSave();
  const ch = getChapter(save.current);
  app.replaceChildren(
    h('main', { class: 'title' },
      h('div', { class: 'title-seal' }, '石'),
      h('h1', {}, '石头记'),
      h('p', { class: 'title-sub' }, '一块石头的红楼'),
      h('p', { class: 'title-lead' }, '你是女娲补天遗下的一块顽石。', h('br'), '随一僧一道入世，以石之眼，看一场梦。'),
      h('div', { class: 'title-btns' },
        existing && ch
          ? h('button', { class: 'btn primary', onclick: () => enterChapter(save.current) }, `继续 · ${ch.label} ${ch.title}`)
          : null,
        h('button', {
          class: existing ? 'btn' : 'btn primary',
          onclick: () => {
            if (existing && !confirm('从头开始会覆盖当前存档，确定吗？')) return;
            save = emptySave();
            persist();
            enterChapter(0);
          },
        }, existing ? '从头开始' : '开始'),
        h('button', { class: 'btn ghost', onclick: openSaveDialog }, '存档 / 读档'),
      ),
      h('p', { class: 'title-foot' }, `全书 ${TOTAL_CHAPTERS} 回，现已写成序章与前 ${CHAPTERS[CHAPTERS.length - 1].n} 回。原文引自《红楼梦》，进度自动保存在本机浏览器。`),
    ),
  );
}

/* ───────────── 章回 ───────────── */

function defaultPlace(ch: Chapter): string {
  if (ch.immobile) return ch.start;
  for (const tab of mapsFor(ch)) {
    for (const v of tab.views) {
      if (eventsAt(ch, save, v.place.id).open.some((e) => e.kind === 'main')) return v.place.id;
    }
  }
  return ch.start;
}

function enterChapter(n: number): void {
  const ch = getChapter(n);
  if (!ch) return;
  save.current = n;
  persist();
  ui.place = defaultPlace(ch);
  ui.map = '';
  renderPlay();
  if (!save.seen[n]) {
    save.seen[n] = 1;
    persist();
    showIntro(ch);
  }
}

function showIntro(ch: Chapter): void {
  const lines = ch.intro.map((l, i) => h('p', { style: `animation-delay:${0.6 + i * 1.1}s` }, l));
  const m = openModal(
    h('div', { class: 'intro' },
      h('div', { class: 'seal' }, ch.label),
      h('h2', {}, ch.title),
      ch.subtitle ? h('div', { class: 'sub' }, ch.subtitle) : null,
      h('div', { class: 'intro-lines' }, ...lines),
      h('button', { class: 'btn primary', onclick: () => m.close() }, ch.immobile ? '睁开眼' : '灵识出窍'),
    ),
    { cls: 'intro-box' },
  );
}

function renderPlay(): void {
  const ch = getChapter(save.current);
  if (!ch) return showTitle();
  const tabs = mapsFor(ch);
  // 选中的地点决定当前地图；没选地点时按标签页
  const tab = tabs.find((t) => t.views.some((v) => v.place.id === ui.place))
    ?? tabs.find((t) => t.map.id === ui.map) ?? tabs[0];
  ui.map = tab.map.id;
  const prog = progress(ch, save);

  const header = h('header', { class: 'bar' },
    h('div', { class: 'bar-title' },
      h('span', { class: 'seal' }, ch.label),
      h('span', { class: 'bar-name' }, ch.title),
      ch.subtitle ? h('span', { class: 'bar-sub' }, ch.subtitle) : null,
    ),
    h('div', { class: 'bar-prog', title: '必经事件完成数' },
      h('div', { class: 'bar-prog-fill', style: `width:${(prog.mainDone / prog.mainTotal) * 100}%` }),
      h('span', {}, `${prog.mainDone} / ${prog.mainTotal}`),
    ),
    h('nav', { class: 'bar-nav' },
      ch.anchor === 'baoyu'
        ? h('button', {
            class: 'btn small', title: '随玉：只见宝玉所在之事；离体：灵识去别处探听',
            onclick: () => { save.mode = save.mode === 'baoyu' ? 'free' : 'baoyu'; persist(); renderPlay(); },
          }, save.mode === 'baoyu' ? '随玉' : '离体')
        : null,
      h('button', { class: 'btn small', onclick: openChapterList }, '目录'),
      h('button', { class: 'btn small', onclick: openCodex }, '图鉴'),
      h('button', { class: 'btn small', onclick: openSaveDialog }, '存档'),
      h('button', { class: 'btn small', onclick: showTitle }, '首页'),
    ),
  );

  const tabBar = ch.immobile || tabs.length < 2 ? null : h('div', { class: 'tabs' },
    ...tabs.map((t) => h('button', {
      class: `tab ${t.map.id === ui.map ? 'on' : ''}`,
      onclick: () => { ui.map = t.map.id; ui.place = ''; renderPlay(); },
    }, t.map.name)));

  const mapBox = h('div', { class: 'map' });
  mapBox.innerHTML = mapSvg(ch, tab.map.id, tab.views, tab.map.links ?? []);
  mapBox.querySelectorAll<SVGGElement>('g.place').forEach((g) => {
    g.addEventListener('click', () => { ui.place = g.dataset.id!; renderPlay(); });
  });

  const clearBox = isCleared(ch, save) ? clearBanner(ch) : null;

  app.replaceChildren(h('div', { class: 'play' }, header,
    h('div', { class: 'stage' },
      h('div', { class: 'stage-map' }, tabBar, ch.immobile ? stoneScene() : mapBox),
      placePanel(ch, tab.views),
    ),
    clearBox));
}

function stoneScene(): HTMLElement {
  const box = h('div', { class: 'map stone-scene' });
  box.innerHTML = `<svg viewBox="0 0 800 500" role="img" aria-label="青埂峰下的一块顽石">
    <path class="mtn" d="M0 420 L120 260 L210 340 L330 190 L470 360 L560 280 L690 400 L800 330 L800 500 L0 500Z"/>
    <path class="mtn far" d="M0 360 L90 300 L180 350 L280 260 L400 340 L520 250 L640 330 L800 270 L800 500 L0 500Z"/>
    <ellipse class="stone-body" cx="400" cy="372" rx="92" ry="64"/>
    <path class="stone-hl" d="M338 352 Q372 318 420 326" />
    <circle class="stone-eye" cx="372" cy="360" r="5"/><circle class="stone-eye" cx="430" cy="360" r="5"/>
    <text x="400" y="470" class="place-label" text-anchor="middle">青埂峰下</text>
  </svg>`;
  return box;
}

function mapSvg(ch: Chapter, mapId: string, views: PlaceView[], links: [string, string][]): string {
  const byId = new Map(views.map((v) => [v.place.id, v]));
  const deco = mapId === 'xu'
    ? `<path class="mtn far" d="M0 400 L110 300 L220 380 L340 260 L470 390 L600 290 L720 380 L800 330 L800 500 L0 500Z"/>
       <path class="cloud" d="M420 90 q20-26 48-10 q22-20 46 4 q26-4 28 18 h-130 q-6-8 8-12z"/>
       <path class="cloud" d="M110 120 q16-20 38-8 q18-14 36 4 h-84 q-4-6 10-8z"/>`
    : mapId === 'gusu'
    ? `<path class="water" d="M0 250 q80-24 160 0 t160 0 t160 0 t160 0 t160 0"/>
       <path class="water" d="M0 280 q80-24 160 0 t160 0 t160 0 t160 0 t160 0"/>
       <path class="water" d="M0 440 q80-18 160 0 t160 0 t160 0 t160 0 t160 0"/>`
    : '';
  const lines = links
    .filter(([a, b]) => byId.has(a) && byId.has(b))
    .map(([a, b]) => {
      const A = byId.get(a)!.place, B = byId.get(b)!.place;
      return `<line class="link" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`;
    }).join('');
  const nodes = views.map((v) => {
    const ev = eventsAt(ch, save, v.place.id);
    const total = ev.open.length + ev.done.length + ev.locked.length;
    const state = ev.open.length ? 'ready' : total === 0 ? 'idle' : ev.locked.length ? 'wait' : 'cleared';
    const sel = ui.place === v.place.id ? ' sel' : '';
    return `<g class="place ${state}${sel}" data-id="${v.place.id}" tabindex="0">
      ${state === 'ready' ? `<circle class="ring" cx="${v.place.x}" cy="${v.place.y}" r="22"/>` : ''}
      <circle class="dot" cx="${v.place.x}" cy="${v.place.y}" r="15"/>
      ${ev.open.length ? `<text class="badge" x="${v.place.x}" y="${v.place.y + 5}" text-anchor="middle">${ev.open.length}</text>` : state === 'cleared' ? `<text class="badge" x="${v.place.x}" y="${v.place.y + 5}" text-anchor="middle">✓</text>` : ''}
      <text class="place-label" x="${v.place.x}" y="${v.place.y + 40}" text-anchor="middle">${esc(v.name)}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 800 500" role="img" aria-label="地图">${deco}${lines}${nodes}</svg>`;
}

function placePanel(ch: Chapter, views: PlaceView[]): HTMLElement {
  const view = views.find((v) => v.place.id === ui.place);
  if (!view) {
    return h('aside', { class: 'panel' }, h('p', { class: 'hint' }, '点选地图上的一处，灵识便落在那里。亮圈处有事可探。'));
  }
  const ev = eventsAt(ch, save, view.place.id);
  const row = (e: EventNode, state: 'open' | 'done') =>
    h('li', { class: `ev ${state}` },
      h('button', { onclick: () => openReader(ch, e) },
        h('span', { class: 'ev-mark' }, state === 'done' ? '✓' : e.kind === 'main' ? '◆' : e.kind === 'hidden' ? '✦' : '◇'),
        h('span', { class: 'ev-title' }, e.title),
        e.kind !== 'main' ? h('span', { class: 'ev-tag' }, e.kind === 'hidden' ? '隐' : '旁') : null,
      ));
  const none = !ev.open.length && !ev.done.length && !ev.locked.length;
  return h('aside', { class: 'panel' },
    h('h3', {}, view.name),
    view.sub ? h('p', { class: 'place-sub' }, view.sub) : null,
    none ? h('p', { class: 'hint' }, '此刻这里没有什么事可探。') : null,
    h('ul', { class: 'evs' },
      ...ev.open.map((e) => row(e, 'open')),
      ...ev.done.map((e) => row(e, 'done'))),
    ev.locked.length ? h('p', { class: 'hint locked-note' }, `此处还有 ${ev.locked.length} 件事，待前事看过方可得知。`) : null,
    ev.open.length === 0 && !none && ev.locked.length === 0 && !isCleared(ch, save)
      ? h('p', { class: 'hint' }, '这里的事都看过了，去别处看看吧。') : null,
  );
}

function clearBanner(ch: Chapter): HTMLElement {
  const next = nextChapter(ch);
  return h('div', { class: 'clear' },
    h('span', { class: 'seal red' }, '圆满'),
    h('span', {}, `${ch.label}所有必经之事都已看过。`),
    next
      ? h('button', { class: 'btn primary', onclick: () => enterChapter(next.n) }, `进入${next.label} · ${next.title}`)
      : h('span', { class: 'soon' }, `${ch.n + 1 > TOTAL_CHAPTERS ? '全书完' : `第 ${ch.n + 1} 回尚在编写中，敬请期待`}`),
  );
}

/* ───────────── 阅读浮层 ───────────── */

type Step = { kind: 'voice' | 'quote' | 'after'; text: string; verse?: boolean; src?: string };

async function openReader(ch: Chapter, ev: EventNode): Promise<void> {
  let steps: Step[];
  try {
    steps = [{ kind: 'voice', text: ev.voice }];
    for (const p of ev.pages) {
      const n = p.ch ?? (ch.n === 0 ? 1 : ch.n);
      const text = await loadText(n);
      const t = resolveExcerpt(text, p);
      if (!t) throw new Error(`找不到原文：${p.from}`);
      steps.push({ kind: 'quote', text: t, verse: p.verse, src: `《红楼梦》第${n}回` });
    }
    if (ev.after) steps.push({ kind: 'after', text: ev.after });
  } catch (e) {
    toast(`原文读取失败：${(e as Error).message}`);
    return;
  }
  const already = isDone(save, ev);
  let i = 0;
  const body = h('div', { class: 'reader-body' });
  const dots = h('div', { class: 'dots' });
  const prev = h('button', { class: 'btn small', onclick: () => go(-1) }, '上一页');
  const next = h('button', { class: 'btn primary', onclick: () => go(1) }, '');
  const m = openModal(
    h('div', { class: 'reader' },
      h('div', { class: 'reader-head' }, h('span', { class: 'seal' }, ev.kind === 'main' ? '必经' : ev.kind === 'hidden' ? '隐' : '旁'), h('h2', {}, ev.title)),
      body, h('div', { class: 'reader-foot' }, prev, dots, next)),
    { cls: 'reader-box' },
  );
  const finish = () => {
    if (!already) {
      const wasCleared = isCleared(ch, save);
      save.done[ev.id] = 1;
      if (ev.collect && !save.collected[ev.collect.id]) {
        save.collected[ev.collect.id] = 1;
        toast(`图鉴 · 得「${ev.collect.name}」`);
      }
      persist();
      m.close();
      renderPlay();
      if (!wasCleared && isCleared(ch, save)) toast(`${ch.label}圆满`);
    } else m.close();
  };
  function go(d: number) {
    if (d > 0 && i === steps.length - 1) return finish();
    i = Math.max(0, Math.min(steps.length - 1, i + d));
    draw();
  }
  function draw() {
    const s = steps[i];
    body.className = `reader-body ${s.kind}`;
    if (s.kind === 'voice') {
      body.replaceChildren(h('div', { class: 'label' }, '石头心语'), h('p', { class: 'voice-text' }, s.text));
    } else if (s.kind === 'after') {
      body.replaceChildren(h('div', { class: 'label' }, '心中所记'), h('p', { class: 'voice-text' }, s.text));
    } else {
      const lines = s.text.split('\n').map((l) => h('p', {}, l));
      body.replaceChildren(h('div', { class: 'label' }, `原文 · ${s.src}`), h('div', { class: `quote ${s.verse ? 'verse' : ''}` }, ...lines));
    }
    body.scrollTop = 0;
    prev.disabled = i === 0;
    next.textContent = i === steps.length - 1 ? (already ? '合卷' : '记下此事') : '下一页';
    dots.replaceChildren(...steps.map((_, k) => h('i', { class: k === i ? 'on' : '' })));
  }
  draw();
}

/* ───────────── 目录 / 图鉴 / 存档 ───────────── */

async function openChapterList(): Promise<void> {
  const titles = await loadTitles();
  const list = h('ul', { class: 'chlist' });
  const entries: { n: number; label: string; title: string; written: boolean }[] = [];
  for (const c of CHAPTERS) entries.push({ n: c.n, label: c.label, title: `${c.title}${c.subtitle ? ' · ' + c.subtitle : ''}`, written: true });
  const lastWritten = CHAPTERS[CHAPTERS.length - 1].n;
  for (let n = lastWritten + 1; n <= 18; n++) {
    const t = (titles[String(n)] ?? '').replace(/^第.+?回\s*/, '');
    entries.push({ n, label: `第${n}回`, title: t, written: false });
  }
  const m = openModal(h('div', { class: 'dialog' }, h('h2', {}, '章回目录'),
    h('p', { class: 'hint' }, `全书 ${TOTAL_CHAPTERS} 回，已写成 ${CHAPTERS.filter((c) => c.n > 0).length} 回，其余陆续补写。`), list));
  for (const e of entries) {
    const ch = getChapter(e.n);
    const unlocked = e.written && isUnlocked(e.n, save);
    const cleared = ch ? isCleared(ch, save) : false;
    list.append(h('li', { class: `${unlocked ? '' : 'off'} ${save.current === e.n ? 'cur' : ''}` },
      h('button', { disabled: !unlocked, onclick: () => { m.close(); enterChapter(e.n); } },
        h('span', { class: 'seal' }, e.label),
        h('span', { class: 'chl-title' }, e.title),
        h('span', { class: 'chl-state' }, cleared ? '✓ 已读' : !e.written ? '待写' : unlocked ? (save.current === e.n ? '当前' : '可入') : '未解锁'))));
  }
}

function openCodex(): void {
  const rows = codexEntries();
  const got = rows.filter((r) => save.collected[r.entry.id]).length;
  const grid = h('div', { class: 'codex' });
  for (const { ch, entry } of rows) {
    const has = !!save.collected[entry.id];
    grid.append(h('div', { class: `card ${has ? '' : 'unknown'}` },
      h('div', { class: 'card-ch' }, ch.label),
      h('h4', {}, has ? entry.name : '？'),
      h('p', {}, has ? entry.note : '尚未得见。')));
  }
  openModal(h('div', { class: 'dialog wide' }, h('h2', {}, '图鉴'), h('p', { class: 'hint' }, `已得 ${got} / ${rows.length}`), grid));
}

function openSaveDialog(): void {
  const code = h('textarea', { readonly: true, rows: 4 }) as HTMLTextAreaElement;
  code.value = exportCode(save);
  const input = h('textarea', { rows: 3, placeholder: '把存档码粘贴到这里' }) as HTMLTextAreaElement;
  const m = openModal(h('div', { class: 'dialog' },
    h('h2', {}, '存档 / 读档'),
    h('p', { class: 'hint' }, '进度会自动保存在本机浏览器里。换设备或清理浏览器数据前，请先复制存档码。'),
    h('h4', {}, '导出'), code,
    h('div', { class: 'row' }, h('button', {
      class: 'btn small',
      onclick: async () => { try { await navigator.clipboard.writeText(code.value); } catch { code.select(); document.execCommand('copy'); } toast('存档码已复制'); },
    }, '复制存档码')),
    h('h4', {}, '导入'), input,
    h('div', { class: 'row' },
      h('button', { class: 'btn small primary', onclick: () => {
        try {
          save = importCode(input.value);
          persist();
          m.close();
          toast('读档成功');
          getChapter(save.current) ? enterChapter(save.current) : showTitle();
        } catch { toast('存档码无效，请检查是否完整复制'); }
      } }, '读取'),
      h('button', { class: 'btn small ghost', onclick: () => {
        if (!confirm('清除本机存档并重新开始？此操作不能撤销。')) return;
        clearSave(); save = emptySave(); m.close(); showTitle();
      } }, '清除存档'))));
}

showTitle();
