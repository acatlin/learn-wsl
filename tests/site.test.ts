import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { LESSONS, REFERENCES } from "../src/data/course.ts";
import { DRILLS } from "../src/data/drills.ts";
import { QUESTIONS } from "../src/data/questions.ts";
import { htmlPages, parseGlossary, replaceRegion } from "../tools/build.ts";

/* These tests read the built pages: run `npm run build` first (`npm run check` does). */

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (file: string): string => readFileSync(path.join(ROOT, file), "utf8");
const pages = htmlPages();
const html = new Map(pages.map((page) => [page, read(page)]));
const idsIn = (source: string): Set<string> => new Set([...source.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1] ?? ""));

describe("pages", () => {
  it("include every lesson and reference page", () => {
    for (const lesson of LESSONS) assert.ok(html.has(`lessons/${lesson.file}.html`), `missing lessons/${lesson.file}.html`);
    for (const doc of REFERENCES) assert.ok(html.has(`reference/${doc.file}.html`), `missing reference/${doc.file}.html`);
    const lessonFiles = pages.filter((page) => page.startsWith("lessons/"));
    assert.equal(lessonFiles.length, LESSONS.length, "every lesson file is in the manifest");
  });

  it("share the stylesheet, script and site chrome", () => {
    for (const [page, source] of html) {
      const prefix = page.includes("/") ? "../" : "";
      assert.match(source, /^<!DOCTYPE html>\n<html lang="en">/, `${page}: doctype and lang`);
      assert.ok(source.includes(`<link rel="stylesheet" href="${prefix}assets/css/course.css">`), `${page}: stylesheet`);
      assert.ok(source.includes(`<script src="${prefix}assets/js/course.js" defer></script>`), `${page}: script`);
      assert.ok(source.includes(`<link rel="icon" href="${prefix}assets/icon.svg" type="image/svg+xml">`), `${page}: icon`);
      assert.match(source, /<!-- site-header -->\n<header class="site-header">/, `${page}: header not built`);
      assert.match(source, /<!-- site-footer -->\n<footer class="site-footer">/, `${page}: footer not built`);
      assert.match(source, /<meta name="description" content="[^"]{40,}">/, `${page}: description`);
    }
  });

  it("have no duplicate ids", () => {
    for (const [page, source] of html) {
      const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
      const dupes = ids.filter((id, index) => ids.indexOf(id) !== index);
      assert.deepEqual(dupes, [], `${page}: duplicate ids`);
    }
  });

  it("link only to files and anchors that exist", () => {
    for (const [page, source] of html) {
      for (const match of source.matchAll(/\bhref="([^"]+)"/g)) {
        const href = (match[1] ?? "").replace(/&amp;/g, "&");
        if (/^(https?:|mailto:)/.test(href)) continue;
        const [file = "", fragment] = href.split("#");
        const target = file === "" ? page : path.posix.normalize(path.posix.join(path.posix.dirname(page), file));
        assert.ok(existsSync(path.join(ROOT, target)), `${page}: broken link ${href}`);
        if (fragment && target.endsWith(".html")) {
          assert.ok(idsIn(read(target)).has(fragment), `${page}: no #${fragment} in ${target}`);
        }
      }
    }
  });

  it("use https for external links", () => {
    for (const [page, source] of html) {
      assert.doesNotMatch(source, /href="http:\/\//, `${page}: use https`);
    }
  });

  it("give every checklist a unique storage key", () => {
    const keys = [...html.values()].flatMap((source) => [...source.matchAll(/data-steps="([^"]+)"/g)].map((m) => m[1]));
    assert.equal(new Set(keys).size, keys.length, "duplicate data-steps keys");
  });
});

describe("lessons", () => {
  for (const [index, lesson] of LESSONS.entries()) {
    const file = `lessons/${lesson.file}.html`;
    it(`${file} follows the lesson pattern`, () => {
      const source = html.get(file) ?? "";
      assert.ok(source.includes(`<title>Lesson ${index + 1}: ${lesson.title}`), "title");
      assert.ok(source.includes(`Lesson ${index + 1} of ${LESSONS.length}`), "kicker");
      assert.ok(source.includes('class="win"'), "states one win");
      assert.ok(source.includes(`data-quiz="${lesson.id}"`), "quiz");
      assert.ok(source.includes(`data-drill="${lesson.id}"`), "drill");
      assert.ok(source.includes(`data-lesson="${lesson.id}"`), "done button");
      assert.ok(source.includes("Primary source"), "primary source");
      assert.ok(source.includes("Ask your tutor") && source.includes('href="../tutor.html"'), "tutor reminder");
      assert.match(source, /<!-- lesson-nav -->\n<nav class="lesson-nav"/, "lesson nav built");
      const citations = source.match(/class="src"/g)?.length ?? 0;
      assert.ok(citations >= 4, `only ${citations} citations`);
      assert.ok(QUESTIONS.some((q) => q.lesson === lesson.id) && DRILLS.some((d) => d.lesson === lesson.id), "has practice items");
    });
  }
});

describe("privacy", () => {
  const files = [...pages, "README.md", "MISSION.md", "NOTES.md", "RESOURCES.md", "GLOSSARY.md", "CLAUDE.md", "scripts/check-setup.sh"];
  it("publishes no email addresses or real Windows user folders", () => {
    for (const file of files) {
      const source = read(file);
      for (const match of source.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) {
        assert.match(match[0], /@example\.com$/, `${file}: email address ${match[0]}`);
      }
      for (const match of source.matchAll(/C:\\\\?Users\\\\?([\w.-]+)/g)) {
        assert.ok(["you", "ada"].includes(match[1] ?? ""), `${file}: Windows user folder ${match[0]}`);
      }
    }
  });
});

describe("scripts", () => {
  for (const script of ["scripts/check-setup.sh", "scripts/session-end-push.sh"]) {
    it(`${script} uses LF line endings and parses`, (t) => {
      assert.ok(!read(script).includes("\r"), "CRLF line endings");
      const result = spawnSync("bash", ["-n", path.join(ROOT, script)], { encoding: "utf8" });
      if (result.error) {
        t.skip("bash is not available");
        return;
      }
      assert.equal(result.status, 0, result.stderr);
    });
  }
});

describe("build helpers", () => {
  it("replace only between matching markers", () => {
    const page = "a\n<!-- x -->\nold\n<!-- /x -->\nb";
    assert.equal(replaceRegion(page, "x", "new"), "a\n<!-- x -->\nnew\n<!-- /x -->\nb");
    assert.equal(replaceRegion(page, "y", "new"), page);
  });

  it("parse the glossary format", () => {
    const parsed = parseGlossary("# T Glossary\n\nIntro line.\n\n## Group\n\n**Term**:\nDefinition one.\n_Avoid_: other\n\n**Two**:\nSecond.\n");
    assert.equal(parsed.title, "T Glossary");
    assert.equal(parsed.intro, "Intro line.");
    assert.equal(parsed.groups[0]?.heading, "Group");
    assert.deepEqual(parsed.groups[0]?.terms, [
      { term: "Term", definition: "Definition one.", avoid: "other" },
      { term: "Two", definition: "Second." },
    ]);
  });

  it("parse every term in GLOSSARY.md, each with what to avoid", () => {
    const parsed = parseGlossary(read("GLOSSARY.md"));
    const terms = parsed.groups.flatMap((group) => group.terms);
    assert.ok(terms.length >= 25, `only ${terms.length} terms`);
    for (const term of terms) {
      assert.ok(term.definition.length > 20, `${term.term}: definition`);
      assert.ok(term.avoid, `${term.term}: _Avoid_ line`);
    }
  });
});
