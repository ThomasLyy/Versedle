import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidPseudo, normalizePseudo } from "./pseudo.ts";

test("isValidPseudo : accepte latin accentué, chiffres, - _ @, kana, kanji, hangul, de 4 à 16", () => {
  for (const ok of ["Lydo", "élodie_42", "@neo-x", "ナルトー好き", "孫悟空2", "김민수a", "abcdefghijklmnop", "élodie"]) {
    assert.equal(isValidPseudo(ok), true, ok);
  }
});

test("isValidPseudo : refuse trop court, trop long, espaces, invisibles, sens d'écriture, emojis, accents empilés, autres alphabets", () => {
  for (const bad of ["abc", "abcdefghijklmnopq", "a b c", "abc​", "abc‮", "😀😀😀😀", "zalgo" + "́".repeat(20), "Ωmega", "abc!", "", "ab\nc"]) {
    assert.equal(isValidPseudo(bad), false, JSON.stringify(bad));
  }
});

test("normalizePseudo : même clé sans casse ni forme Unicode", () => {
  assert.equal(normalizePseudo("ÉLODIE"), normalizePseudo("élodie"));
  assert.equal(normalizePseudo("élodie"), normalizePseudo("élodie"));
});
