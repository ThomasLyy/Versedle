// Summoner's War : monstres éveillés depuis l'API publique de SWARFARM (noms anglais, pas de traduction disponible).
// Sans les monstres de matériau (Angelmon, Rainbowmon…) ni l'Homunculus (personnalisable).
import { get, l, save } from "./lib.mjs";

const ELEMENTS = {
  Fire: l("Feu", "Fire"), Water: l("Eau", "Water"), Wind: l("Vent", "Wind"), Light: l("Lumière", "Light"), Dark: l("Ténèbres", "Dark"),
};
const ARCHETYPES = { Attack: l("Attaque", "Attack"), Defense: l("Défense", "Defense"), HP: l("PV", "HP"), Support: l("Soutien", "Support") };
const LEADER = {
  "Attack Power": l("Attaque", "Attack"), HP: l("PV", "HP"), Defense: l("Défense", "Defense"), "Attack Speed": l("Vitesse", "Speed"),
  "Critical Rate": l("Taux critique", "Critical Rate"), "Critical DMG": l("Dégâts critiques", "Critical Damage"),
  Accuracy: l("Précision", "Accuracy"), Resistance: l("Résistance", "Resistance"),
};

// 3 000+ monstres, 100 par page.
const monsters = [];
for (let url = "https://swarfarm.com/api/v2/monsters/?page=1"; url; ) {
  const page = await get(url);
  monsters.push(...page.results);
  url = page.next;
}
const byId = new Map(monsters.map((m) => [m.id, m]));
const awakened = monsters.filter((m) => m.obtainable && m.awaken_level === 1 && !m.homunculus && m.archetype !== "Material");

// Collabs (Ryu, Gojo…) : même nom dans les cinq éléments, on précise l'élément.
const homonym = (m) => awakened.some((o) => o !== m && o.name === m.name);

const characters = awakened.map((m) => {
  const element = ELEMENTS[m.element];
  return {
    name: homonym(m) ? l(`${m.name} (${element.fr})`, `${m.name} (${element.en})`) : m.name,
    element,
    stars: m.natural_stars,
    archetype: ARCHETYPES[m.archetype],
    family: byId.get(m.awakens_from)?.name ?? m.name,
    leader: m.leader_skill ? LEADER[m.leader_skill.attribute] : l("Aucun", "None"),
    secondAwakening: m.awakens_to ? l("Oui", "Yes") : l("Non", "No"),
    image: `https://swarfarm.com/static/herders/images/monsters/${m.image_filename}`,
  };
});

await save("summonerswar", characters);
