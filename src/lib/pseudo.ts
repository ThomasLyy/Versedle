// Liste blanche (règle validée par le propriétaire) : lettres latines, kana, kanji, hangul, chiffres, - _ @ et « ー ».
// Rien d'invisible, d'espace, d'emoji, d'inversion de sens d'écriture ni d'accent isolé (empilable) : ils ne sont dans aucune de ces classes.
const PSEUDO = /^[\p{Script=Latin}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{Script=Hangul}0-9_@\-ー]{4,16}$/u;
// Script=Latin couvre aussi des symboles hors lettres (ex. ª) : on exige en plus que chaque caractère soit une lettre ou un des signes permis.
const ALLOWED_KIND = /^[\p{L}\p{Nd}_@\-ー]+$/u;

/** Pseudo public acceptable ? Longueur comptée en caractères (points de code), après normalisation NFC. */
export function isValidPseudo(s: string): boolean {
  const n = s.normalize("NFC");
  return PSEUDO.test(n) && ALLOWED_KIND.test(n);
}

/** Clé d'unicité : « Élodie », « élodie » et « élodie » sont le même pseudo. */
export const normalizePseudo = (s: string) => s.normalize("NFC").toLowerCase();
