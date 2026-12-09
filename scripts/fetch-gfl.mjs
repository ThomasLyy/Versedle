// Girls' Frontline : T-Dolls depuis IOP Wiki (infobox « PlayableUnit »), icônes « <nom>_S.png ».
// Le fabricant en jeu (presque toujours I.O.P.) et la faction (presque toujours G&K) n'apprendraient rien.
import { infobox, l, mediawiki, plain, save } from "./lib.mjs";

const wiki = mediawiki("https://iopwiki.com/api.php");
const TYPES = {
  HG: l("Pistolet (HG)", "Handgun (HG)"), SMG: l("Pistolet-mitrailleur (SMG)", "Submachine Gun (SMG)"),
  AR: l("Fusil d'assaut (AR)", "Assault Rifle (AR)"), RF: l("Fusil (RF)", "Rifle (RF)"),
  MG: l("Mitrailleuse (MG)", "Machine Gun (MG)"), SG: l("Fusil à pompe (SG)", "Shotgun (SG)"),
};
// Même pays sous plusieurs graphies dans le wiki.
const COUNTRIES = {
  America: "United States", "South Korea": "Republic of Korea", Russia: "Russian Federation", "DJMAX: RESPECT": "DJMAX RESPECT",
  Colomian: "Colombia",
};
const UNKNOWN = l("Inconnu", "Unknown");

const titles = await wiki.category("T-Dolls");
const [texts, upgraded, icons] = await Promise.all([
  wiki.wikitexts(titles),
  wiki.category("T-Dolls_with_Neural_Upgrade").then((t) => new Set(t)),
  wiki.fileUrls(titles.map((t) => `${t}_S.png`)),
]);

function nationality(value) {
  const list = plain(value)
    .split(/\n|\/|&| et |,/)
    .map((c) => c.trim())
    .filter(Boolean)
    .map((c) => COUNTRIES[c] ?? c);
  return list.length ? [...new Set(list)] : UNKNOWN; // « United States / Belgium » : les deux
}

const characters = titles.map((title) => {
  const b = infobox(texts.get(title), "PlayableUnit");
  const rarity = plain(b.rarity);
  return {
    name: title,
    type: TYPES[plain(b.classification)],
    rarity: rarity === "EXTRA" ? "Extra" : `${rarity}★`,
    nationality: nationality(b.nationality),
    // Sortie sur le serveur chinois, le premier : « {{doll_server_alias|server=CN|…|year=2016|month=5}} ».
    release: Number(b.releasedon?.match(/server=CN[^}]*year=(\d{4})/)?.[1]) || UNKNOWN,
    neuralUpgrade: upgraded.has(title) ? l("Oui", "Yes") : l("Non", "No"),
    image: icons.get(`${title}_S.png`),
  };
});

await save("gfl", characters, { parallel: 4 });
