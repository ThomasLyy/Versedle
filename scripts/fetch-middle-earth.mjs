// Terre du Milieu : liste et indices écrits à la main (scripts/data/middle-earth.mjs) ; portraits tirés des films
// sur les wikis Fandom Middle-earth Film Saga, sinon The One Wiki to Rule Them All (fichiers imposés).
import assert from "node:assert/strict";
import { EN, FILE, PAGE, ages, films, rows } from "./data/middle-earth.mjs";
import { get, l, mediawiki, save } from "./lib.mjs";

const FILM_WIKI = "https://middle-earth-film-saga.fandom.com/api.php";
const titleOf = (en) => PAGE[en] ?? en;

// Image principale de chaque page du wiki des films (prop=pageimages), titres demandés 50 par 50.
const pageImage = new Map();
const wanted = rows.map((r) => r[1]).filter((en) => !FILE[en]).map(titleOf);
for (let i = 0; i < wanted.length; i += 50) {
  const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "pageimages", piprop: "original", redirects: "1", titles: wanted.slice(i, i + 50).join("|") });
  const { query } = await get(`${FILM_WIKI}?${q}`);
  const asked = new Map(wanted.slice(i, i + 50).map((t) => [t, t]));
  for (const { from, to } of [...(query.normalized ?? []), ...(query.redirects ?? [])]) asked.set(to, asked.get(from) ?? from);
  for (const p of query.pages) if (p.original) pageImage.set(asked.get(p.title) ?? p.title, p.original.source);
}
const forced = await mediawiki("https://lotr.fandom.com/api.php").fileUrls(Object.values(FILE));
const lost = Object.values(FILE).filter((f) => !forced.has(f));
assert.equal(lost.length, 0, `fichiers absents du wiki LOTR : ${lost.join(", ")}`);

const en = (v) => (Array.isArray(v) ? v.map((x) => EN[x] ?? x) : (EN[v] ?? v));
const ordered = (list, i) => (typeof i === "number" ? l(`${i} · ${list[i][0]}`, `${i} · ${list[i][1]}`) : l(i, en(i)));
const missing = [];
const characters = rows.map(([fr, nameEn, gender, race, affiliations, family, weapons, born, debut]) => {
  assert.equal(typeof debut, "number", `1re apparition : ${nameEn}`);
  const image = FILE[nameEn] ? forced.get(FILE[nameEn]) : pageImage.get(titleOf(nameEn));
  if (!image) missing.push(nameEn);
  return {
    name: l(fr, nameEn),
    gender: l(gender, en(gender)),
    race: l(race, en(race)),
    affiliations: l(affiliations, en(affiliations)),
    family: l(family, en(family)),
    weapons: l(weapons, en(weapons)),
    born: ordered(ages, born),
    debut: l(`${debut} · ${films[debut - 1][0]}`, `${debut} · ${films[debut - 1][1]}`),
    image,
  };
});
if (missing.length) console.warn(`Sans portrait (PAGE ou FILE dans scripts/data/middle-earth.mjs) : ${missing.join(", ")}`);

// Captures des films souvent en 2,39:1 : la détection « attention » centre le visage.
await save("middle-earth", characters, { resize: { fit: "cover", position: "attention" } });
