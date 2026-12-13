// Animal Crossing: New Horizons : villageois depuis ACNHAPI (noms FR/EN, espèce, personnalité, loisir, anniversaire, portraits).
// shortcut: la source s'arrête avant la mise à jour 2.0 (Sasha, Ione, Shino… et la collab Sanrio absents) ; changer de source pour les ajouter.
import { get, l, save } from "./lib.mjs";

const API = "https://raw.githubusercontent.com/alexislours/ACNHAPI/master";
const FR = {
  Alligator: "Alligator", Anteater: "Fourmilier", Bear: "Ours", Bird: "Oiseau", Bull: "Taureau", Cat: "Chat", Chicken: "Poule", Cow: "Vache",
  Cub: "Ourson", Deer: "Cerf", Dog: "Chien", Duck: "Canard", Eagle: "Aigle", Elephant: "Éléphant", Frog: "Grenouille", Goat: "Chèvre",
  Gorilla: "Gorille", Hamster: "Hamster", Hippo: "Hippopotame", Horse: "Cheval", Kangaroo: "Kangourou", Koala: "Koala", Lion: "Lion",
  Monkey: "Singe", Mouse: "Souris", Octopus: "Poulpe", Ostrich: "Autruche", Penguin: "Pingouin", Pig: "Cochon", Rabbit: "Lapin",
  Rhino: "Rhinocéros", Sheep: "Mouton", Squirrel: "Écureuil", Tiger: "Tigre", Wolf: "Loup",
  // shortcut: personnalités et loisirs traduits à la main ; reprendre les termes du jeu s'ils diffèrent.
  Cranky: "Grincheux", Jock: "Sportif", Lazy: "Paresseux", Smug: "Chic", Normal: "Normale", Peppy: "Vive", Snooty: "Arrogante", Uchi: "Grande sœur",
  Education: "Culture", Fitness: "Sport", Fashion: "Mode", Nature: "Nature", Play: "Jeu", Music: "Musique",
  Male: "Homme", Female: "Femme",
};
const tr = (v) => {
  if (!FR[v]) throw new Error(`Valeur sans traduction : ${v} (l'ajouter à FR)`);
  return l(FR[v], v);
};

const villagers = Object.values(await get(`${API}/villagers.json`)).map((v) => ({
  name: l(v.name["name-EUfr"], v.name["name-USen"]),
  species: tr(v.species),
  personality: tr(v.personality),
  gender: tr(v.gender),
  hobby: tr(v.hobby),
  birthMonth: Number(v.birthday.split("/")[1]), // « jour/mois »
  image: `${API}/images/villagers/${v["file-name"]}.png`,
}));
await save("animal-crossing", villagers);
