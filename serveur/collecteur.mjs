// ============================================================================
// collecteur.mjs — reçoit les sons enregistrés au Studio et les publie.
//
// Pourquoi ce service : le site est 100 % statique, donc un téléphone ne peut
// rien y écrire. Ce petit serveur est la seule pièce qui écrit, et il n'écrit
// qu'une chose : des fichiers audio dans un dossier que Nginx sert tel quel.
//
//   POST   /api/son        {id, type, data(base64), duree, par}  -> publie
//   DELETE /api/son/<id>                                         -> retire
//   GET    /api/etat                                             -> inventaire
//
// Aucune dépendance : Node 20 suffit. Écoute sur 127.0.0.1 uniquement ; c'est
// Nginx qui l'expose, sous /api/, sur le seul domaine de l'app.
//
// Port 3103 : 3100, 3101 et 3102 sont pris par d'autres sites de la machine.
//
// Le dossier de publication vit EN DEHORS de releases/ : une mise en ligne
// bascule un lien symbolique et ne doit pas emporter les sons avec elle.
// ============================================================================
import { createServer } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import { readdir, writeFile, rename, unlink, mkdir, stat } from "node:fs/promises";
import { join, extname } from "node:path";

const PORT    = Number(process.env.PORT || 3103);
const DOSSIER = process.env.DOSSIER || "/var/www/wazzzhay-deploy/partage/sons";
const CLE     = process.env.CLE_STUDIO || "";

// --- garde-fous --------------------------------------------------------------
// Le serveur héberge d'autres sites : ce service ne doit jamais devenir un
// hébergeur de fichiers quelconques ni remplir le disque.
const ID_OK        = /^[a-z0-9][a-z0-9_-]{0,48}$/;   // les identifiants de content.js
const CORPS_MAX    = 600 * 1024;                     // 8 s d'audio tiennent très large
const FICHIERS_MAX = 600;                            // 255 expressions aujourd'hui
const OCTETS_MAX   = 80 * 1024 * 1024;
const TYPES = {
  "audio/mp4": ".m4a", "audio/mpeg": ".mp3", "audio/aac": ".m4a",
  "audio/webm": ".webm", "audio/ogg": ".ogg", "audio/wav": ".wav"
};
const EXTENSIONS = new Set(Object.values(TYPES));

if (!CLE || CLE.length < 24) {
  console.error("CLE_STUDIO absente ou trop courte (24 caractères minimum) — arrêt.");
  process.exit(1);
}
const EMPREINTE_CLE = createHash("sha256").update(CLE).digest();

/** Comparaison à durée constante : sinon la clé se devine caractère par caractère. */
function cleValide(recue) {
  if (typeof recue !== "string" || !recue) return false;
  return timingSafeEqual(createHash("sha256").update(recue).digest(), EMPREINTE_CLE);
}

// Un seau de jetons tout simple : même avec la clé, on ne sature pas la machine.
let jetons = 60, dernierRemplissage = Date.now();
function jetonDisponible() {
  const passe = (Date.now() - dernierRemplissage) / 1000;
  jetons = Math.min(60, jetons + passe);          // 1 par seconde, 60 d'avance
  dernierRemplissage = Date.now();
  if (jetons < 1) return false;
  jetons -= 1;
  return true;
}

// --- inventaire ---------------------------------------------------------------
// index.json est la liste que l'application lit au démarrage. On la réécrit
// après chaque changement, de façon atomique : un téléphone qui la télécharge
// pendant l'écriture obtient l'ancienne version, jamais un fichier tronqué.
async function inventaire() {
  const out = {};
  let total = 0;
  for (const f of await readdir(DOSSIER).catch(() => [])) {
    if (!EXTENSIONS.has(extname(f))) continue;
    const id = f.slice(0, -extname(f).length);
    if (!ID_OK.test(id)) continue;
    const s = await stat(join(DOSSIER, f)).catch(() => null);
    if (!s) continue;
    out[id] = { f, o: s.size, le: Math.round(s.mtimeMs) };
    total += s.size;
  }
  return { sons: out, total };
}

let ecritureEnCours = Promise.resolve();
function enFile(tache) {           // une écriture à la fois : index.json reste cohérent
  const suite = ecritureEnCours.then(tache, tache);
  ecritureEnCours = suite.catch(() => {});
  return suite;
}

async function ecrireIndex() {
  const { sons } = await inventaire();
  const corps = JSON.stringify({ maj: new Date().toISOString(), sons });
  const tmp = join(DOSSIER, ".index.tmp");
  await writeFile(tmp, corps, "utf8");
  await rename(tmp, join(DOSSIER, "index.json"));
  return Object.keys(sons).length;
}

// --- HTTP -----------------------------------------------------------------------
const json = (res, code, obj) => {
  const corps = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(corps),
    "Cache-Control": "no-store"
  });
  res.end(corps);
};

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    let taille = 0;
    const morceaux = [];
    req.on("data", c => {
      taille += c.length;
      if (taille > CORPS_MAX) { reject(new Error("trop volumineux")); req.destroy(); return; }
      morceaux.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(morceaux).toString("utf8")));
    req.on("error", reject);
  });
}

const serveur = createServer(async (req, res) => {
  try {
    const chemin = (req.url || "").split("?")[0].replace(/\/+$/, "") || "/";

    if (chemin === "/api/sante") return json(res, 200, { ok: true });

    if (!cleValide(req.headers["x-cle-studio"])) return json(res, 401, { erreur: "clé refusée" });
    if (!jetonDisponible()) return json(res, 429, { erreur: "trop de requêtes, réessaie dans un instant" });

    // --- inventaire
    if (req.method === "GET" && chemin === "/api/etat") {
      const { sons, total } = await inventaire();
      return json(res, 200, { sons: Object.keys(sons), nombre: Object.keys(sons).length, octets: total });
    }

    // --- publication d'un son
    if (req.method === "POST" && chemin === "/api/son") {
      let p;
      try { p = JSON.parse(await lireCorps(req)); }
      catch (e) { return json(res, 413, { erreur: e.message === "trop volumineux" ? "son trop lourd" : "JSON illisible" }); }

      const id = String(p.id || "");
      if (!ID_OK.test(id)) return json(res, 400, { erreur: "identifiant refusé" });
      const ext = TYPES[String(p.type || "").split(";")[0].trim()];
      if (!ext) return json(res, 415, { erreur: "format audio non accepté" });

      let bin;
      try { bin = Buffer.from(String(p.data || ""), "base64"); }
      catch { return json(res, 400, { erreur: "données illisibles" }); }
      if (bin.length < 500) return json(res, 400, { erreur: "son trop court" });
      if (bin.length > CORPS_MAX) return json(res, 413, { erreur: "son trop lourd" });

      const nombre = await enFile(async () => {
        const { sons, total } = await inventaire();
        const ancien = sons[id];
        if (!ancien && Object.keys(sons).length >= FICHIERS_MAX) throw Object.assign(new Error("dossier plein"), { code: 507 });
        if (total - (ancien?.o || 0) + bin.length > OCTETS_MAX) throw Object.assign(new Error("quota atteint"), { code: 507 });

        // Écriture atomique, puis nettoyage d'une éventuelle autre extension
        // pour le même mot : sans ça, un .webm et un .m4a coexisteraient.
        const tmp = join(DOSSIER, `.${id}.tmp`);
        await writeFile(tmp, bin);
        await rename(tmp, join(DOSSIER, id + ext));
        if (ancien && ancien.f !== id + ext) await unlink(join(DOSSIER, ancien.f)).catch(() => {});
        return ecrireIndex();
      });

      console.log(`son publié : ${id}${ext} (${bin.length} o, par « ${String(p.par || "").slice(0, 30)} »)`);
      return json(res, 200, { ok: true, id, fichier: id + ext, octets: bin.length, nombre });
    }

    // --- retrait d'un son
    if (req.method === "DELETE" && chemin.startsWith("/api/son/")) {
      const id = decodeURIComponent(chemin.slice("/api/son/".length));
      if (!ID_OK.test(id)) return json(res, 400, { erreur: "identifiant refusé" });
      const nombre = await enFile(async () => {
        const { sons } = await inventaire();
        if (sons[id]) await unlink(join(DOSSIER, sons[id].f)).catch(() => {});
        return ecrireIndex();
      });
      console.log(`son retiré : ${id}`);
      return json(res, 200, { ok: true, id, nombre });
    }

    return json(res, 404, { erreur: "route inconnue" });
  } catch (e) {
    const code = e.code === 507 ? 507 : 500;
    console.error("erreur :", e.message);
    return json(res, code, { erreur: e.message });
  }
});

await mkdir(DOSSIER, { recursive: true });
await ecrireIndex();
serveur.listen(PORT, "127.0.0.1", () =>
  console.log(`collecteur wazzzhay : 127.0.0.1:${PORT} -> ${DOSSIER}`));

for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => serveur.close(() => process.exit(0)));
