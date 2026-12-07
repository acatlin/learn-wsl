/*
 * Build the site in place, so the repository itself is the site.
 *   node tools/build.ts          bundle the scripts, generate pages, refresh shared page parts
 *   node tools/build.ts --site   ...and copy the public files into _site/ for GitHub Pages
 * The build is idempotent: CI runs it and fails if the committed files differ.
 */
import { build } from "esbuild";
import { Marked, marked } from "marked";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LESSONS, REFERENCES, REPO_URL, SITE_TITLE, SITE_TAGLINE } from "../src/data/course.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const rel = (...parts: string[]): string => path.join(ROOT, ...parts);

/** Pages at the top level, in lessons/ and in reference/ get their shared parts refreshed. */
export const TOP_PAGES = ["index.html", "practice.html", "tutor.html", "resources.html"];

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ------------------------------------------------------------------ shared page parts

/** pagePath is relative to the repo root, with forward slashes: "lessons/0001-install-wsl.html". */
function prefixFor(pagePath: string): string {
  return pagePath.includes("/") ? "../" : "";
}

function siteHeader(pagePath: string): string {
  const p = prefixFor(pagePath);
  const links: Array<[string, string]> = [
    ["index.html#lessons", "Lessons"],
    ["reference/cheat-sheet.html", "Cheat sheet"],
    ["reference/glossary.html", "Glossary"],
    ["practice.html", "Practice"],
    ["tutor.html", "AI tutor"],
    ["resources.html", "Resources"],
  ];
  const nav = links
    .map(([href, label]) => {
      const current = href.split("#")[0] === pagePath && !href.includes("#") ? ' aria-current="page"' : "";
      return `<a href="${p}${href}"${current}>${label}</a>`;
    })
    .join("\n    ");
  return [
    `<header class="site-header">`,
    `  <a class="brand" href="${p}index.html">${SITE_TITLE}</a>`,
    `  <nav class="site-nav" aria-label="Site">`,
    `    ${nav}`,
    `  </nav>`,
    `</header>`,
  ].join("\n");
}

function siteFooter(): string {
  return [
    `<footer class="site-footer">`,
    `  <p>${SITE_TITLE}: ${SITE_TAGLINE}. <a href="${REPO_URL}">Source on GitHub</a>.`,
    `  Your progress is saved in this browser only.</p>`,
    `</footer>`,
  ].join("\n");
}

function lessonNav(lessonId: string): string {
  const index = LESSONS.findIndex((lesson) => lesson.id === lessonId);
  const prev = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  const parts = [`<nav class="lesson-nav" aria-label="Lesson sequence">`];
  parts.push(
    prev
      ? `  <a class="prev" href="${prev.file}.html">← Lesson ${index}: ${escapeHtml(prev.title)}</a>`
      : `  <a class="prev" href="../index.html#lessons">← Course map</a>`,
  );
  parts.push(
    next
      ? `  <a class="next" href="${next.file}.html">Lesson ${index + 2}: ${escapeHtml(next.title)} →</a>`
      : `  <a class="next" href="../practice.html">Practice everything →</a>`,
  );
  parts.push(`</nav>`);
  return parts.join("\n");
}

function courseMap(): string {
  const items = LESSONS.map(
    (lesson, index) => `  <li data-map-lesson="${lesson.id}">
    <span class="map-num">${index + 1}</span>
    <span class="map-body"><a href="lessons/${lesson.file}.html">${escapeHtml(lesson.title)}</a>
    <span class="map-summary">${escapeHtml(lesson.summary)}</span></span>
    <span class="map-meta">${lesson.minutes} min <span class="map-status"></span></span>
  </li>`,
  ).join("\n");
  return `<ol class="course-map">\n${items}\n</ol>`;
}

function referenceList(): string {
  const items = REFERENCES.map(
    (doc) => `  <li><a href="reference/${doc.file}.html">${escapeHtml(doc.title)}</a>: ${escapeHtml(doc.summary)}</li>`,
  ).join("\n");
  return `<ul class="reference-list">\n${items}\n</ul>`;
}

/** Replace the text between <!-- name --> and <!-- /name --> markers. */
export function replaceRegion(html: string, name: string, content: string): string {
  const pattern = new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`);
  if (!pattern.test(html)) return html;
  return html.replace(pattern, (_match, open: string, close: string) => `${open}\n${content}\n${close}`);
}

function refreshPage(pagePath: string): void {
  const file = rel(pagePath);
  const before = readFileSync(file, "utf8");
  let html = replaceRegion(before, "site-header", siteHeader(pagePath));
  html = replaceRegion(html, "site-footer", siteFooter());
  html = replaceRegion(html, "course-map", courseMap());
  html = replaceRegion(html, "reference-list", referenceList());
  const lessonMatch = /^lessons\/(\d{4})-/.exec(pagePath);
  if (lessonMatch?.[1]) html = replaceRegion(html, "lesson-nav", lessonNav(lessonMatch[1]));
  if (html !== before) writeFileSync(file, html);
}

// ------------------------------------------------------------------ generated pages

function pageShell(opts: { pagePath: string; title: string; description: string; bodyClass: string; main: string }): string {
  const p = prefixFor(opts.pagePath);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(opts.title)} · ${SITE_TITLE}</title>
<meta name="description" content="${escapeHtml(opts.description)}">
<link rel="stylesheet" href="${p}assets/css/course.css">
<link rel="icon" href="${p}assets/icon.svg" type="image/svg+xml">
<script src="${p}assets/js/course.js" defer></script>
</head>
<body class="${opts.bodyClass}">
<!-- generated from markdown by tools/build.ts: edit the .md file, not this page -->
<!-- site-header -->
${siteHeader(opts.pagePath)}
<!-- /site-header -->
<main id="main">
${opts.main}
</main>
<!-- site-footer -->
${siteFooter()}
<!-- /site-footer -->
</body>
</html>
`;
}

interface GlossaryTerm {
  term: string;
  definition: string;
  avoid?: string;
}

interface GlossaryGroup {
  heading?: string;
  terms: GlossaryTerm[];
}

/** Parse GLOSSARY.md in the teach workspace format: **Term**: then definition lines, then _Avoid_: aliases. */
export function parseGlossary(markdown: string): { title: string; intro: string; groups: GlossaryGroup[] } {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let title = "Glossary";
  const intro: string[] = [];
  const groups: GlossaryGroup[] = [{ terms: [] }];
  let current: GlossaryTerm | undefined;
  let inTerms = false;

  const group = (): GlossaryGroup => groups[groups.length - 1] as GlossaryGroup;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith("# ")) {
      title = line.slice(2).trim();
      continue;
    }
    if (line.startsWith("## ")) {
      current = undefined;
      inTerms = true;
      const heading = line.slice(3).trim();
      if (heading.toLowerCase() === "terms") continue;
      if (group().terms.length === 0 && !group().heading) group().heading = heading;
      else groups.push({ heading, terms: [] });
      continue;
    }
    const termMatch = /^\*\*(.+?)\*\*:\s*(.*)$/.exec(line);
    if (termMatch) {
      inTerms = true;
      current = { term: termMatch[1] ?? "", definition: termMatch[2] ?? "" };
      group().terms.push(current);
      continue;
    }
    const avoidMatch = /^_Avoid_:\s*(.*)$/.exec(line);
    if (avoidMatch && current) {
      current.avoid = avoidMatch[1] ?? "";
      continue;
    }
    if (line.trim() === "") {
      current = undefined;
      continue;
    }
    if (current) current.definition = `${current.definition} ${line.trim()}`.trim();
    else if (!inTerms) intro.push(line.trim());
  }
  return { title, intro: intro.join(" "), groups: groups.filter((g) => g.terms.length > 0) };
}

function renderGlossary(): void {
  const parsed = parseGlossary(readFileSync(rel("GLOSSARY.md"), "utf8"));
  const sections = parsed.groups
    .map((group) => {
      const items = group.terms
        .map((term) => {
          const avoid = term.avoid ? `\n    <p class="avoid">Avoid: ${marked.parseInline(term.avoid) as string}</p>` : "";
          return `  <dt id="${slug(term.term)}">${marked.parseInline(term.term) as string}</dt>\n  <dd>${marked.parseInline(term.definition) as string}${avoid}</dd>`;
        })
        .join("\n");
      const heading = group.heading ? `<h2 id="section-${slug(group.heading)}">${escapeHtml(group.heading)}</h2>\n` : "";
      return `<section>\n${heading}<dl class="glossary">\n${items}\n</dl>\n</section>`;
    })
    .join("\n");
  const main = `<article class="reference">
<header class="ref-head">
<p class="kicker">Reference</p>
<h1>${escapeHtml(parsed.title)}</h1>
<p class="subtitle">${marked.parseInline(parsed.intro) as string}</p>
</header>
${sections}
</article>`;
  writeFileSync(
    rel("reference", "glossary.html"),
    pageShell({
      pagePath: "reference/glossary.html",
      title: "Glossary",
      description: "The words this WSL and Claude Code course uses, each defined once.",
      bodyClass: "page-reference",
      main,
    }),
  );
}

function renderResources(): void {
  const markdown = readFileSync(rel("RESOURCES.md"), "utf8").replace(/\r\n/g, "\n");
  const titleMatch = /^# (.+)$/m.exec(markdown);
  const body = markdown.replace(/^# .+$/m, "").trim();
  const md = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        return `<h${depth} id="${slug(text)}">${text}</h${depth}>\n`;
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:/.test(href) ? ' rel="noopener"' : "";
        return `<a href="${escapeHtml(href)}"${external}>${text}</a>`;
      },
    },
  });
  const html = md.parse(body, { async: false }) as string;
  const main = `<article class="reference resources">
<header class="ref-head">
<p class="kicker">Learn more</p>
<h1>${escapeHtml(titleMatch?.[1] ?? "Resources")}</h1>
<p class="subtitle">Sources this course is built on, and places to ask people when you get stuck.</p>
</header>
${html}
</article>`;
  writeFileSync(
    rel("resources.html"),
    pageShell({
      pagePath: "resources.html",
      title: "Resources",
      description: "Trusted sources and communities for learning WSL, bash and Claude Code.",
      bodyClass: "page-resources",
      main,
    }),
  );
}

// ------------------------------------------------------------------ scripts

async function bundle(): Promise<void> {
  await build({
    entryPoints: [rel("src", "main.ts")],
    outfile: rel("assets", "js", "course.js"),
    bundle: true,
    format: "iife",
    target: "es2020",
    charset: "utf8",
    legalComments: "none",
    banner: { js: "/* Generated by tools/build.ts from src/. Edit the TypeScript, not this file. */" },
    logLevel: "warning",
  });
}

// ------------------------------------------------------------------ site assembly

export function htmlPages(): string[] {
  const inDir = (dir: string): string[] =>
    existsSync(rel(dir))
      ? readdirSync(rel(dir))
          .filter((name) => name.endsWith(".html"))
          .sort()
          .map((name) => `${dir}/${name}`)
      : [];
  return [...TOP_PAGES.filter((page) => existsSync(rel(page))), ...inDir("lessons"), ...inDir("reference")];
}

function assembleSite(): void {
  const out = rel("_site");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const page of TOP_PAGES) cpSync(rel(page), path.join(out, page));
  for (const dir of ["lessons", "reference", "assets"]) cpSync(rel(dir), path.join(out, dir), { recursive: true });
  writeFileSync(path.join(out, ".nojekyll"), "");
}

async function main(): Promise<void> {
  await bundle();
  renderGlossary();
  renderResources();
  for (const page of htmlPages()) refreshPage(page);
  if (process.argv.includes("--site")) assembleSite();
  console.log(`Built ${htmlPages().length} pages${process.argv.includes("--site") ? " and _site/" : ""}.`);
}

if (import.meta.main) {
  await main();
}
