/** Partie du jour d'un joueur connecté, telle que le serveur l'a enregistrée ; null s'il n'a encore rien envoyé. */
export type Stored = { guesses: string[]; eligible: boolean; won: boolean; revealed: boolean } | null;

/** Ce que le serveur garde après une requête : il n'accepte qu'un essai de plus à la fois, jamais une réécriture.
 * Le compte d'essais du classement ne dépend donc que de lui. */
export function rankedUpdate(stored: Stored, sent: string[], reveal: boolean): { guesses: string[]; eligible: boolean; revealed: boolean } {
  // Rien d'enregistré mais déjà 2 essais ou plus : la partie a commencé sans compte (on aurait pu chercher puis rejouer).
  if (!stored) return { guesses: sent, eligible: sent.length <= 1, revealed: reveal };
  const { guesses, eligible, won, revealed } = stored;
  const oneMore =
    !won &&
    !revealed &&
    sent.length === guesses.length + 1 &&
    guesses.every((g, i) => sent[i] === g) &&
    !guesses.includes(sent.at(-1)!);
  return { guesses: oneMore ? sent : guesses, eligible, revealed: revealed || reveal };
}
