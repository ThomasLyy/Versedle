// Umamusume: Pretty Derby : Umas jouables (au moins une tenue) depuis l'API umapyoi.net (données du site officiel).
import { get, l, pool, save } from "./lib.mjs";

const API = "https://umapyoi.net/api/v1";
// Style de course de la première tenue (1 = en tête … 4 = fin de course).
const STYLES = {
  1: l("En tête", "Front Runner"), 2: l("Placée", "Pace Chaser"), 3: l("Remontée", "Late Surger"), 4: l("Finisseuse", "End Closer"),
};
const DORMS = {
  "Ritto Dorm": l("Dortoir Ritto", "Ritto Dorm"), "Miho Dorm": l("Dortoir Miho", "Miho Dorm"), "Lives alone": l("Vit seule", "Lives alone"),
};
const MIDDLE = l("Collège", "Middle School");
const HIGH = l("Lycée", "High School");
// Les fiches récentes n'ont que le libellé japonais.
const GRADES = { "Middle School": MIDDLE, 中等部: MIDDLE, "High School": HIGH, 高等部: HIGH };
const OTHER = l("Inconnu", "Unknown"); // pas encore renseigné, ou « ??? » (Gold Ship)

const umas = (await get(`${API}/character/list`)).filter((c) => c.category_label_en === "Umamusume" && c.game_id);
const rows = await pool(umas, 6, async (c) => {
  // Réponse vide (pas du JSON) pour les Umas sans tenue.
  const outfitsText = await fetch(`${API}/outfit/character/${c.game_id}`).then((r) => r.text());
  const [info, outfits] = [await get(`${API}/character/${c.game_id}`), outfitsText ? JSON.parse(outfitsText) : []];
  return { info, outfit: outfits.sort((a, b) => a.id - b.id)[0] };
});

const characters = rows
  .filter((r) => r.outfit) // pas de tenue : pas jouable
  .map(({ info, outfit }) => ({
    name: info.name_en,
    style: STYLES[outfit.running_style],
    rarity: outfit.default_rarity,
    dorm: DORMS[info.residence] ?? OTHER,
    grade: GRADES[info.grade] ?? OTHER,
    height: info.height,
    birthMonth: info.birth_month,
    image: info.sns_icon,
  }));

await save("umamusume", characters);
