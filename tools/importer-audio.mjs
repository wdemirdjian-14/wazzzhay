#!/usr/bin/env node
// =============================================================================
// importer-audio.mjs — faire entrer dans le dépôt les sons enregistrés au Studio.
//
//   node tools/importer-audio.mjs ~/Downloads/wazzzhay-studio-2026-12-07.json
//
// L'export du Studio contient les enregistrements (en base64) et les corrections
// de phonétique ou de traduction. Ce script :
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

const fichier = process.argv[2];
if (!fichier) {
  console.error("Usage : node tools/importer-audio.mjs <export-du-studio.json>");
  process.exit(2);
}

let paquet;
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
