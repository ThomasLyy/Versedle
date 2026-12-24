// Calendrier des réponses : src/games/<slug>/schedule.json, commité.
// Les jours passés (et les prochains FREEZE jours, déjà peut-être en ligne) ne changent jamais : ajouter des persos
// ne modifie que la suite. Chaque perso sort une fois par cycle, dans un ordre tiré au hasard.
//   node scripts/schedule.mjs          met à jour tous les jeux (lancé aussi par save() après chaque data:*)
//   node scripts/schedule.mjs --check  vérifie sans rien écrire (prebuild) : ids connus, assez de jours d'avance, aucun jumeau à venir
import { randomInt } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { addDays, daysBetween, isUnknown, normalize, orderable, todayKey, twinIds } from "../src/lib/game.ts";
import { GENS, upToGen } from "../src/lib/gen.ts";
import { allGames } from "../src/games/index.ts";

const START = "2026-12-01"; // 1re énigme : l'historique remonte jusque-là
const FREEZE = 3; // jours après aujourd'hui qu'un déploiement en retard pourrait déjà servir
const HORIZON = 400; // jours tirés d'avance
const MIN_AHEAD = 60; // en dessous, --check fait échouer le build

const games = new URL("../src/games/", import.meta.url);
const idOf = (c) => (typeof c.name === "string" ? c.name : c.name.en);
const frozenDays = (schedule, today) => Math.max(0, daysBetween(schedule.start, today) + 1 + FREEZE);

/** Ids qui peuvent être la réponse du jour : tous, sauf les jumeaux (mêmes indices qu'un autre perso). */
function pickableIds(slug, characters) {
  const def = allGames.find((g) => g.slug === slug);
  const twins = def ? twinIds(def.attributes, characters) : new Set();
  const ids = characters.map(idOf).filter((id) => !twins.has(id));
  return ids.length ? ids : characters.map(idOf);
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Calendrier prolongé : garde les jours figés, finit le cycle en cours avec les persos pas encore sortis, puis tire de nouveaux cycles. */
// `pickable` : persos qui peuvent être la réponse (sans les jumeaux) ; les jours figés gardent la leur.
export function extend(schedule, ids, today, pickable = ids) {
  const known = new Set(ids);
  const frozen = frozenDays(schedule, today);
  // Un perso retiré des données ne peut plus être deviné : on le remplace sur place (retirer le jour décalerait tous les suivants).
  const days = schedule.days.slice(0, frozen).map((id) => (known.has(id) ? id : pickable[randomInt(pickable.length)]));
  const candidates = new Set(pickable);
  let used = new Set();
  for (const id of days) {
    if (!candidates.has(id)) continue;
    used.add(id);
    if (used.size === candidates.size) used = new Set();
  }
  while (days.length < frozen + HORIZON) {
    let next = shuffle(pickable.filter((id) => !used.has(id)));
    // Pas le même perso deux jours de suite à la jonction de deux cycles.
    if (next.length > 1 && next[0] === days.at(-1)) next = [...next.slice(1), next[0]];
    days.push(...next);
    used = new Set();
  }
  return { start: schedule.start, days };
}

const hasGens = (slug) => !!allGames.find((g) => g.slug === slug)?.genSchedules;

const read = async (url, fallback) => {
  try {
    return JSON.parse(await readFile(url, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return fallback;
    throw e;
  }
};

export async function updateSchedule(slug, characters) {
  const url = new URL(`${slug}/schedule.json`, games);
  const schedule = extend(await read(url, { start: START, days: [] }), characters.map(idOf), todayKey(), pickableIds(slug, characters));
  await writeFile(url, JSON.stringify(schedule));
  if (!hasGens(slug)) return;
  // Un calendrier par palier : filtrer le principal dévoilerait ses réponses à venir.
  const genUrl = new URL(`${slug}/schedule-gen.json`, games);
  const old = await read(genUrl, {});
  const byGen = {};
  for (let gen = 1; gen <= GENS; gen++) {
    const list = upToGen(characters, gen);
    byGen[gen] = extend(old[gen] ?? { start: START, days: [] }, list.map(idOf), todayKey(), pickableIds(slug, list));
  }
  await writeFile(genUrl, JSON.stringify(byGen));
}

/** Noms en double une fois normalisés, par langue : le joueur ne pourrait deviner que l'un des deux. */
export function duplicateNames(characters) {
  return ["fr", "en"].flatMap((lang) => {
    const seen = new Set();
    return characters
      .map((c) => (typeof c.name === "string" ? c.name : c.name[lang]))
      .filter((name) => {
        const key = normalize(name);
        if (seen.has(key)) return true;
        seen.add(key);
        return false;
      });
  });
}

// Valeurs hors échelle voulues : elles donnent une case rouge sans flèche.
const OFF_SCALE_OK = { naruto: ["Nukenin", "Missing-nin"] };

/** Valeurs d'une colonne triée (↑↓) qui ne commencent pas par un chiffre ni ne sont « Inconnu » : case rouge sans flèche. */
export function offScale(attributes, characters, allowed = []) {
  return attributes
    .filter((a) => a.kind === "ordered")
    .flatMap((a) =>
      characters.flatMap((c) =>
        [c[a.key]].flat().flatMap((v) => (v && typeof v === "object" ? Object.values(v) : [v])),
      ).filter((v) => v !== undefined && !orderable(v) && !isUnknown(v) && !allowed.includes(v)),
    );
}

async function check(slug, characters) {
  const dup = duplicateNames(characters);
  if (dup.length) return `${slug} : noms en double : ${[...new Set(dup)].slice(0, 5).join(", ")}`;
  const attributes = allGames.find((g) => g.slug === slug)?.attributes ?? [];
  const off = offScale(attributes, characters, OFF_SCALE_OK[slug]);
  if (off.length) return `${slug} : valeurs hors échelle dans une colonne triée (case rouge sans flèche) : ${[...new Set(off)].slice(0, 5).join(", ")}`;
  const main = checkSchedule(slug, slug, await read(new URL(`${slug}/schedule.json`, games), null), characters);
  if (main || !hasGens(slug)) return main;
  const byGen = await read(new URL(`${slug}/schedule-gen.json`, games), {});
  for (let gen = 1; gen <= GENS; gen++) {
    const bad = checkSchedule(`${slug} (gen ${gen})`, slug, byGen[gen], upToGen(characters, gen));
    if (bad) return bad;
  }
}

function checkSchedule(label, slug, schedule, characters) {
  if (!schedule) return `${label} : pas de schedule.json (node scripts/schedule.mjs)`;
  const ids = new Set(characters.map(idOf));
  const missing = schedule.days.filter((id) => !ids.has(id));
  if (missing.length) return `${label} : persos du calendrier absents des données : ${[...new Set(missing)].slice(0, 5).join(", ")}`;
  const pickable = new Set(pickableIds(slug, characters));
  const twins = schedule.days.slice(frozenDays(schedule, todayKey())).filter((id) => !pickable.has(id));
  if (twins.length) return `${label} : jumeaux au calendrier (mêmes indices qu'un autre perso) : ${[...new Set(twins)].slice(0, 5).join(", ")} (node scripts/schedule.mjs)`;
  const ahead = schedule.days.length - daysBetween(schedule.start, todayKey());
  if (ahead < MIN_AHEAD) return `${label} : plus que ${ahead} jours tirés d'avance (node scripts/schedule.mjs)`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = [];
  for (const dir of await readdir(games, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const characters = await read(new URL(`${dir.name}/characters.json`, games), null);
    if (!characters) continue;
    if (process.argv.includes("--check")) errors.push(await check(dir.name, characters));
    else await updateSchedule(dir.name, characters);
  }
  const bad = errors.filter(Boolean);
  if (bad.length) {
    console.error(bad.join("\n"));
    process.exit(1);
  }
  console.log(process.argv.includes("--check") ? "Calendriers OK" : `Calendriers à jour (jusqu'au ${addDays(todayKey(), HORIZON)})`);
}
