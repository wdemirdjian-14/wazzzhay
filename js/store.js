// ============================================================================
// store.js — profil, progression, répétition espacée et historique.
// Tout est gardé dans le navigateur (localStorage) : aucune donnée ne sort du
// téléphone. L'état est aussi recopié dans le Cache pour que le service worker
// puisse savoir si la leçon du jour est faite (rappels).
// ============================================================================
import { ALL_ITEMS, LESSONS, ITEM_BY_ID } from "../data/content.js";

const KEY = "wazzzhay.v1";
const BOXES = [0, 1, 3, 7, 16, 35, 70]; // intervalle en jours selon la boîte (Leitner)
export const GOAL_DEFAULT = 30;         // objectif quotidien, en points

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4);
  return z.toISOString().slice(0, 10);
};
const addDays = (iso, n) => {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return today(d);
};
const daysBetween = (a, b) =>
  Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);

function blank() {
  return {
    name: "", createdAt: Date.now(), xp: 0, streak: 0, bestStreak: 0, lastDay: "",
    days: {}, items: {}, lessons: {}, history: [], games: {}, corrections: {}, sons: {},
    settings: { goal: GOAL_DEFAULT, reminderOn: false, reminderHour: 19, audio: true, script: true,
               voiceMode: "auto", studio: false, enregistrePar: "", cleStudio: "", apiBase: "" },
    notifiedOn: ""
  };
}

let S = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = JSON.parse(raw);
    return { ...blank(), ...parsed, settings: { ...blank().settings, ...(parsed.settings || {}) } };
  } catch { return blank(); }
}

let saveTimer = null;
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* quota / mode privé */ }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(mirrorToCache, 300);
}

// Le service worker lit cet enregistrement pour ne pas rappeler une leçon déjà faite.
async function mirrorToCache() {
  try {
    if (!("caches" in window)) return;
    const c = await caches.open("wazzzhay-state");
    await c.put("/__etat", new Response(JSON.stringify({
      name: S.name, lastDay: S.lastDay, streak: S.streak,
      reminderOn: S.settings.reminderOn, reminderHour: S.settings.reminderHour,
      doneToday: S.lastDay === today(), due: dueItems().length
    }), { headers: { "Content-Type": "application/json" } }));
  } catch { /* sans gravité */ }
}

export const state = () => S;
export const settings = () => S.settings;
export const hasProfile = () => !!S.name;

export function setName(n) { S.name = String(n).trim().slice(0, 24); save(); }
export function setSetting(k, v) { S.settings[k] = v; save(); }

export function reset() { S = blank(); save(); }

// --- journal des sons du Studio ----------------------------------------------
// Les sons eux-mêmes vivent dans IndexedDB (db.js) ; ici on ne garde que deux
// dates par son, minuscules, pour savoir ce qui n'est pas encore sur le site.
// Lire la date depuis IndexedDB obligerait à charger tous les blobs en mémoire
// (255 × 200 ko) juste pour afficher un compteur : d'où ce journal à part.
export const journalSons = () => S.sons || {};

/** Un son vient d'être enregistré (ou réenregistré) sur cet appareil. */
export function noterSon(id, le = Date.now()) {
  S.sons = S.sons || {};
  const avant = S.sons[id] || {};
  // On garde la date du dernier envoi : plus ancienne que « le », elle suffit à
  // dire qu'un son réenregistré doit repartir.
  S.sons[id] = { le, envoye: avant.envoye || 0 };
  save();
}

/** Le site a accusé réception du son. */
export function noterEnvoi(id, quand = Date.now()) {
  S.sons = S.sons || {};
  S.sons[id] = { ...(S.sons[id] || { le: quand }), envoye: quand };
  save();
}

export function oublierSon(id) {
  if (S.sons && S.sons[id]) { delete S.sons[id]; save(); }
}

/** Parmi les sons présents sur cet appareil, ceux que le site n'a pas (encore).
 *  Un son sans entrée au journal est considéré en attente : il a été enregistré
 *  avant cette version, ou le journal a été perdu — dans le doute on le renvoie,
 *  le collecteur se contente de le réécrire. Fonction pure, donc testable. */
export function sonsEnAttente(ids, journal = S.sons || {}) {
  return [...ids].filter(id => {
    const j = journal[id];
    if (!j) return true;
    return !j.envoye || j.envoye < (j.le || 0);
  });
}

// --- corrections du Studio ---------------------------------------------------
// Un natif peut rectifier la phonétique ou la traduction d'une expression sans
// toucher au code. On garde la correction à part du contenu livré : l'export du
// Studio la transmet, et elle est appliquée au démarrage par-dessus content.js.
export const correction = id => (S.corrections || {})[id] || null;
export const corrections = () => S.corrections || {};

export function setCorrection(id, patch) {
  S.corrections = S.corrections || {};
  if (!patch) { delete S.corrections[id]; }
  else {
    const it = ITEM_BY_ID[id];
    const c = {};
    if (patch.ph && it && patch.ph !== it.ph) c.ph = patch.ph;
    if (patch.fr && it && patch.fr !== it.fr) c.fr = patch.fr;
    if (patch.note) c.note = patch.note;
    if (Object.keys(c).length) S.corrections[id] = c; else delete S.corrections[id];
  }
  save();
  appliquerCorrections();
}

/** Recopie les corrections sur les items : tout l'app les voit aussitôt.
 *  On remet d'abord chaque item corrigé dans sa forme d'origine : sans ça, une
 *  correction annulée resterait affichée jusqu'au rechargement de la page. */
export function appliquerCorrections() {
  for (const it of ALL_ITEMS) {
    if (it.__ph === undefined) continue;
    it.ph = it.__ph;
    it.fr = it.__fr;
  }
  for (const [id, c] of Object.entries(S.corrections || {})) {
    const it = ITEM_BY_ID[id];
    if (!it) continue;
    if (it.__ph === undefined) { it.__ph = it.ph; it.__fr = it.fr; }  // formes d'origine
    if (c.ph) it.ph = c.ph;
    if (c.fr) it.fr = c.fr;
  }
}

export function exportJson() {
  return JSON.stringify({ app: "wazzzhay", version: 1, exportedAt: new Date().toISOString(), data: S }, null, 2);
}
export function importJson(text) {
  const o = JSON.parse(text);
  const d = o && o.data ? o.data : o;
  if (!d || typeof d !== "object" || !("items" in d)) throw new Error("fichier non reconnu");
  S = { ...blank(), ...d, settings: { ...blank().settings, ...(d.settings || {}) } };
  save();
}

// --- répétition espacée ------------------------------------------------------
export function itemState(id) {
  return S.items[id] || { box: -1, due: "", seen: 0, ok: 0, ko: 0, last: "" };
}
export function isKnown(id) { return itemState(id).box >= 2; }

export function grade(id, correct) {
  const st = itemState(id);
  st.seen++;
  if (correct) { st.ok++; st.box = Math.min(st.box + 1, BOXES.length - 1); }
  else { st.ko++; st.box = Math.max(0, st.box <= 1 ? 0 : st.box - 2); }
  st.last = today();
  st.due = addDays(today(), BOXES[Math.max(0, st.box)]);
  S.items[id] = st;
  save();
  return st;
}

/** Items à revoir aujourd'hui, les plus en retard d'abord. */
export function dueItems() {
  const t = today();
  return ALL_ITEMS
    .filter(it => { const st = S.items[it.id]; return st && st.due && st.due <= t; })
    .sort((a, b) => (S.items[a.id].due < S.items[b.id].due ? -1 : 1));
}

export function knownCount() {
  return ALL_ITEMS.reduce((n, it) => n + (isKnown(it.id) ? 1 : 0), 0);
}
export function seenCount() {
  return ALL_ITEMS.reduce((n, it) => n + (S.items[it.id] ? 1 : 0), 0);
}

// --- leçons ------------------------------------------------------------------
export function lessonState(id) { return S.lessons[id] || { done: 0, best: 0, last: "" }; }
export function lessonDone(id) { return lessonState(id).done > 0; }

/** Progression d'une unité, en pourcentage de leçons terminées. */
export function unitProgress(unit) {
  const ids = unit.lessons.map(l => l.id);
  const done = ids.filter(lessonDone).length;
  return { done, total: ids.length, pct: Math.round((done / ids.length) * 100) };
}

/** Première leçon non terminée : c'est elle que propose « la leçon du jour ». */
export function nextLesson() {
  return LESSONS.find(l => !lessonDone(l.id)) || LESSONS[Math.floor(Math.random() * LESSONS.length)];
}

// --- fin de session ----------------------------------------------------------
export function finishSession({ kind, label, lessonId, correct, total, secs, emoji }) {
  const t = today();
  const xp = correct * 10 + (total > 0 && correct === total ? 20 : 0);

  if (S.lastDay !== t) {
    if (S.lastDay && daysBetween(S.lastDay, t) === 1) S.streak++;
    else S.streak = 1;
    S.lastDay = t;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
  }
  S.xp += xp;

  const day = S.days[t] || { xp: 0, correct: 0, total: 0, sessions: 0 };
  day.xp += xp; day.correct += correct; day.total += total; day.sessions++;
  S.days[t] = day;

  if (lessonId) {
    const ls = lessonState(lessonId);
    ls.done++; ls.last = t;
    ls.best = Math.max(ls.best, total ? Math.round((correct / total) * 100) : 0);
    S.lessons[lessonId] = ls;
  }

  S.history.unshift({ ts: Date.now(), kind, label, correct, total, xp, secs, emoji });
  S.history = S.history.slice(0, 300);
  save();
  return { xp, streak: S.streak };
}

export function gameScore(game, score) {
  const g = S.games[game] || { best: 0, plays: 0 };
  g.plays++; g.best = Math.max(g.best, score);
  S.games[game] = g;
  save();
  return g;
}

// --- chiffres de l'accueil ---------------------------------------------------
export function todayStats() {
  const d = S.days[today()] || { xp: 0, correct: 0, total: 0, sessions: 0 };
  const goal = S.settings.goal || GOAL_DEFAULT;
  return { ...d, goal, pct: Math.min(100, Math.round((d.xp / goal) * 100)), reached: d.xp >= goal };
}
export function accuracy() {
  let ok = 0, n = 0;
  for (const d of Object.values(S.days)) { ok += d.correct; n += d.total; }
  return n ? Math.round((ok / n) * 100) : 0;
}
/** 14 x 7 cases : les 98 derniers jours, pour la petite grille de l'historique. */
export function heatmap() {
  const out = [];
  for (let i = 97; i >= 0; i--) {
    const iso = addDays(today(), -i);
    const xp = (S.days[iso] || {}).xp || 0;
    out.push({ iso, xp, level: xp === 0 ? 0 : xp < 30 ? 1 : xp < 80 ? 2 : 3 });
  }
  return out;
}
export const doneToday = () => S.lastDay === today();
export function markNotified() { S.notifiedOn = today(); save(); }
export const notifiedToday = () => S.notifiedOn === today();

mirrorToCache();
