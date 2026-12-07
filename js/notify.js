// ============================================================================
// notify.js — rappels quotidiens.
//
// Trois mécanismes, du plus fiable au moins fiable :
//  1. Un évènement d'agenda (.ics) répété chaque jour : fonctionne toujours,
//     même app fermée, sur iPhone comme sur Android.
//  2. Une notification du navigateur quand l'app est ouverte (ou revient au
//     premier plan) après l'heure choisie et que la leçon du jour n'est pas faite.
//  3. periodicSync : sur Android, l'app installée peut se réveiller seule une
//     fois par jour. Quand le navigateur ne le propose pas, on s'appuie sur 1 et 2.
// ============================================================================
import { settings, doneToday, markNotified, notifiedToday, state } from "./store.js";

export const canNotify = () => "Notification" in window;
export const notifPermission = () => (canNotify() ? Notification.permission : "unsupported");

export async function askPermission() {
  if (!canNotify()) return "unsupported";
  if (Notification.permission !== "default") return Notification.permission;
  try { return await Notification.requestPermission(); } catch { return "denied"; }
}

async function show(title, body) {
  const opts = {
    body, tag: "wazzzhay-rappel", renotify: true, lang: "fr",
    icon: "icons/icon-192.png", badge: "icons/icon-192.png",
    data: { url: "./#/play/daily" }
  };
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg) { await reg.showNotification(title, opts); return true; }
  } catch { /* on retombe sur l'API directe */ }
  try { new Notification(title, opts); return true; } catch { return false; }
}

/** Appelé au lancement et chaque fois que l'app revient au premier plan. */
export async function checkReminder() {
  const s = settings();
  if (!s.reminderOn || notifPermission() !== "granted") return;
  if (doneToday() || notifiedToday()) return;
  if (new Date().getHours() < s.reminderHour) return;
  const name = state().name ? ` ${state().name}` : "";
  const ok = await show(`Բարեւ${name} 👋`, "Ta leçon d'arménien du jour t'attend — 3 minutes suffisent.");
  if (ok) markNotified();
}

let timer = null;
/** Si l'app reste ouverte, déclenche le rappel pile à l'heure choisie. */
export function scheduleWhileOpen() {
  clearTimeout(timer);
  const s = settings();
  if (!s.reminderOn || notifPermission() !== "granted") return;
  const now = new Date();
  const at = new Date(now);
  at.setHours(s.reminderHour, 0, 5, 0);
  if (at <= now) return;                      // l'heure est passée : checkReminder s'en occupe
  const ms = Math.min(at - now, 2 ** 31 - 1);
  timer = setTimeout(() => { checkReminder(); scheduleWhileOpen(); }, ms);
}

/** Réveil quotidien de l'app installée (Android / Chrome). Silencieux si refusé. */
export async function registerPeriodicSync() {
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (!reg || !("periodicSync" in reg)) return false;
    const st = await navigator.permissions.query({ name: "periodic-background-sync" });
    if (st.state !== "granted") return false;
    await reg.periodicSync.register("wazzzhay-rappel", { minInterval: 12 * 3600 * 1000 });
    return true;
  } catch { return false; }
}

export async function testNotification() {
  const p = await askPermission();
  if (p !== "granted") return p;
  await show("Wazzzhay", "Voilà à quoi ressemblera ton rappel quotidien 🇦🇲");
  return "granted";
}

/** Évènement d'agenda quotidien : le rappel qui marche partout, app fermée. */
export function reminderIcs(hour) {
  const h = String(hour).padStart(2, "0");
  const now = new Date();
  const stamp = d => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const start = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}T${h}0000`;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wazzzhay//FR", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:wazzzhay-quotidien-${h}@wazzzhay.walautao.fr`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${start}`,
    `DURATION:PT10M`,
    "RRULE:FREQ=DAILY",
    "SUMMARY:Leçon d'arménien — Wazzzhay",
    "DESCRIPTION:3 minutes d'arménien : https://wazzzhay.walautao.fr",
    "URL:https://wazzzhay.walautao.fr",
    "BEGIN:VALARM", "TRIGGER:PT0S", "ACTION:DISPLAY", "DESCRIPTION:Leçon d'arménien", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ];
  return lines.join("\r\n");
}

// Safari sur iPhone refuse de naviguer vers une URL « data: » et ignore l'attribut
// « download » : on passe par un blob, que le Calendrier sait ouvrir.
let icsUrl = null;
export function reminderIcsUrl(hour) {
  if (icsUrl) URL.revokeObjectURL(icsUrl);
  icsUrl = URL.createObjectURL(new Blob([reminderIcs(hour)], { type: "text/calendar;charset=utf-8" }));
  return icsUrl;
}
