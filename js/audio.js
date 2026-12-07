// ============================================================================
// audio.js — lecture à voix haute.
//
// Problème de départ : ni Apple ni Google ne fournissent de voix arménienne.
// L'app retombait donc sur une voix française, qui ne prononce JAMAIS le « h » —
// or le h est partout en arménien (հայ, հաց, շնորհակալ). Résultat inécoutable.
//
// Solution : faire lire l'arménien par une voix TURQUE. Ce n'est pas un hasard —
// l'arménien occidental s'est parlé des siècles durant dans le même espace que le
// turc, et l'orthographe turque est phonétique et couvre presque tous ses sons :
//     ը → ı     շ → ş     ջ/չ → ç     ճ → c     հ/խ → h     ու → u
// La voix turque dit « parev », « şnorhagal yem », « çur » : bien plus juste que
// tout ce qu'une voix française peut produire. L'accent tonique tombe sur la
// dernière syllabe dans les deux langues, ce qui aide encore.
//
// Modes : "auto" (arménien si disponible, sinon turc, sinon français),
//         "hy", "tr", "fr".
// ============================================================================

let voices = [];
let hyVoice = null, trVoice = null, frVoice = null;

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
  "ա": "a",  "բ": "p",  "գ": "k",  "դ": "t",  "ե": "e",  "զ": "z",  "է": "e",
  "ը": "ı",  "թ": "t",  "ժ": "j",  "ի": "i",  "լ": "l",  "խ": "h",  "ծ": "dz",
  "կ": "g",  "հ": "h",  "ձ": "ts", "ղ": "ğ",  "ճ": "c",  "մ": "m",  "յ": "y",
  "ն": "n",  "շ": "ş",  "ո": "o",  "չ": "ç",  "պ": "b",  "ջ": "ç",  "ռ": "r",
  "ս": "s",  "վ": "v",  "տ": "d",  "ր": "r",  "ց": "ts", "ւ": "v",  "փ": "p",
  "ք": "k",  "օ": "o",  "ֆ": "f"
};
const OU = "\u0001", YEV = "\u0002";   // marqueurs internes pour les digrammes

function motEnTurc(mot) {
  let m = mot.toLowerCase().replace(/ու/g, OU).replace(/և/g, YEV);
  let out = "";
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c === OU)  { out += "u";   continue; }
    if (c === YEV) { out += "yev"; continue; }
    if (i === 0) {                      // en début de mot, trois lettres changent
      if (c === "ե") { out += "ye"; continue; }   // երեք → yerek
      if (c === "ո") { out += "vo"; continue; }   // ոչ   → voç
      if (c === "յ") { out += "h";  continue; }   // յոգնած → hoknadz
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
export function speak(item, { mode = "auto", rate } = {}) {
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
