// 校验章回数据：引用的原文能否找到、前置事件与地点是否存在、必经事件能否走通。
// 运行：npm run validate（需要 Node 22.18+，直接执行 TypeScript）
import { readFileSync } from 'node:fs';
import { CHAPTERS } from '../src/data/index.ts';
import { findPlace } from '../src/data/maps.ts';
import type { ChapterText } from '../src/types.ts';

const texts = new Map<number, string>();
function textOf(n: number): string {
  if (!texts.has(n)) {
    const t: ChapterText = JSON.parse(readFileSync(new URL(`../public/text/ch${String(n).padStart(3, '0')}.json`, import.meta.url), 'utf8'));
    texts.set(n, t.blocks.map((b) => b.s).join('\n'));
  }
  return texts.get(n)!;
}

let errors = 0;
const err = (m: string) => { errors++; console.error('✗', m); };
const ids = new Set<string>();
const allEvents = CHAPTERS.flatMap((c) => c.events);
for (const e of allEvents) { if (ids.has(e.id)) err(`事件 id 重复：${e.id}`); ids.add(e.id); }

for (const c of CHAPTERS) {
  const local = new Set(c.events.map((e) => e.id));
  if (!findPlace(c.start)) err(`${c.label} 起点地点不存在：${c.start}`);
  const places = new Set(c.events.map((e) => e.loc));
  if (c.immobile && places.size > 1) err(`${c.label} 设为石头不能动，却有多个地点`);
  for (const e of c.events) {
    if (!findPlace(e.loc)) err(`${e.id} 地点不存在：${e.loc}`);
    for (const n of e.needs ?? []) if (!local.has(n)) err(`${e.id} 的前置 ${n} 不在本回`);
    e.pages.forEach((p, i) => {
      const all = textOf(p.ch ?? (c.n === 0 ? 1 : c.n));
      const a = all.indexOf(p.from);
      if (a < 0) return err(`${e.id} 第 ${i + 1} 页找不到起点：${p.from}`);
      if (all.indexOf(p.from, a + 1) >= 0 && p.to) { /* 起点重复但从首次出现算起，允许 */ }
      if (p.to && all.indexOf(p.to, a) < 0) err(`${e.id} 第 ${i + 1} 页找不到终点：${p.to}`);
      const len = (p.to ? all.indexOf(p.to, a) + p.to.length : a + p.from.length) - a;
      if (len > 700) err(`${e.id} 第 ${i + 1} 页太长（${len} 字），请拆分`);
    });
  }
  // 必经事件可达：从无前置的事件出发，逐步解锁，应能完成全部事件
  const done = new Set<string>();
  let progress = true;
  while (progress) {
    progress = false;
    for (const e of c.events) {
      if (!done.has(e.id) && (e.needs ?? []).every((n) => done.has(n))) { done.add(e.id); progress = true; }
    }
  }
  for (const e of c.events) if (!done.has(e.id)) err(`${c.label} 的 ${e.id} 永远无法解锁（前置成环？）`);
  if (!c.events.some((e) => e.kind === 'main')) err(`${c.label} 没有必经事件`);
  console.log(`${c.label} ${c.title}：${c.events.length} 个事件（必经 ${c.events.filter((e) => e.kind === 'main').length}），${places.size} 个地点`);
}
if (errors) { console.error(`\n共 ${errors} 处问题`); process.exit(1); }
console.log('\n✓ 数据校验通过');
