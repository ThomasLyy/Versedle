// Wuthering Waves : fiches depuis encore.moe (FR + EN), patch de sortie depuis le wiki Fandom (API MediaWiki publique).
import { fandom, get, l, pool, save } from "./lib.mjs";

const API = "https://api-v2.encore.moe/api";
// RoleBody du jeu : Female/Male + gabarit.
const SIZES = { S: l("Petit", "Short"), MS: l("Moyen-petit", "Medium-short"), M: l("Moyen", "Medium"), XL: l("Grand", "Tall") };

const wiki = fandom("wutheringwaves");
const { labels, patchOf } = await wiki.versions();

const [frList, enList] = await Promise.all(["fr", "en"].map((lang) => get(`${API}/${lang}/character`).then((r) => r.roleList)));
const enById = new Map(enList.map((c) => [c.Id, c]));
const detail = (lang) => (c) => get(`${API}/${lang}/character/${c.Id}`);
const [frDetails, enDetails] = await Promise.all([pool(frList, 6, detail("fr")), pool(frList, 6, detail("en"))]);

// Faction : texte de profil libre. On retire les balises (<s>…</s>), on sépare les « ; », on unifie la casse.
const canonical = new Map();
const factions = (text, unknown) => {
  const list = text
    .replace(/<[^>]+>/g, "")
    .split(";")
    .map((f) => f.replace(/[▉█"]/g, "").trim())
    .filter(Boolean)
    .map((f) => (/^(inconnue?|unknown)$/i.test(f) ? unknown : f))
    .map((f) => {
      const key = f.toLowerCase().replace(/^the /, ""); // « The Black Shores » = « Black Shores »
      return canonical.get(key) ?? (canonical.set(key, f), f);
    });
  return list.length ? [...new Set(list)] : [unknown];
};

const rows = frList.map((c, i) => ({ c, e: enById.get(c.Id), fd: frDetails[i], ed: enDetails[i] }));
// Nomade : une entrée par élément (versions homme et femme fusionnées), genre « les deux ».
const isRover = (row) => row.ed.Name.Content.startsWith("Rover");
const unique = rows.filter((row) => {
  const key = row.ed.Name.Content;
  return !(isRover(row) && rows.find((r) => r.ed.Name.Content === key) !== row);
});

const releases = await pool(unique, 4, (row) =>
  wiki.releaseDate(isRover(row) ? `Rover-${row.e.Element.Name}` : row.ed.Name.Content),
);

const today = new Date().toISOString().slice(0, 10);
const characters = unique.flatMap((row, i) => {
  const { c, e, fd, ed } = row;
  if (releases[i] > today) return []; // annoncé mais pas encore sorti
  const rover = isRover(row);
  const [, sex, size] = fd.RoleBody.match(/^(Female|Male)(\w+)$/);
  const patch = releases[i] && patchOf(releases[i]);
  if (!patch) throw new Error(`Patch introuvable pour ${ed.Name.Content} (date wiki : ${releases[i]})`);
  return [{
    name: l(fd.Name.Content, ed.Name.Content),
    element: l(c.Element.Name, e.Element.Name),
    weapon: l(c.WeaponType.Name, e.WeaponType.Name),
    rarity: c.QualityId,
    gender: rover ? l(["Femme", "Homme"], ["Female", "Male"]) : sex === "Female" ? l("Femme", "Female") : l("Homme", "Male"),
    body: SIZES[size], // Nomade homme et femme : tous deux « Moyen »
    faction: l(factions(fd.favorRole.Influence.Content, "Inconnu"), factions(ed.favorRole.Influence.Content, "Unknown")),
    patch,
    image: c.RoleHeadIcon,
  }];
});

console.log(`Patchs : ${labels.join(" | ")}`);
await save("wuwa", characters);
