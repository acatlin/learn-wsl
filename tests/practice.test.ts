import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PracticeItem, QuizQuestion } from "../src/data/types.ts";
import { BOX_INTERVAL_DAYS, MAX_BOX, dueAt, isDue, newState, record } from "../src/lib/leitner.ts";
import { dueCount, interleave, selectSession } from "../src/lib/practice.ts";
import { STORAGE_KEY, emptyProgress, parseProgress } from "../src/lib/storage.ts";

const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.UTC(2026, 0, 1);

describe("Leitner scheduling", () => {
  it("treats unseen items as due", () => {
    assert.equal(isDue(undefined, T0), true);
    assert.equal(isDue(newState(), T0), true);
  });

  it("moves a right answer up one box and waits longer", () => {
    const once = record(undefined, true, T0);
    assert.equal(once.box, 2);
    assert.equal(dueAt(once), T0 + (BOX_INTERVAL_DAYS[1] ?? 0) * DAY);
    assert.equal(isDue(once, T0 + DAY - 1), false);
    assert.equal(isDue(once, T0 + DAY), true);
  });

  it("sends a miss back to box 1, due again at once", () => {
    let state = record(undefined, true, T0);
    state = record(state, true, T0 + DAY);
    state = record(state, false, T0 + 5 * DAY);
    assert.equal(state.box, 1);
    assert.equal(isDue(state, T0 + 5 * DAY), true);
    assert.equal(state.seen, 3);
    assert.equal(state.correct, 2);
  });

  it("caps at the last box", () => {
    let state = newState();
    for (let i = 0; i < 10; i += 1) state = record(state, true, T0 + i * 30 * DAY);
    assert.equal(state.box, MAX_BOX);
    assert.equal(dueAt(state) - state.last, (BOX_INTERVAL_DAYS[MAX_BOX - 1] ?? 0) * DAY);
  });
});

const question = (id: string, lesson: string): PracticeItem => ({
  kind: "quiz",
  item: { id, lesson, prompt: "?", options: ["a", "b", "c", "d"], answer: 0, explain: "" } satisfies QuizQuestion,
});

describe("practice sessions", () => {
  const pool = [
    question("q-0001-a", "0001"),
    question("q-0001-b", "0001"),
    question("q-0001-c", "0001"),
    question("q-0002-a", "0002"),
    question("q-0002-b", "0002"),
    question("q-0003-a", "0003"),
  ];

  it("interleaves lessons round-robin", () => {
    assert.deepEqual(
      interleave(pool).map((entry) => entry.item.id),
      ["q-0001-a", "q-0002-a", "q-0003-a", "q-0001-b", "q-0002-b", "q-0001-c"],
    );
  });

  it("puts due reviews before fresh items and skips items not due", () => {
    const states = {
      "q-0002-a": record(undefined, false, T0),
      "q-0001-a": record(undefined, true, T0),
    };
    const session = selectSession(pool, states, ["0001", "0002", "0003"], T0 + 60_000, 10).map((entry) => entry.item.id);
    assert.equal(session[0], "q-0002-a", "the missed item comes first");
    assert.ok(!session.includes("q-0001-a"), "an item answered right today is not due yet");
    assert.equal(session.length, 5);
    assert.equal(dueCount(pool, states, ["0001", "0002", "0003"], T0 + 60_000), 5);
  });

  it("respects the lesson filter and the size limit", () => {
    const session = selectSession(pool, {}, ["0001"], T0, 2);
    assert.deepEqual(
      session.map((entry) => entry.item.id),
      ["q-0001-a", "q-0001-b"],
    );
  });
});

describe("saved progress", () => {
  it("uses a versioned key", () => {
    assert.match(STORAGE_KEY, /:v1$/);
  });

  it("survives junk, wrong versions and partial data", () => {
    assert.deepEqual(parseProgress(null), emptyProgress());
    assert.deepEqual(parseProgress("not json"), emptyProgress());
    assert.deepEqual(parseProgress(JSON.stringify({ version: 2, lessonsDone: { "0001": 1 } })), emptyProgress());
    const partial = parseProgress(JSON.stringify({ version: 1, lessonsDone: { "0001": T0 }, steps: [] }));
    assert.deepEqual(partial.lessonsDone, { "0001": T0 });
    assert.deepEqual(partial.steps, {});
    assert.deepEqual(partial.items, {});
  });
});
