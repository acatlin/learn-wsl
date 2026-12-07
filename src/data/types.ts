/** Shapes shared by the course data, the browser widgets, the build and the tests. */

export interface Lesson {
  /** Four-digit id, also the file-name prefix: "0001". */
  id: string;
  /** File name without extension, under lessons/. */
  file: string;
  title: string;
  /** One line for the course map. */
  summary: string;
  minutes: number;
}

export interface ReferenceDoc {
  file: string;
  title: string;
  summary: string;
}

export interface Source {
  label: string;
  href: string;
}

export interface QuizQuestion {
  /** Unique, stable id: "q-0001-a". Progress is stored against it. */
  id: string;
  lesson: string;
  prompt: string;
  /** Every option has the same number of words, so length gives nothing away. */
  options: string[];
  /** Index into options. */
  answer: number;
  /** Shown after any answer: why the right answer is right. */
  explain: string;
  source?: Source;
}

export interface Drill {
  /** Unique, stable id: "d-0002-a". */
  id: string;
  lesson: string;
  /** What the learner should do, in words. */
  prompt: string;
  /** Where the command runs. */
  shell: "bash" | "ps";
  /** Regular-expression sources; a normalized answer must fully match one. */
  accept: string[];
  /** The model answer, shown on request. It must match accept. */
  answer: string;
  explain: string;
}

/** A practice item is either kind of question. */
export type PracticeItem =
  | { kind: "quiz"; item: QuizQuestion }
  | { kind: "drill"; item: Drill };
