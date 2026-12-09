// Star Wars : liste et indices écrits à la main (scripts/data/star-wars.mjs) ; portraits officiels du Databank de starwars.com,
// via l'API non officielle starwars-databank-server (images hébergées par Lucasfilm).
import { normalize } from "../src/lib/game.ts";
import { DATABANK, EN, debuts, rows } from "./data/star-wars.mjs";
import { get, l, save } from "./lib.mjs";

const API = "https://starwars-databank-server.onrender.com";
const databank = [];
for (let url = `${API}/api/v1/characters?page=1&limit=200`; url; ) {
  const r = await get(url);
  databank.push(...r.data);
  url = r.info.next ? `${API}${r.info.next}` : null;
}
const imageOf = new Map(databank.map((c) => [normalize(c.name), c.image]));

const en = (v) => (Array.isArray(v) ? v.map((x) => EN[x] ?? x) : (EN[v] ?? v));
const missing = [];
const characters = rows.map(([fr, nameEn, gender, species, affiliations, homeworld, force, debut]) => {
  const d = debuts[debut];
  if (!d) throw new Error(`1re apparition inconnue : ${debut} (${nameEn})`);
  const image = imageOf.get(normalize(DATABANK[nameEn] ?? nameEn));
  if (!image) missing.push(nameEn);
  return {
    name: l(fr, nameEn),
    gender: l(gender, en(gender)),
    species: l(species, en(species)),
    affiliations: l(affiliations, en(affiliations)),
    homeworld: l(homeworld, en(homeworld)),
    force: l(force, en(force)),
    debut: l(`${d[0]} · ${d[1]}`, `${d[0]} · ${d[2]}`),
    image,
  };
});
if (missing.length) console.warn(`Absents du Databank (DATABANK dans scripts/data/star-wars.mjs) : ${missing.join(", ")}`);

// Images du Databank en 2,39:1, sujet presque toujours au centre (la détection « attention » le rate souvent).
await save("star-wars", characters, { resize: { fit: "cover", position: "centre" } });
