// ============================================================================
// db.js — stockage des enregistrements de voix dans le navigateur (IndexedDB).
//
// localStorage ne sait garder que du texte et plafonne à quelques Mo : il ne
// convient pas à des fichiers audio. IndexedDB garde les blobs tels quels et
// tient largement les 255 expressions du cours.
// ============================================================================
const NOM = "wazzzhay-audio";
const MAGASIN = "sons";
let dbPromise = null;

function ouvrir() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("IndexedDB indisponible"));
    const req = indexedDB.open(NOM, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MAGASIN)) db.createObjectStore(MAGASIN, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(mode, fn) {
  return ouvrir().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(MAGASIN, mode);
    const r = fn(t.objectStore(MAGASIN));
    t.oncomplete = () => resolve(r && "result" in r ? r.result : r);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

/** Enregistre un son. `blob` vient de MediaRecorder. */
export async function mettreSon(id, blob, { duree = 0, par = "" } = {}) {
  await tx("readwrite", s => s.put({ id, blob, type: blob.type, duree, par, le: Date.now() }));
  await majCache();   // l'écran se redessine juste après : l'index doit déjà être à jour
}

export async function lireSon(id) {
  try { return await tx("readonly", s => s.get(id)); } catch { return null; }
}

export async function supprimerSon(id) {
  await tx("readwrite", s => s.delete(id));
  await majCache();   // sinon la ligne resterait « enregistrée » jusqu'au rechargement
}

export async function tousLesSons() {
  try { return (await tx("readonly", s => s.getAll())) || []; } catch { return []; }
}

export async function identifiants() {
  try { return (await tx("readonly", s => s.getAllKeys())) || []; } catch { return []; }
}

// Un index en mémoire, pour que l'affichage d'une leçon n'interroge pas la base
// à chaque exercice.
let cacheIds = new Set();
let pret = false;
async function majCache() { cacheIds = new Set(await identifiants()); pret = true; }
export async function initDb() { await majCache(); return cacheIds.size; }
export const aUnSon = id => cacheIds.has(id);
export const cachePret = () => pret;
export const nombreDeSons = () => cacheIds.size;
export const tousLesIds = () => [...cacheIds];   // pour compter ce qui reste à envoyer
