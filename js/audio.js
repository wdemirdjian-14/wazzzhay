// ============================================================================
// audio.js — lecture à voix haute.
//
// Problème de départ : ni Apple ni Google ne fournissent de voix arménienne.
// L'app retombait donc sur une voix française, qui ne prononce JAMAIS le « h » —
// or le h est partout en arménien (հայ, հաց, շնորհակալ). Résultat inécoutable.
//
// Solution : faire lire l'arménien par une voix TURQUE. L'orthographe turque est
// phonétique et couvre presque tous les sons de l'arménien d'Arménie :
//     ը → ı     շ → ş     ջ → c     ճ/չ → ç     հ/խ → h     ու → u     ղ → ğ
// Et surtout les occlusives sonores de l'oriental tombent pile sur les lettres
// turques : բ → b, գ → g, դ → d. La voix turque dit « barev », « şnorhakal yem »,
// « cur » — bien plus juste que tout ce qu'une voix française peut produire.
// L'accent tonique tombe sur la dernière syllabe dans les deux langues.
//
// Un enregistrement réel (Studio) a toujours la priorité sur la synthèse.
//
// Modes : "auto" (arménien si disponible, sinon turc, sinon français),
//         "hy", "tr", "fr".
// ============================================================================

import { lireSon, aUnSon } from "./db.js";

let voices = [];
let hyVoice = null, trVoice = null, frVoice = null;

// --- enregistrements de vraies voix ------------------------------------------
// Trois sources, de la plus fraîche à la plus ancienne :
//   1. cet appareil      — IndexedDB, ce qu'on vient d'enregistrer au Studio
//   2. le site           — sons/index.json, déposés par le collecteur, pour tous
//   3. le dépôt          — data/audio.json, intégrés à une version du site
// La 1 passe avant la 2 : si l'envoi au site a échoué, on entend quand même sa
// propre voix. La 3 est le filet : elle fonctionne même site injoignable.
let livres = {};      // data/audio.json  -> { id: "chemin" }
let publies = {};     // sons/index.json  -> { id: { f, o, le } }

async function charger(url, defaut = {}) {
  try {
    const r = await fetch(url, { cache: "no-cache" });
    if (r.ok) return await r.json();
  } catch { /* fichier absent ou hors ligne : ce n'est pas une erreur */ }
  return defaut;
}

export async function chargerEnregistrements() {
  const [a, b] = await Promise.all([
    charger("data/audio.json"),
    charger("sons/index.json", { sons: {} })
  ]);
  livres = a || {};
  publies = (b && b.sons) || {};
  return Object.keys(livres).length + Object.keys(publies).length;
}

/** Adresse publique d'un son déposé. « ?v » : un réenregistrement doit
 *  remplacer la version en cache du téléphone, à nom de fichier identique. */
const urlPubliee = id => {
  const s = publies[id];
  return s ? `sons/${encodeURIComponent(s.f)}?v=${s.le || 0}` : null;
};

export const aEnregistrement = id => aUnSon(id) || !!publies[id] || !!livres[id];
export const estPublie = id => !!publies[id];
export const nombreLivres = () => Object.keys(livres).length;
export const nombrePublies = () => Object.keys(publies).length;

let element = null;
let urlCourante = null;

/** Joue l'enregistrement d'un item. Retourne false si aucun n'existe. */
export async function jouerEnregistrement(id, { rate = 1 } = {}) {
  let url = null;
  let aLiberer = false;
  if (aUnSon(id)) {
    const son = await lireSon(id);
    if (son?.blob) { url = URL.createObjectURL(son.blob); aLiberer = true; }
  }
  if (!url) url = urlPubliee(id) || livres[id] || null;
  if (!url) return false;

  stopSpeaking();
  if (!element) element = new Audio();
  if (urlCourante) { URL.revokeObjectURL(urlCourante); urlCourante = null; }
  if (aLiberer) urlCourante = url;

  element.src = url;
  element.playbackRate = rate;
  return new Promise(resolve => {
    const fin = () => { element.onended = element.onerror = null; resolve(true); };
    element.onended = fin;
    element.onerror = () => { element.onended = element.onerror = null; resolve(false); };
    element.play().catch(() => resolve(false));
    setTimeout(fin, 12000);
  });
}

export function stopAudio() {
  try { element?.pause(); } catch { /* ignore */ }
}

// Les voix arrivent de façon asynchrone : au premier rendu la liste est souvent
// vide, et l'écran afficherait « aucune voix ». On prévient qui veut le savoir.
const attente = new Set();
export function onVoicesReady(cb) { attente.add(cb); return () => attente.delete(cb); }

function pick() {
  const avant = voices.length;
  voices = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  const first = re => voices.find(v => re.test(v.lang)) || null;
  hyVoice = first(/^hy/i);
  trVoice = first(/^tr/i);
  frVoice = first(/^fr/i);
  if (!avant && voices.length) for (const cb of [...attente]) { try { cb(); } catch { /* ignore */ } }
}

export function initAudio() {
  if (!("speechSynthesis" in window)) return;
  pick();
  speechSynthesis.addEventListener?.("voiceschanged", pick);
  // Safari ne déclenche pas toujours l'évènement : on retente quelques fois.
  [150, 400, 900, 2000].forEach(ms => setTimeout(pick, ms));
}

export const audioAvailable = () => "speechSynthesis" in window;
export const hasArmenianVoice = () => !!hyVoice;
export const hasTurkishVoice = () => !!trVoice;
export const voiceNames = () => ({
  hy: hyVoice?.name || null, tr: trVoice?.name || null, fr: frVoice?.name || null
});

/** Le mode réellement utilisé quand le réglage est sur « auto ». */
export function autoMode() {
  if (hyVoice) return "hy";
  if (trVoice) return "tr";
  if (frVoice) return "fr";
  return "none";
}

// --- arménien → orthographe turque -------------------------------------------
const TR = {
  "ա": "a",  "բ": "b",  "գ": "g",  "դ": "d",  "ե": "e",  "զ": "z",  "է": "e",
  "ը": "ı",  "թ": "t",  "ժ": "j",  "ի": "i",  "լ": "l",  "խ": "h",  "ծ": "ts",
  "կ": "k",  "հ": "h",  "ձ": "dz", "ղ": "ğ",  "ճ": "ç",  "մ": "m",  "յ": "y",
  "ն": "n",  "շ": "ş",  "ո": "o",  "չ": "ç",  "պ": "p",  "ջ": "c",  "ռ": "r",
  "ս": "s",  "վ": "v",  "տ": "t",  "ր": "r",  "ց": "ts", "ւ": "v",  "փ": "p",
  "ք": "k",  "օ": "o",  "ֆ": "f"
};
const OU = "\u0001", YEV = "\u0002";   // marqueurs internes pour les digrammes

function motEnTurc(mot) {
  const seul = mot === "և";          // « և » isolé = le mot « et » : se dit « yev »
  let m = mot.toLowerCase().replace(/ու/g, OU).replace(/և/g, YEV);
  let out = "";
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c === OU)  { out += "u";   continue; }
    if (c === YEV) { out += seul ? "yev" : "ev"; continue; }   // Բարև → barev
    if (i === 0) {                      // en début de mot, trois lettres changent
      if (c === "ե") { out += "ye"; continue; }   // երեք → yerek
      if (c === "ո") { out += "vo"; continue; }   // ոչ   → voç
    }
    out += TR[c] ?? (/[a-zçğışöü0-9]/i.test(c) ? c : "");
  }
  return out;
}

/** Transcrit une phrase arménienne en orthographe turque, lisible par une voix tr. */
export function toTurkish(hy) {
  return String(hy || "")
    .replace(/[՚-՟]/g, "")      // signes d'intonation ՞ ՛ ՜ ՝
    .replace(/[։֊]/g, ".")      // ։ fin de phrase
    .split(/\s+/).filter(Boolean).map(motEnTurc).join(" ")
    .trim();
}

// Les signes d'intonation gênent aussi les voix arméniennes.
const stripMarks = s => String(s).replace(/[՚-՟։֊]/g, " ").replace(/\s+/g, " ").trim();

// Dernier recours : rendre la phonétique lisible par une voix française.
function toFrenchish(s) {
  return String(s)
    .replace(/ë/g, "e").replace(/Ë/g, "E")
    .replace(/'/g, "")
    .replace(/gh/g, "r").replace(/kh/g, "rr")
    .replace(/\s+/g, " ").trim();
}

/**
 * Lit un item à voix haute.
 * @param {object} item  { hy, ph }
 * @param {object} opts  { mode: "auto"|"hy"|"tr"|"fr", rate }
 */
export async function speak(item, { mode = "auto", rate, sansEnregistrement = false } = {}) {
  // Une vraie voix passe toujours avant la synthèse.
  if (!sansEnregistrement && item?.id && aEnregistrement(item.id)) {
    if (await jouerEnregistrement(item.id)) return true;
  }
  return parler(item, { mode, rate });
}

function parler(item, { mode = "auto", rate } = {}) {
  return new Promise(resolve => {
    if (!("speechSynthesis" in window)) return resolve(false);
    if (!hyVoice && !trVoice && !frVoice) pick();
    try { speechSynthesis.cancel(); } catch { /* ignore */ }

    let m = mode === "auto" ? autoMode() : mode;
    if (m === "hy" && !hyVoice) m = autoMode();
    if (m === "tr" && !trVoice) m = autoMode();
    if (m === "fr" && !frVoice) m = autoMode();
    if (m === "none") return resolve(false);

    let text, voice, defaultRate;
    if (m === "hy")      { text = stripMarks(item.hy); voice = hyVoice; defaultRate = 0.85; }
    else if (m === "tr") { text = toTurkish(item.hy || item.ph); voice = trVoice; defaultRate = 0.8; }
    else                 { text = toFrenchish(item.ph || item.hy); voice = frVoice; defaultRate = 0.85; }

    if (!text) return resolve(false);
    const u = new SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.rate = rate ?? defaultRate;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    speechSynthesis.speak(u);
    setTimeout(() => resolve(true), 7000);   // garde-fou si onend ne vient jamais
  });
}

export function stopSpeaking() {
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

/** Force la synthèse vocale, même si un enregistrement existe (pour comparer). */
export const parlerSynthese = (item, opts) => parler(item, opts);
