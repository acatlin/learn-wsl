# Learn WSL

A teaching workspace and public GitHub Pages course: WSL 2 on Windows, set up so Claude Code runs in bash the way it does on a Mac. The learner's goal is in `MISSION.md`; their preferences and the course's standing decisions are in `NOTES.md`. Read both before teaching or changing a lesson.

## Teaching here

- Questions about WSL, bash, Git, or Claude Code on Windows from the learner: use the `tutor` skill.
- Ground every claim in a source from `RESOURCES.md` or another official doc, and cite it inline in the page (`<a class="src" href="…">`). Fetch the doc to check; memory is not a source.
- Use the terms in `GLOSSARY.md` exactly. A new term goes into the glossary in the same change.
- Record evidence of the learner's understanding as a new `learning-records/000N-<slug>.md` (format: a `#` title, then 1 to 3 sentences).

## Changing the course

- Lessons are `lessons/000N-<slug>.html`, reference pages `reference/*.html`; all link `assets/css/course.css` and `assets/js/course.js`. The course manifest (lesson order, titles) is `src/data/course.ts`.
- Shared page parts live between `<!-- name -->` and `<!-- /name -->` markers and are written by `tools/build.ts`. `reference/glossary.html` and `resources.html` are generated from `GLOSSARY.md` and `RESOURCES.md`: edit the Markdown.
- `assets/js/course.js` is bundled from `src/main.ts`; edit the TypeScript.
- Quiz items (`src/data/questions.ts`) give every option the same word count and spread the correct answer across positions; `tests/quiz-bank.test.ts` enforces both. Drills (`src/data/drills.ts`) accept regular expressions matched against the whole normalized answer.
- `npm run check` is the gate: typecheck, build, tests, HTML validation. CI runs the same and fails when built files are stale, so commit the build output.
- Every page is public: write lessons for any learner, with no personal details (names, emails, machine paths) anywhere in the repository.

## End of every session

Commit the session's work with a descriptive message and push to `main` on GitHub, after `npm run check` passes. Pushing to `main` publishes the site through `.github/workflows/ci.yml`. A clone with `git config learnwsl.autopush true` also has the `SessionEnd` hook push any commits left unpushed.
