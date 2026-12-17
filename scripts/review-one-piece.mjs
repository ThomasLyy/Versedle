// Relecture : compare scripts/data/one-piece.mjs aux infobox du wiki One Piece (Fandom). N'écrit rien, affiche les écarts.
import { get, infobox, plain } from "./lib.mjs";
import { rows, EN, columns } from "./data/one-piece.mjs";

const api = "https://onepiece.fandom.com/api.php";
const titleOf = (name) => (EN[name] ?? name).replace(/\s*\(.*\)$/, "");
const col = Object.fromEntries(columns.map((c, i) => [c, i]));

const titles = rows.map((r) => titleOf(r[0]));
const pages = new Map();
for (let i = 0; i < titles.length; i += 50) {
  const batch = titles.slice(i, i + 50);
  const r = await get(`${api}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", prop: "revisions", rvprop: "content", rvslots: "main", titles: batch.join("|") })}`);
  const alias = new Map(batch.map((t) => [t, t]));
  for (const { from, to } of [...(r.query.normalized ?? []), ...(r.query.redirects ?? [])]) for (const [k, v] of alias) if (v === from) alias.set(k, to);
  const byTitle = new Map(r.query.pages.map((p) => [p.title, p.revisions?.[0]?.slots.main.content]));
  for (const t of batch) pages.set(t, byTitle.get(alias.get(t)));
}

// Les persos principaux ont leur infobox dans un modèle d'onglets « {{Nom Tabs Top}} ».
const tabs = [...pages].flatMap(([t, text]) => (text && !/\{\{Char Box/.test(text) ? [[t, text.match(/\{\{([^{}|]+ Tabs Top)\}\}/)?.[1]]] : [])).filter(([, x]) => x);
for (let i = 0; i < tabs.length; i += 50) {
  const batch = tabs.slice(i, i + 50);
  const r = await get(`${api}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "revisions", rvprop: "content", rvslots: "main", titles: batch.map(([, x]) => `Template:${x}`).join("|") })}`);
  const byTitle = new Map(r.query.pages.map((p) => [p.title, p.revisions?.[0]?.slots.main.content]));
  for (const [t, x] of batch) pages.set(t, (byTitle.get(`Template:${x}`) ?? "") + "\n" + pages.get(t));
}
const clean = (v) => plain((v ?? "").replace(/\{\{Qref[^{}]*(\{\{[^{}]*\}\}[^{}]*)*\}\}/g, ""));

const SEAS = ["East Blue", "West Blue", "North Blue", "South Blue", "Grand Line", "Red Line", "Calm Belt", "Sky Island"];
const num = (s) => Number(s?.replace(/[^\d]/g, "") || NaN);
for (const r of rows) {
  const text = pages.get(titleOf(r[0]));
  if (!text) { console.log(`${r[0]} | page introuvable`); continue; }
  const box = infobox(text, "Char Box") ?? {};
  const out = [];
  const origin = clean(box.origin).split(/[;\n]/)[0];
  const sea = SEAS.find((s) => origin.includes(s)) ?? (origin ? `? ${origin}` : "vide");
  const ours = r[col.sea] === "Îles célestes" ? "Sky Island" : r[col.sea];
  if (sea !== ours) out.push(`mer: nous ${ours} / wiki ${sea}`);
  const h = num(clean(box.height).match(/(\d+)\s*cm/g)?.at(-1));
  if (h && h !== r[col.height]) out.push(`taille: nous ${r[col.height]} / wiki ${clean(box.height).replace(/\s+/g, " ")}`);
  const bountyText = clean(box.bounty).split(/\n|<br/)[0];
  const b = num(bountyText.split(/[;(]/)[0]);
  if (!Number.isNaN(b) && b !== r[col.bounty]) out.push(`prime: nous ${r[col.bounty]} / wiki ${bountyText.slice(0, 60)}`);
  if (Number.isNaN(b) && typeof r[col.bounty] === "number" && r[col.bounty] > 0) out.push(`prime: nous ${r[col.bounty]} / wiki ${bountyText.slice(0, 60) || "vide"}`);
  const chap = num(clean(box.first).match(/Chapter\s*(\d+)/)?.[1]);
  out.push(`chap:${chap || "?"}`);
  const haki = r[col.haki];
  if (haki.includes("Inconnu") || haki.includes("Aucun")) {
    const kinds = [["Observation", /Observation Haki|Kenbunshoku/], ["Armement", /Armament Haki|Busoshoku/], ["Rois", /Conqueror'?s Haki|Haoshoku/]]
      .filter(([, re]) => re.test(text.match(/===\s*Haki\s*===([\s\S]*?)\n==[^=]/)?.[1] ?? "")).map(([k]) => k);
    if (kinds.length) out.push(`haki: nous ${haki} / texte cite ${kinds.join(", ")}`);
  }
  const df = clean(box.dftype);
  if (df) out.push(`fruit:${df}`);
  console.log(`${r[0]} | ${out.join(" | ")}`);
}
