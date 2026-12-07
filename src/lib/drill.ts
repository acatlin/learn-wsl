import type { Drill } from "../data/types.ts";
import { normalizeCommand } from "./text.ts";

/** Does a typed command satisfy the drill? Patterns must match the whole normalized input. */
export function checkDrill(drill: Drill, input: string): boolean {
  const typed = normalizeCommand(input);
  if (typed === "") return false;
  return drill.accept.some((source) => new RegExp(`^(?:${source})$`).test(typed));
}
