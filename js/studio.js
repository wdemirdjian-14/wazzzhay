// ============================================================================
// studio.js — l'atelier : enregistrer de vraies voix et corriger le contenu.
//
// Pensé pour avancer « au fil de l'eau » : on enregistre trois mots quand on a
// cinq minutes, ou vingt d'un coup quand un parent est là.
//
// Un son enregistré est aussitôt utilisé dans les leçons sur cet appareil, puis
// envoyé au site (nuage.js) pour devenir la voix de tout le monde. Si l'envoi
// échoue — hors ligne, clé absente — le son reste en attente et le bandeau du
// haut le dit ; rien ne se perd, on renvoie plus tard. L'export reste là en
// secours, pour le jour où l'on veut tout confier à Claude d'un coup.
// ============================================================================
import { UNITS, LESSONS, ALL_ITEMS } from "../data/content.js";
import * as S from "./store.js";
import * as DB from "./db.js";
import * as Nuage from "./nuage.js";
import { jouerEnregistrement, parlerSynthese, stopAudio, stopSpeaking,
         aEnregistrement, estPublie, nombreLivres, nombrePublies,
         chargerEnregistrements } from "./audio.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let filtre = "tout";       // tout · afaire · faits · corriges
let recherche = "";
let flux = null;           // le micro, gardé ouvert tant qu'on est dans le Studio
let enregistreur = null;
let enCours = null;        // id en cours d'enregistrement
let minuteur = null;
let rendre = () => {};     // fourni par app.js
let curseurRecherche = false;   // le redessin ne doit pas voler le focus du champ
let envoiEnCours = null;        // { fait, total } pendant un envoi groupé
let messageNuage = "";          // résultat du dernier envoi, affiché dans le bandeau
let montrerCle = false;         // le champ « clé d'envoi » est replié une fois renseigné

export function setRenderer(fn) { rendre = fn; }

/** Libère le micro en quittant l'écran. */
export function fermerStudio() {
  try { enregistreur?.state === "recording" && enregistreur.stop(); } catch { /* ignore */ }
  try { flux?.getTracks().forEach(t => t.stop()); } catch { /* ignore */ }
  flux = null; enregistreur = null; enCours = null;
  messageNuage = "";        // « 3 sons publiés ✔ » ne doit pas accueillir la visite suivante
  clearInterval(minuteur);
  stopAudio(); stopSpeaking();
}

function typeMime() {
  if (!window.MediaRecorder) return null;
  // Safari (iPhone) produit du mp4, lisible partout : on le préfère.
  for (const t of ["audio/mp4", "audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/webm"]) {
    if (MediaRecorder.isTypeSupported?.(t)) return t;
  }
  return "";
}

async function micro() {
  if (flux) return flux;
  flux = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
  });
  return flux;
}

// --- liste filtrée ------------------------------------------------------------
function items() {
  const q = recherche.trim().toLowerCase();
  return ALL_ITEMS.filter(it => {
    if (it.letter) return false;                       // les lettres ne s'enregistrent pas une par une
    if (filtre === "afaire" && aEnregistrement(it.id)) return false;
    if (filtre === "faits" && !aEnregistrement(it.id)) return false;
    if (filtre === "corriges" && !S.correction(it.id)) return false;
    if (!q) return true;
    return (it.fr + " " + it.ph + " " + it.hy).toLowerCase().includes(q);
  });
}

// --- envoi au site --------------------------------------------------------------
/** Les sons de cet appareil que le site n'a pas encore. */
export const enAttente = () => S.sonsEnAttente(DB.tousLesIds());

/** Envoie un son et note le résultat. Ne lève jamais. */
async function envoyer1(id) {
  const son = await DB.lireSon(id);
  if (!son?.blob) return { ok: false, erreur: "son introuvable sur l'appareil" };
  const r = await Nuage.envoyerSon(id, son.blob, { duree: son.duree, par: son.par });
  if (r.ok) S.noterEnvoi(id);
  return r;
}

/** Envoie tout ce qui attend, un son après l'autre (le collecteur est limité
 *  à quelques requêtes par seconde : inutile de le bousculer). */
async function envoyerTout() {
  if (envoiEnCours) return;
  const liste = enAttente();
  if (!liste.length) return;
  if (!Nuage.configure()) { montrerCle = true; messageNuage = ""; return rendre(); }

  envoiEnCours = { fait: 0, total: liste.length };
  messageNuage = "";
  rendre();

  let reussis = 0, echec = null;
  for (const id of liste) {
    const r = await envoyer1(id);
    if (r.ok) reussis++;
    else { echec = r; if (r.cleRefusee || r.reseau) break; }   // inutile d'insister
    envoiEnCours.fait++;
    if (envoiEnCours.fait % 5 === 0) rendre();
  }
  envoiEnCours = null;

  if (reussis) await chargerEnregistrements();   // le site connaît de nouveaux sons
  const reste = enAttente().length;
  messageNuage = echec
    ? `${reussis} envoyé${reussis > 1 ? "s" : ""}, ${reste} en attente — ${echec.erreur}`
    : `${reussis} son${reussis > 1 ? "s" : ""} publié${reussis > 1 ? "s" : ""} sur le site ✔`;
  if (echec?.cleRefusee) montrerCle = true;
  rendre();
}

function bandeauNuage() {
  const attente = enAttente().length;
  const total = DB.nombreDeSons();
  const pret = Nuage.configure();

  if (envoiEnCours) {
    return `<div class="st-nuage st-nuage-cours">
      <b>Envoi en cours… ${envoiEnCours.fait} / ${envoiEnCours.total}</b>
      <span class="bar" style="margin-top:7px;display:block"><i style="width:${
        Math.round((envoiEnCours.fait / envoiEnCours.total) * 100)}%"></i></span></div>`;
  }

  const msg = messageNuage ? `<div class="st-nuage-msg">${esc(messageNuage)}</div>` : "";

  if (!total) {
    return `<div class="st-nuage">Aucun son sur cet appareil pour l'instant. Enregistre un mot :
      il partira tout seul sur le site.${msg}</div>`;
  }
  if (attente === 0) {
    return `<div class="st-nuage st-nuage-ok"><b>Tout est sur le site ✔</b>
      <div class="st-nuage-msg">${total > 1
        ? `Les ${total} sons de cet appareil sont publiés : tout le monde les entend.`
        : "Le son de cet appareil est publié : tout le monde l'entend."}</div></div>`;
  }
  if (!pret) {
    return `<div class="st-nuage st-nuage-alerte">
      <b>${attente} son${attente > 1 ? "s" : ""} n'${attente > 1 ? "existent" : "existe"} que sur ce téléphone</b>
      <div class="st-nuage-msg">Sans la clé d'envoi, ${attente > 1 ? "ils ne sont" : "il n'est"} ni sur le site,
      ni sauvegardé${attente > 1 ? "s" : ""} : vider le navigateur ${attente > 1 ? "les" : "le"} perdrait.
      Renseigne la clé ci-dessous, ou exporte le fichier pour Claude.</div>${msg}</div>`;
  }
  return `<div class="st-nuage st-nuage-alerte">
    <b>${attente} son${attente > 1 ? "s" : ""} pas encore sur le site</b>
    <div class="st-nuage-msg">Encore sur ce téléphone seulement.</div>
    <button class="btn btn-main btn-sm" id="st-envoyer" style="width:auto;margin-top:8px">⬆︎ Envoyer maintenant</button>
    ${msg}</div>`;
}

function champCle() {
  const pret = Nuage.configure();
  if (pret && !montrerCle) {
    return `<p class="muted" style="font-size:.78rem">Clé d'envoi enregistrée ·
      <a href="#" id="st-chcle">la changer</a></p>`;
  }
  return `<div class="field">
    <label for="st-cle">Clé d'envoi ${pret ? "(remplacer)" : "(donnée par le serveur, une seule fois)"}</label>
    <input id="st-cle" class="answer" type="password" autocomplete="off" autocapitalize="none"
           spellcheck="false" placeholder="colle la clé ici">
    <p class="muted" style="font-size:.74rem;margin-top:4px">Elle reste dans ce téléphone et n'autorise
    qu'une chose : déposer des sons sur wazzzhay.</p>
  </div>`;
}

// --- affichage ----------------------------------------------------------------
export function studioHtml() {
  const liste = items();
  const total = ALL_ITEMS.filter(i => !i.letter).length;
  const faits = ALL_ITEMS.filter(i => !i.letter && aEnregistrement(i.id)).length;
  const corr = Object.keys(S.state().corrections || {}).length;
  const pct = Math.round((faits / total) * 100);
  const parDefaut = S.settings().enregistrePar || "";

  const parUnite = new Map();
  for (const it of liste) {
    const u = UNITS.find(u => u.id === it.unitId);
    if (!parUnite.has(u.id)) parUnite.set(u.id, { u, items: [] });
    parUnite.get(u.id).items.push(it);
  }

  const chip = (k, t) => `<button class="chip ${filtre === k ? "chip-on" : ""}" data-filtre="${k}">${t}</button>`;

  return `<div class="stack">
    <div class="row"><a href="#/moi" class="btn btn-ghost btn-sm">‹ Retour</a></div>
    ${bandeauNuage()}
    <div>
      <h1>Studio 🎙️</h1>
      <p class="muted" style="font-size:.88rem">Enregistre la vraie prononciation. Un mot enregistré remplace
      aussitôt la voix de synthèse dans les leçons, sur cet appareil.</p>
    </div>

    <div class="card stack">
      <div class="row">
        <div style="flex:1">
          <b>${faits} / ${total} enregistrés</b>
          <span class="bar" style="margin-top:7px;display:block"><i style="width:${pct}%"></i></span>
        </div>
        <div class="center"><span class="score">${pct}%</span></div>
      </div>
      ${nombrePublies() || nombreLivres() ? `<p class="muted" style="font-size:.8rem">Dont ${
        [nombrePublies() ? `${nombrePublies()} publié${nombrePublies() > 1 ? "s" : ""} sur le site` : "",
         nombreLivres() ? `${nombreLivres()} livré${nombreLivres() > 1 ? "s" : ""} avec l'application` : ""
        ].filter(Boolean).join(" et ")}.</p>` : ""}
      <div class="field">
        <label for="st-par">Qui enregistre ? (noté avec chaque son)</label>
        <input id="st-par" class="answer" placeholder="Papa, Mamig, moi…" value="${esc(parDefaut)}" maxlength="30">
      </div>
      ${champCle()}
      <div class="grid2">
        <button class="btn btn-ghost btn-sm" id="st-export" style="width:auto">⬆︎ Exporter pour Claude</button>
        <button class="btn btn-ghost btn-sm" id="st-import" style="width:auto">⬇︎ Importer</button>
      </div>
      <input type="file" id="st-fichier" accept="application/json,.json" hidden>
      <p class="muted" style="font-size:.78rem">Les sons partent sur le site tout seuls. L'export, lui, emporte
      aussi tes corrections de texte : donne le fichier à Claude pour qu'il les relise.</p>
    </div>

    <div class="card stack flat">
      <input id="st-q" class="answer" placeholder="Chercher un mot…" value="${esc(recherche)}"
             autocomplete="off" autocapitalize="none" spellcheck="false">
      <div class="chips">
        ${chip("tout", `Tout (${total})`)}
        ${chip("afaire", `À faire (${total - faits})`)}
        ${chip("faits", `Enregistrés (${faits})`)}
        ${chip("corriges", `Corrigés (${corr})`)}
      </div>
    </div>

    ${liste.length === 0 ? `<div class="card center muted">Rien ici avec ce filtre.</div>` : ""}

    ${[...parUnite.values()].map(({ u, items }) => `
      <div class="card stack flat">
        <h3>${u.emoji} ${u.num}. ${esc(u.title)}</h3>
        ${items.map(it => ligne(it)).join("")}
      </div>`).join("")}
  </div>`;
}

function ligne(it) {
  const c = S.correction(it.id) || {};
  const ph = c.ph || it.ph;
  const fr = c.fr || it.fr;
  const a = aEnregistrement(it.id);
  const actif = enCours === it.id;
  return `<div class="st-row" data-id="${esc(it.id)}">
    <div class="row" style="align-items:flex-start">
      <div style="flex:1;min-width:0">
        <div class="hy" style="font-size:1.1rem">${esc(it.hy)}</div>
        <div style="color:var(--accent);font-style:italic;font-size:.85rem">${esc(ph)}${c.ph ? " ✎" : ""}</div>
        <div class="muted" style="font-size:.82rem">${esc(fr)}</div>
        ${c.note ? `<div class="muted" style="font-size:.76rem;margin-top:3px">📝 ${esc(c.note)}</div>` : ""}
      </div>
      <div class="row" style="gap:6px;flex:0 0 auto">
        <button class="st-btn ${actif ? "st-rec" : ""}" data-act="rec" title="Enregistrer">${actif ? "⏹" : "🎙"}</button>
        <button class="st-btn ${a ? "st-ok" : ""}" data-act="play" title="Écouter">▶</button>
        <button class="st-btn" data-act="edit" title="Corriger">✎</button>
        ${DB.aUnSon(it.id) ? `<button class="st-btn" data-act="del" title="Supprimer le son">🗑</button>` : ""}
      </div>
    </div>
    <div class="st-edit" hidden>
      <div class="field"><label>Phonétique</label><input class="answer st-ph" value="${esc(ph)}"></div>
      <div class="field"><label>Français</label><input class="answer st-fr" value="${esc(fr)}"></div>
      <div class="field"><label>Note pour Claude</label><input class="answer st-note" value="${esc(c.note || "")}"
           placeholder="« chez nous on dit plutôt… »"></div>
      <div class="grid2" style="margin-top:8px">
        <button class="btn btn-main btn-sm" data-act="save" style="width:auto">Enregistrer</button>
        <button class="btn btn-ghost btn-sm" data-act="reset" style="width:auto">Remettre d'origine</button>
      </div>
    </div>
  </div>`;
}

// --- interactions --------------------------------------------------------------
export function brancherStudio(racine) {
  const $ = s => racine.querySelector(s);

  if (curseurRecherche) { const q = $("#st-q"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  $("#st-q").oninput = e => { recherche = e.target.value; curseurRecherche = true; redessinerListe(); };
  racine.querySelectorAll("[data-filtre]").forEach(b => {
    b.onclick = () => { filtre = b.dataset.filtre; curseurRecherche = false; rendre(); };
  });
  $("#st-par").onchange = e => S.setSetting("enregistrePar", e.target.value.trim());
  $("#st-export").onclick = () => exporter();
  $("#st-envoyer") && ($("#st-envoyer").onclick = () => envoyerTout());
  $("#st-chcle") && ($("#st-chcle").onclick = ev => { ev.preventDefault(); montrerCle = true; rendre(); });
  if ($("#st-cle")) {
    const valider = e => {
      const v = e.target.value.trim();
      if (!v) return;
      S.setSetting("cleStudio", v);
      montrerCle = false;
      messageNuage = "";
      toast("Clé enregistrée");
      rendre();
      if (enAttente().length) envoyerTout();     // on rattrape le retard aussitôt
    };
    $("#st-cle").onchange = valider;
    $("#st-cle").onkeydown = e => { if (e.key === "Enter") valider(e); };
  }
  $("#st-import").onclick = () => $("#st-fichier").click();
  $("#st-fichier").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = await importer(await f.text()); toast(`${n} élément(s) restaurés`); rendre(); }
    catch (err) { toast("Fichier illisible : " + err.message); }
  };

  racine.querySelectorAll(".st-row").forEach(row => {
    const id = row.dataset.id;
    const it = ALL_ITEMS.find(x => x.id === id);
    row.querySelectorAll("[data-act]").forEach(b => {
      b.onclick = async ev => {
        ev.preventDefault();
        curseurRecherche = false;
        switch (b.dataset.act) {
          case "rec":  return basculerEnregistrement(it);
          case "play": return ecouter(it);
          case "edit": {
            const z = row.querySelector(".st-edit");
            z.hidden = !z.hidden;
            if (!z.hidden) z.querySelector(".st-ph").focus();
            return;
          }
          case "save": {
            S.setCorrection(id, {
              ph: row.querySelector(".st-ph").value.trim(),
              fr: row.querySelector(".st-fr").value.trim(),
              note: row.querySelector(".st-note").value.trim()
            });
            toast("Correction enregistrée");
            return rendre();
          }
          case "reset": S.setCorrection(id, null); toast("Remis d'origine"); return rendre();
          case "del": {
            const surLeSite = estPublie(id);
            if (!confirm(surLeSite
              ? "Supprimer cet enregistrement, ici et sur le site ?"
              : "Supprimer cet enregistrement ?")) return;
            await DB.supprimerSon(id);
            S.oublierSon(id);
            if (surLeSite) {
              const r = await Nuage.retirerSon(id);
              if (r.ok) await chargerEnregistrements();
              toast(r.ok ? "Son supprimé, ici et sur le site" : "Supprimé ici — le site a refusé : " + r.erreur);
            } else toast("Son supprimé");
            return rendre();
          }
        }
      };
    });
  });
}

function redessinerListe() {
  clearTimeout(redessinerListe.t);
  redessinerListe.t = setTimeout(() => rendre(), 350);   // on laisse finir la frappe
}

async function ecouter(it) {
  const c = S.correction(it.id) || {};
  if (aEnregistrement(it.id)) { await jouerEnregistrement(it.id); return; }
  await parlerSynthese({ ...it, ph: c.ph || it.ph }, { mode: S.settings().voiceMode || "auto" });
}

async function basculerEnregistrement(it) {
  if (enCours === it.id) { arreter(); return; }
  if (enCours) arreter();
  if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
    return toast("Ce navigateur ne sait pas enregistrer le micro");
  }
  try {
    const f = await micro();
    const mt = typeMime();
    enregistreur = mt ? new MediaRecorder(f, { mimeType: mt }) : new MediaRecorder(f);
    const morceaux = [];
    const t0 = Date.now();
    enregistreur.ondataavailable = e => e.data.size && morceaux.push(e.data);
    enregistreur.onstop = async () => {
      clearInterval(minuteur);
      const blob = new Blob(morceaux, { type: enregistreur.mimeType || "audio/mp4" });
      enCours = null; enregistreur = null;
      if (blob.size < 900) { toast("Trop court — réessaie"); return rendre(); }
      const duree = (Date.now() - t0) / 1000;
      const par = S.settings().enregistrePar || "";
      await DB.mettreSon(it.id, blob, { duree, par });
      S.noterSon(it.id);
      toast("Enregistré ✔");
      rendre();
      setTimeout(() => jouerEnregistrement(it.id), 250);   // on se réécoute aussitôt

      // Envoi au site en arrière-plan : on n'attend pas pour continuer à
      // enregistrer. En cas d'échec le son reste en attente, le bandeau le dira.
      if (Nuage.configure()) {
        const r = await Nuage.envoyerSon(it.id, blob, { duree, par });
        if (r.ok) { S.noterEnvoi(it.id); await chargerEnregistrements(); }
        else messageNuage = `« ${it.fr} » pas encore sur le site — ${r.erreur}`;
        if (enCours === null) rendre();     // sauf si on est déjà reparti enregistrer
      }
    };
    enregistreur.start();
    enCours = it.id;
    rendre();
    const bouton = () => document.querySelector(`.st-row[data-id="${CSS.escape(it.id)}"] [data-act="rec"]`);
    minuteur = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      const b = bouton(); if (b) b.textContent = `⏹ ${s}s`;
      if (s >= 8) arreter();                                 // sécurité : 8 secondes maximum
    }, 250);
  } catch (e) {
    toast(e.name === "NotAllowedError" ? "Micro refusé — autorise-le dans ton navigateur" : "Micro indisponible");
    enCours = null; rendre();
  }
}

function arreter() {
  clearInterval(minuteur);
  try { enregistreur?.state === "recording" && enregistreur.stop(); } catch { /* ignore */ }
}

// --- export / import ------------------------------------------------------------
const b64 = blob => new Promise(res => {
  const r = new FileReader();
  r.onloadend = () => res(String(r.result).split(",")[1] || "");
  r.readAsDataURL(blob);
});

async function exporter() {
  toast("Préparation du fichier…");
  const sons = await DB.tousLesSons();
  const audio = {};
  for (const s of sons) audio[s.id] = {
    type: s.type || "audio/mp4", duree: Math.round((s.duree || 0) * 100) / 100,
    par: s.par || "", data: await b64(s.blob)
  };
  const paquet = {
    app: "wazzzhay", format: 1, exporte: new Date().toISOString(),
    corrections: S.state().corrections || {},
    audio
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(paquet)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = `wazzzhay-studio-${S.today()}.json`; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
  const nbSons = Object.keys(audio).length, nbCorr = Object.keys(paquet.corrections).length;
  const bout = [nbSons ? `${nbSons} son${nbSons > 1 ? "s" : ""}` : "",
                nbCorr ? `${nbCorr} correction${nbCorr > 1 ? "s" : ""}` : ""].filter(Boolean);
  toast(bout.length ? `Exporté : ${bout.join(" et ")}` : "Rien à exporter pour l'instant");
}

async function importer(texte) {
  const p = JSON.parse(texte);
  if (p.app !== "wazzzhay" || !p.format) throw new Error("ce n'est pas un export du Studio");
  let n = 0;
  for (const [id, c] of Object.entries(p.corrections || {})) { S.setCorrection(id, c); n++; }
  for (const [id, a] of Object.entries(p.audio || {})) {
    const bin = Uint8Array.from(atob(a.data), ch => ch.charCodeAt(0));
    await DB.mettreSon(id, new Blob([bin], { type: a.type || "audio/mp4" }),
                       { duree: a.duree, par: a.par });
    S.noterSon(id);          // restauré ici : le site ne l'a pas forcément
    n++;
  }
  return n;
}

function toast(msg) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
