// Pokémon (toutes générations + Méga + formes régionales), depuis PokeAPI, en français et en anglais.
import { get, l, pool, save } from "./lib.mjs";

const API = "https://pokeapi.co/api/v2";

const TYPES = {
  normal: ["Normal", "Normal"], fire: ["Feu", "Fire"], water: ["Eau", "Water"], electric: ["Électrik", "Electric"],
  grass: ["Plante", "Grass"], ice: ["Glace", "Ice"], fighting: ["Combat", "Fighting"], poison: ["Poison", "Poison"],
  ground: ["Sol", "Ground"], flying: ["Vol", "Flying"], psychic: ["Psy", "Psychic"], bug: ["Insecte", "Bug"],
  rock: ["Roche", "Rock"], ghost: ["Spectre", "Ghost"], dragon: ["Dragon", "Dragon"], dark: ["Ténèbres", "Dark"],
  steel: ["Acier", "Steel"], fairy: ["Fée", "Fairy"],
};
const COLORS = {
  black: ["Noir", "Black"], blue: ["Bleu", "Blue"], brown: ["Marron", "Brown"], gray: ["Gris", "Gray"],
  green: ["Vert", "Green"], pink: ["Rose", "Pink"], purple: ["Violet", "Purple"], red: ["Rouge", "Red"],
  white: ["Blanc", "White"], yellow: ["Jaune", "Yellow"],
};
// Noms officiels, sauf « no-eggs » : « Inconnu » en français, qui passerait pour une valeur inconnue (case neutre).
const EGG_GROUPS = {
  monster: ["Monstre", "Monster"], water1: ["Aquatique 1", "Water 1"], water2: ["Aquatique 2", "Water 2"],
  water3: ["Aquatique 3", "Water 3"], bug: ["Insectoïde", "Bug"], flying: ["Aérien", "Flying"], ground: ["Terrestre", "Field"],
  fairy: ["Féerique", "Fairy"], plant: ["Végétal", "Grass"], humanshape: ["Humanoïde", "Human-Like"],
  mineral: ["Minéral", "Mineral"], indeterminate: ["Amorphe", "Amorphous"], ditto: ["Métamorph", "Ditto"],
  dragon: ["Draconique", "Dragon"], "no-eggs": ["Non découvert", "Undiscovered"],
};
const NONE = l("Aucun", "None");
// Méga-Évolutions et formes régionales : PokeAPI leur donne la couleur de l'espèce. Teinte dominante relevée à l'œil
// sur le portrait quand elle diffère (17 décembre 2026), clé = nom anglais.
const FORM_COLOR = {
  "Mega Charizard X": "black", "Alolan Rattata": "black", "Alolan Raticate": "black", "Alolan Sandshrew": "white", "Alolan Sandslash": "blue", "Alolan Vulpix": "white", "Alolan Ninetales": "white", "Alolan Meowth": "gray", "Galarian Meowth": "brown", "Alolan Persian": "gray", "Hisuian Growlithe": "red", "Hisuian Arcanine": "gray", "Mega Victreebel": "yellow", "Alolan Geodude": "gray", "Alolan Graveler": "gray", "Alolan Golem": "gray", "Galarian Ponyta": "white", "Galarian Rapidash": "white", "Alolan Grimer": "green", "Alolan Muk": "green", "Hisuian Electrode": "brown", "Alolan Marowak": "black", "Galarian Weezing": "gray", "Galarian Mr. Mime": "white", "Paldean Tauros (Combat Breed)": "black", "Paldean Tauros (Blaze Breed)": "black", "Paldean Tauros (Aqua Breed)": "black", "Galarian Articuno": "purple", "Galarian Zapdos": "red", "Galarian Moltres": "black", "Paldean Wooper": "brown", "Galarian Slowking": "purple", "Hisuian Qwilfish": "black", "Hisuian Sneasel": "purple", "Galarian Corsola": "white", "Mega Skarmory": "yellow", "Galarian Zigzagoon": "black", "Galarian Linoone": "black", "Mega Altaria": "white", "Mega Chimecho": "yellow", "Mega Absol Z": "black", "Mega Salamence": "red", "Mega Latias": "purple", "Mega Latios": "purple", "Mega Heatran": "red", "Mega Audino": "white", "Mega Scolipede": "purple", "Galarian Darumaka": "white", "Standard Galarian Darmanitan": "white", "Hisuian Zorua": "white", "Hisuian Zoroark": "white", "Mega Eelektross": "white", "Galarian Stunfisk": "green", "Hisuian Braviary": "white", "Mega Floette": "black", "Mega Meowstic": "white", "Mega Dragalge": "red", "Mega Zygarde": "black", "Mega Drampa": "gray", "Mega Zeraora": "black",
};
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };

const generations = new Map();
/** Génération d'un groupe de versions (x-y → 6), une requête par groupe. */
const generationOf = (url) => {
  if (!generations.has(url)) generations.set(url, get(url).then((v) => ROMAN[v.generation.name.split("-")[1]]));
  return generations.get(url);
};

const { results } = await get(`${API}/pokemon-species?limit=2000`);
console.log(`${results.length} espèces, téléchargement…`);

const named = (names, fallback) => {
  const pick = (lang) => names.find((n) => n.language.name === lang)?.name ?? fallback;
  return l(pick("fr"), pick("en"));
};

const species = await pool(results, 12, async ({ url }) => {
  const s = await get(url);
  const base = {
    id: s.id,
    key: s.name,
    from: s.evolves_from_species?.name ?? null,
    generation: ROMAN[s.generation.name.split("-")[1]],
    color: l(...COLORS[s.color.name]),
    eggGroups: l(...[0, 1].map((i) => s.egg_groups.map((g) => EGG_GROUPS[g.name][i]))),
  };
  const variety = async (pokemonUrl, name) => {
    const p = await get(pokemonUrl);
    const types = p.types.sort((a, b) => a.slot - b.slot).map((t) => l(...TYPES[t.type.name]));
    // Une forme (Méga, régionale) compte dans la génération de son jeu d'apparition : Méga-Altaria = 6, pas 3.
    const form = name ? null : await get(p.forms[0].url);
    return {
      ...base,
      ...(form && { generation: await generationOf(form.version_group.url) }),
      name: name ?? named(form.names, p.name),
      type1: types[0],
      type2: types[1] ?? NONE,
      height: p.height / 10, // dm -> m
      weight: p.weight / 10, // hg -> kg
      // Rendu HOME, sinon artwork officiel, sinon sprite : les Méga récentes n'ont pas toujours les deux premiers.
      image: p.sprites.other?.home?.front_default ?? p.sprites.other?.["official-artwork"]?.front_default ?? p.sprites.front_default,
    };
  };
  // Méga-Évolutions et formes régionales : même espèce (couleur, stade), types, gabarit et génération propres.
  // Régionales : sans les Pokémon Dominants (totem) ni le Mode Transe ; Darumacho de Galar garde sa forme normale,
  // Tauros de Paldea ses trois races.
  const forms = s.varieties.filter(
    (v) => /-mega(-|$)/.test(v.pokemon.name) || /-(alola|galar|hisui|paldea)(-standard|-[a-z]+-breed)?$/.test(v.pokemon.name),
  ).filter((v) => !v.pokemon.name.includes("-totem"));
  return Promise.all([
    variety(s.varieties.find((v) => v.is_default).pokemon.url, named(s.names, s.name)),
    ...forms.map((v) => variety(v.pokemon.url)),
  ]);
}).then((all) => all.flat());

const byKey = Object.fromEntries(species.map((s) => [s.key, s])); // dernière variété gagne, seul `from` sert
const stage = (s) => (s.from && byKey[s.from] ? 1 + stage(byKey[s.from]) : 1);

// Variantes cosmétiques (ex. Méga-Mistigrix mâle/femelle) partagent le même nom : on garde la première.
const seen = new Set();
const characters = species
  .sort((a, b) => a.id - b.id)
  .filter((s) => {
    const key = JSON.stringify(s.name);
    return !seen.has(key) && seen.add(key);
  })
  .map((s) => ({
    name: s.name, type1: s.type1, type2: s.type2, generation: s.generation,
    color: FORM_COLOR[s.name.en] ? l(...COLORS[FORM_COLOR[s.name.en]]) : s.color, eggGroups: s.eggGroups, stage: stage(s), height: s.height, weight: s.weight, image: s.image,
  }));

await save("pokemon", characters);
