// =============================================================================
// Vérifie les corrections du Studio : une correction saisie par un locuteur doit
// atteindre les exercices tout de suite, et « Remettre d'origine » doit vraiment
// rendre sa forme d'origine à l'expression (sans recharger la page).
// =============================================================================
const mem = new Map();
globalThis.localStorage = {
  getItem: k => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
  removeItem: k => mem.delete(k)
};
globalThis.window = { addEventListener() {} };

const S = await import("../js/store.js");
const { ITEM_BY_ID } = await import("../data/content.js");

let echecs = 0;
const verifier = (quoi, attendu, obtenu) => {
  const bon = attendu === obtenu;
  if (!bon) echecs++;
  console.log(`  ${bon ? "✔" : "✘"} ${quoi}${bon ? "" : ` — attendu ${JSON.stringify(attendu)}, obtenu ${JSON.stringify(obtenu)}`}`);
};

const parev = ITEM_BY_ID["parev"], hats = ITEM_BY_ID["hats"];
const phOrigine = parev.ph, frOrigine = hats.fr;

verifier("l'expression part de sa forme livrée", "barev", parev.ph);

S.setCorrection("parev", { ph: "barév", fr: parev.fr, note: "on allonge le e" });
verifier("la correction atteint l'item servi aux exercices", "barév", parev.ph);
verifier("un champ inchangé n'est pas stocké comme correction", undefined, S.correction("parev").fr);
verifier("la note destinée à Claude est conservée", "on allonge le e", S.correction("parev").note);

S.setCorrection("parev", null);
verifier("« Remettre d'origine » restaure l'expression", phOrigine, parev.ph);
verifier("et efface la correction du profil", null, S.correction("parev"));

S.setCorrection("hats", { fr: "le pain (lavash)" });
verifier("on peut corriger le français seul", "le pain (lavash)", hats.fr);
verifier("sans toucher à la phonétique", "hats'", hats.ph);
S.appliquerCorrections();
verifier("appliquer deux fois ne cumule rien", "le pain (lavash)", hats.fr);

S.setCorrection("hats", null);
verifier("retour à la traduction livrée", frOrigine, hats.fr);

S.setCorrection("identifiant-inexistant", { ph: "x" });
S.appliquerCorrections();
verifier("une correction orpheline ne fait pas planter", true, true);

console.log(echecs ? `\n❌ ${echecs} échec(s).` : "\n✅ Corrections du Studio conformes.");
process.exit(echecs ? 1 : 0);
