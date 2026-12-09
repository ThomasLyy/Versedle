// Honkai: Star Rail : fiches depuis sr.yatta.moe (FR + EN), faction et genre depuis le wiki Fandom.
import { fandom, get, l, pool, save } from "./lib.mjs";

const API = "https://sr.yatta.moe/api/v2";
const clean = (s) => s.replace(/<[^>]+>/g, ""); // « LV.<unbreak>999</unbreak> »
// Genre déduit des pronoms de la page wiki ; ici les cas où ça se trompe.
const GENDER_OVERRIDES = {
  Anaxa: "M", // les pronoms de sa page donnent « F » à tort
  Archer: "M", Yanqing: "M", Argenti: "M", Mydei: "M", Phainon: "M", Gilgamesh: "M",
  "Dan Heng • Permansor Terrae": "M",
  Aglaea: "F", Cipher: "F", Castorice: "F", Hyacine: "F", Hysilens: "F", Cerydra: "F",
  "Aeon ★ Aha": "M", // à vérifier : Aeon, sorti après les connaissances de l'auteur
};

const wiki = fandom("honkai-star-rail");
const { labels, patchOf } = await wiki.versions();

const lists = await Promise.all(["fr", "en"].map((lang) => get(`${API}/${lang}/avatar`).then((r) => r.data.items)));
const now = Date.now() / 1000;
const ids = Object.keys(lists[0])
  .filter((id) => lists[0][id].release <= now)
  // Pionnier : une entrée par Voie (8001 homme / 8002 femme…) → on garde l'impair, genre « les deux ».
  .filter((id) => !(id.startsWith("80") && Number(id) % 2 === 0));

const details = await pool(ids, 6, async (id) => {
  const [fr, en] = await Promise.all(["fr", "en"].map((lang) => get(`${API}/${lang}/avatar/${id}`).then((r) => r.data)));
  return { id, fr, en };
});

const isTrailblazer = (id) => id.startsWith("80");
const pages = await pool(details, 4, async ({ id, en }) => (isTrailblazer(id) ? null : wiki.page(clean(en.name))));

// Date de sortie en heure de Chine (UTC+8), comme les dates de version du wiki.
const day = (ts) => new Date((ts + 8 * 3600) * 1000).toISOString().slice(0, 10);

const missing = [];
const characters = details.map(({ id, fr, en }, i) => {
  const path = l(fr.types.pathType.name, en.types.pathType.name);
  const pathFr = fr.types.pathType.name;
  const pathEn = en.types.pathType.name;
  const trailblazer = isTrailblazer(id);
  const duplicate = details.some((d) => d.id !== id && d.en.name === en.name); // March 7th (Préservation / Chasse)
  const name =
    trailblazer || duplicate
      ? l(`${trailblazer ? "Pionnier" : clean(fr.name)} (${pathFr})`, `${trailblazer ? "Trailblazer" : clean(en.name)} (${pathEn})`)
      : l(clean(fr.name), clean(en.name));

  const page = pages[i];
  const faction = trailblazer ? "Astral Express" : page?.field("faction")?.replace(/\[\[|\]\]/g, "");
  const gender = trailblazer
    ? l(["Femme", "Homme"], ["Female", "Male"])
    : (GENDER_OVERRIDES[en.name] ?? page?.pronounGender());
  const patch = patchOf(day(fr.release));
  if (!faction || !gender || !patch) missing.push(`${en.name} : faction=${faction} genre=${gender} patch=${patch}`);

  return {
    name,
    type: l(fr.types.combatType.name, en.types.combatType.name),
    path,
    rarity: fr.rank,
    gender: typeof gender === "string" ? (gender === "F" ? l("Femme", "Female") : l("Homme", "Male")) : gender,
    faction,
    patch,
    image: `https://sr.yatta.moe/hsr/assets/UI/avatar/round/${fr.icon}.png`,
  };
});

console.log(`Patchs : ${labels.join(" | ")}`);
if (missing.length) throw new Error(`Données manquantes :\n${missing.join("\n")}`);
await save("hsr", characters);
