// ============================================================================
// nuage.js — déposer les sons du Studio sur le site, pour tout le monde.
//
// Le site est statique : un téléphone ne peut pas écrire dans le dépôt. Un
// petit service (serveur/collecteur.mjs) écoute sous /api/ et écrit les sons
// dans un dossier que Nginx sert sous /sons/. C'est tout le « nuage » : pas de
// compte, pas de base de données, une clé d'envoi tapée une fois dans le Studio.
//
// La clé reste dans le téléphone (localStorage). Elle n'autorise qu'une chose :
// déposer ou retirer un son sur ce site. Tant qu'elle n'est pas renseignée,
// l'application fonctionne exactement comme avant, sons gardés en local.
// ============================================================================
import * as S from "./store.js";

const racine = () => String(S.settings().apiBase || "").replace(/\/+$/, "");
export const cle = () => String(S.settings().cleStudio || "").trim();
export const configure = () => cle().length >= 16;

/** Un appel à l'API. Ne lève jamais : renvoie toujours { ok, ... }. */
async function appel(chemin, { methode = "GET", corps = null, delai = 25000 } = {}) {
  if (!configure()) return { ok: false, erreur: "clé d'envoi non renseignée", aConfigurer: true };
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), delai);
  try {
    const r = await fetch(racine() + chemin, {
      method: methode,
      headers: {
        "X-Cle-Studio": cle(),
        ...(corps ? { "Content-Type": "application/json" } : {})
      },
      body: corps ? JSON.stringify(corps) : undefined,
      cache: "no-store",
      signal: stop.signal
    });
    let data = {};
    try { data = await r.json(); } catch { /* réponse non JSON */ }
    if (r.status === 401) return { ok: false, erreur: "clé refusée par le site", cleRefusee: true };
    if (!r.ok) return { ok: false, erreur: data.erreur || `le site a répondu ${r.status}`, statut: r.status };
    return { ok: true, ...data };
  } catch (e) {
    return { ok: false, erreur: e.name === "AbortError" ? "envoi trop long" : "site injoignable", reseau: true };
  } finally {
    clearTimeout(t);
  }
}

export const enBase64 = blob => new Promise(res => {
  const r = new FileReader();
  r.onloadend = () => res(String(r.result).split(",")[1] || "");
  r.onerror = () => res("");
  r.readAsDataURL(blob);
});

/** Dépose un son sur le site. */
export async function envoyerSon(id, blob, { duree = 0, par = "" } = {}) {
  const data = await enBase64(blob);
  if (!data) return { ok: false, erreur: "son illisible" };
  return appel("/api/son", {
    methode: "POST",
    corps: { id, type: blob.type || "audio/mp4", duree: Math.round(duree * 100) / 100, par, data }
  });
}

/** Retire un son du site. */
export const retirerSon = id => appel(`/api/son/${encodeURIComponent(id)}`, { methode: "DELETE", delai: 12000 });

/** Inventaire de ce que le site héberge déjà. */
export const etatDuSite = () => appel("/api/etat", { delai: 12000 });

/** Le service répond-il ? (sans clé : sert à distinguer « pas installé »
 *  de « clé fausse », pour afficher le bon message dans le Studio.) */
export async function servicePresent() {
  try {
    const r = await fetch(racine() + "/api/sante", { cache: "no-store" });
    return r.ok;
  } catch { return false; }
}
