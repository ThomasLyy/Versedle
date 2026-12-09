// Valorant : agents, rôles (FR/EN) et icônes depuis valorant-api.com ; genre, pays et année de sortie écrits à la main
// (le texte de présentation officiel donne le pays, l'API n'a pas de date de sortie fiable).
import { get, l, save } from "./lib.mjs";

const UNKNOWN = l("Inconnu", "Unknown");
const C = {
  usa: ["États-Unis", "United States", "Amérique"], uk: ["Royaume-Uni", "United Kingdom", "Europe"], kr: ["Corée du Sud", "South Korea", "Asie"],
  mx: ["Mexique", "Mexico", "Amérique"], br: ["Brésil", "Brazil", "Amérique"], se: ["Suède", "Sweden", "Europe"], au: ["Australie", "Australia", "Océanie"],
  jp: ["Japon", "Japan", "Asie"], gh: ["Ghana", "Ghana", "Afrique"], fr: ["France", "France", "Europe"], ph: ["Philippines", "Philippines", "Asie"],
  tr: ["Turquie", "Turkey", "Asie"], in: ["Inde", "India", "Asie"], no: ["Norvège", "Norway", "Europe"], cn: ["Chine", "China", "Asie"],
  co: ["Colombie", "Colombia", "Amérique"], th: ["Thaïlande", "Thailand", "Asie"], sn: ["Sénégal", "Senegal", "Afrique"], hr: ["Croatie", "Croatia", "Europe"],
  de: ["Allemagne", "Germany", "Europe"], ma: ["Maroc", "Morocco", "Afrique"], ru: ["Russie", "Russia", "Europe"],
};
const CONTINENT = { Amérique: "Americas", Europe: "Europe", Asie: "Asia", Afrique: "Africa", Océanie: "Oceania" };
// [genre, pays (null = inconnu), année de sortie]
const AGENTS = {
  Brimstone: ["M", "usa", 2020], Viper: ["F", "usa", 2020], Omen: ["M", null, 2020], Killjoy: ["F", "de", 2020], Cypher: ["M", "ma", 2020],
  Sova: ["M", "ru", 2020], Sage: ["F", "cn", 2020], Phoenix: ["M", "uk", 2020], Jett: ["F", "kr", 2020], Raze: ["F", "br", 2020],
  Breach: ["M", "se", 2020], Reyna: ["F", "mx", 2020], Skye: ["F", "au", 2020], Yoru: ["M", "jp", 2021], Astra: ["F", "gh", 2021],
  "KAY/O": ["M", null, 2021], Chamber: ["M", "fr", 2021], Neon: ["F", "ph", 2022], Fade: ["F", "tr", 2022], Harbor: ["M", "in", 2022],
  Gekko: ["M", "usa", 2023], Deadlock: ["F", "no", 2023], Iso: ["M", "cn", 2023], Clove: ["X", "uk", 2024], Vyse: ["F", null, 2024],
  Tejo: ["M", "co", 2025], Waylay: ["F", "th", 2025], Veto: ["M", "sn", 2025], Miks: ["M", "hr", 2026], Hush: ["F", "cn", 2026],
};
const GENDER = { M: l("Homme", "Male"), F: l("Femme", "Female"), X: l("Non-binaire", "Non-binary") };

const url = (lang) => `https://valorant-api.com/v1/agents?isPlayableCharacter=true&language=${lang}`;
const [fr, en] = await Promise.all([get(url("fr-FR")), get(url("en-US"))]);
const roleFr = new Map(fr.data.map((a) => [a.uuid, a.role.displayName]));

const agents = en.data.map((a) => {
  const row = AGENTS[a.displayName];
  if (!row) throw new Error(`Agent inconnu : ${a.displayName} (l'ajouter à AGENTS)`);
  const [g, country, release] = row;
  const c = C[country];
  return {
    name: a.displayName,
    gender: GENDER[g],
    role: l(roleFr.get(a.uuid), a.role.displayName),
    country: c ? l(c[0], c[1]) : UNKNOWN,
    continent: c ? l(c[2], CONTINENT[c[2]]) : UNKNOWN,
    release,
    image: a.displayIcon,
  };
});
await save("valorant", agents);
