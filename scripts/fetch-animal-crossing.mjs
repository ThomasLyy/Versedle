// Animal Crossing: New Horizons : villageois depuis ACNHAPI (noms FR/EN, espèce, personnalité, loisir, anniversaire, portraits).
// shortcut: les 4 villageois de la mise à jour 3.0 (Mineru, Tulin, Cece, Viché) manquent, faute de portrait ; les ajouter à EXTRA une fois trouvé.
import { get, l, save } from "./lib.mjs";
import { COLOR, EXTRA } from "./data/animal-crossing.mjs";

const API = "https://raw.githubusercontent.com/alexislours/ACNHAPI/master";
const FR = {
  Alligator: "Crocodile", Anteater: "Fourmilier", Bear: "Ours", Bird: "Oiseau", Bull: "Taureau", Cat: "Chat", Chicken: "Poule", Cow: "Vache",
  Cub: "Ourson", Deer: "Cerf", Dog: "Chien", Duck: "Canard", Eagle: "Aigle", Elephant: "Éléphant", Frog: "Grenouille", Goat: "Chèvre",
  Gorilla: "Gorille", Hamster: "Hamster", Hippo: "Hippopotame", Horse: "Cheval", Kangaroo: "Kangourou", Koala: "Koala", Lion: "Lion",
  Monkey: "Singe", Mouse: "Souris", Octopus: "Pieuvre", Ostrich: "Autruche", Penguin: "Pingouin", Pig: "Cochon", Rabbit: "Lapin",
  Rhino: "Rhinocéros", Sheep: "Mouton", Squirrel: "Écureuil", Tiger: "Tigre", Wolf: "Loup",
  // Personnalités et loisirs : termes du jeu, repris du wiki Fandom français.
  Cranky: "Versatile", Jock: "Sportif", Lazy: "Paresseux", Smug: "Chic", Normal: "Normale", Peppy: "Vive", Snooty: "Arrogante", Uchi: "Grande sœur",
  Education: "Culture", Fitness: "Fitness", Fashion: "Mode", Nature: "Nature", Play: "Jeu", Music: "Musique",
  Male: "Homme", Female: "Femme",
};
const tr = (v) => {
  if (!FR[v]) throw new Error(`Valeur sans traduction : ${v} (l'ajouter à FR)`);
  return l(FR[v], v);
};

// ACNHAPI s'arrête à la version 1.x : EXTRA ajoute les villageois arrivés ensuite.
const base = Object.values(await get(`${API}/villagers.json`)).map((v) => [
  v.name["name-USen"], v.name["name-EUfr"], v.species, v.personality, v.gender, v.hobby, v.birthday, `${API}/images/villagers/${v["file-name"]}.png`,
]);
const extra = EXTRA.map((v) => [...v.slice(0, -1), `https://acnhcdn.com/latest/NpcBromide/${v.at(-1)}.png`]);

const villagers = [...base, ...extra].map(([en, fr, species, personality, gender, hobby, birthday, image]) => ({
  name: l(fr, en),
  species: tr(species),
  personality: tr(personality),
  gender: tr(gender),
  color: COLOR.get(en), // absent : save() échoue, l'ajouter à data/animal-crossing.mjs
  hobby: tr(hobby),
  birthday: birthday.split("/").reverse().map((n) => n.padStart(2, "0")).join("-"), // « jour/mois » → « MM-JJ », triable
  image,
}));
await save("animal-crossing", villagers);
