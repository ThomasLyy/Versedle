// Punishing: Gray Raven : frames (constructs) depuis le wiki GRAY RAVENS (infobox « Character »).
// Pas de version française du jeu : noms en anglais.
import { infobox, l, mediawiki, plain, save } from "./lib.mjs";

const wiki = mediawiki("https://grayravens.com/w/api.php");
const CLASSES = {
  Attacker: l("Attaquant", "Attacker"), Tank: l("Tank", "Tank"), Support: l("Soutien", "Support"),
  Amplifier: l("Amplificateur", "Amplifier"), Vanguard: l("Avant-garde", "Vanguard"), Breaker: l("Briseur", "Breaker"),
  Observer: l("Observateur", "Observer"), Annihilator: l("Annihilateur", "Annihilator"),
};
/** « StrikeHawk » → « Strike Hawk » ; Gray Raven I/II/III → Gray Raven. */
const army = (value) =>
  plain(value)
    .replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")
    .replace(/^Gray Raven\s*I+$/, "Gray Raven")
    .replace(/^Nier Automata$/, "NieR:Automata");
const ELEMENTS = {
  Physical: l("Physique", "Physical"), Fire: l("Feu", "Fire"), Ice: l("Glace", "Ice"), Lightning: l("Foudre", "Lightning"),
  Dark: l("Ténèbres", "Dark"), Umbra: l("Ombre", "Umbra"),
};

const titles = await wiki.category("Character");
const texts = await wiki.wikitexts(titles);
const boxes = new Map(titles.map((t) => [t, infobox(texts.get(t), "Character")]));
// Icône de dialogue : « Dialogue-CrimsonAbyss-Icon.png » pour Lucia: Crimson Abyss.
const iconName = (b) => `Dialogue-${plain(b.Frame ?? "").replace(/[^\p{L}\p{N}★]/gu, "")}-Icon.png`;
const icons = await wiki.fileUrls([...boxes.values()].filter(Boolean).map(iconName));

/** Élément principal : « Fire (80%) Physical (20%) » → Fire. */
function element(value) {
  const parts = [...plain(value).matchAll(/(\p{L}+)\s*\((\d+)%\)/gu)].sort((a, b) => b[2] - a[2]);
  const main = parts[0]?.[1] ?? plain(value);
  return ELEMENTS[main] ?? main;
}

const missing = [];
const characters = titles.flatMap((title) => {
  const b = boxes.get(title);
  if (!b) {
    missing.push(title);
    return [];
  }
  return [{
    name: title,
    character: plain(b.Name),
    rank: plain(b.Rank),
    class: CLASSES[plain(b.Class)] ?? plain(b.Class),
    element: element(b.Element),
    army: army(b.Army),
    // L'arme est propre à chaque frame : aucun indice. Le groupe sanguin, si.
    blood: [undefined, "", "Unknown"].includes(plain(b["Vital Fluid"])) ? l("Inconnu", "Unknown") : plain(b["Vital Fluid"]),
    height: Number(plain(b.Height)?.match(/\d+/)?.[0]) || l("Inconnue", "Unknown"),
    image: icons.get(iconName(b)),
  }];
});

if (missing.length) console.warn(`Sans infobox, ignorés : ${missing.join(", ")}`);
await save("pgr", characters, { parallel: 4 });
