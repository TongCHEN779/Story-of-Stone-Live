import type { Chapter } from '../types.ts';
import { ch00 } from './chapters/ch00.ts';
import { ch01 } from './chapters/ch01.ts';
import { ch02 } from './chapters/ch02.ts';
import { ch03 } from './chapters/ch03.ts';
import { ch04 } from './chapters/ch04.ts';
import { ch05 } from './chapters/ch05.ts';

/** 全书回数（序章不计） */
export const TOTAL_CHAPTERS = 120;

/** 已写成的章回，按顺序排列；新写一回就加在这里。 */
export const CHAPTERS: Chapter[] = [ch00, ch01, ch02, ch03, ch04, ch05];

export function getChapter(n: number): Chapter | undefined {
  return CHAPTERS.find((c) => c.n === n);
}
