import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LESSONS } from "../src/data/course.ts";
import { QUESTIONS } from "../src/data/questions.ts";
import { wordCount } from "../src/lib/text.ts";

const lessonIds = new Set(LESSONS.map((lesson) => lesson.id));

describe("quiz bank", () => {
  it("has unique ids that name their lesson", () => {
    const seen = new Set<string>();
    for (const q of QUESTIONS) {
      assert.match(q.id, /^q-\d{4}-[a-z]$/, q.id);
      assert.ok(!seen.has(q.id), `duplicate id ${q.id}`);
      seen.add(q.id);
      assert.equal(q.id.slice(2, 6), q.lesson, `${q.id} is filed under lesson ${q.lesson}`);
      assert.ok(lessonIds.has(q.lesson), `${q.id}: unknown lesson ${q.lesson}`);
    }
  });

  it("covers every lesson with at least four questions", () => {
    for (const id of lessonIds) {
      const count = QUESTIONS.filter((q) => q.lesson === id).length;
      assert.ok(count >= 4, `lesson ${id} has only ${count} questions`);
    }
  });

  it("gives every option in a question the same number of words", () => {
    for (const q of QUESTIONS) {
      const counts = q.options.map(wordCount);
      assert.equal(new Set(counts).size, 1, `${q.id}: option word counts ${counts.join(", ")}`);
    }
  });

  it("keeps option lengths close, so length is no clue", () => {
    for (const q of QUESTIONS) {
      const lengths = q.options.map((option) => option.length);
      const longest = Math.max(...lengths);
      const correct = q.options[q.answer]?.length ?? 0;
      const others = lengths.filter((_, index) => index !== q.answer);
      assert.ok(
        !(correct === longest && others.every((length) => correct - length >= 8)),
        `${q.id}: the correct option is clearly the longest`,
      );
    }
    const longestIsRight = QUESTIONS.filter((q) => {
      const lengths = q.options.map((option) => option.length);
      return lengths[q.answer] === Math.max(...lengths);
    }).length;
    assert.ok(longestIsRight / QUESTIONS.length <= 0.35, `"pick the longest" wins ${longestIsRight} of ${QUESTIONS.length}`);
  });

  it("has four distinct options and a valid answer", () => {
    for (const q of QUESTIONS) {
      assert.equal(q.options.length, 4, q.id);
      assert.equal(new Set(q.options).size, 4, `${q.id}: repeated option`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${q.id}: answer out of range`);
      for (const option of q.options) {
        assert.doesNotMatch(option, /\b(all|none) of the above\b/i, `${q.id}: avoid "all/none of the above"`);
      }
    }
  });

  it("varies the correct position within each lesson and across the bank", () => {
    for (const id of lessonIds) {
      const positions = new Set(QUESTIONS.filter((q) => q.lesson === id).map((q) => q.answer));
      assert.ok(positions.size >= 3, `lesson ${id} uses only positions ${[...positions].join(", ")}`);
    }
    const tally = [0, 0, 0, 0];
    for (const q of QUESTIONS) tally[q.answer] = (tally[q.answer] ?? 0) + 1;
    for (const [position, count] of tally.entries()) {
      const share = count / QUESTIONS.length;
      assert.ok(share >= 0.15 && share <= 0.35, `position ${position} is correct in ${(share * 100).toFixed(0)}% of questions`);
    }
  });

  it("explains every answer and cites https sources", () => {
    for (const q of QUESTIONS) {
      assert.ok(q.explain.trim().length >= 40, `${q.id}: explanation too short`);
      assert.match(q.explain.trim(), /[.!?)]$/, `${q.id}: explanation should end a sentence`);
      if (q.source) assert.match(q.source.href, /^https:\/\//, `${q.id}: source must be https`);
    }
    const cited = QUESTIONS.filter((q) => q.source).length;
    assert.ok(cited / QUESTIONS.length >= 0.8, `only ${cited} of ${QUESTIONS.length} questions cite a source`);
  });
});
