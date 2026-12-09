// Zenless Zone Zero : fiches depuis les données publiques d'Enka.Network (FR + EN), faction et patch depuis le wiki Fandom.
import { fandom, get, l, pool, save } from "./lib.mjs";

const ENKA = "https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz";
// Libellés du jeu. À vérifier en jeu : Armorer, Wind, Lumen (apparus après les connaissances de l'auteur).
const SPECIALTIES = {
  Attack: l("Attaque", "Attack"), Stun: l("Étourdissement", "Stun"), Anomaly: l("Anomalie", "Anomaly"),
  Support: l("Soutien", "Support"), Defense: l("Défense", "Defense"), Rupture: "Rupture", Armorer: l("Armurier", "Armorer"),
};
const ATTRIBUTES = {
  Physics: l("Physique", "Physical"), Fire: l("Feu", "Fire"), Ice: l("Glace", "Ice"), Elec: l("Électrique", "Electric"),
  Ether: l("Éther", "Ether"), Wind: l("Vent", "Wind"), Lumen: "Lumen",
};
const SIZES = { "00": l("Très petit", "Extra short"), "01": l("Petit", "Short"), "02": l("Moyen", "Medium"), "03": l("Grand", "Tall") };

const [avatars, locs] = await Promise.all([get(`${ENKA}/avatars.json`), get(`${ENKA}/locs.json`)]);
const wiki = fandom("zenless-zone-zero");
const { labels, patchOf } = await wiki.versions();

const agents = Object.values(avatars);
const pages = await pool(agents, 4, (a) => wiki.page(locs.en[a.Name]));

const today = new Date().toISOString().slice(0, 10);
const missing = [];
const characters = agents.flatMap((a, i) => {
  const en = locs.en[a.Name];
  const [, sex, size] = a.Name.match(/^Avatar_(Female|Male)_Size(\d\d)_/);
  // Plusieurs attributs = variante spéciale + attribut de base (« FireFrost+Ice ») : on garde la base.
  const attribute = ATTRIBUTES[a.ElementTypes.at(-1)];
  const release = pages[i]?.date("releaseDate");
  // « … Response Team (Jane Doe) » : on retire les précisions entre parenthèses.
  const faction = pages[i]?.field("faction")?.replace(/\[\[|\]\]/g, "").replace(/\s*\(.*\)$/, "");
  // Annoncé mais pas encore sorti (ex. Kafka, « type = Upcoming » sans date).
  if ((release && release > today) || pages[i]?.field("type") === "Upcoming") return [];
  const patch = release && patchOf(release);
  const specialty = SPECIALTIES[a.ProfessionType];
  if (!patch || !faction || !attribute || !specialty) {
    missing.push(`${en} : sortie=${release} faction=${faction} attribut=${a.ElementTypes} spécialité=${a.ProfessionType}`);
    return [];
  }
  return [{
    name: l(locs.fr[a.Name], en),
    attribute,
    specialty,
    rank: a.Rarity === 4 ? "S" : "A",
    gender: sex === "Female" ? l("Femme", "Female") : l("Homme", "Male"),
    body: SIZES[size],
    faction,
    patch,
    image: `https://enka.network${a.CircleIcon}`,
  }];
});

console.log(`Patchs : ${labels.join(" | ")}`);
if (missing.length) throw new Error(`Données manquantes :\n${missing.join("\n")}`);
await save("zzz", characters);
