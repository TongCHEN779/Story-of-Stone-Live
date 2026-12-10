import type { Save } from './types.ts';

const KEY = 'story-of-stone-save-v1';

export function emptySave(): Save {
  return { v: 1, current: 0, done: {}, collected: {}, seen: {}, mode: 'free', visited: {}, at: '' };
}

export function loadSave(): Save | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writeSave(s: Save): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 隐私模式等写不进去时，进度只保留在本次页面里 */
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* 同上 */
  }
}

function normalize(o: any): Save {
  if (!o || o.v !== 1) throw new Error('存档格式不对');
  const s = emptySave();
  s.current = Number.isInteger(o.current) ? o.current : 0;
  s.done = o.done && typeof o.done === 'object' ? o.done : {};
  s.collected = o.collected && typeof o.collected === 'object' ? o.collected : {};
  s.seen = o.seen && typeof o.seen === 'object' ? o.seen : {};
  s.visited = o.visited && typeof o.visited === 'object' ? o.visited : {};
  s.at = typeof o.at === 'string' ? o.at : '';
  s.mode = o.mode === 'baoyu' ? 'baoyu' : 'free';
  return s;
}

/** 导出为一段可复制的存档码 */
export function exportCode(s: Save): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(s))));
}

/** 从存档码还原；格式不对会抛错 */
export function importCode(code: string): Save {
  const json = decodeURIComponent(escape(atob(code.trim())));
  return normalize(JSON.parse(json));
}
