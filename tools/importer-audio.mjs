#!/usr/bin/env node
// =============================================================================
// importer-audio.mjs — faire entrer dans le dépôt les sons enregistrés au Studio.
//
// Deux provenances possibles :
//
//   node tools/importer-audio.mjs ~/Downloads/wazzzhay-studio-2026-12-07.json
//   node tools/importer-audio.mjs --du-site            (les sons déjà publiés)
//
// « --du-site » télécharge ce que le collecteur héberge sur wazzzhay.walautao.fr :
// depuis que le Studio envoie les sons tout seul, c'est la voie normale, et il
// n'y a plus de fichier à se transmettre. L'export reste utile pour les
// corrections de texte, qu'il est le seul à contenir.
//
// Dans les deux cas, ce script :
//   1. écrit chaque son dans audio/<id>.<ext> ;
//   2. régénère data/audio.json, la table que l'app consulte au démarrage ;
//   3. affiche les corrections à reporter dans data/content.js (il n'y touche pas :
//      une correction de langue se relit, elle ne s'applique pas en aveugle).
//
// Relancer le script avec un nouvel export complète l'existant sans rien perdre.
// =============================================================================
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIER_AUDIO = join(RACINE, "audio");
const TABLE = join(RACINE, "data", "audio.json");

const EXTENSIONS = {
  "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/aac": "aac",
  "audio/webm": "webm", "audio/ogg": "ogg", "audio/wav": "wav", "audio/x-m4a": "m4a"
};
const extension = type => EXTENSIONS[String(type).split(";")[0].trim()] || "m4a";

const TYPES_PAR_EXT = {
  m4a: "audio/mp4", mp3: "audio/mpeg", aac: "audio/aac",
  webm: "audio/webm", ogg: "audio/ogg", wav: "audio/wav"
};

/** Récupère les sons publiés par le collecteur. Pas de clé : /sons/ est public. */
async function depuisLeSite(base) {
  const racine = base.replace(/\/+$/, "");
  console.log(`Lecture de ${racine}/sons/index.json`);
  const r = await fetch(`${racine}/sons/index.json`, { cache: "no-store" });
  if (!r.ok) throw new Error(`le site a répondu ${r.status}`);
  const { sons = {}, maj } = await r.json();
  const ids = Object.keys(sons);
  if (!ids.length) throw new Error("le site n'héberge aucun son pour l'instant");
  console.log(`${ids.length} son(s) publié(s)${maj ? `, inventaire du ${maj}` : ""}\n`);

  const audio = {};
  for (const [id, s] of Object.entries(sons)) {
    const u = `${racine}/sons/${encodeURIComponent(s.f)}?v=${s.le || 0}`;
    const rep = await fetch(u, { cache: "no-store" });
    if (!rep.ok) { console.warn(`  ! ${id} : téléchargement impossible (${rep.status})`); continue; }
    const buf = Buffer.from(await rep.arrayBuffer());
    audio[id] = {
      type: TYPES_PAR_EXT[s.f.split(".").pop()] || "audio/mp4",
      duree: 0, par: "", data: buf.toString("base64")
    };
  }
  return { app: "wazzzhay", format: 1, exporte: new Date().toISOString(), corrections: {}, audio };
}

const fichier = process.argv[2];
if (!fichier) {
  console.error("Usage : node tools/importer-audio.mjs <export-du-studio.json>");
  console.error("    ou node tools/importer-audio.mjs --du-site [https://wazzzhay.walautao.fr]");
  process.exit(2);
}

let paquet;
if (fichier === "--du-site") {
  try {
    paquet = await depuisLeSite(process.argv[3] || "https://wazzzhay.walautao.fr");
  } catch (e) {
    console.error("✘ Impossible de récupérer les sons du site :", e.message);
    process.exit(1);
  }
} else {
  try {
    paquet = JSON.parse(readFileSync(fichier, "utf8"));
  } catch (e) {
    console.error("✘ Fichier illisible :", e.message);
    process.exit(1);
  }
  if (paquet.app !== "wazzzhay" || !paquet.format) {
    console.error("✘ Ce n'est pas un export du Studio Wazzzhay.");
    process.exit(1);
  }
}

// --- les items existent-ils vraiment ? ---------------------------------------
const { ITEM_BY_ID } = await import(new URL("../data/content.js", import.meta.url));

mkdirSync(DOSSIER_AUDIO, { recursive: true });
const table = existsSync(TABLE) ? JSON.parse(readFileSync(TABLE, "utf8")) : {};

let ajoutes = 0, remplaces = 0, inconnus = [];
let octets = 0;

for (const [id, son] of Object.entries(paquet.audio || {})) {
  if (!ITEM_BY_ID[id]) { inconnus.push(id); continue; }
  const ext = extension(son.type);
  const nom = `${id}.${ext}`;
  const chemin = join(DOSSIER_AUDIO, nom);
  const donnees = Buffer.from(son.data, "base64");
  if (!donnees.length) { console.warn(`  ! ${id} : son vide, ignoré`); continue; }

  // un même id peut arriver dans un autre format : on retire l'ancien fichier
  for (const vieux of readdirSync(DOSSIER_AUDIO)) {
    if (vieux.startsWith(id + ".") && vieux !== nom) unlinkSync(join(DOSSIER_AUDIO, vieux));
  }
  const existait = !!table[id];
  writeFileSync(chemin, donnees);
  table[id] = `audio/${nom}`;
  octets += donnees.length;
  existait ? remplaces++ : ajoutes++;
  const duree = son.duree ? `${son.duree}s` : "?";
  console.log(`  ${existait ? "↻" : "+"} ${id.padEnd(22)} ${nom.padEnd(28)} ${duree.padStart(6)}  ${son.par || "—"}`);
}

writeFileSync(TABLE, JSON.stringify(Object.fromEntries(Object.entries(table).sort()), null, 2) + "\n");

console.log(`\n${ajoutes} son(s) ajouté(s), ${remplaces} remplacé(s) · ${(octets / 1024).toFixed(0)} Ko`);
console.log(`data/audio.json : ${Object.keys(table).length} enregistrement(s) au total`);
if (inconnus.length) console.log(`⚠ identifiants inconnus, ignorés : ${inconnus.join(", ")}`);

// --- corrections de texte : à relire, pas à appliquer en aveugle -------------
const corrections = Object.entries(paquet.corrections || {});
if (!corrections.length) {
  console.log("\nAucune correction de texte dans cet export.");
} else {
  console.log(`\n────── ${corrections.length} correction(s) à reporter dans data/content.js ──────`);
  for (const [id, c] of corrections) {
    const it = ITEM_BY_ID[id];
    if (!it) { console.log(`\n  ⚠ ${id} : identifiant inconnu`); continue; }
    console.log(`\n  ${id}  (${it.hy})`);
    if (c.ph) console.log(`    phonétique :  ${it.__ph ?? it.ph}  →  ${c.ph}`);
    if (c.fr) console.log(`    français   :  ${it.__fr ?? it.fr}  →  ${c.fr}`);
    if (c.note) console.log(`    note       :  ${c.note}`);
  }
  console.log("\nCes corrections viennent d'un locuteur : les relire, puis modifier data/content.js.");
}
console.log("\nEnsuite : git add audio data/audio.json && git commit, puis déploiement par tag.");
