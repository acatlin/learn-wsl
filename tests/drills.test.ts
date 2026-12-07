import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LESSONS } from "../src/data/course.ts";
import { DRILLS } from "../src/data/drills.ts";
import { checkDrill } from "../src/lib/drill.ts";
import { normalizeCommand } from "../src/lib/text.ts";

const lessonIds = new Set(LESSONS.map((lesson) => lesson.id));
const byId = (id: string) => {
  const drill = DRILLS.find((d) => d.id === id);
  assert.ok(drill, `missing drill ${id}`);
  return drill;
};

describe("drills", () => {
  it("have unique ids, known lessons and a shell", () => {
    const seen = new Set<string>();
    for (const drill of DRILLS) {
      assert.match(drill.id, /^d-\d{4}-[a-z]$/, drill.id);
      assert.ok(!seen.has(drill.id), `duplicate id ${drill.id}`);
      seen.add(drill.id);
      assert.equal(drill.id.slice(2, 6), drill.lesson, drill.id);
      assert.ok(lessonIds.has(drill.lesson), `${drill.id}: unknown lesson`);
      assert.ok(drill.shell === "bash" || drill.shell === "ps", `${drill.id}: shell`);
    }
  });

  it("cover every lesson", () => {
    for (const id of lessonIds) {
      assert.ok(DRILLS.some((d) => d.lesson === id), `lesson ${id} has no drills`);
    }
  });

  it("accept their own model answer", () => {
    for (const drill of DRILLS) {
      for (const source of drill.accept) assert.doesNotThrow(() => new RegExp(source), `${drill.id}: bad pattern ${source}`);
      assert.ok(checkDrill(drill, drill.answer), `${drill.id} rejects its own answer: ${drill.answer}`);
    }
  });

  it("accept a pasted prompt and extra spaces", () => {
    for (const drill of DRILLS) {
      const prompt = drill.shell === "ps" ? "PS C:\\Users\\ada> " : "$ ";
      const messy = `  ${prompt}${drill.answer.replace(/ /g, "  ")}  `;
      assert.ok(checkDrill(drill, messy), `${drill.id} rejects: ${messy}`);
    }
  });

  it("reject empty input and extra commands tacked on", () => {
    for (const drill of DRILLS) {
      assert.equal(checkDrill(drill, ""), false, `${drill.id} accepts empty input`);
      assert.equal(checkDrill(drill, `${drill.answer} ; rm -rf ~`), false, `${drill.id} accepts a trailing command`);
      assert.equal(checkDrill(drill, `sudo rm -rf / && ${drill.answer}`), false, `${drill.id} accepts a leading command`);
    }
  });

  it("tell > from >> when appending", () => {
    const append = DRILLS.filter((d) => d.answer.includes(">>"));
    assert.ok(append.length > 0, "expected an append drill");
    for (const drill of append) {
      assert.equal(checkDrill(drill, drill.answer.replace(">>", ">")), false, `${drill.id} accepts > for >>`);
    }
  });

  it("know the commands that matter", () => {
    assert.ok(checkDrill(byId("d-0001-a"), "wsl -l -v"));
    assert.ok(checkDrill(byId("d-0001-a"), "wsl.exe --list --verbose"));
    assert.equal(checkDrill(byId("d-0001-a"), "wsl --list --online"), false);
    assert.ok(checkDrill(byId("d-0005-a"), "curl -fsSL https://claude.ai/install.sh | less"));
    assert.equal(checkDrill(byId("d-0005-a"), "curl -fsSL https://claude.ai/install.sh | bash"), false);
  });
});

describe("normalizeCommand", () => {
  it("strips prompts and collapses spaces, but keeps $VARIABLES", () => {
    assert.equal(normalizeCommand("$   ls   -la "), "ls -la");
    assert.equal(normalizeCommand("PS C:\\Users\\ada> wsl --shutdown"), "wsl --shutdown");
    assert.equal(normalizeCommand("echo $SHELL"), "echo $SHELL");
    assert.equal(normalizeCommand("$HOME/bin/tool"), "$HOME/bin/tool");
    assert.equal(normalizeCommand("cd\u00a0~"), "cd ~");
  });
});
