// Dota 2 : héros, attribut, rôles, complexité, vitesse et portraits depuis dota2.com (Valve) ;
// nombre de jambes depuis dotaconstants (OpenDota) ; genre déduit des pronoms de la biographie officielle.
// Les noms de héros sont les mêmes dans la version française du jeu.
import { get, l, pool, save } from "./lib.mjs";

const FEED = "https://www.dota2.com/datafeed";
const PORTRAITS = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes";

const ATTRIBUTE = [l("Force", "Strength"), l("Agilité", "Agility"), l("Intelligence", "Intelligence"), l("Universel", "Universal")];
const ATTACK = { 1: l("Mêlée", "Melee"), 2: l("Distance", "Ranged") };
// Ordre de role_levels dans les données de Valve.
// shortcut: traductions françaises des rôles faites à la main ; reprendre celles du jeu si elles diffèrent.
const ROLES = [
  ["Carry", "Carry"], ["Soutien", "Support"], ["Nuker", "Nuker"], ["Contrôle", "Disabler"], ["Jungle", "Jungler"],
  ["Résistant", "Durable"], ["Fuite", "Escape"], ["Pousseur", "Pusher"], ["Initiateur", "Initiator"],
];
const GENDER = { M: l("Homme", "Male"), F: l("Femme", "Female"), N: l("Aucun", "None") };
// Biographie au neutre (« it »), ou qui parle surtout d'un autre personnage.
const GENDER_OVERRIDE = {
  Puck: "N", Jakiro: "N", Io: "N", Phoenix: "N", "Arc Warden": "N", "Nature's Prophet": "M", "Queen of Pain": "F",
};

function pronounGender(text) {
  const f = text.match(/\b(she|her|hers|herself)\b/gi)?.length ?? 0;
  const m = text.match(/\b(he|him|his|himself)\b/gi)?.length ?? 0;
  return f === m ? undefined : f > m ? "F" : "M";
}

const list = (await get(`${FEED}/herolist?language=english`)).result.data.heroes;
const constants = await get("https://raw.githubusercontent.com/odota/dotaconstants/master/build/heroes.json");

const heroes = await pool(list, 4, async ({ id }) => {
  const [h] = (await get(`${FEED}/herodata?language=english&hero_id=${id}`)).result.data.heroes;
  const name = h.name_loc;
  const g = GENDER_OVERRIDE[name] ?? pronounGender(`${h.bio_loc} ${h.hype_loc}`);
  if (!g) throw new Error(`Genre ambigu pour ${name} : l'ajouter à GENDER_OVERRIDE`);
  // Rôles marqués (2 ou 3 sur 3) ; à défaut, tous ceux du héros. Sinon presque tous les héros se recoupent.
  const min = h.role_levels.some((v) => v > 1) ? 2 : 1;
  const roles = ROLES.filter((_, i) => h.role_levels[i] >= min);
  return {
    name,
    gender: GENDER[g],
    attribute: ATTRIBUTE[h.primary_attr],
    attack: ATTACK[h.attack_capability],
    roles: l(roles.map((r) => r[0]), roles.map((r) => r[1])),
    complexity: h.complexity,
    speed: h.movement_speed,
    legs: constants[id]?.legs,
    image: `${PORTRAITS}/${h.name.replace("npc_dota_hero_", "")}.png`,
  };
});
await save("dota2", heroes, { resize: { fit: "cover" } });
