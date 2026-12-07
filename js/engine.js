// ============================================================================
// engine.js — fabrique les exercices et corrige les réponses.
// Le type d'exercice dépend de la « boîte » de l'item : on reconnaît d'abord,
// on produit ensuite. C'est ce qui fait monter en compétence.
// ============================================================================
import { ALL_ITEMS, ITEM_BY_ID } from "../data/content.js";
import { itemState } from "./store.js";

export const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sample = (a, n) => shuffle(a).slice(0, n);

// --- normalisation des réponses écrites -------------------------------------
const STOP = /^(le|la|les|l|un|une|des|du|de|d|j|je|c|ce|ca|cest)$/;
export function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")   // accents
    .replace(/[''`]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/).filter(Boolean)
    .reduce((acc, w, _, all) => {
      // on enlève les articles… sauf s'il ne resterait plus rien (« un », « la »)
      const keep = all.filter(x => !STOP.test(x));
      return keep.length ? keep : all;
    }, [])
    .join(" ").trim();
}
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m || !n) return m || n;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
/** "ok" | "close" | "no" — « close » déclenche un « presque ! » indulgent. */
export function checkText(input, accepted) {
  const g = norm(input);
  if (!g) return "no";
  let best = 99;
  for (const a of accepted) {
    const t = norm(a);
    if (!t) continue;
    if (g === t) return "ok";
    best = Math.min(best, lev(g, t));
  }
  const tol = g.length <= 5 ? 1 : g.length <= 12 ? 2 : 3;
  return best <= tol ? "close" : "no";
}

// --- distracteurs ------------------------------------------------------------
function distractors(item, pool, n = 3) {
  const same = pool.filter(x => x.id !== item.id && x.fr !== item.fr);
  const near = same.filter(x => !!x.letter === !!item.letter);
  let picks = sample(near.length >= n ? near : same, n);
  if (picks.length < n) {
    const extra = ALL_ITEMS.filter(x =>
      x.id !== item.id && !!x.letter === !!item.letter && !picks.some(p => p.id === x.id) && x.fr !== item.fr);
    picks = picks.concat(sample(extra, n - picks.length));
  }
  return picks;
}

const wordsOf = ph => String(ph).replace(/[,.;!?։]/g, "").split(/\s+/).filter(Boolean);

// --- un exercice --------------------------------------------------------------
function build(type, item, pool, name) {
  const sol = { hy: item.hy, ph: item.ph, fr: item.fr, lit: item.lit, tip: item.tip };
  const d = distractors(item, pool);

  switch (type) {
    case "choice-fr":
      return {
        type, item, solution: sol,
        kind: item.letter ? "Quel son fait cette lettre ?" : "Que veut dire…",
        prompt: { big: item.hy, ph: item.ph, speak: !item.letter, lit: item.lit },
        options: shuffle([{ text: item.fr, correct: true }, ...d.map(x => ({ text: x.fr }))])
      };

    case "choice-hy":
      return {
        type, item, solution: sol,
        kind: item.letter ? "Quelle lettre fait ce son ?" : "Comment on dit…",
        prompt: { big: item.fr, isFr: true },
        options: shuffle([
          { text: item.hy, sub: item.ph, hy: true, correct: true },
          ...d.map(x => ({ text: x.hy, sub: x.ph, hy: true }))
        ])
      };

    case "listen":
      return {
        type, item, solution: sol,
        kind: "Écoute et choisis la traduction",
        prompt: { big: item.hy, ph: item.ph, speak: true, hidden: true, autoplay: true },
        options: shuffle([{ text: item.fr, correct: true }, ...d.map(x => ({ text: x.fr }))])
      };

    case "type-fr":
      return {
        type, item, solution: sol,
        kind: "Écris en français ce que ça veut dire",
        prompt: { big: item.hy, ph: item.ph, speak: true, lit: item.lit },
        accept: [item.fr, ...(item.alt || [])],
        placeholder: "En français…"
      };

    case "type-hy":
      return {
        type, item, solution: sol,
        kind: "Écris-le en arménien (phonétique)",
        prompt: { big: item.fr, isFr: true },
        accept: [item.ph, item.ph.replace(/'/g, ""), item.ph.replace(/ë/g, "e"),
                 item.ph.replace(/'/g, "").replace(/ë/g, "e")],
        placeholder: "Phonétique…",
        hintLen: wordsOf(item.ph).length
      };

    case "order": {
      const w = wordsOf(item.ph);
      return {
        type, item, solution: sol,
        kind: "Remets la phrase dans l'ordre",
        prompt: { big: item.fr, isFr: true },
        words: shuffle(w.map((t, i) => ({ t, i }))),
        target: w
      };
    }
  }
  return build("choice-fr", item, pool, name);
}

/** Choisit le type d'exercice selon la maîtrise de l'item. */
function typeFor(item, hard) {
  const box = itemState(item.id).box;
  const multi = wordsOf(item.ph).length >= 3;
  if (item.letter) return box < 1 ? "choice-fr" : box < 3 ? "choice-hy" : Math.random() < .5 ? "choice-fr" : "choice-hy";
  if (box < 0) return "choice-fr";
  if (box === 0) return Math.random() < .6 ? "choice-fr" : "listen";
  if (box === 1) return Math.random() < .5 ? "choice-hy" : "listen";
  if (box === 2) return multi && Math.random() < .5 ? "order" : "type-fr";
  // bien su : on produit
  const pool = multi ? ["type-fr", "order", "type-hy", "listen"] : ["type-fr", "type-hy", "choice-hy"];
  return hard ? pool[(Math.random() * pool.length) | 0] : pool[(Math.random() * (pool.length - 1)) | 0];
}

/**
 * Fabrique une série d'exercices.
 * @param {Array} items  items à travailler
 * @param {number} count nombre d'exercices
 */
export function makeSession(items, count = 10, { hard = false } = {}) {
  if (!items.length) return [];
  const pool = items.length >= 4 ? items : ALL_ITEMS;
  const order = [];
  // chaque item au moins une fois, puis on complète en priorisant les plus fragiles
  const base = shuffle(items);
  while (order.length < count) {
    for (const it of base) { if (order.length >= count) break; order.push(it); }
    if (base.length === 0) break;
  }
  const weakFirst = order.sort((a, b) => itemState(a.id).box - itemState(b.id).box);
  // on évite deux fois le même item à la suite
  const spread = [];
  const buckets = new Map();
  for (const it of weakFirst) { if (!buckets.has(it.id)) buckets.set(it.id, []); buckets.get(it.id).push(it); }
  let left = order.length;
  while (left > 0) {
    for (const [, arr] of buckets) { if (arr.length) { spread.push(arr.pop()); left--; if (left <= 0) break; } }
  }
  return spread.map(it => build(typeFor(it, hard), it, pool));
}

/** Série de « reconnaissance rapide » pour le jeu Chrono. */
export function makeBlitz(items, count = 40) {
  const pool = items.length >= 4 ? items : ALL_ITEMS;
  return shuffle(pool).slice(0, count).map(it =>
    build(Math.random() < .55 ? "choice-fr" : "choice-hy", it, pool));
}

/** Paires à relier : [{id, hy, ph, fr}] */
export function makePairs(items, n = 6) {
  const pool = (items.length >= n ? items : ALL_ITEMS).filter(x => !x.letter);
  return sample(pool, n);
}

export const itemById = id => ITEM_BY_ID[id];
