// Azur Lane : navires depuis Lycoris-AzurAPI (données AzurLaneTools EN/CN/JP, rafraîchies chaque semaine), miniatures sur GitHub.
// Le wiki (azurlane.koumakan.jp) bloque les scripts après quelques centaines de requêtes : on ne s'en sert pas.
// Pas de version française du jeu : noms, nations et classes en anglais. Sans les Bulins (matériaux d'amélioration).
import { get, l, save } from "./lib.mjs";

const TYPES = {
  Destroyer: "Destroyer", "Light Cruiser": l("Croiseur léger", "Light Cruiser"), "Heavy Cruiser": l("Croiseur lourd", "Heavy Cruiser"),
  "Large Cruiser": l("Grand croiseur", "Large Cruiser"), Battlecruiser: l("Croiseur de bataille", "Battlecruiser"),
  Battleship: l("Cuirassé", "Battleship"), "Aviation Battleship": l("Cuirassé porte-avions", "Aviation Battleship"),
  "Aircraft Carrier": l("Porte-avions", "Aircraft Carrier"), "Light Carrier": l("Porte-avions léger", "Light Carrier"),
  Submarine: l("Sous-marin", "Submarine"), "Aviation Submarine": l("Sous-marin porte-avions", "Aviation Submarine"),
  Repair: l("Navire de réparation", "Repair Ship"), "Munition Ship": l("Navire de munitions", "Munition Ship"),
  Monitor: "Monitor", "Sailing Frigate": l("Frégate à voiles", "Sailing Frigate"),
};
const RARITIES = {
  Normal: "Normal", Rare: "Rare", Elite: l("Élite", "Elite"), "Super Rare": l("Super rare", "Super Rare"),
  "Ultra Rare": l("Ultra rare", "Ultra Rare"), Priority: l("Prioritaire", "Priority"), Decisive: l("Décisif", "Decisive"),
};

const ships = Object.values(await get("https://raw.githubusercontent.com/iujab/Lycoris-AzurAPI/main/data/ships.json")).filter(
  (s) => s.nationality !== "Universal",
);
// Neptune (Royal Navy / Neptunia), Kasumi… : la nation départage les homonymes.
const homonym = (s) => ships.some((o) => o !== s && o.names.en === s.names.en);

const characters = ships.map((s) => ({
  name: homonym(s) ? `${s.names.en} (${s.nationality})` : s.names.en,
  type: TYPES[s.hullType.trim()],
  nation: s.nationality,
  rarity: RARITIES[s.rarity],
  class: s.class.replace(/[ -]class\b.*$/i, ""), // « La Galissonnière-class », « R-class battleship – Arkhangelsk. »
  retrofit: s.retrofit ? l("Oui", "Yes") : l("Non", "No"),
  luck: s.stats?.level100?.luck ?? l("Inconnue", "Unknown"), // fixe à tout niveau
  image: s.thumbnail,
}));

await save("azurlane", characters);
