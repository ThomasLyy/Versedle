// Arknights : opérateurs depuis les données de jeu globales (ArknightsGameData_YoStar), portraits de ArknightsGameResource.
// Pas de version française du jeu : noms et races en anglais, seuls les libellés génériques sont traduits.
import { get, l, save } from "./lib.mjs";

const DATA = "https://raw.githubusercontent.com/Kengxxiao/ArknightsGameData_YoStar/main/en_US/gamedata/excel";
const AVATARS = "https://raw.githubusercontent.com/yuanyan3060/ArknightsGameResource/main/avatar";

const CLASSES = {
  PIONEER: l("Avant-garde", "Vanguard"), WARRIOR: l("Garde", "Guard"), TANK: l("Défenseur", "Defender"),
  SNIPER: l("Tireur", "Sniper"), CASTER: l("Mage", "Caster"), MEDIC: l("Médecin", "Medic"),
  SUPPORT: l("Soutien", "Supporter"), SPECIAL: l("Spécialiste", "Specialist"),
};
const POSITIONS = { MELEE: l("Mêlée", "Melee"), RANGED: l("Distance", "Ranged") };
const UNKNOWN = l("Inconnu", "Unknown");

const [chars, handbook, teams, equip] = await Promise.all(
  ["character_table", "handbook_info_table", "handbook_team_table", "uniequip_table"].map((t) => get(`${DATA}/${t}.json`)),
);

// Fiche du dossier : « [Gender] Female », « [Race] Cautus/Chimera »…
const profile = (id, key) =>
  handbook.handbookDict[id]?.storyTextAudio?.[0]?.stories?.[0]?.storyText.match(new RegExp(`\\[${key}\\]\\s*([^\\]\\n]*)`))?.[1]?.trim();

function gender(id) {
  const g = profile(id, "Gender");
  if (g === "Female" || g === "Lady") return l("Femme", "Female");
  if (g === "Male") return l("Homme", "Male");
  return UNKNOWN; // robots, « Conviction »…
}

function race(id) {
  const r = profile(id, "Race")?.replace(/\s*\(Self-declared\)$/, "");
  if (!r || /^(Unknown|Undisclosed)/.test(r)) return UNKNOWN;
  return r.includes("/") ? r.split("/") : r; // « Cautus/Chimera » : les deux
}

const characters = Object.entries(chars)
  .filter(([id, c]) => id.startsWith("char_") && !c.isNotObtainable && !["TOKEN", "TRAP"].includes(c.profession))
  .map(([id, c]) => ({
    name: c.name,
    class: CLASSES[c.profession],
    branch: equip.subProfDict[c.subProfessionId].subProfessionName,
    rarity: Number(c.rarity.replace("TIER_", "")),
    position: POSITIONS[c.position],
    gender: gender(id),
    race: race(id),
    nation: teams[c.nationId]?.powerName ?? UNKNOWN,
    image: `${AVATARS}/${id}.png`,
  }));

await save("arknights", characters);
