import type { Beat, Chapter, EventNode, Save, ChapterText, Excerpt } from './types.ts';
import { CHAPTERS, getChapter } from './data/index.ts';

export const isDone = (s: Save, e: EventNode) => !!s.done[e.id];

/** 前置事件都已完成，且本事件还没做 */
export function isAvailable(s: Save, e: EventNode): boolean {
  if (isDone(s, e)) return false;
  return (e.needs ?? []).every((id) => s.done[id]);
}

/** 随玉模式只显示宝玉在场的事件，离体模式显示其余；非 baoyu 章回不过滤。 */
function modeAllows(ch: Chapter, s: Save, e: EventNode): boolean {
  if (ch.anchor !== 'baoyu') return true;
  return s.mode === 'baoyu' ? !!e.withBaoyu : !e.withBaoyu;
}

export interface PlaceEvents {
  /** 现在可以探索的 */
  open: EventNode[];
  done: EventNode[];
  /** 还没解锁的（隐藏事件不计入） */
  locked: EventNode[];
}

export function eventsAt(ch: Chapter, s: Save, placeId: string): PlaceEvents {
  const here = ch.events.filter((e) => e.loc === placeId && modeAllows(ch, s, e));
  return {
    open: here.filter((e) => isAvailable(s, e)),
    done: here.filter((e) => isDone(s, e)),
    locked: here.filter((e) => !isDone(s, e) && !isAvailable(s, e) && e.kind !== 'hidden'),
  };
}

export function progress(ch: Chapter, s: Save) {
  const main = ch.events.filter((e) => e.kind === 'main');
  return {
    mainDone: main.filter((e) => isDone(s, e)).length,
    mainTotal: main.length,
    allDone: ch.events.filter((e) => isDone(s, e)).length,
    allTotal: ch.events.length,
  };
}

export function isCleared(ch: Chapter, s: Save): boolean {
  return ch.events.filter((e) => e.kind === 'main').every((e) => isDone(s, e));
}

/** 下一个已写成的章回（没有则 undefined） */
export function nextChapter(ch: Chapter): Chapter | undefined {
  return CHAPTERS.find((c) => c.n === ch.n + 1);
}

/** 章回是否可进入：序章总可进；其余需前一回已通关 */
export function isUnlocked(n: number, s: Save): boolean {
  if (n === 0) return true;
  const prev = getChapter(n - 1);
  return !!prev && isCleared(prev, s);
}

/** 各地点现在可进入的事件（按地点分组，已按随玉/离体模式过滤） */
export function openByPlace(ch: Chapter, s: Save): Map<string, EventNode[]> {
  const m = new Map<string, EventNode[]>();
  for (const e of ch.events) {
    if (isAvailable(s, e) && modeAllows(ch, s, e)) {
      const list = m.get(e.loc) ?? [];
      list.push(e);
      m.set(e.loc, list);
    }
  }
  return m;
}

const SENT = /[^。！？]+[。！？]?[”’」』]*/g;

/** 事件的旁白分句：手写的 beats 优先，否则把 voice 与 after 按句拆开 */
export function beatsOf(e: EventNode): Beat[] {
  if (e.beats?.length) return e.beats;
  const split = (t: string) => (t.match(SENT) ?? [t]).map((x) => x.trim()).filter(Boolean);
  return [
    ...split(e.voice).map((text): Beat => ({ text, kind: 'voice' })),
    ...(e.after ? split(e.after).map((text): Beat => ({ text, kind: 'after' })) : []),
  ];
}

/** 在某回原文里截取 excerpt 指向的一段，找不到返回 null。 */
export function resolveExcerpt(text: ChapterText, ex: Excerpt): string | null {
  const all = text.blocks.map((b) => b.s).join('\n');
  const a = all.indexOf(ex.from);
  if (a < 0) return null;
  if (!ex.to) return ex.from;
  const b = all.indexOf(ex.to, a);
  if (b < 0) return null;
  return all.slice(a, b + ex.to.length);
}

const cache = new Map<number, Promise<ChapterText>>();
export function loadText(n: number): Promise<ChapterText> {
  let p = cache.get(n);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}text/ch${String(n).padStart(3, '0')}.json`).then((r) => {
      if (!r.ok) throw new Error(`原文加载失败：第 ${n} 回`);
      return r.json();
    });
    p.catch(() => cache.delete(n));
    cache.set(n, p);
  }
  return p;
}

let titles: Promise<Record<string, string>> | undefined;
export function loadTitles(): Promise<Record<string, string>> {
  titles ??= fetch(`${import.meta.env.BASE_URL}text/index.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return titles;
}

/** 图鉴：所有已写成章回里的收集项 */
export function codexEntries() {
  return CHAPTERS.flatMap((c) => c.events.filter((e) => e.collect).map((e) => ({ ch: c, entry: e.collect! })));
}
