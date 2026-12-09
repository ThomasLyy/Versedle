// Fate/Grand Order : servants de la version NA (noms anglais) depuis l'API Atlas Academy.
import { get, l, save } from "./lib.mjs";

const servants = (await get("https://api.atlasacademy.io/export/NA/basic_servant.json")).filter(
  (s) => s.collectionNo > 0 && ["normal", "heroine"].includes(s.type), // sans les ennemis
);

const CLASSES = { alterEgo: "Alter Ego", moonCancer: "Moon Cancer", beastEresh: "Beast" };
const className = (s) => CLASSES[s.className] ?? s.className[0].toUpperCase() + s.className.slice(1);
const ATTRIBUTES = {
  human: l("Homme", "Man"), earth: l("Terre", "Earth"), sky: l("Ciel", "Sky"), star: l("Étoile", "Star"), beast: l("Bête", "Beast"),
};
// Alignement en liste (ordre + morale) : « Loyal Mauvais » contre « Loyal Bon » est un indice partiel.
const ALIGNMENTS = {
  alignmentLawful: ["Loyal", "Lawful"], alignmentNeutral: ["Neutre", "Neutral"], alignmentChaotic: ["Chaotique", "Chaotic"],
  alignmentGood: ["Bon", "Good"], alignmentBalanced: ["Équilibré", "Balanced"], alignmentEvil: ["Mauvais", "Evil"],
  alignmentMadness: ["Folie", "Madness"], alignmentSummer: ["Été", "Summer"],
};
const traits = (s) => s.traits.map((t) => t.name);

function gender(s) {
  if (traits(s).includes("genderFemale")) return l("Femme", "Female");
  if (traits(s).includes("genderMale")) return l("Homme", "Male");
  return l("Inconnu", "Unknown");
}

function alignment(s) {
  const pairs = traits(s).flatMap((t) => (ALIGNMENTS[t] ? [ALIGNMENTS[t]] : []));
  return pairs.length ? l(pairs.map((p) => p[0]), pairs.map((p) => p[1])) : l("Inconnu", "Unknown");
}

// Medusa (Rider / Lancer / Avenger)… : la classe départage les homonymes, sauf ceux-ci (même classe).
const NAMES = {
  220: "BB (Summer)",
  424: l("Kishinami Hakuno (Homme)", "Kishinami Hakuno (Male)"),
  425: l("Kishinami Hakuno (Femme)", "Kishinami Hakuno (Female)"),
};
const homonym = (s) => servants.some((o) => o !== s && o.name === s.name);

const characters = servants.map((s) => ({
  name: NAMES[s.collectionNo] ?? (homonym(s) ? `${s.name} (${className(s)})` : s.name),
  class: className(s),
  rarity: s.rarity,
  gender: gender(s),
  attribute: ATTRIBUTES[s.attribute],
  alignment: alignment(s),
  image: s.face,
}));

await save("fgo", characters);
