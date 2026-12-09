// Bleach. Rang et division : ceux du perso pendant la majeure partie de l'histoire. Arc = arc de première apparition.
export const franchise = "Bleach";
export const columns = ["name", "gender", "species", "affiliation", "rank", "division", "bankai", "arc"];
export const arcs = [
  ["Shinigami remplaçant", "Substitute Shinigami"],
  ["Soul Society", "Soul Society"],
  ["Arrancar", "Arrancar"],
  ["Fullbring", "Fullbring"],
  ["Guerre sanglante de mille ans", "Thousand-Year Blood War"],
];
export const EN = {
  Homme: "Male", Femme: "Female",
  Humain: "Human", Shinigami: "Soul Reaper",
  "Boutique Urahara": "Urahara Shop", "Armée d'Aizen": "Aizen's Army",
  Capitaine: "Captain", "Vice-capitaine": "Lieutenant", "Siège": "Seated officer", "Ancien capitaine": "Former captain",
  "Shinigami remplaçant": "Substitute Shinigami", Empereur: "Emperor",
  Aucun: "None", Aucune: "None", Oui: "Yes", Non: "No",
};
// Recherche AniList quand le nom affiché ne la trouve pas (voyelles longues : « Sousuke »).
export const ANILIST = {
  "Uryu Ishida": "Uryuu Ishida", "Yoruichi Shihoin": "Yoruichi Shihouin", "Sosuke Aizen": "Sousuke Aizen",
  "Toshiro Hitsugaya": "Toushirou Hitsugaya", "Shunsui Kyoraku": "Shunsui", "Jushiro Ukitake": "Juushirou Ukitake",
  "Genryusai Shigekuni Yamamoto": "Genryuusai Yamamoto", "Kugo Ginjo": "Kuugo Ginjou",
};
const M = "Homme", F = "Femme", S = ["Shinigami"], G = "Gotei 13", A = "Armée d'Aizen";

export const rows = [
  ["Ichigo Kurosaki", M, ["Humain", "Shinigami", "Hollow", "Quincy"], "Karakura", "Shinigami remplaçant", "Aucune", "Oui", 1],
  ["Rukia Kuchiki", F, S, G, "Vice-capitaine", "13", "Oui", 1],
  ["Orihime Inoue", F, ["Humain"], "Karakura", "Aucun", "Aucune", "Non", 1],
  ["Yasutora Sado (Chad)", M, ["Humain", "Fullbringer"], "Karakura", "Aucun", "Aucune", "Non", 1],
  ["Uryu Ishida", M, ["Humain", "Quincy"], "Karakura", "Aucun", "Aucune", "Non", 1],
  ["Isshin Kurosaki", M, S, "Karakura", "Ancien capitaine", "10", "Non", 1],
  ["Kisuke Urahara", M, S, "Boutique Urahara", "Ancien capitaine", "12", "Oui", 1],
  ["Yoruichi Shihoin", F, S, "Boutique Urahara", "Ancien capitaine", "2", "Non", 1],
  ["Renji Abarai", M, S, G, "Vice-capitaine", "6", "Oui", 1],
  ["Byakuya Kuchiki", M, S, G, "Capitaine", "6", "Oui", 1],
  ["Kenpachi Zaraki", M, S, G, "Capitaine", "11", "Oui", 2],
  ["Ikkaku Madarame", M, S, G, "Siège", "11", "Oui", 2],
  ["Gin Ichimaru", M, S, A, "Ancien capitaine", "3", "Oui", 2],
  ["Sosuke Aizen", M, S, A, "Ancien capitaine", "5", "Non", 2],
  ["Kaname Tosen", M, S, A, "Ancien capitaine", "9", "Oui", 2],
  ["Toshiro Hitsugaya", M, S, G, "Capitaine", "10", "Oui", 2],
  ["Rangiku Matsumoto", F, S, G, "Vice-capitaine", "10", "Non", 2],
  ["Momo Hinamori", F, S, G, "Vice-capitaine", "5", "Non", 2],
  ["Mayuri Kurotsuchi", M, S, G, "Capitaine", "12", "Oui", 2],
  ["Shunsui Kyoraku", M, S, G, "Capitaine", "8", "Oui", 2],
  ["Jushiro Ukitake", M, S, G, "Capitaine", "13", "Non", 2],
  ["Genryusai Shigekuni Yamamoto", M, S, G, "Capitaine", "1", "Oui", 2],
  ["Soi Fon", F, S, G, "Capitaine", "2", "Oui", 2],
  ["Retsu Unohana", F, S, G, "Capitaine", "4", "Oui", 2],
  ["Sajin Komamura", M, S, G, "Capitaine", "7", "Oui", 2],
  ["Shinji Hirako", M, ["Shinigami", "Hollow"], "Visored", "Capitaine", "5", "Non", 3],
  ["Ulquiorra Cifer", M, ["Arrancar"], A, "Espada", "Aucune", "Non", 3],
  ["Grimmjow Jaegerjaquez", M, ["Arrancar"], A, "Espada", "Aucune", "Non", 3],
  ["Coyote Starrk", M, ["Arrancar"], A, "Espada", "Aucune", "Non", 3],
  ["Nnoitra Gilga", M, ["Arrancar"], A, "Espada", "Aucune", "Non", 3],
  ["Tier Harribel", F, ["Arrancar"], A, "Espada", "Aucune", "Non", 3],
  ["Kugo Ginjo", M, ["Humain", "Fullbringer"], "Xcution", "Aucun", "Aucune", "Non", 4],
  ["Yhwach", M, ["Quincy"], "Wandenreich", "Empereur", "Aucune", "Non", 5],
  ["Jugram Haschwalth", M, ["Quincy"], "Wandenreich", "Sternritter", "Aucune", "Non", 5],
];
