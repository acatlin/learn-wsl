/**
 * Spaced practice with Leitner boxes.
 * A new or missed item sits in box 1 and is due at once.
 * Each correct answer moves it up a box, and each box waits longer before the item is due again.
 */

export interface ItemState {
  box: number;
  /** Epoch milliseconds of the last answer. */
  last: number;
  seen: number;
  correct: number;
}

const DAY = 24 * 60 * 60 * 1000;

/** Days to wait before an item in box N (1-based) is due again. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 21] as const;
export const MAX_BOX = BOX_INTERVAL_DAYS.length;

export function newState(): ItemState {
  return { box: 1, last: 0, seen: 0, correct: 0 };
}

/** The state after one answer. */
export function record(state: ItemState | undefined, wasCorrect: boolean, now: number): ItemState {
  const prev = state ?? newState();
  return {
    box: wasCorrect ? Math.min(prev.box + 1, MAX_BOX) : 1,
    last: now,
    seen: prev.seen + 1,
    correct: prev.correct + (wasCorrect ? 1 : 0),
  };
}

export function dueAt(state: ItemState): number {
  const index = Math.min(Math.max(state.box, 1), MAX_BOX) - 1;
  const days = BOX_INTERVAL_DAYS[index] ?? 0;
  return state.last + days * DAY;
}

export function isDue(state: ItemState | undefined, now: number): boolean {
  if (!state || state.seen === 0) return true;
  return now >= dueAt(state);
}
