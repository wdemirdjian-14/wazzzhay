// ============================================================================
// audio.js — lecture à voix haute avec la synthèse vocale du téléphone.
// Si une voix arménienne (hy) est installée, on lit l'écriture arménienne.
// Sinon on lit la phonétique avec une voix française : la prononciation reste
// très proche, puisque la phonétique est justement écrite « à la française ».
// ============================================================================
let voices = [];
let hyVoice = null;
let frVoice = null;

function pick() {
  voices = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  hyVoice = voices.find(v => /^hy/i.test(v.lang)) || null;
  frVoice = voices.find(v => /^fr/i.test(v.lang)) || null;
}

export function initAudio() {
  if (!("speechSynthesis" in window)) return;
  pick();
  speechSynthesis.addEventListener?.("voiceschanged", pick);
  // Safari ne déclenche pas toujours l'évènement : on retente une fois.
  setTimeout(pick, 800);
}

export const audioAvailable = () => "speechSynthesis" in window;
export const hasArmenianVoice = () => !!hyVoice;

/** Lit un item. Retourne une promesse qui se termine avec la lecture. */
export function speak(item, { rate = 0.85 } = {}) {
  return new Promise(resolve => {
    if (!("speechSynthesis" in window)) return resolve(false);
    if (!hyVoice && !frVoice) pick();
    try { speechSynthesis.cancel(); } catch { /* ignore */ }

    const useHy = !!hyVoice && !!item.hy;
    const text = useHy ? stripMarks(item.hy) : toFrenchish(item.ph || item.hy || "");
    const u = new SpeechSynthesisUtterance(text);
    if (useHy) { u.voice = hyVoice; u.lang = hyVoice.lang; }
    else if (frVoice) { u.voice = frVoice; u.lang = frVoice.lang; }
    else u.lang = "fr-FR";
    u.rate = rate;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    speechSynthesis.speak(u);
    setTimeout(() => resolve(true), 6000); // garde-fou si onend ne vient jamais
  });
}

export function stopSpeaking() {
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

// Les signes d'intonation arméniens (՞ ՛ ՜) gênent certaines voix.
const stripMarks = s => s.replace(/[՚-՟։֊]/g, " ").replace(/\s+/g, " ").trim();

// Rend la phonétique lisible par une voix française (apostrophes d'aspiration, ë…).
function toFrenchish(s) {
  return s
    .replace(/ë/g, "e").replace(/Ë/g, "E")
    .replace(/'/g, "")
    .replace(/gh/g, "r").replace(/kh/g, "rr")
    .replace(/\s+/g, " ").trim();
}
