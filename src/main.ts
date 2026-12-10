import './style.css';
import { h, openModal, toast } from './dom.ts';
import type { Beat, Chapter, EventNode, Save } from './types.ts';
import { CHAPTERS, TOTAL_CHAPTERS, getChapter } from './data/index.ts';
import { findPlace, placeAt } from './data/maps.ts';
import { clearSave, emptySave, exportCode, importCode, loadSave, writeSave } from './store.ts';
import {
  beatsOf, codexEntries, isCleared, isDone, isUnlocked, loadText, loadTitles, nextChapter, openByPlace, resolveExcerpt,
} from './game.ts';
import { ART_SCENES, sceneSvg, setCam, setLayers } from './scenes.ts';
import { openWorld } from './world.ts';

const app = document.getElementById('app')!;
let save: Save = loadSave() ?? emptySave();
const persist = () => writeSave(save);

/** 画面质量：精细（手绘滤镜）或简化（性能不足时） */
const LITE_KEY = 'story-of-stone-lite';
const isLite = () => { try { return localStorage.getItem(LITE_KEY) === '1'; } catch { return false; } };
function setLite(on: boolean): void {
  try { localStorage.setItem(LITE_KEY, on ? '1' : '0'); } catch { /* 忽略 */ }
  G?.root.classList.toggle('lite', on);
}
/** 进入游戏后测一小段帧率，太卡就自动改用简化画面 */
function probeFps(g: Game): void {
  if (isLite() || document.visibilityState !== 'visible') return;
  setTimeout(() => {
    let n = 0;
    const t0 = performance.now();
    const f = () => {
      n++;
      if (G !== g) return;
      if (performance.now() - t0 < 1500) requestAnimationFrame(f);
      else if (document.visibilityState === 'visible' && n / ((performance.now() - t0) / 1000) < 24) {
        setLite(true);
        toast('画面较卡，已切换为简化画面（菜单里可改回）');
      }
    };
    requestAnimationFrame(f);
  }, 2500);
}

/* ───────────── 首页 ───────────── */

function showTitle(): void {
  teardownGame();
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

/* ───────────── 游戏主界面 ───────────── */

interface Game {
  ch: Chapter;
  root: HTMLElement;
  wrap: HTMLElement;
  dialog: HTMLElement;
  speaker: HTMLElement;
  line: HTMLElement;
  options: HTMLElement;
  side: HTMLElement;
  sideBtn: HTMLElement;
  sideBody: HTMLElement;
  placeTitle: HTMLElement;
  sceneId: string;
  layers: Set<string>;
  ev: EventNode | null;
  beats: Beat[];
  i: number;
  typing: { timer: number; full: string } | null;
  /** 点击暂时无效（场景切换中、总图打开中） */
  busy: boolean;
  ready: boolean;
  shown: EventNode[];
  onKey: (e: KeyboardEvent) => void;
}

let G: Game | null = null;

function teardownGame(): void {
  if (G) {
    document.removeEventListener('keydown', G.onKey);
    if (G.typing) clearInterval(G.typing.timer);
    G = null;
  }
}

function enterChapter(n: number): void {
  const ch = getChapter(n);
  if (!ch) return;
  teardownGame();
  save.current = n;
  const valid = ch.events.some((e) => e.loc === save.at);
  if (!valid) save.at = ch.start;
  if (n !== save.current || !save.seen[n]) save.at = ch.start;
  persist();
  buildGame(ch);
  if (!save.seen[n]) {
    save.seen[n] = 1;
    persist();
    showIntro(ch, () => proceed());
  } else proceed();
}

function buildGame(ch: Chapter): void {
  const wrap = h('div', { class: 'scene-wrap' });
  const speaker = h('div', { class: 'speaker' }, '石');
  const line = h('p', { class: 'line' });
  const dialog = h('div', { class: 'dialog-box hidden' }, speaker, line, h('span', { class: 'more' }, '▼'));
  const options = h('div', { class: 'options hidden' });
  const placeTitle = h('div', { class: 'place-title' });
  const sideBody = h('div', { class: 'side-body' });
  const side = h('aside', { class: 'side' },
    h('div', { class: 'side-head' }, h('h3', {}, '原文'), h('button', { class: 'wbtn', 'aria-label': '关闭', onclick: () => toggleSide(false) }, '✕')),
    sideBody);
  const sideBtn = h('button', { class: 'hbtn', onclick: () => toggleSide() }, '原文', h('i', { class: 'dot' }));
  const prog = h('span', { class: 'hud-prog' });
  const hud = h('header', { class: 'hud' },
    h('div', { class: 'hud-left' }, h('span', { class: 'seal' }, ch.label), h('span', { class: 'hud-title' }, ch.title), prog),
    h('nav', { class: 'hud-right' },
      sideBtn,
      h('button', { class: 'hbtn', onclick: () => showWorld(true) }, '总图'),
      h('button', { class: 'hbtn', onclick: openMenu }, '菜单')));
  const root = h('div', { class: 'game' }, wrap, h('div', { class: 'vignette' }), hud, placeTitle, options, dialog, side);

  const onKey = (e: KeyboardEvent) => {
    if (document.querySelector('.modal, .world')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      if ((document.activeElement as HTMLElement | null)?.tagName === 'BUTTON') return;
      e.preventDefault();
      advance();
    } else if (e.key === 't' || e.key === 'T') toggleSide();
    else if (e.key === 'm' || e.key === 'M') showWorld(true);
  };
  document.addEventListener('keydown', onKey);
  root.addEventListener('click', (e) => {
    if ((e.target as Element).closest('button, .side, .options, .card')) return;
    advance();
  });

  G = {
    ch, root, wrap, dialog, speaker, line, options, side, sideBtn, sideBody, placeTitle,
    sceneId: '', layers: new Set(), ev: null, beats: [], i: -1, typing: null, busy: false, ready: false, shown: [], onKey,
  };
  const updateProg = () => {
    const main = ch.events.filter((e) => e.kind === 'main');
    prog.textContent = `${main.filter((e) => isDone(save, e)).length} / ${main.length}`;
  };
  (G as any).updateProg = updateProg;
  updateProg();
  G.shown = ch.events.filter((e) => isDone(save, e));
  root.classList.toggle('lite', isLite());
  app.replaceChildren(root);
  probeFps(G);
  const place = findPlace(save.at);
  const first = ch.events.find((e) => e.loc === save.at && !isDone(save, e)) ?? ch.events.find((e) => !isDone(save, e)) ?? ch.events[0];
  showScene(first.scene, first.show ?? [], [800, 450, 1]);
  void place;
  renderSide();
}

/** 切换场景（交叉淡入）或只更新图层 */
/** 手绘原图替换：若 public/art/<场景id>.webp|jpg|png 存在，就用它盖住矢量画 */
const artCache = new Map<string, string | null>();
function findArt(id: string): Promise<string | null> {
  if (artCache.has(id)) return Promise.resolve(artCache.get(id)!);
  const base = import.meta.env.BASE_URL;
  const tryExt = (i: number): Promise<string | null> => {
    const exts = ['webp', 'jpg', 'png'];
    if (i >= exts.length) return Promise.resolve(null);
    const url = `${base}art/${id}.${exts[i]}`;
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(url);
      im.onerror = () => res(null);
      im.src = url;
    }).then((u) => (u as string | null) ?? tryExt(i + 1));
  };
  return tryExt(0).then((u) => { artCache.set(id, u); return u; });
}

function showScene(id: string, layers: string[], cam?: [number, number, number]): void {
  const g = G!;
  if (g.sceneId !== id) {
    const old = g.wrap.querySelector('.scene-svg');
    const holder = h('div', { class: 'scene-holder in' });
    holder.innerHTML = sceneSvg(id);
    g.wrap.append(holder);
    if (ART_SCENES.includes(id)) void findArt(id).then((url) => {
      if (!url || !holder.isConnected) return;
      const im = h('img', { class: 'scene-art', src: url, alt: '' });
      holder.append(im);
      holder.classList.add('has-art');
    });
    if (old) {
      const oh = old.parentElement!;
      oh.classList.add('out');
      setTimeout(() => oh.remove(), 1000);
    }
    g.sceneId = id;
    g.layers = new Set();
  }
  layers.forEach((l) => g.layers.add(l));
  const svg = g.wrap.querySelector('.scene-holder:last-child')!;
  setLayers(svg, g.layers);
  if (cam) setCam(svg, cam);
}

function currentSvgRoot(): Element {
  return G!.wrap.querySelector('.scene-holder:last-child')!;
}

/* 旁白：逐字出现，点击补全或进入下一句 */
function typeLine(text: string, after: boolean): void {
  const g = G!;
  g.speaker.textContent = after ? '石 · 心中' : '石';
  g.dialog.classList.toggle('after', after);
  g.dialog.classList.remove('hidden', 'done');
  g.line.textContent = '';
  if (g.typing) clearInterval(g.typing.timer);
  let k = 0;
  const timer = window.setInterval(() => {
    k++;
    g.line.textContent = text.slice(0, k);
    if (k >= text.length) finishTyping();
  }, 55);
  g.typing = { timer, full: text };
}

function finishTyping(): void {
  const g = G!;
  if (!g.typing) return;
  clearInterval(g.typing.timer);
  g.line.textContent = g.typing.full;
  g.typing = null;
  g.dialog.classList.add('done');
}

function advance(): void {
  const g = G;
  if (!g || g.busy || !g.ready) return;
  if (g.typing) return finishTyping();
  if (!g.ev) return;
  g.i++;
  if (g.i >= g.beats.length) return finishEvent();
  const b = g.beats[g.i];
  if (b.show || b.cam) showScene(g.sceneId, b.show ?? [], b.cam ?? [800, 450, 1]);
  typeLine(b.text, b.kind === 'after');
}

function startEvent(ev: EventNode): void {
  const g = G!;
  g.ev = ev;
  g.beats = beatsOf(ev);
  if (!ev.beats?.length && ev.pages.some((p) => p.verse)) {
    // 诗词也要出现在对话框里：读到原文后，把诗句按对子插到心语之后
    void quotesOf(g.ch, ev).then((qs) => {
      if (G !== g || g.ev !== ev) return;
      const verses: Beat[] = [];
      ev.pages.forEach((p, k) => {
        if (!p.verse || !qs[k]) return;
        // 短句两句一屏；整行很长的（曲、赋）按标点断成小段
        const lines = qs[k].split('\n').map((x) => x.trim()).filter(Boolean).flatMap((ln) => {
          if (ln.length <= 34) return [ln];
          const parts = ln.match(/[^，。；！？、]+[，。；！？、”’]*/g) ?? [ln];
          const out: string[] = [];
          let cur = '';
          for (const q of parts) {
            if (cur && (cur + q).length > 26) { out.push(cur); cur = ''; }
            cur += q;
          }
          if (cur) out.push(cur);
          return out;
        });
        const per = 2;
        for (let a = 0; a < lines.length; a += per) verses.push({ text: lines.slice(a, a + per).join('\n'), kind: 'after' });
      });
      let at = g.beats.findIndex((b) => b.kind === 'after');
      if (at < 0) at = g.beats.length;
      g.beats.splice(Math.max(at, g.i + 1), 0, ...verses);
    });
  }
  g.i = -1;
  g.ready = false;
  g.options.classList.add('hidden');
  g.dialog.classList.add('hidden');
  const newPlace = save.at !== ev.loc || !save.visited[ev.loc];
  save.at = ev.loc;
  save.visited[ev.loc] = 1;
  persist();
  if (!g.shown.includes(ev)) g.shown.push(ev);
  g.shown.sort((a, b) => g.ch.events.indexOf(a) - g.ch.events.indexOf(b));
  showScene(ev.scene, ev.show ?? [], g.beats[0]?.cam ?? [800, 450, 1]);
  renderSide(ev, true);
  let delay = 700;
  if (newPlace || g.placeTitle.dataset.at !== ev.loc) {
    const v = placeAt(findPlace(ev.loc)!, g.ch.n);
    g.placeTitle.dataset.at = ev.loc;
    g.placeTitle.replaceChildren(h('div', { class: 'pt-name' }, v?.name ?? ''));
    if (v?.sub) g.placeTitle.append(h('div', { class: 'pt-sub' }, v.sub));
    g.placeTitle.classList.remove('show');
    void g.placeTitle.offsetWidth;
    g.placeTitle.classList.add('show');
    delay = 1900;
  }
  g.busy = true;
  setTimeout(() => {
    if (G !== g) return;
    g.busy = false;
    g.ready = true;
    advance();
  }, delay);
}

function finishEvent(): void {
  const g = G!;
  const ev = g.ev!;
  const ch = g.ch;
  const wasCleared = isCleared(ch, save);
  save.done[ev.id] = 1;
  if (ev.collect && !save.collected[ev.collect.id]) {
    save.collected[ev.collect.id] = 1;
    toast(`图鉴 · 得「${ev.collect.name}」`);
  }
  persist();
  (g as any).updateProg();
  g.ev = null;
  g.ready = false;
  g.dialog.classList.add('hidden');
  if (!wasCleared && isCleared(ch, save)) toast(`${ch.label}圆满`);
  proceed();
}

/** 一件事看完后：继续本处的事、前往下一处，或本回圆满 */
function proceed(): void {
  const g = G;
  if (!g) return;
  const ch = g.ch;
  const open = openByPlace(ch, save);
  const here = open.get(save.at) ?? [];
  const elsewhere = [...open.keys()].filter((k) => k !== save.at);
  const cleared = isCleared(ch, save);
  g.ready = false;

  if (here.length === 1 && here[0].kind === 'main') return startEvent(here[0]);

  const withMain = elsewhere.filter((k) => open.get(k)!.some((e) => e.kind === 'main'));
  const dests = withMain.length ? withMain : elsewhere;
  const opts: (HTMLElement | null)[] = [];
  const title = here.length ? '此处还有可探之事' : dests.length ? '此处已无事，该去下一处了' : cleared ? `${ch.label}圆满` : '这里暂时无事可探';
  for (const e of here) {
    opts.push(h('button', { class: 'opt', onclick: () => startEvent(e) },
      h('span', {}, e.title), e.kind !== 'main' ? h('em', {}, e.kind === 'hidden' ? '隐' : '旁') : null));
  }
  for (const d of dests) {
    const v = placeAt(findPlace(d)!, ch.n);
    opts.push(h('button', { class: 'opt go', onclick: () => goTo(d) }, h('span', {}, `前往 · ${v?.name ?? ''}`), v?.sub ? h('em', {}, v.sub) : null));
  }
  if (cleared) {
    const next = nextChapter(ch);
    opts.push(next
      ? h('button', { class: 'opt next', onclick: () => enterChapter(next.n) }, h('span', {}, `进入${next.label} · ${next.title}`))
      : h('p', { class: 'opt-note' }, ch.n + 1 > TOTAL_CHAPTERS ? '全书完。' : `第 ${ch.n + 1} 回尚在编写中，敬请期待。`));
  }
  g.options.replaceChildren(h('div', { class: 'opt-title' }, title), ...opts.filter((x): x is HTMLElement => !!x));
  g.options.classList.remove('hidden');
}

/** 直接转场：不经过总图，背景在下一件事开始时自行切换 */
function goTo(id: string): void {
  const g = G!;
  save.at = id;
  save.visited[id] = 1;
  persist();
  g.options.classList.add('hidden');
  proceed();
}

/* ───────────── 总图 ───────────── */

function showWorld(browseOnly: boolean, dests: string[] = []): void {
  const g = G;
  if (!g) return;
  const midEvent = !!g.ev;
  g.busy = true;
  openWorld({
    ch: g.ch, save, current: save.at, dests, browseOnly: browseOnly && midEvent,
    onEnter: (id) => {
      save.at = id;
      save.visited[id] = 1;
      persist();
      g.options.classList.add('hidden');
      g.busy = false;
      proceed();
    },
    onClose: () => { setTimeout(() => { g.busy = false; }, 50); },
  });
}

/* ───────────── 原文侧栏 ───────────── */

const quoteCache = new Map<string, Promise<string[]>>();
function quotesOf(ch: Chapter, ev: EventNode): Promise<string[]> {
  let p = quoteCache.get(ev.id);
  if (!p) {
    p = Promise.all(ev.pages.map(async (pg) => {
      const n = pg.ch ?? (ch.n === 0 ? 1 : ch.n);
      const t = await loadText(n);
      return resolveExcerpt(t, pg) ?? '';
    }));
    quoteCache.set(ev.id, p);
  }
  return p;
}

function toggleSide(force?: boolean): void {
  const g = G;
  if (!g) return;
  const on = force ?? !g.side.classList.contains('on');
  g.side.classList.toggle('on', on);
  g.root.classList.toggle('side-on', on);
  if (on) {
    g.sideBtn.classList.remove('has-new');
    g.sideBody.querySelector('.src.current')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
}

function renderSide(current?: EventNode, isNew = false): void {
  const g = G!;
  const ch = g.ch;
  g.sideBody.replaceChildren();
  if (!g.shown.length) g.sideBody.append(h('p', { class: 'hint' }, '随着剧情推进，这里会收入相应的《红楼梦》原文。'));
  for (const ev of g.shown) {
    const sec = h('section', { class: `src ${ev === current ? 'current' : ''}` });
    const v = placeAt(findPlace(ev.loc)!, ch.n);
    sec.append(h('h4', {}, ev.title), h('div', { class: 'src-where' }, v?.name ?? ''));
    g.sideBody.append(sec);
    quotesOf(ch, ev).then((qs) => {
      qs.forEach((q, i) => {
        const verse = ev.pages[i].verse;
        sec.append(h('div', { class: `quote ${verse ? 'verse' : ''}` }, ...q.split('\n').map((l) => h('p', {}, l))));
      });
    }, () => sec.append(h('p', { class: 'hint' }, '原文读取失败。')));
  }
  if (isNew && !g.side.classList.contains('on')) g.sideBtn.classList.add('has-new');
  if (g.side.classList.contains('on')) g.sideBody.querySelector('.src.current')?.scrollIntoView({ block: 'start' });
}

/* ───────────── 开场卡 ───────────── */

function showIntro(ch: Chapter, done: () => void): void {
  const g = G!;
  g.busy = true;
  const lines = ch.intro.map((l, i) => h('p', { style: `animation-delay:${0.8 + i * 1.4}s` }, l));
  const card = h('div', { class: 'card intro-card' },
    h('div', { class: 'seal' }, ch.label),
    h('h2', {}, ch.title),
    ch.subtitle ? h('div', { class: 'sub' }, ch.subtitle) : null,
    h('div', { class: 'intro-lines' }, ...lines),
    h('button', { class: 'btn primary', style: `animation-delay:${0.8 + ch.intro.length * 1.4}s`, onclick: () => { card.classList.add('out'); setTimeout(() => card.remove(), 600); g.busy = false; done(); } }, ch.immobile ? '睁开眼' : '灵识出窍'));
  g.root.append(card);
}

/* ───────────── 菜单 ───────────── */

function openMenu(): void {
  const m = openModal(h('div', { class: 'dialog' },
    h('h2', {}, '菜单'),
    h('div', { class: 'menu' },
      h('button', { class: 'btn', onclick: () => { m.close(); openChapterList(); } }, '章回目录'),
      h('button', { class: 'btn', onclick: () => { m.close(); openCodex(); } }, '图鉴'),
      h('button', { class: 'btn', onclick: () => { m.close(); openSaveDialog(); } }, '存档 / 读档'),
      h('button', { class: 'btn', onclick: () => { setLite(!isLite()); m.close(); toast(isLite() ? '已切换为简化画面' : '已切换为精细画面'); } }, isLite() ? '画面：简化（点此改回精细）' : '画面：精细（卡顿时可改为简化）'),
      G?.ch.anchor === 'baoyu'
        ? h('button', { class: 'btn', onclick: () => { save.mode = save.mode === 'baoyu' ? 'free' : 'baoyu'; persist(); m.close(); proceed(); } }, save.mode === 'baoyu' ? '切换为离体探听' : '切换为随玉')
        : null,
      h('button', { class: 'btn', onclick: () => { m.close(); showTitle(); } }, '回到首页'))));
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
