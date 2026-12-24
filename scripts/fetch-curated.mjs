// Animes à liste écrite à la main (scripts/data/<slug>.mjs) : seuls les persos importants, indices vérifiés à l'œil.
// Seuls les portraits sont téléchargés (AniList). Usage : node scripts/fetch-curated.mjs naruto
import assert from "node:assert/strict";
import { anilist, l, mediawiki, save } from "./lib.mjs";

const slug = process.argv[2];
const { franchise, columns, arcs, EN, rows, ANILIST = {}, IMAGES = {}, IMAGE_WIKI } = await import(`./data/${slug}.mjs`);
// Portraits imposés : fichiers d'un wiki, changés en URL directe ; ou [URL, gauche, haut, côté] avec le carré à garder.
const files = Object.values(IMAGES).filter((f) => typeof f === "string");
const forced = IMAGE_WIKI ? await mediawiki(IMAGE_WIKI).fileUrls(files) : new Map();
const lost = files.filter((f) => !forced.has(f));
if (IMAGE_WIKI) assert.equal(lost.length, 0, `fichiers absents du wiki : ${lost.join(", ")}`);

// Valeurs écrites en français ; EN donne l'anglais quand il diffère (noms propres : identiques).
const en = (v) => (Array.isArray(v) ? v.map((x) => EN[x] ?? x) : (EN[v] ?? v));
const characters = rows.map((row) => {
  assert.equal(row.length, columns.length, `colonnes : ${row[0]}`);
  return Object.fromEntries(
    columns.map((k, i) => {
      const v = row[i];
      if (k === "arc") {
        const [fr, enTitle, year = v] = arcs[v - 1]; // numéro ou année devant le titre : tri ↑/↓
        return [k, l(`${year} · ${fr}`, `${year} · ${enTitle}`)];
      }
      return [k, typeof v === "number" ? v : l(v, en(v))];
    }),
  );
});

// Œuvres de la franchise sur AniList : un « Haku » ou un « Yamato » d'un autre anime est écarté.
const media = new Set();
for (let page = 1, more = true; more; page++) {
  const d = await anilist(`query($s:String,$p:Int){ Page(page:$p, perPage:50){ pageInfo{hasNextPage} media(search:$s){ id } } }`, { s: franchise, p: page });
  for (const m of d.Page.media) media.add(m.id);
  more = d.Page.pageInfo.hasNextPage;
}
const missing = [];
for (const c of characters) {
  const name = typeof c.name === "string" ? c.name : c.name.en;
  if (Array.isArray(IMAGES[name])) { [c.image, ...c.crop] = IMAGES[name]; continue; }
  if (forced.has(IMAGES[name])) { c.image = forced.get(IMAGES[name]); continue; } // formes de Dragon Ball
  const search = ANILIST[name] ?? name.replace(/ \(.*\)$/, ""); // « Kizaru (Borsalino) » → « Kizaru »
  const d = await anilist(
    `query($s:String){ Page(perPage:25){ characters(search:$s){ image{large} media(perPage:50){ nodes{ id } } } } }`,
    { s: search },
  );
  c.image = d.Page.characters.find((x) => x.media.nodes.some((m) => media.has(m.id)))?.image.large;
  if (!c.image) missing.push(name);
}
if (missing.length) console.warn(`Sans portrait AniList : ${missing.join(", ")}`);

await save(slug, characters, { resize: { fit: "cover", position: "top" } });
