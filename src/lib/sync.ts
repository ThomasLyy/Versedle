import type { Play } from "./game.ts";

/** Une partie, rangée comme dans le localStorage (play:<slug>:<day>). */
export type Entry = { slug: string; day: string; play: Play };

/** La meilleure de deux parties du même jour (deux appareils) : gagnée, puis moins d'essais ; sinon révélée, puis plus avancée. */
export function mergePlay(a: Play, b: Play): Play {
  if (a.won !== b.won) return a.won ? a : b;
  if (a.won) return b.guesses.length < a.guesses.length ? b : a;
  if (!!a.revealed !== !!b.revealed) return a.revealed ? a : b;
  return b.guesses.length > a.guesses.length ? b : a;
}
