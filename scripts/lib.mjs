// Helpers partagés par les scripts data:* (téléchargement une fois, JSON commité).
import { createHash } from "node:crypto";
import { access, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { normalize } from "../src/lib/game.ts";
import { COLLABS } from "./data/collabs.mjs";
import { updateSchedule } from "./schedule.mjs";

/**
 * Remplace l'URL `image` de chaque perso par un portrait local 160 px WebP (public/characters/<slug>/).
 * Le nom du fichier vient de l'URL : un portrait déjà téléchargé n'est pas refait. Sans image : champ retiré.
 * `crop` facultatif, [gauche, haut, côté] en pixels : carré à garder (visage d'une illustration en pied). Retiré du perso ensuite.
 */
async function localImages(slug, characters, parallel, resize) {
  const dir = new URL(`../public/characters/${slug}/`, import.meta.url);
  await mkdir(dir, { recursive: true });
  let failed = 0;
  await pool(characters, parallel, async (c) => {
    const { crop } = c;
    delete c.crop;
    if (!c.image) return delete c.image;
    const file = `${createHash("sha1").update(c.image).digest("hex").slice(0, 12)}.webp`;
    const path = fileURLToPath(new URL(file, dir));
    try {
      await access(path);
    } catch {
      const res = await fetchRetry(c.image, c.image.includes("static.wikia.nocookie.net") ? FANDOM_HEADERS : undefined);
      if (!res?.ok) {
        failed++;
        return delete c.image;
      }
      const png = Buffer.from(await res.arrayBuffer());
      const img = sharp(png);
      if (crop) img.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[2] });
      await img
        .resize(160, 160, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 }, ...resize })
        .webp({ quality: 82 })
        .toFile(path);
    }
    c.image = `/characters/${slug}/${file}`;
  });
  if (failed) console.warn(`${failed} portrait(s) introuvable(s), le jeu affichera l'initiale.`);
}

// Les images Fandom répondent 403 sans en-têtes de navigateur (autorisé par le propriétaire du projet, 15 décembre 2026).
const FANDOM_HEADERS = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  referer: "https://www.fandom.com/",
};

/** Réponse OK après au plus 3 essais (erreur HTTP ou coupure réseau), sinon la dernière réponse (null si coupure). */
async function fetchRetry(url, headers) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers }).catch(() => null);
    if (res?.ok || res?.status === 404 || attempt === 3) return res;
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

export async function get(url) {
  const res = await fetchRetry(url);
  if (!res?.ok) throw new Error(`${res?.status ?? "réseau"} ${url}`);
  return res.json();
}

/** Requête GraphQL AniList, espacée de 700 ms et réessayée sur 429 (limite : 90 requêtes/minute). */
export async function anilist(query, variables) {
  for (;;) {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query, variables }),
    });
    await new Promise((r) => setTimeout(r, res.status === 429 ? 1000 * Number(res.headers.get("retry-after") ?? 60) : 700));
    if (res.status === 429) continue;
    const { data, errors } = await res.json();
    if (errors) throw new Error(`AniList : ${JSON.stringify(errors)}`);
    return data;
  }
}

export async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/** "2024-07-04…" ou "April 23, 2025" → "2024-07-04" ; undefined si illisible. */
export function isoDate(s) {
  if (!s) return undefined;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(`${s} UTC`);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

/** Valeur d'un champ d'infobox wikitext (`| name = valeur`) ; `name` est une regex. */
export const field = (text, name) => text?.match(new RegExp(`\\|\\s*${name}\\s*=\\s*([^\\n|]+)`))?.[1].trim();

/**
 * Champs `| clé = valeur` du premier modèle `{{template …}}` du texte, modèles et liens imbriqués compris :
 * `{{Raid|faction = {{Iconlink|Dark Elves}}}}` donne { faction: "{{Iconlink|Dark Elves}}" }. undefined sans ce modèle.
 */
export function infobox(text, template) {
  const start = text?.search(new RegExp(`\\{\\{\\s*${template}\\s*[|\\n]`)) ?? -1;
  if (start < 0) return undefined;
  const parts = [];
  let depth = 0;
  let cur = "";
  for (let i = start; i < text.length; i++) {
    const two = text.slice(i, i + 2);
    if (two === "{{" || two === "[[") depth++;
    else if (two === "}}" || two === "]]") depth--;
    else if (text[i] === "|" && depth === 1) {
      parts.push(cur);
      cur = "";
      continue;
    }
    if (depth === 0) break; // fin du modèle
    if (two === "{{" || two === "[[" || two === "}}" || two === "]]") {
      cur += two;
      i++;
    } else cur += text[i];
  }
  parts.push(cur);
  return Object.fromEntries(
    parts.slice(1).flatMap((p) => {
      const eq = p.indexOf("=");
      return eq < 0 ? [] : [[p.slice(0, eq).trim(), p.slice(eq + 1).trim()]];
    }),
  );
}

/** Texte lisible d'une valeur wikitext : liens `[[cible|texte]]` → texte, modèles `{{Icon|X}}` → X, balises et références retirées. */
export function plain(value) {
  return value
    ?.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/\{\{[^{}|]*\|([^{}]*?)\}\}/g, (_, args) => args.split("|").at(-1))
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/'''?/g, "")
    .trim();
}

/** Wiki MediaWiki quelconque (`api` = URL de api.php) : pages d'une catégorie et leur wikitext, par lots de 50. */
export function mediawiki(api) {
  const query = (params) => get(`${api}?${new URLSearchParams({ format: "json", formatversion: "2", ...params })}`);
  return {
    /** Titres des articles d'une catégorie (sans sous-catégories ni fichiers). */
    async category(name) {
      const titles = [];
      let more = {};
      do {
        const r = await query({ action: "query", list: "categorymembers", cmtitle: `Category:${name}`, cmlimit: "500", cmnamespace: "0", ...more });
        titles.push(...r.query.categorymembers.map((m) => m.title));
        more = r.continue;
      } while (more);
      return titles;
    },
    /** Map titre → wikitext (undefined si la page n'existe pas). */
    async wikitexts(titles) {
      const out = new Map();
      for (let i = 0; i < titles.length; i += 50) {
        const r = await query({ action: "query", prop: "revisions", rvprop: "content", rvslots: "main", titles: titles.slice(i, i + 50).join("|") });
        for (const p of r.query.pages) out.set(p.title, p.revisions?.[0]?.slots.main.content);
      }
      return out;
    },
    /** Map nom de fichier → URL directe de l'image (absente si le fichier n'existe pas). Fandom refuse Special:FilePath aux scripts. */
    async fileUrls(names) {
      const out = new Map();
      for (let i = 0; i < names.length; i += 50) {
        const batch = names.slice(i, i + 50);
        const r = await query({ action: "query", prop: "imageinfo", iiprop: "url", titles: batch.map((n) => `File:${n}`).join("|") });
        // Le wiki renvoie les titres normalisés (« _ » → espace, majuscule initiale) : on retrouve le nom demandé.
        const asked = new Map(batch.map((n) => [`File:${n}`, n]));
        for (const { from, to } of r.query.normalized ?? []) asked.set(to, asked.get(from));
        for (const p of r.query.pages) if (p.imageinfo) out.set(asked.get(p.title), p.imageinfo[0].url);
      }
      return out;
    },
  };
}

/** Wiki Fandom (API MediaWiki publique) : dates de sortie et patchs. `wiki` = sous-domaine, ex. "genshin-impact". */
export function fandom(wiki) {
  const api = `https://${wiki}.fandom.com/api.php?format=json`;
  const wikitext = async (page) =>
    (await get(`${api}&action=parse&prop=wikitext&redirects=1&page=${encodeURIComponent(page)}`)).parse?.wikitext["*"];

  return {
    /** Date "AAAA-MM-JJ" du champ releaseDate (ou release_date) de l'infobox. */
    releaseDate: async (page) => isoDate(field(await wikitext(page), "release_?[dD]ate")),

    /** Page chargée une fois : champs d'infobox et genre déduit des pronoms du texte. null si la page n'existe pas. */
    async page(title) {
      const text = await wikitext(title);
      if (!text) return null;
      return {
        field: (name) => field(text, name) || undefined,
        date: (name) => isoDate(field(text, name)),
        // shortcut: compte she/her contre he/his dans le texte ; vérifier à l'œil et corriger via des overrides.
        pronounGender() {
          const count = (re) => text.match(re)?.length ?? 0;
          const f = count(/\b(she|her|hers|herself)\b/gi);
          const m = count(/\b(he|him|his|himself)\b/gi);
          return f === m ? undefined : f > m ? "F" : "M";
        },
      };
    },

    /** Patchs X.Y triés, avec leur date de début ; libellé "6.0 (Luna I)" quand le jeu leur donne un nom. */
    async versions() {
      const { query } = await get(`${api}&action=query&list=allpages&apprefix=Version/&aplimit=500`);
      const pages = query.allpages.map((p) => p.title).filter((t) => /^Version\/\d+\.\d+$/.test(t));
      const list = await pool(pages, 4, async (page) => {
        const text = await wikitext(page); // Version/6.0 redirige vers Version/Luna I
        const number = page.slice(8);
        const name = field(text, "version");
        return {
          label: !name || name === number ? number : `${number} (${name})`,
          date: isoDate(field(text, "(?:release_)?date")), // « date » ou « release_date » selon le wiki
        };
      });
      const versions = list.filter((v) => v.date).sort((a, b) => a.date.localeCompare(b.date));
      return {
        labels: versions.map((v) => v.label),
        patchOf: (date) => versions.findLast((v) => v.date <= date)?.label,
      };
    },
  };
}

/** Valeur traduite { fr, en }, réduite à une seule valeur quand les deux langues sont identiques. */
export const l = (fr, en) => (JSON.stringify(fr) === JSON.stringify(en) ? fr : { fr, en });

// Genre : « Masculin / Féminin / Autre » plutôt que « Homme / Femme » ; « Inconnu » et « Aucun » restent.
const GENDER = { Homme: "Masculin", Femme: "Féminin", "Non-binaire": "Autre", "Non-binary": "Other" };
const renameGender = (v) => (Array.isArray(v) ? v.map(renameGender) : (GENDER[v] ?? v));

/** Perso avec ses libellés de genre à jour (appliqué par save, quel que soit le script qui a écrit le genre). */
export function withGender(c) {
  if (!c.gender) return c;
  const g = c.gender;
  return { ...c, gender: typeof g === "object" && !Array.isArray(g) ? { fr: renameGender(g.fr), en: renameGender(g.en) } : renameGender(g) };
}

/** Persos avec l'indice « Collab » des univers de scripts/data/collabs.mjs (sauf si le script l'a déjà posé). */
export function withCollabs(slug, characters) {
  const collabs = COLLABS[slug];
  if (!collabs) return characters;
  const enName = (c) => (typeof c.name === "string" ? c.name : c.name.en);
  const byName = new Map(Object.entries(collabs).flatMap(([franchise, names]) => names.map((n) => [n, franchise])));
  const unknown = [...byName.keys()].filter((n) => !characters.some((c) => enName(c) === n));
  if (unknown.length) throw new Error(`collabs.mjs : persos absents de ${slug} : ${unknown.join(", ")}`);
  return characters.map((c) => ({ ...c, collab: c.collab ?? (byName.get(enName(c)) ?? l("Aucune", "None")) }));
}

/** Écrit src/games/<slug>/characters.json après avoir vérifié qu'aucun champ n'est vide. */
/**
 * `parallel` : téléchargements de portraits simultanés ; le baisser pour les wikis qui bloquent les rafales.
 * `resize` : options sharp en plus, ex. { kernel: "nearest" } pour du pixel art, { fit: "cover", position: "attention" } pour recadrer une bannière.
 */
export async function save(slug, list, { parallel = 8, resize } = {}) {
  const characters = withCollabs(slug, list.map(withGender));
  const bad = characters.filter((c) =>
    Object.entries(c).some(([k, v]) => k !== "image" && (v === undefined || v === null || v === "")),
  );
  if (bad.length) throw new Error(`Champs manquants : ${JSON.stringify(bad.slice(0, 3))}`);
  await localImages(slug, characters, parallel, resize);
  // Même comparaison que le jeu : « Pêchaminus » et « pechaminus » seraient indiscernables.
  const names = characters.flatMap((c) =>
    typeof c.name === "string" ? [normalize(c.name)] : [`fr:${normalize(c.name.fr)}`, `en:${normalize(c.name.en)}`],
  );
  const dupes = names.filter((n, i) => names.indexOf(n) !== i);
  if (dupes.length) throw new Error(`Noms en double : ${dupes.join(", ")}`);

  const out = new URL(`../src/games/${slug}/characters.json`, import.meta.url);
  await mkdir(new URL(".", out), { recursive: true });
  await writeFile(out, JSON.stringify(characters));
  await updateSchedule(slug, characters);
  console.log(`OK : ${characters.length} personnages -> src/games/${slug}/characters.json`);
}
