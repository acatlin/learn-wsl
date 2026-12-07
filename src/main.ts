/*
 * Browser entry point. esbuild bundles this file and everything it imports into
 * assets/js/course.js, a plain script that also works when a page is opened from disk.
 * Each widget looks for its own markup and does nothing on pages without it.
 */
import { DRILLS } from "./data/drills.ts";
import { QUESTIONS } from "./data/questions.ts";
import { LESSONS } from "./data/course.ts";
import type { Drill, PracticeItem, QuizQuestion } from "./data/types.ts";
import { checkDrill } from "./lib/drill.ts";
import { record } from "./lib/leitner.ts";
import { dueCount, selectSession } from "./lib/practice.ts";
import { loadProgress, resetProgress, updateProgress } from "./lib/storage.ts";

const SHELL_LABEL: Record<Drill["shell"], string> = { bash: "bash · Ubuntu (WSL)", ps: "PowerShell · Windows" };

/** Turn `backticked` spans into <code> elements, everything else into text nodes. */
function richText(text: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  text.split(/(`[^`]+`)/).forEach((part) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
      const code = document.createElement("code");
      code.textContent = part.slice(1, -1);
      fragment.append(code);
    } else if (part) {
      fragment.append(document.createTextNode(part));
    }
  });
  return fragment;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function recordAnswer(id: string, correct: boolean): void {
  updateProgress((progress) => {
    progress.items[id] = record(progress.items[id], correct, Date.now());
  });
}

// ---------------------------------------------------------------- copy buttons

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = el("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function addCopyButton(container: HTMLElement, getText: () => string, label = "Copy"): void {
  const button = el("button", "copy-btn", label);
  button.type = "button";
  button.setAttribute("aria-label", `${label} to clipboard`);
  button.addEventListener("click", async () => {
    const ok = await copyText(getText());
    button.textContent = ok ? "Copied" : "Press Ctrl+C";
    window.setTimeout(() => (button.textContent = label), 1600);
  });
  container.append(button);
}

function initCopyButtons(): void {
  document.querySelectorAll<HTMLElement>(".cmd:not([data-shell='out']), .copyable").forEach((block) => {
    const pre = block.querySelector("pre");
    if (!pre) return;
    addCopyButton(block, () => (pre.textContent ?? "").replace(/\n$/, ""));
  });
}

// ---------------------------------------------------------------- step lists

function initSteps(): void {
  document.querySelectorAll<HTMLOListElement>("ol.steps[data-steps]").forEach((list) => {
    const key = list.dataset.steps ?? "";
    const done = new Set(loadProgress().steps[key] ?? []);
    Array.from(list.children).forEach((child, index) => {
      if (!(child instanceof HTMLLIElement)) return;
      const box = el("input", "step-box");
      box.type = "checkbox";
      box.checked = done.has(index);
      box.setAttribute("aria-label", `Mark step ${index + 1} done`);
      child.classList.toggle("is-done", box.checked);
      box.addEventListener("change", () => {
        child.classList.toggle("is-done", box.checked);
        updateProgress((progress) => {
          const set = new Set(progress.steps[key] ?? []);
          if (box.checked) set.add(index);
          else set.delete(index);
          progress.steps[key] = [...set].sort((a, b) => a - b);
        });
      });
      child.prepend(box);
    });
  });
}

// ---------------------------------------------------------------- quiz

function renderQuestion(question: QuizQuestion, number: number, onAnswer?: (correct: boolean) => void): HTMLElement {
  const box = el("fieldset", "q");
  const legend = el("legend");
  legend.append(el("span", "q-num", `${number}. `), richText(question.prompt));
  box.append(legend);
  const list = el("div", "q-options");
  const feedback = el("div", "q-feedback");
  feedback.setAttribute("aria-live", "polite");
  const name = `${question.id}-${Math.random().toString(36).slice(2, 8)}`;
  const inputs: HTMLInputElement[] = [];

  question.options.forEach((option, index) => {
    const label = el("label", "q-opt");
    const input = el("input");
    input.type = "radio";
    input.name = name;
    input.value = String(index);
    inputs.push(input);
    label.append(input, richText(option));
    input.addEventListener("change", () => {
      const correct = index === question.answer;
      inputs.forEach((other) => (other.disabled = true));
      label.classList.add(correct ? "is-right" : "is-wrong");
      const right = list.children[question.answer];
      if (right) right.classList.add("is-right");
      feedback.replaceChildren(
        el("strong", correct ? "ok" : "no", correct ? "Correct. " : "Not quite. "),
        richText(question.explain),
      );
      if (question.source) {
        const link = el("a", "src", question.source.label);
        link.href = question.source.href;
        link.rel = "noopener";
        feedback.append(" ", el("span", "src-label", "Source: "), link);
      }
      recordAnswer(question.id, correct);
      onAnswer?.(correct);
    });
    list.append(label);
  });

  box.append(list, feedback);
  return box;
}

function initQuizzes(): void {
  document.querySelectorAll<HTMLElement>(".quiz[data-quiz]").forEach((host) => {
    const lesson = host.dataset.quiz ?? "";
    const questions = QUESTIONS.filter((q) => q.lesson === lesson);
    if (questions.length === 0) return;
    let answered = 0;
    let right = 0;
    const score = el("p", "quiz-score");
    score.setAttribute("aria-live", "polite");
    host.replaceChildren();
    questions.forEach((question, index) => {
      host.append(
        renderQuestion(question, index + 1, (correct) => {
          answered += 1;
          if (correct) right += 1;
          score.textContent =
            answered === questions.length
              ? `You got ${right} of ${questions.length}. Missed ones come back on the Practice page.`
              : `${right} of ${answered} so far.`;
        }),
      );
    });
    host.append(score);
  });
}

// ---------------------------------------------------------------- drills

function renderDrill(drill: Drill, onAnswer?: (correct: boolean) => void): HTMLElement {
  const box = el("div", "drill-item");
  box.append(el("p", "drill-shell", SHELL_LABEL[drill.shell]));
  const prompt = el("p", "drill-prompt");
  prompt.append(richText(drill.prompt));
  box.append(prompt);

  const form = el("form", "drill-form");
  const input = el("input", "drill-input");
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("aria-label", "Type the command");
  input.placeholder = drill.shell === "ps" ? "PS> type the command" : "$ type the command";
  const check = el("button", "drill-check", "Check");
  check.type = "submit";
  const reveal = el("button", "drill-reveal", "Show answer");
  reveal.type = "button";
  reveal.hidden = true;
  form.append(input, check, reveal);
  const feedback = el("div", "drill-feedback");
  feedback.setAttribute("aria-live", "polite");
  box.append(form, feedback);

  let attempts = 0;
  let settled = false;
  const settle = (correct: boolean): void => {
    if (settled) return;
    settled = true;
    recordAnswer(drill.id, correct);
    onAnswer?.(correct);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value.trim() === "") return;
    attempts += 1;
    if (checkDrill(drill, input.value)) {
      feedback.replaceChildren(el("strong", "ok", "Correct. "), richText(drill.explain));
      input.disabled = true;
      check.disabled = true;
      reveal.hidden = true;
      settle(attempts === 1);
    } else {
      feedback.replaceChildren(
        el("strong", "no", "Not yet. "),
        document.createTextNode(attempts < 2 ? "Check spelling, spaces and options, then try again." : "Try once more, or show the answer."),
      );
      if (attempts >= 2) reveal.hidden = false;
    }
  });

  reveal.addEventListener("click", () => {
    const answer = el("code", "drill-answer", drill.answer);
    feedback.replaceChildren(el("strong", "no", "Answer: "), answer, document.createTextNode(" "), richText(drill.explain));
    input.disabled = true;
    check.disabled = true;
    reveal.hidden = true;
    settle(false);
  });

  return box;
}

function initDrills(): void {
  document.querySelectorAll<HTMLElement>(".drill[data-drill]").forEach((host) => {
    const lesson = host.dataset.drill ?? "";
    const drills = DRILLS.filter((d) => d.lesson === lesson);
    host.replaceChildren(...drills.map((drill) => renderDrill(drill)));
  });
}

// ---------------------------------------------------------------- lesson progress

function initLessonDone(): void {
  document.querySelectorAll<HTMLButtonElement>("button.lesson-done[data-lesson]").forEach((button) => {
    const id = button.dataset.lesson ?? "";
    const paint = (): void => {
      const done = Boolean(loadProgress().lessonsDone[id]);
      button.textContent = done ? "Done ✓  (click to undo)" : "Mark this lesson done";
      button.classList.toggle("is-done", done);
    };
    button.addEventListener("click", () => {
      updateProgress((progress) => {
        if (progress.lessonsDone[id]) delete progress.lessonsDone[id];
        else progress.lessonsDone[id] = Date.now();
      });
      paint();
    });
    paint();
  });
}

function initCourseMap(): void {
  const progress = loadProgress();
  let next: HTMLElement | undefined;
  for (const item of document.querySelectorAll<HTMLElement>("[data-map-lesson]")) {
    const id = item.dataset.mapLesson ?? "";
    const done = Boolean(progress.lessonsDone[id]);
    item.classList.toggle("is-done", done);
    item.classList.remove("is-next");
    const status = item.querySelector<HTMLElement>(".map-status");
    if (status) status.textContent = done ? "done" : "";
    if (!done && !next) next = item;
  }
  next?.classList.add("is-next");
  const doneCount = Object.keys(progress.lessonsDone).length;
  document.querySelectorAll<HTMLElement>("[data-progress-summary]").forEach((node) => {
    node.textContent = `${doneCount} of ${LESSONS.length} lessons done`;
  });
  const due = dueCount(practicePool(), progress.items, startedLessons(), Date.now());
  document.querySelectorAll<HTMLElement>("[data-due-count]").forEach((node) => {
    node.textContent = String(due);
  });
}

// ---------------------------------------------------------------- practice

function practicePool(): PracticeItem[] {
  return [
    ...QUESTIONS.map((item): PracticeItem => ({ kind: "quiz", item })),
    ...DRILLS.map((item): PracticeItem => ({ kind: "drill", item })),
  ];
}

/** Lessons the learner has finished or answered anything from; all lessons if none yet. */
function startedLessons(): string[] {
  const progress = loadProgress();
  const touched = new Set(Object.keys(progress.lessonsDone));
  for (const entry of practicePool()) {
    if (progress.items[entry.item.id]) touched.add(entry.item.lesson);
  }
  return touched.size > 0 ? [...touched] : LESSONS.map((lesson) => lesson.id);
}

function initPractice(): void {
  const host = document.getElementById("practice");
  if (!host) return;
  const scope = host.querySelector<HTMLSelectElement>("#practice-scope");
  const start = host.querySelector<HTMLButtonElement>("#practice-start");
  const stage = host.querySelector<HTMLElement>("#practice-stage");
  const reset = host.querySelector<HTMLButtonElement>("#practice-reset");
  if (!scope || !start || !stage) return;

  const lessonsFor = (value: string): string[] =>
    value === "all" ? LESSONS.map((lesson) => lesson.id) : value === "started" ? startedLessons() : [value];

  const run = (): void => {
    const progress = loadProgress();
    const session = selectSession(practicePool(), progress.items, lessonsFor(scope.value), Date.now(), 10);
    stage.replaceChildren();
    if (session.length === 0) {
      stage.append(el("p", "practice-empty", "Nothing is due here right now. Come back tomorrow, or pick another set."));
      return;
    }
    let index = 0;
    let right = 0;
    const counter = el("p", "practice-counter");
    const card = el("div", "practice-card");
    const next = el("button", "practice-next", "Next");
    next.type = "button";
    next.hidden = true;
    stage.append(counter, card, next);

    const show = (): void => {
      const entry = session[index];
      if (!entry) return;
      counter.textContent = `Item ${index + 1} of ${session.length} · Lesson ${Number(entry.item.lesson)}`;
      next.hidden = true;
      const onAnswer = (correct: boolean): void => {
        if (correct) right += 1;
        next.hidden = false;
        next.textContent = index + 1 < session.length ? "Next" : "Finish";
        next.focus();
      };
      card.replaceChildren(entry.kind === "quiz" ? renderQuestion(entry.item, index + 1, onAnswer) : renderDrill(entry.item, onAnswer));
    };

    next.addEventListener("click", () => {
      index += 1;
      if (index < session.length) {
        show();
        return;
      }
      const due = dueCount(practicePool(), loadProgress().items, lessonsFor(scope.value), Date.now());
      stage.replaceChildren(
        el("p", "practice-done", `Session done: ${right} of ${session.length} right on the first try.`),
        el(
          "p",
          "",
          due > 0
            ? `${due} ${due === 1 ? "item is" : "items are"} still due. Start another round, or stop here and come back tomorrow.`
            : "Everything in this set is scheduled for later. Come back tomorrow.",
        ),
      );
      initCourseMap();
    });
    show();
  };

  start.addEventListener("click", run);
  reset?.addEventListener("click", () => {
    resetProgress();
    stage.replaceChildren(el("p", "", "Progress cleared on this browser."));
    initCourseMap();
  });
}

// ---------------------------------------------------------------- boot

function boot(): void {
  document.documentElement.classList.add("js");
  initCopyButtons();
  initSteps();
  initQuizzes();
  initDrills();
  initLessonDone();
  initCourseMap();
  initPractice();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
