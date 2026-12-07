import type { PracticeItem } from "../data/types.ts";
import { isDue, type ItemState } from "./leitner.ts";

export function itemId(entry: PracticeItem): string {
  return entry.item.id;
}

export function itemLesson(entry: PracticeItem): string {
  return entry.item.lesson;
}

/**
 * Pick a practice session.
 * Due items that were answered before come first (they are slipping), then items never seen.
 * Within that order, lessons are interleaved round-robin so consecutive questions differ in topic.
 * Only items from the given lessons are eligible; pass every lesson id to practise everything.
 */
export function selectSession(
  pool: PracticeItem[],
  states: Record<string, ItemState | undefined>,
  lessons: string[],
  now: number,
  size: number,
): PracticeItem[] {
  const allowed = new Set(lessons);
  const eligible = pool.filter((entry) => allowed.has(itemLesson(entry)) && isDue(states[itemId(entry)], now));
  const reviews = eligible.filter((entry) => (states[itemId(entry)]?.seen ?? 0) > 0);
  const fresh = eligible.filter((entry) => (states[itemId(entry)]?.seen ?? 0) === 0);
  return [...interleave(reviews), ...interleave(fresh)].slice(0, size);
}

/** Round-robin across lessons, keeping each lesson's own order. */
export function interleave(items: PracticeItem[]): PracticeItem[] {
  const byLesson = new Map<string, PracticeItem[]>();
  for (const entry of items) {
    const queue = byLesson.get(itemLesson(entry)) ?? [];
    queue.push(entry);
    byLesson.set(itemLesson(entry), queue);
  }
  const queues = [...byLesson.values()];
  const out: PracticeItem[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const queue of queues) {
      const next = queue.shift();
      if (next) {
        out.push(next);
        added = true;
      }
    }
  }
  return out;
}

/** Count of items due now, across the given lessons. */
export function dueCount(
  pool: PracticeItem[],
  states: Record<string, ItemState | undefined>,
  lessons: string[],
  now: number,
): number {
  const allowed = new Set(lessons);
  return pool.filter((entry) => allowed.has(itemLesson(entry)) && isDue(states[itemId(entry)], now)).length;
}
