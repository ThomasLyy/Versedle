// Indice « Collab » : persos issus d'une collaboration, par univers (noms anglais exacts) ; les autres valent « Aucune ».
// Écrit à la main, À FAIRE RELIRE (TODO.md). Summoners War est géré dans son script : ses versions maison des monstres de
// collab (autre nom, même kit) sont retrouvées par skill_group_id. Azur Lane, GFL et PGR n'en ont pas besoin : leur
// colonne Nation / Nationalité / Armée nomme déjà la collab.
export const COLLABS = {
  arknights: {
    "Rainbow Six Siege": ["Ash", "Tachanka", "Blitz", "Frost", "Doc", "Fuze", "Ela", "Iana"],
    "Dungeon Meshi": ["Laios", "Marcille", "Chilchuck", "Senshi"],
    "Monster Hunter": ["Kirin R Yato", "Rathalos S Noir Corne"],
  },
  genshin: { "Horizon Zero Dawn": ["Aloy"] },
  hsr: { "Fate/stay night": ["Saber", "Archer", "Rin Tohsaka", "Gilgamesh"] },
  hi3: {
    Evangelion: ["Blazing Hope"],
    "Genshin Impact": ["Prinzessin der Verurteilung!"],
    "Honkai: Star Rail": ["Thousand-Faced Maestro: Cameo!"],
  },
  wuwa: { "Cyberpunk: Edgerunners": ["Lucy", "Rebecca"] },
};
