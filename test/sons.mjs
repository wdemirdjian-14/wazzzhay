// =============================================================================
// Vérifie la chaîne « enregistrer → publier » :
//
//   1. le journal local  — savoir ce qui n'est pas encore parti sur le site ;
//   2. le collecteur     — lancé pour de vrai dans un dossier temporaire, puis
//                          interrogé comme le ferait un téléphone.
//
// Le collecteur est la seule pièce de wazzzhay qui écrit sur le serveur, et ce
// serveur héberge d'autres sites : ses refus comptent autant que ses succès.
// =============================================================================
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

let echecs = 0;
const verifier = (quoi, attendu, obtenu) => {
  const bon = JSON.stringify(attendu) === JSON.stringify(obtenu);
  if (!bon) echecs++;
  console.log(`  ${bon ? "✔" : "✘"} ${quoi}${bon ? "" : ` — attendu ${JSON.stringify(attendu)}, obtenu ${JSON.stringify(obtenu)}`}`);
};

// --- 1. le journal local -------------------------------------------------------
console.log("\nJournal des sons (ce qui reste à envoyer)");
const mem = new Map();
globalThis.localStorage = {
  getItem: k => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
  removeItem: k => mem.delete(k)
};
globalThis.window = { addEventListener() {} };
const S = await import("../js/store.js");

verifier("un son inconnu du journal est à envoyer", ["parev"], S.sonsEnAttente(["parev"]));
S.noterSon("parev", 1000);
verifier("un son enregistré attend son envoi", ["parev"], S.sonsEnAttente(["parev"]));
S.noterEnvoi("parev", 2000);
verifier("une fois publié, il n'attend plus", [], S.sonsEnAttente(["parev"]));
S.noterSon("parev", 3000);
verifier("réenregistré, il repart", ["parev"], S.sonsEnAttente(["parev"]));
S.noterEnvoi("parev", 4000);
S.noterSon("hats", 1000);
verifier("seuls les sons concernés sont listés", ["hats"], S.sonsEnAttente(["parev", "hats"]));
S.oublierSon("hats");
verifier("un son supprimé quitte le journal", undefined, S.journalSons().hats);

// --- 2. le collecteur ------------------------------------------------------------
console.log("\nCollecteur (service réel, dossier temporaire)");
const portLibre = () => new Promise(res => {
  const s = createServer();
  s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); });
});

const DOSSIER = await mkdtemp(join(tmpdir(), "wazzzhay-sons-"));
const PORT = await portLibre();
const CLE = "cle-de-test-" + "x".repeat(20);
const base = `http://127.0.0.1:${PORT}`;

const service = spawn(process.execPath, ["serveur/collecteur.mjs"], {
  env: { ...process.env, PORT: String(PORT), DOSSIER, CLE_STUDIO: CLE },
  stdio: ["ignore", "pipe", "pipe"]
});
let journalService = "";
service.stdout.on("data", d => { journalService += d; });
service.stderr.on("data", d => { journalService += d; });

const dormir = ms => new Promise(r => setTimeout(r, ms));
let debout = false;
for (let i = 0; i < 50 && !debout; i++) {
  try { debout = (await fetch(`${base}/api/sante`)).ok; } catch { await dormir(100); }
}

const appel = async (chemin, opts = {}, cle = CLE) => {
  const r = await fetch(base + chemin, {
    ...opts,
    headers: { "X-Cle-Studio": cle, ...(opts.body ? { "Content-Type": "application/json" } : {}) }
  });
  let data = null;
  try { data = await r.json(); } catch { /* sans corps */ }
  return { statut: r.status, data };
};
const poster = (corps, cle = CLE) => appel("/api/son", { method: "POST", body: JSON.stringify(corps) }, cle);
const son = (octets = 4000) => Buffer.alloc(octets, 7).toString("base64");

try {
  verifier("le service démarre et répond", true, debout);

  verifier("/api/sante ne demande pas de clé", 200,
    (await fetch(`${base}/api/sante`)).status);
  verifier("sans clé, tout est refusé", 401, (await appel("/api/etat", {}, "")).statut);
  verifier("une clé fausse est refusée", 401, (await appel("/api/etat", {}, "pas-la-bonne-cle-du-tout")).statut);

  verifier("un son valide est accepté", 200, (await poster({ id: "parev", type: "audio/mp4", data: son(), par: "papa" })).statut);
  verifier("le fichier est écrit", ["parev.m4a"],
    (await readdir(DOSSIER)).filter(f => !f.startsWith(".") && f !== "index.json").sort());
  {
    const idx = JSON.parse(await readFile(join(DOSSIER, "index.json"), "utf8"));
    verifier("l'inventaire l'annonce", "parev.m4a", idx.sons.parev?.f);
    verifier("avec sa taille réelle", 4000, idx.sons.parev?.o);
  }

  verifier("un identifiant inattendu est refusé", 400,
    (await poster({ id: "../../etc/passwd", type: "audio/mp4", data: son() })).statut);
  verifier("un identifiant majuscule est refusé", 400,
    (await poster({ id: "Parev", type: "audio/mp4", data: son() })).statut);
  verifier("un format non audio est refusé", 415,
    (await poster({ id: "hats", type: "image/png", data: son() })).statut);
  verifier("un son vide est refusé", 400,
    (await poster({ id: "hats", type: "audio/mp4", data: Buffer.alloc(10).toString("base64") })).statut);
  verifier("rien d'autre n'a été écrit", ["parev.m4a"],
    (await readdir(DOSSIER)).filter(f => !f.startsWith(".") && f !== "index.json").sort());

  // Réenregistrement dans un autre format : un seul fichier doit subsister,
  // sinon le téléphone entendrait l'ancienne prise.
  verifier("réenregistrer dans un autre format passe", 200,
    (await poster({ id: "parev", type: "audio/webm", data: son(2500) })).statut);
  verifier("et remplace le fichier au lieu de s'ajouter", ["parev.webm"],
    (await readdir(DOSSIER)).filter(f => !f.startsWith(".") && f !== "index.json").sort());

  verifier("un corps trop lourd est refusé", true,
    [413, 400].includes((await poster({ id: "lourd", type: "audio/mp4", data: "A".repeat(900 * 1024) })
      .catch(() => ({ statut: 413 }))).statut));

  {
    const { data } = await appel("/api/etat");
    verifier("l'inventaire se consulte", ["parev"], data.sons);
  }

  verifier("un son se retire", 200, (await appel("/api/son/parev", { method: "DELETE" })).statut);
  verifier("le fichier disparaît", [],
    (await readdir(DOSSIER)).filter(f => !f.startsWith(".") && f !== "index.json"));
  {
    const idx = JSON.parse(await readFile(join(DOSSIER, "index.json"), "utf8"));
    verifier("et l'inventaire aussi", {}, idx.sons);
  }

  verifier("une route inconnue ne fait rien", 404, (await appel("/api/autre")).statut);
} finally {
  service.kill("SIGTERM");
  await rm(DOSSIER, { recursive: true, force: true });
}

if (echecs) { console.error(`\n${echecs} vérification(s) en échec.\n${journalService}`); process.exit(1); }
console.log("\nTout est bon.\n");
