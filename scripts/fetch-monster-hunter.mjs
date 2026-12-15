// Monster Hunter : grands monstres des jeux principaux (1re à 6e génération), sous-espèces et variantes comprises.
// Classe, éléments, statuts, faiblesses et génération : infobox du wiki Fandom « Monster Hunter » ; icônes du même wiki.
// Traductions françaises : scripts/data/monster-hunter.mjs.
import assert from "node:assert/strict";
import { l, mediawiki, save } from "./lib.mjs";
import { AILMENTS, CLASSES, COLOR_NAMES, COLORS, ELEMENTS, EXCLUDED, GENERATIONS, NAMES } from "./data/monster-hunter.mjs";

const wiki = mediawiki("https://monsterhunter.fandom.com/api.php");
// Icônes du jeu le plus récent d'abord. Les « MHWA-… Icon » du wiki sont une image d'attente (point d'interrogation) : écartées.
const GAMES = ["MHWilds", "MHRS", "MHRise", "MHWI", "MHW", "MHGU", "MHGen", "MH4U", "MH4", "MH3U", "MHP3", "MH3", "MHFUiOS", "MHFU", "MHF2", "MH2", "MHF1", "MHG", "MH1"];
// Ligne écartée si elle ne vaut que pour un spin-off, un vieux jeu (1re et 2e génération) ou un terrain particulier,
// sauf si elle cite aussi un jeu principal récent. Les autres notes (« état normal », « avec neige ») gardent la valeur.
const MAIN = /onwards|Gen ?[3-6]|Gen ?\d\+|\b[3-6](rd|th) Gen|MHP3|MH3U?\b|MH4U?\b|MHGen|MHGU|MHXX?\b|MHWI?\b|MHRise|MHRS\b|MHWilds|Iceborne|Sunbreak/;
const OTHER = /MHXR|Frontier|MHF-?G|MHFZ|MHF HC|MHST|MHO\b|MHN\b|MHR\b|Apex|Riders|Explore|Online|Stories|Gen ?[12]\b|\b(1st|2nd) Gen|MHF1|MHF2|MHFU|MH2\b|MHG\b|\bMH1\b|terrain|other monsters only/i;

// Valeur d'un champ, sur une ou plusieurs lignes, jusqu'au champ suivant ou à la fin de l'infobox ; vide si le champ est vide.
const field = (text, key) => text.match(new RegExp(`\\|${key}[ \\t]*=([\\s\\S]*?)(?=\\n\\s*\\||\\n\\}\\}|\\}\\}'''|\\n\\n|$)`))?.[1].trim() ?? "";

/** Valeurs d'un champ de l'infobox ({{Element|Fire}}…), une par ligne ; une ligne propre à un spin-off ou à un vieux jeu est écartée. */
function values(text, templates) {
  const out = [];
  for (const line of text.split(/<br\s*\/?\s*>/)) {
    const found = [...line.matchAll(new RegExp(`\\{\\{(?:${templates})\\|([^}|]+)`, "g"))].map((m) => m[1].trim());
    const note = line.replace(/\{\{(?:Element|Status|Ailment)\|[^}]+\}\}/g, "");
    if (found.length && (!OTHER.test(note) || MAIN.test(note))) out.push(...found);
  }
  return [...new Set(out)];
}

/** Traduit une liste avec `map` (valeur du wiki → [fr, en] ; inconnues écartées) ; vide → « Aucun ». */
function translate(list, map) {
  const pairs = [...new Map(list.filter((v) => map[v]).map((v) => [map[v][0], map[v]])).values()];
  return pairs.length ? l(pairs.map((p) => p[0]), pairs.map((p) => p[1])) : l(["Aucun"], ["None"]);
}

const titles = (await wiki.category("Large Monsters")).filter((t) => !EXCLUDED.test(t));
const texts = await wiki.wikitexts(titles);
const monsters = [];
for (const [name, text] of texts) {
  const gen = GENERATIONS.indexOf(field(text ?? "", "Generation").match(/(First|Second|Third|Fourth|Fifth|Sixth)/)?.[1]);
  if (gen < 0 || !/^\[?\[?(First|Second|Third|Fourth|Fifth|Sixth)/.test(field(text, "Generation"))) continue; // Frontier, Online, Stories…
  const type = field(text, "Monster Type").split("\n")[0].replace(/\[\[|\]\]/g, "").replace(/\|.*$|<ref.*$/, "").replace(" (Monster Type)", "").trim();
  assert(CLASSES[type], `classe inconnue : ${type} (${name})`);
  assert(COLOR_NAMES[COLORS[name]], `couleur manquante : ${name}`);
  monsters.push({
    name: l(NAMES[name] ?? name, name),
    class: l(CLASSES[type], type),
    element: translate(values(field(text, "Element"), "Element"), ELEMENTS),
    // « All » (Safi'jiiva) : faible à tous les éléments.
    weakness: translate(field(text, "Weakest to") === "All" ? Object.keys(ELEMENTS) : values(field(text, "Weakest to"), "Element"), ELEMENTS),
    ailments: translate(values(field(text, "Ailments"), "Status|Ailment"), AILMENTS),
    color: l(COLORS[name], COLOR_NAMES[COLORS[name]]),
    generation: l(`${gen + 1} · ${["1re", "2e", "3e", "4e", "5e", "6e"][gen]} génération`, `${gen + 1} · ${["1st", "2nd", "3rd", "4th", "5th", "6th"][gen]} generation`),
    image: field(text, "Image").replace(/^\[\[|^\s*File:\s*/g, "").split(/[|\]}]/)[0].replace(/^File:\s*/, "").trim(), // illustration, si pas d'icône
    id: name,
  });
}

// Icône du jeu le plus récent, sinon l'illustration de l'infobox.
const candidates = monsters.flatMap((m) => GAMES.flatMap((g) => [`${g}-${m.id} Icon.png`, `${g}-${m.id} icon.png`]));
const urls = await wiki.fileUrls([...candidates, ...monsters.map((m) => m.image).filter(Boolean)]);
for (const m of monsters) {
  const icon = GAMES.flatMap((g) => [`${g}-${m.id} Icon.png`, `${g}-${m.id} icon.png`]).find((f) => urls.has(f));
  m.image = urls.get(icon ?? m.image);
  if (!icon) console.warn(`Sans icône, illustration : ${m.id}`);
  delete m.id;
}

await save("monster-hunter", monsters, { resize: { fit: "contain" } });
