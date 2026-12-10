import type { Chapter } from '../types.ts';
import { ch00 } from './chapters/ch00.ts';
import { ch01 } from './chapters/ch01.ts';
import { ch02 } from './chapters/ch02.ts';
import { ch03 } from './chapters/ch03.ts';
import { ch04 } from './chapters/ch04.ts';
import { ch05 } from './chapters/ch05.ts';
import { ch06 } from './chapters/ch06.ts';
import { ch07 } from './chapters/ch07.ts';
import { ch08 } from './chapters/ch08.ts';
import { ch09 } from './chapters/ch09.ts';
import { ch10 } from './chapters/ch10.ts';
import { ch11 } from './chapters/ch11.ts';
import { ch12 } from './chapters/ch12.ts';
import { ch13 } from './chapters/ch13.ts';
import { ch14 } from './chapters/ch14.ts';
import { ch15 } from './chapters/ch15.ts';
import { ch16 } from './chapters/ch16.ts';
import { ch17 } from './chapters/ch17.ts';
import { ch18 } from './chapters/ch18.ts';

/** 全书回数（序章不计） */
export const TOTAL_CHAPTERS = 120;

/** 已写成的章回，按顺序排列；新写一回就加在这里。 */
export const CHAPTERS: Chapter[] = [ch00, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, ch11, ch12, ch13, ch14, ch15, ch16, ch17, ch18];

export function getChapter(n: number): Chapter | undefined {
  return CHAPTERS.find((c) => c.n === n);
}
