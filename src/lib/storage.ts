import type { ItemState } from "./leitner.ts";

/**
 * Everything the site remembers lives in one localStorage entry, on this browser only.
 * If storage is blocked (some browsers block it for file:// pages), the site still works
 * and simply forgets on reload.
 */
export interface Progress {
  version: 1;
  /** Lesson id -> epoch ms when the learner marked it done. */
  lessonsDone: Record<string, number>;
  /** Step-list id -> indexes of ticked steps. */
  steps: Record<string, number[]>;
  /** Practice item id -> spaced-practice state. */
  items: Record<string, ItemState>;
}

export const STORAGE_KEY = "learn-wsl:v1";

export function emptyProgress(): Progress {
  return { version: 1, lessonsDone: {}, steps: {}, items: {} };
}

/** Parse stored JSON defensively: anything unexpected falls back to empty progress. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as Partial<Progress>;
    if (data.version !== 1) return emptyProgress();
    return {
      version: 1,
      lessonsDone: isRecord(data.lessonsDone) ? (data.lessonsDone as Record<string, number>) : {},
      steps: isRecord(data.steps) ? (data.steps as Record<string, number[]>) : {},
      items: isRecord(data.items) ? (data.items as Record<string, ItemState>) : {},
    };
  } catch {
    return emptyProgress();
  }
}

function isRecord(value: unknown): boolean {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function browserStore(): KeyValueStore | null {
  try {
    const store = globalThis.localStorage;
    const probe = `${STORAGE_KEY}:probe`;
    store.setItem(probe, "1");
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

let memory: Progress | null = null;

export function loadProgress(): Progress {
  const store = browserStore();
  if (!store) return memory ?? emptyProgress();
  return parseProgress(store.getItem(STORAGE_KEY));
}

export function saveProgress(progress: Progress): void {
  memory = progress;
  const store = browserStore();
  if (store) store.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function updateProgress(change: (progress: Progress) => void): Progress {
  const progress = loadProgress();
  change(progress);
  saveProgress(progress);
  return progress;
}

export function resetProgress(): void {
  memory = null;
  const store = browserStore();
  if (store) store.removeItem(STORAGE_KEY);
}
