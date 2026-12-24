import type { Game } from "./game.ts";

/** Paliers « jusqu'à la génération N » (Pokémon) : 1 à GENS ; sans palier, toutes les générations. */
export const GENS = 8;
export const isGen = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= GENS;

/** Persos d'un palier : les formes suivent leur génération d'apparition (Méga-Florizarre : 6). */
export const upToGen = <C extends object>(characters: C[], gen: number) => characters.filter((c) => (c as { generation: number }).generation <= gen);

/** Univers sans paliers (salon versus mélangé) : jeu inchangé. */
export const limitGame = (game: Game, gen?: number): Game => (gen && game.gens ? { ...game, characters: upToGen(game.characters, gen) } : game);

/** Un palier et le jour où il a été choisi ou joué ; sans gen : toutes les générations. */
export type GenPick = { day: string; gen?: number };

/** Palier proposé pour une énigme pas commencée : le plus récent du choix fait ici et de la dernière partie (peut-être jouée
 * sur un autre appareil). */
export function preferredGen(pick: GenPick | null, last: GenPick | null): number | undefined {
  if (!pick || !last) return (pick ?? last)?.gen;
  return last.day > pick.day ? last.gen : pick.gen;
}

/** Choix lu du localStorage ; null si absent ou illisible. */
export function parseGenPick(raw: string | null): GenPick | null {
  try {
    const p = JSON.parse(raw ?? "null");
    return typeof p?.day === "string" ? { day: p.day, ...(isGen(p.gen) && { gen: p.gen }) } : null;
  } catch {
    return null;
  }
}
