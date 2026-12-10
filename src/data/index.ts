import type { Chapter } from '../types.ts';
import { ch00 } from './chapters/ch00.ts';
import { ch01 } from './chapters/ch01.ts';
import { ch02 } from './chapters/ch02.ts';

/** 全书回数（序章不计） */
export const TOTAL_CHAPTERS = 120;

/** 已写成的章回，按顺序排列；新写一回就加在这里。 */
export const CHAPTERS: Chapter[] = [ch00, ch01, ch02];

export function getChapter(n: number): Chapter | undefined {
  return CHAPTERS.find((c) => c.n === n);
}
