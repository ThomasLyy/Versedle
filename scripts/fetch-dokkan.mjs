// Dragon Ball Z Dokkan Battle : on devine le personnage (Goku, Cell…), pas la carte (des milliers, aux titres à rallonge).
// Ses indices résument ses cartes, d'après leurs catégories sur le wiki Fandom (« Cell Cards » → types, rareté, séries).
import { anilist, get, l, save } from "./lib.mjs";

const API = "https://dbz-dokkanbattle.fandom.com/api.php?format=json&formatversion=2";
const TYPES = ["AGL", "TEQ", "INT", "STR", "PHY"];
const CLASSES = { "Super Class": "Super", "Extreme Class": l("Extrême", "Extreme") };
const RARITIES = ["N", "R", "SR", "SSR", "UR", "LR"]; // de la plus basse à la plus haute
const SERIES = {
  "DB Characters": "Dragon Ball", "DBZ Characters": "Dragon Ball Z", "DBGT Characters": "Dragon Ball GT",
  "DBS Characters": "Dragon Ball Super", "DBH Characters": "Dragon Ball Heroes", "Movie Characters": l("Films", "Movies"),
};
const FEST = "Dokkan Fest Exclusive";
const WANTED = [...TYPES, ...Object.keys(CLASSES), ...RARITIES, ...Object.keys(SERIES), FEST];
const NOT_CHARACTERS = ["All Cards", "Contest Cards", "Extreme Z-Awakening Cards", "Transformation Cards", "Unreleased Characters"];

const subcats = await get(`${API}&action=query&list=categorymembers&cmtitle=Category:Cards_by_Character&cmtype=subcat&cmlimit=500`);
const groups = subcats.query.categorymembers
  .map((m) => m.title.replace(/^Category:/, ""))
  .filter((c) => !NOT_CHARACTERS.includes(c));

/** Catégories utiles de chaque carte d'un personnage : Map id de page → Set de catégories. */
async function cards(group) {
  const out = new Map();
  let more = {};
  do {
    const params = new URLSearchParams({
      action: "query", generator: "categorymembers", gcmtitle: `Category:${group}`, gcmnamespace: "0", gcmlimit: "500",
      prop: "categories", cllimit: "max", clcategories: WANTED.map((c) => `Category:${c}`).join("|"), ...more,
    });
    const r = await get(`${API}&${params}`);
    for (const p of r.query?.pages ?? []) {
      const set = out.get(p.pageid) ?? new Set();
      for (const c of p.categories ?? []) set.add(c.title.replace(/^Category:/, ""));
      out.set(p.pageid, set);
    }
    more = r.continue;
  } while (more);
  return [...out.values()];
}

const pick = (list, sets) => list.filter((c) => sets.some((s) => s.has(c)));
const localizedList = (values) => l(values.map((v) => v.fr ?? v), values.map((v) => v.en ?? v));

const characters = [];
for (const group of groups) {
  const sets = await cards(group);
  if (!sets.length) continue;
  const rarities = pick(RARITIES, sets);
  const series = pick(Object.keys(SERIES), sets).map((s) => SERIES[s]);
  characters.push({
    name: group.replace(/ Cards$/, ""),
    series: series.length ? localizedList(series) : l("Autre", "Other"), // Android 21 (FighterZ), persos originaux…
    types: pick(TYPES, sets),
    classes: localizedList(pick(Object.keys(CLASSES), sets).map((c) => CLASSES[c])),
    maxRarity: rarities.at(-1) ?? "N",
    cards: sets.length,
    fest: pick([FEST], sets).length ? l("Oui", "Yes") : l("Non", "No"),
  });
}

// Portraits (Fandom refuse ses images aux scripts) : AniList, parmi les persos de toutes les œuvres « Dragon Ball ».
// shortcut: un tiers des persos (fusions, Heroes, persos de jeux) n'y sont pas et gardent l'initiale ; ajouter une source si besoin.
// Romanisation japonaise d'AniList : « Gokuu » = « Goku », « Freeza » ≠ Frieza mais « Frieza » figure dans ses noms alternatifs.
const key = (name) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "").replace(/([aeiou])\1/g, "$1").replace(/ou/g, "o");
// Noms japonais d'origine, sous lesquels AniList range ces persos.
const ALIASES = { Fasha: "Seripa", Shugesh: "Panbukin", Magetta: "Auta Magetta", Rilldo: "General Rilldo", "Goku Jr.": "Goku Jr. Son" };

const works = [];
for (let page = 1, more = true; more; page++) {
  const d = await anilist(`query($p:Int){ Page(page:$p, perPage:50){ pageInfo{hasNextPage} media(search:"Dragon Ball"){ id } } }`, { p: page });
  works.push(...d.Page.media.map((m) => m.id));
  more = d.Page.pageInfo.hasNextPage;
}
const people = new Map();
for (const id of works) {
  for (let page = 1, more = true; more; page++) {
    const d = await anilist(
      `query($id:Int,$p:Int){ Media(id:$id){ characters(page:$p, perPage:25){ pageInfo{hasNextPage} nodes{ id favourites name{full alternative} image{large} } } } }`,
      { id, p: page },
    );
    for (const c of d.Media.characters.nodes) people.set(c.id, c);
    more = d.Media.characters.pageInfo.hasNextPage;
  }
}
// Le plus populaire d'abord : « Trunks » désigne le Trunks principal. Noms complets avant les prénoms seuls (« Gokuu Son » → Goku).
const portraits = new Map();
const ranked = [...people.values()].sort((a, b) => b.favourites - a.favourites);
const names = (c) => [c.name.full, ...c.name.alternative].filter(Boolean);
for (const c of ranked) for (const n of names(c)) if (!portraits.has(key(n))) portraits.set(key(n), c.image.large);
for (const c of ranked) for (const n of names(c)) if (n.includes(" ") && !portraits.has(key(n.split(" ")[0]))) portraits.set(key(n.split(" ")[0]), c.image.large);
for (const c of characters) c.image = portraits.get(key(ALIASES[c.name] ?? c.name));

// Illustrations en portrait (230×325) : recadrées en carré sur le haut, là où est le visage.
await save("dokkan", characters, { resize: { fit: "cover", position: "top" } });
