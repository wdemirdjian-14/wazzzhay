// ============================================================================
// Vérification du contenu et du moteur d'exercices, sans navigateur.
// Lancé en local (node test/verifier.mjs) et par GitHub Actions avant chaque
// mise en ligne : une leçon cassée ne part jamais en production.
// ============================================================================
import { ALL_ITEMS, LESSONS, DIALOGUES, UNITS, ALPHABET } from "../data/content.js";

const memoire = { items: {} };
globalThis.localStorage = {
  getItem: () => JSON.stringify(memoire),
  setItem: (_, v) => Object.assign(memoire, JSON.parse(v))
};
globalThis.window = {};

const S = await import("../js/store.js");
const E = await import("../js/engine.js");

const soucis = [];
const types = new Map();

// 1. Chaque leçon produit une série complète, quel que soit le niveau de maîtrise.
for (const box of [-1, 0, 1, 2, 3, 5]) {
  for (const it of ALL_ITEMS) {
    const st = S.itemState(it.id); st.box = box; S.state().items[it.id] = st;
  }
  for (const l of LESSONS.filter(l => l.kind !== "dialogue")) {
    const serie = E.makeSession(l.items, 10);
    if (serie.length !== 10) soucis.push(`${l.id} (boîte ${box}) : ${serie.length} exercices au lieu de 10`);
    for (const x of serie) {
      types.set(x.type, (types.get(x.type) || 0) + 1);
      if (!x.item) soucis.push(`${l.id} : exercice sans item`);
      if (x.options) {
        if (x.options.length !== 4) soucis.push(`${l.id}/${x.item.id} : ${x.options.length} propositions`);
        if (x.options.filter(o => o.correct).length !== 1) soucis.push(`${l.id}/${x.item.id} : bonne réponse absente ou en double`);
        const textes = x.options.map(o => o.text);
        if (new Set(textes).size !== textes.length) soucis.push(`${l.id}/${x.item.id} : deux propositions identiques`);
      }
      if (x.type === "order" && x.target.length < 3) soucis.push(`${x.item.id} : phrase trop courte pour la remise en ordre`);
      if (x.accept && !x.accept.length) soucis.push(`${x.item.id} : aucune réponse acceptée`);
    }
  }
}

// 2. Toute bonne réponse est acceptée telle quelle.
for (const it of ALL_ITEMS) {
  const acceptees = [it.fr, ...(it.alt || [])];
  if (E.checkText(it.fr, acceptees) !== "ok") soucis.push(`« ${it.fr} » refusé comme réponse à lui-même (${it.id})`);
  for (const a of it.alt || []) if (E.checkText(a, acceptees) === "no") soucis.push(`variante « ${a} » refusée (${it.id})`);
}

// 3. Tolérance aux fautes de frappe, mais refus d'une vraie erreur.
const t = (saisie, attendu, voulu) => {
  const r = E.checkText(saisie, [attendu]);
  if (r !== voulu) soucis.push(`checkText("${saisie}", "${attendu}") = ${r}, attendu ${voulu}`);
};
t("Bonjour", "Bonjour", "ok"); t("bonjour", "Bonjour", "ok"); t("le pain", "pain", "ok");
t("un", "un", "ok"); t("bonjoor", "Bonjour", "close"); t("merci beacoup", "merci beaucoup", "close");
t("Au revoir", "Bonjour", "no"); t("", "Bonjour", "no");

// 4. Données : identifiants uniques, champs obligatoires, pas de latin dans l'arménien.
const ids = ALL_ITEMS.map(i => i.id);
const doublons = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
if (doublons.length) soucis.push("identifiants en double : " + doublons.join(", "));
for (const it of ALL_ITEMS) {
  if (!it.hy || !it.ph || !it.fr) soucis.push(`${it.id} : champ manquant`);
  if (!it.letter && /[a-zA-Z]/.test(it.hy)) soucis.push(`${it.id} : caractère latin dans « ${it.hy} »`);
}
if (ALPHABET.length < 38) soucis.push("alphabet incomplet");

// 5. Dialogues jouables.
for (const [cle, d] of Object.entries(DIALOGUES)) {
  const miennes = d.lines.filter(l => l.who === "B");
  if (!miennes.length) soucis.push(`dialogue ${cle} : aucune réplique à choisir`);
  for (const l of miennes) if (!l.wrong || l.wrong.length < 2) soucis.push(`dialogue ${cle} : moins de 2 mauvaises réponses`);
  if (d.lines[0].who !== "A") soucis.push(`dialogue ${cle} ne commence pas par l'interlocuteur`);
}
for (const u of UNITS) for (const l of u.lessons) {
  if (l.dialogue && !DIALOGUES[l.dialogue]) soucis.push(`${l.id} renvoie au dialogue inconnu « ${l.dialogue} »`);
}

// 6. Jeux.
if (E.makeBlitz(ALL_ITEMS, 40).length !== 40) soucis.push("Chrono : mauvaise taille de série");
if (E.makePairs(ALL_ITEMS, 6).length !== 6) soucis.push("Paires : mauvaise taille");
const phrases = ALL_ITEMS.filter(i => !i.letter && i.ph.trim().split(/\s+/).length >= 3);
if (phrases.length < 20) soucis.push(`seulement ${phrases.length} phrases pour « Construis la phrase »`);

console.log(`Unités ${UNITS.length} · leçons ${LESSONS.length} · expressions ${ALL_ITEMS.length} · lettres ${ALPHABET.length} · phrases ≥3 mots ${phrases.length}`);
console.log("Exercices produits : " + [...types.entries()].map(([k, v]) => `${k}=${v}`).join(" "));
if (soucis.length) {
  console.error(`\n❌ ${soucis.length} problème(s) :`);
  [...new Set(soucis)].slice(0, 30).forEach(s => console.error("  - " + s));
  process.exit(1);
}
console.log("\n✅ Contenu et moteur conformes.");
